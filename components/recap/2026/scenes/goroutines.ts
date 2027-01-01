import type { RecapRuntime } from "../runtime";
import { fitCanvas, random, TAU } from "../utils";

const THREADS = 4;
const MAX_GOROUTINES = 240;
/** ボタン1回で増える数 */
export const SPAWN_COUNT = 12;

type State = "runnable" | "running" | "waiting";

interface Goroutine {
  x: number;
  y: number;
  state: State;
  thread: number;
  timer: number;
  /** 待ち場所の中での位置（0〜1） */
  slotX: number;
  slotY: number;
}

const COLORS: Record<State, string> = {
  runnable: "#ffe14d",
  running: "#fff",
  waiting: "#8fdcff",
};

/** goroutineがスレッドに割り当てられる様子のイメージ。"spawn"イベントで数が増える */
export function mountGoroutines(runtime: RecapRuntime, canvas: HTMLCanvasElement) {
  let surface = fitCanvas(canvas);
  const goroutines: Goroutine[] = [];

  const spawn = (count: number) => {
    for (let i = 0; i < count && goroutines.length < MAX_GOROUTINES; i++) {
      goroutines.push({
        x: (surface?.width ?? 0) / 2,
        y: (surface?.height ?? 0) / 2,
        state: Math.random() < 0.4 ? "waiting" : "runnable",
        thread: 0,
        timer: random(0, 120),
        slotX: Math.random(),
        slotY: Math.random(),
      });
    }
  };

  const schedule = (dt: number) => {
    const busy = new Set(goroutines.filter((g) => g.state === "running").map((g) => g.thread));
    const free = Array.from({ length: THREADS }, (_, i) => i).filter((i) => !busy.has(i));
    for (const g of goroutines) {
      g.timer -= dt;
      if (g.state === "running" && g.timer < 0) {
        g.state = Math.random() < 0.5 ? "waiting" : "runnable";
        g.timer = random(60, 160);
      } else if (g.state === "waiting" && g.timer < 0) {
        g.state = "runnable";
      } else if (g.state === "runnable" && free.length > 0 && Math.random() < 0.2) {
        g.state = "running";
        g.thread = free.pop() ?? 0;
        g.timer = random(25, 70);
      }
    }
  };

  const onSpawn = () => spawn(SPAWN_COUNT);
  canvas.addEventListener("spawn", onSpawn);

  const removeScene = runtime.addScene(canvas, {
    resize() {
      surface = fitCanvas(canvas);
    },
    draw(time, dt) {
      if (!surface) return;
      const { ctx, width, height } = surface;
      const threadX = (thread: number) => width * (0.14 + (0.72 * (thread + 0.5)) / THREADS);
      const threadY = height * 0.32;
      const box = width * 0.15;
      if (goroutines.length === 0) spawn(SPAWN_COUNT * 2);
      schedule(dt);

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#5b1130";
      for (let thread = 0; thread < THREADS; thread++) {
        ctx.beginPath();
        ctx.roundRect(threadX(thread) - box / 2, threadY - box / 2, box, box, 14);
        ctx.fill();
      }

      const counts: Record<State, number> = { runnable: 0, running: 0, waiting: 0 };
      for (const g of goroutines) {
        const running = g.state === "running";
        const areaX = width * (g.state === "waiting" ? 0.56 : 0.08) + g.slotX * width * 0.36;
        const areaY = height * (0.54 + g.slotY * 0.24);
        g.x += ((running ? threadX(g.thread) : areaX) - g.x) * 0.12 * dt;
        g.y += ((running ? threadY : areaY) - g.y) * 0.12 * dt;
        counts[g.state]++;

        const pulse = runtime.reducedMotion ? 0 : Math.sin(time / 60) * 2;
        ctx.fillStyle = COLORS[g.state];
        ctx.beginPath();
        ctx.arc(g.x, g.y, running ? Math.max(4, width * 0.045 + pulse) : 6, 0, TAU);
        ctx.fill();
      }

      ctx.font = '900 14px "Zen Kaku Gothic New", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = COLORS.running;
      ctx.fillText(`running ${counts.running}`, width / 2, threadY + box / 2 + 24);
      ctx.fillStyle = COLORS.runnable;
      ctx.fillText(`runnable ${counts.runnable}`, width * 0.26, height * 0.85);
      ctx.fillStyle = COLORS.waiting;
      ctx.fillText(`waiting ${counts.waiting}`, width * 0.74, height * 0.85);
    },
  });

  return () => {
    canvas.removeEventListener("spawn", onSpawn);
    removeScene();
  };
}
