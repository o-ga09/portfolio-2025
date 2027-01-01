import { CONTRIBUTIONS, COUNTS, LISTENING_MINUTES } from "../data";
import type { RecapRuntime } from "../runtime";
import { fitCanvas, random, scrollProgress, TAU } from "../utils";

/** 粒の数。1粒が1コントリビューションにあたる */
const DOT_COUNT = CONTRIBUTIONS.current;
const GOLDEN_ANGLE = 2.39996;
const REPEL_RADIUS = 90;
const STEPS = 4;

const PINK = "#ff4d8d";
const SKY = "#8fdcff";
const LEMON = "#ffe14d";
const WHITE = "#fff";

type Point = [number, number];

interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  stiffness: number;
}

interface Layout {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** 粒の間隔 */
  pitch: number;
  center: Point;
  radius: number;
  previousYear: Point[];
  thisYear: Point[];
  /** レコード盤。[半径, 角度] */
  record: Point[];
  numerals: Point[];
  labels: { text: string; x: number; y: number }[];
}

/** 数字を画面外のcanvasに描き、塗られた画素から粒の置き場所を選ぶ */
function sampleNumerals(x: number, y: number, width: number, height: number, font: string) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { points: [] as Point[], labels: [] };

  const fontSize = Math.min(width * 0.24, height * 0.36);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `400 ${fontSize}px ${font}`;

  const labels = COUNTS.map(({ value, label }, i) => {
    const centerX = width * ((i % 2) * 0.5 + 0.25);
    const centerY = height * (Math.floor(i / 2) * 0.5 + 0.2);
    ctx.fillText(String(value), centerX, centerY);
    return { text: label, x: x + centerX, y: y + centerY + fontSize * 0.62 };
  });

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const filled: Point[] = [];
  for (let row = 0; row < canvas.height; row += 2) {
    for (let column = 0; column < canvas.width; column += 2) {
      if (data[(row * canvas.width + column) * 4 + 3] > 120) filled.push([x + column, y + row]);
    }
  }
  const points = filled.length
    ? Array.from({ length: DOT_COUNT }, () => filled[Math.floor(Math.random() * filled.length)])
    : [];
  return { points, labels };
}

function createLayout(canvas: HTMLCanvasElement, font: string): Layout | null {
  const surface = fitCanvas(canvas, 1.5);
  if (!surface) return null;
  const { ctx, width, height } = surface;

  const narrow = width <= 760;
  const x = narrow ? 16 : width * 0.44;
  const y = height * (narrow ? 0.42 : 0.12);
  const areaWidth = narrow ? width - 32 : width * 0.5;
  const areaHeight = height * (narrow ? 0.52 : 0.76);

  const pitch = Math.sqrt((areaWidth * areaHeight) / DOT_COUNT) * 0.98;
  const columns = Math.max(1, Math.floor(areaWidth / pitch));
  const gridPoint = (i: number): Point => [
    x + (i % columns) * pitch + pitch / 2,
    y + areaHeight - Math.floor(i / columns) * pitch - pitch / 2,
  ];
  const indexes = Array.from({ length: DOT_COUNT }, (_, i) => i);
  const radius = Math.min(areaWidth, areaHeight) / 2;
  const numerals = sampleNumerals(x, y, areaWidth, areaHeight, font);

  return {
    ctx,
    width,
    height,
    pitch,
    center: [x + areaWidth / 2, y + areaHeight / 2],
    radius,
    // 増えた分の粒は、次の場面で降ってくるよう画面の上で待たせる
    previousYear: indexes.map((i) =>
      i < CONTRIBUTIONS.previous
        ? gridPoint(i)
        : [x + random(0, areaWidth), -60 - random(0, height * 0.7)],
    ),
    thisYear: indexes.map(gridPoint),
    record: indexes.map((i) => [radius * Math.sqrt(0.1 + (0.9 * i) / DOT_COUNT), i * GOLDEN_ANGLE]),
    numerals: numerals.points,
    labels: numerals.labels,
  };
}

/** スクロールに合わせて、3,376個の粒を4つの形に組み替える */
export function mountDots(runtime: RecapRuntime, section: HTMLElement) {
  const canvas = section.querySelector("canvas");
  if (!canvas) return () => {};

  const captions = [...section.querySelectorAll<HTMLElement>("[data-caption]")];
  const font = getComputedStyle(section).getPropertyValue("--font-display");
  const dots: Dot[] = Array.from({ length: DOT_COUNT }, () => ({
    x: random(0, window.innerWidth),
    y: random(-900, 0),
    vx: 0,
    vy: 0,
    stiffness: random(0.018, 0.05),
  }));
  const highlightFrom = [
    CONTRIBUTIONS.previous,
    CONTRIBUTIONS.previous,
    Math.round((DOT_COUNT * LISTENING_MINUTES.previous) / LISTENING_MINUTES.current),
    DOT_COUNT,
  ];

  let layout: Layout | null = null;
  let step = -1;

  const showCaption = (next: number) => {
    step = next;
    captions.forEach((caption, i) => caption.toggleAttribute("data-active", i === next));
  };

  const moveDot = (dot: Dot, targetX: number, targetY: number, dt: number, origin: Point) => {
    if (runtime.reducedMotion) {
      dot.x = targetX;
      dot.y = targetY;
      return;
    }
    if (runtime.pointer.active) {
      const dx = dot.x - (runtime.pointer.x - origin[0]);
      const dy = dot.y - (runtime.pointer.y - origin[1]);
      const distance = Math.hypot(dx, dy) || 1;
      if (distance < REPEL_RADIUS) {
        const force = (1 - (distance / REPEL_RADIUS) ** 2) * 2.4 * dt;
        dot.vx += (dx / distance) * force;
        dot.vy += (dy / distance) * force;
      }
    }
    dot.vx = (dot.vx + (targetX - dot.x) * dot.stiffness * dt) * 0.8;
    dot.vy = (dot.vy + (targetY - dot.y) * dot.stiffness * dt) * 0.8;
    dot.x += dot.vx * dt;
    dot.y += dot.vy * dt;
  };

  const resize = () => {
    layout = createLayout(canvas, font);
  };

  const removeScene = runtime.addScene(canvas, {
    resize,
    draw(time, dt) {
      const next = Math.min(STEPS - 1, Math.floor(scrollProgress(section) * STEPS));
      if (next !== step) showCaption(next);
      if (!layout) return;

      const { ctx, width, height, pitch, center, radius } = layout;
      const rect = canvas.getBoundingClientRect();
      const origin: Point = [rect.left, rect.top];
      const isRecord = step === 2;
      const isNumerals = step === 3;
      const targets = [layout.previousYear, layout.thisYear, layout.record, layout.numerals][step];
      const baseColor = [PINK, PINK, SKY, WHITE][step];
      const rotation = (runtime.reducedMotion ? 0 : time * 0.00035) + window.scrollY * 0.0012;
      const size = pitch * (isNumerals ? 0.42 : 0.66);

      ctx.clearRect(0, 0, width, height);
      if (isRecord) {
        ctx.strokeStyle = "#e0125f";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(center[0], center[1], radius * 0.25, 0, TAU);
        ctx.stroke();
      }

      ctx.fillStyle = baseColor;
      dots.forEach((dot, i) => {
        if (i === highlightFrom[step]) ctx.fillStyle = LEMON;
        let [x, y] = targets[i] ?? center;
        if (isRecord) {
          const distance = x;
          const angle = y + rotation;
          x = center[0] + Math.cos(angle) * distance;
          y = center[1] + Math.sin(angle) * distance;
        }
        moveDot(dot, x, y, dt, origin);
        ctx.fillRect(dot.x - size / 2, dot.y - size / 2, size, size);
      });

      if (isNumerals) {
        ctx.fillStyle = WHITE;
        ctx.textAlign = "center";
        ctx.font = `900 ${width < 760 ? 14 : 18}px "Zen Kaku Gothic New", sans-serif`;
        for (const { text, x, y } of layout.labels) ctx.fillText(text, x, y);
      }
    },
  });

  // 数字の形は書体で変わるので、読み込みが終わったら作り直す
  let disposed = false;
  document.fonts
    ?.load('400 100px "Dela Gothic One"', "0123456789")
    .then(() => {
      if (!disposed) resize();
    })
    .catch(() => {});

  const scatter = (event: MouseEvent) => {
    if (runtime.reducedMotion) return;
    const rect = canvas.getBoundingClientRect();
    for (const dot of dots) {
      const dx = dot.x - (event.clientX - rect.left);
      const dy = dot.y - (event.clientY - rect.top);
      const distance = Math.hypot(dx, dy) || 1;
      const force = 60 * Math.exp(-distance / 240);
      dot.vx += (dx / distance + random(-0.1, 0.1)) * force;
      dot.vy += (dy / distance) * force;
    }
  };
  canvas.addEventListener("click", scatter);

  return () => {
    disposed = true;
    canvas.removeEventListener("click", scatter);
    removeScene();
  };
}
