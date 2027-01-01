import type { Body as MatterBody, Constraint as MatterConstraint } from "matter-js";
import type { RecapRuntime } from "../runtime";
import { clamp, random } from "../utils";

const WALL = 100;
const STEP_MS = 1000 / 60;

/** ステッカーを降らせ、つかんで投げられるようにする。物理演算は画面に近づいてから読み込む */
export function mountStickers(runtime: RecapRuntime, pit: HTMLDivElement) {
  // 動きを減らす設定では、CSSで並べただけの状態のままにする
  if (runtime.reducedMotion) return () => {};

  let dispose: (() => void) | null = null;
  let cancelled = false;
  const loader = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      loader.disconnect();
      import("matter-js")
        .then((module) => {
          if (!cancelled) dispose = startPhysics(module.default ?? module, runtime, pit);
        })
        // 読み込めなければ、並べた状態のまま使えるので何もしない
        .catch(() => {});
    },
    { rootMargin: "600px 0px" },
  );
  loader.observe(pit);

  return () => {
    cancelled = true;
    loader.disconnect();
    dispose?.();
  };
}

function startPhysics(
  { Bodies, Body, Composite, Constraint, Engine }: typeof import("matter-js"),
  runtime: RecapRuntime,
  pit: HTMLElement,
) {
  const engine = Engine.create();
  const stickers = [...pit.querySelectorAll<HTMLElement>("button")];
  const listeners = new AbortController();
  const { signal } = listeners;

  pit.dataset.physics = "";
  let width = pit.clientWidth;
  let height = pit.clientHeight;
  let walls: MatterBody[] = [];
  let bodies: MatterBody[] = [];
  let drag: MatterConstraint | null = null;

  const sizes = stickers.map((sticker) => ({
    width: sticker.offsetWidth,
    height: sticker.offsetHeight,
  }));
  for (const sticker of stickers) sticker.style.transform = "translateY(-9999px)";

  const buildWalls = () => {
    width = pit.clientWidth;
    height = pit.clientHeight;
    Composite.remove(engine.world, walls);
    const fixed = { isStatic: true };
    const sideHeight = height + 2400;
    walls = [
      Bodies.rectangle(width / 2, height + WALL / 2, width + 400, WALL, fixed),
      Bodies.rectangle(-WALL / 2, height / 2 - 800, WALL, sideHeight, fixed),
      Bodies.rectangle(width + WALL / 2, height / 2 - 800, WALL, sideHeight, fixed),
    ];
    Composite.add(engine.world, walls);
    for (const body of bodies) if (body.position.x > width) respawn(body);
  };

  const respawn = (body: MatterBody) => Body.setPosition(body, { x: width / 2, y: -100 });

  const drop = () => {
    bodies = sizes.map((size, i) => {
      const x = clamp(
        width * (0.2 + 0.6 * ((i * 0.37) % 1)),
        size.width / 2,
        Math.max(size.width / 2, width - size.width / 2),
      );
      return Bodies.rectangle(x, -90 - i * 130, size.width, size.height, {
        restitution: 0.45,
        friction: 0.3,
        chamfer: { radius: size.height / 2 - 1 },
        angle: random(-0.5, 0.5),
      });
    });
    Composite.add(engine.world, bodies);
  };

  const toPit = (event: MouseEvent) => {
    const rect = pit.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const release = () => {
    if (drag) Composite.remove(engine.world, drag);
    drag = null;
  };

  stickers.forEach((sticker, i) => {
    sticker.addEventListener(
      "pointerdown",
      (event) => {
        const body = bodies[i];
        if (!body) return;
        release();
        sticker.setPointerCapture(event.pointerId);
        const point = toPit(event);
        drag = Constraint.create({
          pointA: point,
          bodyB: body,
          pointB: { x: point.x - body.position.x, y: point.y - body.position.y },
          stiffness: 0.12,
          damping: 0.1,
          length: 0,
        });
        Composite.add(engine.world, drag);
      },
      { signal },
    );
    sticker.addEventListener(
      "pointermove",
      (event) => {
        if (drag) drag.pointA = toPit(event);
      },
      { signal },
    );
    sticker.addEventListener("pointerup", release, { signal });
    sticker.addEventListener("pointercancel", release, { signal });
  });

  // 何もない場所をタップすると、全体が跳ね上がる
  pit.addEventListener(
    "click",
    (event) => {
      if (event.target !== pit) return;
      const point = toPit(event);
      for (const body of bodies) {
        const push = clamp((body.position.x - point.x) * 0.04, -9, 9);
        Body.setVelocity(body, { x: push, y: -random(10, 20) });
        Body.setAngularVelocity(body, random(-0.2, 0.2));
      }
    },
    { signal },
  );

  const removeScene = runtime.addScene(pit, {
    resize: buildWalls,
    draw() {
      if (bodies.length === 0) {
        if (pit.getBoundingClientRect().top > window.innerHeight * 0.75) return;
        drop();
      }
      engine.gravity.x = clamp(runtime.scroll.velocity * 0.01, -0.3, 0.3);
      Engine.update(engine, STEP_MS);
      bodies.forEach((body, i) => {
        if (body.position.y > height + 300) respawn(body);
        const x = body.position.x - sizes[i].width / 2;
        const y = body.position.y - sizes[i].height / 2;
        stickers[i].style.transform = `translate(${x}px, ${y}px) rotate(${body.angle}rad)`;
      });
    },
  });

  return () => {
    removeScene();
    listeners.abort();
    Composite.clear(engine.world, false);
    Engine.clear(engine);
    delete pit.dataset.physics;
    for (const sticker of stickers) sticker.style.transform = "";
  };
}
