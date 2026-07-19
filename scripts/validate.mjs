#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const readJson = async (name) => JSON.parse(await readFile(new URL(`../data/${name}`, import.meta.url), "utf8"));
const [models, pricing, sources, history] = await Promise.all([
  readJson("models.json"),
  readJson("pricing.json"),
  readJson("sources.json"),
  readJson("pricing-history.json"),
]);

const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const today = new Date().toISOString().slice(0, 10);
const unique = (items, label) => assert.equal(new Set(items).size, items.length, `${label} must be unique`);

assert.equal(models.version, 1);
assert.equal(pricing.version, 1);
assert.equal(sources.version, 1);
assert.equal(history.version, 1);
unique(models.models.map((model) => model.id), "model IDs");
unique(pricing.profiles.map((profile) => profile.id), "pricing profile IDs");
unique(sources.sources.map((source) => source.id), "source IDs");
unique(history.records.map((record) => record.id), "history IDs");

const modelIds = new Set(models.models.map((model) => model.id));
const sourceById = new Map(sources.sources.map((source) => [source.id, source]));
const profileByKey = new Map(pricing.profiles.map((profile) => [`${profile.model_id}:${profile.profile_key}`, profile]));

for (const model of models.models) {
  assert.match(model.id, /^[a-z0-9][a-z0-9.-]+$/);
  assert.ok(model.provider && model.name, `${model.id} needs a provider and name`);
}

for (const source of sources.sources) {
  assert.match(source.url, /^https:\/\//, `${source.id} needs an HTTPS official source`);
  assert.match(source.checked_at, isoDate, `${source.id} needs an ISO checked date`);
  assert.ok(source.checked_at <= today, `${source.id} checked date cannot be in the future`);
}

for (const profile of pricing.profiles) {
  assert.ok(modelIds.has(profile.model_id), `${profile.id} references an unknown model`);
  assert.equal(profile.currency, "USD", `${profile.id} must use USD`);
  assert.equal(profile.unit, "per 1M tokens", `${profile.id} must use per 1M tokens`);
  assert.ok(sourceById.has(profile.source_id), `${profile.id} references missing source ${profile.source_id}`);
  for (const [field, value] of Object.entries(profile.rates)) {
    assert.ok(value === null || (typeof value === "number" && Number.isFinite(value) && value >= 0), `${profile.id} ${field} must be non-negative or null`);
  }
}

const historyDates = new Set();
for (const record of history.records) {
  assert.ok(modelIds.has(record.model_id), `${record.id} references an unknown model`);
  assert.match(record.effective_date, isoDate, `${record.id} needs an ISO effective date`);
  assert.match(record.checked_date, isoDate, `${record.id} needs an ISO checked date`);
  assert.ok(record.effective_date <= today && record.checked_date <= today, `${record.id} cannot use future dates`);
  assert.ok(record.checked_date >= record.effective_date, `${record.id} cannot be checked before its effective date`);
  assert.match(record.source_url, /^https:\/\//, `${record.id} needs an HTTPS source`);
  const dateKey = `${record.model_id}:${record.profile_key}:${record.effective_date}`;
  assert.ok(!historyDates.has(dateKey), `duplicate history date ${dateKey}`);
  historyDates.add(dateKey);
}

for (const [key, profile] of profileByKey) {
  const latest = history.records
    .filter((record) => `${record.model_id}:${record.profile_key}` === key)
    .sort((a, b) => a.effective_date.localeCompare(b.effective_date) || a.checked_date.localeCompare(b.checked_date))
    .at(-1);
  assert.ok(latest, `${profile.id} needs a history baseline`);
  assert.deepEqual(latest.rates, profile.rates, `${profile.id} must match its latest history record`);
}

console.log(`Validated ${models.models.length} models, ${pricing.profiles.length} pricing profiles, ${sources.sources.length} sources, and ${history.records.length} history records.`);
