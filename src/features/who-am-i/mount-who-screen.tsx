import { createRoot, type Root } from "react-dom/client";
import { TurnScreen, type TurnView } from "./components/TurnScreen";
import { SetupScreen, type SetupView } from "./components/SetupScreen";

let root: Root | null = null;

export function renderWhoSetup(container: HTMLElement, view: SetupView) {
  root ??= createRoot(container);
  root.render(<SetupScreen view={view} />);
}

export function renderWhoTurn(container: HTMLElement, view: TurnView) {
  root ??= createRoot(container);
  root.render(<TurnScreen view={view} />);
}

export function unmountWhoScreen() {
  root?.unmount();
  root = null;
}
