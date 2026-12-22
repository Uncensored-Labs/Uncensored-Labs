"use client";
import { useRef, useState } from "react";
import {
  Lightning,
  SpinnerGap,
  Copy,
  Check,
  ShieldCheck,
} from "@phosphor-icons/react";
import type { InferenceResource } from "@/lib/domain/types";
import { ModelMark } from "@/components/model/model-mark";
export function InferenceWorkbench({
  model,
  initialPrompt = "",
}: {
  model: InferenceResource;
  initialPrompt?: string;
}) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [apiKey, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [review, setReview] = useState(false);
  const [copied, setCopied] = useState(false);
  const flight = useRef(false);
  async function run() {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    setReview(false);
    setError("");
    setOutput("");
    try {
      const r = await fetch("/api/inference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: model.providerModelId, prompt, apiKey }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setOutput(data.text);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Inference failed");
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  return (
    <section id="pay-and-run" className="shell scroll-mt-28 py-8">
      <div className="glass-panel grid overflow-hidden rounded-2xl lg:grid-cols-[240px_minmax(0,1fr)_280px]">
        <aside className="border-r border-[var(--line)] p-5">
          <ModelMark model={model} size="lg" />
          <h2 className="mt-5 text-xl">{model.displayName}</h2>
          <p className="mt-3 text-xs leading-6 text-[var(--muted)]">
            OpenRouter inference · your API account
          </p>
          <p className="eyebrow mt-8">Usage pricing</p>
          <p className="mt-3 text-sm">
            ${model.inputPricePerMillion?.toFixed(3) ?? "—"} / 1M input
          </p>
          <p className="mt-2 text-sm">
            ${model.outputPricePerMillion?.toFixed(3) ?? "—"} / 1M output
          </p>
          <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
            Billed by the provider. Up to 2,048 output tokens per request.
          </p>
        </aside>
        <div className="min-w-0 p-5">
          <label htmlFor="inference-prompt" className="eyebrow">
            Your request
          </label>
          <textarea
            id="inference-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            maxLength={24000}
            rows={8}
            placeholder="Ask, build, reason. Start with a prompt…"
            className="control mt-3 w-full resize-y p-4 text-sm leading-7"
          />
          <label className="mt-4 block text-xs text-[var(--muted)]">
            OpenRouter API key
            <input
              type="password"
              autoComplete="off"
              value={apiKey}
              onChange={(e) => setKey(e.target.value)}
              placeholder="sk-or-…"
              className="control mt-2 w-full px-3"
            />
          </label>
          <p className="mt-2 text-[11px] leading-5 text-[var(--faint)]">
            Used only for this request; never saved. Your prompt is sent to the
            selected inference provider.
          </p>
          <button
            disabled={busy || !prompt.trim() || !apiKey.trim()}
            onClick={() => setReview(true)}
            className="button-primary mt-4"
          >
            {busy ? <SpinnerGap className="animate-spin" /> : <Lightning />}
            {busy ? "Running inference" : "Review & run"}
          </button>
          {review ? (
            <div
              className="modal-glass mt-5 rounded-2xl p-5"
              role="region"
              aria-label="Review inference"
            >
              <h3 className="text-lg">Confirm provider usage</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                This request uses your OpenRouter balance at the model’s current
                token rate. Billing: OpenRouter API account.
              </p>
              <div className="mt-4 flex gap-3">
                <button
                  className="button-secondary"
                  onClick={() => setReview(false)}
                >
                  Cancel
                </button>
                <button className="button-primary" onClick={() => void run()}>
                  Approve & run
                </button>
              </div>
            </div>
          ) : null}
          {error ? (
            <p role="alert" className="mt-5 text-sm text-[var(--danger)]">
              {error}
            </p>
          ) : null}
          <div className="mt-6 border-t border-[var(--line)] pt-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Response</p>
              {output ? (
                <button
                  aria-label="Copy output"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(output);
                      setCopied(true);
                    } catch {
                      setError(
                        "Clipboard unavailable. Select and copy the output.",
                      );
                    }
                  }}
                >
                  {copied ? <Check /> : <Copy />}
                </button>
              ) : null}
            </div>
            <pre
              aria-live="polite"
              className="mt-4 min-h-32 whitespace-pre-wrap break-words font-sans text-sm leading-7"
            >
              {output || "Your model output appears here."}
            </pre>
          </div>
        </div>
        <aside className="border-l border-[var(--line)] p-5">
          <ShieldCheck size={26} className="text-[var(--accent)]" />
          <p className="eyebrow mt-4">Private payment rails</p>
          <h3 className="mt-3 text-xl">
            XMR in. ZEC out.
            <br />
            Your choice.
          </h3>
          <div className="mt-5 flex gap-3">
            <img src="/brands/monero.png" alt="Monero" width={36} height={36} />
            <img src="/brands/zcash.png" alt="Zcash" width={36} height={36} />
          </div>
          <p className="mt-5 text-sm leading-6 text-[var(--muted)]">
            Pay for inference in XMR or ZEC and earn usage rewards on eligible
            routes.
          </p>
          <span className="mt-4 inline-block rounded-full border border-[var(--line-strong)] px-3 py-1 text-xs">
            Settlement & rewards · in development
          </span>

        </aside>
      </div>
    </section>
  );
}
