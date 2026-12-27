import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const originalCommit = "d5c4e099ed20687c38206c24571ea706da2313af";
const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));

export function readOriginal(path) {
  return execFileSync("git", ["show", `${originalCommit}:${path}`], {
    cwd: repositoryRoot,
    maxBuffer: 16 * 1024 * 1024,
  });
}
