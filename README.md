# AlertOps — Intelligent Alert Fatigue Reducer

> **Real-time telemetry stream filtering, fuzzy string matching (Levenshtein distance), 3D geographic incident intelligence, and an automated microservice cooldown matrix engine built for high-velocity DevOps & SRE environments.**

---

## ⚡ Overview

In modern cloud infrastructure, microservices often produce **thousands of redundant 500/400 error logs** during incidents, flooding on-call engineers on PagerDuty, Slack, and Discord with notification storms.

**AlertOps** acts as an intelligent middleware filter that sits between raw telemetry streams and notification dispatchers. Using **sliding window deduplication**, **Levenshtein distance string comparison**, and **service cooldown matrices**, AlertOps attenuates up to 90%+ of log noise while guaranteeing critical primary signals are forwarded immediately.

---

## ✨ Key Features

- 🛰️ **3D Global Incident Command Center**: Geographic incident intelligence visualizing regional error spikes across global datacenters (Mumbai, US-East, Frankfurt, Singapore, Tokyo) using Three.js & WebGL.
- 🧮 **Levenshtein Fuzzy Matching Engine**: Automatically groups similar stack traces and message variations (e.g., `Database connection timeout [retry 1]` vs `[retry 2]`) using edit distance thresholds.
- 📊 **Dense Microservice Cooldown Matrix**: High-density SRE incident table with real-time tabular timers, triage category filters (`ALL`, `CRITICAL 500+`, `RATE LIMIT 429`, `MUTED`), and single-row inline pattern trace inspection.
- ⏱️ **Sliding Suppression Windows**: Per-service suppression windows and threshold controls to prevent alert cascading.
- 🚨 **Actionable Signal Feed**: Dedicated dispatched alert feed with one-click silencers, string payload diff inspectors, and export capabilities (JSON & CSV).
- 💬 **Discord Webhook Integration**: Live integration and interactive preview modal for outgoing webhook payloads.
- 🧪 **Interactive Levenshtein Sandbox**: Built-in playground to test string similarity calculations and distance thresholds in real time.
- 🔊 **Tactile Cyber Audio Feedback**: Web Audio API sound effects for stream events, burst triggers, and user interactions.

---

## 🏗️ Architecture & Pipeline

```
[ Microservices / Ingest Stream ] 
               │
               ▼
   [ AlertOps Filter Engine ]
   ├── Sliding Suppression Window (e.g., 60s)
   ├── Levenshtein Distance Evaluator (Distance Threshold ≤ 10)
   └── Per-Service Cooldown Matrix
               │
       ┌───────┴───────┐
       ▼               ▼
[ Muted Noise ]   [ Dispatched Alert Signal ]
(Logs Terminal)   ├── Actionable Alert Feed
                  ├── Global 3D Command Center
                  └── Discord / Webhooks
```

### Levenshtein Distance Suppression Logic
The Levenshtein distance \( lev(a, b) \) between two log messages \( a \) and \( b \) is calculated as:

\[
lev(a, b) = \begin{cases} 
|a| & \text{if } |b| = 0, \\
|b| & \text{if } |a| = 0, \\
lev(\text{tail}(a), \text{tail}(b)) & \text{if } a[0] = b[0], \\
1 + \min \begin{cases} 
lev(\text{tail}(a), b) \\
lev(a, \text{tail}(b)) \\
lev(\text{tail}(a), \text{tail}(b))
\end{cases} & \text{otherwise.}
\end{cases}
\]

If \( lev(\text{new\_log}, \text{recent\_alert}) \le \text{Threshold} \), the incoming log is classified as a duplicate variation and muted.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm** or **bun**

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/varun2507027108-oss/AlertOps.git
   cd AlertOps
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```
   *Required variables:*
   - `DISCORD_WEBHOOK_URL`: Default hook for alert dispatches.
   - `LEVENSHTEIN_THRESHOLD`: Default fuzzy matching sensitivity (integer).
   - `SOCKET_PORT`: Port for the background telemetry engine.

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔌 API Reference

### REST Endpoints

#### `POST /api/logs/inject`
Inject a single custom error log into the live pipeline.
```json
{
  "serviceName": "payment-api",
  "errorCode": 500,
  "message": "Internal Server Error: Database connection timeout [retry 1]"
}
```

#### `POST /api/logs/burst`
Trigger an artificial high-velocity outage burst.
```json
{
  "count": 50,
  "serviceName": "db-cluster-primary",
  "errorCode": 503
}
```

#### `GET /api/health`
Returns current engine status, uptime, and noise attenuation stats.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Language**: TypeScript
- **3D Graphics**: [Three.js](https://threejs.org/) & [react-globe.gl](https://github.com/vasturiano/react-globe.gl)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with Vanilla Glassmorphism design tokens
- **Icons & Visuals**: [Lucide React](https://lucide.react.dev/) & [Recharts](https://recharts.org/)
- **Audio**: Web Audio API synthesized cyber feedback

---

## 📦 Scripts

- `npm run dev`: Starts the Next.js app with the telemetry server.
- `npm run build`: Compiles production build.
- `npm run start`: Runs the production server.
- `npm run lint`: Runs ESLint check.

---

## 🛡️ Security & Privacy

- **No Hardcoded Secrets**: All environment variables are injected dynamically.
- **Webhook Protection**: Discord Webhook URLs are stored transiently in local storage or configured via environment variables.

---

## 📄 License

MIT © [AlertOps](https://github.com/varun2507027108-oss/AlertOps)
