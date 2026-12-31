import { confirmAction } from "../../shared/dialogs";
import { renderGameScreen } from "../../shared/mount-game-screen";
import {
  ImpostorScreen,
  ImpostorSetupScreen,
  type ImpostorSettings,
  type ImpostorSetup,
  type ImpostorView,
} from "./components/ImpostorScreen";
import {
  availableCandidates,
  countSides,
  decideWinner,
  maxImpostors,
  tallyVotes,
  type Vote,
  type Winner,
} from "./domain/ballot";

type Card = { word: string; category: string; icon: string };
type Player = { name: string; alive: boolean; impostor: boolean };
type Match = {
  players: Player[];
  settings: ImpostorSettings;
  card: Card;
  round: number;
  roleIndex: number;
  candidates: number[];
  voters: number[];
  votes: Vote[];
  voteIndex: number;
  selected: number | null;
  speaker: number;
  deadline: number;
  remaining: number;
  paused: boolean;
  finished: boolean;
};
type Dependencies = {
  container: HTMLElement;
  getSettings: () => ImpostorSettings;
  getNames: () => string[];
  pickWord: () => Card | undefined;
  shuffle: (values: number[]) => number[];
  initials: (name: string) => string;
  saveSettings: () => void;
  saveResult: (
    winner: Winner,
    names: string[],
    players: { name: string }[],
  ) => void;
  setup: () => void;
  home: () => void;
};

export function renderImpostorSettings(
  container: HTMLElement,
  view: ImpostorSetup,
) {
  renderGameScreen(container, <ImpostorSetupScreen view={view} />);
}

export function createImpostorController(deps: Dependencies) {
  let game: Match | null = null;
  let clock: ReturnType<typeof setInterval> | undefined;

  function clearClock() {
    clearInterval(clock);
    clock = undefined;
  }

  function reset() {
    clearClock();
    game = null;
  }

  function show(current: Match, view: ImpostorView) {
    if (game !== current) return;
    renderGameScreen(
      deps.container,
      <ImpostorScreen
        view={view}
        quit={async () => {
          if (game !== current) return;
          const running =
            view.phase === "discussion" &&
            !current.paused &&
            current.settings.seconds > 0;
          if (running) togglePause(current);
          const accepted = await confirmAction(
            "Salir de Impostor",
            "Se perderá el progreso de esta partida.",
            "Salir",
            true,
          );
          if (game !== current) return;
          if (accepted) {
            deps.setup();
            window.scrollTo(0, 0);
          } else if (running && current.paused) togglePause(current);
        }}
      />,
    );
  }

  function activePlayers(match: Match) {
    return match.players.flatMap((player, index) =>
      player.alive ? [index] : [],
    );
  }

  function passRole(match: Match) {
    show(match, {
      phase: "role-pass",
      name: match.players[match.roleIndex].name,
      progress: `${match.roleIndex + 1} de ${match.players.length}`,
      reveal: () => revealRole(match),
    });
  }

  function revealRole(match: Match) {
    const next = () => {
      if (game !== match) return;
      match.roleIndex++;
      if (match.roleIndex === match.players.length) startDiscussion(match);
      else passRole(match);
    };
    const player = match.players[match.roleIndex];
    if (player.impostor) {
      show(match, {
        phase: "role-reveal",
        role: "impostor",
        hint: match.settings.hint ? match.card.category : undefined,
        next,
      });
    } else {
      show(match, {
        phase: "role-reveal",
        role: "civil",
        card: match.card,
        next,
      });
    }
  }

  function discussionRemaining(match: Match) {
    return match.paused
      ? match.remaining
      : Math.max(0, match.deadline - Date.now());
  }

  function showDiscussion(match: Match) {
    const players = match.players.map(({ name, alive }, index) => ({
      name,
      alive,
      index,
    }));
    const seconds = match.settings.seconds
      ? Math.ceil(discussionRemaining(match) / 1000)
      : null;
    show(match, {
      phase: "discussion",
      round: match.round,
      speaker: players[match.speaker],
      players,
      seconds,
      paused: match.paused,
      vote: () => startVoting(match),
      pause: () => togglePause(match),
    });
    if (seconds === 0) clearClock();
  }

  function startClock(match: Match) {
    clearClock();
    if (match.settings.seconds > 0)
      clock = setInterval(() => showDiscussion(match), 200);
  }

  function startDiscussion(match: Match) {
    if (game !== match) return;
    match.remaining = match.settings.seconds * 1000;
    match.paused = false;
    match.deadline = Date.now() + match.remaining;
    const active = activePlayers(match);
    match.speaker = active[Math.floor(Math.random() * active.length)];
    showDiscussion(match);
    startClock(match);
  }

  function togglePause(match: Match) {
    if (
      game !== match ||
      !match.settings.seconds ||
      discussionRemaining(match) === 0
    )
      return;
    if (match.paused) {
      match.deadline = Date.now() + match.remaining;
      match.paused = false;
      startClock(match);
    } else {
      match.remaining = discussionRemaining(match);
      match.paused = true;
      clearClock();
    }
    showDiscussion(match);
  }

  function startVoting(match: Match, narrowed?: number[]) {
    if (game !== match) return;
    clearClock();
    const active = activePlayers(match);
    const candidates =
      narrowed?.filter((index) => active.includes(index)) ?? active;
    match.candidates = candidates.length >= 2 ? candidates : active;
    match.voters = deps.shuffle([...active]);
    match.voteIndex = 0;
    match.votes = [];
    passVote(match);
  }

  function passVote(match: Match) {
    match.selected = null;
    const voter = match.voters[match.voteIndex];
    show(match, {
      phase: "vote-pass",
      name: match.players[voter].name,
      progress: `${match.voteIndex + 1} de ${match.voters.length}`,
      open: () => ballot(match, voter),
    });
  }

  function ballot(match: Match, voter: number) {
    const candidates = availableCandidates(
      match.players,
      match.candidates,
      voter,
    );
    const options = candidates.map((id) => ({
      id,
      name: match.players[id].name,
      initials: deps.initials(match.players[id].name),
    }));
    show(match, {
      phase: "ballot",
      name: match.players[voter].name,
      options,
      selected: match.selected,
      select: (id) => {
        if (
          game !== match ||
          match.voters[match.voteIndex] !== voter ||
          !candidates.includes(id)
        )
          return;
        match.selected = id;
        ballot(match, voter);
      },
      confirm: () => {
        const candidate = match.selected;
        if (
          game !== match ||
          match.voters[match.voteIndex] !== voter ||
          candidate === null ||
          !candidates.includes(candidate)
        )
          return;
        match.votes.push({ voter, candidate });
        match.voteIndex++;
        if (match.voteIndex === match.voters.length) finishVote(match);
        else passVote(match);
      },
    });
  }

  function finishVote(match: Match) {
    const counts = tallyVotes(match.candidates, match.votes);
    const leaders = counts
      .filter((entry) => entry.count === counts[0].count)
      .map((entry) => entry.index);
    const tally = counts.map((entry) => ({
      ...entry,
      name: match.players[entry.index].name,
    }));
    if (leaders.length > 1) {
      show(match, {
        phase: "tie",
        tally,
        vote: () => startVoting(match, leaders),
        discuss: () => startDiscussion(match),
      });
      return;
    }
    const player = match.players[leaders[0]];
    player.alive = false;
    const sides = countSides(match.players);
    const winner = decideWinner(sides);
    show(match, {
      phase: "elimination",
      tally,
      name: player.name,
      impostor: player.impostor,
      ...sides,
      winner,
      next: () => {
        if (game !== match) return;
        if (winner) finish(match, winner);
        else {
          match.round++;
          startDiscussion(match);
        }
      },
    });
  }

  function finish(match: Match, winner: Winner) {
    if (match.finished) return;
    match.finished = true;
    const roles = match.players.map(({ name, impostor }) => ({
      name,
      impostor,
    }));
    deps.saveResult(
      winner,
      roles
        .filter((player) => player.impostor === (winner === "impostor"))
        .map((player) => player.name),
      roles.map(({ name }) => ({ name })),
    );
    show(match, {
      phase: "finished",
      winner,
      card: match.card,
      roles,
      again: start,
      setup: deps.setup,
      home: deps.home,
    });
  }

  function start() {
    reset();
    const names = deps.getNames(),
      settings = { ...deps.getSettings() },
      card = deps.pickWord();
    if (names.length < 3 || !card) {
      deps.setup();
      return;
    }
    deps.saveSettings();
    const count = Math.min(settings.count, maxImpostors(names.length));
    const roles = new Set(
      deps.shuffle(names.map((_, index) => index)).slice(0, count),
    );
    game = {
      players: names.map((name, index) => ({
        name,
        alive: true,
        impostor: roles.has(index),
      })),
      settings,
      card,
      roleIndex: 0,
      round: 1,
      candidates: [],
      voters: [],
      votes: [],
      voteIndex: 0,
      selected: null,
      speaker: 0,
      deadline: 0,
      remaining: 0,
      paused: false,
      finished: false,
    };
    passRole(game);
  }

  return { start, reset };
}
