import {json,limited} from '../_lib.js';
export async function onRequestPost({request}){
  if(limited(request,20))return json({detail:'Too many requests. Try again in a minute.'},429);
  let b;try{b=await request.json()}catch{return json({detail:'Invalid JSON.'},400)}
  const rating=b.rating===1?1:b.rating===-1?-1:0;
  if(!rating)return json({detail:'Rating must be 1 or -1.'},422);
  console.log(JSON.stringify({evt:'feedback',rating,lang:['en','te','hi'].includes(b.lang)?b.lang:'en'}));
  return json({ok:true})}
