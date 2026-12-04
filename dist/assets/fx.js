(()=>{const $=id=>document.getElementById(id),root=document.documentElement;
let st=null;try{st=localStorage.getItem('xmotion')}catch{}
root.dataset.motion=st||(matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on');
const off=()=>root.dataset.motion==='off';let spin=()=>{};
const g=$('globe');
if(g){const x=g.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2),N=360,P=[],E=[];let W=0,H=0,ry=.6,rx=.35,drag=false,lx=0,ly=0,vis=true,raf=0,pu=[];
for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),t=i*2.399963;P.push([Math.cos(t)*r,y,Math.sin(t)*r])}
P.forEach((p,i)=>{const d=P.map((q,j)=>[j===i?9:(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2,j]).sort((a,b)=>a[0]-b[0]);for(let k=0;k<2;k++)if(d[k][1]>i)E.push([i,d[k][1]])});
const size=()=>{W=g.clientWidth;H=g.clientHeight;g.width=W*dpr;g.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)};
const draw=()=>{x.clearRect(0,0,W,H);const R=Math.min(W,H)*.42,cx=W/2,cy=H/2,c1=Math.cos(ry),s1=Math.sin(ry),c2=Math.cos(rx),s2=Math.sin(rx);
const Q=P.map(p=>{const a=p[0]*c1+p[2]*s1,z=-p[0]*s1+p[2]*c1,b=p[1]*c2-z*s2,c=p[1]*s2+z*c2,f=1/(1-c*.28);return[cx+a*R*f,cy+b*R*f,c]});
const gr=x.createRadialGradient(cx,cy,R*.2,cx,cy,R*1.25);gr.addColorStop(0,'rgba(124,156,255,.14)');gr.addColorStop(1,'rgba(124,156,255,0)');x.fillStyle=gr;x.fillRect(0,0,W,H);
x.lineWidth=1;for(const[i,j]of E){const a=Q[i],b=Q[j],z=(a[2]+b[2])/2;if(z<-.2)continue;x.strokeStyle='rgba(124,156,255,'+(.08+.25*(z+1)/2)+')';x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
for(const p of pu){const a=Q[p.e[0]],b=Q[p.e[1]];if((a[2]+b[2])/2<-.2)continue;x.fillStyle='#7cf0d6';x.beginPath();x.arc(a[0]+(b[0]-a[0])*p.t,a[1]+(b[1]-a[1])*p.t,2.6,0,6.3);x.fill()}
for(const q of Q){const t=(q[2]+1)/2;x.fillStyle='rgba('+(60+120*t|0)+','+(150+90*t|0)+',255,'+(.25+.75*t)+')';x.beginPath();x.arc(q[0],q[1],1+2.2*t,0,6.3);x.fill()}};
const loop=()=>{raf=0;if(!vis||document.hidden||off()){draw();return}if(!drag)ry+=.004;if(pu.length<6&&Math.random()<.05)pu.push({e:E[Math.random()*E.length|0],t:0});pu.forEach(p=>p.t+=.03);pu=pu.filter(p=>p.t<1);draw();raf=requestAnimationFrame(loop)};
spin=()=>{if(!raf)raf=requestAnimationFrame(loop)};
g.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;g.setPointerCapture(e.pointerId)});
g.addEventListener('pointermove',e=>{if(!drag)return;ry+=(e.clientX-lx)*.01;rx=Math.max(-1,Math.min(1,rx+(e.clientY-ly)*.01));lx=e.clientX;ly=e.clientY;if(off())draw()});
const up=()=>{drag=false};g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up);
new ResizeObserver(()=>{size();draw()}).observe(g);
new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(vis)spin()}).observe(g);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)spin()});size();draw();spin()}
if(matchMedia('(hover:hover)').matches)document.querySelectorAll('.tilt').forEach(el=>{
el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;el.style.setProperty('--mx',px*100+'%');el.style.setProperty('--my',py*100+'%');if(!off()){el.style.setProperty('--ry',(px-.5)*10+'deg');el.style.setProperty('--rx',(.5-py)*10+'deg')}});
el.addEventListener('pointerleave',()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')})});
const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12}):null;
document.querySelectorAll('.rv').forEach(el=>io?io.observe(el):el.classList.add('in'));
const run=el=>{const to=+el.dataset.count;if(off()){el.textContent=to;return}let t0=null;const f=ts=>{if(t0===null)t0=ts;const k=Math.min((ts-t0)/900,1);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
if('IntersectionObserver'in window){const i2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){run(e.target);i2.unobserve(e.target)}}),{threshold:.6});document.querySelectorAll('[data-count]').forEach(el=>i2.observe(el))}
const mot=$('mot'),label=()=>{if(mot)mot.textContent='Motion: '+root.dataset.motion},toggle=()=>{root.dataset.motion=off()?'on':'off';try{localStorage.setItem('xmotion',root.dataset.motion)}catch{}label();spin()};
label();mot?.addEventListener('click',toggle);
const L=[['Home','/'],['Platform: mission control','/platform/'],['AI Studio','/studio/'],['Knowledge map','/map/'],['Architecture','/architecture/'],['Developers: API docs','/developers/'],['Evals','/evals/'],['Security','/security/'],['Changelog','/changelog/'],['Credentials','/credentials/'],['Contact','/contact/'],['Privacy','/privacy/'],['Toggle motion','#motion'],['Copy page link','#copy'],['GitHub repo','https://github.com/Nikhil-creat/xesora-ai'],['LinkedIn','https://in.linkedin.com/in/nikhil-chary-sriramoju-95041b38a']];
const dl=document.createElement('dialog');dl.className='pal';dl.setAttribute('aria-label','Command palette');dl.innerHTML='<input placeholder="Jump to or run..." aria-label="Jump to" autocomplete="off"><ul></ul>';document.body.appendChild(dl);
const pq=dl.querySelector('input'),pl=dl.querySelector('ul');
const render=()=>{const q=pq.value.toLowerCase();pl.replaceChildren(...L.filter(v=>v[0].toLowerCase().includes(q)).map(v=>{const li=document.createElement('li'),a=document.createElement('a');a.href=v[1];a.textContent=v[0];if(v[1][0]==='h')a.rel='noopener';li.appendChild(a);return li}))};
const open=()=>{pq.value='';render();dl.showModal();pq.focus()};
pl.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const h=a.getAttribute('href');if(h[0]==='#'){e.preventDefault();dl.close();if(h==='#motion')toggle();if(h==='#copy')navigator.clipboard?.writeText(location.href).catch(()=>{})}});
$('kbd')?.addEventListener('click',open);$('menu')?.addEventListener('click',open);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();open()}});
pq.addEventListener('input',render);pq.addEventListener('keydown',e=>{if(e.key==='Enter')pl.querySelector('a')?.click()});dl.addEventListener('click',e=>{if(e.target===dl)dl.close()});
let dp;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;const b=$('inst');if(b)b.hidden=false});
$('inst')?.addEventListener('click',async()=>{if(!dp)return;dp.prompt();await dp.userChoice;dp=null;$('inst').hidden=true});
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))})();
