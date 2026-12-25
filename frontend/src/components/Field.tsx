import { useEffect, useRef } from "react";

export function Field() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const g = c.getContext("2d")!;
    let w = 0,
      h = 0,
      mx = -999,
      my = -999,
      frame = 0;
    let waves: { x: number; y: number; t: number }[] = [];
    const resize = () => {
      w = innerWidth;
      h = innerHeight;
      const d = Math.min(devicePixelRatio, 2);
      c.width = w * d;
      c.height = h * d;
      g.setTransform(d, 0, 0, d, 0, 0);
    };
    const move = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };
    const down = (e: PointerEvent) => {
      waves.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (now: number) => {
      g.clearRect(0, 0, w, h);
      waves = waves.filter((v) => now - v.t < 1800);
      for (let y = 20; y < h; y += 36) {
        for (let x = 20; x < w; x += 36) {
          const near = Math.max(0, 1 - Math.hypot(mx - x, my - y) / 240);
          let a = Math.sin(x * 0.006 + now * 0.0004) + Math.cos(y * 0.008 - now * 0.0003);
          if (near > 0) a = Math.atan2(my - y, mx - x);
          let boost = near;
          for (const v of waves) {
            const gap = Math.abs(Math.hypot(v.x - x, v.y - y) - (now - v.t) * 0.6);
            if (gap < 50) {
              boost = 1 - gap / 50;
              a += boost * 2;
            }
          }
          const len = 6 + boost * 14;
          g.strokeStyle = boost > 0.15 ? `rgba(183,166,255,${0.3 + boost * 0.7})` : "rgba(255,255,255,0.11)";
          g.lineWidth = 1.5 + boost * 2;
          g.beginPath();
          g.moveTo(x - (Math.cos(a) * len) / 2, y - (Math.sin(a) * len) / 2);
          g.lineTo(x + (Math.cos(a) * len) / 2, y + (Math.sin(a) * len) / 2);
          g.stroke();
        }
      }
      if (!still) frame = requestAnimationFrame(draw);
    };
    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", move);
    addEventListener("pointerdown", down);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
    };
  }, []);
  return <canvas ref={ref} className="field" aria-hidden="true" />;
}
