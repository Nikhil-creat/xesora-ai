(()=>{const $=id=>document.getElementById(id),sh=(id,t)=>{$(id).textContent=t},add=(id,t)=>{const l=document.createElement('li');l.textContent=t;$(id).appendChild(l)};
const req=async(u,o)=>{const r=await fetch(u,o),d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.detail||'Request failed');return d};
const on=(id,out,fn)=>$(id)?.addEventListener('submit',async e=>{e.preventDefault();try{await fn()}catch(x){sh(out,x.message)}});
const src=s=>'sources: '+s.map(v=>v.title+' ('+v.score+')').join(', ');let H=[];
function handle(t,d){if(t==='plan')add('trace',d.step);else if(t==='sources')add('trace',src(d));else if(t==='token')$('out').textContent+=d;else if(t==='done')add('trace','done in '+d.ms+' ms'+(d.cached?' (cached)':''));else if(t==='error')throw new Error(d.detail)}
on('chat','out',async()=>{const q=$('q').value;sh('out','');$('trace').replaceChildren();add('trace','request sent');
const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,stream:true,history:H})});
if((r.headers.get('content-type')||'').includes('event-stream')){const rd=r.body.getReader(),dc=new TextDecoder();let b='';
for(;;){const{done,value}=await rd.read();if(done)break;b+=dc.decode(value,{stream:true});let i;while((i=b.indexOf('\n\n'))>=0){const ev=b.slice(0,i);b=b.slice(i+2);const m=/^event: (\w+)\ndata: ([\s\S]*)$/.exec(ev);if(m)handle(m[1],JSON.parse(m[2]))}}}
else{const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.detail||'Request failed');d.plan.forEach(p=>add('trace',p));sh('out',d.answer);if(d.sources.length)add('trace',src(d.sources))}
const a=$('out').textContent;if(a){H.push({role:'user',content:q},{role:'assistant',content:a});H=H.slice(-6);$('q').value='';
if($('spk')?.checked&&'speechSynthesis'in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(a))}}});
$('clr')?.addEventListener('click',()=>{H=[];sh('out','');$('trace').replaceChildren();window.speechSynthesis?.cancel()});
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR&&$('mic')){$('mic').hidden=false;$('mic').addEventListener('click',()=>{const r=new SR();r.lang='en-IN';r.onresult=e=>{$('q').value=e.results[0][0].transcript;$('chat').requestSubmit()};r.onerror=()=>sh('out','Voice input unavailable. Check microphone permission.');r.start()})}
on('vis','vout',async()=>{sh('vout','Analysing...');const f=new FormData();f.append('file',$('f').files[0]);const d=await req('/api/vision',{method:'POST',body:f});sh('vout',d.model+'\n'+d.top.map(t=>t.label+': '+(t.score*100).toFixed(1)+'%').join('\n'))});
$('fl')?.addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;if(f.size>200000){sh('iout','File too large (max about 200 KB).');return}$('tx').value=(await f.text()).slice(0,20000);if(!$('ti').value)$('ti').value=f.name.replace(/\.[^.]+$/,'').slice(0,80)});
on('ing','iout',async()=>{sh('iout','Saving...');const d=await req('/api/ingest',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+$('tk').value},body:JSON.stringify({title:$('ti').value,text:$('tx').value})});sh('iout','Added '+(d.added||1)+' passage(s). Knowledge base now holds '+d.documents+'.')});
$('run')?.addEventListener('click',async()=>{sh('eout','Running...');try{const d=await req('/api/eval'),p=v=>(v*100).toFixed(0)+'%';sh('eout',d.results.map(r=>r.mode.toUpperCase()+(r.mode==='rerank'&&!r.reranked?' (reranker unavailable, hybrid used)':'')+'  Hit@1 '+p(r.hit1)+'  Hit@3 '+p(r.hit3)+'  MRR '+r.mrr).join('\n')+'\n('+d.n+' questions)')}catch(x){sh('eout',x.message)}});
$('hc')?.addEventListener('click',async()=>{sh('hout','Checking...');try{sh('hout',JSON.stringify(await req('/api/health'),null,2))}catch(x){sh('hout',x.message)}})})();
