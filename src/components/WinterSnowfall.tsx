import React, { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  opacity: number;
  isCrystal: boolean;
  rotation: number;
  rotSpeed: number;
  color: string;
  halo: string;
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
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 640;
    const flakeCount = isMobile ? 40 : 75;

    const palette = [
      { color: '255, 255, 255', halo: '125, 211, 252' }, // crisp white + sky-300 halo (visible on light & dark)
      { color: '224, 242, 254', halo: '56, 189, 248' },  // icy sky-100 + sky-400 halo
      { color: '186, 230, 253', halo: '14, 165, 233' },  // frost sky-200 + sky-500 halo
    ];

    const createFlake = (randomY = false): Snowflake => {
      const radius = 2.0 + Math.random() * 3.4;
      const isCrystal = Math.random() > 0.72;
      const pick = palette[Math.floor(Math.random() * palette.length)];
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -15 - Math.random() * 50,
        radius,
        speedY: 0.55 + Math.random() * 1.15 + radius * 0.1,
        swayAmp: 0.4 + Math.random() * 0.9,
        swayFreq: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.55 + Math.random() * 0.4,
        isCrystal,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.018,
        color: pick.color,
        halo: pick.halo,
      };
    };

    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () =>
      createFlake(true)
    );

    const drawCrystal = (f: Snowflake) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rotation);
      const r = f.radius * 1.7;
      ctx.strokeStyle = `rgba(${f.color}, ${f.opacity})`;
      ctx.shadowColor = `rgba(${f.halo}, 0.65)`;
      ctx.shadowBlur = 6;
      ctx.lineWidth = 1.15;
      ctx.lineCap = 'round';

      for (let k = 0; k < 3; k++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
      }
      ctx.restore();
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    let tick = 0;
    const render = () => {
      if (document.hidden) {
        animId = requestAnimationFrame(render);
        return;
      }

      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;
        f.rotation += f.rotSpeed;

        if (f.y > height + 16) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x > width + 14) f.x = -14;
        if (f.x < -14) f.x = width + 14;

        if (f.isCrystal) {
          drawCrystal(f);
        } else {
          const outerR = f.radius * 2.2;
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, outerR);
          grad.addColorStop(0, `rgba(${f.color}, ${f.opacity})`);
          grad.addColorStop(0.45, `rgba(${f.halo}, ${f.opacity * 0.55})`);
          grad.addColorStop(1, `rgba(${f.halo}, 0)`);

          ctx.beginPath();
          ctx.arc(f.x, f.y, outerR, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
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
    />
  );
};
