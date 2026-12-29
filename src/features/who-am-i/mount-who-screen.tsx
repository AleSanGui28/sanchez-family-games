import { renderGameScreen } from "../../shared/mount-game-screen";
import { TurnScreen, type TurnView } from "./components/TurnScreen";
import { SetupScreen, type SetupView } from "./components/SetupScreen";

export function renderWhoSetup(container: HTMLElement, view: SetupView) {
  renderGameScreen(container, <SetupScreen view={view} />);
}

export function renderWhoTurn(container: HTMLElement, view: TurnView) {
  renderGameScreen(container, <TurnScreen view={view} />);
}
