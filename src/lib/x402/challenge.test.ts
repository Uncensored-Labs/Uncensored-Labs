import { describe, expect, it } from "vitest";
import { ROBINHOOD_CAIP2, USDG_ADDRESS } from "@/lib/constants";
import { assertWithinPaymentCap, atomicToUsdg, normalizePaymentChallenge } from "@/lib/x402/challenge";

const payTo = "0x1111111111111111111111111111111111111111";

describe("x402 challenge normalization", () => {
  it("normalizes a v1 body and USDG decimals", () => {
    const result = normalizePaymentChallenge({
      status: 402,
      headers: {},
      body: {
        x402Version: 1,
        resource: "https://provider.example/chat",
        accepts: [{ scheme: "exact", network: "robinhood", maxAmountRequired: "5000", asset: USDG_ADDRESS, payTo }],
      },
    });
    expect(result).toMatchObject({ version: 1, network: ROBINHOOD_CAIP2, amountUsdg: 0.005, amountAtomic: "5000" });
  });

  it("normalizes a v2 PAYMENT-REQUIRED header", () => {
    const payload = {
      x402Version: 2,
      resource: { url: "https://provider.example/pro", description: "Pro inference" },
      accepts: [{ scheme: "exact", network: ROBINHOOD_CAIP2, amount: "30000", asset: USDG_ADDRESS, payTo }],
    };
    const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const result = normalizePaymentChallenge({ status: 402, headers: { "PAYMENT-REQUIRED": encoded } });
    expect(result).toMatchObject({ version: 2, amountUsdg: 0.03, description: "Pro inference" });
  });

  it("rejects another asset and enforces the local payment cap", () => {
    expect(normalizePaymentChallenge({ status: 402, headers: {}, body: { x402Version: 2, accepts: [{ scheme: "exact", network: ROBINHOOD_CAIP2, amount: "1", asset: payTo, payTo }] } })).toBeNull();
    expect(atomicToUsdg("1000001")).toBe(1.000001);
    const quote = normalizePaymentChallenge({ status: 402, headers: {}, body: { x402Version: 2, accepts: [{ scheme: "exact", network: ROBINHOOD_CAIP2, amount: "30000", asset: USDG_ADDRESS, payTo }] } });
    expect(() => assertWithinPaymentCap(quote!, 0.01)).toThrow(/spending limit/i);
  });
});
