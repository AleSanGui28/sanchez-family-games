import type { ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";

let root: Root | null = null;

export function renderGameScreen(container: HTMLElement, screen: ReactNode) {
  root ??= createRoot(container);
  root.render(screen);
}

export function unmountGameScreen() {
  root?.unmount();
  root = null;
}
