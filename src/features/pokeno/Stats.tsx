import { useState } from "react";
import {
  enabledPlays,
  labels,
  type Campaign,
  type Round,
} from "./domain/campaign";
import {
  cardStats,
  outcome,
  standings,
  type Standing,
} from "./domain/statistics";
import { awards, phrase, highlights } from "./domain/sayings";
import type { CampaignProps } from "./Results";
import s from "./Pokeno.module.css";

export function Humor({ campaign: c, save }: CampaignProps) {
  return (
    <div className={s.row}>
      <label>
        <input
          type="checkbox"
          checked={c.jokes !== false}
          onChange={(e) => save({ ...c, jokes: e.target.checked })}
        />
        Modo Vacilón Tico 🇨🇷
      </label>
    </div>
  );
}
function recap(c: Campaign, r: Round, number: number, rows: Standing[]) {
  return (
    <section className={s.box}>
      <strong>
        {c.jokes !== false
          ? c.status === "finished"
            ? "¡Se acabó la vara!"
            : "¡Jale otra vez!"
          : "Resumen"}{" "}
        · Partida {number} ·{" "}
        {r.deck?.drawn === 1 ? "1 carta" : r.deck?.drawn + " cartas"}
      </strong>
      {enabledPlays(r.rules).map((k) => (
        <div className={s.row} key={k}>
          <span>
            {k === r.rules.end ? "🏆 " : ""}
            {labels[k]}
          </span>
          <b>{outcome(r, k)}</b>
        </div>
      ))}
      {c.jokes !== false &&
        highlights(rows, number, r.deck?.drawn ?? 0).map((line, i) => (
          <em key={i}>{line}</em>
        ))}
    </section>
  );
}
function Timeline({
  row,
  rounds,
  top,
}: {
  row: Standing;
  rounds: number;
  top: number;
}) {
  const data = row.history;
  const last = data.at(-1)!;
  const points = [...data.map((h) => [h.number, h.total]), [rounds, last.total]]
    .map(([x, y]) => [5 + (290 * x) / rounds, 55 - (50 * y) / top].join(","))
    .join(" ");
  return (
    <div>
      <div className={s.row}>
        <strong>{row.name}</strong>
        <small>
          Victorias · {row.wins} / Premios · {row.prizes}
        </small>
      </div>
      <svg
        viewBox="0 0 300 60"
        className={s.chart}
        role="img"
        aria-label={"Victorias acumuladas de " + row.name}
      >
        <path d="M5 5H295 M5 30H295 M5 55H295" stroke="#534969" />
        <polyline
          fill="none"
          stroke="var(--green)"
          strokeWidth="3"
          points={"5,55 " + points}
        />
      </svg>
      <small>
        Posiciones por participación ·{" "}
        {data.map((h) => h.rank + "º").join(" → ")}
      </small>
    </div>
  );
}
async function share(c: Campaign, rows: Standing[]) {
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 220 + rows.length * 74;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#211b3d";
  ctx.fillRect(0, 0, 1000, canvas.height);
  ctx.fillStyle = "#70f4c1";
  ctx.font = "bold 46px system-ui";
  ctx.fillText("Pokeno · " + c.name, 45, 74, 910);
  ctx.font = "30px system-ui";
  ctx.fillText("Puesto y jugador", 45, 145);
  ctx.fillText("Victorias", 595, 145);
  ctx.fillText("Premios", 810, 145);
  rows.forEach((p, i) => {
    ctx.fillStyle = p.rank === 1 ? "#dfff80" : "#fff8f4";
    const y = 214 + i * 74;
    ctx.fillText(p.rank + "º   " + p.name, 45, y, 520);
    ctx.fillText(String(p.wins), 650, y);
    ctx.fillText(String(p.prizes), 860, y);
  });
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve),
  );
  if (!blob) throw Error("Image unavailable");
  const file = new File([blob], "pokeno.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Pokeno" });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
const columns = {
  rank: "Puesto",
  wins: "Victorias",
  prizes: "Premios",
  rate: "Efectividad",
};
type Column = keyof typeof columns;
const percent = (value: number) => Number(value.toFixed(1)) + " %";
export function Stats({ campaign: c, save }: CampaignProps) {
  const [sort, order] = useState<Column>("rank");
  const [reverse, flip] = useState(false);
  const [selected, pick] = useState("");
  const [error, setError] = useState(false);
  const { ranked, rounds, plays } = standings(c);
  const finished = rounds.filter((r) => r.status === "finished");
  const previous = finished.at(-1);
  const final = c.status === "finished";
  const live = rounds.length > finished.length;
  const incomplete = rounds.some((r) =>
    enabledPlays(r.rules).some((k) => !r.results?.[k]),
  );
  const sorted = [...ranked].sort(
    (a, b) =>
      (a[sort] - b[sort]) * (sort === "rank" ? 1 : -1) * (reverse ? -1 : 1),
  );
  const person = ranked.find((p) => p.id === selected) ?? ranked[0];
  const metrics = cardStats(finished);
  const badges = awards(ranked, plays.length);
  const top = Math.max(1, ...ranked.map((p) => p.prizes));
  const money = rounds.filter((r) => r.balance);
  const invested = ranked.reduce((sum, p) => sum + p.invested, 0);
  const prizes = person?.history.map((h) => h.prizes) ?? [];
  const favorite = person
    ? plays
        .filter(
          (k) =>
            person.byPlay[k] &&
            person.byPlay[k] === Math.max(...Object.values(person.byPlay)),
        )
        .map((k) => labels[k])
        .join(", ")
    : "";
  return (
    <>
      {previous && !live && recap(c, previous, finished.length, ranked)}
      {previous && !live && !final && badges.length > 0 && (
        <div className={s.badges}>
          {badges
            .filter((b) => b.key === "leader" || b.key === "salt")
            .map((b) => (
              <section className={s.box} key={b.key}>
                <strong>
                  {b.title} · {b.names}
                </strong>
                <small>
                  {b.unit} · {b.value}
                </small>
                {c.jokes !== false && (
                  <em>{phrase(c.id, b.key, finished.length)}</em>
                )}
              </section>
            ))}
        </div>
      )}
      {final && ranked.some((p) => p.wins || p.prizes) && (
        <section className={s.podium}>
          <h2>🏆 Podio final</h2>
          {ranked
            .filter((p) => p.rank <= 3)
            .map((p) => (
              <div className={s.row} key={p.id}>
                <b>
                  {["", "🥇", "🥈", "🥉"][p.rank]} {p.name}
                </b>
                <span>
                  Victorias · {p.wins} / Premios · {p.prizes}
                </span>
              </div>
            ))}
          <button
            className={s.secondary}
            onClick={() => share(c, ranked).catch(() => setError(true))}
          >
            Compartir o descargar imagen
          </button>
          {error && <p role="alert">No se pudo crear la imagen.</p>}
        </section>
      )}
      <details className={s.box} key={String(final)} open={final || undefined}>
        <summary>📊 Estadísticas de campaña</summary>
        <Humor campaign={c} save={save} />
        {!person ? (
          <p>Los resultados aparecerán al iniciar la primera partida.</p>
        ) : (
          <>
            <small>
              Partidas finalizadas · {finished.length}
              {live ? " · Incluye resultados en curso" : ""}. Gana la partida
              quien gana Juego o Cartón lleno. En empate, cada persona suma una
              victoria. Desempata el total de premios.
            </small>
            {incomplete && (
              <p>
                Datos parciales. Hay premios pendientes o sin nombre. Podés
                corregirlos en el historial.
              </p>
            )}
            <h2>Clasificación general</h2>
            <div className={s.scroll}>
              <table>
                <thead>
                  <tr>
                    <th>Jugador</th>
                    {(Object.keys(columns) as Column[]).map((k) => (
                      <th key={k}>
                        <button
                          onClick={() => {
                            flip(sort === k ? !reverse : false);
                            order(k);
                          }}
                        >
                          {columns[k]}
                          {sort === k
                            ? reverse === (k === "rank")
                              ? " ↓"
                              : " ↑"
                            : ""}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((p) => (
                    <tr key={p.id}>
                      <th>{p.name}</th>
                      <td>{p.rank}º</td>
                      <td>
                        {p.wins}/{p.history.length}
                      </td>
                      <td>{p.prizes}</td>
                      <td>{p.opportunities ? percent(p.rate) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <small>
              Efectividad = cartones ganadores entre cartones participantes por
              jugada registrada. Cada premio cuenta una vez por persona.
            </small>
            <h2>Premios por jugada</h2>
            <div className={s.scroll}>
              <table>
                <thead>
                  <tr>
                    <th>Jugador</th>
                    {plays.map((k) => (
                      <th key={k}>{labels[k]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ranked.map((p) => (
                    <tr key={p.id}>
                      <th>{p.name}</th>
                      {plays.map((k) => (
                        <td key={k}>
                          {p.byPlay[k] > 0 &&
                          p.byPlay[k] ===
                            Math.max(...ranked.map((v) => v.byPlay[k]))
                            ? "🏆 "
                            : ""}
                          {p.byPlay[k]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h2>Ficha individual</h2>
            <label>
              Ver jugador
              <select value={person.id} onChange={(e) => pick(e.target.value)}>
                {ranked.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <div className={s.box}>
              <b>
                {person.name} · {person.rank}º lugar
              </b>
              <p>
                Victorias · {person.wins} · Premios · {person.prizes}
                <br />
                Cartones ganadores · {person.hits} de {person.opportunities}{" "}
                oportunidades
              </p>
              <p>Jugada favorita · {favorite || "—"}</p>
              <p>
                Victorias consecutivas · {person.streak} · Récord ·{" "}
                {person.best}
              </p>
              <p>
                Sin premio · {person.dry} seguidas · {person.blank} en total
              </p>
              <p>
                Más premios en la partida{" "}
                {person.history[prizes.indexOf(Math.max(...prizes))].number} ·
                Menos en la{" "}
                {person.history[prizes.indexOf(Math.min(...prizes))].number}
              </p>
              <small>
                Últimas participaciones ·{" "}
                {person.history
                  .slice(-5)
                  .map(
                    (h) =>
                      "#" +
                      h.number +
                      " " +
                      (h.won ? "🏆" : h.prizes ? "🎯" : "—"),
                  )
                  .join("  ")}
              </small>
            </div>
            {!!badges.length && (
              <>
                <h2>Reconocimientos</h2>
                <div className={s.badges}>
                  {badges.map((b) => (
                    <article key={b.key} className={s.box}>
                      <strong>{b.title}</strong>
                      <b>{b.names}</b>
                      <small>
                        {b.key === "lucky"
                          ? percent(b.value) + " de efectividad"
                          : b.unit + " · " + b.value}
                      </small>
                      {c.jokes !== false && (
                        <em>{phrase(c.id, b.key, rounds.length)}</em>
                      )}
                    </article>
                  ))}
                </div>
              </>
            )}
            <details className={s.box}>
              <summary>Evolución y posiciones</summary>
              {ranked.map((p) => (
                <div key={p.id}>
                  {p.name} · Premios · {p.prizes}
                  <div
                    className={s.bar}
                    style={{ width: (100 * p.prizes) / top + "%" }}
                  />
                </div>
              ))}
              <small>Victorias acumuladas · Partidas 1 a {rounds.length}</small>
              {ranked.map((p) => (
                <Timeline
                  key={p.id}
                  row={p}
                  rounds={rounds.length}
                  top={ranked[0].wins || 1}
                />
              ))}
            </details>
            {previous && (
              <details className={s.box}>
                <summary>Estadísticas de la baraja</summary>
                <p>Primera más frecuente · {metrics.first}</p>
                <p>Última más frecuente · {metrics.last}</p>
                <p>Más premios registrados · {metrics.lucky}</p>
                <p>
                  Palo · {metrics.suit} / Color · {metrics.color}
                </p>
                <p>Promedio de cartas · {metrics.average}</p>
                <p>
                  Más corta · Partida {metrics.shortest} (
                  {finished[metrics.shortest - 1].deck?.drawn})
                </p>
                <p>
                  Más larga · Partida {metrics.longest} (
                  {finished[metrics.longest - 1].deck?.drawn})
                </p>
              </details>
            )}
            <details className={s.box}>
              <summary>Balance de campaña</summary>
              <p>
                Ingresá los montos opcionales en el historial de cada partida.{" "}
                {money.length} con registro · ₡{invested} en cuotas.
              </p>
              {!!money.length && (
                <div className={s.scroll}>
                  <table>
                    <thead>
                      <tr>
                        <th>Jugador</th>
                        <th>Cuotas</th>
                        <th>Premios</th>
                        <th>Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ranked.map((p) => (
                        <tr key={p.id}>
                          <th>{p.name}</th>
                          <td>₡{p.invested}</td>
                          <td>₡{p.received}</td>
                          <td>₡{p.received - p.invested}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </details>
          </>
        )}
      </details>
    </>
  );
}
