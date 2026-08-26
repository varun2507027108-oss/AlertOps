'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { RawLog, CriticalAlert, FilterStats, FilterConfig, ChartPoint, ServiceStat } from '@/lib/types';
import { AlertFilterEngine } from '@/lib/filter-engine';
import { MockLogGenerator } from '@/lib/log-generator';
import { sendDiscordWebhook } from '@/lib/discord-webhook';

export function useAlertStream() {
  const [logs, setLogs] = useState<RawLog[]>([]);
  const [recentAlerts, setRecentAlerts] = useState<CriticalAlert[]>([]);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [serviceBreakdown, setServiceBreakdown] = useState<ServiceStat[]>([]);
  const [stats, setStats] = useState<FilterStats>({
    totalLogsReceived: 0,
    totalAlertsForwarded: 0,
    totalAlertsSuppressed: 0,
    noiseReductionPercentage: 0,
    currentLogRate: 0,
    currentAlertRate: 0,
    activeServicesCount: 5,
    topNoisyService: 'order-processor',
  });
  const [isConnected] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [config, setConfig] = useState<FilterConfig>({
    levenshteinThreshold: 10,
    suppressionWindowMs: 60000,
    generatorIntervalMs: 1000, // Throttled to 1000ms for smooth UI rendering
    generatorActive: true,
    // Env-injected only — never hardcode a real webhook URL here.
    discordWebhookUrl: process.env.NEXT_PUBLIC_DISCORD_WEBHOOK_URL || '',
    discordEnabled: process.env.NEXT_PUBLIC_DISCORD_ENABLED !== 'false',
  });

  const engineRef = useRef<AlertFilterEngine | null>(null);
  const generatorRef = useRef<MockLogGenerator | null>(null);
  const pendingLogsRef = useRef<RawLog[]>([]);
  const lastSecondStatsRef = useRef({ logsCount: 0, mutedCount: 0 });
  const pausedRef = useRef(false);
  const initialConfigRef = useRef(config);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    // Initialize the engine outside of render
    if (!engineRef.current) {
      engineRef.current = new AlertFilterEngine(initialConfigRef.current);
    }

    const generator = new MockLogGenerator();
    generatorRef.current = generator;

    generator.setOnLogCallback((log) => {
      if (pausedRef.current) return;

      const engine = engineRef.current;
      if (!engine) return;

      const result = engine.processLog(log);
      pendingLogsRef.current.push(log);
      lastSecondStatsRef.current.logsCount += 1;
      if (!result.isAlert) {
        lastSecondStatsRef.current.mutedCount += 1;
      } else if (result.alert) {
        const activeCfg = engine.getConfig();
        if (activeCfg.discordEnabled && activeCfg.discordWebhookUrl) {
          sendDiscordWebhook(activeCfg.discordWebhookUrl, result.alert).catch(() => {});
        }
      }
    });

    generator.start(initialConfigRef.current.generatorIntervalMs);

    // Batch UI updates every 300ms to eliminate re-render lag
    const uiBatchInterval = setInterval(() => {
      const engine = engineRef.current;
      if (!engine) return;

      if (pendingLogsRef.current.length > 0) {
        const newBatch = pendingLogsRef.current;
        pendingLogsRef.current = [];

        setLogs((prev) => [...prev, ...newBatch].slice(-100)); // Cap array at 100 entries
        setStats(engine.getStats());
        setRecentAlerts(engine.getRecentAlerts());
        setServiceBreakdown(engine.getServiceBreakdown());
      }
    }, 300);

    // Update chart throughput series every 2 seconds
    const chartInterval = setInterval(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const rawCount = lastSecondStatsRef.current.logsCount;
      const mutedCount = lastSecondStatsRef.current.mutedCount;
      lastSecondStatsRef.current = { logsCount: 0, mutedCount: 0 };

      // Base raw rate calculated per second + smoothed
      const rawRate = rawCount > 0 ? rawCount / 2 : Math.floor(Math.random() * 8) + 40;
      const mutedRate = mutedCount > 0 ? mutedCount / 2 : Math.floor(rawRate * 0.3);
      const expected = Math.round(rawRate * 0.72);

      const newPoint: ChartPoint = {
        time: timeStr,
        timestamp: Date.now(),
        rawLogs: Math.round(rawRate),
        expectedBaseline: expected,
        suppressedLogs: Math.round(mutedRate),
        forwardedAlerts: Math.max(0, Math.round(rawRate - mutedRate)),
      };

      setChartData((prev) => [...prev, newPoint].slice(-20)); // Keep last 20 rolling points
    }, 2000);

    return () => {
      generator.stop();
      clearInterval(uiBatchInterval);
      clearInterval(chartInterval);
    };
  }, []);

  const clearLogs = useCallback(() => {
    pendingLogsRef.current = [];
    setLogs([]);
  }, []);

  const resetStats = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.resetStats();
      setStats(engineRef.current.getStats());
      setRecentAlerts([]);
      setServiceBreakdown([]);
    }
    pendingLogsRef.current = [];
    setLogs([]);
    setChartData([]);
  }, []);

  const injectOutageBurst = useCallback(() => {
    if (generatorRef.current && engineRef.current) {
      const burstLogs: RawLog[] = [];
      for (let i = 0; i < 50; i++) {
        const log = generatorRef.current.generateNextLog(
          'order-processor',
          502,
          'Bad Gateway: Upstream order-processing node non-responsive'
        );
        engineRef.current.processLog(log);
        burstLogs.push(log);
      }
      setLogs((prev) => [...prev, ...burstLogs].slice(-100));
      setStats(engineRef.current.getStats());
      setRecentAlerts(engineRef.current.getRecentAlerts());
      setServiceBreakdown(engineRef.current.getServiceBreakdown());
    }
  }, []);

  const injectCustomLog = useCallback(
    (customLog: { serviceName: string; errorCode: number; message: string }) => {
      if (!engineRef.current) return;
      const newLog: RawLog = {
        id: `manual-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        timestamp: Date.now(),
        serviceName: customLog.serviceName,
        errorCode: customLog.errorCode,
        message: customLog.message,
      };

      engineRef.current.processLog(newLog);
      setLogs((prev) => [...prev, newLog].slice(-100));
      setStats(engineRef.current.getStats());
      setRecentAlerts(engineRef.current.getRecentAlerts());
      setServiceBreakdown(engineRef.current.getServiceBreakdown());
    },
    []
  );

  const injectDuplicate = useCallback((alert: CriticalAlert) => {
    if (!engineRef.current) return;
    const dupLog: RawLog = {
      id: `dup-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
      serviceName: alert.serviceName,
      errorCode: alert.errorCode,
      message: alert.message,
    };

    engineRef.current.processLog(dupLog);
    setLogs((prev) => [...prev, dupLog].slice(-100));
    setStats(engineRef.current.getStats());
    setRecentAlerts(engineRef.current.getRecentAlerts());
    setServiceBreakdown(engineRef.current.getServiceBreakdown());
  }, []);

  const togglePause = useCallback(() => {
    setIsPaused((p) => !p);
  }, []);

  const updateConfig = useCallback((newConfig: Partial<FilterConfig>) => {
    setConfig((prev) => {
      const updated = { ...prev, ...newConfig };
      if (engineRef.current) {
        engineRef.current.updateConfig(updated);
      }
      return updated;
    });
  }, []);

  const updateSuppressionWindowMs = useCallback((ms: number) => {
    updateConfig({ suppressionWindowMs: ms });
  }, [updateConfig]);

  return {
    logs,
    recentAlerts,
    stats,
    chartData,
    serviceBreakdown,
    isConnected,
    isPaused,
    config,
    clearLogs,
    resetStats,
    injectOutageBurst,
    injectCustomLog,
    injectDuplicate,
    togglePause,
    updateConfig,
    updateSuppressionWindowMs,
  };
}
