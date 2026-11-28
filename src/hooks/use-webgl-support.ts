"use client";

import { useSyncExternalStore } from "react";

let cachedWebGLSupport: boolean | null = null;

function checkWebGL(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    cachedWebGLSupport = Boolean(gl);
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

const emptySubscribe = () => () => {};

export function useWebGLSupport(): boolean | null {
  return useSyncExternalStore(
    emptySubscribe,
    () => checkWebGL(),
    () => null
  );
}
