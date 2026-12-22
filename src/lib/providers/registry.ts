import { AGENT402_BASE_URL, FIRMBRAIN_BASE_URL, R0X_BASE_URL } from "@/lib/constants";

export interface ProxyResource {
  id: string;
  providerName: string;
  url: string;
  method: "POST";
  requestFormat: "native" | "openai-chat";
}

const resources: Record<string, ProxyResource> = {
  "firmbrain-standard": {
    id: "firmbrain-standard",
    providerName: "Firmbrain AI Gateway",
    url: `${FIRMBRAIN_BASE_URL}/api/ai/chat`,
    method: "POST",
    requestFormat: "native",
  },
  "firmbrain-pro": {
    id: "firmbrain-pro",
    providerName: "Firmbrain AI Gateway",
    url: `${FIRMBRAIN_BASE_URL}/api/ai/chat-pro`,
    method: "POST",
    requestFormat: "native",
  },
  "r0x-chat": {
    id: "r0x-chat",
    providerName: "r0x",
    url: `${R0X_BASE_URL}/chat`,
    method: "POST",
    requestFormat: "native",
  },
  "agent402-nano": {
    id: "agent402-nano",
    providerName: "Agent402 AI Gateway",
    url: `${AGENT402_BASE_URL}/v1/nano/chat/completions`,
    method: "POST",
    requestFormat: "openai-chat",
  },
  "agent402-standard": {
    id: "agent402-standard",
    providerName: "Agent402 AI Gateway",
    url: `${AGENT402_BASE_URL}/v1/chat/completions`,
    method: "POST",
    requestFormat: "openai-chat",
  },
  "agent402-pro": {
    id: "agent402-pro",
    providerName: "Agent402 AI Gateway",
    url: `${AGENT402_BASE_URL}/v1/pro/chat/completions`,
    method: "POST",
    requestFormat: "openai-chat",
  },
  "agent402-premium": {
    id: "agent402-premium",
    providerName: "Agent402 AI Gateway",
    url: `${AGENT402_BASE_URL}/v1/premium/chat/completions`,
    method: "POST",
    requestFormat: "openai-chat",
  },
};

export function getProxyResource(id: string): ProxyResource | null {
  return resources[id] ?? null;
}
