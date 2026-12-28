import { useRef } from "react";

export type Guide = {
  title: string;
  intro: string;
  sections: {
    title: string;
    text?: string;
    steps?: [string, string][];
    items?: [string, string][];
  }[];
};

export function GameGuide({
  guide,
  variant,
}: {
  guide: Guide;
  variant?: "impostor";
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const close = () => dialog.current?.close();
  const tone = variant === "impostor" ? " help-red" : "";
  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={`help-button${tone}`}
        id="open-game-help"
        onClick={() => {
          if (!dialog.current || dialog.current.open) return;
          dialog.current.showModal();
          if (content.current) content.current.scrollTop = 0;
          closeButton.current?.focus();
        }}
      >
        <span className="help-icon" aria-hidden="true">
          ?
        </span>
        <span>
          <strong>Cómo jugar</strong>
          <small>Reglas y guía paso a paso</small>
        </span>
        <span className="help-chevron" aria-hidden="true">
          ›
        </span>
      </button>
      <dialog
        ref={dialog}
        className={`game-help-dialog${tone}`}
        id="game-help-dialog"
        aria-labelledby="game-help-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onClose={() => trigger.current?.focus()}
      >
        <div className="help-dialog-shell">
          <header className="help-header">
            <div>
              <div className="small">Sánchez Family Games</div>
              <h2 id="game-help-title">{guide.title}</h2>
            </div>
            <button
              ref={closeButton}
              type="button"
              className="help-close"
              id="close-game-help"
              aria-label="Cerrar instrucciones"
              onClick={close}
            >
              ✕
            </button>
          </header>
          <div ref={content} className="help-content">
            <p className="help-intro">{guide.intro}</p>
            {guide.sections.map((section) => (
              <section className="help-section" key={section.title}>
                <h3>{section.title}</h3>
                {section.text && <p>{section.text}</p>}
                {section.steps && (
                  <ol className="help-steps">
                    {section.steps.map(([heading, description]) => (
                      <li key={heading}>
                        <strong>{heading}</strong>
                        <p>{description}</p>
                      </li>
                    ))}
                  </ol>
                )}
                {section.items && (
                  <dl className="help-definitions">
                    {section.items.map(([heading, description]) => (
                      <div key={heading}>
                        <dt>{heading}</dt>
                        <dd>{description}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </section>
            ))}
          </div>
          <footer className="help-footer">
            <button
              type="button"
              className="primary"
              id="help-done"
              onClick={close}
            >
              ¡Entendido!
            </button>
          </footer>
        </div>
      </dialog>
    </>
  );
}
