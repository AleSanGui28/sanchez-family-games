import { useEffect, useState } from "react";

export function FullscreenButton() {
  const [active, setActive] = useState(() =>
    Boolean(document.fullscreenElement),
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    function syncFullscreen() {
      setActive(Boolean(document.fullscreenElement));
      setFailed(false);
    }
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () =>
      document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setFailed(true);
    }
  }

  const label = failed
    ? "Usa F11 para pantalla completa"
    : active
      ? "Salir de pantalla completa"
      : "Pantalla completa";

  return (
    <button
      type="button"
      className="fullscreen-button"
      id="fullscreen-toggle"
      hidden={
        !document.fullscreenEnabled ||
        !document.documentElement.requestFullscreen
      }
      onClick={toggleFullscreen}
    >
      {label}
    </button>
  );
}
