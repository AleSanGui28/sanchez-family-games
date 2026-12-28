import { useEffect, useState, useSyncExternalStore } from "react";
import { useLocation, useNavigate } from "react-router";
import { HomePage } from "../features/home/HomePage";
import { games } from "../features/home/games";
import {
  getFamilyStatus,
  openLegacyFamily,
  openLegacyGame,
  resetLegacyScreen,
  setHomeNavigation,
  subscribeToFamilyStatus,
} from "../legacy/app.js";

const familyPath = "/familia";

export function App({ authReady }: { authReady: Promise<void> }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [showHome, setShowHome] = useState(pathname === "/");
  const familyStatus = useSyncExternalStore(
    subscribeToFamilyStatus,
    getFamilyStatus,
  );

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
      const game = games.find((entry) => entry.path === pathname);
      if (!game && pathname !== familyPath) {
        void navigate("/", { replace: true });
        return;
      }
      await authReady;
      if (!current) return;
      const opened = game
        ? await openLegacyGame(game.id, () => current)
        : openLegacyFamily();
      if (!current) return;
      if (opened) setShowHome(false);
      else void navigate("/", { replace: true });
    });
    return () => {
      current = false;
    };
  }, [authReady, navigate, pathname]);

  if (!showHome) return null;
  return (
    <HomePage
      familyStatus={familyStatus}
      onOpenFamily={() => void navigate(familyPath)}
      onOpenGame={(game) => void navigate(game.path)}
    />
  );
}
