import type { GameId } from "../shared/game-logos";
import type { FamilyService } from "../features/family/service";

export const familyService: FamilyService;
export function getPokenoProfiles(): { id: string; name: string }[];
export function initializeLegacyAuth(): Promise<void>;
export function setHomeNavigation(handler: () => void): () => void;
export function resetLegacyScreen(): void;
export function openLegacyGame(
  game: GameId,
  isCurrent: () => boolean,
): Promise<boolean>;
