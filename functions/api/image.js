import {json,limited} from '../_lib.js';
const BLOCK=/\b(nude|naked|nsfw|porn\w*|explicit|gore|bloody|beheading)\b/i;
export async function onRequestPost({request,env}){
  if(limited(request,3))return json({detail:'Too many requests. Try again in a minute.'},429);
  if(!env.ADMIN_TOKEN)return json({detail:'Studio is disabled. Set ADMIN_TOKEN to enable it.'},503);
  if(request.headers.get('Authorization')!=='Bearer '+env.ADMIN_TOKEN)return json({detail:'Invalid token.'},401);
  let b;try{b=await request.json()}catch{return json({detail:'Invalid JSON.'},400)}
  const p=String(b.prompt||'').trim();
  if(p.length<3||p.length>300)return json({detail:'Prompt must be 3 to 300 characters.'},422);
  if(BLOCK.test(p))return json({detail:'That prompt is not allowed.'},422);
  try{const r=await env.AI.run('@cf/black-forest-labs/flux-1-schnell',{prompt:p,steps:4});if(!r.image)throw 0;
    return json({image:r.image,mime:'image/jpeg',model:'FLUX.1 schnell (Cloudflare Workers AI)'})}
  catch{return json({detail:'Image generation failed. The free daily allowance may be used up.'},502)}}
