import type { GameId } from "../shared/game-logos";

export function initializeLegacyAuth(): Promise<void>;
export function setHomeNavigation(handler: () => void): () => void;
export function resetLegacyScreen(): void;
export function openLegacyFamily(): boolean;
export function openLegacyGame(
  game: GameId,
  isCurrent: () => boolean,
): Promise<boolean>;
export function getFamilyStatus(): string;
export function subscribeToFamilyStatus(listener: () => void): () => void;
