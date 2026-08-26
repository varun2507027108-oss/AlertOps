import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { AlertFilterEngine } from '../lib/filter-engine';
import type { LogEntry } from '../lib/types';

let engine: AlertFilterEngine;

const mkLog = (overrides: Partial<LogEntry> = {}): LogEntry => ({
  id: `log-${Math.random().toString(36).slice(2)}`,
  timestamp: 1_000_000,
  serviceName: 'payment-api',
  errorCode: 503,
  message: 'Database connection timeout',
  ...overrides,
});

beforeEach(() => {
  engine = new AlertFilterEngine({ levenshteinThreshold: 10, suppressionWindowMs: 60_000 });
});

afterEach(() => {
  engine.dispose();
});

test('forwards the first occurrence of an error group immediately', () => {
  const result = engine.processLog(mkLog());
  assert.equal(result.isAlert, true);
  assert.equal(result.reason, 'Initial occurrence');
  assert.ok(result.alert);
});

test('suppresses near-identical messages within the suppression window', () => {
  engine.processLog(mkLog());
  const dup = engine.processLog(
    mkLog({ message: 'Database connection timeout [r1]' })
  );
  assert.equal(dup.isAlert, false);
  assert.match(dup.reason, /Suppressed/);
});

test('forwards distinct messages even within the window', () => {
  engine.processLog(mkLog());
  const distinct = engine.processLog(
    mkLog({
      errorCode: 429,
      serviceName: 'notification-svc',
      message: 'Rate limit exceeded: SendGrid email API limit hit',
    })
  );
  assert.equal(distinct.isAlert, true);
});

test('forwards again once the suppression window expires', () => {
  engine.processLog(mkLog({ timestamp: 1_000_000 }));
  const later = engine.processLog(
    mkLog({ timestamp: 1_000_000 + 61_000 })
  );
  assert.equal(later.isAlert, true);
  assert.match(later.reason, /window expired/i);
});

test('tracks noise-reduction stats across forwarded and suppressed logs', () => {
  engine.processLog(mkLog());
  engine.processLog(mkLog({ message: 'Database connection timeout [r1]' }));
  const stats = engine.getStats();
  assert.equal(stats.totalLogsReceived, 2);
  assert.equal(stats.totalAlertsForwarded, 1);
  assert.equal(stats.totalAlertsSuppressed, 1);
  assert.equal(stats.noiseReductionPercentage, 50);
});

test('caps tracked services to bound memory usage', () => {
  for (let i = 0; i < 300; i++) {
    engine.processLog(mkLog({ serviceName: `service-${i}` }));
  }
  assert.ok(engine.getStats().activeServicesCount <= 200);
});

test('resetStats clears counters and groups', () => {
  engine.processLog(mkLog());
  engine.resetStats();
  const stats = engine.getStats();
  assert.equal(stats.totalLogsReceived, 0);
  assert.equal(stats.totalAlertsForwarded, 0);
  assert.equal(engine.getRecentAlerts().length, 0);
});
