import { MONTHS } from "../data";
import type { RecapRuntime } from "../runtime";
import { clamp, scrollProgress } from "../utils";

const LAST = MONTHS.length - 1;

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** 縦スクロールを横移動に変え、背景色とランナーの動きを合わせる */
export function mountMonths(runtime: RecapRuntime, section: HTMLElement) {
  const find = <T extends Element>(name: string) => section.querySelector<T>(`[data-${name}]`);
  const pin = find<HTMLElement>("pin");
  const track = find<HTMLElement>("track");
  const runner = find<SVGElement>("runner");
  if (!pin || !track || !runner) return () => {};

  const numerals = [...track.querySelectorAll<HTMLElement>("[data-numeral]")];
  const buttons = [...section.querySelectorAll<HTMLElement>("[data-month-button]")];
  const body = find<SVGElement>("runner-body");
  const arm = find<SVGElement>("runner-arm");
  const legs = [find<SVGElement>("runner-leg-front"), find<SVGElement>("runner-leg-back")];
  const colors = MONTHS.map(({ color }) => toRgb(color));

  let x = 0;
  let maxX = 1;
  let monthWidth = 0;
  let current = -1;

  const poseRunner = (velocity: number, time: number) => {
    const stride = x * 0.028;
    const effort = clamp(Math.abs(velocity) / 30);
    const swing = Math.sin(stride) * 42 * effort;
    legs[0]?.setAttribute("transform", `rotate(${swing} 48 88)`);
    legs[1]?.setAttribute("transform", `rotate(${-swing} 48 88)`);
    const hop = -Math.abs(Math.cos(stride)) * 7 * effort;
    const lean = clamp(velocity * 0.06, -14, 14);
    body?.setAttribute("transform", `translate(0 ${hop}) rotate(${lean} 50 90)`);
    const wave = runtime.reducedMotion ? 0 : Math.sin(time / 260) * 12;
    arm?.setAttribute("transform", `rotate(${wave} 50 56)`);
    runner.style.transform = velocity < -6 ? "scaleX(-1)" : "";
  };

  return runtime.addScene(pin, {
    resize() {
      monthWidth = track.querySelector<HTMLElement>("article")?.offsetWidth ?? 0;
      maxX = Math.max(1, track.scrollWidth - pin.clientWidth);
    },
    draw(time) {
      const target = scrollProgress(section) * maxX;
      x += runtime.reducedMotion ? target - x : (target - x) * 0.16;
      const velocity = target - x;
      track.style.transform = `translateX(${-x}px)`;
      pin.style.setProperty("--road-x", `${-x}px`);

      const position = clamp((x / maxX) * LAST, 0, LAST);
      const index = Math.min(LAST - 1, Math.floor(position));
      const ratio = position - index;
      const color = colors[index].map((c, i) => Math.round(c + (colors[index + 1][i] - c) * ratio));
      pin.style.backgroundColor = `rgb(${color.join(",")})`;

      const skew = clamp(-velocity * 0.02, -14, 14);
      numerals.forEach((numeral, i) => {
        numeral.style.transform = `translateX(${(i * monthWidth - x) * 0.22}px) skewX(${skew}deg)`;
      });

      const nearest = Math.round(position);
      if (nearest !== current) {
        current = nearest;
        buttons.forEach((button, i) => {
          if (i === nearest) button.setAttribute("aria-current", "true");
          else button.removeAttribute("aria-current");
        });
      }
      poseRunner(velocity, time);
    },
  });
}
