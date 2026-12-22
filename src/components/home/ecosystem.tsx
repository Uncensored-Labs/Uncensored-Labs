"use client";

import { useState } from "react";
import { ArrowUpRight, MagnifyingGlass, X } from "@phosphor-icons/react";
import { brandAssets } from "@/lib/brand-assets";
const privacy = [
  ["monero", "Monero", "Private transfers"],
  ["zcash", "Zcash", "Shielded payments"],
  ["solana", "Solana", "Wallet identity"],
  ["aztec", "Aztec", "Private execution"],
  ["zksync", "ZKsync", "Zero-knowledge"],
  ["starknet", "Starknet", "STARK proofs"],
  ["risc0", "RISC Zero", "zkVM"],
  ["succinct", "Succinct", "zkVM / SP1"],
] as const;
const providers = [
  ["moonshot", "Moonshot / Kimi"],
  ["minimax", "MiniMax"],
  ["zai", "Z.ai"],
  ["ai21", "AI21"],
  ["nous", "Nous Research"],
  ["sambanova", "SambaNova"],
  ["novita", "Novita"],
  ["deepinfra", "DeepInfra"],
  ["fal", "fal"],
  ["elevenlabs", "ElevenLabs"],
  ["voyage", "Voyage AI"],
  ["jina", "Jina AI"],
  ["siliconflow", "SiliconFlow"],
  ["nebius", "Nebius"],
  ["baseten", "Baseten"],
  ["hyperbolic", "Hyperbolic"],
  ["chutes", "Chutes"],
  ["tavily", "Tavily"],
  ["exa", "Exa"],

  ["openrouter", "OpenRouter"],
  ["together", "Together AI"],
  ["fireworks", "Fireworks AI"],
  ["groq", "Groq"],
  ["replicate", "Replicate"],
  ["huggingface", "Hugging Face"],
  ["cerebras", "Cerebras"],
  ["cohere", "Cohere"],
  ["perplexity", "Perplexity"],
] as const;
const models = [
  ["openai", "OpenAI", "https://openai.com"],
  ["anthropic", "Anthropic", "https://anthropic.com"],
  ["google", "Google", "https://ai.google.dev"],
  ["deepseek", "DeepSeek", "https://deepseek.com"],
  ["mistral", "Mistral", "https://mistral.ai"],
  ["meta", "Meta", "https://www.llama.com"],
  ["qwen", "Qwen", "https://qwen.ai"],
  ["xai", "xAI", "https://x.ai"],
  ["nvidia", "NVIDIA", "https://build.nvidia.com"],
] as const;
export function PrivacyStrip() {
  return (
    <div className="hero-stack mt-7">
      <div className="flex flex-wrap justify-center gap-2">{privacy.slice(0,3).map(([id,name]) => <a key={id} href={id==="monero"||id==="zcash"?"/markets":brandAssets[id].url} target={id==="monero"||id==="zcash"?"_self":"_blank"} rel="noreferrer" className="privacy-chip"><img src={brandAssets[id].src} alt="" />{name}</a>)}</div>
      <div className="hero-stack__rail"><span className="hero-stack__label">ZK ecosystem</span><div className="hero-stack__icons">{privacy.slice(3).map(([id,name]) => <a key={id} href={id==="monero"||id==="zcash"?"/markets":brandAssets[id].url} target={id==="monero"||id==="zcash"?"_self":"_blank"} rel="noreferrer" title={name} className="hero-stack__item"><img src={brandAssets[id].src} alt="" /><span>{name}</span></a>)}</div></div>
    </div>
  );
}
export function Ecosystem() {
  return (
    <>
      <section
        id="privacy-stack"
        className="shell scroll-mt-28 border-b border-[var(--line)] py-10"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Privacy primitives</p>
            <h2 className="mt-3 text-3xl">Privacy networks</h2>
          </div>
          <p className="max-w-md text-xs leading-6 text-[var(--muted)]">
            Explore the builders advancing shielded payments, zero-knowledge proofs, and verifiable computation.
          </p>
        </div>
        <div className="ul-networks">
          {privacy.map(([id, name, detail]) => (
            <a
              key={id}
              href={id==="monero"||id==="zcash"?"/markets":brandAssets[id].url}
              target={id==="monero"||id==="zcash"?"_self":"_blank"}
              rel="noreferrer"
              className="brand-tile flex-col !items-start"
            >
              <img src={brandAssets[id].src} alt={`${name} official icon`} />
              <span className="mt-2 text-sm font-medium">{name}</span>
              <span className="text-[10px] text-[var(--muted)]">{detail}</span>
            </a>
          ))}
        </div>
      </section>
      <Directory />
    </>
  );
}

const entries = [
  ...models.map(([id,name,url])=>({id,name,url,src:`/brands/${id}.svg`,group:"Model labs"})),
  ...providers.map(([id,name])=>({id,name,url:brandAssets[id].url,src:brandAssets[id].src,group:"API providers"}))
];
function Directory(){
  const [filter,choose]=useState("All");
  const [query,search]=useState("");
  const [expanded,expand]=useState(false);
  const term=query.trim().toLowerCase();
  const results=entries.filter(item=>(filter==="All"||item.group===filter)&&
    (item.name.toLowerCase().includes(term)||item.id.includes(term)));
  const limited=!expanded&&!term&&filter==="All";
  return <section className="shell ul-directory" id="providers" aria-labelledby="directory-title">
    <div className="ul-dir-top">
      <div>
        <p className="ul-dir-kicker"><i/> Ecosystem</p>
        <h2 id="directory-title">Models <span>&amp; providers</span></h2>
      </div>
      <div className="ul-find">
        <MagnifyingGlass size={17} aria-hidden="true"/>
        <input aria-label="Search labs and providers" placeholder="Search directory" value={query} onChange={event=>search(event.target.value)}/>
        {query&&<button aria-label="Clear search" onClick={()=>search("")}><X size={15}/></button>}
      </div>
    </div>
    <div className="ul-index">
      <div className="ul-index-head">
        <div role="group" aria-label="Directory filters">
          {["All","Model labs","API providers"].map(label=><button key={label} aria-pressed={filter===label} onClick={()=>{choose(label);expand(false)}}>{label}</button>)}
        </div>
        <span aria-live="polite">{String(results.length).padStart(2,"0")} <span>results</span></span>
      </div>
      <div className="ul-grid">
        {(limited?results.slice(0,15):results).map(({id,name,url,src})=>
          <a key={id} href={url} target="_blank" rel="noreferrer" title={name+" · Official site"}>
            <img src={src} width="24" height="24" alt=""/>
            <span>{name}</span><ArrowUpRight size={14} aria-hidden="true"/>
          </a>)}
      </div>
      {!results.length&&<p className="ul-empty">No matching entries. <button onClick={()=>{choose("All");search("")}}>Clear filters</button></p>}
      {!term&&filter==="All"&&<button className="ul-expand" aria-expanded={expanded} onClick={()=>{
        expand(!expanded);
        if(expanded)document.getElementById("providers")?.scrollIntoView({block:"start"});
      }}>{expanded?"Show fewer":"View all "+entries.length}<span aria-hidden="true">{expanded?"−":"+"}</span></button>}
    </div>
  </section>
}
