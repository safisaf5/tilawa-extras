import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { loadReferenceIndex } from "@tilawa/core";

/** The reference shipped with `@tilawa/core`. */
export const reference = loadReferenceIndex(
  JSON.parse(readFileSync(fileURLToPath(import.meta.resolve("@tilawa/core/assets/ref-v6-45.json")), "utf8")),
);
