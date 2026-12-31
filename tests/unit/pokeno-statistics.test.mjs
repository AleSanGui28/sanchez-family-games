import { expect, it } from "vitest";
import {
  campaign,
  player,
  prepare,
  start,
  finish,
  recordResult,
  restart,
  restartCampaign,
  toggleWin,
} from "../../src/features/pokeno/domain/campaign";
import {
  awards,
  sayings,
  phrase,
  highlights,
} from "../../src/features/pokeno/domain/sayings";
import {
  standings,
  cardStats,
  outcome,
} from "../../src/features/pokeno/domain/statistics";
import { repository } from "../../src/features/pokeno/repository";

function fixture() {
  const a = { ...player("A", "p1"), boards: [true, false] },
    b = player("B"),
    d = { ...player("D"), active: false };
  const game = start(
    prepare({ ...campaign(), players: [a, b, d], name: "Test", dealer: d.id }),
  );
  game.rounds[0].deck.drawn = 3;
  return { game, a, b, d };
}
it("counts each tied winner once, measures boards separately and corrects past outcomes", () => {
  const { game, a, b, d } = fixture();
  const one = { id: a.id, count: 1 },
    two = { id: b.id, count: 1 };
  for (const w of [
    { ...one, count: 3 },
    { ...one, count: 0 },
    { ...one, id: d.id },
  ]) {
    expect(recordResult(game, 0, "line", { winners: [w] })).toBe(game);
  }
  expect(recordResult(game, 0, "full", { winners: [one] })).toBe(game);
  expect(recordResult(game, 0, "line", { winners: [one, one] })).toBe(game);
  expect(recordResult(game, 0, "line", { winners: [one], drawn: 4 })).toBe(
    game,
  );
  let c = recordResult(game, 0, "center", {
    winners: [{ ...one, count: 2 }, two],
    drawn: 2,
  });
  expect(standings(restart(c)).ranked).toEqual([]);
  c = recordResult(c, 0, "line", { winners: [one, two], drawn: 3 });
  expect(c.index).toBe(1);
  expect(c.rounds[1].status).toBe("preparing");
  expect(standings(c).ranked[0]).toMatchObject({
    prizes: 2,
    wins: 1,
    hits: 3,
    rate: 75,
    shared: 2,
  });
  c.rounds[0].balance = { cost: 100, payments: [{ id: a.id, amount: 300 }] };
  expect(cardStats(c.rounds).average).toBe("3.0");
  c = recordResult(c, 0, "line", { winners: [one] });
  expect(standings(c).ranked[0]).toMatchObject({
    invested: 200,
    received: 300,
  });
  c = recordResult(c, 0, "center", { winners: [] });
  expect(outcome(c.rounds[0], "center")).toBe("Sin reclamar");
  const { ranked } = standings(c);
  expect(ranked).toHaveLength(2);
  expect(ranked[1]).toMatchObject({ name: "B", wins: 0, prizes: 0, blank: 1 });
  expect(awards(ranked, 4).find((b) => b.key === "salt").names).toBe("B");
  expect(highlights(ranked, 1, 20)[0]).toContain("A");
  expect(standings(restartCampaign(c)).ranked).toEqual([]);
});
it("preserves unknown historical winners and validates stored results", () => {
  const { game, a } = fixture();
  const old = finish(toggleWin(game, "center"));
  expect(awards(standings(old).ranked, 4)).toEqual([]);
  expect(outcome(old.rounds[0], "center")).toBe("Ganada sin nombre");
  const updated = recordResult(old, 0, "center", {
    winners: [{ id: a.id, count: 1 }],
  });
  const read = () =>
    repository(
      { getItem: () => JSON.stringify({ campaigns: [updated] }) },
      "test",
    ).read();
  expect(read().campaigns[0].rounds[0].results.center.winners).toHaveLength(1);
  updated.rounds[0].results.center.winners[0].count = 4;
  expect(read).toThrow();
});
it("shares the lowest award and respects participation and streaks", () => {
  const { game, a } = fixture();
  const unclaimed = recordResult(game, 0, "line", { winners: [] });
  expect(unclaimed.rounds[0].status).toBe("playing");
  const c = finish(unclaimed);
  expect(
    awards(standings(c).ranked, 4).find((b) => b.key === "salt").names,
  ).toBe("A, B");
  c.players[1].active = false;
  const next = finish(
    recordResult(start(c), 1, "line", { winners: [{ id: a.id, count: 1 }] }),
  );
  const last = finish(
    recordResult(start(next), 2, "full", { winners: [{ id: a.id, count: 1 }] }),
  );
  const { ranked } = standings(last);
  expect(ranked[0]).toMatchObject({ wins: 2, best: 2 });
  expect(ranked[1].history).toHaveLength(1);
});
it("cycles through ten different lines per award and stays stable after reload", () => {
  expect(Object.keys(sayings)).toHaveLength(15);
  for (const key of Object.keys(sayings)) {
    const choices = Array.from({ length: 10 }, (_, i) =>
      phrase("same", key, i),
    );
    expect(new Set(choices).size).toBe(10);
    expect(phrase("same", key, 10)).toBe(choices[0]);
  }
});
