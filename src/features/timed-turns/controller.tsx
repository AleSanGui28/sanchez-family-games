import { confirmAction } from "../../shared/dialogs";
import { renderGameScreen } from "../../shared/mount-game-screen";
import {
  TimedGameScreen,
  TimedSetupScreen,
  type Answer,
  type TimedCard,
  type TimedGameId,
  type TimedSettings,
  type TimedSetup,
  type TimedView,
} from "./TimedGameScreen";
import { advanceTurn, makeScoreEntries, scoreAnswer } from "./rules";
import { eligibleMimeCards } from "../mime/actions";

type Match = {
  names: string[];
  entries: ReturnType<typeof makeScoreEntries>;
  settings: TimedSettings;
  deck: TimedCard[];
  card: TimedCard | null;
  lastWord: string | null;
  round: number;
  index: number;
  phase: "ready" | "playing" | "paused" | "summary" | "finished";
  remaining: number;
  deadline: number;
  results: { word: string; result: Answer; points: number }[];
};
type Dependencies = {
  id: TimedGameId;
  container: HTMLElement;
  getSettings: () => TimedSettings;
  makeDeck: () => TimedCard[];
  saveSettings: () => void;
  saveResult: (
    winners: string[],
    scores: { name: string; score: number }[],
    style: TimedSettings["style"],
  ) => void;
  setup: () => void;
  home: () => void;
};

export function renderTimedSetup(
  container: HTMLElement,
  id: TimedGameId,
  view: TimedSetup,
) {
  renderGameScreen(
    container,
    <TimedSetupScreen key={id} id={id} view={view} />,
  );
}

export function createTimedGameController(deps: Dependencies) {
  let game: Match | null = null;
  let clock: ReturnType<typeof setInterval> | undefined;

  function stopClock() {
    clearInterval(clock);
    clock = undefined;
  }

  function reset() {
    stopClock();
    game = null;
  }

  function show(match: Match, view: TimedView) {
    if (game !== match) return;
    renderGameScreen(
      deps.container,
      <TimedGameScreen
        id={deps.id}
        view={view}
        quit={async () => {
          if (game !== match) return;
          const running = match.phase === "playing";
          if (running) togglePause(match);
          const accepted = await confirmAction(
            "Terminar partida",
            "Se cerrará la partida y verás el marcador.",
            "Terminar",
          );
          if (game !== match) return;
          if (accepted) end(match);
          else if (running && match.phase === "paused") togglePause(match);
        }}
      />,
    );
  }

  function entry(match: Match) {
    return match.entries[match.index];
  }

  function turnDetails(match: Match) {
    const current = entry(match);
    return {
      round: match.round + 1,
      rounds: match.settings.rounds,
      actor: current.members[match.round % current.members.length],
      team: match.settings.style === "teams" ? current.name : null,
    };
  }

  function scores(match: Match) {
    return match.entries.map(({ name, score }) => ({ name, score }));
  }

  function ready(match: Match) {
    stopClock();
    match.phase = "ready";
    match.results = [];
    match.card = null;
    show(match, {
      phase: "ready",
      ...turnDetails(match),
      scores: scores(match),
      begin: () => begin(match),
    });
    window.scrollTo(0, 0);
  }

  function availableDeck(names: string[], settings: TimedSettings) {
    const cards = deps.makeDeck();
    return deps.id === "mime"
      ? eligibleMimeCards(cards, names.length, settings.style)
      : cards;
  }

  function nextCard(match: Match) {
    if (!match.deck.length) {
      const deck = availableDeck(match.names, match.settings);
      if (deck.length > 1 && deck[0].word === match.lastWord) {
        const first = deck.shift();
        if (first) deck.push(first);
      }
      match.deck = deck;
    }
    match.card = match.deck.shift() ?? null;
    if (match.card) match.lastWord = match.card.word;
  }

  function secondsLeft(match: Match) {
    if (!match.settings.seconds) return null;
    const milliseconds =
      match.phase === "paused" ? match.remaining : match.deadline - Date.now();
    return Math.max(0, Math.ceil(milliseconds / 1000));
  }

  function showTurn(match: Match) {
    if (
      game !== match ||
      (match.phase !== "playing" && match.phase !== "paused")
    )
      return;
    const seconds = secondsLeft(match);
    if (seconds === 0 || !match.card) {
      finish(match);
      return;
    }
    show(match, {
      phase: match.phase,
      ...turnDetails(match),
      score: entry(match).score,
      seconds,
      card: match.phase === "playing" ? match.card : null,
      pause: () => togglePause(match),
      answer: (result) => mark(match, result),
      finish: () => finish(match),
    });
  }

  function startClock(match: Match) {
    stopClock();
    if (match.settings.seconds && match.phase === "playing")
      clock = setInterval(() => showTurn(match), 150);
  }

  function begin(match: Match) {
    if (game !== match || match.phase !== "ready") return;
    nextCard(match);
    match.remaining = match.settings.seconds * 1000;
    match.deadline = Date.now() + match.remaining;
    match.phase = "playing";
    showTurn(match);
    startClock(match);
  }

  function mark(match: Match, result: Answer) {
    if (game !== match || match.phase !== "playing" || !match.card) return;
    if (secondsLeft(match) === 0) {
      finish(match);
      return;
    }
    const points = scoreAnswer(
      result,
      match.settings.penalty,
      match.settings.violationPenalty ?? 0,
    );
    entry(match).score += points;
    match.results.push({ word: match.card.word, result, points });
    if (result === "correct" && match.settings.seconds)
      match.deadline += match.settings.bonus * 1000;
    nextCard(match);
    showTurn(match);
  }

  function togglePause(match: Match) {
    if (game !== match) return;
    if (match.phase === "playing") {
      if (secondsLeft(match) === 0) {
        finish(match);
        return;
      }
      match.remaining = Math.max(0, match.deadline - Date.now());
      match.phase = "paused";
      stopClock();
      showTurn(match);
    } else if (match.phase === "paused") {
      match.deadline = Date.now() + match.remaining;
      match.phase = "playing";
      showTurn(match);
      startClock(match);
    }
  }

  function finish(match: Match) {
    if (
      game !== match ||
      (match.phase !== "playing" && match.phase !== "paused")
    )
      return;
    stopClock();
    match.phase = "summary";
    const nextTurn = advanceTurn(
      match.index,
      match.round,
      match.entries.length,
    );
    const lastTurn = nextTurn.round >= match.settings.rounds;
    show(match, {
      phase: "summary",
      actor: turnDetails(match).actor,
      results: match.results,
      scores: scores(match),
      lastTurn,
      next: () => {
        if (game !== match || match.phase !== "summary") return;
        if (lastTurn) end(match);
        else {
          Object.assign(match, nextTurn);
          ready(match);
        }
      },
    });
  }

  function end(match: Match) {
    if (match.phase === "finished") return;
    stopClock();
    match.phase = "finished";
    const ranked = scores(match).sort((a, b) => b.score - a.score);
    const winners = ranked.filter((item) => item.score === ranked[0].score);
    deps.saveResult(
      winners.map((item) => item.name),
      ranked,
      match.settings.style,
    );
    show(match, {
      phase: "finished",
      winners,
      scores: ranked,
      again: () => {
        if (!start(match.names)) deps.setup();
      },
      setup: deps.setup,
      home: deps.home,
    });
  }

  function start(names: string[]): boolean {
    const settings = { ...deps.getSettings() };
    const deck = availableDeck(names, settings);
    if (!deck.length) return false;
    reset();
    deps.saveSettings();
    game = {
      names: [...names],
      entries: makeScoreEntries(names, settings.style),
      settings,
      deck,
      card: null,
      lastWord: null,
      round: 0,
      index: 0,
      phase: "ready",
      remaining: 0,
      deadline: 0,
      results: [],
    };
    ready(game);
    return true;
  }

  function keydown(event: KeyboardEvent) {
    const match = game,
      target = event.target;
    if (
      !match ||
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
    )
      return;
    if (match.phase !== "playing" && match.phase !== "paused") return;
    if (event.key.toLowerCase() === "p") {
      event.preventDefault();
      togglePause(match);
    } else if (match.phase === "playing") {
      const action =
        event.key === "ArrowUp"
          ? "correct"
          : event.key === "ArrowDown"
            ? "pass"
            : deps.id === "taboo" && event.key.toLowerCase() === "x"
              ? "violation"
              : null;
      if (action) {
        event.preventDefault();
        mark(match, action);
      }
    }
  }

  return { reset, start, keydown };
}
