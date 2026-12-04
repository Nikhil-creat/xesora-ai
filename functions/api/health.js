import {json} from '../_lib.js';
export const onRequestGet=({env})=>json({status:'ok',version:'5.0.0',vision:true,llm:!!env.GROQ_API_KEY,kv:!!env.KB,ingest:!!env.ADMIN_TOKEN&&!!env.KB});
