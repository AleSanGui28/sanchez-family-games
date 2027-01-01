import { defaults, validSettings } from "./config";
import type { Game } from "./game";
import type { FamilyService } from "../family/service";

export type Result = ReturnType<typeof summary>;
function summary(g: Game) {
  return {
    date: new Date().toISOString(),
    winners: g.winners,
    round: g.round,
    early: g.early,
    victory: g.rules.victory,
    teams: g.rules.teams,
    players: g.entries.map(
      ({ name, members, score, correct, mistakes, blasts }) => ({
        name,
        members,
        score: g.rules.victory === "free" ? undefined : score,
        correct,
        mistakes,
        blasts,
      }),
    ),
  };
}
export function repository(
  scope: string,
  service: Pick<FamilyService, "recordHistory">,
) {
  const key = "word-bomb-v1:" + scope;
  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(key) ?? "{}");
      return {
        rules: validSettings(data.rules) ? data.rules : defaults,
        history: Array.isArray(data.history)
          ? (data.history.filter(
              (item: Result) =>
                typeof item?.date === "string" &&
                Array.isArray(item.players) &&
                item.players.every(
                  (p) =>
                    typeof p?.name === "string" &&
                    Array.isArray(p.members) &&
                    p.members.every((n) => typeof n === "string") &&
                    [p.correct, p.mistakes, p.blasts].every(Number.isInteger) &&
                    (p.score === undefined || Number.isInteger(p.score)),
                ) &&
                Array.isArray(item.winners) &&
                item.winners.every((n) => typeof n === "string") &&
                Number.isInteger(item.round),
            ) as Result[])
          : [],
      };
    } catch {
      return { rules: defaults, history: [] as Result[] };
    }
  }
  function save(g: Game) {
    const history = read().history;
    if (g.phase === "finished") {
      const item = summary(g);
      history.unshift(item);
      service.recordHistory("bomb", g.winners, item.players, {
        round: g.round,
        victory: item.victory,
        teams: item.teams,
        early: !!item.early,
      });
    }
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ rules: g.rules, history: history.slice(0, 100) }),
      );
      return true;
    } catch {
      return false;
    }
  }
  return { read, save };
}
