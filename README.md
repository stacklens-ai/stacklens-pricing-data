# StackLens Pricing Data

Source-tracked AI model pricing data for calculators, routing experiments, budget checks, and cost dashboards.

AI pricing tables change, pricing tiers differ, and missing values are often mistaken for zero. This repository keeps current normalized pricing, claim-scoped official sources, and append-only observations in machine-readable JSON.

## What is included

- Current model identities and limits in `data/models.json`
- Normalized pricing profiles in `data/pricing.json`
- Official pricing and specification evidence in `data/sources.json`
- Append-only observations in `data/pricing-history.json`
- A zero-dependency JavaScript cost helper
- Validation for IDs, dates, rates, source references, and current/history consistency

Missing prices remain `null`. The dataset never fills an unknown rate with an estimate.

## Quick start

Install directly from GitHub while the package is pre-release:

```bash
npm install github:stacklens-ai/stacklens-pricing-data
```

```js
import { estimateTextCost, getDefaultPricing } from "@stacklens/pricing-data";

const profile = getDefaultPricing("openai-gpt-4o-mini");
const estimate = estimateTextCost(profile, {
  inputTokens: 1_000_000,
  outputTokens: 300_000,
});

console.log(estimate.totalCost);
```

Or consume the JSON directly:

```js
import pricing from "@stacklens/pricing-data/pricing.json" with { type: "json" };

const openAiProfiles = pricing.profiles.filter(
  (profile) => profile.provider === "OpenAI",
);
```

## Data contract

All token prices use USD per 1 million tokens. A profile can represent standard, batch, fast, priority, or context-dependent pricing. Check `profile_key`, `conditions`, and every rate instead of assuming one price per model.

Each current pricing profile references a claim-scoped source record. Pricing evidence is kept separate from context-window and model-specification evidence, even when both claims use the same official URL.

`effective_date` with `date_basis: "first_observed"` means StackLens first recorded the value on that date. It does not claim that the provider changed the price on that date.

## Verify the snapshot

```bash
npm test
npm run example
```

To regenerate the public snapshot from a local StackLens website checkout:

```bash
STACKLENS_SOURCE_DIR="../pseo 2" npm run sync
```

The sync operation intentionally exports reusable facts, not website copy, SEO fields, internal publication state, or credentials.

## Contributing corrections

Open an issue with the model ID, affected rate, official provider URL, and the date checked. A pricing change should append a history record rather than rewrite a previous observation.

For interactive pricing tables, model comparisons, and workload calculators, visit [StackLens AI](https://stacklensai.com/pricing).

## License

MIT. Provider names and trademarks belong to their respective owners. Always verify pricing against the linked official source before making a purchasing or production-routing decision.
