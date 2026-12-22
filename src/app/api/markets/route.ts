export const maxDuration=20;
type Series={symbol:string;points:number[];start:number;asOf:number;source:string};
async function series(symbol:string):Promise<Series>{
 async function read(url:string){
   const r=await fetch(url,{next:{revalidate:55},signal:AbortSignal.timeout(7000)});
   if(!r.ok)throw Error("Feed unavailable");
   return r.json();
 }
 const now=Date.now();
 try{
   const json=await read("https://api.kraken.com/0/public/OHLC?pair="+symbol+"USD&interval=60");
   const rows=Object.values(json.result||{}).find(Array.isArray)?.slice(-169);
   if(!rows||rows.length<25||now-Number(rows.at(-1)[0])*1000>7500000)throw Error("Stale");
   const points=rows.map(row=>Number(row[4]));
   if(!points.every(v=>Number.isFinite(v)&&v>0))throw Error("Missing");
   return {symbol,points,start:rows[0][0]*1000,asOf:now,source:"Kraken"};
 }catch{
   const id=symbol==="ZEC"?"zcash":"monero";
   const json=await read("https://api.coingecko.com/api/v3/coins/"+id+"/market_chart?vs_currency=usd&days=7");
   const rows:number[][]=json.prices.slice(-169);
   if(rows.length<25||now-rows[rows.length-1][0]>7500000)throw Error("Unavailable");
   const points=rows.map(row=>row[1]);
   if(!points.every(v=>Number.isFinite(v)&&v>0))throw Error("Missing");
   return {symbol,points,start:rows[0][0],asOf:rows[rows.length-1][0],source:"CoinGecko"};
 }
}
export async function GET(){
 const results=await Promise.allSettled(["ZEC","XMR"].map(series));
 const data=results.flatMap(r=>r.status==="fulfilled"?[r.value]:[]);
 return Response.json(data,{status:data.length?200:503,headers:{"Cache-Control":"public, s-maxage="+(data.length===2?45:5)}});
}