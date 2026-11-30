import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { site } from "@kiboar/links";

import { keyboards } from "../src/index";
import { buildRegistry, type Registry } from "../src/registry";

const registryPath = fileURLToPath(
  new URL("../../../software/registry/index.json", import.meta.url),
);
const check = process.argv.includes("--check");
const existing = JSON.parse(readFileSync(registryPath, "utf8")) as Registry;
const generated = new Date().toISOString().slice(0, 10);

const registry = buildRegistry(keyboards, existing, {
  generated: check ? existing.generated : generated,
  siteUrl: site,
});

if (check) {
  const current = readFileSync(registryPath, "utf8");
  const expected = `${JSON.stringify(registry, null, 2)}\n`;

  if (current !== expected) {
    console.error(
      "software/registry/index.json is stale. Run `pnpm --filter @kiboar/catalog registry`.",
    );
    process.exit(1);
  }

  console.log(`software/registry/index.json is up to date (${registry.boards.length} boards).`);
} else {
  writeFileSync(registryPath, `${JSON.stringify(registry, null, 2)}\n`);
  console.log(`Wrote ${registry.boards.length} boards to software/registry/index.json.`);
}
