export const ROBINHOOD_CHAIN_ID = 4663;
export const ROBINHOOD_CAIP2 = "eip155:4663" as const;
export const ROBINHOOD_RPC_URL =
  process.env.NEXT_PUBLIC_ROBINHOOD_RPC_URL ?? "https://rpc.mainnet.chain.robinhood.com";
export const ROBINHOOD_EXPLORER_URL = "https://robinhoodchain.blockscout.com";
export const USDG_ADDRESS = "0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168" as const;
export const USDG_DECIMALS = 6;
export const DEFAULT_MAX_PAYMENT_USDG = Number(
  process.env.NEXT_PUBLIC_MAX_PAYMENT_USDG ?? "0.10",
);

export const FIRMBRAIN_BASE_URL =
  process.env.FIRMBRAIN_BASE_URL ?? "https://x402-services-production.up.railway.app";
export const AGENT402_BASE_URL =
  process.env.AGENT402_BASE_URL ?? "https://agent402.tools";
export const R0X_BASE_URL = process.env.R0X_BASE_URL ?? "https://projectr0x.dev/skill";
export const X402_BAZAAR_URL =
  process.env.X402_BAZAAR_URL ??
  "https://api.cdp.coinbase.com/platform/v2/x402/discovery/resources";

export const REQUEST_TIMEOUT_MS = 20_000;
export const INFERENCE_TIMEOUT_MS = 75_000;
export const MAX_PROXY_REQUEST_BYTES = 32_000;
export const MAX_PROXY_RESPONSE_BYTES = 1_500_000;
