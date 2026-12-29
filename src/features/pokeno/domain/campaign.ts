import { newDeck, type Deck } from "./deck";
export type Player = {
  id: string;
  name: string;
  profileId?: string;
  active: boolean;
  boards: boolean[];
};
export type Profile = { id: string; name: string };
export type Rules = {
  end: "line" | "full";
  center: boolean;
  four: boolean;
  corners: boolean;
};
export type Round = {
  rules: Rules;
  status: "pending" | "preparing" | "playing" | "finished";
  deck?: Deck;
  players: Player[];
  dealer: string;
};
export type Campaign = {
  id: string;
  name: string;
  status: "setup" | "active" | "paused" | "finished";
  rounds: Round[];
  index: number;
  players: Player[];
  dealer: string;
};

export function preset(mode: "classic" | "final" | "only"): Rules {
  const enabled = mode !== "only";
  return {
    end: mode === "classic" ? "line" : "full",
    center: enabled,
    four: enabled,
    corners: enabled,
  };
}
export function boards(count: number, previous: boolean[] = []): boolean[] {
  if (!Number.isSafeInteger(count) || count < 1 || count > 1000)
    throw new RangeError("Invalid board count");
  return Array.from({ length: count }, (_, i) => previous[i] ?? false);
}
export function participation(player: Player) {
  const count = player.boards.filter(Boolean).length;
  return {
    count,
    label:
      count === 0
        ? "Pendiente"
        : count === player.boards.length
          ? "Completo"
          : "Parcial",
  };
}
export function player(name: string, profileId?: string): Player {
  return {
    id: crypto.randomUUID(),
    name,
    profileId,
    active: true,
    boards: boards(1),
  };
}
export function schedule(count: number): Round[] {
  if (!Number.isSafeInteger(count) || count < 1 || count > 1000)
    throw new RangeError("Invalid round count");
  return Array.from({ length: count }, (_, i) => ({
    rules: preset(i === count - 1 ? "final" : "classic"),
    players: [],
    dealer: "",
    status: "pending",
  }));
}
export function campaign(): Campaign {
  return {
    id: crypto.randomUUID(),
    status: "setup",
    rounds: schedule(3),
    index: 0,
    name: "",
    players: [],
    dealer: "",
  };
}
export function ready(c: Campaign) {
  return (
    !!c.name.trim() &&
    c.players.some((p) => p.active) &&
    c.players.some((p) => p.id === c.dealer) &&
    c.players.every((p) => p.name.trim() && p.boards.length > 0)
  );
}
export function updateRound(
  c: Campaign,
  patch: Partial<Round>,
  index = c.index,
): Campaign {
  return {
    ...c,
    rounds: c.rounds.map((r, i) => (i === index ? { ...r, ...patch } : r)),
  };
}
export function prepare(c: Campaign): Campaign {
  if (!ready(c) || c.rounds[c.index].status !== "pending") return c;
  return updateRound(
    {
      ...c,
      status: "active",
      players: c.players.map((p) => ({
        ...p,
        boards: boards(p.boards.length),
      })),
    },
    { status: "preparing" },
  );
}
export function start(c: Campaign): Campaign {
  if (
    !ready(c) ||
    c.status !== "active" ||
    c.rounds[c.index].status !== "preparing"
  )
    return c;
  return updateRound(c, {
    status: "playing",
    players: c.players.filter((p) => p.active || p.id === c.dealer),
    dealer: c.dealer,
    deck: newDeck(),
  });
}
export function finish(c: Campaign): Campaign {
  if (c.status !== "active" || c.rounds[c.index].status !== "playing") return c;
  const done = updateRound(c, { status: "finished" });
  return c.index + 1 === c.rounds.length
    ? { ...done, status: "finished" }
    : prepare({ ...done, index: c.index + 1 });
}
