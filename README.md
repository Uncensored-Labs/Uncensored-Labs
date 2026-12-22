# Uncensored Labs

**Pick your model. Run inference. Turn the output into images and speech.**

[Open the app](https://uncensoredlabs.work) · [Explore models](https://uncensoredlabs.work/models) · [Compare](https://uncensoredlabs.work/compare) · [Chat](https://uncensoredlabs.work/chat) · [Studio](https://uncensoredlabs.work/studio)

Uncensored Labs is an open-source AI workspace for people who want control over the models they run. Bring your own API keys and move from model selection to a finished voiceover in one place.

## Find the right model

Search the live OpenRouter catalog by provider, model ID and capability in one query and put **up to three models side by side**. Compare pricing, context windows and availability. Check where each price came from before you run a prompt.

## From prompt to production

- **Chat** — Use server-hosted Open mode or standard gateway chat. Run individual catalog models through OpenRouter in the playground. Draft a script, challenge an argument or refine an image prompt.
- **Image Studio** — Turn a prompt into artwork and download the PNG.
- **Voice Studio** — Paste your script and generate narration with OpenAI’s TTS-1 and the Alloy voice. Export the audio as an MP3.

## Wallets and privacy

Connect Phantom, Solflare, Backpack or Trust Wallet on Solana. Explore the directory of AI providers and privacy projects.

**On the roadmap** — Monero (XMR) and Zcash (ZEC) payments, plus usage rewards.

## Run locally

Built with Next.js 16, React 19 and TypeScript.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Enter your OpenRouter key for the playground or your OpenAI key for Studio. Keys stay in memory during use. The app forwards requests to the selected provider and asks for billing approval before image or voice generation.

Run `pnpm typecheck`, `pnpm test` and `pnpm build` to validate changes.

Use Node.js 24 and pnpm 10.17.1. The production build prepares the Linux x64 CPU engine and downloads model weights.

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

The [legacy payment proxy](src/app/api/proxy/%5Bprovider%5D/route.ts) returns HTTP 410. Provider accounts handle generation charges.

## License

The project code is available under the [MIT License](LICENSE). Third-party software, model weights and brand assets remain subject to their respective licenses and terms. See [third-party notices](THIRD_PARTY_NOTICES.md).
