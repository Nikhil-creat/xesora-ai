import {load,json,limited,pca2} from '../_lib.js';
export async function onRequestGet({request,env}){
  if(limited(request,30))return json({detail:'Too many requests. Try again in a minute.'},429);
  const docs=await load(env);if(docs.length<3)return json({detail:'Add at least three passages to draw a map.'},422);
  const p=pca2(docs.map(d=>d.v));return json({points:docs.map((d,i)=>({t:d.title,x:+p[i][0].toFixed(4),y:+p[i][1].toFixed(4)}))})}
