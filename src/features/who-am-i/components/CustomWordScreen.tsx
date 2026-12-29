import { useEffect, useRef, useState } from "react";
import { cleanWord } from "../../../shared/words/normalization";

type Level = "easy" | "hard";
type Category = { name: string; icon: string };
type Status = { message: string; kind?: "neutral" | "success" | "warning" };
type CategoryResult =
  | { ok: true; name: string; message: string }
  | { ok: false; existing?: string; message: string };

export type CustomWordView = {
  phase: "custom-entry";
  player: string;
  categories: Category[];
  icons: string[];
  findDuplicates: (word: string) => string[];
  createCategory: (name: string, icon: string) => CategoryResult;
  saveWord: (
    word: string,
    category: string,
    level: Level,
  ) => { ok: boolean; message: string };
  onSubmit: (word: string, category: string) => boolean;
  onExit: () => void;
};

export function CustomWordScreen({ view }: { view: CustomWordView }) {
  const [word, setWord] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState<Level>("easy");
  const [categories, setCategories] = useState(view.categories);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [icon, setIcon] = useState(view.icons[0]);
  const [categoryStatus, setCategoryStatus] = useState<Status>({ message: "" });
  const [saveStatus, setSaveStatus] = useState<Status | null>(null);
  const [interacted, setInteracted] = useState(false);
  const [wordError, setWordError] = useState("");
  const categoryInput = useRef<HTMLInputElement>(null);
  const cleaned = cleanWord(word);
  const duplicates = view.findDuplicates(cleaned);
  const canSave =
    Boolean(cleaned) &&
    cleaned.length <= 80 &&
    Boolean(category) &&
    duplicates.length === 0;
  const validationStatus: Status = !interacted
    ? {
        message:
          "Escribe una palabra y selecciona una categoría para guardarla.",
      }
    : !cleaned
      ? {
          message: "Escribe una palabra para comprobar si ya existe.",
          kind: "neutral",
        }
      : duplicates.length > 0
        ? {
            message: `Ya existe en: ${duplicates.join(", ")}. Puedes jugarla sin volver a guardarla.`,
            kind: "warning",
          }
        : !category
          ? {
              message: "Selecciona una categoría para guardarla.",
              kind: "neutral",
            }
          : {
              message: `Palabra nueva. Puedes guardarla en ${category}.`,
              kind: "success",
            };
  const status = saveStatus ?? validationStatus;

  useEffect(() => {
    if (categoryOpen) categoryInput.current?.focus();
  }, [categoryOpen]);

  function resetValidation() {
    setInteracted(true);
    setSaveStatus(null);
  }

  function createCategory() {
    const result = view.createCategory(categoryName, icon);
    setCategoryStatus({
      message: result.message,
      kind: result.ok ? "success" : "warning",
    });
    if (result.ok) {
      setCategories((previous) => [...previous, { name: result.name, icon }]);
      setCategory(result.name);
      setCategoryName("");
      setCategoryOpen(false);
      setInteracted(true);
      setSaveStatus({
        message: `${result.message} Ya puedes guardar la palabra.`,
        kind: "success",
      });
    } else if (result.existing) {
      setCategory(result.existing);
      resetValidation();
    }
  }

  function saveWord() {
    const result = view.saveWord(word, category, level);
    setSaveStatus({
      message: result.message,
      kind: result.ok ? "success" : "warning",
    });
  }

  return (
    <section className="stage">
      <div className="tag">Solo para los demás jugadores</div>
      <div className="bigemoji">✍️</div>
      <h1>Palabra secreta</h1>
      <p>Escribe lo que debe adivinar {view.player} sin que vea la pantalla.</p>
      <form
        id="custom-word-form"
        className="custom-word-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (!view.onSubmit(word, category))
            setWordError("Escribe una palabra o frase válida.");
        }}
      >
        <label htmlFor="custom-word">Palabra o frase</label>
        <input
          id="custom-word"
          maxLength={80}
          placeholder="Escribe aquí…"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          required
          value={word}
          onChange={(event) => {
            setWord(event.target.value);
            resetValidation();
          }}
        />
        <label htmlFor="custom-category">Categoría</label>
        <select
          id="custom-category"
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            resetValidation();
          }}
        >
          <option value="">Sin categoría</option>
          {categories.map(({ name, icon }) => (
            <option key={name} value={name}>
              {icon} {name}
            </option>
          ))}
        </select>
        <button
          type="button"
          id="show-create-category"
          className="create-category-toggle"
          aria-expanded={categoryOpen}
          onClick={() => setCategoryOpen((open) => !open)}
        >
          + Crear categoría
        </button>
        <div
          className="create-category-panel"
          id="create-category-panel"
          hidden={!categoryOpen}
        >
          <label htmlFor="new-category-name">Nombre de la categoría</label>
          <input
            ref={categoryInput}
            type="text"
            id="new-category-name"
            maxLength={36}
            placeholder="Ej. Superhéroes"
            autoComplete="off"
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              createCategory();
            }}
          />
          <label htmlFor="new-category-icon">Icono</label>
          <select
            id="new-category-icon"
            value={icon}
            onChange={(event) => setIcon(event.target.value)}
          >
            {view.icons.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="secondary"
            id="create-category"
            onClick={createCategory}
          >
            Crear y seleccionar
          </button>
          <div
            id="create-category-status"
            role="status"
            className="custom-save-status"
            data-kind={categoryStatus.kind}
          >
            {categoryStatus.message}
          </div>
        </div>
        <div className="custom-save-panel">
          <label htmlFor="custom-level">Dificultad al guardar</label>
          <select
            id="custom-level"
            value={level}
            onChange={(event) => setLevel(event.target.value as Level)}
          >
            <option value="easy">Fácil</option>
            <option value="hard">Difícil</option>
          </select>
          <button
            type="button"
            className="secondary"
            id="save-custom-word"
            disabled={!canSave}
            onClick={saveWord}
          >
            Guardar en la categoría
          </button>
          <div
            id="custom-save-status"
            className="custom-save-status"
            role="status"
            data-kind={status.kind}
          >
            {status.message}
          </div>
          <p className="small">
            Las palabras guardadas aparecerán en futuras partidas aleatorias de
            este navegador.
          </p>
        </div>
        <div className="notice" id="custom-word-error" role="alert">
          {wordError}
        </div>
        <button className="primary" type="submit">
          Ocultar e iniciar turno
        </button>
      </form>
      <button className="exit" id="quit" onClick={view.onExit}>
        Salir de la partida
      </button>
    </section>
  );
}
