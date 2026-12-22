import {pathToFileURL} from "node:url";
let active=false;
export const maxDuration=180;
const counts=new Map<string,number>();
let minute=0,total=0;
export async function POST(req:Request){
 const fail=(error:string,status:number)=>Response.json({error},{status});
 const origin=req.headers.get("origin");
 if(!origin||new URL(req.url).origin!==origin||!req.headers.get("content-type")?.startsWith("application/json"))return fail("Open chat on this site.",403);
 const now=Math.floor(Date.now()/60000);
 if(now!==minute){counts.clear();total=0;minute=now}
 const ip=req.headers.get("x-vercel-forwarded-for")||req.headers.get("x-forwarded-for")?.split(",")[0]||"unknown";
 const count=counts.get(ip)||0;
 if(count>=8||total>=60)return fail("Chat is busy. Retry in a minute.",429);
 counts.set(ip,count+1);total++;
 const size=Number(req.headers.get("content-length"));
 if(!size||size>90000)return fail("Please shorten your message.",413);
 const input=await req.json().catch(()=>null);
 if(!Array.isArray(input)||!input.length||input.length>15||input.length%2!==1||input.some((m,i)=>m?.role!==(i%2?"assistant":"user")||typeof m.content!=="string"||!m.content.trim()||m.content.length>12000))return fail("Invalid chat message.",400);
 if(req.headers.get("x-chat-mode")==="open"){
 if(active)return fail("This worker is busy. Try again in a few seconds.",429);
 active=true;
 try{
 const path=pathToFileURL(process.cwd()+"/engine/run.mjs").href;
 const engine=await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ path);
 const recent=input.slice(-7);
 while(recent.length>1&&JSON.stringify(recent).length>5200)recent.splice(0,2);
 const content=await engine.reply(recent,req.signal);
 if(!content?.trim())return fail("Empty response. Try rephrasing.",502);
 return Response.json({content:content.trim(),mode:"open"},{headers:{"Cache-Control":"no-store"}});
 }catch(e){console.error("Open engine:",e instanceof Error?e.message.slice(0,350):"runtime error");return fail("Open model unavailable. Please retry.",503)}
 finally{active=false}
 }
 const token=process.env.AI_GATEWAY_API_KEY||req.headers.get("x-vercel-oidc-token");
 if(!token)return fail("Chat service unavailable.",503);
 const messages=input.map(({role,content})=>({role,content}));
 while(messages.length>1&&JSON.stringify(messages).length>18000)messages.splice(0,2);
 try{
 const r=await fetch("https://ai-gateway.vercel.sh/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({model:"openai/gpt-oss-20b",reasoning_effort:"low",max_tokens:1600,messages:[{role:"system",content:"You are Uncensored Labs Chat. Answer directly and accurately. Engage thoughtfully with controversial questions. Use concise plain text unless asked otherwise."},...messages]}),signal:AbortSignal.any([req.signal,AbortSignal.timeout(50000)]),redirect:"error"});
 if(!r.ok){console.warn("Chat upstream status",r.status);return fail(r.status===402?"Shared chat quota exhausted.":r.status===429?"Chat is busy. Try again shortly.":"Chat service unavailable. Try again shortly.",r.status===429?429:503)}
 const result=(await r.json()).choices?.[0];
 const content=result?.message?.content;
 if(typeof content!=="string"||!content.trim())return fail("No answer returned. Try a shorter question.",502);
 return Response.json({content:content.trim()+(result.finish_reason==="length"?"\n\n[Reply limit reached]":"")},{headers:{"Cache-Control":"no-store"}});
 }catch{return fail("Chat timed out. Please retry.",504)}
}