import { useEffect, useRef } from 'react';
import './GridWave.css'; // optional: separate CSS if needed

export default function GridWave({ cols = 20, rows = 15, speed = 8 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');


    function resize() {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.floor(rect.width * window.devicePixelRatio);
      canvas.height = Math.floor(rect.height * window.devicePixelRatio);
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    }
    resize();
    const onResize = () => resize();
    window.addEventListener('resize', onResize);

    let last = 0;
    let col = 0;
    let dir = 1; // 1 -> right, -1 -> left
    let cellAccumulator = 0;
    let hue = 130; // start green-ish

    function drawGrid(ctx, width, height, cols, rows, theme) {
      const cellW = width / cols;
      const cellH = height / rows;
      ctx.clearRect(0, 0, width, height);

      // Frame
      ctx.strokeStyle = theme.frame;
      ctx.lineWidth = 3;
      ctx.strokeRect(0.5, 0.5, width - 1, height - 1);

      // Grid lines
      ctx.lineWidth = 1;
      ctx.strokeStyle = theme.grid;
      ctx.beginPath();
      for (let c = 1; c < cols; c++) {
        const x = Math.floor(c * cellW) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let r = 1; r < rows; r++) {
        const y = Math.floor(r * cellH) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
    }

    function fillColumn(ctx, width, height, cols, rows, colIndex, color, alpha = 1) {
      const cellW = width / cols;
      const cellH = height / rows;
      ctx.fillStyle = color;
      const x = Math.floor(colIndex * cellW);
      ctx.globalAlpha = alpha;
      ctx.fillRect(x + 1, 1, Math.ceil(cellW) - 2, height - 2);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        const y = Math.floor(r * cellH);
        ctx.strokeRect(x + 1.5, y + 1.5, Math.ceil(cellW) - 3, Math.ceil(cellH) - 3);
      }
    }

    function frame(ts) {
      if (!last) last = ts;
      const dt = (ts - last) / 1000;
      last = ts;

      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;

      const theme = {
        frame: 'rgba(55, 55, 55, 1)',
        grid: 'rgba(40, 40, 40, 1)',
      };
      drawGrid(ctx, width, height, cols, rows, theme);

      // Move columns
      cellAccumulator += dt * speed;
      if (cellAccumulator >= 1) {
        const steps = Math.floor(cellAccumulator);
        col += dir * steps;
        cellAccumulator -= steps;
      }

      // Bounce
      if (col >= cols - 1) dir = -1;
      if (col <= 0) dir = 1;

      hue = (hue + dt * 30) % 360;

      const spread = 4;
      for (let i = spread; i >= 0; i--) {
        const cc = col - i * dir;
        if (cc >= 0 && cc < cols) {
          const falloff = 1 - i / (spread + 0.0001);
          const alpha = 0.25 + 0.75 * falloff;
          const color = `hsl(${hue}, 90%, ${50 - i * 10}%)`;
          fillColumn(ctx, width, height, cols, rows, cc, color, alpha);
        }
      }

      requestAnimationFrame(frame);
    }

    const raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [cols, rows, speed]);

  return (
    <div className="grid-shell">
      <canvas ref={canvasRef} className="grid-canvas" />
    </div>
  );
}
