"use client";

import { comparisonSlugs } from "@/lib/model-selection";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowsClockwise, CaretDown, Plus, X } from "@phosphor-icons/react";
import { useModels } from "@/hooks/use-models";
import { ModelMark } from "@/components/model/model-mark";
import { StatusChip } from "@/components/model/status-chip";
import { InferenceWorkbench } from "@/components/playground/inference-workbench";
import { formatContext, formatLatency, formatPrice } from "@/lib/utils";
import type { InferenceResource } from "@/lib/domain/types";

const columns = [
  ["Input / 1M tokens", (model: InferenceResource) => model.inputPricePerMillion !== null ? `$${model.inputPricePerMillion.toFixed(3)}` : formatPrice(model.fixedCallPriceUsdg)],
  ["Price evidence", (model: InferenceResource) => model.paymentValidation === "challenge" ? "Live quote" : model.paymentValidation === "catalog" ? "Catalog" : "Unknown"],
  ["Billing", () => "Provider API account"],
  ["Observed latency", (model: InferenceResource) => formatLatency(model.observedLatencyMs)],
  ["Context", (model: InferenceResource) => formatContext(model.contextWindow)],
  ["Max output", (model: InferenceResource) => model.maxOutputTokens?.toLocaleString() ?? "N/A"],
  ["Streaming", (model: InferenceResource) => model.streamingSupported === null ? "N/A" : model.streamingSupported ? "Yes" : "No"],
] as const;

function ModelSlot({ index, model, models, selected, onChange, onRemove }: { index: number; model: InferenceResource | null; models: InferenceResource[]; selected: string[]; onChange: (slug: string) => void; onRemove: () => void }) {
  return <div className={`relative min-h-24 rounded-[10px] border p-4 ${model ? "border-[rgb(94_169_176/0.62)] bg-[rgb(42_116_124/0.08)]" : "border-dashed border-[var(--line-strong)]"}`}>
    {model ? <div className="flex items-center gap-3 pr-8"><ModelMark model={model} /><div className="min-w-0"><p className="truncate font-medium">{model.displayName}</p><p className="mt-1 truncate text-xs text-[var(--muted)]">{model.providerName}</p></div></div> : <div className="flex items-center gap-3 text-sm text-[var(--muted)]"><span className="grid h-10 w-10 place-items-center rounded-[6px] border border-[var(--line)]"><Plus size={16} /></span>Select model {index + 1}</div>}
    {model ? <button type="button" onClick={onRemove} aria-label={`Remove ${model.displayName}`} className="absolute right-3 top-3 grid h-8 w-8 place-items-center text-[var(--muted)] hover:text-[var(--text)]"><X size={16} /></button> : null}
    <label className="absolute inset-x-3 bottom-2 block"><span className="sr-only">Select comparison model {index + 1}</span><select value={model?.slug ?? ""} onChange={event => onChange(event.target.value)} className="h-8 w-full appearance-none bg-transparent pr-7 text-xs text-transparent outline-none"><option value="">Select a model</option>{models.map(candidate => <option key={candidate.id} value={candidate.slug} disabled={selected.includes(candidate.slug) && candidate.slug !== model?.slug}>{candidate.displayName} / {candidate.providerName}</option>)}</select><CaretDown size={13} className="pointer-events-none absolute bottom-2 right-1 text-[var(--faint)]" /></label>
  </div>;
}

export function CompareClient({ initial }: { initial: string[] }) {
  const query = useModels();
  const [selected, setSelected] = useState(() => comparisonSlugs(initial));
  const [prompt, setPrompt] = useState("");
  const [preparedPrompt, setPreparedPrompt] = useState<string | null>(null);
  const seeded = useRef(false);
  const modelMap = useMemo(() => new Map((query.data?.models ?? []).map(model => [model.slug, model])), [query.data]);
  const models = selected.map(slug => modelMap.get(slug)).filter((model): model is InferenceResource => Boolean(model));

  useEffect(() => {
    const candidates = query.data?.models.filter(model => model.uptimeState === "available") ?? [];
    if (seeded.current || selected.length > 0 || candidates.length < 3) return;
    seeded.current = true;
    setSelected(candidates.slice(0, 3).map(model => model.slug));
  }, [selected.length, query.data]);

  const contextValues = models.map(model => model.contextWindow).filter((value): value is number => value !== null);
  const bestContext = contextValues.length > 0 ? Math.max(...contextValues) : null;
  const hasContextDifference = new Set(contextValues).size > 1;

  function replaceSlot(index: number, slug: string) {
    seeded.current = true;
    setPreparedPrompt(null);
    setSelected(current => {
      const next = [...current];
      if (!slug) next.splice(index, 1);
      else next[index] = slug;
      return comparisonSlugs(next);
    });
  }

  function removeSlot(index: number) {
    seeded.current = true;
    setPreparedPrompt(null);
    setSelected(current => current.filter((_, currentIndex) => currentIndex !== index));
  }

  if (query.isPending) return <div className="shell min-h-[600px] py-8"><div className="skeleton h-[520px] rounded-[8px]" /></div>;
  if (query.isError) return <div className="shell py-20 text-sm text-[var(--danger)]">Catalog unavailable: {query.error.message}</div>;

  return <div className="pb-16">
    <section className="page-hero border-b border-[var(--line)]">
      <div className="shell py-10">
        <p className="eyebrow">Compare resources</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-5"><div><h1 className="text-balance text-5xl font-semibold tracking-[-0.055em] sm:text-6xl">Compare models</h1><p className="mt-4 max-w-xl text-sm leading-6 text-[var(--muted)]">Unknown metrics remain N/A and never become invented scores.</p></div><button type="button" onClick={() => { seeded.current = true; setSelected([]); setPreparedPrompt(null); }} className="button-secondary text-sm"><ArrowsClockwise size={16} />Change models</button></div>
        <div className="mt-8 grid grid-cols-3 gap-3 max-md:grid-cols-1">{Array.from({ length: 3 }, (_, index) => <ModelSlot key={index} index={index} model={models[index] ?? null} models={query.data?.models ?? []} selected={selected} onChange={slug => replaceSlot(index, slug)} onRemove={() => removeSlot(index)} />)}</div>
      </div>
    </section>

    <section className="shell mt-8 max-md:hidden">
      {models.length ? <div className="ul-matrix overflow-x-auto rounded-[10px] border border-[var(--line)]">
        <div className="grid" style={{ gridTemplateColumns: `170px repeat(${models.length}, minmax(190px, 1fr))` }}>
          <div className="border-r border-[var(--line)] bg-[var(--surface)] p-4 text-xs text-[var(--faint)]">Metric</div>
          {models.map(model => <div key={model.id} className="border-r border-[var(--line)] bg-[var(--surface)] p-4 last:border-r-0"><div className="flex items-center gap-3"><ModelMark model={model} size="sm" /><div className="min-w-0 flex-1"><p className="truncate font-medium">{model.displayName}</p><p className="mt-1 truncate text-[10px] text-[var(--muted)]">{model.providerName}</p></div><StatusChip status={model.uptimeState} /></div></div>)}
          {columns.map(([label, value]) => <div key={label} className="contents"><div className="border-r border-t border-[var(--line)] p-4 text-xs text-[var(--muted)]">{label}</div>{models.map(model => { const highlight = label === "Context" && hasContextDifference && model.contextWindow === bestContext; const allUnknown = models.every(candidate => value(candidate) === "N/A"); return <div key={model.id} className={`data border-r border-t border-[var(--line)] p-4 text-sm last:border-r-0 ${allUnknown ? "text-[var(--faint)]" : ""} ${highlight ? "bg-[rgb(255_138_69/0.045)] text-[var(--accent)]" : ""}`}>{value(model)}{highlight ? <span className="mt-1 block font-sans text-[10px]">Best context</span> : null}</div>; })}</div>)}
        </div>
      </div> : <div className="rounded-[10px] border border-dashed border-[var(--line-strong)] py-20 text-center text-sm text-[var(--muted)]">Choose at least one model above.</div>}
    </section>

    <section className="shell mt-6 hidden space-y-3 max-md:block">
      {models.map(model => <article key={model.id} className="surface-panel overflow-hidden"><div className="flex items-center gap-3 border-b border-[var(--line)] p-4"><ModelMark model={model} /><div className="min-w-0 flex-1"><p className="truncate font-medium">{model.displayName}</p><p className="mt-1 text-xs text-[var(--muted)]">{model.providerName}</p></div><StatusChip status={model.uptimeState} /></div><dl>{columns.map(([label, value]) => <div key={label} className="grid grid-cols-[1fr_auto] gap-4 border-b border-[var(--line)] px-4 py-3 last:border-b-0"><dt className="text-xs text-[var(--muted)]">{label}</dt><dd className="data text-sm">{value(model)}</dd></div>)}</dl></article>)}
    </section>

    {models.length ? <section className="shell mt-10"><div className="surface-panel grid grid-cols-[1fr_auto] items-end gap-4 p-5 max-sm:grid-cols-1"><label className="text-xs text-[var(--muted)]">Same prompt for selected models<textarea value={prompt} onChange={event => setPrompt(event.target.value)} rows={3} className="control mt-2 w-full resize-none p-3 text-sm" placeholder="Enter one prompt; each model receives its own quote" /></label><div><button type="button" onClick={() => prompt.trim() && setPreparedPrompt(prompt.trim())} className="button-primary w-full"><ArrowRight size={16} />Prepare {models.length} runs</button><p className="mt-2 max-w-52 text-[10px] leading-4 text-[var(--faint)]">Each run has its own live quote and wallet signature.</p></div></div></section> : null}

    {preparedPrompt ? <section className="mt-12 space-y-10">{models.map(model => <div key={`${model.id}:${preparedPrompt}`}><div className="shell mb-3 flex items-center justify-between"><p className="text-sm font-medium">Run on {model.displayName}</p><Link href={`/model/${model.slug}`} className="text-xs text-[var(--accent)]">Open resource</Link></div><InferenceWorkbench model={model} initialPrompt={preparedPrompt} /></div>)}</section> : null}
  </div>;
}

