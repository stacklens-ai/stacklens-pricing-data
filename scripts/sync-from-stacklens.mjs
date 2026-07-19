#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const sourceDir = resolve(process.env.STACKLENS_SOURCE_DIR || "../pseo 2");
const dataDir = resolve("data");
const readJson = async (path) => JSON.parse(await readFile(resolve(sourceDir, path), "utf8"));
const writeJson = async (name, value) => writeFile(resolve(dataDir, name), `${JSON.stringify(value, null, 2)}\n`);

const [rawModels, pricing, sources, history] = await Promise.all([
  readJson("src/data/models.json"),
  readJson("src/data/model-pricing.json"),
  readJson("src/data/content-sources.json"),
  readJson("src/data/pricing-history.json"),
]);

const modelIds = new Set(pricing.profiles.map((profile) => profile.model_id));
const models = rawModels
  .filter((model) => modelIds.has(model.id))
  .map((model) => ({
    id: model.id,
    provider: model.provider,
    name: model.name,
    api_model_id: model.api_model_id ?? null,
    api_aliases: model.api_aliases || [],
    family: model.model_page?.family || null,
    status: model.model_page?.status || null,
    context_window_tokens: model.context_window_tokens ?? null,
    max_output_tokens: model.max_output_tokens ?? null,
    input_modalities: model.input_modalities || [],
    output_modalities: model.output_modalities || [],
    preview: Boolean(model.preview),
    deprecated: Boolean(model.deprecated),
  }))
  .sort((a, b) => a.provider.localeCompare(b.provider) || a.name.localeCompare(b.name));

const sourceIds = new Set(pricing.profiles.map((profile) => profile.source_id));
for (const model of models) sourceIds.add(`model--${model.id}--specifications`);
const publicSources = sources.sources
  .filter((source) => sourceIds.has(source.id))
  .sort((a, b) => a.id.localeCompare(b.id));

await Promise.all([
  writeJson("models.json", {
    version: 1,
    methodology: {
      scope: "Model identities and limits referenced by the current pricing profiles.",
      note: "Unknown values remain null. Model identity and pricing evidence are tracked separately.",
    },
    models,
  }),
  writeJson("pricing.json", pricing),
  writeJson("sources.json", {
    version: 1,
    methodology: sources.methodology,
    sources: publicSources,
  }),
  writeJson("pricing-history.json", history),
]);

console.log(`Synced ${models.length} models, ${pricing.profiles.length} pricing profiles, ${publicSources.length} sources, and ${history.records.length} history records.`);
