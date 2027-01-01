import { createTape, type TapeShot } from "./tape";

export interface Scene {
  /** 画面内にある間だけ毎フレーム呼ばれる。dtは60fpsの1フレームを1とした経過時間 */
  draw: (time: number, dt: number) => void;
  /** 登録時と、対象の要素の大きさが変わったときに呼ばれる */
  resize?: () => void;
}

export interface RecapRuntime {
  reducedMotion: boolean;
  /** activeは、マウスが動いたか指が触れている間だけtrue */
  pointer: { x: number; y: number; active: boolean };
  scroll: { velocity: number };
  addScene: (element: Element, scene: Scene) => () => void;
  fireTape: (x: number, y: number, shot?: TapeShot) => void;
  dispose: () => void;
}

const FRAME_MS = 1000 / 60;

/** ページ内のアニメーションを1つのrequestAnimationFrameにまとめて動かす */
export function createRuntime(tapeCanvas: HTMLCanvasElement): RecapRuntime {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };
  const scroll = { velocity: 0 };
  const scenes = new Map<Element, Scene>();
  const visible = new Set<Element>();
  const tape = createTape(tapeCanvas);
  const listeners = new AbortController();
  const { signal } = listeners;

  const intersection = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
  });
  const sizes = new ResizeObserver((entries) => {
    for (const entry of entries) scenes.get(entry.target)?.resize?.();
  });

  const releasePointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") pointer.active = false;
  };
  window.addEventListener(
    "pointermove",
    (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    },
    { passive: true, signal },
  );
  window.addEventListener("pointerup", releasePointer, { signal });
  window.addEventListener("pointercancel", releasePointer, { signal });
  window.addEventListener("resize", tape.resize, { signal });

  let lastScroll = window.scrollY;
  let lastTime = performance.now();
  const tick = (time: number) => {
    const dt = Math.min(40, Math.max(0, time - lastTime)) / FRAME_MS;
    lastTime = time;
    scroll.velocity += (window.scrollY - lastScroll - scroll.velocity) * 0.2;
    lastScroll = window.scrollY;

    for (const element of visible) scenes.get(element)?.draw(time, dt);
    tape.update(dt, scroll.velocity);
    frame = requestAnimationFrame(tick);
  };
  let frame = requestAnimationFrame(tick);

  return {
    reducedMotion,
    pointer,
    scroll,
    addScene(element, scene) {
      scenes.set(element, scene);
      scene.resize?.();
      intersection.observe(element);
      sizes.observe(element);
      return () => {
        scenes.delete(element);
        visible.delete(element);
        intersection.unobserve(element);
        sizes.unobserve(element);
      };
    },
    fireTape(x, y, shot) {
      if (!reducedMotion) tape.fire(x, y, shot);
    },
    dispose() {
      cancelAnimationFrame(frame);
      listeners.abort();
      intersection.disconnect();
      sizes.disconnect();
    },
  };
}
