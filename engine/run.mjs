import {getLlama,LlamaChatSession} from "./dist/node_modules/node-llama-cpp/dist/index.js";
import {readFileSync,createWriteStream,existsSync,renameSync} from "node:fs";
import {pipeline} from "node:stream/promises";
import {createHash} from "node:crypto";
import {tmpdir} from "node:os";
import {join} from "node:path";
async function load(){
 const {url,digest}=JSON.parse(readFileSync(new URL("./dist/checkpoint.json",import.meta.url),"utf8"));
 const path=join(tmpdir(),digest+".gguf");
 if(!existsSync(path)){
 const r=await fetch(url,{signal:AbortSignal.timeout(75000)});
 if(!r.ok)throw Error("Checkpoint HTTP "+r.status);
 const hash=createHash("sha256");
 const out=createWriteStream(path+".part");
 await pipeline(r.body,async function*(source){for await(const piece of source){hash.update(piece);yield piece}},out);
 if(hash.digest("hex")!==digest)throw Error("Checkpoint integrity failure");
 renameSync(path+".part",path);
 }
 const engine=await getLlama({gpu:false,build:"never",progressLogs:false});
 return engine.loadModel({modelPath:path});
}
let ready;
export async function reply(messages,signal){
 const model=await (ready??=load().catch(e=>{ready=null;throw e}));
 const ctx=await model.createContext({contextSize:3072,threads:2});
 try{
 const session=new LlamaChatSession({contextSequence:ctx.getSequence(),systemPrompt:"Answer the user's question directly. Be concise and specific."});
 const history=messages.slice(0,-1).map(m=>m.role==="user"?{type:"user",text:m.content}:{type:"model",response:[m.content]});
 if(history.length)session.setChatHistory(history);
 return await session.prompt(messages.at(-1).content,{maxTokens:256,temperature:0.45,signal});
 }finally{await ctx.dispose()}
}