import { normalizeWord } from "../../shared/words/normalization";

export type StorageAccess = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type Payload = Record<string, unknown>;
export const localLibraryKeys = {
  profiles: "quien-soy-player-profiles-v1",
  categories: "quien-soy-custom-categories-v1",
  words: "quien-soy-custom-words-v1",
} as const;

export type LocalKind = keyof typeof localLibraryKeys;
export type ItemKind = LocalKind | "settings" | "history";
export type LibraryData = Record<ItemKind, Payload[]>;
export type FamilyItem = { kind: ItemKind; item_key: string; payload: Payload };
export type Operation =
  FamilyItem | { kind: ItemKind; item_key: string; deleted: true };
export const sessionKey = "sangui-cloud-session-v1";
export const familyKey = "sangui-cloud-family-v1";

export function isRecord(value: unknown): value is Payload {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readJson(storage: StorageAccess, key: string): unknown {
  try {
    return JSON.parse(storage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

export function readLocalList(
  storage: StorageAccess,
  kind: LocalKind,
): Payload[] {
  const value = readJson(storage, localLibraryKeys[kind]);
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

export function localLibrary(storage: StorageAccess): LibraryData {
  return {
    profiles: readLocalList(storage, "profiles"),
    categories: readLocalList(storage, "categories"),
    words: readLocalList(storage, "words"),
    settings: [],
    history: [],
  };
}

export function queueKey(userId: string, familyId: string) {
  return `sangui-cloud-outbox-v1:${userId}:${familyId}`;
}

function isKind(kind: unknown): kind is ItemKind {
  return (
    typeof kind === "string" &&
    (Object.hasOwn(localLibraryKeys, kind) ||
      kind === "settings" ||
      kind === "history")
  );
}

export function readItem(value: unknown): FamilyItem | undefined {
  if (
    !isRecord(value) ||
    !isKind(value.kind) ||
    typeof value.item_key !== "string" ||
    !isRecord(value.payload)
  )
    return;
  return { kind: value.kind, item_key: value.item_key, payload: value.payload };
}

export function readQueue(
  storage: StorageAccess,
  userId: string,
  familyId: string,
): Operation[] {
  const value = readJson(storage, queueKey(userId, familyId));
  if (!Array.isArray(value)) return [];
  return value.flatMap((row): Operation[] => {
    if (
      isRecord(row) &&
      isKind(row.kind) &&
      typeof row.item_key === "string" &&
      row.deleted === true
    ) {
      return [{ kind: row.kind, item_key: row.item_key, deleted: true }];
    }
    const item = readItem(row);
    return item ? [item] : [];
  });
}

function keyOf(entry: Operation) {
  return `${entry.kind}:${entry.item_key}`;
}

export function coalesceQueue(
  previous: Operation[],
  pending: Operation[],
): Operation[] {
  const queue = new Map<string, Operation>();
  for (const entry of [...previous, ...pending]) {
    const key = keyOf(entry);
    queue.delete(key);
    queue.set(key, entry);
  }
  return [...queue.values()];
}

export function mergeLibrary(
  rows: FamilyItem[],
  queue: Operation[],
): LibraryData {
  const index = new Map<string, FamilyItem>(
    rows.map((row) => [keyOf(row), row]),
  );
  for (const operation of queue) {
    if ("deleted" in operation) index.delete(keyOf(operation));
    else index.set(keyOf(operation), operation);
  }
  const data: LibraryData = {
    profiles: [],
    categories: [],
    words: [],
    settings: [],
    history: [],
  };
  for (const row of index.values()) data[row.kind].push(row.payload);
  return data;
}

export function diffLibrary(
  kind: LocalKind,
  previous: Payload[],
  next: Payload[],
): Operation[] {
  const getKey = (item: Payload) =>
    kind === "profiles"
      ? String(item.name).trim().toLocaleLowerCase("es")
      : normalizeWord(kind === "words" ? item.word : item.name);
  const before = new Map(previous.map((item) => [getKey(item), item]));
  const after = new Map(next.map((item) => [getKey(item), item]));
  const operations: Operation[] = [];
  for (const [item_key, payload] of after) {
    if (JSON.stringify(before.get(item_key)) !== JSON.stringify(payload))
      operations.push({ kind, item_key, payload });
  }
  for (const item_key of before.keys()) {
    if (!after.has(item_key))
      operations.push({ kind, item_key, deleted: true });
  }
  return operations;
}
