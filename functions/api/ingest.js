import {load,embed,json} from '../_lib.js';
export async function onRequestPost({request,env}){
  if(!env.ADMIN_TOKEN)return json({detail:'Ingestion is disabled. Set ADMIN_TOKEN to enable it.'},503);
  if(request.headers.get('Authorization')!=='Bearer '+env.ADMIN_TOKEN)return json({detail:'Invalid token.'},401);
  let b;try{b=await request.json()}catch{return json({detail:'Invalid JSON.'},400)}
  const title=String(b.title||'').trim(),text=String(b.text||'').trim();
  if(title.length<2||title.length>80||text.length<20||text.length>5000)return json({detail:'Title 2-80 and text 20-5000 characters required.'},422);
  const docs=await load(env);if(docs.length>=200)return json({detail:'Knowledge base is full.'},413);
  const [v]=await embed(env,[title+'. '+text]);docs.push({title,text,v});
  await env.KB.put('docs',JSON.stringify(docs));return json({ok:true,documents:docs.length})}
