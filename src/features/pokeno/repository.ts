import type { StorageAccess } from "../family/repository";
import {
  enabledPlays,
  validResult,
  type Play,
  type Campaign,
  type Player,
} from "./domain/campaign";
import { validDeck, type Deck } from "./domain/deck";

function validPlayers(players: Player[]) {
  return (
    Array.isArray(players) &&
    players.every(
      (p) =>
        typeof p.id === "string" &&
        typeof p.name === "string" &&
        typeof p.active === "boolean" &&
        Array.isArray(p.boards) &&
        p.boards.length > 0 &&
        p.boards.every((b) => typeof b === "boolean"),
    )
  );
}
function validCampaign(c: Campaign) {
  return (
    typeof c.name === "string" &&
    typeof c.id === "string" &&
    (c.jokes === undefined || typeof c.jokes === "boolean") &&
    (c.openEnded === undefined || typeof c.openEnded === "boolean") &&
    ["setup", "active", "paused", "finished"].includes(c.status) &&
    validPlayers(c.players) &&
    Array.isArray(c.rounds) &&
    Number.isInteger(c.index) &&
    !!c.rounds[c.index] &&
    c.rounds.every((r) => {
      if (
        !validPlayers(r.players) ||
        (r.results !== undefined &&
          !Object.entries(r.results).every(
            ([key, result]) =>
              validResult(r, key as Play, result) &&
              Boolean(result.winners.length) ===
                Boolean(r.won?.includes(key as Play)),
          )) ||
        (r.balance !== undefined &&
          !(
            Number.isSafeInteger(r.balance.cost) &&
            r.balance.cost >= 0 &&
            r.balance.payments.every(
              (p) =>
                Number.isSafeInteger(p.amount) &&
                p.amount >= 0 &&
                r.players.some((player) => player.active && player.id === p.id),
            )
          )) ||
        (r.last !== undefined && typeof r.last !== "boolean") ||
        (r.won !== undefined &&
          (!Array.isArray(r.won) ||
            !r.won.every((key) => enabledPlays(r.rules).includes(key)))) ||
        !["line", "full"].includes(r.rules.end) ||
        ![r.rules.center, r.rules.four, r.rules.corners].every(
          (v) => typeof v === "boolean",
        )
      )
        return false;
      if (r.status === "playing" || r.status === "finished")
        return r.deck && validDeck(r.deck);
      return r.status === "preparing" || r.status === "pending";
    })
  );
}
export type Library = { campaigns: Campaign[]; free?: Deck };
export function repository(storage: StorageAccess, scope: string) {
  const key = "pokeno-v1:" + scope;
  let previous: string | null;
  return {
    read(): Library {
      previous = storage.getItem(key);
      if (previous === null) return { campaigns: [] };
      const data: Library = JSON.parse(previous);
      if (
        (data.free && !validDeck(data.free)) ||
        !Array.isArray(data.campaigns) ||
        !data.campaigns.every(validCampaign)
      )
        throw new Error("Invalid saved game");
      return data;
    },
    write(data: Library) {
      if (storage.getItem(key) !== previous) throw new Error("Stale game");
      const next = JSON.stringify(data);
      storage.setItem(key, next);
      previous = next;
    },
  };
}
