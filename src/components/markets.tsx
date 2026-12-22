"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {ArrowsLeftRight,ArrowUpRight} from "@phosphor-icons/react";
type Quote={symbol:string;points:number[];asOf:number;source:string};
const tickers=["ZEC","XMR","USD"];
const usd=(v:number)=>v.toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:v&&v<1?6:2});
const number=(v:string)=>v.trim()===""?0:/^(?:\d+\.?\d*|\.\d+)$/.test(v)&&Number(v)<=1e12?Number(v):NaN;
function Spark({values,color}:{values:number[],color:string}){
 const max=Math.max(...values),min=Math.min(...values);
 const path=values.map((v,i)=>(i?"L":"M")+((i/(values.length-1))*400).toFixed(2)+" "+(72-65*(v-min)/(max-min||1)).toFixed(2)).join(" ");
 return <svg className="spark" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
 <path d="M0 40H400" stroke="#ffffff1c" strokeDasharray="3 5"/>
 <path d={path+" L400 80H0Z"} fill={color} opacity=".055"/>
 <path d={path} stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" fill="none"/></svg>
}
export function Markets({compact=false}:{compact?:boolean}){
 const [quotes,set]=useState<Quote[]>([]),[error,fail]=useState(false),[retry,refresh]=useState(0),[days,period]=useState(1);
 const [from,a]=useState("ZEC"),[to,b]=useState("XMR"),[amount,type]=useState("1"),[zec,z]=useState(""),[xmr,x]=useState("");
 useEffect(()=>{
 const controller=new AbortController();
 async function update(){
 try{
 const r=await fetch("/api/markets",{signal:controller.signal,cache:"no-store"});
 if(!r.ok)throw Error();
 const list=await r.json();
 if(!controller.signal.aborted){set(list);fail(list.length!==2)}
 }catch{if(!controller.signal.aborted){set([]);fail(true)}}
 }
 void update();const timer=setInterval(()=>{if(!document.hidden)void update()},60000);
 document.addEventListener("visibilitychange",visible);
 function visible(){if(!document.hidden)void update()}
 return ()=>{controller.abort();clearInterval(timer);document.removeEventListener("visibilitychange",visible)}
 },[retry]);
 function rate(sym:string){return sym==="USD"?1:quotes.find(q=>q.symbol===sym)?.points.at(-1)??NaN}
 const converted=number(amount)*rate(from)/rate(to),total=number(zec)*rate("ZEC")+number(xmr)*rate("XMR");
 const Header=compact?"h2":"h1";
 return <section className="shell markets" aria-label="ZEC and XMR markets">
 <div className="market-head"><div><p className="ul-dir-kicker"><i/>Privacy markets</p><Header>ZEC &amp; XMR</Header></div>
 <div className="period">{[1,7].map(d=><button key={d} aria-pressed={days===d} onClick={()=>period(d)}>{d===1?"24h":"7d"}</button>)}</div>
 {compact&&<Link href="/markets" className="button-secondary">Open tools <ArrowUpRight size={15}/></Link>}</div>
 {error&&<p className="lab-note" role="alert">Some quotes are unavailable. <button onClick={()=>refresh(n=>n+1)}>Retry</button></p>}
 <div className="market-grid">{tickers.slice(0,2).map((key,i)=>{
 const q=quotes.find(row=>row.symbol===key),values=q?.points.slice(-(days*24+1))||[],diff=(rate(key)/values[0]-1)*100;
 return <article className="glass-panel" key={key}>
 <div className="market-line"><img width="26" height="26" src={i?"/brands/monero.png":"/brands/zcash.png"} alt=""/><strong>{i?"Monero":"Zcash"}</strong><small>{key} / USD</small></div>
 {q?<><div className="market-line"><strong className="price">{usd(rate(key))}</strong><span style={{color:diff>=0?"#96d5b9":"#ff9c92"}}>{diff>0?"+":""}{diff.toFixed(2)}%</span></div>
 <Spark values={values} color={i?"#ff945a":"#f5d18a"}/>
 <div className="market-line"><small>Low {usd(Math.min(...values))}</small><small>High {usd(Math.max(...values))}</small></div>
 <p className="lab-note">{q.source} · Hourly closes + current price · {new Date(q.asOf).toLocaleTimeString()}</p></>:<p className="lab-note">{error?"Price unavailable":"Loading prices…"}</p>}
 </article>})}</div>
 {!compact&&<><div className="market-grid">
 <article className="glass-panel"><h2>Convert</h2>
 <div className="market-form">
 <label>Amount<input className="control" inputMode="decimal" value={amount} onChange={e=>type(e.target.value)}/></label>
 <label>From<select className="control" value={from} onChange={e=>{if(e.target.value===to)b(from);a(e.target.value)}}>{tickers.map(t=><option key={t}>{t}</option>)}</select></label>
 <button aria-label="Swap currencies" onClick={()=>{a(to);b(from)}}><ArrowsLeftRight size={18}/></button>
 <label>To<select className="control" value={to} onChange={e=>{if(e.target.value===from)a(to);b(e.target.value)}}>{tickers.map(t=><option key={t}>{t}</option>)}</select></label>
 </div>
 <output>{!Number.isFinite(number(amount))?"Check amount":!Number.isFinite(converted)?"—":to==="USD"?usd(converted):converted.toLocaleString("en-US",{maximumFractionDigits:10})+" "+to}</output>
 <p className="lab-note">Indicative prices only. Excludes fees and slippage. No funds move.</p></article>
 <article className="glass-panel"><h2>Holdings</h2>
 <div className="market-form">{[["ZEC",zec],["XMR",xmr]].map(([coin,v])=><label key={coin}>{coin} balance<input className="control" placeholder="0.00" inputMode="decimal" value={v} onChange={e=>(coin==="XMR"?x:z)(e.target.value)}/></label>)}</div>
 <output>{[zec,xmr].some(v=>isNaN(number(v)))?"Check balances":Number.isFinite(total)?usd(total):"—"}</output>
 <p className="lab-note">Balances stay in this tab. They are never sent to the price feed.</p></article>
 </div></>}
 </section>
}