import { z } from "zod";
import { FIRMBRAIN_BASE_URL, ROBINHOOD_CAIP2, USDG_ADDRESS } from "@/lib/constants";
import type { InferenceResource } from "@/lib/domain/types";
import { slugify } from "@/lib/utils";
import { fetchJson } from "@/lib/providers/http";
import type { ProviderAdapter } from "@/lib/providers/types";

const tierSchema = z.object({
  endpoint: z.string(),
  price: z.string(),
  models: z.array(z.string().min(1)),
  caps: z.object({
    inputChars: z.number().int().positive(),
    maxOutputTokens: z.number().int().positive(),
  }),
});

const modelCatalogSchema = z.object({
  gateway: z.string(),
  tiers: z.array(tierSchema),
  configured: z.boolean(),
});

const healthSchema = z.object({
  gateway: z.string(),
  configured: z.boolean(),
  defaultPool: z.array(z.string()).optional(),
});

function parsePrice(price: string): number | null {
  const value = Number(price.replace(/[^0-9.]/g, ""));
  return Number.isFinite(value) ? value : null;
}

function endpointToResourceId(endpoint: string): string {
  return endpoint.includes("chat-pro") ? "firmbrain-pro" : "firmbrain-standard";
}

export const firmbrainAdapter: ProviderAdapter = {
  id: "firmbrain",
  name: "Firmbrain AI Gateway",
  async discover() {
    const checkedAt = new Date().toISOString();
    try {
      const [catalogRaw, healthRaw] = await Promise.all([
        fetchJson(`${FIRMBRAIN_BASE_URL}/api/ai/models`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: "{}",
        }),
        fetchJson(`${FIRMBRAIN_BASE_URL}/api/ai/health`),
      ]);

      const catalog = modelCatalogSchema.parse(catalogRaw);
      const health = healthSchema.parse(healthRaw);
      const models: InferenceResource[] = catalog.tiers.flatMap(tier => {
        const endpointPath = tier.endpoint.replace(/^POST\s+/i, "");
        const resourceId = endpointToResourceId(endpointPath);
        const fixedPrice = parsePrice(tier.price);

        return tier.models.map(modelId => ({
          id: `firmbrain:${modelId}`,
          slug: slugify(`firmbrain-${modelId}`),
          displayName: modelId.split("/").at(-1) ?? modelId,
          providerModelId: modelId,
          providerName: "Firmbrain AI Gateway",
          providerId: "firmbrain",
          resourceId,
          endpoint: `${FIRMBRAIN_BASE_URL}${endpointPath}`,
          endpointType: "model",
          category: "chat",
          capabilities: ["chat", "text"],
          contextWindow: null,
          contextWindowSource: null,
          inputPricePerMillion: null,
          outputPricePerMillion: null,
          fixedCallPriceUsdg: fixedPrice,
          pricingType: fixedPrice === null ? "unknown" : "fixed",
          pricingSource: "live provider catalog",
          paymentNetwork: ROBINHOOD_CAIP2,
          paymentAsset: USDG_ADDRESS,
          paymentValidation: "catalog",
          payableNow: false,
          averageLatencyMs: null,
          observedLatencyMs: null,
          latencySource: null,
          uptimeState: health.configured && catalog.configured ? "available" : "degraded",
          scores: {},
          benchmarkUpdatedAt: null,
          x402Version: null,
          directlyCallable: true,
          streamingSupported: null,
          source: "provider-catalog",
          description: `${modelId} is explicitly listed by the live Firmbrain gateway. Capability, context, benchmark, and latency values remain N/A until verified.`,
          maxInputChars: tier.caps.inputChars,
          maxOutputTokens: tier.caps.maxOutputTokens,
          discoveredAt: checkedAt,
        }));
      });

      return {
        models,
        status: models.length > 0 ? "available" : "degraded",
        message: `${models.length} explicit model IDs from the live provider catalog. Payment enforcement is validated only when a 402 challenge is received.`,
      };
    } catch (error) {
      return {
        models: [],
        status: "unavailable",
        message: error instanceof Error ? error.message : "Firmbrain discovery failed",
      };
    }
  },
};
