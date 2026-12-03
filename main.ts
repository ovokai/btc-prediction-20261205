// Bitcoin Prediction Price Tomorrow — one-line forecast generator.
//
// This program writes a single short Bitcoin price forecast for the close
// of 2026-12-06 (the day after entries close) to entry.txt inside the
// output directory (MAKEFUN_OUTPUT_DIR when the sandbox sets it).
// The forecast is a fixed, hand-written text: no network access, no
// randomness, no dependencies beyond the Node standard library, so every
// run produces byte-identical output.
//
// Market snapshot used (checked 2026-12-04 ~06:45 CST / 2026-12-03 22:45 UTC):
//   - BTC ~$53,900, after a Dec 3 plunge to an intraday low of $50,730.
//   - Dec 2 close was $58,934.83, so the Dec 3 session fell roughly 9%.
//   - Trigger: NSA guidance on 2026-12-02 urging faster migration to
//     post-quantum cryptography, which spooked a market already in
//     "extreme fear" (CoinDesk, Dec 3).
//   - On-chain realized price $52,884 was reclaimed after the dip.
//   - Spot ETF flows turned positive on Dec 2 (IBIT +$221.5M), ending a
//     record $4.18B outflow streak.
//   - Former support: the Nov 21 floor at $55,501 now acts as resistance.
//
// Forecast logic: the panic looks overdone relative to the unchanged
// fundamentals, so an oversold bounce toward the $55,500 former floor is
// the base case; $55,200 sits just under that resistance. Risk is handled
// explicitly: another quantum-security headline could send BTC back to
// retest the $50,000 area.

import { mkdirSync, writeFileSync, readFileSync, chmodSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// Step 1 — Define the forecast: the predicted close and its anchors.
// ---------------------------------------------------------------------------
const TARGET_CLOSE_DATE = "Dec 6";
const PREDICTED_PRICE_USD = 55200;
const ANCHORS = {
  // Intraday low printed during the Dec 3 sell-off.
  dec3Low: 50730,
  // On-chain realized price, reclaimed after the dip.
  realizedPrice: 52884,
  // Former support (Nov 21 floor), now the nearest resistance.
  formerFloor: 55500,
  // Downside level if panic headlines return.
  downsideRetest: 50000,
};

// ---------------------------------------------------------------------------
// Step 2 — Compose the entry text from its three parts.
// ---------------------------------------------------------------------------
// Part A: the definite call — one specific price for the stated close.
// Part B: the reasoning — why the number follows from the anchors above.
// Part C: the risk — what would invalidate the call.
const partA = `Bitcoin closes ${TARGET_CLOSE_DATE} at $${PREDICTED_PRICE_USD.toLocaleString("en-US")}.`;
const partB =
  `The Dec 3 plunge to $${ANCHORS.dec3Low.toLocaleString("en-US")} on NSA quantum-security fears looks overdone: ` +
  `BTC reclaimed its $${ANCHORS.realizedPrice.toLocaleString("en-US")} realized price and ETF flows turned positive Dec 2.`;
const partC =
  `An oversold bounce toward $${ANCHORS.formerFloor.toLocaleString("en-US")} is likely, ` +
  `though a fresh headline could retest $${ANCHORS.downsideRetest.toLocaleString("en-US")}.`;

const entry = `${partA} ${partB} ${partC}`;
console.log(`[step 2] Composed entry (${entry.length} characters).`);

// ---------------------------------------------------------------------------
// Step 3 — Validate the gate: UTF-8 text, 1-280 characters, not blank.
// ---------------------------------------------------------------------------
if (entry.length < 1 || entry.length > 280) {
  throw new Error(`Entry length ${entry.length} is outside the 1-280 gate.`);
}
if (entry.trim().length === 0) {
  throw new Error("Entry must not be only whitespace.");
}
const utf8Bytes = Buffer.from(entry, "utf8");
if (utf8Bytes.toString("utf8") !== entry) {
  throw new Error("Entry is not valid UTF-8 round-trip text.");
}
console.log(`[step 3] Gate check passed: ${entry.length} chars, ${utf8Bytes.length} UTF-8 bytes.`);

// ---------------------------------------------------------------------------
// Step 4 — Prepare the output directory (create it; never delete it).
// ---------------------------------------------------------------------------
// The grading sandbox sets MAKEFUN_OUTPUT_DIR to its writable output
// directory; when it is unset (a local run) fall back to a repo-local
// out/ directory, so the program also works from a read-only repo copy.
// The old OUTPUT_DIR variable is still honoured as a last resort.
const outputDir =
  process.env.MAKEFUN_OUTPUT_DIR?.trim() ||
  process.env.OUTPUT_DIR?.trim() ||
  "out";
mkdirSync(outputDir, { recursive: true });
console.log(`[step 4] Output directory ready: ${outputDir}`);

// ---------------------------------------------------------------------------
// Step 5 — Write entry.txt and make it world-readable.
// ---------------------------------------------------------------------------
const outputPath = join(outputDir, "entry.txt");
writeFileSync(outputPath, entry, "utf8");
chmodSync(outputPath, 0o644);
console.log(`[step 5] Wrote ${outputPath}.`);

// ---------------------------------------------------------------------------
// Step 6 — Verify by reading the file back and hashing it.
// ---------------------------------------------------------------------------
const readBack = readFileSync(outputPath, "utf8");
if (readBack !== entry) {
  throw new Error("Read-back mismatch: entry.txt does not match the composed text.");
}
const digest = createHash("sha256").update(readBack, "utf8").digest("hex");
console.log(`[step 6] Verified entry.txt: ${readBack.length} chars, sha256 ${digest}.`);

// ---------------------------------------------------------------------------
// Step 7 — Run summary: one line a human can scan at a glance.
// ---------------------------------------------------------------------------
const wordCount = entry.split(/\s+/).filter(Boolean).length;
console.log(
  `[summary] ${wordCount} words, ${readBack.length} chars, ` +
  `sha256 ${digest.slice(0, 12)}…, ` +
  `forecast: Bitcoin closes ${TARGET_CLOSE_DATE} at $${PREDICTED_PRICE_USD.toLocaleString("en-US")}.`,
);
console.log(`[done] Forecast: Bitcoin closes ${TARGET_CLOSE_DATE} at $${PREDICTED_PRICE_USD.toLocaleString("en-US")}.`);
