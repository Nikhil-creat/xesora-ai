import {retrieve,json} from '../_lib.js';
import {EVAL} from '../_seed.js';
export async function onRequestGet({env}){
  const results=[];
  for(const mode of['bm25','hybrid']){let h1=0,h3=0,m=0;
    for(const[q,t]of EVAL){const r=(await retrieve(env,q,mode,6)).map(x=>x.d.title),i=r.indexOf(t);
      if(i===0)h1++;if(i>=0&&i<3)h3++;if(i>=0)m+=1/(i+1)}
    const n=EVAL.length;results.push({mode,hit1:+(h1/n).toFixed(2),hit3:+(h3/n).toFixed(2),mrr:+(m/n).toFixed(2)})}
  return json({n:EVAL.length,results})}
