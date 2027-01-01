import { fitCanvas, random, TAU } from "./utils";

const POINTS = 16;
const SEGMENT_LENGTH = 9;
const MAX_RIBBONS = 150;

interface Ribbon {
  points: [number, number][];
  vx: number;
  vy: number;
  width: number;
  phase: number;
  age: number;
  pink: boolean;
}

export interface TapeShot {
  count?: number;
  power?: number;
  /** 発射方向（ラジアン）。既定は真上 */
  angle?: number;
  spread?: number;
}

/** 画面全体に重ねたcanvasへ銀テープを飛ばす */
export function createTape(canvas: HTMLCanvasElement) {
  let surface = fitCanvas(canvas, 1.5);
  let ribbons: Ribbon[] = [];
  let needsClear = false;

  function fire(x: number, y: number, shot: TapeShot = {}) {
    const { count = 8, power = 1, angle = -Math.PI / 2, spread = 1.1 } = shot;
    for (let i = 0; i < count; i++) {
      const direction = angle + random(-spread, spread);
      const speed = random(8, 22) * power;
      ribbons.push({
        points: Array.from({ length: POINTS }, () => [x, y]),
        vx: Math.cos(direction) * speed,
        vy: Math.sin(direction) * speed,
        width: random(4, 8),
        phase: random(0, TAU),
        age: 0,
        pink: Math.random() < 0.2,
      });
    }
    ribbons = ribbons.slice(-MAX_RIBBONS);
  }

  function move(ribbon: Ribbon, dt: number, scrollVelocity: number) {
    const drag = 0.965 ** dt;
    ribbon.age += dt;
    ribbon.vx *= drag;
    ribbon.vy = ribbon.vy * drag + 0.2 * dt;

    const head = ribbon.points[0];
    head[0] += (ribbon.vx + Math.sin(ribbon.age * 0.09 + ribbon.phase) * 2.2) * dt;
    head[1] += (ribbon.vy - scrollVelocity * 0.05) * dt;

    // 後ろの点は、前の点から一定の長さを超えた分だけ引っ張られる
    for (let i = 1; i < POINTS; i++) {
      const front = ribbon.points[i - 1];
      const point = ribbon.points[i];
      const dx = point[0] - front[0];
      const dy = point[1] - front[1];
      const distance = Math.hypot(dx, dy) || 1;
      if (distance > SEGMENT_LENGTH) {
        point[0] = front[0] + (dx / distance) * SEGMENT_LENGTH;
        point[1] = front[1] + (dy / distance) * SEGMENT_LENGTH;
      }
      point[0] += Math.sin(ribbon.age * 0.12 + i * 0.7 + ribbon.phase) * 0.9 * dt;
      point[1] -= 0.15;
    }
  }

  function draw(ctx: CanvasRenderingContext2D, ribbon: Ribbon) {
    for (let i = 1; i < POINTS; i++) {
      const from = ribbon.points[i - 1];
      const to = ribbon.points[i];
      // ねじれ具合で幅と明るさを変え、光を反射しているように見せる
      const twist = Math.abs(Math.sin(ribbon.age * 0.1 + i * 0.34 + ribbon.phase));
      const light = Math.round(150 + 105 * twist);
      ctx.strokeStyle = ribbon.pink
        ? `rgb(255, ${Math.round(light * 0.55)}, ${Math.round(light * 0.8)})`
        : `rgb(${light}, ${light + 4}, ${light + 12})`;
      ctx.lineWidth = 2 + ribbon.width * twist;
      ctx.beginPath();
      ctx.moveTo(from[0], from[1]);
      ctx.lineTo(to[0], to[1]);
      ctx.stroke();
    }
  }

  function update(dt: number, scrollVelocity: number) {
    if (!surface || (ribbons.length === 0 && !needsClear)) return;
    const { ctx, width, height } = surface;
    ctx.clearRect(0, 0, width, height);
    needsClear = ribbons.length > 0;

    for (const ribbon of ribbons) {
      move(ribbon, dt, scrollVelocity);
      draw(ctx, ribbon);
    }
    ribbons = ribbons.filter((r) => r.points[POINTS - 1][1] < height + 60 && r.age < 900);
  }

  return {
    fire,
    update,
    resize: () => {
      surface = fitCanvas(canvas, 1.5);
    },
  };
}
