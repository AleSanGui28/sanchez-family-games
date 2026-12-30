import {
  enabledPlays,
  labels,
  type Campaign,
  type Play,
  type Round,
  type Player,
} from "./campaign";
import { called } from "./deck";

export function outcome(r: Round, k: Play) {
  const result = r.results?.[k];
  if (!result) return r.won?.includes(k) ? "Ganada sin nombre" : "Pendiente";
  if (!result.winners.length) return "Sin reclamar";
  return result.winners
    .map(
      (w) =>
        r.players.find((p) => p.id === w.id)?.name +
        (w.count > 1 ? " ×" + w.count : ""),
    )
    .join(", ");
}
export function pendingMessage(r: Round) {
  const pending = enabledPlays(r.rules)
    .filter((k) => !r.results?.[k])
    .map((k) => labels[k]);
  return pending.length
    ? "Falta registrar " +
        pending.join(", ") +
        ". Podés completar el historial después. "
    : "";
}
function row(p: Player) {
  return {
    id: p.id,
    name: p.name,
    wins: 0,
    prizes: 0,
    byPlay: { center: 0, four: 0, corners: 0, line: 0, full: 0 },
    opportunities: 0,
    hits: 0,
    rate: 0,
    streak: 0,
    dry: 0,
    best: 0,
    longestDry: 0,
    blank: 0,
    shared: 0,
    sweep: 0,
    first: 0,
    rise: 0,
    invested: 0,
    received: 0,
    rank: 0,
    history: [] as {
      number: number;
      won: boolean;
      prizes: number;
      total: number;
      rank: number;
    }[],
  };
}
export type Standing = ReturnType<typeof row>;
export function standings(c: Campaign) {
  const rows = new Map<string, Standing>();
  const rounds = c.rounds.filter(
    (r) => r.status === "finished" || r.status === "playing",
  );
  const plays = new Set<Play>();
  let ranked: Standing[] = [];
  rounds.forEach((r, i) => {
    const keys = enabledPlays(r.rules);
    keys.forEach((k) => plays.add(k));
    for (const p of r.players) {
      if (!p.active) continue;
      const id = p.profileId ? "profile:" + p.profileId : p.id;
      const a = rows.get(id) ?? row({ ...p, id });
      rows.set(id, a);
      a.name = p.name;
      let prizes = 0,
        won = false;
      for (const k of keys) {
        const result = r.results?.[k];
        if (!result) continue;
        a.opportunities += p.boards.length;
        const w = result.winners.find((w) => w.id === p.id);
        if (!w) continue;
        prizes++;
        a.byPlay[k]++;
        a.hits += w.count;
        if (result.winners.length > 1) a.shared++;
        if (k === r.rules.end) won = true;
      }
      a.prizes += prizes;
      if (won) a.wins++;
      a.rate = a.opportunities ? (100 * a.hits) / a.opportunities : 0;
      if (prizes && !a.first) a.first = i + 1;
      a.sweep = Math.max(a.sweep, prizes);
      if (r.status === "finished" && keys.some((k) => r.results?.[k])) {
        a.streak = won ? a.streak + 1 : 0;
        a.best = Math.max(a.streak, a.best);
        a.dry = prizes ? 0 : a.dry + 1;
        a.longestDry = Math.max(a.dry, a.longestDry);
        if (!prizes) a.blank++;
      }
      if (r.balance) {
        a.invested += r.balance.cost * p.boards.length;
        a.received +=
          r.balance.payments.find((v) => v.id === p.id)?.amount ?? 0;
      }
      a.history.push({ number: i + 1, won, prizes, total: a.wins, rank: 0 });
    }
    ranked = [...rows.values()].sort(
      (a, b) => b.wins - a.wins || b.prizes - a.prizes,
    );
    ranked.forEach((a, j) => {
      const prev = ranked[j - 1];
      const rank =
        prev && prev.wins === a.wins && prev.prizes === a.prizes
          ? prev.rank
          : j + 1;
      a.rise = Math.max(a.rise, a.rank - rank);
      a.rank = rank;
      const last = a.history.at(-1)!;
      if (last.number === i + 1) last.rank = rank;
    });
  });
  return { ranked, plays: [...plays], rounds };
}
export function cardStats(rounds: Round[]) {
  const first: string[] = [],
    last: string[] = [],
    suits: string[] = [],
    colors: string[] = [],
    lucky: string[] = [];
  const counts: number[] = [];
  for (const r of rounds) {
    if (!r.deck || r.status !== "finished") continue;
    const list = called(r.deck);
    counts.push(list.length);
    if (!list.length) continue;
    first.push(list[0].name);
    last.push(list.at(-1)!.name);
    for (const card of list) {
      suits.push(card.suit);
      colors.push(card.red ? "Rojo" : "Negro");
    }
    for (const result of Object.values(r.results ?? {})) {
      if (result.drawn)
        for (let i = 0; i < result.winners.length; i++)
          lucky.push(list[result.drawn - 1].name);
    }
  }
  function mode(items: string[]) {
    const totals = new Map<string, number>();
    for (const item of items) totals.set(item, (totals.get(item) ?? 0) + 1);
    const max = Math.max(...totals.values());
    return items.length
      ? [...totals]
          .filter(([, n]) => n === max)
          .map(([v]) => v)
          .join(", ") +
          " · " +
          max
      : "—";
  }
  return {
    first: mode(first),
    last: mode(last),
    suit: mode(suits),
    color: mode(colors),
    lucky: mode(lucky),
    average: counts.length
      ? (counts.reduce((a, b) => a + b, 0) / counts.length).toFixed(1)
      : "—",
    shortest: counts.indexOf(Math.min(...counts)) + 1,
    longest: counts.indexOf(Math.max(...counts)) + 1,
  };
}
