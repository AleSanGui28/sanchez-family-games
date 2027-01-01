import { useEffect, useState, useSyncExternalStore } from "react";
import { useLocation, useNavigate } from "react-router";
import { Pokeno } from "../features/pokeno/Pokeno";
import { FamilyPage } from "../features/family/FamilyPage";
import { HomePage } from "../features/home/HomePage";
import { games } from "../features/home/games";
import {
  getPokenoProfiles,
  familyService,
  openLegacyGame,
  resetLegacyScreen,
  setHomeNavigation,
} from "../legacy/app.js";

import { Stopwatch } from "../features/stopwatch/Stopwatch";

import { WordBomb } from "../features/word-bomb/WordBomb";
import { MagicDice } from "../features/dice/MagicDice";
const bombPath = "/bomba-de-palabras";
const dicePath = "/dado-magico";
const stopwatchPath = "/cronometro";
const familyPath = "/familia";

export function App({ authReady }: { authReady: Promise<void> }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [showHome, setShowHome] = useState(pathname === "/");
  const [initialized, setInitialized] = useState(false);
  useEffect(() => {
    void authReady.then(() => setInitialized(true));
  }, [authReady]);
  const isPokeno = pathname === "/pokeno" || pathname.startsWith("/pokeno/");
  const {
    status: familyStatus,
    account,
    family,
  } = useSyncExternalStore(familyService.subscribe, familyService.getSnapshot);

  useEffect(() => setHomeNavigation(() => navigate("/")), [navigate]);

  useEffect(() => {
    let current = true;
    // The game root must finish unmounting outside the router root's commit.
    queueMicrotask(async () => {
      if (!current) return;
      resetLegacyScreen();
      if (pathname === "/") {
        setShowHome(true);
        return;
      }
      if (
        pathname === bombPath ||
        pathname === dicePath ||
        pathname === familyPath ||
        pathname === stopwatchPath ||
        isPokeno
      ) {
        setShowHome(false);
        return;
      }
      const game = games.find((entry) => entry.path === pathname);
      if (!game) {
        void navigate("/", { replace: true });
        return;
      }
      await authReady;
      if (!current) return;
      const opened = await openLegacyGame(game.id, () => current);
      if (!current) return;
      if (opened) setShowHome(false);
      else void navigate("/", { replace: true });
    });
    return () => {
      current = false;
    };
  }, [authReady, navigate, pathname, isPokeno]);

  if (pathname === dicePath)
    return <MagicDice onHome={() => void navigate("/")} />;
  if (pathname === stopwatchPath)
    return <Stopwatch onHome={() => void navigate("/")} />;
  if (isPokeno || pathname === bombPath) {
    if (!initialized) return <main>Preparando el juego…</main>;
    const scope = account
      ? account.id + ":" + (family?.id ?? "local")
      : "local";
    if (pathname === bombPath)
      return (
        <WordBomb key={scope} scope={scope} onHome={() => void navigate("/")} />
      );
    return <Pokeno key={scope} scope={scope} profiles={getPokenoProfiles()} />;
  }

  if (pathname === familyPath) {
    return (
      <FamilyPage service={familyService} onHome={() => void navigate("/")} />
    );
  }
  if (!showHome || pathname !== "/") return null;
  return (
    <HomePage
      familyStatus={familyStatus}
      onOpenFamily={() => void navigate(familyPath)}
      onOpenDice={() => void navigate(dicePath)}
      onOpenStopwatch={() => void navigate(stopwatchPath)}
      onOpenPokeno={() => void navigate("/pokeno")}
      onOpenGame={(game) => void navigate(game.path)}
    />
  );
}
