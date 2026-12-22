"use client";

import { useId, useState } from "react";
import { ArrowRight, Crosshair, Lightning, SpinnerGap } from "@phosphor-icons/react";
import Link from "next/link";
import { calculateRoute } from "@/lib/api/client";
import type { RouteResult, RoutingMode, Task } from "@/lib/domain/types";
import { formatPrice } from "@/lib/utils";
import { ModelMark } from "@/components/model/model-mark";
import { StatusChip } from "@/components/model/status-chip";

const examples = ["Debug a TypeScript API", "Research a public company", "Reason through a proof"];

export function RouteFinder({ compact = false }: { compact?: boolean }) {
  const promptId = useId();
  const [prompt, setPrompt] = useState("");
  const [task, setTask] = useState<Task | "auto">("auto");
  const [mode, setMode] = useState<RoutingMode>("auto");
  const [budget, setBudget] = useState("");
  const [result, setResult] = useState<RouteResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function findRoute() {
    setLoading(true);
    setError(null);
    try {
      const parsedBudget = budget.trim() === "" ? null : Number(budget);
      if (parsedBudget !== null && (!Number.isFinite(parsedBudget) || parsedBudget <= 0)) throw new Error("Enter a positive USD budget.");
      setResult(await calculateRoute({ prompt, task, budgetUsdg: parsedBudget, mode, requiredContext: null, requiredCapabilities: [] }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Route calculation failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`ul-router glass-panel overflow-hidden ${compact ? "rounded-[10px]" : "rounded-[15px]"}`}>
      <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3.5">
        <div className="flex items-center gap-2 text-sm font-medium"><Crosshair size={17} className="text-[var(--accent)]" />Model finder</div>
        <span className="data flex items-center gap-2 text-[9px] uppercase tracking-[0.14em] text-[var(--faint)]"><span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />Discovery</span>
      </div>

      <div className={`${compact ? "p-4" : "grid grid-cols-[minmax(0,1.45fr)_minmax(360px,0.9fr)_minmax(185px,0.3fr)] gap-4 p-5 max-xl:grid-cols-[minmax(0,1fr)_minmax(330px,0.9fr)] max-md:grid-cols-1"}`}>
        <div>
          <label className="block text-[11px] font-medium text-[var(--muted)]" htmlFor={promptId}>Describe your task</label>
          <textarea id={promptId} value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="What would you like the model to do?" rows={compact ? 2 : 2} className="control mt-2 w-full resize-none px-3 py-3 text-sm leading-6" />
          <div className="route-examples mt-2 flex gap-2 overflow-x-auto pb-1">
            {examples.map(example => <button key={example} type="button" onClick={() => setPrompt(example)} className="whitespace-nowrap rounded-[6px] border border-[var(--line)] bg-[rgb(25_18_13/0.52)] px-2.5 py-1.5 text-[10px] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--text)]">{example}</button>)}
          </div>
        </div>

        <div className={`${compact ? "mt-4" : ""} grid grid-cols-3 gap-2 max-sm:grid-cols-1`}>
          <label className="text-[10px] uppercase tracking-[0.08em] text-[var(--faint)]">Task<select value={task} onChange={event => setTask(event.target.value as Task | "auto")} className="control mt-2 w-full px-2 text-xs normal-case tracking-normal"><option value="auto">Auto detect</option><option value="coding">Coding</option><option value="reasoning">Reasoning</option><option value="research">Research</option><option value="vision">Vision</option><option value="chat">Chat</option></select></label>
          <label className="text-[10px] uppercase tracking-[0.08em] text-[var(--faint)]">Priority<select value={mode} onChange={event => setMode(event.target.value as RoutingMode)} className="control mt-2 w-full px-2 text-xs normal-case tracking-normal"><option value="auto">Auto</option><option value="cheapest">Cheapest</option><option value="fastest">Fastest</option><option value="best">Best quality</option><option value="balanced">Balanced</option></select></label>
          <label className="text-[10px] uppercase tracking-[0.08em] text-[var(--faint)]">Budget<input placeholder="Optional" aria-label="Fixed-call budget (optional)" value={budget} onChange={event => setBudget(event.target.value)} inputMode="decimal" className="control data mt-2 w-full px-2 text-xs normal-case tracking-normal" /></label>
        </div>

        <button type="button" onClick={findRoute} disabled={loading} className={`route-action ${compact ? "mt-4 w-full" : "mt-[22px] self-start max-xl:col-span-2 max-xl:mt-0 max-md:col-span-1"}`}>
          <span className="route-action__icon">{loading ? <SpinnerGap size={17} className="animate-spin" /> : <Lightning size={17} weight="fill" />}</span>
          <span>{loading ? "Calculating" : "Find a model"}</span>
          <ArrowRight size={16} className="route-action__arrow" />
        </button>
      </div>

      {error ? <p className="border-t border-[var(--line)] px-5 py-3 text-xs text-[var(--danger)]">{error}</p> : null}

      {result ? (
        <div className="border-t border-[var(--line)] bg-[rgb(20_14_10/0.76)] p-4">
          {result.selected ? (
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 max-sm:grid-cols-[auto_1fr_auto]">
              <ModelMark model={result.selected} />
              <div className="min-w-0"><p className="truncate font-medium">{result.selected.displayName}</p><p className="mt-0.5 truncate text-xs text-[var(--muted)]">{result.selected.providerName} · {result.reason}</p></div>
              <div className="data text-right text-xs max-sm:hidden"><p className="text-[var(--faint)]">Known price</p><p className="mt-1 text-[var(--text)]">{formatPrice(result.selected.fixedCallPriceUsdg)}</p></div>
              <div className="flex items-center gap-3"><StatusChip status={result.selected.uptimeState} /><Link href={`/model/${result.selected.slug}`} aria-label={`Open ${result.selected.displayName}`} className="grid h-9 w-9 place-items-center rounded-[7px] border border-[var(--line-strong)] text-[var(--accent)]"><ArrowRight size={15} /></Link></div>
            </div>
          ) : <div className="py-2 text-center"><p className="font-medium">No compatible route</p><p className="mt-2 text-sm text-[var(--muted)]">{result.reason}</p></div>}
        </div>
      ) : (
        <div className="flex items-center justify-between gap-4 border-t border-[var(--line)] px-5 py-2.5 text-[10px] text-[var(--faint)] max-sm:items-start">
          <span className="data uppercase tracking-[0.12em]">Route preview</span><span className="text-right">Compare matching models here.</span>
        </div>
      )}
    </div>
  );
}

