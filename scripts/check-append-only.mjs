#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";

const baseRef = process.argv[2];
assert.ok(baseRef, "Usage: node scripts/check-append-only.mjs <base-ref>");

const current = JSON.parse(await readFile("data/pricing-history.json", "utf8"));
const previous = JSON.parse(execFileSync("git", ["show", `${baseRef}:data/pricing-history.json`], { encoding: "utf8" }));

assert.ok(current.records.length >= previous.records.length, "pricing history records cannot be deleted");
for (let index = 0; index < previous.records.length; index += 1) {
  assert.deepEqual(
    current.records[index],
    previous.records[index],
    `pricing history record ${previous.records[index]?.id || index} cannot be modified or reordered`,
  );
}

console.log(`Append-only history check passed for ${previous.records.length} existing record(s).`);
