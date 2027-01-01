import { confirmAction } from "../../shared/dialogs";
import {
  boards,
  enabledPlays,
  isLast,
  restart,
  toggleLast,
  labels,
  finish,
  participation,
  player,
  prepare,
  preset,
  ready,
  schedule,
  start,
  updateRound,
  type Campaign,
  type Profile,
  type Round,
  type Rules,
} from "./domain/campaign";
import { DeckHistory, DeckTable } from "./DeckTable";
import { Results, Ledger, type CampaignProps } from "./Results";
import { Stats, Humor } from "./Stats";
import { pendingMessage } from "./domain/statistics";
import s from "./Pokeno.module.css";

type Props = CampaignProps & {
  profiles: Profile[];
};
const extras = { center: "Centro", four: "4 cartas", corners: "4 esquinas" };
const keys = Object.keys(extras) as (keyof typeof extras)[];
function RulesEditor({
  rules,
  index,
  change,
}: {
  rules: Rules;
  index: number;
  change: (rules: Rules) => void;
}) {
  const mode =
    rules.end === "line"
      ? "classic"
      : keys.some((k) => rules[k])
        ? "final"
        : "only";
  return (
    <section className={s.box}>
      <label>
        Partida {index + 1}
        <select
          value={mode}
          onChange={(e) => change(preset(e.target.value as typeof mode))}
        >
          <option value="classic">Clásica</option>
          <option value="final">Final completa</option>
          <option value="only">Solo cartón lleno</option>
        </select>
      </label>
      <div className={s.row}>
        {keys.map((k) => (
          <label key={k}>
            <input
              type="checkbox"
              checked={rules[k]}
              onChange={() => change({ ...rules, [k]: !rules[k] })}
            />
            {extras[k]}
          </label>
        ))}
      </div>
      <small>
        Termina con {rules.end === "line" ? "Juego" : "Cartón lleno"}
      </small>
    </section>
  );
}

function Quantity({
  label,
  value,
  change,
}: {
  label: string;
  value: number;
  change: (value: number) => void;
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        min={1}
        max={1000}
        required
        defaultValue={value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          if (e.target.validity.valid) change(e.target.valueAsNumber);
        }}
        onBlur={(e) => {
          e.target.value = String(value);
        }}
      />
    </label>
  );
}

function Players({ campaign: c, save, profiles }: Props) {
  const preparing = c.status === "active";
  function replace(players: Campaign["players"]) {
    const dealer = players.some((p) => p.id === c.dealer)
      ? c.dealer
      : (players.find((p) => p.active)?.id ?? "");
    save({ ...c, players, dealer });
  }
  const active = c.players.filter((p) => p.active);
  const pending = active.filter((p) => p.boards.includes(false));
  return (
    <>
      <h2>Jugadores y cartones</h2>
      <small>
        Desmarca «Participa» si alguien descansa o solo reparte. Debe jugar al
        menos una persona.
      </small>
      {profiles.length > 0 && (
        <label>
          Perfiles guardados
          <select
            value=""
            onChange={(e) => {
              const profile = profiles.find((p) => p.id === e.target.value);
              if (profile)
                replace([...c.players, player(profile.name, profile.id)]);
            }}
          >
            <option value="">Agregar desde un perfil</option>
            {profiles.map((p) => (
              <option
                key={p.id}
                value={p.id}
                disabled={c.players.some((item) => item.profileId === p.id)}
              >
                {p.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {preparing && (
        <button
          className={s.secondary}
          disabled={pending.length === 0}
          onClick={() =>
            replace(
              c.players.map((p) =>
                p.active ? { ...p, boards: p.boards.map(() => true) } : p,
              ),
            )
          }
        >
          Todos casaron
        </button>
      )}
      {c.players.map((p, i) => {
        const edit = (patch: Partial<typeof p>) =>
          replace(
            c.players.map((item) => (item === p ? { ...p, ...patch } : item)),
          );
        const { count, label } = participation(p);
        return (
          <section key={p.id} className={s.box}>
            <div className={s.fields}>
              <label>
                Jugador {i + 1}
                <input
                  value={p.name}
                  maxLength={24}
                  onChange={(e) => edit({ name: e.target.value })}
                />
              </label>
              <Quantity
                label="Cartones"
                value={p.boards.length}
                change={(n) => {
                  if (n !== p.boards.length)
                    edit({ boards: boards(n, p.boards) });
                }}
              />
            </div>
            <div className={s.row}>
              <label>
                <input
                  type="checkbox"
                  checked={p.active}
                  onChange={() => edit({ active: !p.active })}
                />
                Participa
              </label>
              <button
                className={s.link}
                onClick={() => replace(c.players.filter((item) => item !== p))}
              >
                Quitar
              </button>
            </div>
            {preparing && p.active && (
              <>
                <strong>
                  {p.name} · {count}/{p.boards.length} · {label}
                </strong>
                <div className={s.row}>
                  {p.boards.map((checked, j) => (
                    <label key={j}>
                      <input
                        type="checkbox"
                        checked={checked}
                        aria-label={p.name + " · Casar cartón " + (j + 1)}
                        onChange={() =>
                          edit({
                            boards: p.boards.map((v, k) => (k === j ? !v : v)),
                          })
                        }
                      />
                      Cartón {j + 1}
                    </label>
                  ))}
                </div>
              </>
            )}
          </section>
        );
      })}
      <button
        className={s.secondary}
        onClick={() => replace([...c.players, player("")])}
      >
        Agregar jugador
      </button>
      <label>
        Repartidor
        <select
          value={c.dealer}
          onChange={(e) => save({ ...c, dealer: e.target.value })}
        >
          {c.players.map((p, i) => (
            <option key={p.id} value={p.id}>
              {p.name || "Jugador " + (i + 1)}
              {!p.active ? " (solo reparte)" : ""}
            </option>
          ))}
        </select>
      </label>
      <div className={s.box}>
        <strong>
          Jugadores {active.length} · Cartones{" "}
          {active.reduce((sum, p) => sum + p.boards.length, 0)}
        </strong>
        {preparing && (
          <span>
            Pendientes de casar ({pending.length}){" "}
            {pending.map((p) => p.name).join(", ")}
          </span>
        )}
      </div>
    </>
  );
}

function RecordSummary({
  round: r,
  index,
  ...props
}: CampaignProps & { round: Round; index: number }) {
  return (
    <details className={s.box}>
      <summary>
        Partida {index + 1} ·{" "}
        {r.status === "finished" ? "Finalizada" : "En curso"}
      </summary>
      <p>
        Jugadas habilitadas ·{" "}
        {enabledPlays(r.rules)
          .map((key) => labels[key])
          .join(" · ")}
      </p>
      <p>
        Ganadas ·{" "}
        {r.won === undefined
          ? "Sin registro"
          : r.won.map((key) => labels[key]).join(" · ") || "Ninguna"}
      </p>
      {r.players.map((p) =>
        !p.active ? (
          <p key={p.id}>{p.name} (solo reparte)</p>
        ) : (
          <p key={p.id}>
            {p.name}
            {p.id === r.dealer ? " (repartidor)" : ""} ·{" "}
            {participation(p).count}/{p.boards.length} ·{" "}
            {p.boards
              .map((v, i) => (v ? "✓" + (i + 1) : "○" + (i + 1)))
              .join(" ")}
          </p>
        ),
      )}
      {r.status === "finished" && (
        <>
          <Results {...props} index={index} />
          <Ledger {...props} index={index} />
        </>
      )}
      {r.status === "finished" && r.deck && <DeckHistory deck={r.deck} />}
    </details>
  );
}

export function CampaignPage(props: Props) {
  const { campaign: c, save } = props;
  const r = c.rounds[c.index];
  const title =
    "Partida " +
    (c.index + 1) +
    (c.openEnded
      ? r.last
        ? " · Última partida"
        : ""
      : " de " + c.rounds.length);
  const pending = c.players.some((p) => p.active && p.boards.includes(false));
  if (c.status === "paused")
    return (
      <>
        <h1>{c.name}</h1>
        <p>{title} · Pausada</p>
        <Stats {...props} />
        <button
          className={s.primary}
          onClick={() => save({ ...c, status: "active" })}
        >
          Reanudar campaña
        </button>
      </>
    );
  if (c.status === "setup")
    return (
      <>
        <h1>Nueva campaña</h1>
        <Humor {...props} />
        <label>
          Nombre de la campaña
          <input
            maxLength={64}
            value={c.name}
            onChange={(e) => save({ ...c, name: e.target.value })}
          />
        </label>
        <div className={s.row}>
          <label>
            <input
              type="checkbox"
              checked={!!c.openEnded}
              onChange={(e) => save({ ...c, openEnded: e.target.checked })}
            />
            Partidas sin límite
          </label>
        </div>
        {c.openEnded ? (
          <small>
            Antes de iniciar cada partida podrás marcar si será la última.
          </small>
        ) : (
          <>
            <Quantity
              label="Cantidad de partidas"
              value={c.rounds.length}
              change={(n) => {
                if (n !== c.rounds.length) save({ ...c, rounds: schedule(n) });
              }}
            />
            <small>
              Al cambiar la cantidad se restablecen las modalidades.
            </small>
          </>
        )}
        <Players {...props} />
        <h2>{c.openEnded ? "Modalidad inicial" : "Modalidades"}</h2>
        {(c.openEnded ? c.rounds.slice(0, 1) : c.rounds).map((round, i) => (
          <RulesEditor
            key={i}
            rules={round.rules}
            index={i}
            change={(rules) => save(updateRound(c, { rules }, i))}
          />
        ))}
        <button
          disabled={!ready(c)}
          className={s.primary}
          onClick={() => save(prepare(c))}
        >
          Preparar partida
        </button>
      </>
    );
  return (
    <>
      {r.status === "preparing" && (
        <>
          <h1>{c.name}</h1>
          <strong>{title} · Preparación</strong>
          <Stats {...props} />
          {c.openEnded && (
            <div className={s.box}>
              <div className={s.row}>
                <label>
                  <input
                    type="checkbox"
                    checked={!!r.last}
                    onChange={() => save(toggleLast(c))}
                  />
                  Última partida
                </label>
              </div>
              <small>
                {r.last
                  ? "Al finalizar se cerrará la campaña. Puedes ajustar la modalidad."
                  : "Márcala antes de empezar si quieren cerrar la campaña con esta partida."}
              </small>
            </div>
          )}
          <RulesEditor
            rules={r.rules}
            index={c.index}
            change={(rules) => save(updateRound(c, { rules }))}
          />
          <Players {...props} />
          <button
            disabled={!ready(c)}
            className={s.primary}
            onClick={async () => {
              if (
                !pending ||
                (await confirmAction(
                  "Cartones pendientes",
                  "Hay cartones pendientes de casar. ¿Iniciar la partida de todas formas?",
                  "Iniciar",
                ))
              )
                save(start(c));
            }}
          >
            Iniciar partida
          </button>
        </>
      )}
      {r.status === "playing" && r.deck && (
        <>
          <DeckTable
            title={title + " · " + c.name}
            deck={r.deck}
            onChange={(deck) => save(updateRound(c, { deck }))}
          >
            <Results {...props} index={c.index} />
          </DeckTable>
          <Stats {...props} />
          <RecordSummary {...props} round={r} index={c.index} />
          <button
            className={s.secondary}
            onClick={async () => {
              if (
                await confirmAction(
                  "Finalizar partida",
                  pendingMessage(r) +
                    (isLast(c)
                      ? "¿Finalizar la partida y cerrar la campaña?"
                      : "¿Finalizar esta partida y preparar la siguiente?"),
                  "Finalizar",
                )
              )
                save(finish(c));
            }}
          >
            Finalizar partida
          </button>
          <button
            className={s.link}
            onClick={async () => {
              if (
                await confirmAction(
                  "Reiniciar partida",
                  "Se borrarán las cartas cantadas y las jugadas ganadas. Todos los cartones quedarán pendientes de casar. Al empezar de nuevo se mezclará otra baraja. Las partidas anteriores se conservarán.",
                  "Reiniciar",
                  true,
                )
              )
                save(restart(c));
            }}
          >
            Reiniciar partida
          </button>
        </>
      )}
      {c.status === "finished" ? (
        <>
          <h1>{c.name}</h1>
          <strong>Campaña finalizada</strong>
          <Stats {...props} />
        </>
      ) : (
        <button
          className={s.link}
          onClick={() => save({ ...c, status: "paused" })}
        >
          Pausar campaña
        </button>
      )}
      {c.index > 0 || c.status === "finished" ? (
        <h2>Historial de partidas</h2>
      ) : null}
      {c.rounds.map(
        (round, i) =>
          round.status === "finished" && (
            <RecordSummary {...props} key={i} round={round} index={i} />
          ),
      )}
    </>
  );
}
