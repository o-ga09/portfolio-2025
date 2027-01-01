export const TAU = Math.PI * 2;

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const random = (min: number, max: number) => min + Math.random() * (max - min);

/** 縦長セクションを何割スクロールしたか（0〜1） */
export function scrollProgress(section: HTMLElement) {
  const rect = section.getBoundingClientRect();
  return clamp(-rect.top / Math.max(1, rect.height - window.innerHeight));
}

/** 縦長セクションの指定位置（0〜1）に対応するスクロール量 */
export function scrollTopAt(section: HTMLElement, progress: number) {
  const top = section.getBoundingClientRect().top + window.scrollY;
  return top + (section.offsetHeight - window.innerHeight) * progress;
}

/** canvasを表示サイズと画面密度に合わせ、CSSピクセルで描けるようにする */
export function fitCanvas(canvas: HTMLCanvasElement, maxRatio = 2) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const ratio = Math.min(window.devicePixelRatio || 1, maxRatio);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}
