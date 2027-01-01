import { confirmAction } from "../../shared/dialogs";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { isRecord, type Payload } from "./repository";
import type { FamilyService } from "./service";

const gameNames: Record<string, string> = {
  who: "¿Quién soy?",
  impostor: "Impostor",
  mime: "Mímica",
  taboo: "Tabú",
  bomb: "Bomba de palabras",
};

function HistoryView({ rows, back }: { rows: Payload[]; back: () => void }) {
  const matches = rows
    .flatMap((row) =>
      typeof row.date === "string" &&
      Array.isArray(row.players) &&
      Array.isArray(row.winners)
        ? [
            {
              game: row.game,
              lives: row.game === "bomb" && row.victory === "survival",
              date: row.date,
              players: row.players as unknown[],
              winners: row.winners.filter(
                (name): name is string => typeof name === "string",
              ),
            },
          ]
        : [],
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const counts = new Map<string, number>();
  for (const match of matches) {
    for (const name of match.winners)
      counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const leaders = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20);

  return (
    <main>
      <div className="top">
        <div className="brand">Historial</div>
        <button className="home-link" id="history-back" onClick={back}>
          Volver
        </button>
      </div>
      <section className="panel cloud-section">
        <h2>Estadísticas</h2>
        <p>
          {Object.entries(gameNames)
            .filter(
              ([id]) => id !== "bomb" || matches.some((m) => m.game === id),
            )
            .map(
              ([id, title]) =>
                `${title}: ${matches.filter((match) => match.game === id).length} partidas`,
            )
            .join(" · ")}
        </p>
        <h3>Victorias</h3>
        {leaders.length ? (
          leaders.map(([name, count]) => (
            <div className="alive-row" key={name}>
              <span>{name}</span>
              <strong>{count}</strong>
            </div>
          ))
        ) : (
          <p className="small">Todavía no hay partidas.</p>
        )}
      </section>
      <section className="panel cloud-section">
        <h2>Partidas recientes</h2>
        {matches.slice(0, 100).map((match, index) => (
          <div className="cloud-match" key={index}>
            <strong>
              {typeof match.game === "string" &&
              Object.hasOwn(gameNames, match.game)
                ? gameNames[match.game]
                : "Impostor"}
            </strong>
            <span className="small">
              {new Date(match.date).toLocaleString("es-CR")}
            </span>
            <p>
              {match.game === "bomb" && !match.winners.length
                ? "Sin ganador"
                : "Ganadores: " + match.winners.join(", ")}
            </p>
            <p className="small">
              {match.players
                .map((player) => {
                  if (!isRecord(player)) return "";
                  const name =
                    typeof player.name === "string" ? player.name : "";
                  return typeof player.score === "number" &&
                    Number.isFinite(player.score)
                    ? `${name} · ${player.score} ${match.lives ? "♥" : "pts"}`
                    : name;
                })
                .join(", ")}
            </p>
          </div>
        ))}
      </section>
    </main>
  );
}

function submitField(
  event: FormEvent<HTMLFormElement>,
  field: string,
  action: (value: string) => Promise<unknown>,
) {
  event.preventDefault();
  const form = event.currentTarget;
  const value = new FormData(form).get(field);
  if (typeof value === "string") void action(value);
  form.reset();
}

export function FamilyPage({
  service,
  onHome,
}: {
  service: FamilyService;
  onHome: () => void;
}) {
  const { status, account, family, families, history, busy } =
    useSyncExternalStore(service.subscribe, service.getSnapshot);
  const [showHistory, setShowHistory] = useState(false);
  const [invite, setInvite] = useState<{ id: string; code: string }>();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [showHistory]);

  function authenticate(form: HTMLFormElement, signup: boolean) {
    const fields = new FormData(form);
    void service.signIn(
      String(fields.get("email") ?? ""),
      String(fields.get("password") ?? ""),
      signup,
    );
    form.reset();
  }

  async function showInvite(rotate: boolean) {
    if (
      rotate &&
      !(await confirmAction(
        "Renovar código",
        "El código anterior dejará de funcionar. Los miembros actuales conservarán el acceso.",
        "Renovar",
        true,
      ))
    )
      return;
    const result = await service.invitation(rotate);
    if (result) setInvite(result);
  }

  if (showHistory && family)
    return <HistoryView rows={history} back={() => setShowHistory(false)} />;

  return (
    <main>
      <div className="top">
        <div className="brand app-brand">
          Sánchez <span>Family Games</span>
        </div>
        <button className="home-link" id="cloud-back" onClick={onHome}>
          Menú de juegos
        </button>
      </div>
      <h1>Familia y datos</h1>
      <p className="cloud-info">
        Comparte perfiles, palabras, reglas e historial desde cualquier
        dispositivo. También puedes jugar sin cuenta.
      </p>
      <div className="cloud-status-panel" id="cloud-status" role="status">
        {status}
      </div>
      {!account ? (
        <section className="panel cloud-section">
          <h2>Iniciar sesión</h2>
          <form
            id="cloud-login"
            onSubmit={(event) => {
              event.preventDefault();
              authenticate(event.currentTarget, false);
            }}
          >
            <label>
              Correo electrónico
              <input
                id="cloud-email"
                name="email"
                type="email"
                required
                autoComplete="email"
              />
            </label>
            <label>
              Contraseña
              <input
                id="cloud-password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="current-password"
              />
            </label>
            <button className="primary" type="submit" disabled={busy}>
              Iniciar sesión
            </button>
            <button
              id="cloud-signup"
              type="button"
              className="secondary"
              disabled={busy}
              onClick={(event) => {
                const form = event.currentTarget.form;
                if (form?.reportValidity()) authenticate(form, true);
              }}
            >
              Crear cuenta
            </button>
          </form>
          <p className="small">
            Si creas una cuenta, confirma el correo antes de iniciar sesión.
            Utiliza una contraseña de al menos 8 caracteres.
          </p>
        </section>
      ) : (
        <>
          <section className="panel cloud-section">
            <h2>Mis familias</h2>
            <p className="small">{account.email || "Cuenta conectada"}</p>
            {families.map((item) => (
              <button
                key={item.id}
                className="secondary cloud-family"
                data-id={item.id}
                disabled={busy}
                onClick={() => {
                  setInvite(undefined);
                  void service.select(item.id);
                }}
              >
                {item.name}
                {family?.id === item.id ? " · Activa" : ""}
              </button>
            ))}
            <form
              id="cloud-create"
              onSubmit={(event) => submitField(event, "family", service.create)}
            >
              <label>
                Nombre de la nueva familia
                <input
                  id="cloud-name"
                  name="family"
                  required
                  minLength={2}
                  maxLength={60}
                  placeholder="Mi familia"
                />
              </label>
              <button className="primary" type="submit" disabled={busy}>
                Crear familia
              </button>
            </form>
            <form
              id="cloud-join"
              onSubmit={(event) => submitField(event, "invite", service.join)}
            >
              <label>
                Código de invitación
                <input
                  id="cloud-code"
                  name="invite"
                  required
                  placeholder="Pega el código de la familia"
                />
              </label>
              <button className="primary" type="submit" disabled={busy}>
                Unirme a una familia
              </button>
            </form>
            <button
              className="secondary"
              id="cloud-logout"
              disabled={busy}
              onClick={() => {
                setInvite(undefined);
                void service.signOut();
              }}
            >
              Cerrar sesión
            </button>
          </section>
          {family && (
            <section className="panel cloud-section">
              <h2>{family.name}</h2>
              <button
                className="secondary"
                id="cloud-reload"
                disabled={busy}
                onClick={() => {
                  setInvite(undefined);
                  void service.reload();
                }}
              >
                Actualizar datos
              </button>
              <button
                className="secondary"
                id="cloud-import"
                disabled={busy}
                onClick={async () => {
                  if (
                    await confirmAction(
                      "Importar datos locales",
                      "Se añadirán a esta familia los perfiles, categorías y palabras de este navegador. Se conservarán los datos locales y se omitirán los duplicados.",
                      "Importar",
                    )
                  )
                    void service.importLocal();
                }}
              >
                Importar datos de este dispositivo
              </button>
              {family.owner_id === account.id && (
                <>
                  <button
                    className="secondary"
                    id="cloud-invite"
                    disabled={busy}
                    onClick={() => void showInvite(false)}
                  >
                    Mostrar código de invitación
                  </button>
                  <button
                    className="secondary"
                    id="cloud-rotate"
                    disabled={busy}
                    onClick={() => void showInvite(true)}
                  >
                    Generar nuevo código
                  </button>
                  <p
                    id="cloud-invite-result"
                    className="cloud-code"
                    aria-live="polite"
                  >
                    {invite?.id === family.id ? invite.code : ""}
                  </p>
                </>
              )}
              <button
                className="secondary"
                id="cloud-history"
                disabled={busy}
                onClick={() => {
                  setInvite(undefined);
                  setShowHistory(true);
                }}
              >
                Historial y estadísticas
              </button>
            </section>
          )}
        </>
      )}
    </main>
  );
}
