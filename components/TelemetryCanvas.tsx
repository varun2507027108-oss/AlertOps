'use client';

import React, { useRef, useEffect } from 'react';

interface TelemetryCanvasProps {
  logRate: number;
  theme?: 'dark' | 'light';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  type: 'ingest' | 'muted' | 'dispatched';
}

export function TelemetryCanvas({ logRate, theme = 'dark' }: TelemetryCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isLight = theme === 'light';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];

    const handleResize = () => {
      if (canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = 140;
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Particle spawner
    const spawnParticle = () => {
      const w = canvas.width;
      const h = canvas.height;
      const typeRand = Math.random();
      const type: 'ingest' | 'muted' | 'dispatched' = typeRand < 0.75 ? 'muted' : 'dispatched';

      particles.push({
        x: 20,
        y: h / 2 + (Math.random() * 20 - 10),
        vx: 2 + Math.random() * 2.5,
        vy: (Math.random() - 0.5) * 0.8,
        size: Math.random() * 2.5 + 1.5,
        color: type === 'muted' ? (isLight ? '#65a30d' : '#a3e635') : (isLight ? '#ea580c' : '#f97316'),
        alpha: 0.9,
        type,
      });
    };

    let lastSpawn = 0;

    const render = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw subtle grid line guide
      const h = canvas.height;
      const w = canvas.width;

      ctx.strokeStyle = isLight ? 'rgba(220, 223, 232, 0.6)' : 'rgba(35, 41, 56, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Spawn based on log rate
      const spawnInterval = Math.max(80, 400 / Math.max(1, logRate));
      if (time - lastSpawn > spawnInterval) {
        spawnParticle();
        lastSpawn = time;
      }

      // Update and draw particles
      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;

        // Splitting trajectory in the middle
        if (p.x > w * 0.4 && p.x < w * 0.7) {
          if (p.type === 'muted') {
            p.vy += 0.05; // Curve down (muted sink)
            p.alpha -= 0.008;
          } else {
            p.vy -= 0.05; // Curve up (dispatched pipeline)
          }
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        // Glow effect for dispatched
        if (p.type === 'dispatched' && !isLight) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6;
          ctx.fill();
        }
        ctx.restore();
      });

      // Filter dead particles
      particles = particles.filter((p) => p.x < w && p.alpha > 0);

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [logRate, isLight]);

  return (
    <div className={`w-full h-[140px] relative rounded-xl border font-mono ${
      isLight ? 'bg-white border-slate-200' : 'bg-[#0a0c10] border-[#232938]'
    } overflow-hidden`}>
      <div className="absolute top-2.5 left-3 text-[10px] font-bold text-lime-400 flex items-center gap-1.5 z-10 tracking-wider">
        <span className="w-2 h-2 rounded-full bg-lime-400 animate-telemetry-pulse" />
        <span className="text-slate-300">[STREAM.PARTICLES]</span>
        <span className="text-slate-500">// REALTIME ATTENUATION FLOW</span>
      </div>
      <div className="absolute bottom-2.5 left-3 text-[9px] text-slate-400 z-10 flex items-center gap-3">
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-lime-400" /> Muted Noise Dissolve</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-orange-500" /> Actionable Signal Dispatch</span>
      </div>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
