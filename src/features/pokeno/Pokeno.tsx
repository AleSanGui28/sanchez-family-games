import { confirmAction } from "../../shared/dialogs";
import { useState } from "react";
import { gameLogos } from "../../shared/game-logos";
import { useLocation, useNavigate } from "react-router";
import { GameGuide } from "../../shared/components/GameGuide";
import { FullscreenButton } from "../home/FullscreenButton";
import { CampaignPage } from "./CampaignPage";
import { DeckTable } from "./DeckTable";
import {
  campaign,
  restartCampaign,
  type Campaign,
  type Profile,
} from "./domain/campaign";
import { newDeck } from "./domain/deck";
import { repository, type Library } from "./repository";
import { guide } from "./guide";
import s from "./Pokeno.module.css";

function load(scope: string) {
  try {
    const repo = repository(localStorage, scope);
    return { repo, library: repo.read() };
  } catch {
    return null;
  }
}
export function Pokeno({
  scope,
  profiles,
}: {
  scope: string;
  profiles: Profile[];
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [state, setState] = useState(() => load(scope));
  const [error, setError] = useState(false);
  const home = "/pokeno";
  const free = home + "/baraja";
  const menu = pathname === home;
  if (!state)
    return (
      <main>
        <p role="alert">
          No se pudieron leer los datos de Pokeno. Revisa el almacenamiento del
          navegador. No se ha sobrescrito la partida.
        </p>
        <button onClick={() => navigate("/")}>Menú principal</button>
      </main>
    );
  const { library, repo } = state;
  const current = library.campaigns.find(
    (c) => pathname === home + "/campana/" + c.id,
  );
  function persist(next: Library) {
    try {
      repo.write(next);
      setState({ repo, library: next });
      setError(false);
      return true;
    } catch {
      setError(true);
      return false;
    }
  }
  function open(c: Campaign) {
    navigate(home + "/campana/" + c.id);
  }
  function save(c: Campaign) {
    const campaigns = library.campaigns.map((item) =>
      item.id === c.id ? c : item,
    );
    if (!persist({ ...library, campaigns })) return false;
    if (
      current?.status !== c.status ||
      current.rounds[current.index].status !== c.rounds[c.index].status ||
      current.index !== c.index
    )
      window.scrollTo(0, 0);
    return true;
  }
  async function reset(c: Campaign) {
    if (
      !(await confirmAction(
        "Reiniciar campaña",
        `¿Reiniciar la campaña «${c.name || "Sin nombre"}» desde la primera partida? Se conservarán la configuración y los jugadores actuales. Se borrarán todas las partidas jugadas, las cartas, las jugadas ganadas y las marcas de casar. Esta acción no se puede deshacer.`,
        "Reiniciar",
        true,
      ))
    )
      return;
    const next = restartCampaign(c);
    if (save(next)) open(next);
  }
  async function remove(c: Campaign) {
    if (
      !(await confirmAction(
        "Borrar campaña",
        `¿Borrar la campaña «${c.name || "Sin nombre"}»? Se eliminarán su configuración y todo su historial. Los perfiles guardados se conservarán. Esta acción no se puede deshacer.`,
        "Borrar",
        true,
      ))
    )
      return;
    persist({
      ...library,
      campaigns: library.campaigns.filter((item) => item.id !== c.id),
    });
  }
  function list(finished: boolean) {
    const entries = library.campaigns.filter(
      (c) => (c.status === "finished") === finished,
    );
    return (
      entries.length > 0 && (
        <details className={s.box} open={!finished}>
          <summary>
            {finished ? "Campañas finalizadas" : "Continuar campaña"}
          </summary>
          {entries.map((c) => (
            <div
              key={c.id}
              className={s.campaign}
              role="group"
              aria-label={c.name || "Sin nombre"}
            >
              <button className={s.entry} onClick={() => open(c)}>
                {c.name || "Sin nombre"}
                <small>
                  {
                    {
                      setup: "Configuración",
                      active: "En curso",
                      paused: "Pausada",
                      finished: "Finalizada",
                    }[c.status]
                  }{" "}
                  ·{" "}
                  {c.openEnded
                    ? "Partida " + (c.index + 1)
                    : c.index + 1 + "/" + c.rounds.length}
                </small>
              </button>
              <div className={s.actions}>
                {c.status !== "setup" && (
                  <button onClick={() => reset(c)}>Reiniciar campaña</button>
                )}
                <button className={s.remove} onClick={() => remove(c)}>
                  Borrar campaña
                </button>
              </div>
            </div>
          ))}
        </details>
      )
    );
  }
  return (
    <main className={s.shell}>
      <header className={s.row}>
        <button
          className="home-link"
          onClick={() => navigate(menu ? "/" : home)}
        >
          ‹ {menu ? "Menú principal" : "Pokeno"}
        </button>
        <FullscreenButton />
      </header>
      {error && (
        <p role="alert" className={s.error}>
          No se guardó el cambio. Revisa el espacio disponible o recarga si
          jugaste en otra pestaña.
        </p>
      )}
      {menu ? (
        <>
          <div className={s.banner}>
            <div>
              <h1>Pokeno</h1>
              <strong>Cartones en la mesa, baraja en pantalla.</strong>
            </div>
            <img src={gameLogos.pokeno} alt="" width={1254} height={1254} />
          </div>
          {list(false)}
          <button
            className={s.primary}
            onClick={() => {
              const c = campaign();
              if (persist({ ...library, campaigns: [c, ...library.campaigns] }))
                open(c);
            }}
          >
            Nueva campaña
          </button>
          <button
            className={s.secondary}
            onClick={() => {
              if (library.free || persist({ ...library, free: newDeck() }))
                navigate(free);
            }}
          >
            Baraja libre
          </button>
          <GameGuide guide={guide} />
          {list(true)}
          <small>
            El progreso se guarda en este navegador. Usa el mismo sitio y perfil
            familiar para continuar.
          </small>
        </>
      ) : pathname === free && library.free ? (
        <>
          <DeckTable
            title="Baraja libre"
            deck={library.free}
            onChange={(deck) => persist({ ...library, free: deck })}
          />
          <button
            className={s.secondary}
            onClick={async () => {
              if (
                await confirmAction(
                  "Reiniciar baraja",
                  "Se borrará el historial de cartas y se mezclará una nueva baraja.",
                  "Reiniciar",
                  true,
                )
              )
                persist({ ...library, free: newDeck() });
            }}
          >
            Reiniciar baraja
          </button>
        </>
      ) : current ? (
        <CampaignPage campaign={current} save={save} profiles={profiles} />
      ) : (
        <p>
          Esta partida no está disponible en este navegador o familia. Vuelve a
          Pokeno.
        </p>
      )}
    </main>
  );
}
