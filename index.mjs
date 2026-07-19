import models from "./data/models.json" with { type: "json" };
import pricing from "./data/pricing.json" with { type: "json" };

export { models, pricing };

export function getModel(modelId) {
  return models.models.find((model) => model.id === modelId) || null;
}

export function getPricingProfiles(modelId) {
  return pricing.profiles.filter((profile) => profile.model_id === modelId);
}

export function getDefaultPricing(modelId) {
  return getPricingProfiles(modelId).find((profile) => profile.is_default) || null;
}

export function estimateTextCost(profile, { inputTokens = 0, cachedInputTokens = 0, outputTokens = 0 } = {}) {
  if (!profile) throw new TypeError("A pricing profile is required.");
  for (const [name, value] of Object.entries({ inputTokens, cachedInputTokens, outputTokens })) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a non-negative number.`);
  }

  const { rates } = profile;
  if (rates.input_per_million == null || rates.output_per_million == null) {
    throw new Error(`Profile ${profile.id} does not have complete text input and output pricing.`);
  }
  if (cachedInputTokens > 0 && rates.cached_input_per_million == null) {
    throw new Error(`Profile ${profile.id} does not have cached-input pricing.`);
  }

  const inputCost = inputTokens * rates.input_per_million / 1_000_000;
  const cachedInputCost = cachedInputTokens * (rates.cached_input_per_million || 0) / 1_000_000;
  const outputCost = outputTokens * rates.output_per_million / 1_000_000;

  return {
    currency: profile.currency,
    profileId: profile.id,
    inputCost,
    cachedInputCost,
    outputCost,
    totalCost: inputCost + cachedInputCost + outputCost,
  };
}
