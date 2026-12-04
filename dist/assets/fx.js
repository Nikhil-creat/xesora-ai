(()=>{const rm=matchMedia('(prefers-reduced-motion: reduce)').matches,c=document.getElementById('net');
if(c){const x=c.getContext('2d');let W,H,N=[];const sz=()=>{W=c.width=c.offsetWidth;H=c.height=c.offsetHeight;N=Array.from({length:Math.min(60,W/14|0)},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4}))};
const draw=()=>{x.clearRect(0,0,W,H);for(const a of N){if(!rm){a.x+=a.vx;a.y+=a.vy;if(a.x<0||a.x>W)a.vx*=-1;if(a.y<0||a.y>H)a.vy*=-1}x.fillStyle='#7cf0d6';x.fillRect(a.x,a.y,2,2);for(const b of N){const d=Math.hypot(a.x-b.x,a.y-b.y);if(d<120){x.strokeStyle='rgba(124,156,255,'+(1-d/120)*.35+')';x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}}if(!rm&&!document.hidden)requestAnimationFrame(draw)};
sz();draw();addEventListener('resize',()=>{sz();draw()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!rm)draw()})}
const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12}):null;
document.querySelectorAll('.rv').forEach(el=>io?io.observe(el):el.classList.add('in'));
const L=[['Home','/'],['Platform: mission control','/platform/'],['Architecture','/architecture/'],['Developers: API docs','/developers/'],['AI Studio','/studio/'],['Knowledge map','/map/'],['Evals','/evals/'],['Credentials','/credentials/'],['Contact','/contact/'],['Privacy','/privacy/'],['GitHub repo','https://github.com/Nikhil-creat/xesora-ai'],['LinkedIn','https://in.linkedin.com/in/nikhil-chary-sriramoju-95041b38a']];
const dl=document.createElement('dialog');dl.className='pal';dl.setAttribute('aria-label','Command palette');dl.innerHTML='<input placeholder="Jump to..." aria-label="Jump to" autocomplete="off"><ul></ul>';document.body.appendChild(dl);
const pq=dl.querySelector('input'),pl=dl.querySelector('ul');
const render=()=>{const q=pq.value.toLowerCase();pl.replaceChildren(...L.filter(v=>v[0].toLowerCase().includes(q)).map(v=>{const li=document.createElement('li'),a=document.createElement('a');a.href=v[1];a.textContent=v[0];if(v[1][0]!=='/')a.rel='noopener';li.appendChild(a);return li}))};
const open=()=>{pq.value='';render();dl.showModal();pq.focus()};
document.getElementById('kbd')?.addEventListener('click',open);document.getElementById('menu')?.addEventListener('click',open);
let dp;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;const b=document.getElementById('inst');if(b)b.hidden=false});
document.getElementById('inst')?.addEventListener('click',async()=>{if(!dp)return;dp.prompt();await dp.userChoice;dp=null;document.getElementById('inst').hidden=true});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();open()}});
pq.addEventListener('input',render);pq.addEventListener('keydown',e=>{if(e.key==='Enter')pl.querySelector('a')?.click()});dl.addEventListener('click',e=>{if(e.target===dl)dl.close()});
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))})();
