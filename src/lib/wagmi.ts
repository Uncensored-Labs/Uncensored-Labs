"use client";

import { createConfig, http } from "wagmi";
import { coinbaseWallet, injected } from "wagmi/connectors";
import { robinhoodChain } from "@/lib/chain";
import { ROBINHOOD_RPC_URL } from "@/lib/constants";

export const wagmiConfig = createConfig({
  chains: [robinhoodChain],
  connectors: [
    injected({ shimDisconnect: true }),
    coinbaseWallet({ appName: "snarkapi", preference: { options: "eoaOnly" } }),
  ],
  transports: {
    [robinhoodChain.id]: http(ROBINHOOD_RPC_URL),
  },
  ssr: true,
});

