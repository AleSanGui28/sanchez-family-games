import { runInNewContext } from "node:vm";
import { readOriginal } from "../../scripts/original-source.mjs";

const html = readOriginal("index.html").toString("utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/u)?.[1];
const bootstrap = /renderHome\(\);cloudInit\(\);\s*$/u;
if (!script || !bootstrap.test(script)) {
  throw new Error("The pinned original no longer matches the legacy test harness.");
}

export function createLegacyRuntime(initialStorage = {}) {
  const storage = new Map(Object.entries(initialStorage));
  const globals = {
    document: { getElementById: () => null, addEventListener() {} },
    window: { addEventListener() {} },
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: (key) => storage.delete(key),
    },
  };
  const api = runInNewContext(
    script.replace(bootstrap, `({
      cleanWord, normalizeWord, validCategoryName, createTiltDetector,
      createCustomCategory, addWordToCategory, cloudItemKey,
      profiles: () => profiles,
      categories: () => customCategories,
      words: () => customWords
    })`),
    globals,
    { filename: "original/index.html" },
  );
  return { api, storage };
}
