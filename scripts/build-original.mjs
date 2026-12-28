import { mkdirSync, writeFileSync } from "node:fs";
import { originalAssets, readOriginal } from "./original-source.mjs";

const output = new URL("../dist-original/", import.meta.url);
mkdirSync(new URL("assets/", output), { recursive: true });
for (const path of [".nojekyll", "index.html", ...originalAssets]) {
  writeFileSync(new URL(path, output), readOriginal(path));
}
