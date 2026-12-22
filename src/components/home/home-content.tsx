"use client";
import { Ecosystem, PrivacyStrip } from "./ecosystem";

import { ArrowRight, Code, Eye, Flask, HardDrives, Lightning, LinkSimple, Tag, TreeStructure } from "@phosphor-icons/react";
import Link from "next/link";
import { RouteFinder } from "@/components/router/route-finder";
import { ModelRow } from "@/components/model/model-row";
import { ModelTableHeader } from "@/components/model/model-table-header";
import { Reveal } from "@/components/motion/reveal";
import { Footer } from "@/components/layout/footer";
import { useModels } from "@/hooks/use-models";
import { Markets } from "@/components/markets";
import { Chat } from "@/components/chat";

const categories = [
  ["Coding", Code],
  ["Reasoning", TreeStructure],
  ["Research", Flask],
  ["Vision", Eye],
  ["Fast chat", Lightning],
] as const;

function LoadingRows() {
  return <div className="space-y-px">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="skeleton h-[72px] border-b border-[var(--line)]" />)}</div>;
}

export function HomeContent() {
  const catalog = useModels();
  const available = catalog.data?.models.filter(model => model.uptimeState === "available") ?? [];
  const proof = [
    { label: catalog.data ? `${catalog.data.models.length} models` : "Model catalog", detail: "Online catalog", icon: HardDrives },
    { label: "Follow-ups", detail: "Chat context", icon: Tag },
    { label: "Local history", detail: "Saved in browser", icon: LinkSimple },
  ];

  return (
    <>
      <main>
        <section className="ul-intro">
          <div className="shell ul-hero">
            <div className="ul-copy">
              <div className="ul-signal">
                <svg width="23" height="18" viewBox="0 0 23 18" aria-hidden="true" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M2 8v2m4-5v8m4-11v14m4-10v6m4-8v10m4-6v2"/>
                </svg>
                <span>Open weights</span><i aria-hidden="true"/><span>Keyless chat</span>
              </div>
              <h1>Uncensored AI.<br/><em>Go off script<span>.</span></em></h1>
              <p>Ask a hard question, debate both sides or stress-test an idea. No account or API key required.</p>
              <div className="ul-actions">
                <Link href="/chat" className="button-primary">Start chatting <ArrowRight size={16}/></Link>
                <Link href="/models" className="button-secondary">Explore models</Link>
              </div>
              <div className="ul-facts">{proof.map(({ label, detail, icon: Icon })=>
                <span key={detail} title={detail}><Icon size={15}/>{label}</span>
              )}</div>
            </div>
            <RouteFinder compact />
          </div>
          <div className="shell ul-logos"><PrivacyStrip /></div>
        </section>
        <div className="shell ul-home-chat"><Chat /></div>
        <Markets compact />
        <Ecosystem />
        <section aria-label="Model categories" className="border-b border-[var(--line)] bg-[rgb(24_18_14/0.88)]">
          <div className="shell flex items-stretch overflow-x-auto">
            {categories.map(([label, Icon]) => (
              <Link key={label} href={`/models?task=${encodeURIComponent(label === "Fast chat" ? "chat" : label.toLowerCase())}`} className="flex min-w-[170px] flex-1 items-center justify-between border-r border-[var(--line)] px-5 py-4 text-sm first:border-l hover:bg-[var(--surface-hover)]">
                <span className="flex items-center gap-2.5"><Icon size={17} className="text-[var(--accent)]" />{label}</span><ArrowRight size={14} className="text-[var(--faint)]" />
              </Link>
            ))}
          </div>
        </section>

        <section className="shell ul-catalog py-20 max-sm:py-14">
          <Reveal><div className="flex flex-wrap items-end justify-between gap-5">
            <div><p className="eyebrow">Inference network</p><h2 className="mt-3 text-4xl font-semibold tracking-[-0.05em]">Model catalog</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Compare model pricing and context limits, or jump straight into chat.</p></div>
            <Link href="/models" className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)]">Explore every tool <ArrowRight size={15} /></Link>
          </div></Reveal>
          <div className="mt-8 overflow-hidden border-y border-[var(--line)]">
            <ModelTableHeader />
            {catalog.isLoading ? <LoadingRows /> : catalog.isError ? (
              <div className="px-4 py-12 text-center"><p>Provider discovery is unavailable.</p><button type="button" onClick={() => catalog.refetch()} className="button-secondary mt-4 text-sm">Retry discovery</button></div>
            ) : available.length > 0 ? available.slice(0, 7).map(model => <ModelRow key={model.id} model={model} />) : (
              <div className="px-4 py-12 text-center"><p>The model catalog is temporarily unavailable.</p><p className="mt-2 text-sm text-[var(--muted)]">Refresh to check the latest provider availability.</p></div>
            )}
          </div>
        </section>

        <section className="content-auto border-y border-[var(--line)] bg-[var(--surface)] py-20 max-sm:py-14">
          <div className="shell grid grid-cols-[0.72fr_1.28fr] gap-16 max-lg:grid-cols-1">
            <div><p className="eyebrow">Chat controls</p><h2 className="text-balance mt-4 text-4xl font-semibold tracking-[-0.05em]">Chat history & access</h2><p className="mt-4 max-w-md text-sm leading-6 text-[var(--muted)]">Return to a thread or clear it from this browser. Sending a message shares the current thread with the external inference service.</p></div>
            <div className="grid gap-3 sm:grid-cols-2">{[["History", "Local threads", "Remove one chat or clear them all"], ["Access", "Instant chat", "No signup or API key required"]].map(([title,value,detail]) => <div key={title} className="glass-panel rounded-2xl p-6"><p className="eyebrow">{title}</p><h3 className="mt-4 text-2xl">{value}</h3><p className="mt-3 text-sm text-[var(--muted)]">{detail}</p><span className="mt-5 inline-block rounded-full border border-[var(--line-strong)] px-2.5 py-1 text-[10px] text-[var(--muted)]">Available in chat</span></div>)}</div>
          </div>
        </section>

        <section className="content-auto shell py-20 max-sm:py-14">
          <p className="eyebrow">Chat workspace</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-[-0.05em]">From a question to a conversation.</h2>
          <div className="mt-10 grid grid-cols-5 border-y border-[var(--line)] max-lg:grid-cols-1">
            {["Open chat","Choose a starter","Edit your question","Read the reply","Ask a follow-up"].map((label, index) => <div key={label} className="min-h-36 border-r border-[var(--line)] p-5 last:border-r-0 max-lg:min-h-0 max-lg:border-b max-lg:border-r-0 max-lg:last:border-b-0"><span className="data text-xs text-[var(--accent)]">{String(index + 1).padStart(2, "0")}</span><p className="mt-8 max-w-[17ch] font-medium max-lg:mt-3 max-lg:max-w-none">{label}</p></div>)}
          </div>
          <div className="glass-panel mt-14 flex flex-wrap items-center justify-between gap-6 rounded-[12px] px-7 py-8">
            <div><p className="text-sm text-[var(--muted)]">Open model chat</p><h2 className="mt-2 text-3xl font-semibold tracking-[-0.045em]">Start a conversation.</h2></div>
            <Link href="/chat" className="button-primary">Open chat <ArrowRight size={16} /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

