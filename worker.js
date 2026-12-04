import * as chat from './functions/api/chat.js';
import * as vision from './functions/api/vision.js';
import * as ingest from './functions/api/ingest.js';
import * as image from './functions/api/image.js';
import * as evals from './functions/api/eval.js';
import * as map from './functions/api/map.js';
import * as health from './functions/api/health.js';
import * as feedback from './functions/api/feedback.js';
import {json} from './functions/_lib.js';
const R={'/api/chat':{POST:chat.onRequestPost},'/api/vision':{POST:vision.onRequestPost},'/api/ingest':{POST:ingest.onRequestPost},'/api/image':{POST:image.onRequestPost},'/api/eval':{GET:evals.onRequestGet},'/api/map':{GET:map.onRequestGet},'/api/health':{GET:health.onRequestGet},'/api/feedback':{POST:feedback.onRequestPost}};
export default{async fetch(request,env,ctx){
  const p=new URL(request.url).pathname.replace(/\/$/,''),r=R[p];
  if(r){const h=r[request.method]||(request.method==='HEAD'&&r.GET);if(!h)return json({detail:'Method not allowed.'},405);
    try{return await h({request,env,waitUntil:q=>ctx.waitUntil(q)})}catch{return json({detail:'Something went wrong.'},500)}}
  if(p.startsWith('/api'))return json({detail:'Not found.'},404);
  return env.ASSETS.fetch(request)}};
