import { R0X_BASE_URL, ROBINHOOD_CAIP2, USDG_ADDRESS } from "@/lib/constants";
import type { InferenceResource } from "@/lib/domain/types";
import { fetchJson } from "@/lib/providers/http";
import type { ProviderAdapter } from "@/lib/providers/types";

function documentedAgent(status: InferenceResource["uptimeState"]): InferenceResource {
  return {
    id: "r0x:chat-agent",
    slug: "r0x-chat-agent",
    displayName: "r0x chat agent",
    providerModelId: null,
    providerName: "r0x",
    providerId: "r0x",
    resourceId: "r0x-chat",
    endpoint: `${R0X_BASE_URL}/chat`,
    endpointType: "agent",
    category: "agent",
    capabilities: ["chat", "agent"],
    contextWindow: null,
    contextWindowSource: null,
    inputPricePerMillion: null,
    outputPricePerMillion: null,
    fixedCallPriceUsdg: 0.01,
    pricingType: "fixed",
    pricingSource: "provider documentation",
    paymentNetwork: ROBINHOOD_CAIP2,
    paymentAsset: USDG_ADDRESS,
    paymentValidation: "docs",
    payableNow: false,
    averageLatencyMs: null,
    observedLatencyMs: null,
    latencySource: null,
    uptimeState: status,
    scores: {},
    benchmarkUpdatedAt: null,
    x402Version: 2,
    directlyCallable: true,
    streamingSupported: null,
    source: "provider-docs",
    description:
      "An AI agent endpoint documented by r0x. It is not presented as a base model, and its hidden model identity is not guessed.",
    maxInputChars: null,
    maxOutputTokens: null,
    discoveredAt: new Date().toISOString(),
  };
}

export const r0xAdapter: ProviderAdapter = {
  id: "r0x",
  name: "r0x",
  async discover() {
    try {
      await fetchJson(`${R0X_BASE_URL}/catalog`);
      return {
        models: [documentedAgent("available")],
        status: "available",
        message: "r0x catalog is reachable. Payment is verified only after a current challenge.",
      };
    } catch (error) {
      return {
        models: [documentedAgent("unavailable")],
        status: "unavailable",
        message: `Documented endpoint is currently unreachable: ${
          error instanceof Error ? error.message : "connection failed"
        }`,
      };
    }
  },
};
