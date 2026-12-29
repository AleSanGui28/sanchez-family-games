export const localSupabaseMode = "local-supabase";
export const localSupabasePort = 5174;

export function isPublishableKey(value: unknown): value is string {
  return (
    typeof value === "string" && /^sb_publishable_[a-zA-Z0-9_-]+$/u.test(value)
  );
}

export function getLocalCloudConfig(mode: string, key: unknown) {
  if (mode !== localSupabaseMode) return null;
  if (!isPublishableKey(key)) {
    throw new Error(
      "Local Supabase requires VITE_SUPABASE_LOCAL_PUBLISHABLE_KEY.",
    );
  }
  return {
    url: "http://127.0.0.1:54321",
    key,
    redirectUrl: `http://127.0.0.1:${localSupabasePort}/sanchez-family-games/`,
  };
}
