# AlertOps — Design System & Visual Specification

This document defines the semantic design tokens, color hierarchy, typography, visual patterns, and interactive component rules for the **AlertOps** interface.

---

## 🎨 Color Palette & Semantic Tokens

AlertOps uses a **Dark Moss & Glassmorphism** color scheme paired with tactical status accents for microservices, error severity, and signal dispatches.

### Base Environment Tokens
- **Canvas Background**: `#080A09` (Ultra-deep slate/emerald dark backdrop)
- **Glass Panel Surface**: `rgba(18, 22, 20, 0.75)` with `backdrop-filter: blur(16px)`
- **Glass Panel Border**: `rgba(255, 255, 255, 0.1)` (`border-white/10`)
- **Card Highlight Border**: `rgba(255, 255, 255, 0.2)` (`border-white/20`)

### Tactical Accents & Status Indicators

| Semantic Role | Color | Hex / Tailwind Token | Application |
| :--- | :--- | :--- | :--- |
| **Active Stream / Normal** | Electric Moss Green | `#84CC16` (`text-lime-500` / `bg-[#84CC16]`) | Live telemetry stream pulses, active ingest status, primary CTAs |
| **Dispatched Signal / Microservice** | Sapphire Blue | `#3B82F6` (`text-blue-400` / `bg-blue-500/10`) | Microservice tags (`[payment-api]`, `[auth-service]`), JSON export buttons |
| **500 Critical Error / Alert** | Crimson Red | `#EF4444` (`text-rose-400` / `bg-rose-950/80`) | 500 error code badges, emergency outage burst triggers |
| **429 Rate Limit / Warning** | Warm Amber | `#F59E0B` (`text-amber-400` / `bg-amber-950/80`) | 429 rate-limiting tags, Levenshtein match distance highlights |
| **Suppressed Noise / Muted Log** | Tactical Slate | `#64748B` (`text-slate-400` / `bg-white/5`) | Suppressed duplicate counter, muted stream entries, background labels |

---

## 📐 Typography & Text Hierarchy

AlertOps pairs **sans-serif** body text for scannability with **monospace typography** for telemetry data, error codes, and microservice metrics.

- **Primary Sans**: `Inter`, `-apple-system`, `BlinkMacSystemFont`, `sans-serif`
- **Telemetry Mono**: `JetBrains Mono`, `Fira Code`, `ui-monospace`, `monospace`

```css
/* Typography Scale */
.text-display  { font-size: 1.75rem; line-height: 2.25rem; font-weight: 800; font-family: var(--font-mono); }
.text-title    { font-size: 1.125rem; line-height: 1.75rem; font-weight: 700; font-family: var(--font-sans); }
.text-subtitle { font-size: 0.875rem; line-height: 1.25rem; font-weight: 600; font-family: var(--font-mono); }
.text-body     { font-size: 0.75rem;  line-height: 1.125rem; font-weight: 400; font-family: var(--font-sans); }
.text-badge    { font-size: 0.625rem; line-height: 0.875rem; font-weight: 700; font-family: var(--font-mono); }
```

---

## 🔮 Surface Architecture (Glassmorphism & Depth)

Components follow a 3-tier Z-axis layering strategy to maintain visual contrast across rich data grids:

```
┌────────────────────────────────────────────────────────┐
│ Modal Layer (z-50)                                     │
│ bg-black/80 + backdrop-blur-md + border-white/20       │
├────────────────────────────────────────────────────────┤
│ Glass Panel Card (z-10)                                │
│ bg-black/40 + backdrop-blur-sm + border-white/10       │
├────────────────────────────────────────────────────────┤
│ Canvas Base (z-0)                                      │
│ bg-[#080A09] + subtle animated noise grid              │
└────────────────────────────────────────────────────────┘
```

### CSS Glass Panel Class (`app/globals.css`)
```css
.glass-panel {
  background: rgba(12, 16, 14, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}
```

---

## ⚡ Micro-Interactions & Tactile Button Feedback

Buttons and interactive inputs utilize responsive hover transforms and click compression effects (`tactile-btn`):

```css
.tactile-btn {
  transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}

.tactile-btn:hover {
  transform: translateY(-1px);
  filter: brightness(1.15);
}

.tactile-btn:active {
  transform: translateY(0.5px) scale(0.98);
  filter: brightness(0.95);
}
```

---

## 🧩 Component Architecture Map

| Component | Responsibilities | Key Design Tokens |
| :--- | :--- | :--- |
| **`HeaderHUD.tsx`** | Top navigation bar, live status stream controls, and emergency outage burst trigger | `.glass-panel`, `#84CC16` Live Badge, Crimson Outage Button |
| **`StitchKpiCards.tsx`** | High-level metrics for Ingest Count, Noise Attenuation Rate %, and Dispatched Signals | 4-column metric grid, gradient glow borders, monospace value counters |
| **`LiveChart.tsx`** | Real-time Recharts area chart comparing Raw Ingest vs Forwarded Signals | Gradient fill `#84CC16` & `#EF4444`, responsive container, custom tooltip |
| **`TelemetryStreamPanel.tsx`** | Ingest buffer showing unmuted raw telemetry error traces | Monospace terminal, `Search` icon flex-centered, filter segmented pills |
| **`AlertFeed.tsx`** | Actionable forwarded signal feed with inline expanders and silencers | Sapphire service badges, Levenshtein distance match %, JSON/CSV export actions |
| **`CooldownMatrixGrid.tsx`** | Grid showing per-service rate limits, suppression windows, and active cooldown states | Service cards, status progress meters, hover glow states |
| **`LogInjectorModal.tsx`** | Manual test payload injection modal | Dark backdrop `bg-black/80`, centered inputs, blue submit button |

---

## 🔊 Audio Feedback Specification

AlertOps integrates Web Audio API synthesized sound cues to provide instant feedback without external media files:

- **Click Event**: Short 800Hz sine wave pop (40ms)
- **Burst Outage Trigger**: Sawtooth low-frequency alarm sweep (150Hz $\rightarrow$ 60Hz)
- **Alert Dispatch**: Dual-frequency harmonic chime (523Hz + 659Hz)
- **Clear Buffer**: White noise burst decay (80ms)

---

## 📐 Spacing & Grid System

- **Container Max Width**: `1600px` (`max-w-[1600px]`)
- **Panel Padding**: `1.25rem` (`p-5`)
- **Card Gap**: `1rem` (`gap-4`)
- **Input Height**: `2.25rem` (`py-1.5 px-3`)
