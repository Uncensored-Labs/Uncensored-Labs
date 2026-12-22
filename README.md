# Uncensored Labs

**Pick your model. Run inference. Turn the output into images and speech.**

[Open the app](https://uncensoredlabs.work) · [Explore models](https://uncensoredlabs.work/models) · [Compare](https://uncensoredlabs.work/compare) · [Chat](https://uncensoredlabs.work/chat) · [Studio](https://uncensoredlabs.work/studio)

Uncensored Labs is an open-source AI workspace for people who want control over the models they run. Bring your own API keys and move from model selection to a finished voiceover in one place.

## Find the right model

Browse the live OpenRouter catalog and put **up to three models side by side**. Compare pricing, context windows and availability. Check where each price came from before you run a prompt.

## From prompt to production

- **Chat** — Run text inference through OpenRouter. Draft a script, challenge an argument or refine an image prompt.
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

Open [localhost:3000](http://localhost:3000). Enter your OpenRouter key for chat or your OpenAI key for Studio. Keys stay in memory during use. The app forwards requests to the selected provider and asks for billing approval before image or voice generation.

Run `pnpm typecheck`, `pnpm test` and `pnpm build` to validate changes.

## License

The project code is available under the [MIT License](LICENSE). Third-party software, model weights and brand assets remain subject to their respective licenses and terms. See [third-party notices](THIRD_PARTY_NOTICES.md).
