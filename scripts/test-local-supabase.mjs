import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const key = process.env.VITE_SUPABASE_LOCAL_PUBLISHABLE_KEY;
if (!/^sb_publishable_[a-zA-Z0-9_-]+$/u.test(key ?? "")) {
  throw new Error("Set the local publishable key before running the Supabase integration test.");
}
const base = "http://127.0.0.1:54321";

async function request(path, { method = "GET", token, body } = {}) {
  const response = await fetch(base + path, {
    method,
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`Local Supabase returned HTTP ${response.status} for ${method} ${path.split("?")[0]}.`);
  }
  const payload = await response.text();
  return payload ? JSON.parse(payload) : null;
}

async function createAccount() {
  const session = await request("/auth/v1/signup", {
    method: "POST",
    body: { email: `family-test-${randomUUID()}@example.com`, password: randomUUID() },
  });
  assert.ok(session.access_token, "Local email confirmations must be disabled for this integration test.");
  return session.access_token;
}

function rpc(name, token, body) {
  return request("/rest/v1/rpc/" + name, { method: "POST", token, body });
}

const owner = await createAccount();
const visitor = await createAccount();
const first = await rpc("create_family", owner, { family_name: "Familia de prueba A" });
const second = await rpc("create_family", visitor, { family_name: "Familia de prueba B" });
const items = (family) => `/rest/v1/family_items?family_id=eq.${encodeURIComponent(family)}&select=kind,item_key,payload`;

await request("/rest/v1/family_items", {
  method: "POST",
  token: owner,
  body: { family_id: first, kind: "profiles", item_key: "local-fixture", payload: { name: "Persona ficticia" } },
});
assert.equal((await request(items(first), { token: owner })).length, 1);
assert.deepEqual(await request(items(first), { token: visitor }), []);
assert.deepEqual(await request(items(second), { token: owner }), []);
await assert.rejects(() => request("/rest/v1/family_items", {
  method: "POST",
  token: visitor,
  body: { family_id: first, kind: "profiles", item_key: "denied-fixture", payload: { name: "Persona ficticia" } },
}), /HTTP 403/u);

const invitation = await rpc("get_family_invite", owner, { target_family: first });
assert.equal(await rpc("join_family", visitor, { invite_code: invitation }), first);
assert.equal((await request(items(first), { token: visitor })).length, 1);
console.log("Local Supabase Auth, family isolation and invited access passed.");
