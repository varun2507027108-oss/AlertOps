import { LogEntry } from './types';

export class MockLogGenerator {
  private intervalId: NodeJS.Timeout | null = null;
  private intervalMs: number = 500;
  private onLogCallback: ((log: LogEntry) => void) | null = null;

  // State to simulate recurring outage spikes
  private activeOutageService: string | null = null;
  private outageEndTime: number = 0;

  private services = [
    { name: 'payment-api', defaultError: 503 },
    { name: 'auth-service', defaultError: 500 },
    { name: 'db-cluster-primary', defaultError: 503 },
    { name: 'order-processor', defaultError: 502 },
    { name: 'notification-svc', defaultError: 429 },
  ];

  private messageTemplates: Record<number, string[]> = {
    503: [
      'Database connection timeout',
      'DB connection failed: timeout',
      'Database connection timeout (pool exhausted)',
      'Database connection timeout [retry 1]',
      'Database connection timeout [retry 2]',
      'Database connection timeout (max clients 100 reached)',
      'Database connection timeout (replica failover active)',
      'Failed to connect to primary DB: timeout',
      'PostgreSQL connection pool exhausted: timeout',
    ],
    500: [
      'Internal Server Error: Unhandled promise rejection in auth handler',
      'Internal Server Error: Auth service worker crash',
      'Internal Server Error: Unhandled promise rejection in auth pipeline',
      'Internal Server Error: Auth service worker restart loop',
      'Internal Server Error: Payment token validation exception',
    ],
    502: [
      'Bad Gateway: Upstream order-processing node non-responsive',
      'Bad Gateway: Upstream order-worker timed out after 30s',
      'Bad Gateway: NGINX upstream order service timeout',
    ],
    429: [
      'Rate limit exceeded: SendGrid email queue throttled (429)',
      'Rate limit exceeded: SendGrid email API limit hit',
      'Rate limit exceeded: Twilio SMS API 429 Too Many Requests',
    ],
    404: [
      'Endpoint not found: GET /api/v1/health-check',
      'Endpoint not found: GET /favicon.ico',
      'Endpoint not found: POST /api/v1/legacy-auth',
    ],
  };

  constructor(onLog?: (log: LogEntry) => void) {
    if (onLog) {
      this.onLogCallback = onLog;
    }
  }

  public setOnLogCallback(cb: (log: LogEntry) => void) {
    this.onLogCallback = cb;
  }

  public start(intervalMs: number = 500) {
    this.intervalMs = intervalMs;
    this.stop();

    this.intervalId = setInterval(() => {
      const log = this.generateNextLog();
      if (this.onLogCallback) {
        this.onLogCallback(log);
      }
    }, this.intervalMs);
  }

  public stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  public isRunning(): boolean {
    return this.intervalId !== null;
  }

  public setIntervalMs(ms: number) {
    this.intervalMs = ms;
    if (this.isRunning()) {
      this.start(ms);
    }
  }

  /**
   * Generate a single realistic log entry
   */
  public generateNextLog(overrideService?: string, overrideCode?: number, overrideMessage?: string): LogEntry {
    const now = Date.now();

    // Check if an outage burst is ongoing
    let service = overrideService;
    let errorCode = overrideCode;

    if (!service) {
      if (this.activeOutageService && now < this.outageEndTime) {
        service = this.activeOutageService;
        errorCode = 503;
      } else {
        // Pick service randomly, weighted towards noisy db-cluster and payment-api
        const randomSvc = this.services[Math.floor(Math.random() * this.services.length)];
        service = randomSvc.name;
        errorCode = randomSvc.defaultError;
      }
    }

    if (!errorCode) {
      errorCode = 503;
    }

    const templates = this.messageTemplates[errorCode] || this.messageTemplates[503];
    const message = overrideMessage || templates[Math.floor(Math.random() * templates.length)];

    return {
      id: `log-${now}-${Math.random().toString(36).substring(2, 8)}`,
      timestamp: now,
      serviceName: service,
      errorCode,
      message,
    };
  }

  /**
   * Simulate a sudden massive log spike (e.g. 50 identical/similar DB timeout logs)
   */
  public triggerSpamBurst(count: number = 50, serviceName: string = 'db-cluster-primary', errorCode: number = 503) {
    this.activeOutageService = serviceName;
    this.outageEndTime = Date.now() + 10000; // 10s outage

    const logs: LogEntry[] = [];
    const templates = this.messageTemplates[errorCode] || this.messageTemplates[503];

    for (let i = 0; i < count; i++) {
      const msg = templates[i % templates.length];
      const log: LogEntry = {
        id: `burst-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: Date.now(),
        serviceName,
        errorCode,
        message: msg,
      };
      logs.push(log);
    }

    return logs;
  }
}
