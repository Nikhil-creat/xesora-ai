import {SEED} from './_seed.js';
export const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const tok=s=>s.toLowerCase().match(/[a-z0-9]+/g)||[];
export const embed=async(env,t)=>(await env.AI.run('@cf/baai/bge-small-en-v1.5',{text:t})).data;
export async function load(env){
  let d=await env.KB.get('docs','json');
  if(!d){const v=await embed(env,SEED.map(s=>s[0]+'. '+s[1]));d=SEED.map((s,i)=>({title:s[0],text:s[1],v:v[i]}));await env.KB.put('docs',JSON.stringify(d))}
  return d}
function bm25(q,docs){const T=docs.map(d=>tok(d.title+' '+d.text)),N=T.length,avg=T.reduce((a,t)=>a+t.length,0)/N,df={};
  T.forEach(t=>new Set(t).forEach(w=>df[w]=(df[w]||0)+1));
  return T.map((t,i)=>{const c={};t.forEach(w=>c[w]=(c[w]||0)+1);
    return [tok(q).reduce((s,w)=>s+(c[w]?Math.log(1+(N-df[w]+.5)/(df[w]+.5))*c[w]*2.2/(c[w]+1.2*(.25+.75*t.length/avg)):0),0),i]})}
const cos=(a,b)=>{let s=0,x=0,y=0;for(let i=0;i<a.length;i++){s+=a[i]*b[i];x+=a[i]*a[i];y+=b[i]*b[i]}return s/Math.sqrt(x*y||1)};
export async function retrieve(env,q,mode='hybrid',k=3){
  const docs=await load(env),rank={};
  bm25(q,docs).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).forEach(([,i],r)=>rank[i]=1/(60+r+1));
  if(mode==='hybrid'){const [qv]=await embed(env,[q]);
    docs.map((d,i)=>[cos(qv,d.v),i]).filter(x=>x[0]>0.5).sort((a,b)=>b[0]-a[0]).slice(0,5).forEach(([,i],r)=>rank[i]=(rank[i]||0)+1/(60+r+1))}
  return Object.entries(rank).map(([i,s])=>({d:docs[i],score:+(s*100).toFixed(2)})).sort((a,b)=>b.score-a.score).slice(0,k)}
