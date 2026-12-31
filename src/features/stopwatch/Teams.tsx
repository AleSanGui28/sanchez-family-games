import { useState } from "react";
import styles from "./Stopwatch.module.css";

export type Team = { name: string; members: string[] };
export type Match = {
  teams: Team[];
  rounds: number;
  round: number;
  totals: number[];
};

export function TeamSetup({
  onStart,
  onCancel,
  validTarget,
}: {
  onStart: (match: Match) => void;
  onCancel: () => void;
  validTarget: boolean;
}) {
  const [count, setCount] = useState(2);
  const [rounds, setRounds] = useState(3);
  const [entries, setEntries] = useState(() =>
    Array.from({ length: 4 }, (_, i) => ({
      name: "Equipo " + (i + 1),
      members: "",
    })),
  );
  const teams = entries.slice(0, count).map(({ name, members }) => ({
    name: name.trim(),
    members: members
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean),
  }));
  const names = teams.map((team) => team.name.toLowerCase());
  const valid = names.every(Boolean) && new Set(names).size === count;
  function edit(index: number, field: "name" | "members", value: string) {
    setEntries(
      entries.map((entry, i) =>
        i === index ? { ...entry, [field]: value } : entry,
      ),
    );
  }
  return (
    <form
      className={"panel " + styles.setup}
      onSubmit={(event) => {
        event.preventDefault();
        if (valid && validTarget)
          onStart({ teams, rounds, round: 1, totals: teams.map(() => 0) });
      }}
    >
      <div className="game-head">
        <h2>Por equipos</h2>
        <button type="button" className="home-link" onClick={onCancel}>
          Cancelar
        </button>
      </div>
      <div className="actions">
        <label>
          Equipos
          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          >
            {[2, 3, 4].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          Rondas
          <select
            value={rounds}
            onChange={(e) => setRounds(Number(e.target.value))}
          >
            {[1, 3, 5, 10].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="small">
        Cada equipo juega una vez por ronda. Si escriben los nombres de sus
        integrantes separados por comas, se turnarán en ese orden.
      </div>
      {entries.slice(0, count).map(({ name, members }, index) => (
        <div key={index} className={styles.entry}>
          <input
            aria-label={"Nombre del equipo " + (index + 1)}
            maxLength={24}
            value={name}
            onChange={(e) => edit(index, "name", e.target.value)}
          />
          <input
            aria-label={"Integrantes del equipo " + (index + 1)}
            placeholder="Integrantes (opcional)"
            value={members}
            onChange={(e) => edit(index, "members", e.target.value)}
          />
        </div>
      ))}
      {!valid && (
        <span role="alert">Dale un nombre diferente a cada equipo.</span>
      )}
      {!validTarget && (
        <span role="alert">Escribe una meta de 0,01 a 999,99 s.</span>
      )}
      <button className="primary" disabled={!valid || !validTarget}>
        Empezar partida
      </button>
    </form>
  );
}

export function Standings({
  match,
  totals,
  finished,
}: {
  match: Match;
  totals: number[];
  finished: boolean;
}) {
  const best = Math.max(...totals);
  const leaders = match.teams
    .filter((_, i) => totals[i] === best)
    .map((team) => team.name);
  const ordered = match.teams
    .map((team, i) => ({ name: team.name, total: totals[i] }))
    .sort((a, b) => b.total - a.total);
  return (
    <section className={styles.board}>
      <h2>
        {finished
          ? leaders.length === 1
            ? "¡Ganó " + leaders[0] + "!"
            : "Empate entre " + leaders.join(" · ")
          : "Marcador por equipos"}
      </h2>
      <div className="score-list">
        {ordered.map(({ name, total }) => (
          <div
            key={name}
            className={"score-row " + (total === best ? "winner" : "")}
          >
            <span>{name}</span>
            <strong>{total} pts</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
