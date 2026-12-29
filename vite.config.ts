import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import {
  getLocalCloudConfig,
  localSupabaseMode,
  localSupabasePort,
} from "./src/shared/local-cloud.ts";

export default defineConfig(({ mode, command }) => {
  if (mode === localSupabaseMode) {
    if (command !== "serve")
      throw new Error("Local Supabase mode is for development only.");
    const env = loadEnv(mode, process.cwd(), "VITE_SUPABASE_LOCAL_");
    getLocalCloudConfig(mode, env.VITE_SUPABASE_LOCAL_PUBLISHABLE_KEY);
  }
  return {
    base: mode === "sites" ? "/" : "/sanchez-family-games/",
    plugins: [react()],
    server:
      mode === localSupabaseMode
        ? { port: localSupabasePort, strictPort: true }
        : undefined,
  };
});
