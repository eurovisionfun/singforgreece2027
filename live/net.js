/* How the control reaches the viewers. For the test: Supabase broadcast, nothing is stored anywhere.
   On the night only this file changes (Cloudflare), the two pages stay the same. */
const Net=(()=>{
  const Q=new URLSearchParams(location.search),LOCAL=Q.has('local'),ROOM='evf-live-'+(Q.get('room')||'test');
  const CFG={url:'https://qvkryczcydbvqaglalzm.supabase.co',key:'sb_publishable_A3B09-Jx0ZPOG95ux5W90w_ew2ijOQE'};
  const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s);});
  let send=()=>{},up=false;
  async function open(hear,state=()=>{}){
    if(LOCAL){const b=new BroadcastChannel(ROOM);b.onmessage=e=>hear(e.data);send=m=>b.postMessage(m);up=true;state(true);return;}
    try{if(!window.supabase)await script('supabase.js');
      const sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:false,autoRefreshToken:false}}),ch=sb.channel(ROOM,{config:{broadcast:{self:false,ack:false}}});
      ch.on('broadcast',{event:'m'},x=>hear(x.payload)).subscribe(s=>{up=s==='SUBSCRIBED';state(up);});
      send=m=>{if(up)ch.send({type:'broadcast',event:'m',payload:m});};
    }catch(e){console.warn('net',e);state(false);setTimeout(()=>open(hear,state),4000);}
  }
  return{open,send:m=>send(m),LOCAL,get up(){return up;}};
})();
