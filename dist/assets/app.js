(()=>{const $=id=>document.getElementById(id),sh=(id,t)=>{$(id).textContent=t},add=(id,t)=>{const l=document.createElement('li');l.textContent=t;$(id).appendChild(l)};
const req=async(u,o)=>{const r=await fetch(u,o),d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.detail||'Request failed');return d};
const on=(id,out,fn)=>$(id)?.addEventListener('submit',async e=>{e.preventDefault();try{await fn()}catch(x){sh(out,x.message)}});
const src=s=>'sources: '+s.map(v=>v.title+' ('+v.score+')').join(', ');let H=[];const T=[],LG={en:'en-IN',te:'te-IN',hi:'hi-IN'};
function handle(t,d){if(t==='plan')add('trace',d.step);else if(t==='sources')add('trace',src(d));else if(t==='token')$('out').textContent+=d;else if(t==='done')add('trace','done in '+d.ms+' ms'+(d.cached?' (cached)':''));else if(t==='error')throw new Error(d.detail)}
on('chat','out',async()=>{const q=$('q').value,lang=$('lang').value;sh('out','');$('trace').replaceChildren();add('trace','request sent');
const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,stream:true,history:H,lang,agent:!!$('agt')?.checked})});
if((r.headers.get('content-type')||'').includes('event-stream')){const rd=r.body.getReader(),dc=new TextDecoder();let b='';
for(;;){const{done,value}=await rd.read();if(done)break;b+=dc.decode(value,{stream:true});let i;while((i=b.indexOf('\n\n'))>=0){const ev=b.slice(0,i);b=b.slice(i+2);const m=/^event: (\w+)\ndata: ([\s\S]*)$/.exec(ev);if(m)handle(m[1],JSON.parse(m[2]))}}}
else{const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.detail||'Request failed');d.plan.forEach(p=>add('trace',p));sh('out',d.answer);if(d.sources.length)add('trace',src(d.sources))}
const a=$('out').textContent;if(a){H.push({role:'user',content:q},{role:'assistant',content:a});H=H.slice(-6);T.push({role:'You',content:q},{role:'Xesora',content:a});$('q').value='';
if($('spk')?.checked&&'speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(a);u.lang=LG[lang];speechSynthesis.speak(u)}}});
$('clr')?.addEventListener('click',()=>{H=[];sh('out','');$('trace').replaceChildren();window.speechSynthesis?.cancel()});
$('cp')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('out').textContent);add('trace','answer copied')}catch{add('trace','copy not available in this browser')}});
if(navigator.share&&$('shr')){$('shr').hidden=false;$('shr').addEventListener('click',()=>navigator.share({title:'Xesora AI',text:$('out').textContent}).catch(()=>{}))}
$('ex')?.addEventListener('click',()=>{if(!T.length){add('trace','nothing to export yet');return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([T.map(t=>'**'+t.role+':** '+t.content).join('\n\n')],{type:'text/markdown'}));a.download='xesora-chat.md';a.click();URL.revokeObjectURL(a.href)});
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR&&$('mic')){$('mic').hidden=false;$('mic').addEventListener('click',()=>{const r=new SR();r.lang=LG[$('lang').value];r.onresult=e=>{$('q').value=e.results[0][0].transcript;$('chat').requestSubmit()};r.onerror=()=>sh('out','Voice input unavailable. Check microphone permission.');r.start()})}
on('vis','vout',async()=>{sh('vout','Analysing...');const f=new FormData();f.append('file',$('f').files[0]);const d=await req('/api/vision',{method:'POST',body:f});sh('vout',d.model+'\n'+d.top.map(t=>t.label+': '+(t.score*100).toFixed(1)+'%').join('\n'))});
$('fl')?.addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;if(f.size>200000){sh('iout','File too large (max about 200 KB).');return}$('tx').value=(await f.text()).slice(0,20000);if(!$('ti').value)$('ti').value=f.name.replace(/\.[^.]+$/,'').slice(0,80)});
on('ing','iout',async()=>{sh('iout','Saving...');const d=await req('/api/ingest',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+$('tk').value},body:JSON.stringify({title:$('ti').value,text:$('tx').value})});sh('iout','Added '+(d.added||1)+' passage(s). Knowledge base now holds '+d.documents+'.')});
on('gen','gout',async()=>{sh('gout','Generating, about 5 seconds...');const d=await req('/api/image',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+$('gtk').value},body:JSON.stringify({prompt:$('gp').value})});const i=$('sim');i.src='data:'+d.mime+';base64,'+d.image;i.alt=$('gp').value;i.hidden=false;sh('gout',d.model)});
async function drawMap(){const c=$('map'),x=c.getContext('2d'),P=(await req('/api/map')).points,xs=P.map(p=>p.x),ys=P.map(p=>p.y),a=Math.min(...xs),b=Math.max(...xs),e=Math.min(...ys),f=Math.max(...ys),W=c.width=c.offsetWidth,H2=c.height=360;
const pos=P.map(p=>[20+(p.x-a)/(b-a||1)*(W-40),20+(p.y-e)/(f-e||1)*(H2-40)]);
const paint=s=>{x.clearRect(0,0,W,H2);pos.forEach((q,i)=>{x.beginPath();x.arc(q[0],q[1],i===s?9:6,0,7);x.fillStyle=i===s?'#7cf0d6':'#7c9cff';x.fill()})};
paint(-1);c.onclick=ev=>{const r=c.getBoundingClientRect(),mx=(ev.clientX-r.left)*W/r.width,my=(ev.clientY-r.top)*H2/r.height;let k=0,bd=1e9;pos.forEach((q,i)=>{const d=Math.hypot(q[0]-mx,q[1]-my);if(d<bd){bd=d;k=i}});paint(k);sh('mout',P[k].t)};
sh('mout','Tap a point to see its title. '+P.length+' passages plotted.')}
if($('map'))drawMap().catch(x=>sh('mout',x.message==='Request failed'?'The map needs the Cloudflare deployment with Workers AI embeddings.':x.message));
$('run')?.addEventListener('click',async()=>{sh('eout','Running...');try{const d=await req('/api/eval'),p=v=>(v*100).toFixed(0)+'%';sh('eout',d.results.map(r=>r.mode.toUpperCase()+(r.mode==='rerank'&&!r.reranked?' (reranker unavailable, hybrid used)':'')+'  Hit@1 '+p(r.hit1)+'  Hit@3 '+p(r.hit3)+'  MRR '+r.mrr).join('\n')+'\n('+d.n+' questions)')}catch(x){sh('eout',x.message)}});
$('hc')?.addEventListener('click',async()=>{sh('hout','Checking...');try{sh('hout',JSON.stringify(await req('/api/health'),null,2))}catch(x){sh('hout',x.message)}})})();
