import {
  ROBINHOOD_CAIP2,
  USDG_ADDRESS,
  USDG_DECIMALS,
} from "@/lib/constants";

export interface PaymentChallenge {
  version: number;
  scheme: "exact" | "upto";
  network: string;
  amountAtomic: string;
  amountUsdg: number;
  asset: string;
  payTo: string;
  resource: string | null;
  description: string | null;
  facilitator: string | null;
  raw: Record<string, unknown>;
}

interface ChallengeInput {
  status: number;
  headers: Headers | Record<string, string | null | undefined>;
  body?: unknown;
}

function headerValue(headers: ChallengeInput["headers"], name: string): string | null {
  if (headers instanceof Headers) return headers.get(name);
  const match = Object.entries(headers).find(([key]) => key.toLowerCase() === name.toLowerCase());
  return match?.[1] ?? null;
}

function decodeBase64Json(value: string): unknown {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function getString(record: Record<string, unknown>, ...keys: string[]): string | null {
  for (const key of keys) {
    if (typeof record[key] === "string") return record[key] as string;
  }
  return null;
}

function normalizeNetwork(network: string): string {
  const lower = network.toLowerCase();
  if (lower === "robinhood" || lower === "robinhood-mainnet" || lower === "eip155:4663") {
    return ROBINHOOD_CAIP2;
  }
  return network;
}

export function atomicToUsdg(value: string): number {
  if (!/^\d+$/.test(value)) throw new Error("Payment amount is not an atomic integer");
  return Number(BigInt(value)) / 10 ** USDG_DECIMALS;
}

export function normalizePaymentChallenge(input: ChallengeInput): PaymentChallenge | null {
  if (input.status !== 402) return null;
  const encoded =
    headerValue(input.headers, "payment-required") ??
    headerValue(input.headers, "x-payment-required") ??
    headerValue(input.headers, "x402-payment-required");

  let payload: unknown = input.body;
  if (encoded) {
    try {
      payload = decodeBase64Json(encoded);
    } catch {
      throw new Error("Malformed x402 payment challenge header");
    }
  }

  const root = asRecord(payload);
  if (!root) throw new Error("Missing x402 payment challenge");
  const version = typeof root.x402Version === "number" ? root.x402Version : 1;
  if (version !== 1 && version !== 2) throw new Error(`Unsupported x402 version: ${version}`);
  const accepts = Array.isArray(root.accepts) ? root.accepts : [];
  const option = accepts
    .map(asRecord)
    .filter((value): value is Record<string, unknown> => value !== null)
    .find(value => {
      const scheme = getString(value, "scheme");
      const network = getString(value, "network");
      const asset = getString(value, "asset");
      return (
        (scheme === "exact" || scheme === "upto") &&
        network !== null &&
        normalizeNetwork(network) === ROBINHOOD_CAIP2 &&
        asset?.toLowerCase() === USDG_ADDRESS.toLowerCase()
      );
    });

  if (!option) return null;
  const scheme = getString(option, "scheme");
  if (scheme !== "exact" && scheme !== "upto") throw new Error("Unsupported payment scheme");
  const network = getString(option, "network");
  const amountAtomic = getString(option, "amount", "maxAmountRequired");
  const asset = getString(option, "asset");
  const payTo = getString(option, "payTo", "recipient");
  if (!network || !amountAtomic || !asset || !payTo) {
    throw new Error("Incomplete payment requirement");
  }

  const resourceRecord = asRecord(root.resource);
  const resource =
    typeof root.resource === "string"
      ? root.resource
      : resourceRecord
        ? getString(resourceRecord, "url")
        : getString(option, "resource");

  return {
    version,
    scheme,
    network: normalizeNetwork(network),
    amountAtomic,
    amountUsdg: atomicToUsdg(amountAtomic),
    asset,
    payTo,
    resource,
    description:
      getString(root, "description") ??
      (resourceRecord ? getString(resourceRecord, "description") : null) ??
      getString(option, "description"),
    facilitator: getString(root, "facilitator", "facilitatorUrl"),
    raw: root,
  };
}

export function assertWithinPaymentCap(challenge: PaymentChallenge, capUsdg: number): void {
  if (!Number.isFinite(capUsdg) || capUsdg <= 0) throw new Error("Payment cap must be positive");
  if (challenge.amountUsdg > capUsdg) {
    throw new Error("This request costs more than your current spending limit.");
  }
}
