'use client';

import React, { useState, useEffect } from 'react';
import { SidebarNavigation, NavTab } from '@/components/SidebarNavigation';
import { HeaderHUD } from '@/components/HeaderHUD';
import { GlobalTelemetryNetwork } from '@/components/GlobalTelemetryNetwork';
import { CriticalNowPanel } from '@/components/CriticalNowPanel';
import { StitchKpiCards } from '@/components/StitchKpiCards';
import { LiveChart } from '@/components/LiveChart';
import { ServiceBreakdownTable } from '@/components/ServiceBreakdownTable';
import { TelemetryStreamPanel } from '@/components/TelemetryStreamPanel';
import { CooldownMatrixGrid } from '@/components/CooldownMatrixGrid';
import { LevenshteinSandbox } from '@/components/LevenshteinSandbox';
import { AnalyticsPanel } from '@/components/AnalyticsPanel';
import { AlertFeed } from '@/components/AlertFeed';
import { IncidentInspectorSheet } from '@/components/IncidentInspectorSheet';
import { ConfigModal } from '@/components/ConfigModal';
import { LogInjectorModal } from '@/components/LogInjectorModal';
import { useAlertStream } from '@/hooks/useAlertStream';
import { RawLog, CriticalAlert } from '@/lib/types';
import { cyberAudio } from '@/lib/audio';

export default function Home() {
  const [activeTab, setActiveTab] = useState<NavTab>('stream');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [selectedInspectItem, setSelectedInspectItem] = useState<RawLog | CriticalAlert | null>(null);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isInjectModalOpen, setIsInjectModalOpen] = useState(false);

  const {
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
    updateSuppressionWindowMs,
  } = useAlertStream();

  useEffect(() => {
    cyberAudio.setMuted(muted);
  }, [muted]);

  const suppressionRate = stats.totalLogsReceived > 0
    ? (stats.totalAlertsSuppressed / stats.totalLogsReceived) * 100
    : 0;

  const tabLabels: Record<NavTab, string> = {
    stream: 'Telemetry Ingest Stream',
    cooldown: 'Active Cooldown Matrix',
    alerts: 'Dispatched Alerts Feed',
    sandbox: 'Similarity Evaluator',
    analytics: 'Metrics & Analytics',
    config: 'Engine Parameters',
  };

  const handleUpdateWindowMs = (ms: number) => {
    updateSuppressionWindowMs(ms);
  };

  return (
    <div className="min-h-screen w-screen stitch-dashboard-bg text-zinc-100 flex overflow-hidden font-sans selection:bg-[#84CC16]/30 selection:text-white">
      {/* Dual Left Navigation Rail & Sidebar */}
      <SidebarNavigation
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === 'config') {
            setIsConfigOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        muted={muted}
        onToggleMute={() => setMuted(!muted)}
        suppressionRate={suppressionRate}
        totalIngested={stats.totalLogsReceived}
        recentAlertCount={recentAlerts.length}
      />

      {/* Main Content Area */}
      <div className="flex-1 h-screen flex flex-col md:pl-[276px] overflow-y-auto">
        <div className="p-6 max-w-[1600px] w-full mx-auto flex flex-col flex-1">
          {/* Top Header HUD */}
          <HeaderHUD
            isConnected={isConnected}
            stats={stats}
            isPaused={isPaused}
            onTogglePause={togglePause}
            onInjectBurst={injectOutageBurst}
            onResetStats={resetStats}
            activeTabLabel={tabLabels[activeTab]}
            onOpenConfig={() => setIsConfigOpen(true)}
            onOpenInjectModal={() => setIsInjectModalOpen(true)}
          />

          {/* Workspace Views */}
          {activeTab === 'stream' && (
            <div className="space-y-6">
              {/* Global Telemetry Network 3D Operational Globe Centerpiece */}
              <GlobalTelemetryNetwork isOutageActive={isPaused} />

              {/* Critical Now: top severity incidents */}
              <CriticalNowPanel
                alerts={recentAlerts}
                onSelectAlert={(alert) => setSelectedInspectItem(alert)}
              />

              {/* High Impact KPI Cards */}
              <StitchKpiCards
                stats={stats}
                suppressionWindowMs={config.suppressionWindowMs}
              />

              <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6">
                <div>
                  <LiveChart data={chartData} />
                </div>
                <div>
                  <ServiceBreakdownTable services={serviceBreakdown} />
                </div>
              </div>

              <TelemetryStreamPanel
                logs={logs}
                alerts={recentAlerts}
                onClearBuffer={clearLogs}
                onSelectLog={(log) => setSelectedInspectItem(log)}
                isPaused={isPaused}
                onTogglePause={togglePause}
              />
            </div>
          )}

          {activeTab === 'alerts' && (
            <div className="space-y-6">
              <AlertFeed 
                alerts={recentAlerts} 
                onInjectDuplicate={(alert) => {
                  injectDuplicate(alert);
                }}
              />
            </div>
          )}

          {activeTab === 'cooldown' && (
            <CooldownMatrixGrid
              alerts={recentAlerts}
              suppressionWindowMs={config.suppressionWindowMs}
              onSelectAlert={(alert) => setSelectedInspectItem(alert)}
            />
          )}

          {activeTab === 'sandbox' && <LevenshteinSandbox />}

          {activeTab === 'analytics' && (
            <AnalyticsPanel stats={stats} serviceBreakdown={serviceBreakdown} />
          )}

          {/* Footer Bar */}
          <footer className="mt-8 pt-4 border-t border-white/10 text-[11px] font-mono text-zinc-500 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#84CC16]" />
              <span className="font-bold text-zinc-300">Alert Ops</span>
              <span>• Intelligent Alert Fatigue Reducer &amp; Telemetry Attenuation Engine</span>
            </div>
            <div>Levenshtein Distance &amp; Cooldown Matrix Engine Active</div>
          </footer>
        </div>
      </div>

      {/* Incident Inspector Slide-Over Drawer */}
      <IncidentInspectorSheet
        item={selectedInspectItem}
        onClose={() => setSelectedInspectItem(null)}
      />

      {/* Engine Configuration Modal */}
      <ConfigModal
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        suppressionWindowMs={config.suppressionWindowMs}
        onUpdateWindowMs={handleUpdateWindowMs}
      />

      {/* Log Injector Modal */}
      <LogInjectorModal
        isOpen={isInjectModalOpen}
        onClose={() => setIsInjectModalOpen(false)}
        onInject={(logData) => {
          injectCustomLog(logData);
        }}
      />
    </div>
  );
}

