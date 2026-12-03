import {retrieve,json} from '../_lib.js';
export async function onRequestPost({request,env}){
  let b;try{b=await request.json()}catch{return json({detail:'Invalid JSON.'},400)}
  const q=String(b.question||'').trim();
  if(q.length<3||q.length>300)return json({detail:'Question must be 3 to 300 characters.'},422);
  const plan=['understand request','route: hybrid retrieval (BM25 + embeddings, RRF)'];
  const hits=await retrieve(env,q);
  if(!hits.length)return json({plan:[...plan,'no relevant passage'],answer:'I could not find that in the knowledge base. Try asking about RAG, the CNN, Docker, security or the agent.',sources:[]});
  let answer=hits[0].d.text;
  if(env.GROQ_API_KEY){
    try{const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.GROQ_API_KEY},body:JSON.stringify({model:env.GROQ_MODEL||'llama-3.1-8b-instant',messages:[{role:'system',content:'Answer only from the context. Be concise.'},{role:'user',content:'Context:\n'+hits.map(h=>h.d.text).join('\n')+'\n\nQuestion: '+q}]})});
      if(!r.ok)throw 0;answer=(await r.json()).choices[0].message.content;plan.push('generate with Groq LLM')}
    catch{plan.push('LLM unavailable, returned best passage')}
  }else plan.push('return best passage');
  return json({plan,answer,sources:hits.map(h=>({title:h.d.title,score:h.score}))})}
