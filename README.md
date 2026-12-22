# Uncensored Labs

[uncensoredlabs.work](https://uncensoredlabs.work)

Search the OpenRouter catalog by provider, model ID and capability in one query. Compare up to three models on price, latency and context, then run the same prompt against your shortlist.

## Run locally

Use Node.js 24 and pnpm 10.17.1. Run `pnpm install --frozen-lockfile` followed by `pnpm dev`. For production, `pnpm build` prepares the native Linux x64 CPU engine and downloads model weights before building Next.js.

## Trace a request

| Feature | Implementation | What happens |
| --- | --- | --- |
| Discovery | [Catalog](src/lib/server/catalog.ts) and [health](src/app/api/health/route.ts) | GET /api/health reports catalog availability and source status. |
| Selection | [Search and comparison](src/lib/model-selection.ts) | Search terms can match different fields. Comparison links preserve the first three distinct slugs. |
| Routing | [POST /api/router](src/app/api/router/route.ts) and [ranking](src/lib/router.ts) | Validate constraints and rank catalog entries without running inference. |
| Chat | [POST /api/chat](src/app/api/chat/route.ts) and [CPU engine](engine/run.mjs) | Open mode runs on the server CPU. Standard chat calls Vercel AI Gateway with server credentials. |
| Playground | [POST /api/inference](src/app/api/inference/route.ts) | Send a prompt and user-supplied key to OpenRouter. |
| Studio | [POST /api/create](src/app/api/create/route.ts) | Generate an image or speech through OpenAI using a user-supplied key. |

## Verify the backend

Run `pnpm typecheck` and `pnpm test` without provider credentials. Start with the [selection tests](src/lib/model-selection.test.ts), [ranking tests](src/lib/router.test.ts), [router HTTP tests](src/app/api/router/route.test.ts) and [inference tests](src/app/api/inference/route.test.ts).

With the local server running, check discovery and routing without sending a paid generation request.

```sh
curl -i http://localhost:3000/api/health
curl -i http://localhost:3000/api/router -H 'Content-Type: application/json' -d '{"task":"coding","mode":"balanced"}'
```

A negative budget returns HTTP 400 before catalog lookup. A routing service failure returns HTTP 503 with a generic message.

## Wallet and billing

Connect Phantom, Solflare, Backpack or Trust Wallet on Solana. Provider accounts handle generation charges. XMR and ZEC settlement and rewards remain on the roadmap. The [legacy payment proxy](src/app/api/proxy/%5Bprovider%5D/route.ts) returns HTTP 410.

## License

The project code is available under the [MIT License](LICENSE). Third-party software, model weights and brand assets remain subject to their respective licenses and terms. See [third-party notices](THIRD_PARTY_NOTICES.md).
