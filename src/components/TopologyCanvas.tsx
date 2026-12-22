import { useEffect, useRef } from "react";
import type { EmotionVector } from "../lib/types";

export function TopologyCanvas({ emotions }: { emotions: EmotionVector }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    let raf = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#0c1422";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(58,212,224,0.18)";
      for (let x = 0; x < w; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const t = frame / 40;
      const joy = emotions.joy / 100;
      const fear = emotions.fear / 100;
      ctx.beginPath();
      for (let i = 0; i <= 80; i += 1) {
        const u = (i / 80) * Math.PI * 2;
        const x = w / 2 + Math.cos(u + t) * (48 + joy * 28) + Math.sin(u * 2) * 10;
        const y = h / 2 + Math.sin(u * 1.3 + t * 0.7) * (28 + fear * 22);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "#ff7a33";
      ctx.lineWidth = 2;
      ctx.stroke();

      const px = w / 2 + Math.cos(t) * (36 + emotions.trust / 4);
      const py = h / 2 + Math.sin(t * 1.2) * (22 + emotions.anticipation / 6);
      ctx.fillStyle = "#3ad4e0";
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      frame += 1;
      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [emotions]);

  return <canvas ref={ref} width={420} height={180} style={{ width: "100%", borderRadius: 10 }} />;
}
