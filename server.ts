import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import next from 'next';
import { AlertFilterEngine } from './lib/filter-engine';
import { MockLogGenerator } from './lib/log-generator';
import { sendDiscordWebhook } from './lib/discord-webhook';
import { LogEntry } from './lib/types';

const dev = process.env.NODE_ENV !== 'production';
const port = Number(process.env.PORT) || 3000;

const nextApp = next({ dev, hostname: '0.0.0.0', port });
const handle = nextApp.getRequestHandler();

const engine = new AlertFilterEngine({
  discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL || '',
  discordEnabled: process.env.DISCORD_ENABLED !== 'false',
});
const generator = new MockLogGenerator();

// Never leak the webhook URL to connected clients.
const publicConfig = () => {
  const { discordWebhookUrl, ...safeConfig } = engine.getConfig();
  return { ...safeConfig, discordConfigured: Boolean(discordWebhookUrl) };
};

nextApp.prepare().then(() => {
  const app = express();
  app.use(express.json());

  // Basic security headers for API responses
  app.use((_req, res, _next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    _next();
  });

  const server = createServer(app);
  const io = new SocketIOServer(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // Handler for each incoming or generated log
  const handleIncomingLog = async (log: LogEntry) => {
    // Emit raw log to clients watching raw stream
    io.emit('raw_log', log);

    // Process through Filter Engine Pipeline
    const result = engine.processLog(log);

    if (result.isAlert && result.alert) {
      const alert = result.alert;

      // Broadcast Critical Alert to all Connected Dashboard Clients
      io.emit('new_critical_alert', alert);

      // Forward to Discord Webhook if configured
      const config = engine.getConfig();
      if (config.discordEnabled && config.discordWebhookUrl) {
        const discordRes = await sendDiscordWebhook(config.discordWebhookUrl, alert);
        const status = discordRes.success ? 'sent' : 'failed';
        engine.updateAlertDiscordStatus(alert.id, status);
        io.emit('alert_discord_update', { alertId: alert.id, status });
      }
    }
  };

  // Wire up Generator callback
  generator.setOnLogCallback((log) => {
    handleIncomingLog(log);
  });

  // Start Generator default (every 500ms)
  generator.start(engine.getConfig().generatorIntervalMs);

  // Broadcast metrics update every second
  setInterval(() => {
    io.emit('metrics_update', {
      stats: engine.getStats(),
      chartHistory: engine.getChartHistory(),
      serviceBreakdown: engine.getServiceBreakdown(),
      config: publicConfig(),
      generatorActive: generator.isRunning(),
    });
  }, 1000);

  // Socket.IO Client Event Handlers
  io.on('connection', (socket) => {
    // Send initial snapshot on connect
    socket.emit('initial_state', {
      stats: engine.getStats(),
      chartHistory: engine.getChartHistory(),
      recentAlerts: engine.getRecentAlerts(),
      serviceBreakdown: engine.getServiceBreakdown(),
      config: publicConfig(),
      generatorActive: generator.isRunning(),
    });

    socket.on('update_config', (newConfig) => {
      // Clients may not set the webhook URL remotely
      const { discordWebhookUrl: _ignoredUrl, ...allowedConfig } = newConfig || {};
      engine.updateConfig(allowedConfig);
      if (newConfig.generatorIntervalMs) {
        generator.setIntervalMs(newConfig.generatorIntervalMs);
      }
      io.emit('config_updated', publicConfig());
    });

    socket.on('toggle_generator', (active: boolean) => {
      if (active) {
        generator.start(engine.getConfig().generatorIntervalMs);
      } else {
        generator.stop();
      }
      engine.updateConfig({ generatorActive: generator.isRunning() });
      io.emit('generator_status', generator.isRunning());
    });

    socket.on('trigger_burst', ({ count = 50, serviceName = 'db-cluster-primary', errorCode = 503 }) => {
      const logs = generator.triggerSpamBurst(count, serviceName, errorCode);
      // Process burst logs sequentially
      logs.forEach((log) => handleIncomingLog(log));
      io.emit('burst_triggered', { count, serviceName, errorCode });
    });

    socket.on('inject_custom_log', (customLog: { serviceName: string; errorCode: number; message: string }) => {
      const log: LogEntry = {
        id: `custom-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: Date.now(),
        serviceName: customLog.serviceName || 'manual-client',
        errorCode: customLog.errorCode || 500,
        message: customLog.message || 'Manual test exception',
      };
      handleIncomingLog(log);
    });

    socket.on('reset_metrics', () => {
      engine.resetStats();
      io.emit('metrics_reset', {
        stats: engine.getStats(),
        chartHistory: engine.getChartHistory(),
        recentAlerts: [],
      });
    });
  });

  // REST API Routes
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      uptime: process.uptime(),
      stats: engine.getStats(),
      generatorActive: generator.isRunning(),
    });
  });

  app.post('/api/logs/inject', (req, res) => {
    const { serviceName, errorCode, message } = req.body || {};
    if (!message) {
      return res.status(400).json({ error: 'message is required' });
    }

    const log: LogEntry = {
      id: `api-${Date.now()}`,
      timestamp: Date.now(),
      serviceName: serviceName || 'external-api',
      errorCode: Number(errorCode) || 500,
      message,
    };

    handleIncomingLog(log);
    res.json({ success: true, log });
  });

  app.post('/api/logs/burst', (req, res) => {
    const raw = req.body || {};
    const count = Math.max(1, Math.min(Number(raw.count) || 50, 500));
    const { serviceName = 'db-cluster-primary', errorCode = 503 } = raw;
    const logs = generator.triggerSpamBurst(count, serviceName, errorCode);
    logs.forEach((log) => handleIncomingLog(log));
    res.json({ success: true, count, logsProcessed: logs.length });
  });

  // Hand over all other routes to Next.js
  app.all(/.*/, (req, res) => {
    return handle(req, res);
  });

  const startServer = (p: number) => {
    server.listen(p, '0.0.0.0', () => {
      console.log(`> AlertOps Server running on http://localhost:${p}`);
    }).on('error', (err: any) => {
      if (err.code === 'EADDRINUSE') {
        if (dev) {
          console.warn(`> Port ${p} is in use, trying port ${p + 1}...`);
          startServer(p + 1);
        } else {
          console.error(`> Port ${p} is in use. Refusing to start on a different port in production (health check would break).`);
          process.exit(1);
        }
      } else {
        console.error('Server error:', err);
      }
    });
  };

  startServer(port);
});
