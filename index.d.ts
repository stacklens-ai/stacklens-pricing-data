export interface PricingRates {
  input_per_million: number | null;
  cached_input_per_million: number | null;
  output_per_million: number | null;
  [rate: string]: number | null;
}

export interface PricingProfile {
  id: string;
  model_id: string;
  provider: string;
  profile_key: string;
  is_default: boolean;
  currency: "USD";
  unit: "per 1M tokens";
  rates: PricingRates;
  source_id: string;
}

export interface CostEstimate {
  currency: string;
  profileId: string;
  inputCost: number;
  cachedInputCost: number;
  outputCost: number;
  totalCost: number;
}

export const models: { version: number; models: Array<Record<string, unknown>> };
export const pricing: { version: number; profiles: PricingProfile[] };
export function getModel(modelId: string): Record<string, unknown> | null;
export function getPricingProfiles(modelId: string): PricingProfile[];
export function getDefaultPricing(modelId: string): PricingProfile | null;
export function estimateTextCost(profile: PricingProfile, usage?: { inputTokens?: number; cachedInputTokens?: number; outputTokens?: number }): CostEstimate;
