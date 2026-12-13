/* ফ্রেন্ড ও চ্যাট (Supabase)। login.js-এর পরে লোড হয়। */
(function(){
const C=window.SBCFG;if(!C)return;
const SU=C.SU,SK=C.SK,MEDIA=SU+'/storage/v1/object/public/chat-media/';

/* ---------- স্টাইল ---------- */
const st=document.createElement('style');st.textContent=`
.nav button{position:relative}
.fbd{position:absolute;top:2px;right:calc(50% - 26px);min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#3ddc97;color:#07130d;font-size:11.5px;font-weight:700;line-height:18px;text-align:center;text-shadow:none}
.fbd[hidden]{display:none}
#p-friends .fr{flex:1;display:flex;flex-direction:column;min-height:0;padding:14px;gap:10px;overflow:hidden}
#p-friends h2{margin:0;font-size:18px}
.ftabs{display:flex;gap:6px;flex:none}
.ftabs button{flex:1;position:relative;font:inherit;font-size:14.5px;font-weight:600;color:var(--tx);background:#ffffff08;border:1px solid var(--gb);border-radius:14px;padding:9px 6px;cursor:pointer}
.ftabs button.on{background:var(--grad);color:#fff;border-color:#4a6fd8}
.ftabs .ubd{position:absolute;top:-6px;right:6px}
.flist{flex:1;overflow-y:auto;min-height:0;display:flex;flex-direction:column;gap:8px}
.frow{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;background:#ffffff09;border:1px solid var(--gb)}
.frow.ck{cursor:pointer}
.av{width:44px;height:44px;border-radius:50%;flex:none;display:grid;place-items:center;font-weight:700;font-size:18px;background:var(--grad);color:#fff;box-shadow:inset 0 0 0 1px #4a6fd8;text-shadow:none}
.frow .mid{flex:1;min-width:0}.frow .nm{font-weight:600}
.frow .pv{font-size:13.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.frow .tt{font-size:12px;color:var(--mut);text-align:right}
.frow .btn{padding:8px 12px;font-size:14px;white-space:nowrap;flex:none}
.ubd{min-width:22px;height:22px;padding:0 6px;border-radius:99px;background:#3ddc97;color:#07130d;font-size:12.5px;font-weight:700;display:inline-grid;place-items:center;text-shadow:none}
.fhd{display:flex;align-items:center;gap:10px;flex:none}.fhd .mid{flex:1;min-width:0;font-weight:700;font-size:17px}
.fhd .b{padding:8px 13px}
.fmsg{flex:1;overflow-y:auto;min-height:0;display:flex;flex-direction:column;gap:6px;padding:4px 2px}
.fmsg .m{max-width:82%;padding:8px 12px;word-break:break-word}
.fmsg .mt{font-size:11px;opacity:.7;margin-top:3px;text-align:right}
.fmsg img,.fmsg video{max-width:min(260px,100%);max-height:320px;border-radius:12px;display:block;margin-bottom:4px}
.fdt{align-self:center;font-size:12px;color:var(--mut);padding:2px 12px;border-radius:99px;background:#ffffff0d;margin:6px 0}
.fst{align-self:flex-end;font-size:12px;color:var(--mut);margin-top:-2px}.fst.seen{color:#8affc8}
.fup{flex:none;min-height:18px;font-size:13px;color:var(--mut)}
.fe{color:#ff8a8a;font-weight:600;font-size:14.5px}
.fempty{color:var(--mut);text-align:center;padding:26px 10px;line-height:1.6}
#p-friends input[type=text]{width:100%}
`;document.head.appendChild(st);

/* ---------- হেল্পার ---------- */
const h=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sess=()=>{try{return JSON.parse(LS('g:sess'))}catch(e){return null}};
const jwt=t=>{try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))}catch(e){return null}};
const meId=()=>{const s=sess(),p=s&&s.t&&jwt(s.t);return p&&p.sub||''};
const ini=n=>(String(n||'?').trim()[0]||'?').toUpperCase();
const tm=d=>fmt(d.getHours()*60+d.getMinutes());
const okUrl=u=>typeof u=='string'&&u.startsWith(MEDIA);
const dayLabel=d=>{const n=new Date(),a=new Date(n.getFullYear(),n.getMonth(),n.getDate()),b=new Date(d.getFullYear(),d.getMonth(),d.getDate()),k=Math.round((a-b)/864e5);return k==0?T2('আজ','Today'):k==1?T2('গতকাল','Yesterday'):bd(d.toLocaleDateString('en-GB'))};

/* ---------- নেটওয়ার্ক (টোকেন নিজে নবায়ন হয়) ---------- */
let refreshing=null;
async function token(force){let s=sess();if(!s||!s.t)return null;const p=jwt(s.t);if(!force&&p&&p.exp*1000-Date.now()>60000)return s.t;
if(!refreshing)refreshing=(async()=>{try{const r=await fetch(SU+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{'Content-Type':'application/json',apikey:SK},body:JSON.stringify({refresh_token:s.r})});if(!r.ok)return null;const j=await r.json();s={...s,t:j.access_token,r:j.refresh_token};LS('g:sess',JSON.stringify(s));return s.t}catch(e){return null}finally{refreshing=null}})();
return refreshing}
async function rq(method,path,body,extra,retry){const t=await token();if(!t)throw Object.assign(new Error('login'),{kind:'login'});
const blob=typeof Blob!='undefined'&&body instanceof Blob,hd={apikey:SK,Authorization:'Bearer '+t,...extra};if(body!==undefined&&!blob&&!hd['Content-Type'])hd['Content-Type']='application/json';
let r;try{r=await fetch(SU+path,{method,headers:hd,body:body===undefined?undefined:blob?body:JSON.stringify(body)})}catch(e){throw Object.assign(new Error('net'),{kind:'net'})}
if(r.status==401&&!retry){await token(true);return rq(method,path,body,extra,1)}
if(!r.ok){let j={};try{j=await r.json()}catch(e){}throw Object.assign(new Error(j.message||j.msg||('E'+r.status)),{status:r.status,code:j.code,kind:'api'})}
const tx=await r.text();return tx?JSON.parse(tx):null}
const errTxt=e=>e.kind=='net'?T2('ইন্টারনেট নেই।','No internet.'):e.kind=='login'?T2('আবার লগ ইন করো।','Please log in again.'):(e.code=='PGRST205'||e.code=='42P01'||e.status==404)?T2('ডাটাবেস এখনো সেট করা হয়নি। setup.sql চালাতে হবে।','Database is not set up yet. Run setup.sql.'):e.status==403||e.code=='42501'?T2('অনুমতি নেই (ফ্রেন্ড না হলে মেসেজ যায় না)।','Not allowed (you must be friends).'):T2('কিছু একটা ভুল হয়েছে।','Something went wrong.');

/* ---------- অবস্থা ---------- */
let ME='',MEP=null,P={},FR=[],MS=[],CL={},TH=[],users=[],view='list',tab='chats',cur='',q='',lastSig='',stick=true,busy=0,lastNote=0,baseline=false,qT;
const rel=id=>{const f=FR.find(x=>(x.requester==ME&&x.addressee==id)||(x.addressee==ME&&x.requester==id));return f?{f,mine:f.requester==ME,st:f.status}:null};
const friends=()=>FR.filter(f=>f.status=='accepted').map(f=>f.requester==ME?f.addressee:f.requester);
const incoming=()=>FR.filter(f=>f.status=='pending'&&f.addressee==ME);
const other=m=>m.sender==ME?m.receiver:m.sender;
const unread=id=>MS.filter(m=>m.receiver==ME&&m.sender==id&&!m.seen_at).length;
const pvText=m=>(m.sender==ME?T2('তুমি: ','You: '):'')+(m.media_type=='image'?'📷 '+T2('ছবি','Photo'):m.media_type=='video'?'🎬 '+T2('ভিডিও','Video'):m.body||'');

/* ---------- পাতা ও নেভ বাটন ---------- */
const pg=document.createElement('section');pg.className='pg';pg.id='p-friends';pg.innerHTML='<div class="gl fr" id="fr"></div>';document.querySelector('main').appendChild(pg);
const box=$('fr');
const nav=$('nav'),nb=document.createElement('button');nb.dataset.p='friends';
nb.innerHTML='<span><svg class="ic" viewBox="0 0 24 24"><path d="M16 20v-1.500a3.500 3.500 0 0 0-3.500-3.500h-5A3.500 3.500 0 0 0 4 18.500V20M10 12a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM20 20v-1.500a3.500 3.500 0 0 0-2.500-3.350M15.500 5.200a3.500 3.500 0 0 1 0 6.600"/></svg></span><em></em><i class="fbd" hidden></i>';
nav.insertBefore(nb,nav.querySelector('[data-p=tasks]'));
const nbl=()=>{nb.querySelector('em').textContent=T2('ফ্রেন্ড','Friends')};nbl();
nb.onclick=()=>{show('friends');enter()};
const isOn=()=>pg.classList.contains('on');
function badge(){const n=MS.filter(m=>m.receiver==ME&&!m.seen_at).length+incoming().length,b=nb.querySelector('.fbd');b.hidden=!n;b.textContent=n>99?'99+':n}

/* ---------- ডাটা লোড ---------- */
async function prof(){if(MEP)return MEP;const r=await rq('GET','/rest/v1/profiles?select=id,name&id=eq.'+ME);if(r&&r[0]){MEP=r[0];P[ME]=MEP}return MEP}
async function sync(){
const [fr,ms,cl]=await Promise.all([
rq('GET','/rest/v1/friendships?select=id,requester,addressee,status&or=(requester.eq.'+ME+',addressee.eq.'+ME+')'),
rq('GET','/rest/v1/messages?select=id,sender,receiver,body,media_type,created_at,delivered_at,seen_at&or=(sender.eq.'+ME+',receiver.eq.'+ME+')&order=created_at.desc&limit=300'),
rq('GET','/rest/v1/chat_clears?select=friend_id,cleared_at&user_id=eq.'+ME)]);
FR=fr||[];CL={};(cl||[]).forEach(c=>CL[c.friend_id]=c.cleared_at);
MS=(ms||[]).filter(m=>{const c=CL[other(m)];return !c||Date.parse(m.created_at)>Date.parse(c)});
const need=[...new Set(FR.flatMap(f=>[f.requester,f.addressee]))].filter(i=>!P[i]);
if(need.length){const ps=await rq('GET','/rest/v1/profiles?select=id,name&id=in.('+need.join(',')+')');(ps||[]).forEach(p=>P[p.id]=p)}
const inc=MS.filter(m=>m.receiver==ME);
const und=inc.filter(m=>!m.delivered_at);
if(und.length){const now=new Date().toISOString();rq('PATCH','/rest/v1/messages?receiver=eq.'+ME+'&delivered_at=is.null',{delivered_at:now},{Prefer:'return=minimal'}).catch(()=>{});und.forEach(m=>m.delivered_at=now)}
const top=inc.reduce((a,m)=>Math.max(a,m.id),0);
if(baseline&&top>lastNote){const nm=inc.filter(m=>m.id>lastNote&&!(isOn()&&view=='chat'&&cur==m.sender&&!document.hidden)).sort((a,b)=>b.id-a.id)[0];if(nm&&typeof heard=='function')heard((P[nm.sender]?P[nm.sender].name+': ':'')+pvText(nm).replace(/^.*?: /,''),'💬')}
lastNote=Math.max(lastNote,top);baseline=true;badge()}

/* ---------- দেখানো: তালিকা ---------- */
function shell(){
box.innerHTML=`<h2>${T2('ফ্রেন্ড','Friends')}</h2><div class="ftabs"><button data-t="chats">${T2('চ্যাট','Chats')}</button><button data-t="find">${T2('খোঁজো','Find')}</button><button data-t="req">${T2('অনুরোধ','Requests')}<span class="ubd" id="rqb" hidden></span></button></div>${tab=='find'?`<input type="text" id="fsq" placeholder="${T2('নাম লিখে খোঁজো…','Search by name…')}" autocomplete="off" value="${h(q)}">`:''}<div class="flist" id="fl"></div>`;
box.querySelectorAll('.ftabs button').forEach(b=>{b.classList.toggle('on',b.dataset.t==tab);b.onclick=()=>{tab=b.dataset.t;shell();renderList();if(tab=='find')findUsers()}});
const s=$('fsq');if(s)s.oninput=()=>{q=s.value.trim();clearTimeout(qT);qT=setTimeout(findUsers,300)};
$('fl').onclick=listClick}
function renderList(){const el=$('fl');if(!el)return;
const n=incoming().length,rb=$('rqb');if(rb){rb.hidden=!n;rb.textContent=n}
let html='';
if(tab=='chats'){
const ids=friends().map(id=>{const l=MS.find(m=>other(m)==id);return{id,l}}).sort((a,b)=>(b.l?Date.parse(b.l.created_at):0)-(a.l?Date.parse(a.l.created_at):0));
html=ids.map(({id,l})=>{const p=P[id]||{name:'…'},u=unread(id);return `<div class="frow ck" data-a="chat" data-id="${h(id)}"><div class="av">${h(ini(p.name))}</div><div class="mid"><div class="nm">${h(p.name)}</div><div class="pv">${l?h(pvText(l)):T2('মেসেজ লেখো…','Say hi…')}</div></div><div class="tt">${l?tm(new Date(l.created_at)):''}${u?`<div><span class="ubd">${u}</span></div>`:''}</div></div>`}).join('')||`<div class="fempty">${T2('এখনো কোনো ফ্রেন্ড নেই। “খোঁজো” ট্যাবে গিয়ে ফ্রেন্ড অ্যাড করো।','No friends yet. Open “Find” to add some.')}</div>`}
else if(tab=='find'){
html=users.filter(u=>u.id!=ME).map(u=>{const r=rel(u.id);let act;
if(!r)act=`<button class="b btn" data-a="add" data-id="${h(u.id)}">➕ ${T2('অ্যাড ফ্রেন্ড','Add friend')}</button>`;
else if(r.st=='accepted')act=`<button class="b g btn" data-a="chat" data-id="${h(u.id)}">💬 ${T2('চ্যাট','Chat')}</button>`;
else if(r.mine)act=`<button class="b g btn" data-a="del" data-f="${r.f.id}">${T2('পাঠানো হয়েছে ✕','Sent ✕')}</button>`;
else act=`<button class="b btn" data-a="acc" data-f="${r.f.id}">✔ ${T2('অ্যাকসেপ্ট','Accept')}</button>`;
return `<div class="frow"><div class="av">${h(ini(u.name))}</div><div class="mid"><div class="nm">${h(u.name)}</div></div>${act}</div>`}).join('')||`<div class="fempty">${T2('কাউকে পাওয়া যায়নি।','No one found.')}</div>`}
else{
html=incoming().map(f=>{const p=P[f.requester]||{name:'…'};return `<div class="frow"><div class="av">${h(ini(p.name))}</div><div class="mid"><div class="nm">${h(p.name)}</div><div class="pv">${T2('ফ্রেন্ড হতে চায়','wants to be friends')}</div></div><button class="b btn" data-a="acc" data-f="${f.id}">✔</button><button class="b g btn" data-a="del" data-f="${f.id}">✕</button></div>`}).join('')||`<div class="fempty">${T2('কোনো নতুন অনুরোধ নেই।','No new requests.')}</div>`}
if(el._h!==html){el._h=html;el.innerHTML=html}}
async function findUsers(){try{let u='/rest/v1/profiles?select=id,name,created_at&order=created_at.desc&limit=50';if(q)u+='&name=ilike.*'+encodeURIComponent(q.replace(/[*%,()]/g,' '))+'*';users=await rq('GET',u)||[];users.forEach(x=>P[x.id]=x);renderList()}catch(e){const el=$('fl');if(el)el.innerHTML=`<div class="fe">${h(errTxt(e))}</div>`}}
async function listClick(ev){const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
try{
if(a=='chat'){openChat(b.dataset.id);return}
if(a=='add'){b.disabled=true;await rq('POST','/rest/v1/friendships',{requester:ME,addressee:b.dataset.id},{Prefer:'return=minimal'})}
else if(a=='acc'){b.disabled=true;await rq('PATCH','/rest/v1/friendships?id=eq.'+b.dataset.f,{status:'accepted'},{Prefer:'return=minimal'})}
else if(a=='del'){b.disabled=true;await rq('DELETE','/rest/v1/friendships?id=eq.'+b.dataset.f,undefined,{Prefer:'return=minimal'})}
await sync();renderList()}catch(e){const el=$('fl');if(el)el.insertAdjacentHTML('afterbegin',`<div class="fe">${h(errTxt(e))}</div>`);setTimeout(()=>{try{sync().then(renderList)}catch(x){}},1500)}}

/* ---------- দেখানো: চ্যাট ---------- */
function openChat(id){cur=id;view='chat';TH=[];lastSig='';stick=true;
const p=P[id]||{name:'…'};
box.innerHTML=`<div class="fhd"><button class="b g" id="fbk" aria-label="back">←</button><div class="av">${h(ini(p.name))}</div><div class="mid">${h(p.name)}</div><button class="b g" id="fdl" title="${T2('চ্যাট মুছো','Delete chat')}">🗑</button></div><div class="fmsg" id="fmsg"></div><div class="fup" id="fup"></div><div class="ib"><button class="rb at" id="fat" aria-label="attach">📎</button><input type="file" id="ffl" accept="image/*,video/*" multiple hidden><input type="text" id="ftx" placeholder="${T2('মেসেজ লেখো…','Message…')}" autocomplete="off" maxlength="4000"><button class="b" id="fsd">${T2('পাঠাও','Send')}</button></div>`;
$('fbk').onclick=()=>{view='list';cur='';shell();renderList();sync().then(renderList).catch(()=>{})};
$('fdl').onclick=delChat;$('fat').onclick=()=>$('ffl').click();
$('ffl').onchange=async e=>{const fs=[...e.target.files];e.target.value='';for(const f of fs)await sendMedia(f)};
$('fsd').onclick=sendText;$('ftx').onkeydown=e=>{if(e.key=='Enter')sendText()};
$('fmsg').onscroll=()=>{const el=$('fmsg');stick=el.scrollHeight-el.scrollTop-el.clientHeight<80};
loadThread().catch(e=>fup(errTxt(e)))}
const fup=t=>{const e=$('fup');if(e)e.textContent=t||''};
function drawThread(force){const el=$('fmsg');if(!el)return;
const sig=TH.map(m=>m.id+(m.seen_at?'s':m.delivered_at?'d':'')).join(',');if(!force&&sig==lastSig)return;lastSig=sig;
let html='',day='',lastMine=-1;TH.forEach((m,i)=>{if(m.sender==ME)lastMine=i});
if(!TH.length)html=`<div class="fempty">${T2('এখনো কোনো মেসেজ নেই। প্রথম মেসেজটা পাঠাও!','No messages yet. Say hi!')}</div>`;
TH.forEach((m,i)=>{const d=new Date(m.created_at),dk=d.toDateString();if(dk!=day){day=dk;html+=`<div class="fdt">${h(dayLabel(d))}</div>`}
const mine=m.sender==ME;let inn='';
if(okUrl(m.media_url)){inn+=m.media_type=='video'?`<video src="${h(m.media_url)}" controls preload="metadata" playsinline></video>`:`<a href="${h(m.media_url)}" target="_blank" rel="noopener"><img src="${h(m.media_url)}" loading="lazy" alt=""></a>`}
if(m.body)inn+=`<div>${h(m.body)}</div>`;
inn+=`<div class="mt">${tm(d)}</div>`;
html+=`<div class="m ${mine?'u':'a'}">${inn}</div>`;
if(mine&&i==lastMine)html+=`<div class="fst ${m.seen_at?'seen':''}">${m.seen_at?T2('✓✓ Seen · দেখেছে','✓✓ Seen'):m.delivered_at?T2('✓✓ Delivered · পৌঁছেছে','✓✓ Delivered'):T2('✓ Sent · পাঠানো হয়েছে','✓ Sent')}</div>`});
el.innerHTML=html;if(stick)el.scrollTop=el.scrollHeight}
async function loadThread(){if(!cur||view!='chat')return;const id=cur,c=CL[id];
let u='/rest/v1/messages?select=id,sender,receiver,body,media_url,media_type,created_at,delivered_at,seen_at&or=(and(sender.eq.'+ME+',receiver.eq.'+id+'),and(sender.eq.'+id+',receiver.eq.'+ME+'))&order=created_at.desc&limit=300';
if(c)u+='&created_at=gt.'+encodeURIComponent(c);
const r=await rq('GET',u);if(view!='chat'||cur!=id)return;TH=(r||[]).reverse();drawThread();seenNow().catch(()=>{})}
async function seenNow(){if(!isOn()||document.hidden||view!='chat')return;const un=TH.filter(m=>m.receiver==ME&&!m.seen_at);if(!un.length)return;
const now=new Date().toISOString();await rq('PATCH','/rest/v1/messages?receiver=eq.'+ME+'&sender=eq.'+cur+'&seen_at=is.null',{seen_at:now,delivered_at:now},{Prefer:'return=minimal'});
un.forEach(m=>{m.seen_at=now});MS.forEach(m=>{if(m.receiver==ME&&m.sender==cur&&!m.seen_at)m.seen_at=now});badge()}
async function sendText(){const inp=$('ftx');if(!inp)return;const t=inp.value.trim();if(!t)return;inp.value='';stick=true;fup('');
try{await rq('POST','/rest/v1/messages',{sender:ME,receiver:cur,body:t.slice(0,4000)},{Prefer:'return=minimal'});await loadThread()}catch(e){inp.value=t;fup(errTxt(e))}}
function shrink(f){return new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{const s=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error('img')),'image/jpeg',.82)};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('img'))};im.src=u})}
async function sendMedia(f){const isI=f.type.startsWith('image/'),isV=f.type.startsWith('video/');
if(!isI&&!isV){fup(T2('শুধু ছবি বা ভিডিও পাঠানো যায়।','Only photos and videos can be sent.'));return}
if(isV&&f.size>45*1048576){fup(T2('ভিডিও ৪৫ MB-এর বেশি হলে পাঠানো যায় না।','Videos over 45 MB cannot be sent.'));return}
fup(T2('পাঠানো হচ্ছে…','Sending…'));stick=true;
try{let blob=f,ext='jpg';if(isI)blob=await shrink(f);else ext=((f.name.split('.').pop()||'mp4').toLowerCase().replace(/[^a-z0-9]/g,'')||'mp4').slice(0,5);
const path=ME+'/'+(crypto.randomUUID?crypto.randomUUID():Date.now()+''+Math.random().toString(36).slice(2))+'.'+ext;
await rq('POST','/storage/v1/object/chat-media/'+path,blob,{'Content-Type':isI?'image/jpeg':(f.type||'video/mp4')});
await rq('POST','/rest/v1/messages',{sender:ME,receiver:cur,media_url:MEDIA+path,media_type:isI?'image':'video'},{Prefer:'return=minimal'});
fup('');await loadThread()}catch(e){fup(e.message=='img'?T2('এই ছবি পড়া যায়নি।','Could not read this image.'):errTxt(e))}}
async function delChat(){if(!confirm(T2('এই চ্যাট তোমার দিক থেকে মুছে ফেলবে? অন্যজনের কাছে থেকে যাবে।','Delete this chat from your side? The other person keeps it.')))return;
try{await rq('POST','/rest/v1/rpc/clear_chat',{f:cur});await sync();TH=[];drawThread(true)}catch(e){fup(errTxt(e))}}

/* ---------- নাম দেওয়া (প্রথমবার) ---------- */
function askName(msg){const s=sess(),def=((s&&s.e||'').split('@')[0]||'').slice(0,30);
box.innerHTML=`<h2>${T2('তোমার নাম দাও','Choose your name')}</h2><div class="mut">${T2('ফ্রেন্ডরা এই নামেই তোমাকে খুঁজবে।','Friends will find you by this name.')}</div><input type="text" id="fnm" maxlength="30" value="${h(def)}"><button class="b" id="fns" style="align-self:flex-start">${T2('সেভ করো','Save')}</button><div class="fe" id="fne">${h(msg||'')}</div>`;
$('fns').onclick=async()=>{const n=$('fnm').value.trim();if(!n){$('fne').textContent=T2('নাম লেখো।','Enter a name.');return}
try{await rq('POST','/rest/v1/profiles',{id:ME,name:n},{Prefer:'return=minimal'});MEP={id:ME,name:n};P[ME]=MEP;enter()}catch(e){$('fne').textContent=errTxt(e)}}}

/* ---------- ঢোকা ---------- */
async function enter(){ME=meId();nbl();
if(!ME){box.innerHTML=`<div class="fempty">${T2('আগে লগ ইন করো।','Please log in first.')}</div>`;return}
if(view=='chat'&&cur&&MEP){openChat(cur);return}
try{if(!MEP)await prof()}catch(e){box.innerHTML=`<div class="fe">${h(errTxt(e))}</div>`;return}
if(!MEP){askName();return}
view='list';shell();renderList();
try{await sync();renderList();if(tab=='find')findUsers()}catch(e){const el=$('fl');if(el)el.innerHTML=`<div class="fe">${h(errTxt(e))}</div>`}}

/* ---------- ব্যাকগ্রাউন্ড চেক ---------- */
async function bg(){ME=meId();if(!ME||busy)return;busy=1;
try{if(!MEP)await prof();if(MEP){await sync();if(isOn()&&view=='list')renderList()}}catch(e){}finally{busy=0}}
setInterval(()=>{if(isOn()&&view=='chat'&&!document.hidden)loadThread().catch(()=>{})},2500);
setInterval(bg,9000);setTimeout(bg,3000);
addEventListener('visibilitychange',()=>{if(!document.hidden){bg();if(isOn()&&view=='chat')loadThread().catch(()=>{})}});
setInterval(nbl,3000);
})();
