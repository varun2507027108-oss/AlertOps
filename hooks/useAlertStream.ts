'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { RawLog, CriticalAlert, FilterStats, FilterConfig } from '@/lib/types';
import { AlertFilterEngine } from '@/lib/filter-engine';
import { MockLogGenerator } from '@/lib/log-generator';

export function useAlertStream() {
  const [logs, setLogs] = useState<RawLog[]>([]);
  const [recentAlerts, setRecentAlerts] = useState<CriticalAlert[]>([]);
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
    discordWebhookUrl: '',
    discordEnabled: false,
  });

  const engineRef = useRef<AlertFilterEngine | null>(null);
  const generatorRef = useRef<MockLogGenerator | null>(null);
  const pendingLogsRef = useRef<RawLog[]>([]);

  if (!engineRef.current) {
    engineRef.current = new AlertFilterEngine(config);
  }

  useEffect(() => {
    const generator = new MockLogGenerator();
    generatorRef.current = generator;

    generator.setOnLogCallback((log) => {
      if (isPaused) return;

      const engine = engineRef.current;
      if (!engine) return;

      engine.processLog(log);
      pendingLogsRef.current.push(log);
    });

    generator.start(config.generatorIntervalMs);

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
      }
    }, 300);

    return () => {
      generator.stop();
      clearInterval(uiBatchInterval);
    };
  }, [isPaused, config.generatorIntervalMs]);

  const clearLogs = useCallback(() => {
    pendingLogsRef.current = [];
    setLogs([]);
  }, []);

  const resetStats = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.resetStats();
      setStats(engineRef.current.getStats());
      setRecentAlerts([]);
    }
    pendingLogsRef.current = [];
    setLogs([]);
  }, []);

  const injectOutageBurst = useCallback(() => {
    if (generatorRef.current && engineRef.current) {
      const burstLogs: RawLog[] = [];
      for (let i = 0; i < 50; i++) {
        const log = generatorRef.current.generateNextLog('order-processor', 502, 'Bad Gateway: Upstream order-processing node non-responsive');
        engineRef.current.processLog(log);
        burstLogs.push(log);
      }
      setLogs((prev) => [...prev, ...burstLogs].slice(-100));
      setStats(engineRef.current.getStats());
      setRecentAlerts(engineRef.current.getRecentAlerts());
    }
  }, []);

  const togglePause = useCallback(() => {
    setIsPaused((p) => !p);
  }, []);

  const updateSuppressionWindowMs = useCallback((ms: number) => {
    setConfig((prev) => ({ ...prev, suppressionWindowMs: ms }));
    if (engineRef.current) {
      engineRef.current.updateConfig({ suppressionWindowMs: ms });
    }
  }, []);

  return {
    logs,
    recentAlerts,
    stats,
    isConnected,
    isPaused,
    config,
    clearLogs,
    resetStats,
    injectOutageBurst,
    togglePause,
    updateSuppressionWindowMs,
  };
}
