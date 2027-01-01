import type { RecapRuntime } from "../runtime";
import { clamp, fitCanvas, random, TAU } from "../utils";

const LIGHT_COLORS = ["255,40,120", "143,220,255", "255,225,77", "255,120,170"];
const NEAR_COLOR = "255,225,77";
const ROWS = 5;

interface Fan {
  x: number;
  order: number;
  hasLight: boolean;
  color: string;
}

interface Row {
  scale: number;
  y: number;
  color: string;
  fans: Fan[];
}

function createRows(width: number, height: number): Row[] {
  return Array.from({ length: ROWS }, (_, i) => {
    const scale = 0.42 + i * 0.2;
    const count = Math.ceil(width / (44 * scale)) + 1;
    return {
      scale,
      y: height * (0.77 + i * 0.052),
      color: `rgb(${34 - i * 6}, 3, ${16 - i * 2})`,
      fans: Array.from({ length: count }, (_fan, j) => ({
        x: (j * 44 + random(-10, 10)) * scale,
        order: j + i * 3,
        hasLight: Math.random() < 0.62,
        color: LIGHT_COLORS[Math.floor(Math.random() * LIGHT_COLORS.length)],
      })),
    };
  });
}

/**
 * ライブのステージ。照明とペンライトがポインターを追う。
 * getExcitementは会場の盛り上がり（0〜1）を返し、上がると照明が速く動き客席が跳ねる
 */
export function mountStage(
  runtime: RecapRuntime,
  canvas: HTMLCanvasElement,
  getExcitement: () => number = () => 0,
) {
  let surface = fitCanvas(canvas, 1.5);
  let rows: Row[] = [];

  const drawBackground = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#17020b");
    sky.addColorStop(0.62, "#5c0628");
    sky.addColorStop(0.75, "#c40f55");
    sky.addColorStop(0.76, "#2b0313");
    sky.addColorStop(1, "#0c0106");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
  };

  const drawBeams = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    time: number,
    targetX: number,
    excitement: number,
  ) => {
    const count = width < 700 ? 6 : 10;
    const length = height * 1.1;
    for (let i = 0; i < count; i++) {
      const lampX = (width * (i + 0.5)) / count;
      const sway = Math.sin(time * (0.5 + excitement) + i * 1.7) * width * 0.2;
      const angle = Math.atan2(height * 0.8, targetX * 0.65 - lampX * 0.65 + sway);
      const spread = 0.055 + 0.02 * Math.sin(time + i);
      const color = LIGHT_COLORS[i % LIGHT_COLORS.length];
      const alpha = 0.34 + 0.12 * Math.sin(time * 2.1 + i * 2) + excitement * 0.15;

      const beam = ctx.createLinearGradient(
        lampX,
        0,
        lampX + Math.cos(angle) * length,
        Math.sin(angle) * length,
      );
      beam.addColorStop(0, `rgba(${color}, ${alpha * 1.5})`);
      beam.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(lampX - 4, 0);
      ctx.lineTo(lampX + Math.cos(angle - spread) * length, Math.sin(angle - spread) * length);
      ctx.lineTo(lampX + Math.cos(angle + spread) * length, Math.sin(angle + spread) * length);
      ctx.lineTo(lampX + 4, 0);
      ctx.fill();

      const lamp = ctx.createRadialGradient(lampX, 4, 0, lampX, 4, 46);
      lamp.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      lamp.addColorStop(0.25, `rgba(${color}, 0.8)`);
      lamp.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = lamp;
      ctx.fillRect(lampX - 46, 0, 92, 50);
    }

    const haze = ctx.createRadialGradient(
      width / 2,
      height * 0.74,
      0,
      width / 2,
      height * 0.74,
      width * 0.6,
    );
    haze.addColorStop(0, "rgba(255, 90, 150, 0.55)");
    haze.addColorStop(1, "rgba(255, 90, 150, 0)");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, width, height);
  };

  const drawRow = (
    ctx: CanvasRenderingContext2D,
    row: Row,
    height: number,
    time: number,
    pointer: { x: number; y: number },
    excitement: number,
  ) => {
    const { scale, y, fans } = row;
    const bounce = (fan: Fan) =>
      Math.sin(time * 3.6 + fan.order * 0.25) * 4 * scale -
      Math.abs(Math.sin(time * 7 + fan.order)) * 16 * scale * Math.ceil(excitement);

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = row.color;
    ctx.beginPath();
    for (const fan of fans) {
      const top = y + bounce(fan);
      ctx.moveTo(fan.x + 13 * scale, top);
      ctx.arc(fan.x, top, 13 * scale, 0, TAU);
      ctx.rect(fan.x - 20 * scale, top + 13 * scale, 40 * scale, height);
    }
    ctx.fill();

    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    for (const fan of fans) {
      if (!fan.hasLight) continue;
      const near = clamp(1 - Math.hypot(fan.x - pointer.x, y - pointer.y) / 260);
      const angle = -Math.PI / 2 + Math.sin(time * 3.6 + fan.order * 0.06) * 0.42;
      const length = (34 + near * 30) * scale;
      const x = fan.x + 16 * scale;
      const handY = y - 20 * scale + bounce(fan) - near * 24 * scale;
      const color = near > 0.2 ? NEAR_COLOR : fan.color;

      ctx.beginPath();
      ctx.moveTo(x, handY);
      ctx.lineTo(x + Math.cos(angle) * length, handY + Math.sin(angle) * length);
      ctx.strokeStyle = `rgba(${color}, 0.28)`;
      ctx.lineWidth = 17 * scale;
      ctx.stroke();
      ctx.strokeStyle = `rgb(${color})`;
      ctx.lineWidth = 5 * scale;
      ctx.stroke();
    }
  };

  return runtime.addScene(canvas, {
    resize() {
      surface = fitCanvas(canvas, 1.5);
      if (surface) rows = createRows(surface.width, surface.height);
    },
    draw(time) {
      if (!surface) return;
      const { ctx, width, height } = surface;
      const seconds = runtime.reducedMotion ? 0 : time / 1000;
      const rect = canvas.getBoundingClientRect();
      const pointer = { x: runtime.pointer.x - rect.left, y: runtime.pointer.y - rect.top };
      const excitement = getExcitement();

      drawBackground(ctx, width, height);
      ctx.globalCompositeOperation = "lighter";
      drawBeams(ctx, width, height, seconds, pointer.x, excitement);
      for (const row of rows) drawRow(ctx, row, height, seconds, pointer, excitement);
      ctx.globalCompositeOperation = "source-over";
    },
  });
}
