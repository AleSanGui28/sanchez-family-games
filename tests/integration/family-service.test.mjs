import { expect, it, vi } from "vitest";
import { createFamilyService } from "../../src/features/family/service.ts";
import { familyKey, localLibraryKeys, queueKey } from "../../src/features/family/repository.ts";
import { createSupabaseClient } from "../../src/features/family/supabase-client.ts";

const config = { url: "http://127.0.0.1:54321", key: "fixture-publishable", redirectUrl: "http://127.0.0.1:5174/" };
const session = { access_token: "fixture-access", refresh_token: "fixture-refresh", expires_in: 3600 };

function memoryStorage(initial = []) {
  const values = new Map(initial);
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value); },
    removeItem: key => { values.delete(key); },
  };
}

it("retains an offline write, retries it under the original family and restores the local library on sign-out", async () => {
  const groups = [
    { id: "alpha", name: "Familia Alfa", owner_id: "fixture-user" },
    { id: "beta", name: "Familia Beta", owner_id: "someone-else" },
  ];
  const writeKey = queueKey("fixture-user", "alpha");
  const local = [{ id: "local-profile", name: "Perfil local" }];
  const storage = memoryStorage([[familyKey, "alpha"], [localLibraryKeys.profiles, JSON.stringify(local)]]);
  let failing = true;
  const writes = [];
  const send = vi.fn(async (address, init) => {
    const url = new URL(address);
    if (url.pathname === "/auth/v1/user") return Response.json({ id: "fixture-user" });
    if (url.pathname === "/rest/v1/families") return Response.json(groups);
    if (url.pathname === "/rest/v1/family_items" && init.method === "POST") {
      const item = JSON.parse(init.body);
      writes.push(item.family_id);
      return failing ? Response.json({ message: "Red desconectada" }, { status: 503 }) : new Response(null, { status: 204 });
    }
    if (url.pathname === "/rest/v1/family_items") return Response.json([]);
    return new Response(null, { status: 204 });
  });
  const apply = vi.fn();
  const service = createFamilyService(config, storage, { apply, read: () => ({ profiles: [], categories: [], words: [] }), settings: () => ({}) }, send);
  await service.initialize(session);
  expect(service.getSnapshot().family.id).toBe("alpha");
  service.persist("profiles", [{ id: "shared-profile", name: "Perfil compartido" }], []);
  await vi.waitFor(() => expect(service.getSnapshot().status).toContain("Datos pendientes"));
  expect(JSON.parse(storage.getItem(writeKey))).toMatchObject([{ kind: "profiles", item_key: "perfil compartido" }]);
  await service.select("beta");
  expect(service.getSnapshot().family.id).toBe("alpha");
  failing = false;
  await service.select("beta");
  expect(service.getSnapshot().family.id).toBe("beta");
  expect(writes).toEqual(["alpha", "alpha", "alpha"]);
  expect(JSON.parse(storage.getItem(writeKey))).toEqual([]);
  await service.signOut();
  expect(service.getSnapshot().family).toBeNull();
  expect(apply).toHaveBeenLastCalledWith({ profiles: local, categories: [], words: [], settings: [], history: [] }, true);
});

it("shares the refresh between concurrent reads and sends the renewed session", async () => {
  const storage = memoryStorage();
  const requests = [];
  let completeRefresh;
  const renewed = new Promise(resolve => { completeRefresh = resolve; });
  const client = createSupabaseClient(config, storage, async (url, init) => {
    requests.push({ url, header: init.headers.Authorization });
    if (url.includes("grant_type=refresh_token")) return renewed;
    return Response.json([]);
  });
  client.restoreSession({ ...session, expires_at: 1 });
  const first = client.request("/rest/v1/families");
  const second = client.request("/rest/v1/family_items");
  completeRefresh(Response.json({ ...session, access_token: "fixture-renewed" }));
  await Promise.all([first, second]);
  expect(requests.filter(request => request.url.includes("grant_type=refresh_token"))).toHaveLength(1);
  expect(requests.slice(1).map(request => request.header)).toEqual(["Bearer fixture-renewed", "Bearer fixture-renewed"]);
});
