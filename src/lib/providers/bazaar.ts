import { z } from "zod";
import {
  ROBINHOOD_CAIP2,
  USDG_ADDRESS,
  USDG_DECIMALS,
  X402_BAZAAR_URL,
} from "@/lib/constants";
import type { InferenceResource } from "@/lib/domain/types";
import { fetchJson } from "@/lib/providers/http";
import type { ProviderAdapter } from "@/lib/providers/types";
import { slugify } from "@/lib/utils";

const acceptSchema = z
  .object({
    scheme: z.string(),
    network: z.string(),
    amount: z.string().optional(),
    maxAmountRequired: z.string().optional(),
    asset: z.string(),
    payTo: z.string(),
    maxTimeoutSeconds: z.number().optional(),
  })
  .passthrough();

const itemSchema = z
  .object({
    resource: z.union([z.string().url(), z.object({ url: z.string().url() })]),
    description: z.string().optional(),
    serviceName: z.string().optional(),
    tags: z.array(z.string()).optional(),
    x402Version: z.number().optional(),
    accepts: z.array(acceptSchema),
  })
  .passthrough();

const responseSchema = z.object({
  items: z.array(itemSchema),
});

const AI_PATTERN = /\b(ai|llm|chat|inference|reasoning|coding|multimodal|model)\b/i;

function atomicToUsdg(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) return null;
  return Number(BigInt(value)) / 10 ** USDG_DECIMALS;
}

export const bazaarAdapter: ProviderAdapter = {
  id: "bazaar",
  name: "x402 Bazaar",
  async discover() {
    try {
      const query = new URLSearchParams({ limit: "100", network: ROBINHOOD_CAIP2 });
      const raw = await fetchJson(`${X402_BAZAAR_URL}?${query}`);
      const data = responseSchema.parse(raw);
      const checkedAt = new Date().toISOString();
      const models: InferenceResource[] = [];

      for (const item of data.items) {
        const resource = typeof item.resource === "string" ? item.resource : item.resource.url;
        const searchable = [item.serviceName, item.description, ...(item.tags ?? [])]
          .filter(Boolean)
          .join(" ");
        if (!AI_PATTERN.test(searchable)) continue;

        const accepted = item.accepts.find(
          option =>
            option.scheme === "exact" &&
            option.network === ROBINHOOD_CAIP2 &&
            option.asset.toLowerCase() === USDG_ADDRESS.toLowerCase(),
        );
        if (!accepted) continue;

        const url = new URL(resource);
        const name = item.serviceName || url.pathname.split("/").filter(Boolean).at(-1) || url.hostname;
        const providerName = url.hostname;
        const amount = atomicToUsdg(accepted.amount ?? accepted.maxAmountRequired);

        models.push({
          id: `bazaar:${resource}`,
          slug: slugify(`bazaar-${url.hostname}-${url.pathname}`),
          displayName: name,
          providerModelId: null,
          providerName,
          providerId: `bazaar-${slugify(url.hostname)}`,
          resourceId: `bazaar-${slugify(resource)}`,
          endpoint: resource,
          endpointType: "model",
          category: "chat",
          capabilities: item.tags ?? ["chat"],
          contextWindow: null,
          contextWindowSource: null,
          inputPricePerMillion: null,
          outputPricePerMillion: null,
          fixedCallPriceUsdg: amount,
          pricingType: amount === null ? "unknown" : "fixed",
          pricingSource: "x402 Bazaar payment requirement",
          paymentNetwork: accepted.network,
          paymentAsset: accepted.asset,
          paymentValidation: "catalog",
          payableNow: false,
          averageLatencyMs: null,
          observedLatencyMs: null,
          latencySource: null,
          uptimeState: "unknown",
          scores: {},
          benchmarkUpdatedAt: null,
          x402Version: item.x402Version ?? null,
          directlyCallable: false,
          streamingSupported: null,
          source: "provider-catalog",
          description: item.description ?? "Discovered x402 AI resource.",
          maxInputChars: null,
          maxOutputTokens: null,
          discoveredAt: checkedAt,
        });
      }

      return {
        models,
        status: models.length > 0 ? "available" : "unknown",
        message:
          models.length > 0
            ? `${models.length} Robinhood USDG AI resources discovered.`
            : "No Robinhood USDG AI resources are currently indexed by Bazaar.",
      };
    } catch (error) {
      return {
        models: [],
        status: "unavailable",
        message: error instanceof Error ? error.message : "Bazaar discovery failed",
      };
    }
  },
};
