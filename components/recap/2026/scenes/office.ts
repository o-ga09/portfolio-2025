import type { RecapRuntime } from "../runtime";
import { clamp, fitCanvas, random, TAU } from "../utils";

const INK = "#2b0313";
const COLORS = ["#ffe14d", "#8fdcff", "#ff4d8d", "#fff", "#7fdccc", "#ffb067"];
const DESKS = [0.12, 0.42, 0.72];

/** 座標はcanvasの大きさを1とした割合 */
interface Walker {
  color: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  wait: number;
  steps: number;
  isPlayer: boolean;
}

function drawRoom(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
  const tile = width / 9;
  ctx.fillStyle = "#ffe9d2";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#f7d6b4";
  for (let row = 0; row * tile < height; row++) {
    for (let column = row % 2; column < 9; column += 2) {
      ctx.fillRect(column * tile, row * tile, tile, tile);
    }
  }
  ctx.fillStyle = "#ff9dbb";
  ctx.fillRect(0, 0, width, height * 0.1);

  for (const desk of DESKS) {
    const x = width * desk;
    const y = height * 0.2;
    ctx.fillStyle = "#a9682f";
    ctx.beginPath();
    ctx.roundRect(x, y, width * 0.17, height * 0.1, 8);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillRect(x + width * 0.05, y - height * 0.045, width * 0.07, height * 0.07);
    ctx.fillStyle = `hsl(${(time / 20 + desk * 300) % 360} 90% 75%)`;
    ctx.fillRect(x + width * 0.055, y - height * 0.038, width * 0.06, height * 0.05);
  }
}

/** タップした場所へ歩くオフィス。発表で紹介したアプリの雰囲気を再現したもの */
export function mountOffice(runtime: RecapRuntime, canvas: HTMLCanvasElement) {
  let surface = fitCanvas(canvas);
  let ripple: { x: number; y: number; age: number } | null = null;
  const walkers: Walker[] = COLORS.map((color, i) => {
    const x = 0.2 + i * 0.12;
    const y = 0.5 + (i % 3) * 0.12;
    return { color, x, y, targetX: x, targetY: y, wait: 20 + i * 40, steps: 0, isPlayer: i === 0 };
  });
  const player = walkers[0];

  const drawWalker = (
    ctx: CanvasRenderingContext2D,
    walker: Walker,
    width: number,
    height: number,
    dt: number,
  ) => {
    const dx = (walker.targetX - walker.x) * width;
    const dy = (walker.targetY - walker.y) * height;
    const distance = Math.hypot(dx, dy);
    const walking = distance > 3;
    if (walking) {
      const step = Math.min(distance, (walker.isPlayer ? 4 : 2) * dt);
      walker.x += ((dx / distance) * step) / width;
      walker.y += ((dy / distance) * step) / height;
      walker.steps += 0.3 * dt;
    }

    const x = walker.x * width;
    const y = walker.y * height;
    const r = Math.max(13, width * 0.032);
    const top = y - (walking ? Math.abs(Math.sin(walker.steps)) * r * 0.45 : 0);
    const look = walking ? Math.sign(dx) * r * 0.2 : 0;

    ctx.fillStyle = `${INK}33`;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.4, 0, 0, TAU);
    ctx.fill();

    ctx.fillStyle = walker.color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - r * 0.85, top - r * 2.3, r * 1.7, r * 2.2, r * 0.8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    for (const side of [-0.3, 0.3]) {
      ctx.beginPath();
      ctx.arc(x + r * side + look, top - r * 1.6, r * 0.15, 0, TAU);
      ctx.fill();
    }
    if (walker.isPlayer) {
      ctx.font = '900 14px "Zen Kaku Gothic New", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("あなた", x, top - r * 2.6);
    }
  };

  const onClick = (event: MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    player.targetX = clamp((event.clientX - rect.left) / rect.width, 0.05, 0.95);
    player.targetY = clamp((event.clientY - rect.top) / rect.height, 0.38, 0.86);
    ripple = { x: player.targetX, y: player.targetY, age: 0 };
  };
  canvas.addEventListener("click", onClick);

  const removeScene = runtime.addScene(canvas, {
    resize() {
      surface = fitCanvas(canvas);
    },
    draw(time, dt) {
      if (!surface) return;
      const { ctx, width, height } = surface;
      drawRoom(ctx, width, height, runtime.reducedMotion ? 0 : time);

      if (ripple) {
        ripple.age += dt;
        ctx.strokeStyle = `rgba(224, 18, 95, ${clamp(1 - ripple.age / 40)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(
          ripple.x * width,
          ripple.y * height,
          ripple.age * 1.1,
          ripple.age * 0.6,
          0,
          0,
          TAU,
        );
        ctx.stroke();
        if (ripple.age > 40) ripple = null;
      }

      // 手前（下）にいる人ほど後に描く
      for (const walker of walkers.toSorted((a, b) => a.y - b.y)) {
        if (!walker.isPlayer && !runtime.reducedMotion) {
          walker.wait -= dt;
          if (walker.wait < 0) {
            walker.targetX = random(0.06, 0.94);
            walker.targetY = random(0.4, 0.84);
            walker.wait = random(90, 260);
          }
        }
        drawWalker(ctx, walker, width, height, dt);
      }

      // 説明文の下地
      ctx.fillStyle = INK;
      ctx.fillRect(0, height - 42, width, 42);
    },
  });

  return () => {
    canvas.removeEventListener("click", onClick);
    removeScene();
  };
}
