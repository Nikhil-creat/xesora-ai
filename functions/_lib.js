import {SEED} from './_seed.js';
export const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const tok=s=>s.toLowerCase().match(/[a-z0-9]+/g)||[];
export const embed=async(env,t)=>(await env.AI.run('@cf/baai/bge-small-en-v1.5',{text:t})).data;
export async function load(env){
  let d=await kv(env).get('docs','json');
  if(!d){const v=await embed(env,SEED.map(s=>s[0]+'. '+s[1]));d=SEED.map((s,i)=>({title:s[0],text:s[1],v:v[i]}));await kv(env).put('docs',JSON.stringify(d))}
  return d}
function bm25(q,docs){const T=docs.map(d=>tok(d.title+' '+d.text)),N=T.length,avg=T.reduce((a,t)=>a+t.length,0)/N,df={};
  T.forEach(t=>new Set(t).forEach(w=>df[w]=(df[w]||0)+1));
  return T.map((t,i)=>{const c={};t.forEach(w=>c[w]=(c[w]||0)+1);
    return [tok(q).reduce((s,w)=>s+(c[w]?Math.log(1+(N-df[w]+.5)/(df[w]+.5))*c[w]*2.2/(c[w]+1.2*(.25+.75*t.length/avg)):0),0),i]})}
const cos=(a,b)=>{let s=0,x=0,y=0;for(let i=0;i<a.length;i++){s+=a[i]*b[i];x+=a[i]*a[i];y+=b[i]*b[i]}return s/Math.sqrt(x*y||1)};
async function base(env,q,mode='hybrid',k=3){
  const docs=await load(env),rank={};
  bm25(q,docs).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).forEach(([,i],r)=>rank[i]=1/(60+r+1));
  if(mode==='hybrid'){const [qv]=await embed(env,[q]);
    docs.map((d,i)=>[cos(qv,d.v),i]).filter(x=>x[0]>0.5).sort((a,b)=>b[0]-a[0]).slice(0,5).forEach(([,i],r)=>rank[i]=(rank[i]||0)+1/(60+r+1))}
  return Object.entries(rank).map(([i,s])=>({d:docs[i],score:+(s*100).toFixed(2)})).sort((a,b)=>b.score-a.score).slice(0,k)}
export const INJ=/ignore (all |any |the )?(previous|prior|above) (instructions|rules)|reveal .{0,20}(system prompt|api key|token|secret)|you are now/i;
const hits=new Map();
export function limited(request,max=20,win=60000){const ip=request.headers.get('CF-Connecting-IP')||'x',n=Date.now(),a=(hits.get(ip)||[]).filter(t=>n-t<win);a.push(n);hits.set(ip,a);if(hits.size>5000)hits.clear();return a.length>max}
export const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
export function calc(s){const t=s.match(/\d+\.?\d*|[-+*/^%()]/g);if(!t)throw 0;let i=0;const peek=()=>t[i],next=()=>t[i++];
const prim=()=>{const x=next();if(x==='('){const v=expr();if(next()!==')')throw 0;return v}if(x==='-')return -prim();if(/^\d/.test(x))return parseFloat(x);throw 0};
const pow=()=>{const b=prim();return peek()==='^'?(next(),b**pow()):b};
const term=()=>{let v=pow();while(['*','/','%'].includes(peek())){const o=next(),r=pow();v=o==='*'?v*r:o==='/'?v/r:v%r}return v};
const expr=()=>{let v=term();while(['+','-'].includes(peek())){const o=next(),r=term();v=o==='+'?v+r:v-r}return v};
const v=expr();if(i!==t.length||!isFinite(v))throw 0;return v}

export async function retrieve(env,q,mode='hybrid',k=3){
  if(mode!=='rerank')return base(env,q,mode,k);
  const c=await base(env,q,'hybrid',6);let out=c.slice(0,k);out.reranked=false;
  if(c.length>1){try{const r=await env.AI.run('@cf/baai/bge-reranker-base',{query:q,contexts:c.map(x=>({text:x.d.title+'. '+x.d.text})),top_k:k});
    const o=(r.response||[]).filter(x=>Number.isInteger(x.id)&&c[x.id]);
    if(o.length){out=o.map(x=>({d:c[x.id].d,score:+x.score.toFixed(3)}));out.reranked=true}}catch{}}
  return out}
export function chunk(t,n=700){const ps=t.split(/\n{2,}/).map(p=>p.trim()).filter(Boolean),out=[];let cur='';
  for(const p of ps){if(p.length>n){if(cur){out.push(cur);cur=''}for(let i=0;i<p.length;i+=n-100)out.push(p.slice(i,i+n));continue}
    if(cur&&(cur+'\n\n'+p).length>n){out.push(cur);cur=p}else cur=cur?cur+'\n\n'+p:p}
  if(cur)out.push(cur);return out}
const WX={0:'clear sky',1:'mainly clear',2:'partly cloudy',3:'overcast',45:'fog',48:'rime fog',51:'light drizzle',53:'drizzle',55:'dense drizzle',61:'light rain',63:'rain',65:'heavy rain',71:'light snow',73:'snow',75:'heavy snow',80:'rain showers',81:'heavy showers',82:'violent showers',95:'thunderstorm',96:'thunderstorm with hail',99:'severe thunderstorm with hail'};
export const wx=c=>WX[c]||'unknown conditions';
export function pca2(V){const n=V.length,d=V[0].length,mu=Array(d).fill(0);V.forEach(v=>v.forEach((x,i)=>mu[i]+=x/n));
  const X=V.map(v=>v.map((x,i)=>x-mu[i])),comp=[];
  for(let c=0;c<2;c++){let w=Array.from({length:d},(_,i)=>Math.sin(i+1+c*7));
    for(let it=0;it<30;it++){const t=X.map(r=>r.reduce((s,x,i)=>s+x*w[i],0));let nw=Array(d).fill(0);
      X.forEach((r,j)=>r.forEach((x,i)=>nw[i]+=x*t[j]));
      comp.forEach(p=>{const dot=nw.reduce((s,x,i)=>s+x*p[i],0);nw=nw.map((x,i)=>x-dot*p[i])});
      const nr=Math.hypot(...nw)||1;w=nw.map(x=>x/nr)}
    comp.push(w)}
  return X.map(r=>comp.map(w=>r.reduce((s,x,i)=>s+x*w[i],0)))}

const mem=new Map();
export const kv=env=>env.KB||{get:async(k,t)=>{const v=mem.get(k);return v==null?null:t==='json'?JSON.parse(v):v},put:async(k,v)=>{mem.set(k,v)}};
