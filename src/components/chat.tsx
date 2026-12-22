"use client";
import { ArrowUp, Plus, ChatCircle, X, ArrowUpRight } from "@phosphor-icons/react";
import {useEffect,useRef,useState} from "react";
type Message={mode?:"open"|"standard";role:"assistant"|"user";content:string};
type Thread={id:string;messages:Message[]};
const storage="snarkapi.chat.v2";
const starters=[
 ["Challenge a belief","Make the strongest case against a four-day workweek, then challenge your own argument."],
 ["Debate censorship","Where should freedom of expression end? Compare two conflicting legal traditions."],
 ["Write fiction","Write a tense dialogue between a whistleblower and the editor who buried their story."],
 ["Explore AI","Explain how an open language model learns from text, from tokenization through training."]
];
export function Chat(){
 const [temporary,temp]=useState(false),[scratch,keep]=useState<Message[]>([]),[style,change]=useState("Chat"),[step,phase]=useState("");
 const [mode,setMode]=useState<"open"|"standard">("open");
 const [threads,set]=useState<Thread[]>([]),[id,select]=useState(""),[draft,write]=useState(""),[busy,wait]=useState(false),[error,report]=useState(""),[warning,warn]=useState("");
 const box=useRef<HTMLDivElement>(null),input=useRef<HTMLTextAreaElement>(null),request=useRef<AbortController|null>(null);
 useEffect(()=>{
 try{const saved=JSON.parse(localStorage.getItem(storage)||"[]");if(Array.isArray(saved))set(saved.filter(t=>typeof t?.id==="string"&&Array.isArray(t.messages)&&t.messages.length&&t.messages.every((m:Message)=>typeof m?.content==="string")))}
 catch{warn("Browser history unavailable.")}
 return ()=>request.current?.abort()
 },[]);
 useEffect(()=>{if(box.current)box.current.scrollTop=box.current.scrollHeight},[id,threads,busy,scratch,step]);
 function save(next:Thread[]){
 set(next);
 try{if(next.length)localStorage.setItem(storage,JSON.stringify(next));else localStorage.removeItem(storage);warn("")}catch{warn("Could not update browser history. Check site storage.")}
 }
 function open(next=""){keep([]);if(next)temp(false);select(next);write("");report("");input.current?.focus()}
 const messages=temporary?scratch:threads.find(t=>t.id===id)?.messages||[];
 async function send(){
 if(!draft.trim()||request.current)return;
 const controller=new AbortController();request.current=controller;
 wait(true);report("");
 const pending:Message[]=[...messages,{role:"user",content:draft.trim()}];
 try{
 async function ask(instruction:string){
   const history=pending.slice(-15).map(({role,content})=>({role,content}));
   if(instruction)history[history.length-1].content=instruction+"\n\n"+draft.trim();
   const res=await fetch("/api/chat",{method:"POST",headers:{"x-chat-mode":mode,"Content-Type":"application/json"},body:JSON.stringify(history),signal:controller.signal});
   const data=await res.json();
   if(!res.ok||!data.content)throw new Error(data.error||"Please retry.");
   return data.content as string;
 }
 let content="";
 if(style==="Debate"){
   phase("Writing the case for…");
   const yes=await ask("Argue IN FAVOR of this proposition. Give the strongest reason and one example. Stay under 90 words.");
   phase("Writing the opposing case…");
   const no=await ask("Argue AGAINST this proposition. Give a concrete objection and one example. Stay under 90 words.");
   content="CASE FOR\n"+yes+"\n\nCASE AGAINST\n"+no;
 }else content=await ask(style==="Critique"?"Critique the idea below. Identify a hidden assumption, a counterexample and one way to improve it.":"");
 const updated:Message[]=[...pending,{role:"assistant",mode,content}];
 if(temporary)keep(updated);
 else{
   const current=id||crypto.randomUUID();
   save([{id:current,messages:updated},...threads.filter(t=>t.id!==current)]);
   select(current);
 }
 write("");
 }catch(e){report(controller.signal.aborted?"Stopped.":e instanceof Error?e.message:"Connection failed. Try again.")}
 finally{phase('');wait(false);request.current=null}
 }
 return <section id="chat" aria-label="Uncensored AI chat" className="glass-panel mx-auto grid w-full max-w-6xl scroll-mt-28 overflow-hidden rounded-2xl text-left md:grid-cols-[220px_minmax(0,1fr)]">
 <aside className="border-b border-[var(--line)] p-4 md:border-r md:border-b-0">
 <div className="flex items-center justify-between gap-2"><button disabled={busy} className="button-secondary" onClick={()=>open()}><Plus size={14}/> New chat</button>
 {threads.length>0&&<button disabled={busy} className="text-xs" onClick={()=>{if(confirm("Delete all saved chats in this browser?")){save([]);open()}}}>Clear all</button>}</div>
 <div className="mt-4 max-h-24 overflow-auto md:max-h-96">{threads.map(t=><div key={t.id} className="ul-thread flex gap-2 py-2 text-sm"><button disabled={busy} className="flex-1 truncate text-left" style={{color:t.id===id?"var(--accent)":undefined}} onClick={()=>open(t.id)}><ChatCircle size={15}/><span className="truncate">{t.messages[0].content}</span></button><button disabled={busy} aria-label="Delete chat" onClick={()=>{save(threads.filter(x=>x.id!==t.id));if(id===t.id)open()}}><X size={13}/></button></div>)}</div>
 <p className="mt-3 text-xs text-[var(--muted)]">Saved in this browser</p>{warning}</aside>
 <div className="min-w-0 p-5 sm:p-7">
 <div className="flex flex-wrap items-center gap-3"><h2 className="mr-auto text-xl flex items-center gap-2"><img src="/brand/unredacted.svg" alt="" width="26" height="26"/>Uncensored Labs Chat</h2>
 <select aria-label="Chat model" className="control rounded-lg p-2 text-sm" disabled={busy} value={mode} onChange={e=>setMode(e.target.value==="open"?"open":"standard")}><option value="open">Open · Uncensored</option><option value="standard">Standard</option></select><span className="eyebrow">No key required</span></div>
 <div className="lab-modes"><div role="group" aria-label="Response style">{["Chat","Debate","Critique"].map(item=><button key={item} aria-pressed={style===item} disabled={busy} onClick={()=>change(item)}>{item}</button>)}</div>
 <button type="button" disabled={busy} aria-pressed={temporary} onClick={()=>{if(temporary&&scratch.length&&!confirm("Discard this temporary conversation?"))return;keep([]);temp(!temporary);select("");report("")}}>Temporary {temporary?"on":"off"}</button></div>
 {temporary&&<p className="lab-note">No local history. This thread disappears when you leave or start another chat.</p>}
 <div ref={box} aria-live="polite" className="my-5 max-h-[48vh] overflow-auto">
 {!messages.length&&!busy&&<><p className="ul-greeting">{style==="Debate"?"Which claim should we debate?":style==="Critique"?"What should we challenge?":"What’s on your mind?"}</p><div className="grid gap-2 sm:grid-cols-2">{(style==="Chat"?starters:[["Free speech","Governments should never ban books."],["Work","Companies should switch to a four-day workweek."],["Open models","Publicly funded AI models should release their weights."],["Privacy","Online platforms should allow anonymous accounts."]]).map(([label,prompt])=><button key={label} className="ul-starter" onClick={()=>{write(prompt);input.current?.focus()}}><ArrowUpRight size={15}/>{label}<span className="mt-1 block text-xs leading-5 text-[var(--muted)]">{prompt}</span></button>)}</div></>}
 {messages.map((m,i)=><article data-role={m.role} key={i} className="mb-5 whitespace-pre-wrap break-words text-sm leading-6"><p className="eyebrow mb-2">{m.role==="user"?"You":m.mode==="open"?"Uncensored Labs · Open":"Uncensored Labs · Standard"}</p>{m.content}</article>)}
 {busy&&<p className="break-words">{draft}<br/>{step||(mode==="open"?"Starting inference… First response may take a minute.":"Generating…")}</p>}</div>
 <div className="ul-compose flex items-end gap-2 rounded-xl border border-[var(--line-strong)] p-3">
 <textarea ref={input} disabled={busy} aria-label="Message" rows={2} maxLength={3800} value={draft} placeholder={style==="Debate"?"Enter a claim to argue both ways…":style==="Critique"?"Paste an idea to critique…":"Ask a question…"} className="min-w-0 flex-1 resize-y bg-transparent text-base" onChange={e=>write(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void send()}}}/>
 <button aria-label={busy?"Stop":"Send"} className="button-primary" disabled={!busy&&!draft.trim()} onClick={()=>busy?request.current?.abort():void send()}>{busy?"Stop":<><span>Send</span><ArrowUp size={16}/></>}</button></div>
 {error&&<p role="alert" className="mt-2 text-sm text-[var(--accent)]">{error}</p>}
 <p className="mt-3 text-xs leading-5 text-[var(--muted)]">{mode==="open"?"A small open model runs on our server. It can make mistakes or decline requests.":"Recent messages go to an external model."} {style==="Debate"?"Debate uses two requests. ":""}Avoid sensitive information. Shared usage limits apply.</p>
 </div></section>
}