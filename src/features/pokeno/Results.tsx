import { useState, useRef, useEffect } from "react";
import { showNotice } from "../../shared/dialogs";
import { victoryMessage } from "./domain/sayings";
import {
  enabledPlays,
  labels,
  recordResult,
  updateRound,
  type Campaign,
  type Play,
  type Round,
  type Winner,
} from "./domain/campaign";
import { called } from "./domain/deck";
import { outcome } from "./domain/statistics";
import s from "./Pokeno.module.css";
export type CampaignProps = {
  campaign: Campaign;
  save: (c: Campaign) => boolean;
};
type Props = CampaignProps & { index: number };
function ResultEditor({
  round: r,
  play,
  close,
  submit,
}: {
  round: Round;
  play: Play;
  close: () => void;
  submit: (winners?: Winner[], drawn?: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const previous = r.results?.[play];
  const endsRound = r.status === "playing" && play === r.rules.end;
  const pending = enabledPlays(r.rules)
    .filter((k) => k !== play && !r.results?.[k])
    .map((k) => labels[k]);
  const [selected, set] = useState(previous?.winners ?? []);
  const cards = r.deck ? called(r.deck) : [];
  const [drawn, setDrawn] = useState(
    previous
      ? (previous.drawn ?? 0)
      : r.status === "playing" && !r.won?.includes(play)
        ? cards.length
        : 0,
  );
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className={s.modal}
      ref={dialog}
      onCancel={close}
      aria-labelledby="result-title"
    >
      <form
        className={s.box}
        onSubmit={(e) => {
          e.preventDefault();
          if (selected.length) submit(selected, drawn || undefined);
        }}
      >
        <h2 id="result-title">¿Quién ganó {labels[play]}?</h2>
        <small>
          Elegí a quienes ganaron y sus cartones ganadores.{" "}
          {play === "center" || play === "line"
            ? "En empate, marcá a todos los ganadores."
            : "Si hubo empate, resolvé Carta Más Alta en la mesa antes de registrar."}
        </small>
        {endsRound && (
          <small>
            Al guardar, la partida terminará automáticamente.{" "}
            {pending.length > 0 &&
              "Falta registrar " +
                pending.join(", ") +
                ". Podés completar el historial después."}
          </small>
        )}
        {r.players.map((p, i) => {
          if (!p.active) return null;
          const w = selected.find((w) => w.id === p.id);
          return (
            <div key={p.id} className={s.row}>
              <label>
                <input
                  type="checkbox"
                  checked={!!w}
                  onChange={() =>
                    set(
                      w
                        ? selected.filter((v) => v !== w)
                        : [...selected, { id: p.id, count: 1 }],
                    )
                  }
                />
                {p.name}
                {r.players.filter((q) => q.name === p.name).length > 1
                  ? " · " + (i + 1)
                  : ""}
              </label>
              {w && p.boards.length > 1 && (
                <label>
                  Cartones de {p.name}
                  <input
                    style={{ maxWidth: 84 }}
                    type="number"
                    required
                    min={1}
                    max={p.boards.length}
                    defaultValue={w.count}
                    onChange={(e) => {
                      const count = e.target.valueAsNumber;
                      set(
                        selected.map((item) =>
                          item === w ? { ...item, count } : item,
                        ),
                      );
                    }}
                  />
                </label>
              )}
            </div>
          );
        })}
        {!!cards.length && (
          <label>
            Carta del premio
            <select
              value={drawn}
              onChange={(e) => setDrawn(Number(e.target.value))}
            >
              <option value={0}>Sin dato</option>
              {cards.map((card, i) => (
                <option key={i} value={i + 1}>
                  {i + 1} · {card.name} {card.suit}
                </option>
              ))}
            </select>
          </label>
        )}
        <button className={s.primary} disabled={!selected.length}>
          {endsRound ? "Guardar y finalizar partida" : "Guardar ganadores"}
        </button>
        <div className={s.row}>
          <button type="button" className={s.link} onClick={() => submit([])}>
            Premio no reclamado
          </button>
          {(previous || r.won?.includes(play)) && (
            <button type="button" className={s.link} onClick={() => submit()}>
              Volver a pendiente
            </button>
          )}
        </div>
        <button type="button" className={s.secondary} onClick={close}>
          Cancelar
        </button>
      </form>
    </dialog>
  );
}
export function Results({ campaign: c, index, save }: Props) {
  const r = c.rounds[index];
  const [play, edit] = useState<Play>();
  const cards = r.deck ? called(r.deck) : [];
  return (
    <div className={s.plays} role="group" aria-label="Jugadas ganadas">
      <strong>Jugadas ganadas</strong>
      {enabledPlays(r.rules).map((k) => {
        const n = r.results?.[k]?.drawn;
        return (
          <button
            key={k}
            aria-label={labels[k]}
            aria-describedby={"outcome-" + index + "-" + k}
            aria-haspopup="dialog"
            aria-pressed={!!r.won?.includes(k)}
            className={s.prize}
            onClick={() => edit(k)}
          >
            {labels[k]}
            <small id={"outcome-" + index + "-" + k}>
              {outcome(r, k)}
              {n ? " · #" + n + " " + cards[n - 1].name : ""}
            </small>
          </button>
        );
      })}
      {play && (
        <ResultEditor
          round={r}
          play={play}
          close={() => edit(undefined)}
          submit={(winners, drawn) => {
            const next = recordResult(
              c,
              index,
              play,
              winners ? { winners, drawn } : undefined,
            );
            if (!save(next)) return;
            edit(undefined);
            if (
              r.status === "playing" &&
              next.rounds[index].status === "finished" &&
              winners?.length
            ) {
              const names = winners.map(
                (w) => r.players.find((p) => p.id === w.id)!.name,
              );
              const { title, message } = victoryMessage(
                names,
                index + 1,
                labels[play],
                c.jokes !== false,
              );
              void showNotice(title, message);
            }
          }}
        />
      )}
    </div>
  );
}
export function Ledger({ campaign: c, index, save }: Props) {
  const r = c.rounds[index],
    players = r.players.filter((p) => p.active);
  const [saved, setSaved] = useState(false);
  return (
    <details className={s.box}>
      <summary>Balance en colones · Opcional</summary>
      <form
        className={s.box}
        onChange={() => setSaved(false)}
        onSubmit={(e) => {
          e.preventDefault();
          const fields = new FormData(e.currentTarget);
          setSaved(
            save(
              updateRound(
                c,
                {
                  balance: {
                    cost: Number(fields.get("cost")),
                    payments: players.map((p) => ({
                      id: p.id,
                      amount: Number(fields.get(p.id)),
                    })),
                  },
                },
                index,
              ),
            ),
          );
        }}
      >
        <small>
          Ingresá la cuota por cartón participante y lo recibido por cada
          persona. Solo se lleva el registro de la mesa.
        </small>
        <label>
          Cuota por cartón (₡)
          <input
            required
            type="number"
            min="0"
            max="999999999"
            name="cost"
            defaultValue={r.balance?.cost ?? 0}
          />
        </label>
        {players.map((p) => (
          <label key={p.id}>
            Recibido por {p.name} (₡)
            <input
              type="number"
              min="0"
              max="999999999"
              required
              name={p.id}
              defaultValue={
                r.balance?.payments.find((v) => v.id === p.id)?.amount ?? 0
              }
            />
          </label>
        ))}
        <button className={s.secondary}>Guardar balance</button>
        {saved && <span role="status">Balance guardado</span>}
      </form>
    </details>
  );
}
