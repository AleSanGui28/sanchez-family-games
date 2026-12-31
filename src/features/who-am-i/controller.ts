import { confirmAction } from "../../shared/dialogs";
import { cleanWord } from "../../shared/words/normalization";
import type { CustomWordView } from "./components/CustomWordScreen";
import type { SetupSettings } from "./components/SetupScreen";
import { createTiltDetector } from "./domain/tilt-detector";
import {
  getTurnProgress,
  getWordScore,
  type WordResult,
} from "./domain/turn-rules";
import { renderWhoTurn } from "./mount-who-screen";

type Card = { word: string; category: string; icon: string };
type Team = { name: string; color: string; members: number[] };
type Recoverable = { card: Card & { recovered?: boolean }; attempts: number };
type Outcome = {
  word: string;
  correct: boolean;
  reason?: WordResult;
  timeout?: boolean;
  delta: number;
};
type Tiebreak = {
  indices: number[];
  position: number;
  round: number;
  scores: Record<number, number>;
  eliminated: Record<number, number>;
};
type Match = {
  settings: SetupSettings;
  players: { name: string; score: number }[];
  teams: Team[] | null;
  deck: Card[];
  turn: number;
  phase:
    | "ready"
    | "custom-entry"
    | "reveal"
    | "playing"
    | "paused"
    | "recovery"
    | "summary"
    | "finished";
  results: Outcome[];
  card: Recoverable["card"] | null;
  attempts: number;
  deadline: number;
  budget: number;
  remaining: number;
  bonus: Record<number, number>;
  tie: Tiebreak | null;
  reachedTarget: boolean;
  recovery: Recoverable[];
  deferred: Recoverable[];
  classicRecovery: Recoverable | null;
};
type WordLibrary = Pick<
  CustomWordView,
  "icons" | "findDuplicates" | "createCategory" | "saveWord"
>;
type Dependencies = WordLibrary & {
  container: HTMLElement;
  prepare: () => {
    settings: SetupSettings;
    names: string[];
    teams: Team[] | null;
  };
  makeDeck: () => Card[];
  getCategories: () => CustomWordView["categories"];
  saveSettings: () => void;
  saveResult: (
    winners: string[],
    scores: { name: string; score: number }[],
    mode: SetupSettings["mode"],
  ) => void;
  setup: () => void;
  home: () => void;
};

const motionFallback = "Sensor no disponible · usa botones o desliza";
const motionNeutral = "Vuelve a la pantalla perpendicular al suelo";

export function createWhoController(deps: Dependencies) {
  let game: Match | null = null;
  let clock: ReturnType<typeof setInterval> | undefined;
  let motionTimeout: ReturnType<typeof setTimeout> | undefined;
  let feedbackTimeout: ReturnType<typeof setTimeout> | undefined;
  let permissionRequested = false;
  let motionAvailable = false;
  let motionStatus = motionFallback;
  let feedback: "correct" | "pass" | null = null;
  const detector = createTiltDetector((direction) => {
    if (game) gesture(game, direction === "up");
  });

  function stopClock() {
    clearInterval(clock);
    clearTimeout(motionTimeout);
    clearTimeout(feedbackTimeout);
    feedback = null;
    detector.reset();
  }

  function reset() {
    stopClock();
    window.removeEventListener("deviceorientation", onOrientation, true);
    window.removeEventListener("orientationchange", onRotation);
    screen.orientation?.removeEventListener("change", onRotation);
    motionAvailable = false;
    permissionRequested = false;
    game = null;
  }

  function setMotionStatus(status: string) {
    if (motionStatus === status) return;
    motionStatus = status;
    if (game?.phase === "playing" && game.settings.mode === "forehead")
      showPlay(game);
  }

  function onOrientation(event: DeviceOrientationEvent) {
    if (
      game?.phase !== "playing" ||
      game.settings.mode !== "forehead" ||
      event.beta === null ||
      event.gamma === null
    )
      return;
    if (!Number.isFinite(event.beta) || !Number.isFinite(event.gamma)) return;
    clearTimeout(motionTimeout);
    const armed = detector.sample(event.beta, event.gamma, performance.now());
    setMotionStatus(armed ? "Listo · ↑ acierto / ↓ pasar" : motionNeutral);
  }

  function onRotation() {
    if (game?.phase !== "playing" || game.settings.mode !== "forehead") return;
    detector.reset();
    setMotionStatus(motionNeutral);
  }

  async function enableMotion(match: Match) {
    if (permissionRequested) return;
    permissionRequested = true;
    try {
      const sensor = window.DeviceOrientationEvent as
        | (typeof DeviceOrientationEvent & {
            requestPermission?: () => Promise<string>;
          })
        | undefined;
      if (
        !sensor ||
        (sensor.requestPermission &&
          (await sensor.requestPermission()) !== "granted") ||
        game !== match
      )
        return;
      window.addEventListener("deviceorientation", onOrientation, true);
      window.addEventListener("orientationchange", onRotation);
      screen.orientation?.addEventListener("change", onRotation);
      motionAvailable = true;
    } catch {
      // The alternative controls remain available if permission is denied.
    }
  }

  function gesture(match: Match, correct: boolean) {
    if (
      game !== match ||
      match.phase !== "playing" ||
      match.settings.mode !== "forehead"
    )
      return;
    detector.reset();
    feedback = correct ? "correct" : "pass";
    answer(match, correct);
    navigator.vibrate?.(correct ? 70 : [40, 30, 40]);
    if (match.phase !== "playing") return;
    clearTimeout(feedbackTimeout);
    feedbackTimeout = setTimeout(() => {
      feedback = null;
      if (game === match && match.phase === "playing") showPlay(match);
    }, 350);
  }

  function entriesPerRound(match: Match) {
    return (match.teams ?? match.players).length;
  }
  function totalTurns(match: Match) {
    return match.settings.winTarget > 0
      ? Infinity
      : entriesPerRound(match) * match.settings.rounds;
  }
  function entryIndex(match: Match) {
    return match.tie
      ? match.tie.indices[match.tie.position]
      : match.turn % entriesPerRound(match);
  }
  function round(match: Match) {
    return (
      match.tie?.round ?? Math.floor(match.turn / entriesPerRound(match)) + 1
    );
  }
  function currentTeam(match: Match) {
    return match.teams?.[entryIndex(match)] ?? null;
  }
  function actor(match: Match) {
    const team = currentTeam(match);
    const rotation = match.tie
      ? Math.floor(match.turn / entriesPerRound(match)) + match.tie.round - 1
      : round(match) - 1;
    return match.players[
      team ? team.members[rotation % team.members.length] : entryIndex(match)
    ];
  }
  function teamScore(match: Match, team: Team) {
    return team.members.reduce(
      (total, index) => total + match.players[index].score,
      0,
    );
  }
  function currentScore(match: Match) {
    if (match.tie) return match.tie.scores[entryIndex(match)] ?? 0;
    const team = currentTeam(match);
    return team ? teamScore(match, team) : actor(match).score;
  }
  function remaining(match: Match) {
    return match.settings.timeLimited
      ? Math.max(0, match.deadline - Date.now())
      : Infinity;
  }
  function displayTime(match: Match, milliseconds: number): number | "∞" {
    return match.settings.timeLimited ? Math.ceil(milliseconds / 1000) : "∞";
  }
  function turnSeconds(match: Match) {
    return (
      match.settings.duration +
      (match.settings.timeLimited ? (match.bonus[entryIndex(match)] ?? 0) : 0)
    );
  }
  function roundLabel(match: Match) {
    if (match.tie) return `Desempate · ronda ${match.tie.round}`;
    return match.settings.winTarget > 0
      ? `Ronda ${round(match)} · Meta ${match.settings.winTarget} pts`
      : `Ronda ${round(match)}/${match.settings.rounds}`;
  }
  function header(match: Match, milliseconds: number) {
    return {
      player: actor(match).name,
      team: currentTeam(match),
      round: roundLabel(match),
      score: currentScore(match),
      time: displayTime(match, milliseconds),
      progress: match.settings.timeLimited
        ? getTurnProgress(milliseconds, match.budget)
        : null,
    };
  }

  function nextCard(match: Match) {
    const deferred = match.deferred.shift();
    if (deferred) {
      match.card = deferred.card;
      match.attempts = deferred.attempts;
      return;
    }
    if (!match.deck.length) {
      match.deck = deps.makeDeck();
      const last = match.deck.at(-1);
      if (last && match.deck.length > 1 && last.word === match.card?.word) {
        match.deck.pop();
        match.deck.unshift(last);
      }
    }
    const next = match.deck.pop();
    match.card = next ? { ...next, recovered: false } : null;
    match.attempts = match.settings.attemptLimit;
  }

  async function quit(match: Match) {
    if (game !== match) return;
    const running = match.phase === "playing";
    if (running) pause(match);
    const accepted = await confirmAction(
      "Terminar partida",
      "Se cerrará la partida y verás el marcador.",
      "Terminar",
    );
    if (game !== match) return;
    if (accepted) end(match);
    else if (running) resume(match);
  }

  function ready(match: Match) {
    stopClock();
    match.phase = "ready";
    match.results = [];
    match.recovery = [];
    match.deferred = [];
    match.classicRecovery = null;
    match.attempts = match.settings.attemptLimit;
    match.reachedTarget = false;
    const { mode, wordSource, timeLimited } = match.settings;
    const custom = mode === "classic" && wordSource === "custom";
    if (custom) match.card = null;
    else nextCard(match);
    renderWhoTurn(deps.container, {
      phase: "ready",
      mode,
      custom,
      player: actor(match).name,
      round: roundLabel(match),
      team: currentTeam(match),
      seconds: timeLimited ? turnSeconds(match) : null,
      onStart: async () => {
        if (game !== match || match.phase !== "ready") return;
        if (custom) {
          customEntry(match);
          return;
        }
        if (!match.card) {
          deps.setup();
          return;
        }
        if (mode === "classic") {
          match.phase = "reveal";
          renderWhoTurn(deps.container, {
            phase: "reveal",
            player: actor(match).name,
            card: match.card,
            onStart: () => begin(match),
            onExit: () => quit(match),
          });
          return;
        }
        await enableMotion(match);
        if (game === match && match.phase === "ready") begin(match);
      },
      onExit: () => quit(match),
    });
    window.scrollTo(0, 0);
  }

  function customEntry(match: Match) {
    match.phase = "custom-entry";
    const categories = deps.getCategories();
    renderWhoTurn(deps.container, {
      phase: "custom-entry",
      player: actor(match).name,
      categories,
      icons: deps.icons,
      findDuplicates: deps.findDuplicates,
      createCategory: deps.createCategory,
      saveWord: deps.saveWord,
      onSubmit: (input, name) => {
        if (game !== match || match.phase !== "custom-entry") return false;
        const word = cleanWord(input);
        if (!word || word.length > 80) return false;
        const category = deps
          .getCategories()
          .find((item) => item.name === name);
        match.card = {
          word,
          category: category?.name ?? "Palabra personalizada",
          icon: category?.icon ?? "✍️",
        };
        begin(match);
        return true;
      },
      onExit: () => quit(match),
    });
  }

  function begin(match: Match) {
    if (game !== match || !match.card) return;
    match.budget = match.settings.timeLimited
      ? turnSeconds(match) * 1000
      : Infinity;
    match.bonus[entryIndex(match)] = 0;
    match.deadline = Date.now() + match.budget;
    match.attempts = match.settings.attemptLimit;
    startClock(match);
  }

  function startClock(match: Match) {
    match.phase = "playing";
    if (match.settings.mode === "forehead") {
      detector.reset();
      motionStatus = motionAvailable
        ? "Mantén la pantalla perpendicular al suelo"
        : motionFallback;
      motionTimeout = setTimeout(() => setMotionStatus(motionFallback), 1800);
    }
    showPlay(match);
    if (match.settings.timeLimited) clock = setInterval(() => tick(match), 100);
  }

  function showPlay(match: Match) {
    if (game !== match || match.phase !== "playing" || !match.card) return;
    const { mode, attemptLimit, passPenalty, recoverEnabled } = match.settings;
    const { icon, category, word } = match.card;
    renderWhoTurn(deps.container, {
      phase: "play",
      header: header(match, remaining(match)),
      mode,
      card: { icon, category, word: mode === "forehead" ? word : "" },
      cardVersion: match.results.length,
      attempts: attemptLimit > 0 ? match.attempts : null,
      penalty: passPenalty,
      recoveryCount: recoverEnabled ? match.recovery.length : 0,
      motionStatus,
      feedback,
      onPause: () => pause(match),
      onAnswer: (correct) => answer(match, correct),
      onSwipe: (correct) => gesture(match, correct),
      onWrong: () => wrong(match),
      onRecover: () => recover(match),
      onFinish: () => finishTurn(match),
      onExit: () => quit(match),
    });
  }

  function tick(match: Match) {
    if (game !== match || match.phase !== "playing" || !match.card) return;
    if (remaining(match) === 0) {
      match.results.push({
        word: match.card.word,
        correct: false,
        timeout: true,
        delta: 0,
      });
      finishTurn(match);
    } else showPlay(match);
  }

  function active(match: Match) {
    if (game !== match || match.phase !== "playing") return false;
    if (remaining(match) !== 0) return true;
    tick(match);
    return false;
  }

  function pause(match: Match) {
    if (!active(match)) return;
    match.remaining = remaining(match);
    match.phase = "paused";
    stopClock();
    renderWhoTurn(deps.container, {
      phase: "pause",
      header: header(match, match.remaining),
      mode: match.settings.mode,
      onResume: () => resume(match),
      onExit: () => quit(match),
    });
  }

  function resume(match: Match) {
    if (game !== match || match.phase !== "paused") return;
    match.deadline = Date.now() + match.remaining;
    startClock(match);
  }

  function wrong(match: Match) {
    if (!active(match) || !match.settings.attemptLimit) return;
    match.attempts--;
    if (match.attempts <= 0) resolve(match, "attempts");
    else showPlay(match);
  }

  function answer(match: Match, correct: boolean) {
    if (active(match)) resolve(match, correct ? "correct" : "pass");
  }

  function resolve(match: Match, result: WordResult) {
    if (!match.card) return;
    const {
      mode,
      passPenalty,
      timeLimited,
      bonusSeconds,
      winTarget,
      recoverEnabled,
    } = match.settings;
    const correct = result === "correct",
      delta = getWordScore(result, passPenalty),
      index = entryIndex(match);
    if (match.tie)
      match.tie.scores[index] = (match.tie.scores[index] ?? 0) + delta;
    else actor(match).score += delta;
    match.results.push({
      word: match.card.word,
      correct,
      reason: result,
      delta,
    });
    if (correct && timeLimited && bonusSeconds > 0) {
      if (mode === "forehead") {
        match.deadline += bonusSeconds * 1000;
        match.budget += bonusSeconds * 1000;
      } else match.bonus[index] = (match.bonus[index] ?? 0) + bonusSeconds;
    }
    if (!match.tie && winTarget > 0 && currentScore(match) >= winTarget) {
      match.reachedTarget = true;
      finishTurn(match);
      return;
    }
    if (
      result === "pass" &&
      recoverEnabled &&
      !match.card.recovered &&
      remaining(match) > 0
    ) {
      const saved = {
        card: { ...match.card, recovered: true },
        attempts: match.attempts,
      };
      if (mode === "classic") {
        match.classicRecovery = saved;
        match.remaining = remaining(match);
        match.phase = "recovery";
        stopClock();
        renderWhoTurn(deps.container, {
          phase: "recovery",
          time: displayTime(match, match.remaining),
          penalty: passPenalty,
          onRecover: () => recover(match),
          onFinish: () => finishTurn(match),
          onExit: () => quit(match),
        });
        return;
      }
      match.recovery.push(saved);
    }
    if (mode === "classic") finishTurn(match);
    else {
      nextCard(match);
      showPlay(match);
    }
  }

  function recover(match: Match) {
    if (game !== match) return;
    if (match.phase === "recovery" && match.classicRecovery) {
      const saved = match.classicRecovery;
      match.classicRecovery = null;
      match.card = saved.card;
      match.attempts = saved.attempts;
      match.deadline = Date.now() + match.remaining;
      startClock(match);
      return;
    }
    if (!active(match) || !match.card) return;
    const saved = match.recovery.shift();
    if (!saved) return;
    match.deferred.unshift({ card: match.card, attempts: match.attempts });
    match.card = saved.card;
    match.attempts = saved.attempts;
    detector.reset();
    showPlay(match);
  }

  function rankedScores(match: Match) {
    const teams = match.teams?.map((team) => ({
      name: team.name,
      color: team.color,
      score: teamScore(match, team),
      members: team.members.map((index) => match.players[index].name),
    }));
    const rank = (index: number) =>
      match.tie?.indices.includes(index)
        ? Number.MAX_SAFE_INTEGER
        : (match.tie?.eliminated[index] ?? 0);
    const scores = (teams ?? match.players).map((entry, index) => ({
      ...entry,
      index,
      tieScore: match.tie?.scores[index] ?? 0,
    }));
    const compare = (a: (typeof scores)[number], b: (typeof scores)[number]) =>
      b.score - a.score ||
      rank(b.index) - rank(a.index) ||
      b.tieScore - a.tieScore;
    return scores.sort(compare).map((entry) => ({
      ...entry,
      leader: compare(entry, scores[0]) === 0,
      showTie: Boolean(
        match.tie && Object.hasOwn(match.tie.scores, entry.index),
      ),
    }));
  }

  function finishTurn(match: Match) {
    if (
      game !== match ||
      (match.phase !== "playing" && match.phase !== "recovery")
    )
      return;
    stopClock();
    match.phase = "summary";
    renderWhoTurn(deps.container, {
      phase: "summary",
      player: actor(match).name,
      team: currentTeam(match),
      delta: match.results.reduce((sum, result) => sum + result.delta, 0),
      target: match.reachedTarget ? match.settings.winTarget : null,
      results: match.results,
      penalty: match.settings.passPenalty,
      scores: rankedScores(match),
      final:
        match.reachedTarget ||
        (!match.tie && match.turn + 1 >= totalTurns(match)),
      onNext: () => nextTurn(match),
      onExit: () => quit(match),
    });
    window.scrollTo(0, 0);
  }

  function nextTurn(match: Match) {
    if (game !== match || match.phase !== "summary") return;
    if (match.reachedTarget) {
      end(match);
      return;
    }
    const tie = match.tie;
    if (tie) {
      tie.position++;
      if (tie.position < tie.indices.length) {
        ready(match);
        return;
      }
      const high = Math.max(
        ...tie.indices.map((index) => tie.scores[index] || 0),
      );
      const leaders = tie.indices.filter(
        (index) => (tie.scores[index] || 0) === high,
      );
      for (const index of tie.indices)
        if (!leaders.includes(index)) tie.eliminated[index] = tie.round;
      tie.indices = leaders;
      if (leaders.length === 1) {
        end(match, leaders);
        return;
      }
      tie.position = 0;
      tie.round++;
      ready(match);
      return;
    }
    match.turn++;
    if (match.turn < totalTurns(match)) {
      ready(match);
      return;
    }
    const leaders = rankedScores(match)
      .filter((entry) => entry.leader)
      .map((entry) => entry.index);
    if (match.settings.tieEnabled && leaders.length > 1) {
      match.tie = {
        indices: leaders,
        position: 0,
        round: 1,
        scores: Object.fromEntries(leaders.map((index) => [index, 0])),
        eliminated: {},
      };
      ready(match);
    } else end(match);
  }

  function end(match: Match, winnerIndices?: number[]) {
    if (game !== match || match.phase === "finished") return;
    stopClock();
    match.phase = "finished";
    const scores = rankedScores(match);
    const winners = scores.filter((entry) =>
      winnerIndices ? winnerIndices.includes(entry.index) : entry.leader,
    );
    deps.saveResult(
      winners.map((entry) => entry.name),
      scores.map(({ name, score }) => ({ name, score })),
      match.settings.mode,
    );
    renderWhoTurn(deps.container, {
      phase: "finished",
      winners,
      scores,
      teams: Boolean(match.teams),
      tie: Boolean(match.tie),
      onAgain: start,
      onSettings: () => {
        deps.setup();
        window.scrollTo(0, 0);
      },
      onHome: deps.home,
    });
  }

  function start() {
    reset();
    deps.saveSettings();
    const { settings, names, teams } = deps.prepare();
    game = {
      settings,
      teams,
      players: names.map((name) => ({ name, score: 0 })),
      deck: deps.makeDeck(),
      turn: 0,
      phase: "ready",
      results: [],
      card: null,
      attempts: 0,
      deadline: 0,
      budget: 0,
      remaining: 0,
      bonus: {},
      tie: null,
      reachedTarget: false,
      recovery: [],
      deferred: [],
      classicRecovery: null,
    };
    ready(game);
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
      if (match.phase === "playing") pause(match);
      else resume(match);
    } else if (
      match.phase === "playing" &&
      (event.key === "ArrowUp" || event.key === "ArrowDown")
    ) {
      event.preventDefault();
      answer(match, event.key === "ArrowUp");
    }
  }

  return { start, reset, keydown };
}
