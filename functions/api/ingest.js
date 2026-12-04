import {load,embed,json,limited,INJ,chunk} from '../_lib.js';
export async function onRequestPost({request,env}){
  if(limited(request,10))return json({detail:'Too many requests. Try again in a minute.'},429);
  if(!env.ADMIN_TOKEN)return json({detail:'Ingestion is disabled. Set ADMIN_TOKEN to enable it.'},503);
  if(request.headers.get('Authorization')!=='Bearer '+env.ADMIN_TOKEN)return json({detail:'Invalid token.'},401);
  if(!env.KB)return json({detail:'The knowledge base is read-only until a KV namespace is bound as KB.'},503);
  let b;try{b=await request.json()}catch{return json({detail:'Invalid JSON.'},400)}
  const title=String(b.title||'').trim(),text=String(b.text||'').trim();
  if(title.length<2||title.length>80||text.length<20||text.length>20000)return json({detail:'Title 2-80 and text 20-20000 characters required.'},422);
  if(INJ.test(title+' '+text))return json({detail:'Document blocked by the prompt-injection guardrail.'},422);
  const docs=await load(env),parts=chunk(text);
  if(docs.length+parts.length>200)return json({detail:'Knowledge base is full (200 passages).'},413);
  const vecs=[];for(let i=0;i<parts.length;i+=50)vecs.push(...await embed(env,parts.slice(i,i+50).map(p=>title+'. '+p)));
  parts.forEach((p,i)=>docs.push({title:parts.length>1?title+' (part '+(i+1)+'/'+parts.length+')':title,text:p,v:vecs[i]}));
  await env.KB.put('docs',JSON.stringify(docs));return json({ok:true,documents:docs.length,added:parts.length})}
