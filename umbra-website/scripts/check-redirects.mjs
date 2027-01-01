import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const output = process.argv[2];
assert.ok(output, "Pass the Vite output directory (dist or dist-penumbra).");

const redirects = {
  "penumbra.html": 1,
  "question.html": 2,
  "game.html": 2,
  "notebooks.html": 2,
  "channels.html": 3,
  "model.html": 4,
  "prompt.html": 4,
  "setup.html": 4,
  "study.html": 4,
  "pilot.html": 5,
  "first-games.html": 5,
  "leakage.html": 6,
  "latent-lie.html": 6,
  "beyond.html": 7,
  "findings.html": 9,
  "limits.html": 9,
};

const entries = Object.entries(redirects);
for (const [file, slide] of entries) {
  const html = readFileSync(join(output, file), "utf8");
  const target = `./story.html#s=${slide}`;
  const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  assert.match(
    html,
    new RegExp(`location\\.replace\\("${escaped}"\\)`),
    `${file} should redirect to ${target}`,
  );
  assert.match(
    html,
    new RegExp(`<meta\\s+http-equiv=["']refresh["']\\s+content=["']0;\\s*url=${escaped}["']\\s*/?>`, "i"),
    `${file} should keep its meta-refresh fallback to ${target}`,
  );
  assert.doesNotMatch(html, /<link\b[^>]*\brel\s*=\s*["'][^"']*\bcanonical\b/i, `${file} must not reference an unbuilt story asset`);
}

const assets = join(output, "assets");
assert.ok(
  !readdirSync(assets).some((file) => file.endsWith(".html")),
  "Vite must not copy HTML source pages into assets/",
);
console.log(`Checked ${entries.length} redirect pages in ${output}; no HTML assets were copied.`);
