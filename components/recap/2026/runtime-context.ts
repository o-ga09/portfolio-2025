"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import type { RecapRuntime } from "./runtime";

/** ハイドレーションが終わるまではnull */
export const RuntimeContext = createContext<RecapRuntime | null>(null);

export const useRuntime = () => useContext(RuntimeContext);

/**
 * 要素が用意できたらシーンを開始し、アンマウント時に片付ける。
 * mountは描画のたびに作り直さないよう、モジュールのトップレベルの関数を渡す
 */
export function useSceneRef<T extends Element>(
  mount: (runtime: RecapRuntime, element: T) => () => void,
) {
  const ref = useRef<T>(null);
  const runtime = useRuntime();

  useEffect(() => {
    if (!runtime || !ref.current) return;
    return mount(runtime, ref.current);
  }, [runtime, mount]);

  return ref;
}
