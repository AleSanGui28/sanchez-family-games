import { it, expect } from "vitest";
import { repository } from "../../src/features/pokeno/repository";
import {
  campaign,
  player,
  start,
  prepare,
  finish,
  updateRound,
} from "../../src/features/pokeno/domain/campaign";
import { draw, newDeck } from "../../src/features/pokeno/domain/deck";
it("restores exact decks and profile snapshots, resets only the next round and detects stale tabs", () => {
  const entries = new Map();
  const storage = {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (k, v) => entries.set(k, v),
  };
  const tab = repository(storage, "local");
  expect(tab.read()).toEqual({ campaigns: [] });
  const p = player("Test", "profile-1");
  const c = prepare({
    ...campaign(),
    name: "Test",
    dealer: p.id,
    players: [p],
  });
  c.players[0].boards = [true, false];
  const playing = start(c);
  const deck = draw(playing.rounds[0].deck);
  const saved = {
    campaigns: [updateRound(playing, { deck })],
    free: newDeck(),
  };
  tab.write(saved);
  const next = repository(storage, "local");
  const loaded = next.read();
  expect(loaded).toEqual(saved);
  expect(repository(storage, "family").read().campaigns).toEqual([]);
  const advanced = finish(loaded.campaigns[0]);
  expect(advanced.index).toBe(1);
  expect(advanced.rounds[0].players[0]).toMatchObject({
    profileId: "profile-1",
    boards: [true, false],
  });
  expect(advanced.players[0].boards).toEqual([false, false]);
  expect(advanced.rounds[1].deck).toBeUndefined();
  next.write({ campaigns: [advanced] });
  expect(() => tab.write(saved)).toThrow();
  entries.set(
    "pokeno-v1:local",
    JSON.stringify({ campaigns: [], free: { order: [], drawn: 7 } }),
  );
  expect(() => next.read()).toThrow();
});
