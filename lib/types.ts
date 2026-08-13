export interface LogEntry {
  id: string;
  timestamp: number;
  serviceName: string;
  errorCode: number;
  message: string;
  metadata?: Record<string, any>;
}

export type RawLog = LogEntry;

export interface CriticalAlert {
  id: string;
  timestamp: number;
  serviceName: string;
  errorCode: number;
  message: string;
  duplicateCount: number;
  similarityScore: number;
  lastSeenMessage: string;
  forwardedToDiscord: boolean;
  discordStatus?: 'sent' | 'failed' | 'disabled' | 'pending';
  reason: string;
}

export interface FilterStats {
  totalLogsReceived: number;
  totalAlertsForwarded: number;
  totalAlertsSuppressed: number;
  noiseReductionPercentage: number;
  currentLogRate: number; // logs in last 1s
  currentAlertRate: number; // alerts in last 1s
  activeServicesCount: number;
  topNoisyService: string;
}

export interface ChartPoint {
  time: string; // e.g. "08:35:10"
  timestamp: number;
  rawLogs: number;
  forwardedAlerts: number;
  suppressedLogs: number;
  expectedBaseline?: number;
}

export interface FilterConfig {
  levenshteinThreshold: number; // default 10
  suppressionWindowMs: number; // default 60000 (1 minute)
  generatorIntervalMs: number; // default 500
  generatorActive: boolean;
  discordWebhookUrl: string;
  discordEnabled: boolean;
}

export interface ServiceStat {
  serviceName: string;
  totalLogs: number;
  suppressed: number;
  forwarded: number;
  reductionPercentage: number;
}

export interface TelemetryRegion {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  status: 'normal' | 'elevated' | 'critical';
  issues: number;
  critical: number;
  noiseSuppressed: number;
  topService: string;
  services: {
    name: string;
    percentage: number;
  }[];
}

