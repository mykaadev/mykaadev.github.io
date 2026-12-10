// The tour of the engine's source. tour.json is written from the source itself.
(function(){
const host=document.getElementById('moon-tour'),root=host.attachShadow({mode:'open'}),$=i=>root.getElementById(i);
host.style.visibility='hidden';
const style=document.createElement('link');style.rel='stylesheet';style.href=host.dataset.style;
const styled=new Promise(r=>{style.onload=style.onerror=r});
root.append(style,document.getElementById('moon-tour-page').content.cloneNode(true));
Promise.all([fetch(host.dataset.tour).then(r=>{if(!r.ok)throw r.status;return r.json()}),styled]).then(([data])=>tour(data))
.catch(e=>{console.error(e);$('lines').textContent='The tour did not load. Reload the page to try again.'}).finally(()=>{host.style.visibility=''});

function tour(D){
const R={};D.routes.forEach(r=>R[r.id]=r);
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
let done=new Set();try{done=new Set(JSON.parse(localStorage.getItem('moon-tour')||'[]'))}catch{}
const keep=()=>{try{localStorage.setItem('moon-tour',JSON.stringify([...done]))}catch{}};
const count=r=>r.p.filter(x=>done.has(x)).length;
$('key').innerHTML=Object.entries(D.fam).map(([k,n])=>`<span style="--lc:var(--${k})"><i></i>${n}</span>`).join('');
if(D.date)$('fresh').textContent='Read from the engine’s source, last changed on '+new Date(D.date+'T12:00').toLocaleDateString('en',{day:'numeric',month:'long',year:'numeric'})+'.';
$('uel').innerHTML=D.ue.map(u=>`<div><dt>${esc(u[0])}</dt><dd>${u[1]}</dd><dd>${u[2]}</dd></div>`).join('');
function map(){$('lines').innerHTML='<svg aria-hidden="true"></svg>'+D.trunk.map(([l,s,rs])=>`<div class="row"><div class="lab"><b>${l}</b><span>${s}</span></div><div class="jd"></div><nav aria-label="${l}">${rs.map(i=>{const r=R[i],n=count(r);return`<a class="dest" href="#${i}" style="--lc:var(--${r.f})"><div class="dd"></div><div><b>${r.t}</b><small>${r.s}</small></div><em>${n?n+' of ':''}${r.p.length} stops</em></a>`}).join('')}</nav></div>`).join('');draw()}
function draw(){const m=$('lines'),b=m.getBoundingClientRect();if(!b.width)return;const z=b.width/m.offsetWidth,at=e=>{const c=e.getBoundingClientRect();return[(c.left-b.left)/z+1,(c.top-b.top)/z+1]};
let a='',o='';const rows=[...m.querySelectorAll('.row')],js=rows.map(r=>at(r.querySelector('.jd')));
rows.forEach((r,i)=>{const[x,y]=js[i],ds=[...r.querySelectorAll('.dest')];
[...ds].reverse().forEach(d=>{const[dx,dy]=at(d.querySelector('.dd')),c=`var(--${D.routes.find(q=>'#'+q.id==d.getAttribute('href')).f})`;
const s=x+(dx-x)*.4,k=Math.min(14,Math.abs(dy-y));
a+=`<path d="M${x},${y}${k<3?`L${dx},${dy}`:`H${s-k}q${k},0 ${k},${k}V${dy-k}q0,${k} ${k},${k}H${dx}`}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
o+=`<circle cx="${dx}" cy="${dy}" r="7" fill="var(--bg)" stroke="${c}" stroke-width="4"/>`});
o+=i==1?`<circle cx="${x}" cy="${y}" r="17" fill="var(--bg)"/><path transform="translate(${x-13},${y-13})" d="M17 1A13 13 0 1 0 25.5 18A10.5 10.5 0 0 1 17 1Z" fill="var(--ink)"/>`:`<circle cx="${x}" cy="${y}" r="8" fill="var(--bg)" stroke="var(--ink)" stroke-width="4"/>`});
const f=js[0],l=js[js.length-1];m.querySelector('svg').innerHTML=a+`<path d="M${f}V${l[1]}" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/>`+o}
new ResizeObserver(draw).observe($('lines'));document.fonts&&document.fonts.ready.then(draw);
$('q').oninput=()=>{const q=$('q').value.trim().toLowerCase();for(const i of['lines','ue','key'])$(i).hidden=!!q;$('hits').hidden=!q;if(!q){draw();return}
const h=[];D.routes.forEach(r=>{if((r.t+r.s+r.x).toLowerCase().includes(q))h.push([r,'',r.t,r.s])});
Object.entries(D.stops).forEach(([k,s])=>{const inC=s.c&&s.c.replace(/<[^>]+>/g,'').toLowerCase().includes(q);if((s.t+' '+(s.f||'')+' '+s.x+' '+s.u).toLowerCase().includes(q)||inC){const r=D.routes.find(r=>r.p.includes(k));h.push([r,k,s.t,'On the route '+r.t+(s.f?', '+s.f.split('/').pop():'')])}});
$('hits').innerHTML=h.slice(0,40).map(x=>`<li><a href="#${x[0].id}" data-s="${x[1]}"><b>${esc(x[2])}</b><small>${esc(x[3])}</small></a></li>`).join('')||'<li>Nothing on the tour matches that.</li>'};
let goal='',obs,cur=null,moved=false,from=false;
function route(r){cur=r;host.style.setProperty('--lc',`var(--${r.f})`);
const el=$('route');el.innerHTML=`<a class="back" href="#map">← All routes</a><h1 tabindex="-1">${r.t}</h1><p class="lead">${r.x}</p><div class="rt"><ol class="rail">${r.p.map(k=>`<li data-k="${k}" class="${done.has(k)?'done':''}"><a href="#${r.id}" data-s="${k}">${esc(D.stops[k].t)}</a></li>`).join('')}</ol><div>${r.p.map(k=>{const s=D.stops[k],oth=D.routes.filter(q=>q!==r&&q.p.includes(k));
return`<section class="stop" id="s-${k}" data-k="${k}"><h2>${esc(s.t)}</h2>${s.x.split('\n\n').map(p=>`<p>${esc(p)}</p>`).join('')}${s.u?`<p class="un"><b>In Unreal:</b> ${esc(s.u)}</p>`:''}${s.b?`<ol>${s.b.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}${s.f?`<div class="src"><span>${s.f}:${s.n}</span><button data-copy="${s.f}:${s.n}">Copy path</button></div><pre tabindex="0" aria-label="Code"><code>${s.c}</code></pre>`:''}<div class="ft"><button class="got" data-got="${k}" aria-pressed="${done.has(k)}">I get this</button>${oth.length?`<span class="chg">Change here for ${oth.slice(0,4).map(q=>`<a href="#${q.id}" data-s="${k}" style="--lc:var(--${q.f})">${q.t}</a>`).join('')}${oth.length>4?`<a href="#map">and ${oth.length-4} more</a>`:''}</span>`:''}</div></section>`}).join('')}<div class="try"><a class="back" href="#map">← Pick another route</a></div></div></div>`;
obs&&obs.disconnect();obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)mark(e.target.dataset.k)}),{rootMargin:'-15% 0px -75% 0px'});el.querySelectorAll('.stop').forEach(x=>obs.observe(x))}
function mark(k){const rail=root.querySelector('.rail');rail.querySelectorAll('li').forEach(li=>{const a=li.firstChild;if(li.dataset.k===k){a.setAttribute('aria-current','step');if(rail.scrollHeight>rail.clientHeight)rail.scrollTop=li.offsetTop-rail.offsetTop-rail.clientHeight/2}else a.removeAttribute('aria-current')})}
function show(){const r=R[location.hash.slice(1)];document.documentElement.classList.toggle('moon-route',!!r);$('home').hidden=!!r;$('route').hidden=!r;if(r){route(r);const t=goal&&$('s-'+goal);goal='';if(t)t.scrollIntoView({behavior:'instant'});else{scrollTo({top:0,behavior:'instant'});$('route').querySelector('h1').focus({preventScroll:true})}}else{cur=null;map();if(location.hash==='#map')root.querySelector('.head').scrollIntoView({behavior:moved&&!from?'smooth':'instant'});else if(moved)scrollTo({top:0})}from=!!r;moved=true}
root.addEventListener('click',e=>{const a=e.target.closest('a[data-s]');if(a){if(a.dataset.s&&a.hash===location.hash){e.preventDefault();$('s-'+a.dataset.s)?.scrollIntoView()}else goal=a.dataset.s}
const g=e.target.closest('[data-got]');if(e.target.closest('a[href="#map"]')&&location.hash==='#map'&&!from){e.preventDefault();root.querySelector('.head').scrollIntoView()}
if(g){const k=g.dataset.got,on=!done.has(k);on?done.add(k):done.delete(k);keep();g.setAttribute('aria-pressed',on);root.querySelector(`.rail li[data-k="${k}"]`).classList.toggle('done',on)}
const c=e.target.closest('[data-copy]');if(c)(navigator.clipboard?navigator.clipboard.writeText(c.dataset.copy):Promise.reject()).then(()=>{c.textContent='Copied';setTimeout(()=>c.textContent='Copy path',1500)}).catch(()=>{c.textContent='Cannot copy here'})});
addEventListener('hashchange',show);show();
}
})();
