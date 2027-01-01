export type TeamView = {
  teams: { name: string; displayName: string; color: string }[];
  assignments: number[];
  onTeamCount: (count: number) => void;
  onTeamName: (index: number, name: string) => void;
  onAssign: (index: number, team: number) => void;
  onBalance: () => void;
};
export function NumberSelect({
  id,
  value,
  options,
  label,
  onChange,
}: {
  id?: string;
  value: number;
  options: readonly number[];
  label: (n: number) => string;
  onChange: (n: number) => void;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {label(option)}
        </option>
      ))}
    </select>
  );
}

export function TeamSetup({
  view,
  instructions,
}: {
  view: TeamView;
  instructions?: string;
}) {
  return (
    <section className="team-config">
      <div className="team-config-header">
        <h3>Equipos</h3>
        <button
          className="profile-link"
          type="button"
          id="balance-teams"
          onClick={view.onBalance}
        >
          Repartir automáticamente
        </button>
      </div>
      <label className="team-count-label">
        Cantidad de equipos
        <NumberSelect
          id="team-count"
          value={view.teams.length}
          options={[2, 3, 4]}
          label={(n) => `${n} equipos`}
          onChange={view.onTeamCount}
        />
      </label>
      <div className="team-name-grid">
        {view.teams.map((team, index) => (
          <label className="team-name-field" key={index}>
            <span className="team-dot" style={{ background: team.color }} />
            <input
              type="text"
              aria-label={`Nombre del equipo ${index + 1}`}
              maxLength={24}
              value={team.name}
              data-team-name={index}
              onChange={(event) => view.onTeamName(index, event.target.value)}
            />
          </label>
        ))}
      </div>
      <p className="small">
        {instructions ??
          "Cada equipo tiene un turno por ronda. La persona que adivina va rotando entre sus integrantes."}
      </p>
    </section>
  );
}
