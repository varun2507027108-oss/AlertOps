import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AlertOps — Intelligent Alert Fatigue Reducer | Real-Time Telemetry & Cooldown Matrix',
  description: 'Smart API middleware proxy that deduplicates error traces across application microservices in real-time, muting noise and preventing alert fatigue.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,300..800;1,300..800&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

