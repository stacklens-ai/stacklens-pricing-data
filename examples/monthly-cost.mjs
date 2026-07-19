import { estimateTextCost, getDefaultPricing } from "../index.mjs";

const modelId = process.argv[2] || "openai-gpt-4o-mini";
const profile = getDefaultPricing(modelId);

if (!profile) throw new Error(`No default pricing profile found for ${modelId}.`);

const perRequest = estimateTextCost(profile, {
  inputTokens: 1_000,
  outputTokens: 500,
});
const monthlyRequests = 10_000;

console.log(JSON.stringify({
  modelId,
  profileId: profile.id,
  monthlyRequests,
  estimatedMonthlyCost: perRequest.totalCost * monthlyRequests,
  currency: perRequest.currency,
}, null, 2));
