import { it, expect, vi } from "vitest";
import {
  cards,
  called,
  newDeck,
  draw,
  validDeck,
} from "../../src/features/pokeno/domain/deck";
import {
  boards,
  player,
  participation,
  campaign,
  schedule,
  ready,
  prepare,
  start,
  finish,
  toggleWin,
  toggleLast,
  restart,
  restartCampaign,
  preset,
} from "../../src/features/pokeno/domain/campaign";

it("resets fixed campaigns in place and keeps custom rules and the current roster", () => {
  const p = player("Test", "profile");
  const c = prepare({
    ...campaign(),
    name: "Mesa",
    players: [p],
    dealer: p.id,
  });
  c.rounds[1].rules.center = false;
  c.players[0].boards = [true, true];
  const running = start(finish(toggleWin(start(c), "line")));
  running.players[0].boards = [true, false, true];
  const reset = restartCampaign({ ...running, status: "paused" });
  expect(reset).toMatchObject({
    id: c.id,
    name: c.name,
    status: "setup",
    index: 0,
    dealer: p.id,
    players: [{ ...p, boards: [false, false, false] }],
  });
  expect(reset.rounds).toEqual(
    c.rounds.map(({ rules }) => ({
      rules,
      status: "pending",
      players: [],
      dealer: "",
    })),
  );
  expect(running.rounds[0].won).toEqual(["line"]);
});

it("keeps an open campaign open without carrying its last round forward", () => {
  const p = player("Test");
  const c = prepare({
    ...campaign(),
    openEnded: true,
    name: "Mesa",
    players: [p],
    dealer: p.id,
  });
  const finished = finish(start(toggleLast(finish(start(c)))));
  const reset = restartCampaign(finished);
  expect(reset.openEnded).toBe(true);
  expect(reset.rounds).toHaveLength(1);
  expect(reset.rounds[0].rules).toEqual(c.rounds[0].rules);
  expect(finish(start(prepare(reset))).index).toBe(1);
});

it("extends an open campaign until a prepared round is marked last", () => {
  const p = player("Test");
  let c = prepare({
    ...campaign(),
    openEnded: true,
    name: "Open",
    players: [p],
    dealer: p.id,
  });
  for (let i = 0; i < 5; i++) {
    expect(c.rounds).toHaveLength(i + 1);
    expect(c.rounds[i].rules.end).toBe("line");
    expect(restart(c)).toBe(c);
    expect(toggleWin(c, "line")).toBe(c);
    const playing = start(c);
    expect(toggleLast(playing)).toBe(playing);
    expect(toggleWin(playing, "full")).toBe(playing);
    c = finish(toggleWin(playing, "center"));
  }
  expect(toggleLast(toggleLast(c)).rounds[5].rules.end).toBe("line");
  const last = toggleLast(c);
  const marked = toggleWin(start(last), "full");
  expect(toggleWin(marked, "full").rounds[5].won).toEqual([]);
  const reset = restart(marked);
  expect(reset.rounds[5]).toMatchObject({
    last: true,
    won: [],
    status: "preparing",
    rules: { end: "full" },
  });
  expect(reset.rounds[5].deck).toBeUndefined();
  expect(reset.rounds[4].won).toEqual(["center"]);
  expect(finish(start(reset)).status).toBe("finished");
});

it("restarts older fixed campaigns without changing their schedule", () => {
  const p = player("Test");
  const c = start(
    prepare({ ...campaign(), name: "Fixed", players: [p], dealer: p.id }),
  );
  delete c.rounds[0].won;
  const marked = toggleWin(c, "line");
  expect(marked.rounds[0].won).toEqual(["line"]);
  expect(toggleLast(restart(marked)).rounds).toHaveLength(3);
  expect(finish(marked).index).toBe(1);
});
it("names 52 unique standard cards without jokers", () => {
  expect(new Set(cards.map((c) => c.name)).size).toBe(52);
  expect(cards).toHaveLength(52);
  for (const suit of ["♥", "♦", "♣", "♠"])
    expect(cards.filter((c) => c.suit === suit).map((c) => c.rank)).toEqual(
      "A 2 3 4 5 6 7 8 9 10 J Q K".split(" "),
    );
  expect(cards.map((c) => c.name)).toEqual(
    expect.arrayContaining([
      "As Oros",
      "2 Oros",
      "Cuina Flor",
      "3 Negro",
      "Cuina Roja",
      "Cuina Negra",
      "Ka Roja",
      "Ka Negra",
      "Diez Rojo",
      "As Negro",
      "5 Flor",
      "Jota Roja",
    ]),
  );
});
it("rejects the biased tail before each Fisher-Yates swap", () => {
  const random = vi.fn(() => 0).mockReturnValueOnce(2 ** 32 - 1);
  let deck = newDeck(random);
  expect(random).toHaveBeenCalledTimes(52);
  expect(deck.order).toEqual(
    Array.from({ length: 52 }, (_, i) => (i + 1) % 52),
  );
  expect(validDeck(deck)).toBe(true);
  expect(validDeck({ ...deck, order: Array(52).fill(1) })).toBe(false);
  for (let i = 1; i <= 52; i++) {
    deck = draw(deck);
    expect(new Set(called(deck)).size).toBe(i);
  }
  expect(draw(deck)).toBe(deck);
  expect(called(newDeck(random))).toEqual([]);
  expect(newDeck(random).order).toEqual(deck.order);
});
it("validates quantities and derives participation from board flags", () => {
  for (const n of [0, -1, 1.5, NaN, Infinity, 1001]) {
    expect(() => boards(n)).toThrow();
    expect(() => schedule(n)).toThrow();
  }
  const p = player("Test");
  expect(participation(p).label).toBe("Pendiente");
  p.boards = boards(2, [true]);
  expect(participation(p)).toEqual({ count: 1, label: "Parcial" });
  p.boards[1] = true;
  expect(participation(p).label).toBe("Completo");
});
it("requires a dealer, locks paused play and ends only after the last round", () => {
  const c = campaign();
  expect(ready(c)).toBe(false);
  expect(prepare(c)).toBe(c);
  expect(start(c)).toBe(c);
  expect(finish(c)).toBe(c);
  expect(c.rounds.map((r) => r.rules.end)).toEqual(["line", "line", "full"]);
  expect(preset("only")).toEqual({
    end: "full",
    center: false,
    four: false,
    corners: false,
  });
  const p = player("Test");
  const setup = {
    ...c,
    name: "Test",
    dealer: p.id,
    players: [p],
    rounds: schedule(1),
  };
  const prepared = prepare(setup);
  expect(prepared.rounds[0].status).toBe("preparing");
  expect(start({ ...prepared, status: "paused" }).rounds[0].status).toBe(
    "preparing",
  );
  const playing = start(prepared);
  expect(playing.rounds[0].status).toBe("playing");
  expect(finish(playing).status).toBe("finished");
});

it("allows a non-playing dealer but still requires an active participant", () => {
  const dealer = { ...player("Dealer"), active: false };
  const c = {
    ...campaign(),
    name: "Test",
    dealer: dealer.id,
    players: [dealer],
  };
  expect(ready(c)).toBe(false);
  const playing = start(prepare({ ...c, players: [dealer, player("Test")] }));
  expect(playing.rounds[0].players[0]).toEqual(dealer);
  expect(playing.rounds[0].dealer).toBe(dealer.id);
});
