# Infernet Studio

Route: `/studio`. API: `POST /api/studio/{image|video|voice|text}`.

## Shipped scope

- Text-to-image (one 1024px image), text-to-video (four-second silent 720p clip), text-to-speech (MP3), and text generation.
- Provider-neutral labels, output previews and downloads, explicit quote approval, Robinhood-only USDG payment signatures, per-call caps, duplicate-submit protection, and an upstream idempotency key.
- Opt-in browser-local IndexedDB library. No account sync, server-side job history, upload/editing, transcription, or background completion. Keep the tab open during a run.
- External generation services process prompts. Local saving includes the prompt and output; do not describe the library as encrypted or account-private.

## Integration

Server-only adapters are in `src/lib/studio/upstream.ts`. The existing AGENT402_BASE_URL setting is reused. No API key or new paid subscription is required for these x402 routes. UI and successful API output omit upstream names/model identifiers; raw protocol payment requirements retain the original resource for correct signing. Wallets and transaction explorers may reveal the actual recipient.

Media requests have a 260-second upstream timeout and a 300-second function duration. Client calls allow 280 seconds. Successful responses use chunked transfer for media. Vercel must permit the configured function duration and streaming. Responses are capped at 32 MiB before normalization. Never automatically retry a signed request with a new key.

## Verification

All four upstream routes and the built local API returned HTTP 402 with exact USDG requirements on eip155:4663. Observed quotes: image 0.020, video 0.200, voice 0.060, text 0.003 USDG. These are observations, not guaranteed future prices.

Unit/integration tests cover input restrictions, identity stripping, wrong-chain rejection, payment/receipt forwarding, media decoding, quote-before-payment, and UI success/failure transitions. Mocked output is used only in tests. A funded-wallet end-to-end generation and settlement has not been performed. Verify that before advertising successful real-money delivery.

Source: https://agent402.tools/openapi.json (schemas and unpaid quote headers checked during implementation).
