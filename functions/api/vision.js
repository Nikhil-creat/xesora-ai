import {json,limited} from '../_lib.js';
export async function onRequestPost({request,env}){
  if(limited(request,6))return json({detail:'Too many requests. Try again in a minute.'},429);
  let f;try{f=(await request.formData()).get('file')}catch{return json({detail:'Send an image as form data.'},400)}
  if(!f||typeof f==='string')return json({detail:'No image received.'},400);
  if(f.size>3e6)return json({detail:'Image larger than 3 MB.'},413);
  try{const r=await env.AI.run('@cf/microsoft/resnet-50',{image:Array.from(new Uint8Array(await f.arrayBuffer()))});
    return json({model:'ResNet-50 CNN (Cloudflare Workers AI)',top:r.slice(0,3).map(x=>({label:x.label,score:+x.score.toFixed(4)}))})}
  catch{return json({detail:'Could not classify that image.'},400)}}
