"use client";

import { x402Client, wrapFetchWithPayment } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import type { ClientEvmSigner } from "@x402/evm";
import type { Account, Chain, Transport, WalletClient } from "viem";
import { ROBINHOOD_CAIP2, USDG_ADDRESS } from "@/lib/constants";
import { assertWithinPaymentCap, type PaymentChallenge } from "./challenge";

type ConnectedWalletClient = WalletClient<Transport, Chain, Account>;

export interface InferencePayload {
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface PaidRunResult {
  response: Response;
  elapsedMs: number;
}

function walletToSigner(wallet: ConnectedWalletClient): ClientEvmSigner {
  return {
    address: wallet.account.address,
    signTypedData: message =>
      wallet.signTypedData({
        ...message,
        account: wallet.account,
      } as Parameters<ConnectedWalletClient["signTypedData"]>[0]),
  };
}

export async function payAndRun(
  resourceId: string,
  payload: InferencePayload,
  wallet: ConnectedWalletClient,
  capUsdg: number,
  quote: PaymentChallenge,
  onSigned: () => void,
): Promise<PaidRunResult> {
  return payAndFetch(`/api/proxy/${encodeURIComponent(resourceId)}`, payload, wallet, capUsdg, quote, onSigned);
}

export async function payAndFetch(
  path: string,
  payload: object,
  wallet: ConnectedWalletClient,
  capUsdg: number,
  quote: PaymentChallenge,
  onSigned: () => void,
  options: { timeoutMs?: number; requestId?: string } = {},
): Promise<PaidRunResult> {
  if (!path.startsWith("/api/") || path.includes("\\") || path.startsWith("//")) throw new Error("Invalid payment route");
  assertWithinPaymentCap(quote, capUsdg);
  const client = new x402Client();
  client.setSpendControls({ maxAmountPerPayment: `$${capUsdg}`, allowedAssets: [{ network: ROBINHOOD_CAIP2, asset: USDG_ADDRESS, maxAmountPerPayment: quote.amountAtomic }] });
  client.registerPolicy((version, requirements) => {
    const approved = requirements.filter(requirement => version === quote.version && requirement.scheme === "exact" && requirement.network === ROBINHOOD_CAIP2 && requirement.asset.toLowerCase() === quote.asset.toLowerCase() && requirement.payTo.toLowerCase() === quote.payTo.toLowerCase() && requirement.amount === quote.amountAtomic);
    if (!approved.length) throw new Error("The provider changed its payment quote. Request and review a new quote.");
    return approved;
  });
  client.onAfterPaymentCreation(async () => { onSigned(); });
  client.register(ROBINHOOD_CAIP2, new ExactEvmScheme(walletToSigner(wallet)));
  const payingFetch = wrapFetchWithPayment((input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(options.timeoutMs ?? 90000) }), client);
  const startedAt = performance.now();
  const response = await payingFetch(new URL(path, window.location.origin), {
    method: "POST",
    headers: { "content-type": "application/json", ...(options.requestId ? { "idempotency-key": options.requestId } : {}) },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  return { response, elapsedMs: performance.now() - startedAt };
}
