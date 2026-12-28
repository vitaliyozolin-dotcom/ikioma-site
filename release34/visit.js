(()=>{
const key='ik-consent-1',anon='ik-anon-1',session='ik-visit-1',ttl=1800000
let d,timer,dirty=false,mark=Date.now(),touch=mark,awake=true,eng=0,depth=0,lastSent=0
const get=(k,s=localStorage)=>{try{return s.getItem(k)}catch{return null}},put=(k,v,s=localStorage)=>{try{v?s.setItem(k,v):s.removeItem(k)}catch{}}
const id=()=>crypto.randomUUID().replaceAll('-',''),q=new URLSearchParams(location.search)
function safe(s){return !s||/@|(?:\d[ .()+-]*){10,}|https?:|[<>?&=#]/i.test(s)?'':s.slice(0,60)}
let ref='';try{ref=new URL(document.referrer).hostname;if(location.hostname===ref)ref=''}catch{}
function pg(){return typeof page==='string'&&/^[a-z0-9-]+$/.test(page)?page:'home'}
function project(){return typeof v==='object'?v.plot===2||pg().startsWith('kelosi')?'Келози':v.chosen?titles3[v.h]:'':''}
function count(){
 let now=Date.now()
 if(d&&awake)eng+=Math.max(0,Math.min(now,touch+60000)-mark)
 mark=now;awake=!document.hidden&&document.hasFocus()
 if(d){d.duration=Math.floor((now-d.zero)/1000);d.active=Math.floor(eng/1000)}
}
function send(){
 if(!d||get(key)!=='yes'||(!dirty&&(document.hidden||Date.now()-touch>65000)))return
 count();dirty=false;lastSent=Date.now();d.seq++
 let b=JSON.stringify(d)
 put(session,b,sessionStorage)
 fetch('https://os.ikioma.ru/api/public/visit',{method:'POST',headers:{'Content-Type':'application/json'},body:b,keepalive:b.length<39000,credentials:'omit'}).then(r=>{if(!r.ok)dirty=true}).catch(()=>dirty=true)
}
function emit(k,l='',n=0,pos={}){
 if(!d)return
 count()
 if(d.events.length>=240)d.events.splice(1,1)
 d.events.push({k,p:pg(),l:safe(l),h:project(),v:n,t:d.duration,...pos})
 dirty=true;clearTimeout(timer);timer=setTimeout(send,700)
}
let counting=false,initTimer
function stopMetrics(){clearTimeout(initTimer);try{window.ym?.(114376193,'destruct')}catch{};counting=false;d=null;put(session,null,sessionStorage)}
function metrics(){if(counting)return;counting=true;
(function(m,e,t,r,i,k,a){
m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
m[i].l=1*new Date();
for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}
k=e.createElement(t);a=e.getElementsByTagName(t)[0];k.async=1;k.src=r;a.parentNode.insertBefore(k,a);
})(window,document,'script','https://mc.yandex.ru/metrika/tag.js?id=114376193','ym');
ym(114376193,'init',{ssr:true,webvisor:true,clickmap:true,ecommerce:"dataLayer",referrer:document.referrer,url:location.origin+location.pathname,accurateTrackBounce:true,trackLinks:true});
}
function start(){
 if(d||get(key)!=='yes')return
 if(typeof page!=='string'){clearTimeout(initTimer);initTimer=setTimeout(start,100);return}
 try{metrics()}catch{}
 let now=Date.now(),old
 try{old=JSON.parse(get(session,sessionStorage))}catch{}
 let uid=get(anon)||id();put(anon,uid)
 let s=safe(q.get('utm_source'))||(q.has('yclid')?'yandex':q.has('gclid')?'google':ref||'Прямой')
 d=old&&old.uid===uid&&now-old.zero-old.duration*1000<ttl&&now-old.zero<86400000&&(!q.has('utm_source')||old.source===s)?old:{sid:id(),uid,zero:now,active:0,seq:0,width:innerWidth,device:innerWidth<768?'Телефон':innerWidth<1100?'Планшет':'Компьютер',source:s,ref,events:[],...Object.fromEntries(['medium','campaign','content','term'].map(k=>[k,safe(q.get('utm_'+k))]))}
 mark=touch=now;eng=d.active*1000;awake=!document.hidden&&document.hasFocus();view();send()
}
function view(){
 depth=0;emit('view')
 if(/^house\d$|^plan$|^ready$/.test(pg()))emit('project')
 if(['budget','turn','finance','reserve'].includes(pg()))emit('calc')
 if(['pay','bill'].includes(pg())){let r=summary3();emit(r.open?'start':'result',r.open?'Неполная смета':r.name,r.total)}
 if(['own','search','ready'].includes(pg()))emit('land',pg())
 setTimeout(scrollCheck,350)
}
function scrollCheck(){
 if(!d)return
 let n=Math.min(100,Math.floor((scrollY+innerHeight)*100/document.documentElement.scrollHeight))
 let level=[100,90,75,50,25].find(i=>n>=i)||0
 if(level>depth){depth=level;emit('depth','',level)}
}
function active(){if(!d)return;if(Date.now()-touch>ttl||Date.now()-d.zero>86400000){send();d=null;put(session,null,sessionStorage);start()}count();touch=Date.now()}
for(let k of ['pointerdown','keydown','focus','scroll'])addEventListener(k,active,{passive:true})
addEventListener('blur',count)
addEventListener('scroll',scrollCheck,{passive:true})
document.addEventListener('visibilitychange',()=>{count();if(document.hidden&&d){dirty=true;send()}})
addEventListener('pagehide',()=>{if(d){dirty=true;send()}})
addEventListener('hashchange',()=>{if(d){window.ym?.(114376193,'hit',location.pathname+(location.hash.startsWith('#estimate=')?'#estimate':location.hash));setTimeout(view,80)}})
setInterval(()=>{if(d&&!document.hidden&&Date.now()-lastSent>=14000)send()},5000)
addEventListener('storage',e=>{if(e.key===key||e.key===null){if(get(key)!=='yes')stopMetrics();else start()}})
window.addEventListener('click',e=>{
 if(!d||e.target.closest('#visitConsent'))return
 let a=e.target.closest('button,a,summary,[role=button],label')
 if(!a||a.closest('form, #request, .doc34, .saved34')||a.matches('.saved34'))return
 let href=a.getAttribute('href')||'',label=(a.getAttribute('aria-label')||a.innerText||a.title||'').trim().split('\n')[0].replace(/[←→↓↑]/g,'').trim()
 if(href.startsWith('tel:'))label='Позвонить'
 if(a.closest('#pop')&&!a.closest('.menu34'))label='Диалог'
 let x=Math.round(100*e.clientX/innerWidth),y=Math.round(100*(scrollY+e.clientY)/document.documentElement.scrollHeight)
 emit('click',label||'Элемент',0,{x,y})
 if(href.startsWith('tel:'))emit('tel')
 try{if(href.startsWith('tel:')||href.startsWith('mailto:'))window.ym?.(114376193,'reachGoal','contact_click')}catch{}
 if(/t\.me|wa\.me|max\.ru/.test(href))emit('chat')
 if(/PDF/i.test(label+href))emit('pdf',label)
 if(a.matches('.pick3')&&pg()==='budget')emit('package',label)
 if(/ипотек|от платежа/i.test(label))emit('loan',label)
},true)
window.visitEvent=(...a)=>emit(...a)
document.addEventListener('invalid',e=>{if(e.target.closest('#lead'))emit('invalid',e.target.type==='tel'?'Телефон':'Обязательное поле')},true)
function consent(){
 let el=document.querySelector('#visitConsent')
 el.hidden=false
 el.onclick=e=>{let b=e.target.closest('[data-allow]');if(!b)return
 el.hidden=true;let yes=b.dataset.allow==='yes';put(key,yes?'yes':'no')
 if(yes)start();else{stopMetrics();put(anon,null)}
 }
}
document.body.insertAdjacentHTML('beforeend','<section hidden id="visitConsent" aria-label="Аналитика"><div>Разрешить аналитику сайта?</div><p>Чтобы улучшать расчёт, мы учитываем источник перехода, клики и время на сайте. Без содержимого форм. Решение можно изменить внизу страницы.</p><button data-allow="yes">Разрешить</button><button data-allow="no">Без аналитики</button></section>')
let prefs=document.createElement('button');prefs.textContent='Настройки аналитики';prefs.onclick=consent;document.querySelector('#foot footer').append(prefs)
if(!get(key))consent();else start()
window.visitLink=()=>d&&get(key)==='yes'?{sid:d.sid,utm:[d.source,d.medium,d.campaign,d.content,d.term].filter(Boolean).join(' / ')}:{}
})()
