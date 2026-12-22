import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { payAndRun } from "./client";
import { normalizePaymentChallenge } from "./challenge";
import { ROBINHOOD_CAIP2, USDG_ADDRESS } from "@/lib/constants";

const requirement = { scheme: "exact", network: ROBINHOOD_CAIP2, asset: USDG_ADDRESS, amount: "3000", payTo: "0x1111111111111111111111111111111111111111", maxTimeoutSeconds: 300, extra: { name: "Global Dollar", version: "1" } };
const challenge = { x402Version: 2, resource: { url: "https://provider.example/chat" }, accepts: [requirement] };
const quote = normalizePaymentChallenge({ status: 402, headers: {}, body: challenge })!;
const signTypedData = vi.fn(async () => `0x${"11".repeat(65)}`);
const wallet = { account: { address: "0x2222222222222222222222222222222222222222" }, signTypedData } as unknown as Parameters<typeof payAndRun>[2];
function paymentResponse(accepts = [requirement]) {
  return new Response(JSON.stringify({ ...challenge, accepts }), { status: 402, headers: { "content-type": "application/json", "payment-required": btoa(JSON.stringify({ ...challenge, accepts })) } });
}
beforeEach(() => { vi.stubGlobal("window", { location: { origin: "https://snarkapi.example" } }); });
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
describe("Robinhood paid inference", () => {
  it("allows explicitly capped USDG, signs once and submits the payment header", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(paymentResponse()).mockResolvedValueOnce(new Response('{"choices":[{"message":{"content":"Hello"}}]}'));
    vi.stubGlobal("fetch", fetcher);
    const signed = vi.fn();
    const result = await payAndRun("test", { messages: [{ role: "user", content: "Hi" }] }, wallet, 0.01, quote, signed);
    expect(result.response.ok).toBe(true);
    expect(signTypedData).toHaveBeenCalledTimes(1);
    expect(signed).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledTimes(2);
    const request = fetcher.mock.calls[1][0] as Request;
    expect(request.headers.get("payment-signature")).toBeTruthy();
  });
  it("does not sign a changed recipient", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(paymentResponse([{ ...requirement, payTo: wallet.account.address }])));
    await expect(payAndRun("test", { messages: [] }, wallet, 0.01, quote, vi.fn())).rejects.toThrow(/changed its payment quote/);
    expect(signTypedData).not.toHaveBeenCalled();
  });
  it("does not sign above the reviewed cap", async () => {
    await expect(payAndRun("test", { messages: [] }, wallet, 0.001, quote, vi.fn())).rejects.toThrow(/spending limit/);
    expect(signTypedData).not.toHaveBeenCalled();
  });
});

