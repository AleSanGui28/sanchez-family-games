import { expect, it } from "vitest";
import { getLocalCloudConfig } from "../../src/shared/local-cloud.ts";

it("uses only loopback addresses and the separate development port", () => {
  expect(getLocalCloudConfig("local-supabase", "sb_publishable_fixture")).toEqual({
    url: "http://127.0.0.1:54321",
    key: "sb_publishable_fixture",
    redirectUrl: "http://127.0.0.1:5174/sanchez-family-games/",
  });
});

it("rejects a missing or administrative key in local mode", () => {
  expect(() => getLocalCloudConfig("local-supabase", undefined)).toThrow("publishable".toUpperCase());
  expect(() => getLocalCloudConfig("local-supabase", "sb_secret_fixture")).toThrow();
});

it("leaves the normal build independent of the local key", () => {
  expect(getLocalCloudConfig("production", "sb_publishable_fixture")).toBeNull();
});
