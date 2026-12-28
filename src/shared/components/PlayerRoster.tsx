import type { ReactNode } from "react";
import { SavedProfiles, type ProfileView } from "./SavedProfiles";

export type RosterView = ProfileView & {
  names: string[];
  onName: (index: number, name: string) => void;
  onRemove: (index: number) => void;
  onSaveProfile: (index: number) => void;
  onAdd: () => void;
};

export function PlayerRoster({
  view,
  error,
  teamLabel,
  teamInstructions,
}: {
  view: RosterView;
  error: string;
  teamLabel?: (index: number) => ReactNode;
  teamInstructions?: string;
}) {
  return (
    <>
      <h2 id="players-heading">
        Jugadores <span className="small">· {view.names.length} de 12</span>
      </h2>
      <div className="panel">
        {teamInstructions && <p className="small">{teamInstructions}</p>}
        {view.names.map((name, index) => {
          const row = (
            <div className="player-row" key={index}>
              <input
                maxLength={24}
                aria-label={`Nombre del jugador ${index + 1}`}
                value={name}
                data-name={index}
                onChange={(event) => view.onName(index, event.target.value)}
              />
              <button
                className="profile-save"
                data-save-player={index}
                aria-label={`Guardar perfil del jugador ${index + 1}`}
                onClick={() => view.onSaveProfile(index)}
              >
                Guardar
              </button>
              <button
                className="remove"
                data-remove={index}
                aria-label="Quitar de la partida"
                onClick={() => view.onRemove(index)}
              >
                ✕
              </button>
            </div>
          );
          return teamLabel ? (
            <div className="player-block" key={index}>
              {row}
              {teamLabel(index)}
            </div>
          ) : (
            row
          );
        })}
        <button
          className="add"
          id="add"
          disabled={view.names.length >= 12}
          onClick={view.onAdd}
        >
          + Añadir jugador
        </button>
        <div className="notice" id="player-error" role="alert">
          {error}
        </div>
        <SavedProfiles view={view} />
      </div>
    </>
  );
}
