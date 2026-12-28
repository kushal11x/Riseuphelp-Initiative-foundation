import React, { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  spriteIdx: number;
}

function createOrbSprite(coreColor: string, haloColor: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 15);
    grad.addColorStop(0, `rgba(${coreColor}, 1)`);
    grad.addColorStop(0.42, `rgba(${haloColor}, 0.55)`);
    grad.addColorStop(1, `rgba(${haloColor}, 0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(16, 16, 15, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

function createCrystalSprite(coreColor: string, haloColor: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d');
  if (g) {
    g.translate(16, 16);
    g.strokeStyle = `rgba(${coreColor}, 0.95)`;
    g.shadowColor = `rgba(${haloColor}, 0.7)`;
    g.shadowBlur = 4;
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.moveTo(-10, 0);
      g.lineTo(10, 0);
      g.stroke();
    }
  }
  return c;
}

export const WinterSnowfall: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Pre-render 3 lightweight 32x32 sprites once (zero per-frame gradient/shadow allocations)
    const sprites = [
      createOrbSprite('255, 255, 255', '125, 211, 252'),
      createOrbSprite('224, 242, 254', '56, 189, 248'),
      createCrystalSprite('255, 255, 255', '56, 189, 248'),
    ];

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 640;
    const flakeCount = isMobile ? 24 : 42;

    const createFlake = (randomY = false): Snowflake => {
      const isCrystal = Math.random() > 0.7;
      const size = isCrystal ? 12 + Math.random() * 8 : 7 + Math.random() * 9;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -20 - Math.random() * 40,
        size,
        speedY: 32 + Math.random() * 42, // pixels per second
        swayAmp: 0.25 + Math.random() * 0.55,
        swayFreq: 0.8 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.55 + Math.random() * 0.4,
        spriteIdx: isCrystal ? 2 : Math.random() > 0.45 ? 0 : 1,
      };
    };

    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () =>
      createFlake(true)
    );

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize, { passive: true });

    let lastTime = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        f.x += Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp;

        if (f.y > height + 20) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x > width + 16) f.x = -16;
        if (f.x < -16) f.x = width + 16;

        ctx.globalAlpha = f.alpha;
        ctx.drawImage(sprites[f.spriteIdx], f.x, f.y, f.size, f.size);
      }
      ctx.globalAlpha = 1;
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-40"
      style={{ contain: 'strict', willChange: 'transform' }}
    />
  );
};
