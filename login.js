/* লগ ইন + OTP + API key ধাপ (Supabase ইমেইল OTP)
   শুধু নিচের দুটো লাইন বদলাতে হবে */
(function(){
const SU='https://mlpvxdlgdudgxugodyos.supabase.co';
const SK='sb_publishable_BYgxeotApT4G6g5mIa3dkQ_S6GbZw3Y';

if(/^YOUR_/.test(SU)||/^YOUR_/.test(SK)){console.warn('login.js: Supabase URL/key বসানো হয়নি, লগ ইন বন্ধ আছে');return}

window.SBCFG={SU,SK};

/* ---------- নতুন ভার্সনে সব পুরোনো ডাটা একবার মুছে নতুন করে শুরু ---------- */
const RESET='r1'; // আবার সবার ডাটা মুছতে চাইলে এটা বদলে r2, r3 করো
try{if(localStorage.getItem('g:reset')!==RESET){localStorage.clear();localStorage.setItem('g:reset',RESET);location.reload();return}}catch(e){}

/* ---------- স্টাইল ---------- */
const st=document.createElement('style');st.textContent=`
#au[hidden]{display:none!important}
#au{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:16px;overflow:auto;text-shadow:none;background:radial-gradient(90vw 60vh at 50% -10%,#1f2d66,#070916 72%)}
.auc{width:min(430px,100%);padding:26px 22px 22px;border-radius:26px;background:#10142b;border:1px solid #ffffff1c;box-shadow:0 30px 80px #000b}
.auc h2{margin:0 0 4px;font-size:23px}.auc p{margin:0 0 16px;color:#a9aecb;font-size:15px;line-height:1.5}
.auc .tabs{display:flex;gap:6px;padding:5px;border-radius:16px;background:#05071288;margin-bottom:18px}
.auc .tabs button{flex:1;font:inherit;font-weight:600;font-size:15px;color:#a9aecb;background:transparent;border:0;border-radius:12px;padding:10px;cursor:pointer}
.auc .tabs button.on{background:#1e3a8a;color:#fff;box-shadow:inset 0 0 0 1px #4a6fd8}
.auc label{display:block;margin:12px 0 6px;font-weight:600;font-size:15px}
.auc input[type=text],.auc input[type=password]{width:100%}
.auc .go{width:100%;margin-top:18px;padding:13px;font-size:16px}
.auc .go:disabled{opacity:.5;cursor:default}
.auc .er{min-height:22px;margin-top:12px;color:#ff8a8a;font-size:14.5px;font-weight:600}
.auc .ln{background:none;border:0;color:#c4c8ff;font:inherit;font-size:14.5px;cursor:pointer;padding:6px 0;text-decoration:underline}
.otpw{position:relative;height:170px;margin:6px 0 2px}
.otpw input{position:absolute;width:44px;height:54px;padding:0;text-align:center;font:inherit;font-size:24px;font-weight:700;color:#fff;background:#05071299;border:1.5px solid #ffffff2e;border-radius:12px;outline:0;transition:border-color .2s,background .2s,box-shadow .2s}
.otpw input:focus{border-color:#4a6fd8;box-shadow:0 0 0 3px #4a6fd844}
.otpw.busy input{border-color:#4a6fd8;background:#1e3a8a55;box-shadow:0 0 14px #4a6fd888;color:transparent}
.otpw.ok input{border-color:#3ddc97;background:#3ddc9722;box-shadow:0 0 14px #3ddc9788;color:#fff}
.otpw.bad input{border-color:#ff6b6b;animation:ushake .4s}
@keyframes ushake{0%,100%{translate:0}25%{translate:-7px}75%{translate:7px}}
.kr{padding:13px 14px;margin-top:10px;border-radius:16px;background:#ffffff08;border:1px solid #ffffff1c}
.kr.ok{border-color:#3ddc97}
.kr .h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.kr .h b{font-size:16px}
.kr .h a{margin-left:auto;font-size:14px;font-weight:600}
.kr .rq{font-size:12.5px;color:#ffd9b8}
.kr .f{display:flex;gap:8px;margin-top:9px}.kr .f input{flex:1;min-width:0}.kr .f button{padding:9px 14px;flex:none}
.kr .s{min-height:20px;margin-top:6px;font-size:14px;font-weight:600}
@media(prefers-reduced-motion:reduce){.otpw input{transition:none}}
`;document.head.appendChild(st);

const au=document.createElement('div');au.id='au';au.hidden=true;document.body.appendChild(au);
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const allKeys=()=>PV.every(p=>!!LS(p.store));
const sess=()=>{try{return JSON.parse(LS('g:sess'))}catch(e){return null}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- Supabase ---------- */
const BN={'Invalid login credentials':'Gmail বা পাসওয়ার্ড ভুল।','Token has expired or is invalid':'কোড ভুল অথবা মেয়াদ শেষ।','User already registered':'এই Gmail দিয়ে অ্যাকাউন্ট আছে। লগ ইন করো।','Email not confirmed':'এই Gmail এখনো কনফার্ম হয়নি।','Signups not allowed for otp':'এই Gmail দিয়ে অ্যাকাউন্ট নেই। আগে অ্যাকাউন্ট খোলো।'};
async function api(p,b){let r,j={};try{r=await fetch(SU+'/auth/v1/'+p,{method:'POST',headers:{'Content-Type':'application/json',apikey:SK},body:JSON.stringify(b)})}catch(e){throw new Error('ইন্টারনেট নেই বা সংযোগ হচ্ছে না।')}
try{j=await r.json()}catch(e){}
if(!r.ok){const m=j.msg||j.error_description||j.message||j.error||('Error '+r.status);if(/rate limit|too many|seconds/i.test(m))throw new Error('অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পরে আবার করো।');if(/at least \d+ char|weak/i.test(m))throw new Error('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দাও।');throw new Error(BN[m]||m)}return j}

/* ---------- ধাপ ১: Gmail + পাসওয়ার্ড ---------- */
let mode='in';
function viewAuth(msg){au.hidden=false;
au.innerHTML=`<div class="auc"><h2>${mode=='in'?'লগ ইন':'অ্যাকাউন্ট খোলো'}</h2><p>${mode=='in'?'Gmail আর পাসওয়ার্ড দাও। তারপর Gmail-এ একটা কোড যাবে।':'Gmail আর নতুন পাসওয়ার্ড দাও। তারপর Gmail-এ একটা কোড যাবে।'}</p>
<div class="tabs"><button class="${mode=='in'?'on':''}" data-m="in">লগ ইন</button><button class="${mode=='up'?'on':''}" data-m="up">অ্যাকাউন্ট খোলো</button></div>
<label>Gmail</label><input type="text" id="ae" inputmode="email" autocomplete="email" autocapitalize="off" placeholder="name@gmail.com">
<label>পাসওয়ার্ড</label><input type="password" id="ap" autocomplete="${mode=='in'?'current-password':'new-password'}" placeholder="কমপক্ষে ৬ অক্ষর">
<div class="er" id="aer">${E(msg||'')}</div><button class="b go" id="ago">${mode=='in'?'কোড পাঠাও':'অ্যাকাউন্ট খুলে কোড পাঠাও'}</button></div>`;
au.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;viewAuth()});
const go=async()=>{const e=$('ae').value.trim().toLowerCase(),p=$('ap').value;
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)){$('aer').textContent='সঠিক Gmail লেখো।';return}
if(p.length<6){$('aer').textContent='পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দাও।';return}
const bt=$('ago');bt.disabled=true;$('aer').textContent='';
try{
if(mode=='up'){const j=await api('signup',{email:e,password:p});if(j.user&&Array.isArray(j.user.identities)&&!j.user.identities.length)throw new Error('এই Gmail দিয়ে অ্যাকাউন্ট আছে। লগ ইন করো।');viewOtp(e,'signup')}
else{try{await api('token?grant_type=password',{email:e,password:p})}catch(x){if(/কনফার্ম হয়নি/.test(x.message)){await api('resend',{type:'signup',email:e});viewOtp(e,'signup');return}throw x}
await api('otp',{email:e,create_user:false});viewOtp(e,'email')}
}catch(x){bt.disabled=false;$('aer').textContent=x.message}};
$('ago').onclick=go;$('ap').onkeydown=x=>{if(x.key=='Enter')go()}}

/* ---------- ধাপ ২: OTP (বাক্সগুলো আয়তাকার পথে ঘুরে ভেরিফাই হয়) ---------- */
function viewOtp(email,type){
au.innerHTML=`<div class="auc"><h2>কোড দাও</h2><p>${E(email)} ঠিকানায় একটা কোড পাঠানো হয়েছে। কোডটা নিচে লেখো।</p>
<div class="otpw" id="ow">${[0,1,2,3,4,5,6,7].map(i=>`<input inputmode="numeric" autocomplete="${i?'off':'one-time-code'}" maxlength="${i?1:8}" data-i="${i}" ${i>5?'hidden':''} aria-label="অঙ্ক ${i+1}">`).join('')}</div>
<div class="er" id="oer"></div><div style="display:flex;justify-content:space-between;flex-wrap:wrap"><button class="ln" id="orb">আবার কোড পাঠাও</button><button class="ln" id="obk">← পেছনে</button></div></div>`;
const W=$('ow'),bx=[...W.querySelectorAll('input')].slice(0,6);let busy=false,k=0,kt=0,tm=0,last=0,raf=0;
const bw=44,bh=54,gap=8;
const pos=(i)=>{const w=W.clientWidth,h=W.clientHeight,rowW=6*bw+5*gap,rx=(w-rowW)/2+i*(bw+gap),ry=(h-bh)/2,pw=w-bw,ph=h-bh,per=2*(pw+ph);let s=(((i/6+tm*.32)%1)+1)%1*per,x,y;
if(s<pw){x=s;y=0}else if((s-=pw)<ph){x=pw;y=s}else if((s-=ph)<pw){x=pw-s;y=ph}else{s-=pw;x=0;y=ph-s}
return[rx+(x-rx)*k,ry+(y-ry)*k]};
const draw=()=>bx.forEach((b,i)=>{const[x,y]=pos(i);b.style.left=x+'px';b.style.top=y+'px'});
const loop=t=>{const dt=Math.min(.05,(t-last)/1000||0);last=t;k+=(kt-k)*Math.min(1,dt*9);if(Math.abs(kt-k)<.002)k=kt;if(k>0.02)tm+=dt;draw();if(kt>0||k>0)raf=requestAnimationFrame(loop);else raf=0};
const kick=()=>{last=performance.now();if(!raf)raf=requestAnimationFrame(loop)};
draw();addEventListener('resize',draw);
const code=()=>bx.map(b=>b.value).join('');
async function check(){if(busy)return;const c=code();if(c.length<6)return;busy=true;W.classList.remove('bad');W.classList.add('busy');bx.forEach(b=>b.disabled=true);kt=1;kick();$('oer').textContent='';
let res,err;const t0=Date.now();
try{res=await api('verify',{type,email,token:c})}catch(x){err=x}
const rest=2200-(Date.now()-t0);if(rest>0)await wait(rest);
kt=0;await wait(450);W.classList.remove('busy');
if(err||!res||!res.access_token){W.classList.add('bad');bx.forEach(b=>{b.disabled=false;b.value=''});$('oer').textContent=err?err.message:'কোড মেলেনি।';bx[0].focus();busy=false;return}
W.classList.add('ok');$('oer').style.color='#8affc8';$('oer').textContent='✔ ভেরিফাই হয়েছে';
LS('g:sess',JSON.stringify({e:email,t:res.access_token,r:res.refresh_token}));await wait(900);removeEventListener('resize',draw);after()}
bx.forEach((b,i)=>{
b.oninput=()=>{b.value=b.value.replace(/\D/g,'');if(i==0&&b.value.length>1){const d=b.value.replace(/\D/g,'').slice(0,6).split('');bx.forEach((x,j)=>x.value=d[j]||'');bx[Math.min(d.length,5)].focus();check();return}
if(b.value&&i<5)bx[i+1].focus();check()};
b.onkeydown=x=>{if(x.key=='Backspace'&&!b.value&&i>0)bx[i-1].focus()};
b.onpaste=x=>{const d=(x.clipboardData.getData('text')||'').replace(/\D/g,'').slice(0,6);if(!d)return;x.preventDefault();bx.forEach((y,j)=>y.value=d[j]||'');bx[Math.min(d.length,5)].focus();check()}});
bx[0].maxLength=6;bx[0].focus();
$('obk').onclick=()=>{cancelAnimationFrame(raf);removeEventListener('resize',draw);viewAuth()};
$('orb').onclick=async()=>{const b=$('orb');b.disabled=true;$('oer').style.color='';$('oer').textContent='';try{await(type=='signup'?api('resend',{type:'signup',email}):api('otp',{email,create_user:false}));$('oer').style.color='#8affc8';$('oer').textContent='নতুন কোড পাঠানো হয়েছে।'}catch(x){$('oer').textContent=x.message}setTimeout(()=>b.disabled=false,30000)}}

/* ---------- ধাপ ৩: API key ---------- */
const bear=k=>({headers:{Authorization:'Bearer '+k}});
const PV=[
{id:'gem',n:'Gemini',lk:'https://aistudio.google.com/apikey',store:'g:key',req:1,test:k=>fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1',{headers:{'x-goog-api-key':k}})},
{id:'groq',n:'Groq',lk:'https://console.groq.com/keys',store:'g:k_groq',test:k=>fetch('https://api.groq.com/openai/v1/models',bear(k))},
{id:'or',n:'OpenRouter',lk:'https://openrouter.ai/keys',store:'g:k_or',test:k=>fetch('https://openrouter.ai/api/v1/auth/key',bear(k))}];
function viewKeys(){au.hidden=false;
au.innerHTML=`<div class="auc"><h2>AI key দাও</h2><p>নিচের লিংকে চাপলে ব্রাউজারে ফ্রি key-এর পাতা খুলবে। key কপি করে এখানে বসাও, তারপর কনফার্ম চাপো। key শুধু এই ডিভাইসে থাকে।</p>
${PV.map(p=>{const has=!!LS(p.store);return `<div class="kr ${has?'ok':''}" id="kr-${p.id}"><div class="h"><b>${p.n}</b><span class="rq">দরকার</span><a href="${p.lk}" target="_blank" rel="noopener">ফ্রি key নাও ↗</a></div>
<div class="f"><input type="password" autocomplete="off" placeholder="${has?'সেভ করা আছে':'key এখানে পেস্ট করো'}"><button class="b g">কনফার্ম</button></div><div class="s" style="color:${has?'#8affc8':''}">${has?'✔ সেভ করা আছে':''}</div></div>`}).join('')}
<div class="er" id="kct" style="color:#a9aecb"></div><button class="b go" id="kgo" disabled>অ্যাপে ঢোকো</button></div>`;
PV.forEach(p=>{const r=$('kr-'+p.id),inp=r.querySelector('input'),bt=r.querySelector('button'),s=r.querySelector('.s');
bt.onclick=async()=>{const v=inp.value.trim();if(!v){s.style.color='#ff8a8a';s.textContent='আগে key পেস্ট করো।';return}
bt.disabled=true;s.style.color='#a9aecb';s.textContent='যাচাই হচ্ছে…';
try{const rs=await p.test(v);if(!rs.ok)throw new Error('key ঠিক নেই');LS(p.store,v);if(p.id=='gem'){S.key=v;$('k1').value=v}else{const q=document.querySelectorAll('.pane[data-s=key] input[type=password]');q.forEach(x=>{if(x!==$('k1')&&x.parentNode.textContent.includes(p.n))x.value=v})}
r.classList.add('ok');s.style.color='#8affc8';s.textContent='✔ কনফার্ম হয়েছে';inp.value='';inp.placeholder='সেভ করা আছে';netUI();kst()}
catch(e){r.classList.remove('ok');s.style.color='#ff8a8a';s.textContent=e.message=='key ঠিক নেই'?'✖ key ঠিক নেই, আবার দেখো।':'✖ যাচাই হয়নি, ইন্টারনেট দেখো।'}
bt.disabled=false};
inp.onkeydown=x=>{if(x.key=='Enter')bt.click()}});
const kst=()=>{const n=PV.filter(p=>LS(p.store)).length;$('kgo').disabled=n<PV.length;$('kct').textContent=n<PV.length?`${n}/${PV.length} টা কনফার্ম হয়েছে। সবগুলো হলে অ্যাপে ঢুকতে পারবে।`:'সবগুলো কনফার্ম হয়েছে ✔'};kst();
$('kgo').onclick=()=>{au.hidden=true;au.innerHTML='';netUI()}}

function after(){allKeys()?(au.hidden=true,au.innerHTML='',netUI()):viewKeys()}

/* ---------- সেটিংসে লগ আউট / লগ ইন / key বদল ---------- */
(function(){const pane=document.querySelector('.pane[data-s=me]');if(!pane)return;const d=document.createElement('div');
d.innerHTML='<label style="margin:0 0 6px;display:block;font-weight:600">অ্যাকাউন্ট</label><div class="mut" id="lgm" style="margin-bottom:10px"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="b" id="lgo"></button><button class="b g" id="lgk">🔑 key বদলাও</button></div>';pane.insertBefore(d,pane.firstChild);
const paint=()=>{const s=sess();$('lgm').textContent=s?'লগ ইন আছে: '+s.e:'লগ ইন করা নেই';$('lgo').textContent=s?'লগ আউট':'লগ ইন / অ্যাকাউন্ট খোলো';$('lgk').style.display=s?'':'none'};paint();setInterval(paint,2000);
$('lgk').onclick=viewKeys;
$('lgo').onclick=()=>{if(sess()){LS('g:sess','');location.reload()}else viewAuth()}})();

/* ---------- শুরু ---------- */
if(!sess())viewAuth();else if(!allKeys())viewKeys();
})();
