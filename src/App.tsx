import { useEffect, useRef } from "react";

const BLOCK_HEIGHT = 24;
const START_WIDTH = 140;

type Block = {
  x: number;
  y: number;
  width: number;
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const blocks = useRef<Block[]>([]);
  const active = useRef<Block & { dir: number }>({ x: 0, y: 0, width: START_WIDTH, dir: 1 });
  const speed = useRef(3);
  const score = useRef(0);
  const failed = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      reset();
    };

    const reset = () => {
      score.current = 0;
      speed.current = 3;
      failed.current = false;

      const base: Block = {
        x: canvas.width / 2 - START_WIDTH / 2,
        y: canvas.height - BLOCK_HEIGHT,
        width: START_WIDTH,
      };

      blocks.current = [base];
      active.current = {
        x: 0,
        y: base.y - BLOCK_HEIGHT,
        width: START_WIDTH,
        dir: 1,
      };
    };

    const tap = () => {
      if (failed.current) {
        reset();
        return;
      }

      const top = blocks.current[blocks.current.length - 1];
      const left = Math.max(active.current.x, top.x);
      const right = Math.min(active.current.x + active.current.width, top.x + top.width);
      const overlap = right - left;

      if (overlap <= 0) {
        failed.current = true;
        return;
      }

      const newBlock: Block = {
        x: left,
        y: active.current.y,
        width: overlap,
      };

      blocks.current.push(newBlock);
      score.current++;
      speed.current += 0.15;

      active.current = {
        x: 0,
        y: newBlock.y - BLOCK_HEIGHT,
        width: overlap,
        dir: 1,
      };
    };

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!failed.current) {
        active.current.x += speed.current * active.current.dir;
        if (
          active.current.x <= 0 ||
          active.current.x + active.current.width >= canvas.width
        ) {
          active.current.dir *= -1;
        }
      }

      blocks.current.forEach((b, i) => {
        ctx.fillStyle = `hsl(${i * 14}, 80%, 55%)`;
        ctx.fillRect(b.x, b.y, b.width, BLOCK_HEIGHT);
      });

      if (!failed.current) {
        ctx.fillStyle = "#fff";
        ctx.fillRect(
          active.current.x,
          active.current.y,
          active.current.width,
          BLOCK_HEIGHT
        );
      }

      ctx.fillStyle = "#fff";
      ctx.font = "bold 48px Arial";
      ctx.textAlign = "center";
      ctx.fillText(score.current.toString(), canvas.width / 2, 80);

      if (failed.current) {
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#ff4d4f";
        ctx.font = "bold 42px Arial";
        ctx.fillText("MISSED", canvas.width / 2, canvas.height / 2 - 20);
        ctx.font = "24px Arial";
        ctx.fillStyle = "#fff";
        ctx.fillText("Tap to restart", canvas.width / 2, canvas.height / 2 + 30);
      }

      requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("click", tap);
    window.addEventListener("touchstart", tap, { passive: true });

    loop();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("click", tap);
      window.removeEventListener("touchstart", tap);
    };
  }, []);

  return <canvas ref={canvasRef} style={{ display: "block", background: "#2c3e50" }} />;
}
