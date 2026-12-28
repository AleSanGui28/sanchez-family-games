import {
  isRecord,
  readJson,
  sessionKey,
  type StorageAccess,
} from "./repository";

type Session = {
  access_token: string;
  refresh_token: string;
  expires_at: number;
};
type RequestOptions = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  auth?: boolean;
};
export type CloudConfig = { url: string; key: string; redirectUrl: string };

export function errorMessage(
  error: unknown,
  fallback = "No se pudo conectar a la familia.",
) {
  return error instanceof Error && error.message ? error.message : fallback;
}

function readSession(value: unknown): Session | null {
  if (
    !isRecord(value) ||
    typeof value.access_token !== "string" ||
    !value.access_token ||
    typeof value.refresh_token !== "string" ||
    !value.refresh_token
  )
    return null;
  const current = Math.floor(Date.now() / 1000);
  return {
    access_token: value.access_token,
    refresh_token: value.refresh_token,
    expires_at:
      typeof value.expires_at === "number" && Number.isFinite(value.expires_at)
        ? value.expires_at
        : current + (Number(value.expires_in) || 3600),
  };
}

export function consumeAuthFragment(
  location: Pick<Location, "hash" | "pathname" | "search">,
  history: Pick<History, "replaceState">,
) {
  const hash = new URLSearchParams(location.hash.slice(1));
  const access = hash.get("access_token"),
    refresh = hash.get("refresh_token");
  if (!access || !refresh) return null;
  history.replaceState(null, "", location.pathname + location.search);
  return {
    access_token: access,
    refresh_token: refresh,
    expires_in: Number(hash.get("expires_in")) || 3600,
  };
}

export function createSupabaseClient(
  config: CloudConfig,
  storage: StorageAccess,
  send: typeof fetch = (...args) => fetch(...args),
) {
  let session: Session | null = null;
  let refreshing: Promise<void> | null = null;

  function saveSession(value: unknown) {
    const next = readSession(value);
    if (value !== null && !next)
      throw new Error("La sesión recibida no es válida.");
    if (next) storage.setItem(sessionKey, JSON.stringify(next));
    else storage.removeItem(sessionKey);
    session = next;
  }

  function restoreSession(callback: unknown) {
    session = readSession(readJson(storage, sessionKey));
    if (callback) saveSession(callback);
    return session !== null;
  }

  async function request(
    path: string,
    { method = "GET", body, headers, auth = true }: RequestOptions = {},
    retry = true,
  ): Promise<unknown> {
    if (
      auth &&
      session &&
      session.expires_at < Math.floor(Date.now() / 1000) + 45
    )
      await refresh();
    const response = await send(config.url + path, {
      method,
      headers: {
        apikey: config.key,
        "Content-Type": "application/json",
        ...(auth && session
          ? { Authorization: `Bearer ${session.access_token}` }
          : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const raw = await response.text();
    let data: unknown;
    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      data = raw;
    }
    if (response.status === 401 && auth && retry && session?.refresh_token) {
      await refresh();
      return request(path, { method, body, headers, auth }, false);
    }
    if (!response.ok) {
      const reason = isRecord(data)
        ? [data.msg, data.message, data.error_description, data.error].find(
            (value) => typeof value === "string" && value,
          )
        : undefined;
      throw new Error(
        typeof reason === "string"
          ? reason
          : `Error de conexión (${response.status})`,
      );
    }
    return data;
  }

  function refresh() {
    if (refreshing) return refreshing;
    if (!session) throw new Error("Inicia sesión de nuevo.");
    refreshing = request("/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      body: { refresh_token: session.refresh_token },
      auth: false,
    })
      .then(saveSession)
      .finally(() => {
        refreshing = null;
      });
    return refreshing;
  }

  function authenticate(email: string, password: string, signup: boolean) {
    const path = signup
      ? "/auth/v1/signup?redirect_to=" + encodeURIComponent(config.redirectUrl)
      : "/auth/v1/token?grant_type=password";
    return request(path, {
      method: "POST",
      body: { email, password },
      auth: false,
    });
  }

  return { request, restoreSession, saveSession, authenticate };
}
