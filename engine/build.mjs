import {execFileSync} from "node:child_process";
import {mkdirSync,writeFileSync,rmSync} from "node:fs";
mkdirSync("engine/dist",{recursive:true});
writeFileSync("engine/dist/package.json",'{"private":true,"type":"module"}');
execFileSync("npm",["install","--prefix","engine/dist","--ignore-scripts","--omit=optional","--no-audit","--no-fund","node-llama-cpp@3.22.4","@node-llama-cpp/linux-x64@3.22.4"],{stdio:"inherit"});
for(const name of ["linux-x64-cuda","linux-x64-vulkan"])rmSync("engine/dist/node_modules/@node-llama-cpp/"+name,{recursive:true,force:true});
// There is no interactive terminal in the serverless runtime.
const tty="engine/dist/node_modules/stdout-update";
mkdirSync(tty+"/lib",{recursive:true});
writeFileSync(tty+"/package.json",JSON.stringify({name:"stdout-update",type:"module",main:"lib/index.js"}));
writeFileSync(tty+"/lib/index.js",`export class StdoutUpdate {start(){} stop(){} render(){} update(){} clear(){} done(){}}
export const stdoutUpdate=new StdoutUpdate();
export default stdoutUpdate;`);
const {getLlama}=await import("./dist/node_modules/node-llama-cpp/dist/index.js");
const llama=await getLlama({gpu:false,build:"never",progressLogs:false});
await llama.dispose();
await import("./run.mjs");
const repos=["featherless-ai-quants/huihui-ai-Qwen2.5-0.5B-Instruct-abliterated-v3-GGUF",];
let found=false;
for(const repo of repos){
 try{
 const response=await fetch("https://huggingface.co/api/models/"+repo+"/revision/c561f741336ea9c0c8af17c64c9b2d020b31bbe2?blobs=true");
 if(!response.ok){console.warn("Catalog",response.status);continue}
 const info=await response.json();
 const file=info.siblings.find(f=>/Q4_K_M\.gguf$/i.test(f.rfilename)&&f.size<500000000&&f.lfs?.sha256);
 if(!file)continue;
 console.log("Chat checkpoint",repo,info.sha,file.rfilename,file.size);
 writeFileSync("engine/dist/checkpoint.json",JSON.stringify({url:"https://huggingface.co/"+repo+"/resolve/"+info.sha+"/"+file.rfilename,digest:file.lfs.sha256}));
 found=true;break;
 }catch(e){console.warn(e.message)}
}
if(!found)throw Error("Could not resolve chat checkpoint");
