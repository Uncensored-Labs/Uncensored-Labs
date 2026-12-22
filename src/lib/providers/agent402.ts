import { z } from "zod";
import {
  AGENT402_BASE_URL,
  REQUEST_TIMEOUT_MS,
  ROBINHOOD_CAIP2,
  USDG_ADDRESS,
} from "@/lib/constants";
import type { InferenceResource } from "@/lib/domain/types";
import { fetchJson } from "@/lib/providers/http";
import { verifiedModelMetadata } from "@/lib/providers/model-metadata";
import type { ProviderAdapter } from "@/lib/providers/types";
import { slugify } from "@/lib/utils";
import { normalizePaymentChallenge, type PaymentChallenge } from "@/lib/x402/challenge";

const CHAT_TIERS = [
  "v1-chat-nano",
  "v1-chat",
  "v1-chat-pro",
  "v1-chat-premium",
] as const;

const tierSchema = z.object({
  tier: z.enum(CHAT_TIERS),
  endpoint: z.string().startsWith("/"),
  priceUsd: z.number().positive(),
  maxTokens: z.number().int().positive(),
  maxInputChars: z.number().int().positive(),
});

const catalogModelSchema = z.object({
  id: z.string().min(3),
  owned_by: z.string().min(1),
  x402: tierSchema,
});

const catalogSchema = z.object({
  data: z.array(z.unknown()),
  terms_of_service: z.string().url().optional(),
});

type CatalogModel = z.infer<typeof catalogModelSchema>;

interface TierProbe {
  challenge: PaymentChallenge | null;
}

function resourceIdForTier(tier: CatalogModel["x402"]["tier"]): string {
  return `agent402-${tier.replace("v1-chat-", "").replace("v1-chat", "standard")}`;
}

async function probeTier(model: CatalogModel): Promise<TierProbe> {
  try {
    const response = await fetch(`${AGENT402_BASE_URL}${model.x402.endpoint}`, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "user-agent": "snarkapi/0.1",
      },
      body: JSON.stringify({
        messages: [{ role: "user", content: "Return OK" }],
        model: model.id,
        max_tokens: 1,
        temperature: 0,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (response.status !== 402) return { challenge: null };
    const body = await response.clone().json().catch(() => null);
    return {
      challenge: normalizePaymentChallenge({
        status: response.status,
        headers: response.headers,
        body,
      }),
    };
  } catch {
    return { challenge: null };
  }
}

function exactChatModels(rawModels: unknown[]): CatalogModel[] {
  const byId = new Map<string, CatalogModel>();
  rawModels.forEach(raw => {
    const parsed = catalogModelSchema.safeParse(raw);
    if (!parsed.success || parsed.data.id.includes("*")) return;
    const current = byId.get(parsed.data.id);
    if (!current || parsed.data.x402.priceUsd < current.x402.priceUsd) {
      byId.set(parsed.data.id, parsed.data);
    }
  });
  return [...byId.values()];
}

export const agent402Adapter: ProviderAdapter = {
  id: "agent402",
  name: "Agent402 AI Gateway",
  async discover() {
    const checkedAt = new Date().toISOString();
    try {
      const catalogRaw = await fetchJson(`${AGENT402_BASE_URL}/v1/models`);
      const catalog = catalogSchema.parse(catalogRaw);
      const entries = exactChatModels(catalog.data);
      const tierRepresentatives = new Map<string, CatalogModel>();
      entries.forEach(entry => {
        if (!tierRepresentatives.has(entry.x402.endpoint)) {
          tierRepresentatives.set(entry.x402.endpoint, entry);
        }
      });
      const probePairs = await Promise.all(
        [...tierRepresentatives.entries()].map(async ([endpoint, entry]) => [endpoint, await probeTier(entry)] as const),
      );
      const probes = new Map(probePairs);

      const models: InferenceResource[] = entries.map(entry => {
        const probe = probes.get(entry.x402.endpoint);
        const challenge = probe?.challenge ?? null;
        const verifiedMetadata = verifiedModelMetadata(entry.id);
        return {
          id: `agent402:${entry.id}`,
          slug: slugify(`agent402-${entry.id}`),
          displayName: entry.id.split("/").at(-1) ?? entry.id,
          providerModelId: entry.id,
          providerName: "Agent402 AI Gateway",
          providerId: "agent402",
          resourceId: resourceIdForTier(entry.x402.tier),
          endpoint: `${AGENT402_BASE_URL}${entry.x402.endpoint}`,
          endpointType: "model",
          category: "chat",
          capabilities: verifiedMetadata?.capabilities ?? ["chat", "text"],
          contextWindow: verifiedMetadata?.contextWindow ?? null,
          contextWindowSource: verifiedMetadata?.contextWindowSource ?? null,
          inputPricePerMillion: null,
          outputPricePerMillion: null,
          fixedCallPriceUsdg: challenge?.amountUsdg ?? entry.x402.priceUsd,
          pricingType: "fixed",
          pricingSource: challenge ? "live x402 challenge" : "live provider catalog",
          paymentNetwork: ROBINHOOD_CAIP2,
          paymentAsset: USDG_ADDRESS,
          paymentValidation: challenge ? "challenge" : "catalog",
          payableNow: Boolean(challenge),
          averageLatencyMs: null,
          observedLatencyMs: null,
          latencySource: null,
          uptimeState: challenge ? "available" : "degraded",
          scores: {},
          benchmarkUpdatedAt: null,
          x402Version: challenge?.version ?? 2,
          directlyCallable: true,
          streamingSupported: true,
          source: challenge ? "direct-x402" : "provider-catalog",
          description: `${entry.id} is explicitly listed by the live Agent402 catalog and served through its OpenAI-compatible ${entry.x402.tier} route.${verifiedMetadata ? " Model context and capabilities are enriched from official vendor documentation." : " Unverified model specifications remain N/A."}`,
          maxInputChars: entry.x402.maxInputChars,
          maxOutputTokens: entry.x402.maxTokens,
          discoveredAt: checkedAt,
        };
      });

      const challengedTiers = [...probes.values()].filter(probe => probe.challenge !== null).length;
      return {
        models,
        status: challengedTiers === probes.size && models.length > 0 ? "available" : "degraded",
        message: `${models.length} exact chat model IDs; ${challengedTiers}/${probes.size} tier routes currently offer Robinhood Chain USDG x402.`,
      };
    } catch (error) {
      return {
        models: [],
        status: "unavailable",
        message: error instanceof Error ? error.message : "Agent402 discovery failed",
      };
    }
  },
};

