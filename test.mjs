import assert from "node:assert/strict";
import test from "node:test";
import { estimateTextCost, getDefaultPricing, getModel, getPricingProfiles } from "./index.mjs";

test("finds a model and its default profile", () => {
  assert.equal(getModel("openai-gpt-4o-mini")?.name, "GPT-4o mini");
  assert.ok(getPricingProfiles("openai-gpt-4o-mini").length >= 1);
  assert.equal(getDefaultPricing("missing-model"), null);
});

test("calculates text token cost from tracked rates", () => {
  const profile = getDefaultPricing("openai-gpt-4o-mini");
  const result = estimateTextCost(profile, { inputTokens: 1_000_000, outputTokens: 300_000 });
  assert.equal(result.inputCost, 0.15);
  assert.equal(result.outputCost, 0.18);
  assert.ok(Math.abs(result.totalCost - 0.33) < Number.EPSILON);
});

test("rejects unsupported or invalid estimates", () => {
  assert.throws(() => estimateTextCost(null), /required/);
  assert.throws(() => estimateTextCost(getDefaultPricing("openai-gpt-4o-mini"), { inputTokens: -1 }), /non-negative/);
});
