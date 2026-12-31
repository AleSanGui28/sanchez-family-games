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
export type Play = Exclude<keyof Rules, "end"> | Rules["end"];
export const labels = {
  center: "Centro",
  four: "4 cartas",
  corners: "4 esquinas",
  line: "Juego",
  full: "Cartón lleno",
};
export type Winner = { id: string; count: number };
export type Result = { winners: Winner[]; drawn?: number };
export type Balance = {
  cost: number;
  payments: { id: string; amount: number }[];
};
export function enabledPlays(rules: Rules): Play[] {
  const extras = ["center", "four", "corners"] as const;
  return [...extras.filter((key) => rules[key]), rules.end];
}
export type Round = {
  results?: Partial<Record<Play, Result>>;
  balance?: Balance;
  last?: boolean;
  won?: Play[];
  rules: Rules;
  status: "pending" | "preparing" | "playing" | "finished";
  deck?: Deck;
  players: Player[];
  dealer: string;
};
export type Campaign = {
  jokes?: boolean;
  openEnded?: boolean;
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
export function restartCampaign(c: Campaign): Campaign {
  const schedule = c.openEnded ? c.rounds.slice(0, 1) : c.rounds;
  return {
    ...c,
    status: "setup",
    index: 0,
    players: c.players.map((p) => ({ ...p, boards: boards(p.boards.length) })),
    rounds: schedule.map(({ rules }) => ({
      rules: { ...rules },
      status: "pending",
      players: [],
      dealer: "",
    })),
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
      rounds:
        c.openEnded && c.status === "setup" ? c.rounds.slice(0, 1) : c.rounds,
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
    won: [],
    players: c.players.filter((p) => p.active || p.id === c.dealer),
    dealer: c.dealer,
    deck: newDeck(),
  });
}
export function isLast(c: Campaign) {
  return c.openEnded
    ? !!c.rounds[c.index].last
    : c.index === c.rounds.length - 1;
}
export function toggleLast(c: Campaign): Campaign {
  const r = c.rounds[c.index];
  if (!c.openEnded || c.status !== "active" || r.status !== "preparing")
    return c;
  return updateRound(c, {
    last: !r.last,
    rules: { ...r.rules, end: r.last ? "line" : "full" },
  });
}
export function toggleWin(c: Campaign, key: Play): Campaign {
  const r = c.rounds[c.index];
  if (
    c.status !== "active" ||
    r.status !== "playing" ||
    !enabledPlays(r.rules).includes(key)
  )
    return c;
  const won = r.won ?? [];
  if (won.includes(key)) return recordResult(c, c.index, key);
  const results = { ...r.results };
  delete results[key];
  return updateRound(c, { results, won: [...won, key] });
}
export function validResult(r: Round, key: Play, result: Result) {
  return (
    enabledPlays(r.rules).includes(key) &&
    Array.isArray(result.winners) &&
    (result.drawn === undefined ||
      (Number.isInteger(result.drawn) &&
        result.drawn >= 1 &&
        result.drawn <= (r.deck?.drawn ?? 0))) &&
    new Set(result.winners.map((w) => w.id)).size === result.winners.length &&
    result.winners.every(
      (w) =>
        Number.isInteger(w.count) &&
        w.count >= 1 &&
        r.players.some(
          (p) => p.active && p.id === w.id && p.boards.length >= w.count,
        ),
    )
  );
}
export function recordResult(
  c: Campaign,
  index: number,
  key: Play,
  result?: Result,
) {
  const r = c.rounds[index];
  if (
    !r ||
    !["playing", "finished"].includes(r.status) ||
    !enabledPlays(r.rules).includes(key) ||
    (result && !validResult(r, key, result))
  )
    return c;
  const results = { ...r.results };
  if (result) results[key] = result;
  else delete results[key];
  const won = (r.won ?? []).filter((k) => k !== key);
  if (result?.winners.length) won.push(key);
  const updated = updateRound(c, { results, won }, index);
  if (
    index === c.index &&
    r.status === "playing" &&
    key === r.rules.end &&
    result?.winners.length
  )
    return finish(updated);
  return updated;
}
export function restart(c: Campaign): Campaign {
  if (c.status !== "active" || c.rounds[c.index].status !== "playing") return c;
  return prepare(
    updateRound(c, {
      status: "pending",
      deck: undefined,
      results: undefined,
      balance: undefined,
      won: [],
      players: [],
      dealer: "",
    }),
  );
}
export function finish(c: Campaign): Campaign {
  if (c.status !== "active" || c.rounds[c.index].status !== "playing") return c;
  const done = updateRound(c, { status: "finished" });
  if (isLast(c)) return { ...done, status: "finished" };
  if (c.openEnded) {
    const next: Round = {
      status: "pending",
      rules: preset("classic"),
      players: [],
      dealer: "",
    };
    return prepare({
      ...done,
      index: c.index + 1,
      rounds: [...done.rounds, next],
    });
  }
  return prepare({ ...done, index: c.index + 1 });
}
