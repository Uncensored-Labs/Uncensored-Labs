# Uncensored Labs

[uncensoredlabs.work](https://uncensoredlabs.work)

Solana-connected AI inference interface with live OpenRouter model discovery, text inference, and an image/voice studio. Next.js 16, React 19, TypeScript.

## Running

`pnpm install --frozen-lockfile`, then `pnpm dev`. Validate with `pnpm typecheck`, `pnpm test`, and `pnpm build`.

## Current functionality

- Solana wallet connection: Phantom, Solflare, Backpack, Trust Wallet.
- Live OpenRouter catalog; text inference uses a user-provided OpenRouter API key, held only in component memory and forwarded to the fixed provider endpoint.
- Image and voice generation use a user-provided OpenAI API key, with explicit billing approval.
- Official provider and privacy ecosystem directory. Directory entries do not imply partnerships or installed integrations.
- XMR/ZEC payment and usage reward product direction is presented as coming soon. Native chain invoice verification, funded reward accounting, and payout infrastructure are not connected. Solana connection does not bridge XMR/ZEC or execute a payment.
- Legacy EVM payment endpoints return HTTP 410. Retained legacy libraries are not used by the current UI.

No API keys are stored in localStorage, cookies, or the repository. Prompts are forwarded to the chosen inference provider. No ZK proof generation or confidential inference is claimed.

## License

The project code is available under the [MIT License](LICENSE). Third-party software, model weights and brand assets remain subject to their respective licenses and terms. See [third-party notices](THIRD_PARTY_NOTICES.md).
