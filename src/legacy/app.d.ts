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

export function watchRoster(listener: () => void): () => void;
export function getRoster(): import("../shared/components/PlayerRoster").RosterView &
  import("../shared/components/TeamSetup").TeamView;
export function getCategories(): string[];
export function getBombSettings(): unknown;
export function saveBombSettings(
  settings: import("../features/word-bomb/config").Settings,
): void;
