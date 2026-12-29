import { useEffect, useRef } from "react";

export type ProfileView = {
  profiles: { id: string; name: string; initials: string }[];
  profileNotice: string;
  editingProfileId: string | null;
  sharedProfiles: boolean;
  onUseProfile: (id: string) => void;
  onEditProfile: (id: string | null) => void;
  onRenameProfile: (id: string, name: string) => void;
  onRemoveProfile: (id: string) => void;
};

export function SavedProfiles({ view }: { view: ProfileView }) {
  const editInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (view.editingProfileId) editInput.current?.focus();
  }, [view.editingProfileId]);

  return (
    <section className="profile-panel">
      <div className="profile-heading">
        <h3>Perfiles guardados</h3>
        <span className="small">{view.profiles.length}</span>
      </div>
      <p className="small profile-description">
        Guarda un jugador con su botón «Guardar», y úsalo en tus próximas
        partidas.
      </p>
      <div className="profile-list">
        {view.profiles.length === 0 ? (
          <div className="profile-empty">
            Todavía no tienes perfiles guardados.
          </div>
        ) : (
          view.profiles.map((profile) => (
            <div key={profile.id} className="profile-item">
              <span className="profile-avatar" aria-hidden="true">
                {profile.initials}
              </span>
              {view.editingProfileId === profile.id ? (
                <form
                  className="profile-edit"
                  data-edit-form={profile.id}
                  onSubmit={(event) => {
                    event.preventDefault();
                    const name = new FormData(event.currentTarget).get(
                      "profile-name",
                    );
                    if (typeof name === "string")
                      view.onRenameProfile(profile.id, name);
                  }}
                >
                  <input
                    ref={editInput}
                    name="profile-name"
                    aria-label="Editar nombre del perfil"
                    maxLength={24}
                    defaultValue={profile.name}
                    required
                  />
                  <div className="profile-edit-actions">
                    <button type="submit" className="profile-use">
                      Guardar
                    </button>
                    <button
                      type="button"
                      className="profile-link"
                      data-cancel-edit=""
                      onClick={() => view.onEditProfile(null)}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="profile-name">
                    <strong>{profile.name}</strong>
                    <div className="profile-edit-actions">
                      <button
                        type="button"
                        className="profile-link"
                        data-edit-profile={profile.id}
                        onClick={() => view.onEditProfile(profile.id)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="profile-link"
                        data-delete-profile={profile.id}
                        onClick={() => view.onRemoveProfile(profile.id)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="profile-use"
                    data-use-profile={profile.id}
                    onClick={() => view.onUseProfile(profile.id)}
                  >
                    Usar
                  </button>
                </>
              )}
            </div>
          ))
        )}
      </div>
      <p className="small profile-description">
        {view.sharedProfiles
          ? "Se sincronizan con tu familia."
          : "Se guardan únicamente en este navegador."}
      </p>
      <div className="profile-notice" role="status">
        {view.profileNotice}
      </div>
    </section>
  );
}
