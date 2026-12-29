/* How the control reaches the viewers. For the test: Supabase broadcast, nothing is stored anywhere.
   On the night only this file changes (Cloudflare), the two pages stay the same. */
const Net=(()=>{
  const Q=new URLSearchParams(location.search),LOCAL=Q.has('local'),ROOM='evf-live-'+(Q.get('room')||'test');
  const CFG={url:'https://qvkryczcydbvqaglalzm.supabase.co',key:'sb_publishable_A3B09-Jx0ZPOG95ux5W90w_ew2ijOQE'};
  const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('script'));};document.head.append(s);});
  let send=()=>{},up=false,sb=null,ch=null,hear=()=>{},state=()=>{},tries=0,timer=0,since=0,turn=0;
  const set=v=>{if(v)tries=0;if(up!==v||v){up=v;state(v);}};
  /* one line at a time; if it drops, a new one is opened, a little later every time so that thousands of phones do not knock together */
  function again(ms){clearTimeout(timer);timer=setTimeout(join,ms??Math.min(15000,1200*Math.pow(1.7,tries++))*(.6+Math.random()*.8));}
  async function join(){clearTimeout(timer);since=Date.now();
    if(LOCAL){if(!ch){ch=new BroadcastChannel(ROOM);ch.onmessage=e=>hear(e.data);send=m=>ch.postMessage(m);}set(true);return;}
    try{if(!window.supabase)await script('supabase.js');if(!sb)sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:false,autoRefreshToken:false},realtime:{worker:true}});
      const old=ch,my=++turn;ch=null;if(old)try{await Promise.race([sb.removeChannel(old),new Promise(r=>setTimeout(r,2500))]);}catch(e){}if(my!==turn)return;
      const me=ch=sb.channel(ROOM,{config:{broadcast:{self:false,ack:false}}});me.on('broadcast',{event:'m'},x=>{if(ch===me)hear(x.payload);}).subscribe(s=>{if(ch!==me)return;if(s==='SUBSCRIBED'){clearTimeout(timer);set(true);}else{set(false);again();}});
      send=m=>{if(up&&ch)ch.send({type:'broadcast',event:'m',payload:m});};
    }catch(e){console.warn('net',e);set(false);again();}
  }
  const kick=()=>{if(!LOCAL&&!up&&Date.now()-since>1500&&started){tries=0;join();}};let started=false;
  addEventListener('online',kick);addEventListener('offline',()=>{if(started&&!LOCAL)set(false);});document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick();});addEventListener('pageshow',e=>{if(e.persisted)kick();});
  return{open(h,s=()=>{}){hear=m=>{try{h(m);}catch(e){console.warn('message',e);}};state=s;started=true;return join();},send:m=>{try{send(m);}catch(e){console.warn('send',e);}},LOCAL,ROOM,get up(){return up;}};
})();
/* which upload this page belongs to */
const VER=(()=>{try{return new URL([...document.scripts].find(s=>/net\.js/.test(s.src)).src).searchParams.get('v')||'';}catch(e){return'';}})();
/* timers that keep their pace when the tab is in the background */
const every=(()=>{const L=[];const run=()=>{const n=Date.now();for(const x of L)if(n-x.t>=x.ms-20){x.t=n;try{x.f();}catch(e){console.warn('timer',e);}}};try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),200)'],{type:'text/javascript'})));w.onmessage=run;w.onerror=()=>setInterval(run,200);}catch(e){setInterval(run,200);}return(ms,f)=>L.push({ms,f,t:Date.now()});})();
const awake=(()=>{let l=null;const f=async()=>{if(document.hidden||(l&&!l.released)||!navigator.wakeLock)return;try{l=await navigator.wakeLock.request('screen');}catch(e){}};document.addEventListener('visibilitychange',f);addEventListener('pointerdown',f,{passive:true});return f;})();
