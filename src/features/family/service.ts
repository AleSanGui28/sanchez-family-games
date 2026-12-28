import type { GameId } from "../../shared/game-logos";
import {
  coalesceQueue,
  diffLibrary,
  familyKey,
  isRecord,
  localLibrary,
  localLibraryKeys,
  mergeLibrary,
  queueKey,
  readItem,
  readQueue,
  type FamilyItem,
  type LibraryData,
  type LocalKind,
  type Operation,
  type Payload,
  type StorageAccess,
} from "./repository";
import {
  createSupabaseClient,
  errorMessage,
  type CloudConfig,
} from "./supabase-client";

type Account = { id: string; email?: string };
export type Family = { id: string; name: string; owner_id: string };
type LibraryAdapter = {
  read: () => Pick<LibraryData, LocalKind>;
  apply: (data: LibraryData, reset: boolean) => void;
  settings: (game: GameId) => Payload;
};
type Snapshot = {
  account: Account | null;
  family: Family | null;
  families: Family[];
  history: Payload[];
  busy: boolean;
  status: string;
};
const kinds: LocalKind[] = ["profiles", "categories", "words"];
const localStatus = "Datos locales · conecta una familia para compartirlos";

function parseAccount(value: unknown): Account {
  if (!isRecord(value) || typeof value.id !== "string" || !value.id)
    throw new Error("No se pudo identificar la cuenta.");
  return {
    id: value.id,
    email: typeof value.email === "string" ? value.email : undefined,
  };
}

function parseFamilies(value: unknown): Family[] {
  if (!Array.isArray(value))
    throw new Error("No se pudo leer la lista de familias.");
  return value.flatMap((item): Family[] =>
    isRecord(item) &&
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.owner_id === "string"
      ? [{ id: item.id, name: item.name, owner_id: item.owner_id }]
      : [],
  );
}

export function createFamilyService(
  config: CloudConfig,
  storage: StorageAccess,
  library: LibraryAdapter,
  send?: typeof fetch,
) {
  const client = createSupabaseClient(config, storage, send);
  let account: Account | null = null;
  let family: Family | null = null;
  let families: Family[] = [];
  let history: Payload[] = [];
  let queue: Operation[] = [];
  let flushing: Promise<void> | null = null;
  let busy = false;
  let error = "";
  let snapshot: Snapshot = {
    account,
    family,
    families,
    history,
    busy,
    status: localStatus,
  };
  const listeners = new Set<() => void>();

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function publish() {
    const status =
      error ||
      (queue.length
        ? `Sincronizando ${queue.length} cambio(s)…`
        : family
          ? `Familia: ${family.name} · Datos compartidos`
          : account
            ? "Cuenta conectada · selecciona una familia"
            : localStatus);
    snapshot = { account, family, families, history, busy, status };
    for (const listener of listeners) listener();
  }

  function persistQueue(userId: string, familyId: string, next: Operation[]) {
    storage.setItem(queueKey(userId, familyId), JSON.stringify(next));
    queue = next;
  }

  function filterFamily(id: string) {
    return "family_id=eq." + encodeURIComponent(id);
  }

  async function sendOperation(groupId: string, operation: Operation) {
    if ("deleted" in operation) {
      const filter =
        filterFamily(groupId) +
        "&kind=eq." +
        encodeURIComponent(operation.kind) +
        "&item_key=eq." +
        encodeURIComponent(operation.item_key);
      await client.request("/rest/v1/family_items?" + filter, {
        method: "DELETE",
      });
    } else {
      await client.request(
        "/rest/v1/family_items?on_conflict=family_id,kind,item_key",
        {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: {
            family_id: groupId,
            kind: operation.kind,
            item_key: operation.item_key,
            payload: operation.payload,
            updated_at: new Date().toISOString(),
          },
        },
      );
    }
  }

  function flush() {
    if (flushing) return flushing;
    if (!family || !account || queue.length === 0) return Promise.resolve();
    const groupId = family.id,
      userId = account.id;
    const sameScope = () => family?.id === groupId && account?.id === userId;
    flushing = (async () => {
      try {
        while (sameScope() && queue.length > 0) {
          const operation = queue[0];
          await sendOperation(groupId, operation);
          if (sameScope())
            persistQueue(
              userId,
              groupId,
              queue.filter((item) => item !== operation),
            );
        }
        if (sameScope()) error = "";
      } catch (cause) {
        if (sameScope())
          error = "Datos pendientes de sincronizar. " + errorMessage(cause);
        throw cause;
      } finally {
        flushing = null;
        publish();
      }
    })();
    return flushing;
  }

  function enqueue(operations: Operation[]) {
    if (!family || !account || !operations.length) return;
    persistQueue(account.id, family.id, coalesceQueue(queue, operations));
    publish();
    void flush().catch(() => {});
  }

  function persist(kind: LocalKind, next: Payload[], previous: Payload[]) {
    if (!family) storage.setItem(localLibraryKeys[kind], JSON.stringify(next));
    else enqueue(diffLibrary(kind, previous, next));
  }

  async function loadGroup(group: Family) {
    if (!account) throw new Error("Inicia sesión de nuevo.");
    if (queue.length) await flush();
    const rows: FamilyItem[] = [];
    for (let offset = 0; offset < 10000; offset += 500) {
      const batch = await client.request(
        "/rest/v1/family_items?" +
          filterFamily(group.id) +
          "&select=kind,item_key,payload&order=kind.asc,item_key.asc&limit=500&offset=" +
          offset,
      );
      if (!Array.isArray(batch))
        throw new Error("No se pudieron leer los datos compartidos.");
      for (const row of batch) {
        const item = readItem(row);
        if (item) rows.push(item);
      }
      if (batch.length < 500) break;
    }
    const changed = family?.id !== group.id;
    const pending = changed ? readQueue(storage, account.id, group.id) : queue;
    const data = mergeLibrary(rows, pending);
    storage.setItem(familyKey, group.id);
    library.apply(data, changed);
    family = group;
    queue = pending;
    history = data.history;
    error = "";
    if (queue.length) void flush().catch(() => {});
  }

  async function selectGroup(id: string) {
    const group = families.find((item) => item.id === id);
    if (!group) throw new Error("No tienes acceso a esa familia.");
    await loadGroup(group);
  }

  async function loadFamilies() {
    families = parseFamilies(
      await client.request(
        "/rest/v1/families?select=id,name,owner_id&order=created_at.asc",
      ),
    );
  }

  async function connectAccount() {
    account = parseAccount(await client.request("/auth/v1/user"));
    await loadFamilies();
    const remembered = storage.getItem(familyKey);
    if (remembered && families.some((item) => item.id === remembered))
      await selectGroup(remembered);
  }

  async function perform<T>(action: () => Promise<T>): Promise<T | undefined> {
    if (busy) return undefined;
    busy = true;
    error = "";
    publish();
    try {
      return await action();
    } catch (cause) {
      error = errorMessage(cause);
    } finally {
      busy = false;
      publish();
    }
  }

  async function initialize(callback: unknown) {
    busy = true;
    try {
      if (client.restoreSession(callback)) await connectAccount();
    } catch (cause) {
      error = "No se pudo conectar. " + errorMessage(cause);
    } finally {
      busy = false;
      publish();
    }
  }

  function signIn(email: string, password: string, signup = false) {
    return perform(async () => {
      if (!email.trim() || password.length < 8)
        throw new Error(
          "Escribe un correo y una contraseña de al menos 8 caracteres.",
        );
      const result = await client.authenticate(email.trim(), password, signup);
      if (!isRecord(result) || !result.access_token) {
        error =
          "Revisa tu correo para confirmar la cuenta. Después inicia sesión aquí.";
        return;
      }
      client.saveSession(result);
      await connectAccount();
    });
  }

  function changeMembership(
    action: "create_family" | "join_family",
    data: Payload,
  ) {
    return perform(async () => {
      if (queue.length) await flush();
      const id = await client.request("/rest/v1/rpc/" + action, {
        method: "POST",
        body: data,
      });
      if (typeof id !== "string")
        throw new Error("No se pudo identificar la familia.");
      await loadFamilies();
      await selectGroup(id);
    });
  }

  function signOut() {
    return perform(async () => {
      if (queue.length) await flush();
      try {
        await client.request("/auth/v1/logout", { method: "POST" });
      } catch {
        /* Clear the local session even if the server is offline. */
      }
      client.saveSession(null);
      account = null;
      family = null;
      families = [];
      queue = [];
      history = [];
      library.apply(localLibrary(storage), true);
    });
  }

  function importLocal() {
    return perform(async () => {
      if (!family) throw new Error("Selecciona una familia.");
      const previous = library.read(),
        local = localLibrary(storage);
      const merged: LibraryData = {
        profiles: [...previous.profiles, ...local.profiles],
        categories: [...previous.categories, ...local.categories],
        words: [...previous.words, ...local.words],
        settings: [],
        history,
      };
      try {
        library.apply(merged, false);
        const next = library.read();
        enqueue(
          kinds.flatMap((kind) =>
            diffLibrary(kind, previous[kind], next[kind]),
          ),
        );
        await flush();
      } catch (cause) {
        throw new Error("Importación pendiente: " + errorMessage(cause), {
          cause,
        });
      }
    });
  }

  function invitation(rotate: boolean) {
    return perform(async () => {
      if (!family || family.owner_id !== account?.id)
        throw new Error("Solo quien creó la familia puede ver su invitación.");
      const id = family.id;
      const code = await client.request("/rest/v1/rpc/get_family_invite", {
        method: "POST",
        body: { target_family: id, rotate_code: rotate },
      });
      return typeof code === "string" ? { id, code } : undefined;
    });
  }

  function report(cause: unknown) {
    error = errorMessage(cause);
    publish();
  }

  return {
    subscribe,
    getSnapshot: () => snapshot,
    initialize,
    persist,
    signIn,
    signOut,
    importLocal,
    invitation,
    select: (id: string) => perform(() => selectGroup(id)),
    create: (name: string) =>
      changeMembership("create_family", { family_name: name.trim() }),
    join: (code: string) =>
      changeMembership("join_family", { invite_code: code.trim() }),
    reload: () =>
      perform(async () => {
        if (family) await loadGroup(family);
      }),
    async refreshForGame() {
      if (busy) return false;
      if (!family) return true;
      return (
        (await perform(async () => {
          if (family) await loadGroup(family);
          return true;
        })) ?? false
      );
    },
    saveSettings(game: GameId) {
      if (!family) return;
      try {
        enqueue([
          { kind: "settings", item_key: game, payload: library.settings(game) },
        ]);
      } catch (cause) {
        report(cause);
      }
    },
    recordHistory(
      game: GameId,
      winners: string[],
      players: { name: string; score?: number }[],
      extra: Payload,
    ) {
      if (!family) return;
      const item = {
        id: crypto.randomUUID(),
        game,
        date: new Date().toISOString(),
        winners,
        players,
        ...extra,
      };
      try {
        enqueue([{ kind: "history", item_key: item.id, payload: item }]);
        history = [...history, item];
        publish();
      } catch (cause) {
        report(cause);
      }
    },
  };
}

export type FamilyService = ReturnType<typeof createFamilyService>;
