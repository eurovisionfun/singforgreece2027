/* Shared space: everyone sees the same list, live. Only one person at a time can change the same thing.
   Texts and small photos go to the database, finished clips to its storage; nothing else leaves the device. */
const Share=(()=>{
const cfg=window.EVF_CONFIG||null,K='evf-share-v1';
const S={on:false,ready:false,token:'',topic:'',name:'',client:'',rev:0,log:0,srv:{},sets:{},locks:[],people:[],lines:[],live:new Set(),mine:new Set(),online:true};
let sb=null,chan=null,rt=false,pulling=null,again=false,pushing=null,pushT=0,pollT=0,lastKey=0;
const J=JSON.stringify,FIELDS=['name','song','tags','semi','so','ord','pos'],SETS=()=>{const o={look:{hue:st.hue,bd:st.bd,nums:st.nums,tag:st.tag,pm:st.pm}};for(const k in st.tx)o['tx.'+k]={title:st.tx[k].title,sub:st.tx[k].sub};for(const k in st.cap)o['cap.'+k]=st.cap[k];return o;};
function mem(){try{localStorage.setItem(K,J({token:S.token,topic:S.topic,name:S.name,client:S.client,rev:S.rev,srv:S.srv,sets:S.sets}));}catch(e){}}
function recall(){try{const o=JSON.parse(localStorage.getItem(K)||'null');if(o)Object.assign(S,o);}catch(e){}if(!S.client)S.client='c'+(crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now().toString(36));}
async function rpc(fn,args){const r=await fetch(`${cfg.url}/rest/v1/rpc/${fn}`,{method:'POST',headers:{'Content-Type':'application/json',apikey:cfg.key,...(cfg.key.startsWith('ey')?{Authorization:'Bearer '+cfg.key}:{})},body:J(args||{})});
  const t=await r.text();let o=null;try{o=t?JSON.parse(t):null;}catch(e){}if(!r.ok){const e=new Error(o&&o.message||'http '+r.status);e.status=r.status;throw e;}return o;}
const call=(fn,a)=>rpc(fn,{p_token:S.token,...a});
function fail(e){if(/evf_auth/.test(e.message)){S.token='';S.ready=false;mem();gate('Ο κωδικός της ομάδας άλλαξε ή η σύνδεσή σου έληξε. Συνδέσου ξανά.');return;}
  if(/evf_full/.test(e.message))toast('Η κοινή λίστα χωράει μέχρι 30 καλλιτέχνες.');else if(!e.status||e.status>=500){if(S.online){S.online=false;head();toast('Χάθηκε η σύνδεση με την ομάδα. Μπορείς να συνεχίσεις κανονικά και οι αλλαγές σου θα σταλούν μόλις επανέλθει.');}}else console.error(e);}

/* ---------- who holds what ---------- */
const other=k=>S.locks.find(l=>l.key===k&&l.client!==S.client);
function holder(k){const l=S.on&&other(k);return l?l.name:'';}
const timers=new Map();
async function claim(k,brief){if(!S.on)return true;if(other(k))return false;const had=S.mine.has(k);S.mine.add(k);
  if(brief){clearTimeout(timers.get(k));timers.set(k,setTimeout(()=>free(k),4000));if(had)return true;}
  try{const r=await call('evf_lock',{p_key:k});if(!r.ok){S.mine.delete(k);S.locks=S.locks.filter(l=>l.key!==k).concat({key:k,client:'?',name:r.name});paint();return false;}cast({t:'lock',k,on:true});return true;}
  catch(e){fail(e);return true;}}
async function free(k){if(!S.on||!S.mine.has(k))return;clearTimeout(timers.get(k));timers.delete(k);await push();S.mine.delete(k);try{await call('evf_lock',{p_key:k,p_on:false});}catch(e){fail(e);}cast({t:'lock',k,on:false});}
setInterval(()=>{if(!S.on||!S.ready)return;const el=document.activeElement,k=el&&keyOf(el);if(k&&S.mine.has(k)&&Date.now()-lastKey>90000)el.blur();S.mine.forEach(k=>call('evf_lock',{p_key:k}).then(r=>{if(!r.ok)S.mine.delete(k);}).catch(fail));},7000);
function keyOf(el){const b=el.closest&&el.closest('[data-lock]');return b?b.dataset.lock:'';}
document.addEventListener('focusin',async e=>{if(!S.on||!/INPUT|TEXTAREA/.test(e.target.tagName)||/checkbox|range|file/.test(e.target.type))return;const k=keyOf(e.target);if(!k)return;lastKey=Date.now();
  if(!await claim(k)){toast(`Αυτό το πεδίο το επεξεργάζεται τώρα: ${holder(k)}`);e.target.blur();restore(k);}});
document.addEventListener('focusout',e=>{if(!S.on)return;const k=keyOf(e.target);if(!k||!S.mine.has(k))return;setTimeout(()=>{const a=document.activeElement;if(a&&keyOf(a)===k)return;free(k);},60);});
document.addEventListener('input',()=>{lastKey=Date.now();},true);

/* ---------- live messages ---------- */
function cast(m){if(chan&&rt)chan.send({type:'broadcast',event:'m',payload:{...m,c:S.client,n:S.name}});}
let typeT=0,typeQ=null;function typing(k,f,v){if(!S.on)return;typeQ={t:'type',k,f,v};if(typeT)return;typeT=setTimeout(()=>{typeT=0;if(typeQ)cast(typeQ);typeQ=null;},110);}
function hear(m){if(!m||m.c===S.client)return;
  if(m.t==='rev'){pull();return;}
  if(m.t==='lock'){S.locks=S.locks.filter(l=>l.key!==m.k);if(m.on)S.locks.push({key:m.k,client:m.c,name:m.n});paint();if(!m.on)pull().then(changed);return;}
  if(m.t==='type'){if(S.mine.has(m.k))return;if(!other(m.k)){S.locks.push({key:m.k,client:m.c,name:m.n});paint();}const v=String(m.v).slice(0,2000);
    const a=st.artists.find(a=>a.id===m.k);if(a){if(m.f==='name'||m.f==='song')a[m.f]=v;else if(/^tag\./.test(m.f))a.tags={...a.tags,[m.f.slice(4)]:v};S.live.add(m.k);}
    else if(m.k.startsWith('tx.')&&st.tx[m.k.slice(3)]){st.tx[m.k.slice(3)][m.f==='sub'?'sub':'title']=v;S.live.add(m.k);}else if(m.k.startsWith('cap.')){st.cap[m.k.slice(4)]=v;S.live.add(m.k);}else return;
    fresh();}}
async function live(){try{if(!window.supabase)await loadScript(new URL('supabase.js',location.href).href);sb=sb||window.supabase.createClient(cfg.url,cfg.key,{auth:{persistSession:false,autoRefreshToken:false}});
    if(chan)sb.removeChannel(chan);chan=sb.channel('evf-'+S.topic,{config:{broadcast:{self:false,ack:false}}});chan.on('broadcast',{event:'m'},x=>hear(x.payload)).subscribe(s=>{rt=s==='SUBSCRIBED';if(rt)pull();plan();});}catch(e){console.warn('live',e);}}
function plan(){clearTimeout(pollT);if(!S.on)return;pollT=setTimeout(async()=>{if(!document.hidden||S.mine.size){await pull();changed();}plan();},!S.online?5000:rt?9000:2500);}
document.addEventListener('visibilitychange',()=>{if(!S.on)return;if(document.hidden)push();else pull();});addEventListener('online',()=>S.on&&pull());

/* ---------- compare, send, receive ---------- */
const r3=q=>({z:+q.z.toFixed(3),ox:+q.ox.toFixed(4),oy:+q.oy.toFixed(4)});
function posOf(a){return a.p?{g:r3(a.p.g),c:r3(a.p.c),v:r3(a.p.v),x:r3(a.p.x),...(a.p.n?{n:a.p.n}:{})}:a.pos0||{};}
function row(a,i){return{name:a.name.slice(0,120),song:a.song.slice(0,160),tags:a.tags||{},semi:a.semi,so:a.so,ord:i,pos:posOf(a)};}
const same=(a,b)=>J(sortKeys(a))===J(sortKeys(b));function sortKeys(o){return o&&typeof o==='object'&&!Array.isArray(o)?Object.fromEntries(Object.keys(o).sort().map(k=>[k,sortKeys(o[k])])):o;}
const gone=new Set();
function diff(){const rows=[],sets={};st.artists.forEach((a,i)=>{const s=S.srv[a.id],n=row(a,i);if(S.live.has(a.id)||other(a.id))return;const d={id:a.id};let c=!s;for(const f of FIELDS)if(!s||!same(s[f],n[f])){d[f]=n[f];c=true;}if(c)rows.push(d);});
  gone.forEach(id=>{if(S.srv[id]&&!S.srv[id].deleted)rows.push({id,deleted:true});});const now=SETS();for(const k in now)if(!S.live.has(k)&&!other(k)&&!same(now[k],S.sets[k]))sets[k]=now[k];return{rows,sets};}
function changed(){if(!S.on||!S.ready)return;clearTimeout(pushT);pushT=setTimeout(push,S.mine.size?900:250);}
async function push(){clearTimeout(pushT);if(!S.on||!S.ready)return;if(pushing){again=true;return pushing;}
  return pushing=(async()=>{try{const{rows,sets}=diff();if(rows.length||Object.keys(sets).length){head('Αποθηκεύεται…');const r=await call('evf_save',{p_rows:rows,p_sets:sets}),no=new Set(r.blocked||[]);
        rows.forEach(d=>{if(no.has(d.id))return;const{id,...x}=d;S.srv[id]={...S.srv[id],...x};if(x.deleted)gone.delete(id);});for(const k in sets)if(!no.has(k))S.sets[k]=sets[k];
        if(!S.online)S.online=true;no.forEach(k=>restore(k));if(no.size)toast('Κάποιες αλλαγές σου δεν αποθηκεύτηκαν, επειδή τα ίδια στοιχεία τα επεξεργάζεται αυτή τη στιγμή κάποιος άλλος.');mem();cast({t:'rev'});await pull();}
      await sendPhotos();}
    catch(e){fail(e);}finally{pushing=null;head();if(again){again=false;changed();}}})();}
async function pull(){if(!S.on||!S.token)return;if(pulling)return pulling;
  return pulling=(async()=>{try{const r=await call('evf_pull',{p_since:S.rev,p_log:S.log});const back=!S.online;S.online=true;S.locks=r.locks.filter(l=>l.client!==S.client||S.mine.has(l.key));S.people=r.people;
      if(r.topic!==S.topic){S.topic=r.topic;live();}
      const first=!S.log;let ch=merge(r.artists,r.settings);S.rev=Math.max(S.rev,r.rev);
      S.live.forEach(k=>{if(!other(k)){S.live.delete(k);restore(k);ch=true;}});
      if(r.log.length){S.log=r.log[r.log.length-1].id;S.lines=S.lines.concat(r.log).slice(-60);if(!first)r.log.filter(l=>l.client!==S.client).slice(-3).forEach(l=>toast(`${l.who}: ${l.what}`));}
      if(r.space!==undefined)S.space=+r.space;if(r.dead&&r.dead.length)sweep(r.dead);mem();S.ready=true;head();paint();if(ch)fresh();getPhotos();if(back)changed();}
    catch(e){fail(e);}finally{pulling=null;}})();}
function setRow(a,s,force){const old=a._o;for(const f of ['name','song','tags','semi','so'])if(force||!old||same(a[f],old[f]))a[f]=s[f]===undefined?a[f]:s[f];
  if(force||!old||same(posOf(a),old.pos||{})){a.pos0=s.pos||{};if(a.p){putPos(a);storePhoto(a.p,true);}}a.done=s.done||{};a.clip=s.clip||null;}
function putPos(a){for(const k of 'gcvx')if(a.pos0&&a.pos0[k])Object.assign(a.p[k],a.pos0[k]);if(a.pos0)a.p.n=a.pos0.n||0;}
function merge(rows,sets){let ch=false;const moved=st.artists.some((a,i)=>S.srv[a.id]&&S.srv[a.id].ord!==i);
  for(const s of rows){const old=S.srv[s.id];S.srv[s.id]=s;let a=st.artists.find(a=>a.id===s.id);ch=true;
    if(s.deleted){if(a){st.artists.splice(st.artists.indexOf(a),1);if(picked===a)picked=null;}continue;}if(gone.has(s.id))continue;
    if(!a){a=artist();a.id=s.id;st.artists.push(a);a._o=null;}else a._o=old||null;setRow(a,s);delete a._o;}
  if(ch&&!moved)st.artists.sort((a,b)=>(S.srv[a.id]?S.srv[a.id].ord:99)-(S.srv[b.id]?S.srv[b.id].ord:99));
  const now=SETS();for(const k in sets){const mineDirty=S.sets[k]!==undefined&&!same(now[k],S.sets[k]);S.sets[k]=sets[k];if(!mineDirty||other(k)){putSet(k,sets[k]);ch=true;}}
  if(ch)keep();return ch;}
function putSet(k,v){if(k==='look'){for(const f of['hue','bd','nums','tag','pm'])if(v[f]!==undefined)st[f]=v[f];}else if(k.startsWith('tx.')&&st.tx[k.slice(3)])Object.assign(st.tx[k.slice(3)],{title:String(v.title||'').replace(/^ΓΝΩΡΙΖΟΥΜΕ ΤΟΥΣ ΦΙΝΑΛΙΣΤ$/,''),sub:String(v.sub||'').replace(' ΦΕΒΡΟΥΑΡΙΟΥ · ΘΕΣΣΑΛΟΝΙΚΗ',' ΦΕΒΡΟΥΑΡΙΟΥ').replace(/^ΜΕΓΑΡΟ ΜΟΥΣΙΚΗΣ ΘΕΣΣΑΛΟΝΙΚΗΣ$/,'')});else if(k.startsWith('cap.'))st.cap[k.slice(4)]=OLDCAP.includes(String(v))?CAPS()[k.slice(4)]:fixCap(String(v));}
function restore(k){const a=st.artists.find(a=>a.id===k);if(a&&S.srv[k])setRow(a,S.srv[k],true);else if(S.sets[k]!==undefined)putSet(k,S.sets[k]);keep();fresh();}
let freshT=0;function fresh(){clearTimeout(freshT);freshT=setTimeout(()=>{syncAll();paint();},40);}

/* ---------- photos: ~200 KB each ---------- */
async function shrink(p){const src=p.raw||p.img,d=dims(src);let m=1280;for(;;){const k=Math.min(1,m/Math.max(d.w,d.h)),c=mk(d.w*k,d.h*k),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);
    for(const q of[.84,.74,.62]){const b=await toBlob(c,'image/jpeg',q);if(b&&b.size<330000)return b;}m*=.8;}}
async function maskOf(p){const d=dims(p.cut),k=Math.min(1,900/Math.max(d.w,d.h)),c=mk(d.w*k,d.h*k),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(p.cut,0,0,c.width,c.height);
  const i=x.getImageData(0,0,c.width,c.height),q=i.data;for(let n=0;n<q.length;n+=4){q[n]=q[n+1]=q[n+2]=q[n+3];q[n+3]=255;}x.putImageData(i,0,0);let b;for(const z of[.85,.7,.5]){b=await toBlob(c,'image/jpeg',z);if(b.size<150000)break;}return b;}
async function withMask(p,blob){const m=await fromBlob(blob);if(!m)return;const d=dims(p.img),c=mk(d.w,d.h),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(m,0,0,d.w,d.h);const g=x.getImageData(0,0,c.width,c.height).data;x.drawImage(p.img,0,0,d.w,d.h);
  const all=x.getImageData(0,0,c.width,c.height),q=all.data,w=c.width,h=c.height;let x0=w,y0=h,x1=-1,y1=-1;for(let n=0,i=0;n<q.length;n+=4,i++){const a=Math.max(0,Math.min(255,(g[n]-6)*1.05));q[n+3]=a;if(a>128){const X=i%w,Y=(i-X)/w;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y;}}
  if(x1<0)return;cleanEdge(q,w,h);x.putImageData(all,0,0);p.cutBlob=await toBlob(c,'image/png');p.cut=await fromBlob(p.cutBlob);p.box={x0,y0,x1:x1+1,y1:y1+1};p.small=null;}
const strip=async b=>(await b64(b)).split(',')[1];
let photoBusy=false;
async function sendPhotos(){for(const a of st.artists.slice()){const p=a.p;if(!p||p.sending||other(a.id)||!S.srv[a.id])continue;const wait=st.pm==='cut'&&!p.cut&&(p.queued||busy)&&!p.bad;
    const whole=!p.srv&&!wait,mask=p.srv&&!p.srvMask&&p.cut;if(!whole&&!mask)continue;p.sending=true;
    try{const r=await call('evf_photo_put',{p_id:a.id,p_photo:whole?await strip(await shrink(p)):null,p_mask:p.cut?await strip(await maskOf(p)):null,p_name:p.name||''});if(r.ok){p.srv=r.rev;p.srvMask=!!p.cut;if(S.srv[a.id])S.srv[a.id].photo_rev=r.rev;storePhoto(p,true);cast({t:'rev'});}}
    finally{p.sending=false;}}}
async function getPhotos(){if(photoBusy)return;photoBusy=true;try{for(const a of st.artists.slice()){const s=S.srv[a.id];if(!s)continue;
      if(!s.photo_rev){if(a.p&&a.p.srv){a.p=null;idbDrop(a.id);fresh();}continue;}
      if(a.p&&(!a.p.srv||a.p.srv>=s.photo_rev||a.p.sending))continue;
      const o=await call('evf_photo',{p_id:a.id});if(!o||!o.photo)continue;const blob=unb64('data:image/jpeg;base64,'+o.photo),img=await fromBlob(blob);if(!img||(a.p&&!a.p.srv))continue;
      const p=newPhoto({img,blob},o.name);if(o.mask)await withMask(p,unb64('data:image/jpeg;base64,'+o.mask));p.srv=o.rev;p.srvMask=!!o.mask;a.p=p;putPos(a);storePhoto(p,true);fresh();if(!p.cut)enqueue(p);}}
  catch(e){fail(e);}finally{photoBusy=false;}}

/* ---------- clips: made once, ready for everyone ---------- */
const clipUrl=p=>`${cfg.url}/storage/v1/object/public/evf-clips/${p}`;
let going=0;addEventListener('beforeunload',e=>{if(going){e.preventDefault();e.returnValue='';}});
async function resend(a,kind){const l=a.local&&a.local[kind];if(!l||l.state==='up'||!l.state)return;if(!await claim('clip:'+a.id)){toast(`Αυτό το απόσπασμα το ετοιμάζει τώρα: ${holder('clip:'+a.id)}`);return;}await sendClip(a,kind);free('clip:'+a.id);}
async function sendClip(a,kind){const mine=a.local[kind],blob=mine.up||mine.blob,dur=mine.dur;let sent=false,old=false;going++;mine.state='up';pageUi();try{status('Το απόσπασμα ανεβαίνει για να το δει όλη η ομάδα…');const t=await call('evf_clip_new',{p_id:a.id,p_size:blob.size,...(kind==='x'?{p_kind:'x'}:{})}).catch(e=>{if(e.status===404)old=true;throw e;});
    if(t.error){toast(t.error==='space'?'Ο κοινός χώρος για τα αποσπάσματα γέμισε. Διάγραψε κάποιο παλιό και δοκίμασε ξανά.':'Το βίντεο είναι πολύ μεγάλο για να ανέβει στον κοινό χώρο. Διάλεξε μικρότερο απόσπασμα.');return false;}
    if(!sb){if(!window.supabase)await loadScript(new URL('supabase.js',location.href).href);sb=window.supabase.createClient(cfg.url,cfg.key,{auth:{persistSession:false,autoRefreshToken:false}});}
    let err;for(let i=0;i<3;i++){const r=await sb.storage.from('evf-clips').upload(t.path,blob,{contentType:'video/mp4',cacheControl:'31536000'});err=r.error;if(!err)break;await new Promise(r=>setTimeout(r,1500*(i+1)));}
    if(err)throw err;const d=await call('evf_clip_done',{p_path:t.path,p_dur:dur});if(!d.ok)throw new Error('clip');status('Το απόσπασμα είναι έτοιμο και το βλέπει όλη η ομάδα.');toast('Το απόσπασμα ανέβηκε και το βλέπει όλη η ομάδα.');sent=true;mine.mine=t.path;cast({t:'rev'});await pull();return true;}
  catch(e){console.error(e);if(!old)toast('Το απόσπασμα δημιουργήθηκε, αλλά δεν ανέβηκε στον κοινό χώρο. Αποθήκευσέ το στη συσκευή σου και δοκίμασε ξανά.');return false;}finally{going--;mine.sent=sent;mine.state=sent?'':old?'sql':'fail';pageUi();}}
async function dropClip(a){try{const r=await call('evf_clip_drop',{p_id:a.id});if(!r.ok)throw new Error('drop');cast({t:'rev'});await pull();return true;}catch(e){fail(e);toast('Το απόσπασμα δεν διαγράφηκε. Έλεγξε τη σύνδεσή σου και δοκίμασε ξανά.');return false;}}
async function sweep(paths){if(!sb||S.sweeping)return;S.sweeping=true;try{const r=await sb.storage.from('evf-clips').remove(paths);if(!r.error)await call('evf_clip_gone',{p_paths:paths});}catch(e){}finally{setTimeout(()=>{S.sweeping=false;},60000);}}
async function mark(a,ch,on,old=''){const v=on?{by:S.name,at:new Date().toISOString()}:null;a.done={...a.done};if(on)a.done[ch]=v;else delete a.done[ch];if(old)delete a.done[old];if(!S.on)return;try{const r=await call('evf_save',{p_rows:[{id:a.id,done:{[ch]:v,...(old?{[old]:null}:{})}}]});if((r.blocked||[]).length)toast(`Αυτόν τον καλλιτέχνη τον επεξεργάζεται τώρα: ${holder(a.id)}. Δοκίμασε ξανά σε λίγο.`);cast({t:'rev'});await pull();}catch(e){fail(e);}}

/* ---------- on screen ---------- */
function head(t){const h=$('team');h.hidden=$('teamDot').hidden=!S.on;if(!S.on)return;const seen=new Set(),P=S.people.filter(p=>{const k=p.client;if(seen.has(k))return false;seen.add(k);return true;});
  $('teamDot').className='dot'+(S.online?'':' off');$('teamTxt').textContent=!S.online?'Δεν υπάρχει σύνδεση με την ομάδα':t||(P.length<2?'Αυτή τη στιγμή είσαι ο μόνος συνδεδεμένος':`Συνδεδεμένοι τώρα: ${P.map(p=>p.client===S.client?'εσύ':p.name+(CH[p.channel]?` (${CH[p.channel]})`:'')).join(', ')}`);
  const b=$('logList');b.replaceChildren(...(S.lines.length?S.lines.slice().reverse():[{who:'',what:'Δεν έχει γίνει ακόμα καμία αλλαγή.',at:null}]).map(l=>{const d=document.createElement('li'),s=document.createElement('b'),m=document.createElement('span');s.textContent=l.who;m.textContent=(l.at?new Date(l.at).toLocaleTimeString('el-GR',{hour:'2-digit',minute:'2-digit',hour12:false})+' · ':'')+l.what.replace(/ στο (ig|x|tt)\.(story|x|clip)/,(m,c,k)=>` ${POSTED[k]} στο ${CH[c]}`);d.append(s,m);return d;}));}
function paint(){if(!S.on)return;document.querySelectorAll('#alist [data-lock]').forEach(r=>{const a=st.artists.find(a=>a.id===r.dataset.lock);if(a)rowUi(r,a);});document.querySelectorAll('[data-lock]').forEach(b=>{const n=holder(b.dataset.lock),was=b.classList.contains('held');b.classList.toggle('held',!!n);if(n)b.dataset.by=`Επεξεργασία από: ${n}`;else b.removeAttribute('data-by');if(n||was)b.querySelectorAll('input,textarea,button,select').forEach(e=>{e.disabled=!!n;});});pageUi();}
const why=e=>e.status===404?'Η βάση δεδομένων δεν έχει ετοιμαστεί ακόμα. Χρειάζεται να τρέξει το αρχείο supabase-setup.sql στο Supabase.':!e.status?'Δεν ήταν δυνατή η σύνδεση με τη βάση δεδομένων. Έλεγξε τη σύνδεσή σου στο internet και δοκίμασε ξανά.':`Η βάση δεδομένων απάντησε με σφάλμα (${e.status}: ${e.message}).`;
function gate(msg){const g=$('gate');g.hidden=false;$('gMsg').textContent=msg||'';$('gName').value=S.name||'';setSeg('gCh',st.ch||'');}
async function begin(){if(!cfg){$('team').hidden=true;return;}recall();
  $('gGo').onclick=async()=>{const b=$('gGo'),name=$('gName').value.trim(),code=$('gCode').value;if(name.length<2){$('gMsg').textContent='Γράψε το όνομά σου, ώστε να βλέπει η ομάδα ποιος κάνει κάθε αλλαγή.';return;}if(!st.ch){$('gMsg').textContent='Διάλεξε σε ποια ομάδα των Social είσαι.';return;}
    b.disabled=true;$('gMsg').textContent='';try{const r=await rpc('evf_login',{p_code:code,p_name:name,p_client:S.client,p_channel:st.ch});
      if(r.error){$('gMsg').textContent={code:'Ο κωδικός δεν είναι σωστός. Δοκίμασε ξανά.',short:'Ο κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες.',wait:'Έγιναν πολλές προσπάθειες με λάθος κωδικό. Δοκίμασε ξανά σε 10 λεπτά.',name:'Γράψε το όνομά σου.'}[r.error]||'Η σύνδεση δεν ολοκληρώθηκε. Δοκίμασε ξανά.';return;}
      S.token=r.token;S.topic=r.topic;S.name=name;$('gCode').value='';$('gate').hidden=true;await enter(true);}
    catch(e){$('gMsg').textContent=why(e);console.error(e);}finally{b.disabled=false;}};
  $('gCode').onkeydown=e=>{if(e.key==='Enter')$('gGo').click();};
  $('teamOut').onclick=()=>{S.token='';S.on=false;S.ready=false;mem();location.reload();};
  if(S.token){await enter(false);return;}
  gate();try{const s=await rpc('evf_status');$('gNew').hidden=s.ready;$('gCode').placeholder=s.ready?'Ο κωδικός της ομάδας':'Τουλάχιστον 6 χαρακτήρες';}catch(e){$('gMsg').textContent=why(e);}}
async function enter(fromGate){S.on=true;document.body.classList.add('shared');head('Γίνεται σύνδεση με την ομάδα…');const known=Object.keys(S.srv).length>0&&st.artists.some(a=>S.srv[a.id]);
  if(!known){S.srv={};S.sets={};S.rev=0;const peek=await call('evf_pull',{p_since:0,p_log:0}).catch(e=>{fail(e);return null;});
    if(peek&&!peek.artists.length){const r=await call('evf_save',{p_first:true,p_rows:st.artists.map((a,i)=>({id:a.id,...row(a,i)})),p_sets:SETS()}).catch(e=>{fail(e);return null;});if(r&&r.late)st.artists=[];}
    else if(peek){try{if(st.artists.some(a=>a.name))localStorage.setItem('evf-before-share',J(plainState()));}catch(e){}st.artists=[];}}
  else st.artists.forEach(a=>{const s=S.srv[a.id];if(!s)return;a.clip=s.clip||null;a.done=s.done||{};a.pos0=s.pos||{};if(a.p&&a.p.srv)putPos(a);});
  await pull();live();plan();syncAll();Route.open();}
return{get on(){return S.on;},S,begin,changed,push,pull,claim,free,holder,typing,sendClip,resend,dropClip,clipUrl,mark,paint,head,gone,photos:()=>S.on&&S.ready&&changed(),name:()=>S.name,cfg};})();
