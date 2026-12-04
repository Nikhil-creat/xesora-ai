import {json} from '../_lib.js';
export const onRequestGet=({env})=>json({status:'ok',vision:true,llm:!!env.GROQ_API_KEY,ingest:!!env.ADMIN_TOKEN});
