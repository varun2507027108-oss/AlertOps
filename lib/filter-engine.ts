import { getLevenshteinDistance } from './leven';
import { LogEntry, CriticalAlert, FilterStats, FilterConfig, ChartPoint, ServiceStat } from './types';

export interface GroupState {
  lastForwardedTimestamp: number;
  lastMessage: string;
  duplicateCountSinceForward: number;
  totalGroupLogs: number;
}

export class AlertFilterEngine {
  // Bounds for in-memory maps to prevent unbounded growth on long-running servers
  private static readonly MAX_TRACKED_GROUPS = 500;
  private static readonly MAX_TRACKED_SERVICES = 200;

  private config: FilterConfig;
  private errorGroups: Map<string, GroupState> = new Map();
  private serviceStatsMap: Map<string, { total: number; suppressed: number; forwarded: number }> = new Map();
  private rateTimerId: NodeJS.Timeout | null = null;

  private totalLogsReceived = 0;
  private totalAlertsForwarded = 0;
  private totalAlertsSuppressed = 0;

  // Window counters for live rates
  private logsInCurrentSecond = 0;
  private alertsInCurrentSecond = 0;
  private currentLogRate = 0;
  private currentAlertRate = 0;

  private recentAlerts: CriticalAlert[] = [];
  private chartHistory: ChartPoint[] = [];

  constructor(initialConfig?: Partial<FilterConfig>) {
    this.config = {
      levenshteinThreshold: 10,
      suppressionWindowMs: 60000, // 1 minute window for demo
      generatorIntervalMs: 500,
      generatorActive: true,
      discordWebhookUrl: 'https://discord.com/api/webhooks/dummy/123456789',
      discordEnabled: false,
      ...initialConfig,
    };

    // Initialize 20 points of chart history
    const now = Date.now();
    for (let i = 19; i >= 0; i--) {
      const pastTime = new Date(now - i * 1000);
      this.chartHistory.push({
        time: pastTime.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        timestamp: pastTime.getTime(),
        rawLogs: 0,
        forwardedAlerts: 0,
        suppressedLogs: 0,
      });
    }

    // Tick every second to record rate and roll chart history
    this.rateTimerId = setInterval(() => this.tickRateAndChart(), 1000);
  }

  /** Stop background timers (used by tests and graceful shutdown). */
  public dispose() {
    if (this.rateTimerId) {
      clearInterval(this.rateTimerId);
      this.rateTimerId = null;
    }
  }

  private trackGroup(key: string, state: GroupState) {
    this.errorGroups.set(key, state);
    while (this.errorGroups.size > AlertFilterEngine.MAX_TRACKED_GROUPS) {
      const oldest = this.errorGroups.keys().next().value;
      if (oldest === undefined) break;
      this.errorGroups.delete(oldest);
    }
  }

  private trackService(serviceName: string) {
    const existing = this.serviceStatsMap.get(serviceName);
    if (existing) return existing;
    const fresh = { total: 0, suppressed: 0, forwarded: 0 };
    this.serviceStatsMap.set(serviceName, fresh);
    while (this.serviceStatsMap.size > AlertFilterEngine.MAX_TRACKED_SERVICES) {
      const oldest = this.serviceStatsMap.keys().next().value;
      if (oldest === undefined) break;
      this.serviceStatsMap.delete(oldest);
    }
    return fresh;
  }

  public getConfig(): FilterConfig {
    return { ...this.config };
  }

  public updateConfig(newConfig: Partial<FilterConfig>): FilterConfig {
    this.config = { ...this.config, ...newConfig };
    return this.getConfig();
  }

  /**
   * Process an incoming log through the Step 1-4 Filter Pipeline
   */
  public processLog(log: LogEntry): { isAlert: boolean; alert?: CriticalAlert; reason: string } {
    this.totalLogsReceived++;
    this.logsInCurrentSecond++;

    // Update service stats
    const svcStats = this.trackService(log.serviceName);
    svcStats.total++;

    // Step 1: Grouping key (by errorCode & serviceName)
    const groupKey = `${log.serviceName}:${log.errorCode}`;
    const group = this.errorGroups.get(groupKey);

    const now = log.timestamp || Date.now();

    if (!group) {
      // First time seeing this error group -> Forward alert immediately
      const newGroup: GroupState = {
        lastForwardedTimestamp: now,
        lastMessage: log.message,
        duplicateCountSinceForward: 0,
        totalGroupLogs: 1,
      };
      this.trackGroup(groupKey, newGroup);

      const alert = this.createAlert(log, 0, 0, log.message, 'Initial error occurrence for group');
      this.recordForwardedAlert(alert, log.serviceName);
      return { isAlert: true, alert, reason: 'Initial occurrence' };
    }

    group.totalGroupLogs++;

    // Step 2: Similarity Check (Levenshtein distance)
    const distance = getLevenshteinDistance(log.message, group.lastMessage);
    const isDuplicate = distance < this.config.levenshteinThreshold;

    // Step 3: Time-Window Rate Limiter
    const timeSinceLastForward = now - group.lastForwardedTimestamp;
    const isWithinWindow = timeSinceLastForward < this.config.suppressionWindowMs;

    if (isDuplicate && isWithinWindow) {
      // Suppress duplicate log!
      group.duplicateCountSinceForward++;
      this.totalAlertsSuppressed++;
      svcStats.suppressed++;

      return {
        isAlert: false,
        reason: `Suppressed: Similar message (dist=${distance} < ${this.config.levenshteinThreshold}) within ${Math.round(timeSinceLastForward / 1000)}s window`,
      };
    }

    // Pass as Critical Alert (either message is distinct OR rate limiter window expired)
    const dupCount = group.duplicateCountSinceForward;
    group.lastForwardedTimestamp = now;
    group.lastMessage = log.message;
    group.duplicateCountSinceForward = 0;

    const passReason = !isDuplicate
      ? `Distinct message content (Levenshtein distance ${distance} >= ${this.config.levenshteinThreshold})`
      : `Suppression window expired (${Math.round(timeSinceLastForward / 1000)}s >= ${Math.round(this.config.suppressionWindowMs / 1000)}s)`;

    const alert = this.createAlert(log, dupCount, distance, group.lastMessage, passReason);
    this.recordForwardedAlert(alert, log.serviceName);

    return { isAlert: true, alert, reason: passReason };
  }

  private createAlert(
    log: LogEntry,
    duplicateCount: number,
    similarityScore: number,
    lastSeenMessage: string,
    reason: string
  ): CriticalAlert {
    return {
      id: log.id || `alert-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: log.timestamp || Date.now(),
      serviceName: log.serviceName,
      errorCode: log.errorCode,
      message: log.message,
      duplicateCount,
      similarityScore,
      lastSeenMessage,
      forwardedToDiscord: false,
      discordStatus: this.config.discordEnabled ? 'pending' : 'disabled',
      reason,
    };
  }

  private recordForwardedAlert(alert: CriticalAlert, serviceName: string) {
    this.totalAlertsForwarded++;
    this.alertsInCurrentSecond++;

    const svcStats = this.serviceStatsMap.get(serviceName);
    if (svcStats) {
      svcStats.forwarded++;
    }

    // Keep top 50 in memory
    this.recentAlerts.unshift(alert);
    if (this.recentAlerts.length > 50) {
      this.recentAlerts.pop();
    }
  }

  public updateAlertDiscordStatus(alertId: string, status: 'sent' | 'failed' | 'disabled') {
    const alert = this.recentAlerts.find((a) => a.id === alertId);
    if (alert) {
      alert.forwardedToDiscord = status === 'sent';
      alert.discordStatus = status;
    }
  }

  private tickRateAndChart() {
    this.currentLogRate = this.logsInCurrentSecond;
    this.currentAlertRate = this.alertsInCurrentSecond;

    const suppressedThisSecond = Math.max(0, this.logsInCurrentSecond - this.alertsInCurrentSecond);

    const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

    this.chartHistory.push({
      time: timeStr,
      timestamp: Date.now(),
      rawLogs: this.logsInCurrentSecond,
      forwardedAlerts: this.alertsInCurrentSecond,
      suppressedLogs: suppressedThisSecond,
    });

    if (this.chartHistory.length > 30) {
      this.chartHistory.shift();
    }

    // Reset current second counters
    this.logsInCurrentSecond = 0;
    this.alertsInCurrentSecond = 0;
  }

  public getStats(): FilterStats {
    const noiseReduction =
      this.totalLogsReceived > 0
        ? ((this.totalLogsReceived - this.totalAlertsForwarded) / this.totalLogsReceived) * 100
        : 100.0;

    let topNoisyService = 'None';
    let maxLogs = -1;
    this.serviceStatsMap.forEach((v, k) => {
      if (v.total > maxLogs) {
        maxLogs = v.total;
        topNoisyService = k;
      }
    });

    return {
      totalLogsReceived: this.totalLogsReceived,
      totalAlertsForwarded: this.totalAlertsForwarded,
      totalAlertsSuppressed: this.totalAlertsSuppressed,
      noiseReductionPercentage: Number(noiseReduction.toFixed(1)),
      currentLogRate: this.currentLogRate,
      currentAlertRate: this.currentAlertRate,
      activeServicesCount: this.serviceStatsMap.size,
      topNoisyService,
    };
  }

  public getServiceBreakdown(): ServiceStat[] {
    const list: ServiceStat[] = [];
    this.serviceStatsMap.forEach((v, serviceName) => {
      const red = v.total > 0 ? ((v.total - v.forwarded) / v.total) * 100 : 0;
      list.push({
        serviceName,
        totalLogs: v.total,
        suppressed: v.suppressed,
        forwarded: v.forwarded,
        reductionPercentage: Number(red.toFixed(1)),
      });
    });
    return list.sort((a, b) => b.totalLogs - a.totalLogs);
  }

  public getChartHistory(): ChartPoint[] {
    return [...this.chartHistory];
  }

  public getRecentAlerts(): CriticalAlert[] {
    return [...this.recentAlerts];
  }

  public resetStats() {
    this.totalLogsReceived = 0;
    this.totalAlertsForwarded = 0;
    this.totalAlertsSuppressed = 0;
    this.errorGroups.clear();
    this.serviceStatsMap.clear();
    this.recentAlerts = [];
  }
}
