import { useEffect, useRef } from 'react';

/**
 * Animated feed-forward network drawn on canvas.
 * Signals travel layer→layer (a "forward pass"); nodes near the pointer light up.
 */
const LAYERS = [4, 7, 9, 7, 3];

interface Node { x: number; y: number; l: number; glow: number }
interface Pulse { from: Node; to: Node; t: number; speed: number }

export default function NeuralField({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = 1;
    let nodes: Node[] = [];
    let layers: Node[][] = [];
    let pulses: Pulse[] = [];
    const mouse = { x: -9999, y: -9999 };
    let raf = 0;
    let visible = true;
    let lastSpawn = 0;

    const layout = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layers = LAYERS.map((count, li) => {
        const x = w * (0.08 + (0.84 * li) / (LAYERS.length - 1));
        return Array.from({ length: count }, (_, i) => ({
          x,
          y: h * (0.5 + ((i - (count - 1) / 2) * Math.min(0.1, 0.8 / count))),
          l: li,
          glow: 0,
        }));
      });
      nodes = layers.flat();
    };

    const spawnWave = () => {
      // A forward pass starts at a random input node and fans out.
      const src = layers[0][Math.floor(Math.random() * layers[0].length)];
      src.glow = 1;
      const targets = layers[1].filter(() => Math.random() < 0.55);
      targets.forEach((to) => pulses.push({ from: src, to, t: 0, speed: 0.012 + Math.random() * 0.01 }));
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);

      // edges
      ctx.lineWidth = 1;
      for (let li = 0; li < layers.length - 1; li++) {
        for (const a of layers[li]) {
          for (const b of layers[li + 1]) {
            const near = Math.max(a.glow, b.glow);
            ctx.strokeStyle = `rgba(236,235,230,${0.06 + near * 0.14})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }

      // pulses
      if (!reduced) {
        if (time - lastSpawn > 650) { spawnWave(); lastSpawn = time; }
        const next: Pulse[] = [];
        for (const p of pulses) {
          p.t += p.speed;
          if (p.t >= 1) {
            p.to.glow = 1;
            const layer = layers[p.to.l + 1];
            if (layer && Math.random() < 0.8) {
              const fan = layer.filter(() => Math.random() < 0.3).slice(0, 3);
              fan.forEach((to) => next.push({ from: p.to, to, t: 0, speed: p.speed }));
            }
            continue;
          }
          const x = p.from.x + (p.to.x - p.from.x) * p.t;
          const y = p.from.y + (p.to.y - p.from.y) * p.t;
          const tail = 0.08;
          const tx = p.from.x + (p.to.x - p.from.x) * Math.max(0, p.t - tail);
          const ty = p.from.y + (p.to.y - p.from.y) * Math.max(0, p.t - tail);
          const g = ctx.createLinearGradient(tx, ty, x, y);
          g.addColorStop(0, 'rgba(212,255,58,0)');
          g.addColorStop(1, 'rgba(212,255,58,0.9)');
          ctx.strokeStyle = g; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
          next.push(p);
        }
        pulses = next.slice(-160);
      }

      // nodes
      for (const n of nodes) {
        const d = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (d < 120) n.glow = Math.max(n.glow, 1 - d / 120);
        const r = 3 + n.glow * 2.5;
        if (n.glow > 0.05) {
          ctx.fillStyle = `rgba(212,255,58,${n.glow * 0.18})`;
          ctx.beginPath(); ctx.arc(n.x, n.y, r + 8 * n.glow, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = n.glow > 0.05 ? `rgba(212,255,58,${0.4 + n.glow * 0.6})` : '#08090b';
        ctx.strokeStyle = `rgba(236,235,230,${0.35 + n.glow * 0.5})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        n.glow *= 0.955;
      }

      if (!reduced && visible) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      if (reduced) draw(0);
    };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; };

    layout();
    raf = requestAnimationFrame(draw);

    const ro = new ResizeObserver(() => { layout(); if (reduced) draw(0); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was && !reduced) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    window.addEventListener('pointermove', onMove);
    document.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
