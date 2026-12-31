/* Reel: a horizontal clip becomes a 1080×1920 video with the artist's name and song, plus a matching cover.
   The clip is cut and encoded on this device; the original file is never uploaded. */
const Reel=(()=>{
const R={file:null,url:'',v:null,w:16,h:9,dur:0,a:0,b:0,viz:'video',hasV:true,hasA:true,lv:null,frame:'wide',z:1,ox:0,oy:0,gain:1,show:'video',cov:'photo',still:null,near:false,busy:null,thumbs:null};
/* tall phones fill the screen and trim the sides, so nothing that must be read goes closer to an edge than this */
const SIDE=120;
/* two files per artist: v = 1080×1920 for Instagram and TikTok, x = 1920×1080 for X. Whoever makes a clip gets it in full quality; the copy for the\n   team shares what is left of the common 800 MB with the clips still to come, up to 48 MB each */
const SZ={v:[1080,1920],x:[1920,1080]},BEST=10e6,room=k=>{const used=Share.on?+(Share.S.space||0):0,n=Math.max(2,Math.max(20,st.artists.length)*2-st.artists.reduce((s,a)=>s+!!srvClip(a,'v')+!!srvClip(a,'x'),0));return Math.max(k==='x'?20e6:15e6,Math.min(48e6,(820e6-used)/n*(k==='x'?1.3:.7)));},rate=(k,d,fit)=>Math.round(Math.max(1.4e6,Math.min(BEST,((fit?room(k):150e6)*8/d-170e3)*.93)));
const shapeNow=()=>st.ch==='x'&&R.show==='video'?'x':'v';
const FR={wide:{x:0,y:565,w:1080,h:608},big:{x:0,y:450,w:1080,h:780},full:{x:0,y:0,w:1080,h:1920}};
const box=()=>FR[R.frame];
const fmt=t=>{t=Math.max(0,t);const m=Math.floor(t/60),s=t-m*60;return `${m}:${s<9.95?'0':''}${s.toFixed(1)}`;};
const parse=s=>{const p=String(s).replace(',','.').split(':').map(Number);if(p.some(isNaN)||!p.length)return null;return p.reduce((a,x)=>a*60+x,0);};
const len=()=>R.b-R.a;

/* ---------- drawing ---------- */
function logos(c,cy,k=1){Brand.duo(c,W/2,cy,k);}
/* over a picture that fills the frame they stand at the two sides, so that they never sit on a face */
function corners(c,cy,side=SIDE){const l=imgs.ef,r=imgs.sfg;c.save();glow(c,1);if(l){const w=150,h=w*l.height/l.width;c.drawImage(l,side,cy-h/2,w,h);}if(r){const w=218,h=w*r.height/r.width;c.drawImage(r,W-side-w,cy-h/2,w,h);}c.restore();}
/* X always gets the whole 16:9 picture inside our frame: nothing of ours covers it, so the broadcaster's logo and captions stay readable */
const XB={x:168,y:30,w:1584,h:891};
function placeX(){const s=Math.max(XB.w/R.w,XB.h/R.h),w=R.w*s,h=R.h*s;return{x:XB.x+(XB.w-w)/2,y:XB.y+(XB.h-h)/2,w,h};}
function place(){const r=box(),s=Math.max(r.w/R.w,r.h/R.h)*R.z,dw=R.w*s,dh=R.h*s;
  let x=r.x+(r.w-dw)/2+R.ox*r.w,y=r.y+(r.h-dh)/2+R.oy*r.h;x=Math.min(r.x,Math.max(r.x+r.w-dw,x));y=Math.min(r.y,Math.max(r.y+r.h-dh,y));
  R.ox=(x-r.x-(r.w-dw)/2)/r.w;R.oy=(y-r.y-(r.h-dh)/2)/r.h;return{x,y,w:dw,h:dh,s};}
function names(c,A,y,maxW,big){const nm=A.name.trim()?up(A.name.trim()):'ΟΝΟΜΑ ΚΑΛΛΙΤΕΧΝΗ',song=A.song.trim();let n=big*.74;while(n>38&&textW(c,nm,800,n)>maxW-110)n-=1;const h=badge(c,nm,W/2,y,n);label.name=[nm,W/2,y,n,false];label.song=null;
  if(song){const t='«'+song+'»',g=fitText(c,t,700,52,30,maxW,false);label.song=[t,W/2,y+h/2+34+g.s*.8,g.s,'center'];say(c,label.song);}}
const label={};function say(c,[t,x,y,s,al]){if(badge.hold)return;c.save();c.textAlign=al;c.textBaseline='alphabetic';glow(c,1.2);font(c,700,s);c.fillStyle='#fff';c.fillText(t,x,y);c.restore();}
function under(c){drawBack(c);if(R.viz==='audio'){c.save();c.globalAlpha=.1;const G=W===1920?XGRID:GRID;for(let i=0;i<G.cols;i++)for(let k=0;k<G.rows;k++)put1(c,sprite('dim'),i,k,G);c.restore();}}
/* ---------- the hearts: columns that rise and fall with the sound ---------- */
const ROW=13,GRID={cols:15,rows:13,w:1080,base:1262,step:61,size:54},FLOOR={cols:15,rows:6,w:1080,base:1874,step:50,size:42},XGRID={cols:27,rows:13,w:1920,base:1000,step:63,size:54},XFLOOR={cols:27,rows:14,w:1920,base:890,step:64,size:48,side:2};
const spr={};function heart(c,s){c.beginPath();c.moveTo(s*.5,s*.93);c.bezierCurveTo(s*.1,s*.62,0,s*.44,0,s*.29);c.bezierCurveTo(0,s*.11,s*.13,0,s*.28,0);c.bezierCurveTo(s*.38,0,s*.46,s*.05,s*.5,s*.15);c.bezierCurveTo(s*.54,s*.05,s*.62,0,s*.72,0);c.bezierCurveTo(s*.87,0,s,s*.11,s,s*.29);c.bezierCurveTo(s,s*.44,s*.9,s*.62,s*.5,s*.93);c.closePath();}
function mix(a,b,t){const n=[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t));return'#'+n.map(v=>v.toString(16).padStart(2,'0')).join('');}
function sprite(k){if(spr[k])return spr[k];const c=mk(88,88),x=c.getContext('2d');x.translate(16,16);heart(x,56);x.fillStyle=k==='dim'?'#fff':hTone(k/(ROW-1));x.fill();return spr[k]=c;}
function put1(c,s,i,k,G){const w=G.w/G.cols,z=G.size*88/56,x=w*(i+.5)-z/2,y=G.base-k*G.step-z/2;c.drawImage(s,x,y,z,z);}
function hearts(c,t,o){const q=o||{L:R.lv,viz:R.viz,frame:R.frame,k:shapeNow()},L=q.L,aud=q.viz==='audio',G=q.k==='x'?(aud?XGRID:XFLOOR):aud?GRID:FLOOR,rows=G.rows,mid=(G.cols-1)/2;c.save();if(!aud)c.globalAlpha=q.k==='x'?1:q.frame==='full'?.9:.5;
  for(let i=0;i<G.cols;i++){const e=Math.min(i,G.cols-1-i);if(G.side&&e>=G.side)continue;const b=G.side?[3,1][e]:Math.round((mid-Math.abs(i-mid))/mid*(BANDS-1)),v=L?levelAt(L,t,b):.12+.05*((i*7)%5)/5,n=Math.max(1,v*rows),f=Math.floor(n);for(let k=0;k<f;k++)put1(c,sprite(Math.round(k*(ROW-1)/(rows-1))),i,k,G);
    if(f<rows&&n>f){const a=c.globalAlpha;c.globalAlpha=a*(n-f);put1(c,sprite(Math.round(f*(ROW-1)/(rows-1))),i,f,G);c.globalAlpha=a;}}c.restore();}
const LF=30,BANDS=8;function levelAt(L,t,b){const q=(t-L.a)*LF,i=Math.max(0,Math.min(L.n-1,Math.floor(q))),j=Math.min(L.n-1,i+1),u=Math.max(0,Math.min(1,q-i));return L.d[i*BANDS+b]*(1-u)+L.d[j*BANDS+b]*u;}
/* sound of the chosen part, straight from the file */
async function pcm(a,b){const M=await lib(),i=new M.Input({formats:M.ALL_FORMATS,source:new M.BlobSource(R.file)}),t=await i.getPrimaryAudioTrack();if(!t||!await t.canDecode())return null;const sink=new M.AudioBufferSink(t);let sr=0,ch=null,n=0;
  for await(const w of sink.buffers(a,b)){const B=w.buffer;if(!ch){sr=B.sampleRate;n=Math.round((b-a)*sr);ch=Array.from({length:Math.min(2,B.numberOfChannels)},()=>new Float32Array(n));}const o=Math.round((w.timestamp-a)*sr);ch.forEach((d,k)=>{const s=B.getChannelData(k);for(let q=Math.max(0,-o);q<s.length&&o+q<n;q++)d[o+q]=s[q];});}
  return ch?{sr,ch,n}:null;}
function analyse(P,a){const N=2048,hop=P.sr/LF,n=Math.max(1,Math.floor(P.n/hop)),d=new Float32Array(n*BANDS),win=new Float32Array(N).map((_,i)=>.5-.5*Math.cos(2*Math.PI*i/N)),re=new Float32Array(N),im=new Float32Array(N),E=[55,130,260,480,850,1500,2700,5000,10000].map(f=>Math.max(1,Math.round(f*N/P.sr)));
  for(let f=0;f<n;f++){const s=Math.round(f*hop)-N/2;for(let i=0;i<N;i++){const k=s+i;let v=0;if(k>=0&&k<P.n)for(const c of P.ch)v+=c[k];re[i]=v/P.ch.length*win[i];im[i]=0;}fft(re,im);
    for(let b=0;b<BANDS;b++){let m=0;const y=Math.max(E[b]+1,E[b+1]);for(let k=E[b];k<y;k++)m+=re[k]*re[k]+im[k]*im[k];d[f*BANDS+b]=10*Math.log10(m/(y-E[b])+1e-9);}}
  /* each band is measured against its own loud moments, so quiet songs move as much as loud ones */
  for(let b=0;b<BANDS;b++){const s=[];for(let f=0;f<n;f++)s.push(d[f*BANDS+b]);const q=s.slice().sort((x,y)=>x-y),hi=q[Math.floor(n*.97)]||q[n-1],lo=Math.max(hi-34,q[Math.floor(n*.12)]);let p=0;for(let f=0;f<n;f++){let v=hi>-60?Math.max(0,Math.min(1,(s[f]-lo)/Math.max(6,hi-lo))):0;v=Math.pow(v,1.35);p=v>p?p+(v-p)*.75:p+(v-p)*.22;d[f*BANDS+b]=.06+.94*p;}}
  return{a,n,d};}
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
  for(let l=2;l<=n;l<<=1){const g=-2*Math.PI/l,wr=Math.cos(g),wi=Math.sin(g);for(let i=0;i<n;i+=l){let cr=1,ci=0;for(let k=0;k<l/2;k++){const p=i+k,q=p+l/2,xr=re[q]*cr-im[q]*ci,xi=re[q]*ci+im[q]*cr;re[q]=re[p]-xr;im[q]=im[p]-xi;re[p]+=xr;im[p]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}}}
let lvT=0,lvK='';function wantLevels(){clearTimeout(lvT);if(!R.file||!R.hasA)return;const k=[R.url,R.a.toFixed(2),R.b.toFixed(2)].join();if(k===lvK)return;lvT=setTimeout(async()=>{if(len()>200)return;try{const a=R.a,P=await pcm(a,R.b);if(P&&[R.url,R.a.toFixed(2),R.b.toFixed(2)].join()===k){R.lv=analyse(P,a);lvK=k;if(st.mod==='reel')render();}}catch(e){console.warn('levels',e);}},300);}
/* the figure melts away before it reaches its own straight cut */
function soft(c,p,r,cfg,q,y0,y1){const t=mk(W,H),x=t.getContext('2d');placePhoto(x,p,r,cfg,q);const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=g;x.fillRect(0,y0,W,H-y0);c.drawImage(t,0,0);t.width=t.height=1;}
function front(c,A){const p=A.p,s=780,cy=886;c.save();c.shadowColor='rgba(8,0,40,.6)';c.shadowBlur=60;c.beginPath();Brand.hp(c,W/2,cy,s);c.fillStyle='#200c66';c.fill();c.restore();Brand.heart(c,W/2,cy,s);Brand.stand(c,p,W/2,cy,s,{q:p&&p.v});
  const d=Brand.DEEP,g=c.createLinearGradient(0,1240,0,H);g.addColorStop(0,hexA(d,0));g.addColorStop(.25,hexA(d,.8));g.addColorStop(1,hexA(d,.95));c.fillStyle=g;c.fillRect(0,1240,W,H-1240);}
function over(c,A){const f=R.viz==='audio'?'photo':R.frame;if(f==='photo')front(c,A);if(f==='full'){const d=rel('#150538');let g=c.createLinearGradient(0,0,0,620);g.addColorStop(0,hexA(d,.85));g.addColorStop(1,hexA(d,0));c.fillStyle=g;c.fillRect(0,0,W,620);
    g=c.createLinearGradient(0,980,0,H);g.addColorStop(0,hexA(d,0));g.addColorStop(.4,hexA(d,.78));g.addColorStop(1,hexA(d,.95));c.fillStyle=g;c.fillRect(0,980,W,H-980);}
  const t=up(st.tx.reel.title.trim().replace(/\n/g,' '));if(f==='full')corners(c,330);else logos(c,f==='big'?(t?300:352):f==='photo'?(t?320:360):t?330:410);if(t){const g=fitText(c,t,800,50,28,W-2*SIDE,false);c.save();glow(c,1);font(c,800,g.s);c.textAlign='center';c.fillStyle='#fff';c.fillText(t,W/2,f==='big'?416:488);c.restore();}
  names(c,A,f==='wide'?1290:f==='big'?1345:f==='photo'?1366:1330,W-2*SIDE,88);}
const hush=(t,d)=>{const q=Math.min(1,d*.25);return Math.cos(Math.PI/2*Math.max(0,Math.min(1,(t-(d-q))/q)));};
/* the still parts are drawn once and reused for every frame */
const POP=1.7,back=u=>{u=Math.max(0,Math.min(1,u))-1;return 1+2.9*u*u*u+1.9*u*u;};
function pop(c,[x,y,s,turn],t,k=1){if(t<=0)return;const r=turn-.7*(1-back(t/.5));for(let i=1;i>=0;i--){const q=s*k/Math.pow(1.5,1-i)*back((t-(1-i)*.13)/.45);if(t<=(1-i)*.13||q<1)continue;c.save();c.translate(x,y);c.rotate(r);Brand.fold(c,0,0,q,0,i*.8,i);c.restore();}}
function face(c,L,t){const[A,B]=L[3],N=L[4];if(t>=POP){c.drawImage(L[1],0,0);const u=t%5,k=u<.8?.09*Math.max(0,Math.sin(u/.8*Math.PI*3))*(1-u):0;pop(c,A,9,1+k);pop(c,B,9,1+k*1.4);return;}
  c.drawImage(L[2],0,0);const u=1-Math.pow(1-Math.max(0,Math.min(1,(t-.32)/.6)),3),[x,y,w,h]=N.box;if(u>0){c.save();rr(c,x,y-2,Math.max(h,w*u),h+4,h/2);c.clip();c.translate((1-u)*-h*.7,0);badge.bare=true;badge(c,...N.name);badge.bare=false;c.restore();}
  if(N.song){const v=1-Math.pow(1-Math.max(0,Math.min(1,(t-.8)/.55)),3);if(v>0){c.save();c.globalAlpha=v;c.translate(0,(1-v)*34);say(c,N.song);c.restore();}}
  pop(c,A,t-.06);pop(c,B,t-.86);}

/* the wide picture for X: logos in the corners, name and song bottom left over the hearts */
function overX(c,A){const d=rel('#150538'),p=A.p,cut=p&&st.pm==='cut'&&p.cut,song=A.song.trim(),nm=A.name.trim()?up(A.name.trim()):'ΟΝΟΜΑ ΚΑΛΛΙΤΕΧΝΗ',aud=R.viz==='audio';let g;
  if(aud){const s=860,cx=1370,cy=560;c.save();c.shadowColor='rgba(8,0,40,.6)';c.shadowBlur=60;c.beginPath();Brand.hp(c,cx,cy,s);c.fillStyle='#200c66';c.fill();c.restore();Brand.heart(c,cx,cy,s);Brand.stand(c,p,cx,cy,s,{q:p&&pos()});
    g=c.createLinearGradient(0,0,1250,0);g.addColorStop(0,hexA(d,.85));g.addColorStop(.55,hexA(d,.6));g.addColorStop(.72,hexA(d,0));c.fillStyle=g;c.fillRect(0,0,930,H);}
  else{c.save();rr(c,XB.x+1.5,XB.y+1.5,XB.w-3,XB.h-3,21);c.lineWidth=3;c.strokeStyle='rgba(255,255,255,.28)';c.stroke();c.restore();}
  if(aud){c.save();Brand.duo(c,72+246,120,1.15);c.restore();}else{const e=imgs.ef,q=imgs.sfg,cy=997,gap=26,w1=122,w2=176,x2=XB.x+XB.w-w2,x1=x2-gap*2-3-w1;c.save();glow(c,1);if(e)c.drawImage(e,x1,cy-w1*e.height/e.width/2,w1,w1*e.height/e.width);if(q)c.drawImage(q,x2,cy-w2*q.height/q.width/2,w2,w2*q.height/q.width);noGlow(c);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x2-gap-3,cy-34,3,68);c.restore();}const t=up(st.tx.reel.title.trim().replace(/\n/g,' '));if(t){const f=fitText(c,t,800,44,26,1100,false);c.save();glow(c,1);font(c,800,f.s);c.textAlign='center';c.fillStyle='#fff';if(aud)c.fillText(t,W/2,60);c.restore();}
  let n=aud?66:44;const max=aud?860:1150;while(n>34&&textW(c,nm,800,n)>max-120)n-=1;const cy=aud?500:972,b=badge(c,nm,aud?64:XB.x-2,cy,n,true);label.name=[nm,aud?64:XB.x-2,cy,n,true];label.song=null;
  if(song){const f=fitText(c,'«'+song+'»',700,aud?54:33,24,max-60,false);label.song=[f.lines[0],aud?100:XB.x+32,cy+b/2+(aud?22:10)+f.s*.86,f.s,'left'];say(c,label.song);}}
const LC={v:{},x:{}};
function sides(c){c.save();c.globalAlpha=.12;for(const i of[0,1,25,26])for(let k=0;k<XFLOOR.rows;k++)put1(c,sprite('dim'),i,k,XFLOOR);c.restore();}
function layers(A,s=shapeNow()){const C=LC[s],p=A.p,k=JSON.stringify([R.viz,R.viz==='audio'&&p?[p.img.src,p.cut&&p.cut.src,p.v,st.pm]:0,R.frame,st.tx.reel.title,A.name,A.song,st.hue,st.bd]);if(k!==C.k){C.k=k;const[w,q]=SZ[s],a=mk(w,q),b=mk(w,q),kw=W,kh=H;W=w;H=q;try{under(a.getContext('2d'));if(s==='x'&&R.viz!=='audio')sides(a.getContext('2d'));badge.bare=true;(s==='x'?overX:over)(b.getContext('2d'),A);const at=badge.at,N={box:badge.box,name:label.name,song:label.song};badge.hold=true;const f=mk(w,q);(s==='x'?overX:over)(f.getContext('2d'),A);badge.hold=false;C.y=[a,b,f,at,N];}finally{badge.bare=badge.hold=false;W=kw;H=kh;}}return C.y;}
function frame(c,A,put){const wideX=shapeNow()==='x',Y=layers(A),u=Y[0],r=wideX?XB:box(),live=R.v&&!R.v.paused?Math.max(0,R.v.currentTime-R.a):POP;c.drawImage(u,0,0);const top=R.viz!=='audio'&&!wideX&&R.frame==='full',now=R.v?R.v.currentTime:0;if(!top)hearts(c,now);if(R.viz!=='audio'&&put){const p=wideX?placeX():place();c.save();if(wideX)rr(c,r.x,r.y,r.w,r.h,22);else{c.beginPath();c.rect(r.x,r.y,r.w,r.h);}c.clip();c.imageSmoothingQuality='high';put(p);c.restore();}face(c,Y,live);if(top)hearts(c,now);}
function draw(c,preview){const A=curCong();if(R.show==='cover'){cover(c,A,preview);return;}
  const aud=R.viz==='audio',ok=R.v&&R.v.readyState>=2&&R.hasV;frame(c,A,ok?p=>c.drawImage(R.v,p.x,p.y,p.w,p.h):null);
  if(shapeNow()==='x'){if(!ok&&!aud&&preview&&R.file){c.save();font(c,800,48);c.textAlign='center';c.fillStyle='#fff';c.fillText('ΑΝΟΙΓΕΙ ΤΟ ΒΙΝΤΕΟ…',W/2,H/2);c.restore();}if(preview)hits=[];return;}
  if(aud&&!R.file&&preview){c.save();font(c,800,40);c.textAlign='center';c.fillStyle='#fff';c.shadowColor='#000';c.shadowBlur=20;c.fillText('ΠΑΤΑ ΕΔΩ ΓΙΑ ΝΑ ΠΡΟΣΘΕΣΕΙΣ ΒΙΝΤΕΟ Ή ΗΧΟ',W/2,1010);c.restore();}
  if(!ok&&preview&&!aud){const r=box();c.save();c.fillStyle='rgba(8,2,30,.55)';c.fillRect(r.x,R.frame==='full'?600:r.y,r.w,R.frame==='full'?600:r.h);font(c,800,44);c.textAlign='center';c.fillStyle='#fff';c.fillText(R.file?'ΑΝΟΙΓΕΙ ΤΟ ΒΙΝΤΕΟ…':'ΠΑΤΑ ΕΔΩ ΓΙΑ ΝΑ ΠΡΟΣΘΕΣΕΙΣ ΤΟ ΒΙΝΤΕΟ',W/2,R.frame==='full'?920:r.y+r.h/2+14);c.restore();}
  if(preview&&st.safe)zones(c);if(preview)hits=aud&&A.p&&R.file?[{r:{x:0,y:520,w:W,h:900},t:A,pk:'v'}]:[];}
function zones(c){c.save();c.fillStyle='rgba(255,40,80,.26)';c.fillRect(0,0,W,250);c.fillRect(0,1500,W,420);c.fillRect(0,250,70,1250);c.fillRect(W-70,250,70,750);c.fillRect(W-130,1000,130,500);c.restore();}
/* cover: everything important sits inside the middle 3:4, which is what the profile grid shows */
function cover(c,A,preview){drawBack(c);const p=A.p,q=p?p.v:pos(),still=R.cov==='frame'&&R.still&&A===curCong(),d=Brand.DEEP,s=880,cy=860;
  if(still){const z=Math.max(W/R.still.width,H/R.still.height);c.drawImage(R.still,(W-R.still.width*z)/2,(H-R.still.height*z)/2,R.still.width*z,R.still.height*z);let g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,hexA(d,.88));g.addColorStop(1,hexA(d,0));c.fillStyle=g;c.fillRect(0,0,W,640);g=c.createLinearGradient(0,980,0,H);g.addColorStop(0,hexA(d,0));g.addColorStop(.4,hexA(d,.86));g.addColorStop(1,hexA(d,.98));c.fillStyle=g;c.fillRect(0,980,W,H-980);}
  const song=A.song.trim(),nm=A.name.trim()?up(A.name.trim()):'ΟΝΟΜΑ',L=nm.length>11&&nm.includes(' ')?splitBest(nm):[nm];let n=62,z=150;while(n>34&&textW(c,song,800,n)>W-2*SIDE-150)n-=1;while(z>60&&!L.every(l=>textW(c,l,800,z)<=W-2*SIDE))z-=2;
  const by=1604-n*.75,ny=song?by-n*.75-44:1590,top=ny-(L.length-1)*z*.94-z*.74,y0=430,h=still?0:Brand.head(p),k=Math.min(s,(top-24-y0)/(.951+h)),hy=y0+(top-24-y0-k*(.951+h))/2+k*(h+.456);
  if(!still){Brand.echoes(c,W/2,hy,k,.9,y0-20,top-4);Brand.heart(c,W/2,hy,k);Brand.stand(c,p,W/2,hy,k,{q});}
  if(still)corners(c,350);else logos(c,346);
  c.save();c.textAlign='center';c.textBaseline='alphabetic';c.shadowColor='rgba(6,0,30,.6)';c.shadowBlur=26;c.shadowOffsetY=6;font(c,800,z);c.fillStyle=A.name.trim()?'#fff':'rgba(255,255,255,.5)';L.forEach((l,i)=>c.fillText(l,W/2,ny-(L.length-1-i)*z*.94));c.restore();if(song)badge(c,song,W/2,by,n);
  if(preview&&st.safe){c.save();c.fillStyle='rgba(255,40,80,.26)';c.fillRect(0,0,W,240);c.fillRect(0,1680,W,240);c.restore();}
  if(preview)hits=[{r:{x:0,y:still?0:y0,w:W,h:still?H:top-y0},t:A,pk:'v',...(still?{}:{pr:Brand.rect(W/2,hy,k)})}];}

/* ---------- the clip ---------- */
async function open(f){if(!f)return;if(running){toast('Περίμενε να ολοκληρωθεί το προηγούμενο βίντεο.');return;}
  if(!/^(video|audio)\//.test(f.type)&&!/\.(mp4|mov|m4v|webm|mkv|mp3|m4a|wav|aac)$/i.test(f.name)){status('Αυτό το αρχείο δεν είναι βίντεο ή ήχος. Δοκίμασε με αρχείο MP4, MOV ή MP3.');return;}
  if(R.url)URL.revokeObjectURL(R.url);R.file=f;R.url=URL.createObjectURL(f);R.dur=0;R.lv=null;lvK='';R.hasA=R.hasV=true;R.still=null;if(R.cov==='frame'){R.cov='photo';setSeg('covSeg','photo');}
  R.forId=curCong().id;const v=R.v=document.createElement('video');v.playsInline=true;v.muted=false;v.preload='auto';v.src=R.url;v.setAttribute('playsinline','');v.volume=Math.min(1,R.gain);
  R.show='video';setSeg('showSeg','video');status('Ανοίγει το βίντεο…');ui();render();
  const ok=await new Promise(r=>{const t=setTimeout(()=>r(false),20000);v.onloadeddata=()=>{clearTimeout(t);r(true);};v.onerror=()=>{clearTimeout(t);r(false);};v.load();});
  if(v!==R.v)return;
  if(!ok){R.file=null;R.v=null;status('Ο browser σου δεν μπορεί να ανοίξει αυτό το βίντεο. Δοκίμασε με αρχείο MP4 (H.264) ή άνοιξε την πλατφόρμα από Chrome ή Safari.');ui();render();return;}
  R.hasV=v.videoWidth>0;R.w=v.videoWidth||16;R.h=v.videoHeight||9;if(!R.hasV)R.viz='audio';R.dur=isFinite(v.duration)?v.duration:0;
  if(!R.dur){try{const M=await lib(),i=new M.Input({formats:M.ALL_FORMATS,source:new M.BlobSource(f)});R.dur=await i.computeDuration();}catch(e){}}
  R.a=0;R.b=R.dur;R.z=1;R.ox=R.oy=0;R.near=false;
  v.ontimeupdate=()=>{if(!v.paused&&v.currentTime>=R.b-.03){v.currentTime=R.a;}head();};v.onseeked=()=>{render();head();};v.onplay=()=>{playUi();loop();};v.onpause=playUi;
  status('');ui();render();thumbs();lib().then(async M=>{const i=new M.Input({formats:M.ALL_FORMATS,source:new M.BlobSource(f)});R.hasA=!!await i.getPrimaryAudioTrack();if(!R.hasA&&R.viz==='audio'){status('Αυτό το βίντεο δεν έχει ήχο.');}wantLevels();}).catch(()=>{});}
function loop(){const v=R.v;if(!v||v.paused||st.mod!=='reel')return;if(v.currentTime>=R.b-.02||v.currentTime<R.a-.25)v.currentTime=R.a;v.volume=Math.min(1,R.gain)*Math.max(0,hush(v.currentTime-R.a,len()));if(R.show==='video')render();head();requestAnimationFrame(loop);}
function seek(t){const v=R.v;if(!v)return;v.currentTime=Math.max(0,Math.min(R.dur-.02,t));head();}
function toggle(){const v=R.v;if(!v)return;if(v.paused){if(v.currentTime<R.a||v.currentTime>=R.b-.05)v.currentTime=R.a;v.play().catch(()=>status('Πάτα ξανά για αναπαραγωγή.'));}else v.pause();}
function leave(){if(R.v&&!R.v.paused)R.v.pause();}
function setA(t){R.a=Math.max(0,Math.min(t,R.b-.5));trimUi();}
function setB(t){R.b=Math.min(R.dur,Math.max(t,R.a+.5));trimUi();}
const span=()=>{if(!R.near)return[0,R.dur||1];const p=Math.max(2,len()*.25);return[Math.max(0,R.a-p),Math.min(R.dur,R.b+p)];};
const pc=t=>{const[x,y]=span();return Math.max(0,Math.min(100,(t-x)/(y-x)*100));};
function head(){if(R.v)$('tlHead').style.left=pc(R.v.currentTime)+'%';}
function playUi(){const on=R.v&&!R.v.paused;$('tPlay').textContent=on?'❚❚ Παύση':'▶ Αναπαραγωγή';}
function trimUi(){$('tlA').style.left=pc(R.a)+'%';$('tlB').style.left=pc(R.b)+'%';$('tlSel').style.left=pc(R.a)+'%';$('tlSel').style.width=(pc(R.b)-pc(R.a))+'%';
  for(const[i,t]of[['tlA',R.a],['tlB',R.b]]){$(i).setAttribute('aria-valuenow',t.toFixed(1));$(i).setAttribute('aria-valuemax',R.dur.toFixed(1));$(i).setAttribute('aria-valuetext',fmt(t));}
  if(document.activeElement!==$('tA'))$('tA').value=fmt(R.a);if(document.activeElement!==$('tB'))$('tB').value=fmt(R.b);
  const n=len();$('tLen').textContent=R.dur?`Διάρκεια αποσπάσματος: ${n.toFixed(1).replace('.',',')} δευτερόλεπτα`:'';const w=$('tWarn');w.hidden=n<=180&&n>=3;wantLevels();w.textContent=n>180?'Το απόσπασμα ξεπερνάει τα 3 λεπτά και το Instagram δεν θα το δεχτεί ως Reel.':'Το απόσπασμα είναι πολύ μικρό. Το Instagram χρειάζεται τουλάχιστον 3 δευτερόλεπτα.';head();}
let thRun=0;async function thumbs(){const run=++thRun,c=$('tlThumbs'),x=c.getContext('2d');c.width=640;c.height=56;x.fillStyle='#0a0418';x.fillRect(0,0,640,56);if(!R.file)return;
  try{const M=await lib(),i=new M.Input({formats:M.ALL_FORMATS,source:new M.BlobSource(R.file)}),t=await i.getPrimaryVideoTrack();if(!t||!await t.canDecode()){wave(x);return;}
    const n=8,w=640/n,sink=new M.CanvasSink(t,{width:w*2,height:112,fit:'cover'}),[p,q]=span();for(let k=0;k<n;k++){const g=await sink.getCanvas(p+(q-p)*(k+.5)/n);if(run!==thRun)return;if(g)x.drawImage(g.canvas,k*w,0,w,56);}}catch(e){console.warn('thumbs',e);}}

function wave(x){x.fillStyle='#3a2470';for(let i=0;i<80;i++){const q=8+34*Math.abs(Math.sin(i*1.7)*Math.cos(i*.43));x.fillRect(i*8+2,28-q/2,4,q);}}

/* ---------- making the file ---------- */
let libP=null;function lib(){return libP||(libP=(window.Mediabunny?Promise.resolve():loadScript(new URL('mediabunny.js',location.href).href)).then(()=>window.Mediabunny).catch(e=>{libP=null;throw e;}));}
async function prepare(){if(!R.file||!R.dur)throw new Error('nofile');const M=await lib();
  if(!await M.canEncodeVideo('avc',{width:1080,height:1920}))throw new Error('noenc');
  const A=curCong(),a=R.a,b=R.b,d=b-a,J={M,A,a,b,d,g:R.gain,viz:R.viz,frame:R.frame,file:R.file,L:R.lv,P:null,snap:{v:{...place()},x:placeX()},box:{v:{...box()},x:XB},Y:{v:layers(A,'v'),x:layers(A,'x')}};leave();
  if((J.viz==='audio'||!J.L)&&R.hasA&&d<=600){status('Γίνεται ανάλυση του ήχου…');J.P=await pcm(a,b);J.L=J.P?analyse(J.P,a):null;}return J;}
const NAME={v:'Το κάθετο βίντεο για Instagram και TikTok',x:'Το βίντεο 16:9 για το X'},prog=(k,p)=>{bar(Math.max(2,p*100));status(`${NAME[k]} ετοιμάζεται (${Math.round(p*100)}%). Μην κλείσεις τη σελίδα.`);};
async function encode(J,shape,fit){const{M,A,a,b,d,g,viz,L}=J;if(viz==='audio')return encodeSound(J,shape,fit);
  const[CW,CH]=SZ[shape],top=shape==='v'&&J.frame==='full',input=new M.Input({formats:M.ALL_FORMATS,source:new M.BlobSource(J.file)}),at=await input.getPrimaryAudioTrack(),vt=await input.getPrimaryVideoTrack();
  if(!vt||!await vt.canDecode())throw new Error('nodec');
  if(at&&!await M.canEncodeAudio('aac')){await loadScript(new URL('aac.js',location.href).href);window.MediabunnyAacEncoder.registerAacEncoder();}
  let fps=30;try{fps=(await vt.computePacketStats(120)).averagePacketRate||30;}catch(e){}if(fps>31)fps=fps>49.5&&fps<50.5?25:30;else fps=null;   // 50 and 60 fps are halved, anything else keeps its own rate
  const vb=rate(shape,d,fit);
  const c=mk(CW,CH),x=c.getContext('2d',{alpha:false}),Y=J.Y[shape],r=J.box[shape],snap=J.snap[shape],o={L,viz,frame:J.frame,k:shape};x.imageSmoothingQuality='high';const out=new M.Output({format:new M.Mp4OutputFormat({fastStart:'in-memory'}),target:new M.BufferTarget()});
  const F=Math.min(.12,d/4);let t0=null,v0=null;
  const conv=await M.Conversion.init({input,output:out,tracks:'primary',trim:{start:a,end:b},
    video:{codec:'avc',bitrate:vb,...(fps?{frameRate:fps}:{}),keyFrameInterval:4,forceTranscode:true,allowTransformationMetadata:false,processedWidth:CW,processedHeight:CH,
      process:s=>{if(v0===null)v0=s.timestamp;const t=s.timestamp-v0;x.drawImage(Y[0],0,0);if(!top)hearts(x,a+t,o);x.save();if(shape==='x')rr(x,r.x,r.y,r.w,r.h,22);else{x.beginPath();x.rect(r.x,r.y,r.w,r.h);}x.clip();s.draw(x,snap.x,snap.y,snap.w,snap.h);x.restore();face(x,Y,t);if(top)hearts(x,a+t,o);return c;}},
    audio:g===0?{discard:true}:{codec:'aac',bitrate:160e3,numberOfChannels:2,sampleRate:48000,forceTranscode:true,sampleFormat:'f32',
      process:s=>{if(t0===null)t0=s.timestamp;const n=s.numberOfFrames,ch=s.numberOfChannels,f=new Float32Array(n*ch);s.copyTo(f,{planeIndex:0,format:'f32'});
        for(let i=0;i<n;i++){const t=s.timestamp-t0+i/s.sampleRate,k=g*Math.min(1,t/F)*hush(t,d);for(let j=0;j<ch;j++){const v=f[i*ch+j]*k;f[i*ch+j]=v>.98?.98:v<-.98?-.98:v;}}
        return new M.AudioSample({data:f,format:'f32',numberOfChannels:ch,sampleRate:s.sampleRate,timestamp:s.timestamp});}}});
  if(!conv.isValid)throw new Error('nodec');
  R.busy=conv;conv.onProgress=p=>prog(shape,p);
  let wl=null;try{wl=await navigator.wakeLock.request('screen');}catch(e){}
  try{await conv.execute();}finally{R.busy=null;bar(null);try{wl&&wl.release();}catch(e){}}
  return{blob:new Blob([out.target.buffer],{type:'video/mp4'}),dur:d,noAudio:!at};}
/* photo in front, hearts behind: drawn frame by frame, no video to decode, so it is the quickest */
async function encodeSound(J,shape,fit){const{M,a,d,g,P,L}=J;if(!P)throw new Error('nosound');if(!await M.canEncodeAudio('aac')){await loadScript(new URL('aac.js',location.href).href);window.MediabunnyAacEncoder.registerAacEncoder();}
  const[CW,CH]=SZ[shape],c=mk(CW,CH),x=c.getContext('2d',{alpha:false}),Y=J.Y[shape],o={L,viz:'audio',frame:J.frame,k:shape},fps=30,N=Math.round(d*fps),out=new M.Output({format:new M.Mp4OutputFormat({fastStart:'in-memory'}),target:new M.BufferTarget()});
  const V=new M.CanvasSource(c,{codec:'avc',bitrate:rate(shape,d,fit),keyFrameInterval:4}),S=new M.AudioSampleSource({codec:'aac',bitrate:160e3});out.addVideoTrack(V,{frameRate:fps});out.addAudioTrack(S);
  let stop=false;R.busy={cancel:async()=>{stop=true;}};let wl=null;try{wl=await navigator.wakeLock.request('screen');}catch(e){}
  try{await out.start();const F=Math.min(.12,d/4),C=P.ch.length,step=P.sr;let at=0;
    const sound=async upto=>{while(at<P.n&&at/P.sr<upto){const n=Math.min(step,P.n-at),f=new Float32Array(n*C);for(let i=0;i<n;i++){const t=(at+i)/P.sr,k=g*Math.min(1,t/F)*hush(t,d);for(let j=0;j<C;j++)f[i*C+j]=Math.max(-.98,Math.min(.98,P.ch[j][at+i]*k));}const s=new M.AudioSample({data:f,format:'f32',numberOfChannels:C,sampleRate:P.sr,timestamp:at/P.sr});await S.add(s);s.close();at+=n;}};
    for(let i=0;i<N;i++){if(stop){await out.cancel();throw new Error('cancel');}const t=i/fps;await sound(t+1);x.drawImage(Y[0],0,0);hearts(x,a+t,o);face(x,Y,t);await V.add(t,1/fps);
      if(i%6===0){prog(shape,i/N);await new Promise(r=>setTimeout(r,0));}}
    await sound(1e9);await out.finalize();}
  finally{R.busy=null;bar(null);try{wl&&wl.release();}catch(e){}}
  return{blob:new Blob([out.target.buffer],{type:'video/mp4'}),dur:d};}
const WHY={nosound:'Αυτό το αρχείο δεν έχει ήχο που μπορεί να χρησιμοποιηθεί.',nofile:'Πρόσθεσε πρώτα ένα βίντεο.',noenc:'Ο browser σου δεν μπορεί να δημιουργήσει βίντεο. Άνοιξε την πλατφόρμα από την τελευταία έκδοση του Chrome ή του Safari.',nodec:'Ο browser σου δεν υποστηρίζει αυτή τη μορφή βίντεο. Αν το βίντεο είναι από iPhone, δοκίμασε από το ίδιο το iPhone ή μετάτρεψέ το πρώτα σε MP4 (H.264).'};
let running=false;async function run(){const btn=$('reelMake');if(R.busy){const k=R.busy;R.busy=null;await k.cancel();return;}if(running)return;
  const A=curCong(),shared=Share.on;if(shared&&!await Share.claim('clip:'+A.id)){toast(`Αυτό το απόσπασμα το ετοιμάζει ήδη: ${Share.holder('clip:'+A.id)}`);return;}
  running=true;btn.textContent='Ακύρωση';btn.classList.add('ghosted');let ups=Promise.resolve(),n=0;
  /* the one this person needs comes first and can be used while the other is being made */
  try{const J=await prepare(),later=[];for(const k of st.ch==='x'?['x','v']:['v','x']){const r=await encode(J,k),was=srvClip(A,k),big=shared&&r.blob.size>room(k)*1.06;A.local={...A.local,[k]:{blob:r.blob,dur:r.dur,over:was?was.path:'',state:shared?'up':'',best:true}};n++;
      status(`${NAME[k]} είναι έτοιμο (${(r.blob.size/1e6).toFixed(1).replace('.',',')}MB).${r.noAudio?' Δεν έχει ήχο, επειδή δεν είχε ούτε το αρχικό.':''}`);
      if(n===1){redo='';if(mat&&foc===A.id)setMod('home');else toast('Το απόσπασμα είναι έτοιμο.');}else render();if(big)later.push(k);else if(shared)ups=ups.then(()=>Share.sendClip(A,k));}
    for(const k of later){const r=await encode(J,k,true);A.local[k].up=r.blob;ups=ups.then(()=>Share.sendClip(A,k));}}
  catch(e){if(/cancel/i.test(e&&(e.name+e.message)))status('Η δημιουργία του βίντεο ακυρώθηκε.');else{console.error(e);status(WHY[e.message]||'Το βίντεο δεν ολοκληρώθηκε. Δοκίμασε ξανά ή διάλεξε μικρότερο απόσπασμα.');}}
  finally{btn.textContent='Δημιουργία βίντεο';btn.classList.remove('ghosted');running=false;for(const k of'vx'){const l=A.local&&A.local[k];if(shared&&l&&l.state==='up'&&l.blob.size>room(k)*1.06&&!l.up)l.state='fail';}render();await ups;if(shared)Share.free('clip:'+A.id);}}
/* finished video: watch, save, copy the caption */
function showVideo(src,name,A){const v=$('fbvid');lastBlob=src instanceof Blob?src:null;lastName=name;if(lastUrl)URL.revokeObjectURL(lastUrl);lastUrl=lastBlob?URL.createObjectURL(lastBlob):null;
  v.src=lastUrl||src;v.hidden=false;$('fbimg').hidden=true;$('fallback').hidden=false;$('fbsave').hidden=!dl;$('fbsave').textContent='Αποθήκευση βίντεο';$('fbhint').textContent=dl?'':'Κράτα πατημένο το βίντεο για να το αποθηκεύσεις στη συσκευή σου.';
  $('fbcover').hidden=false;$('fbcover').onclick=()=>exportSet({mod:'cover',who:A});$('fbcap').hidden=false;$('fbcap').onclick=()=>copy(caption(st.ch==='x'?'clipx':'clip',A),$('fbcap'));$('fbsave').dataset.url=lastBlob?'':src;}

/* ---------- controls ---------- */
function ui(){const has=!!(R.file&&R.dur),v=R.show==='video';$('tl').hidden=!has||!v||st.mod!=='reel';$('vdrop').textContent='Πάτα εδώ για να προσθέσεις το βίντεο ή τον ήχο';$('vBox').hidden=!!R.file||!v;
  $('vidOpts').hidden=!has||!v;$('picOpts').hidden=$('frameBox').hidden=R.viz==='audio'||st.ch==='x';$('bothNote').textContent=st.ch==='x'?'Στο X το βίντεο βγαίνει πάντα 16:9. Μαζί φτιάχνεται και η κάθετη έκδοση για Instagram και TikTok.':'Μαζί φτιάχνεται και η έκδοση 16:9 για το X.';if(st.ch==='x')$('picOpts').hidden=true;setSeg('frameSeg',R.frame);$('frameNote').hidden=R.frame!=='full';$('vizSeg').hidden=!v;setSeg('vizSeg',R.viz);$('vizSeg').children[0].disabled=!R.hasV;$('covOpts').hidden=v;$('reelMake').hidden=!v;$('reelMake').disabled=!has;$('covStill').hidden=!has;$('vz').value=R.z;$('vzOut').textContent=Math.round(R.z*100)+'%';$('vg').value=R.gain;$('vgOut').textContent=R.gain?Math.round(R.gain*100)+'%':'Σίγαση';
  $('tNear').setAttribute('aria-pressed',String(R.near));if(has)trimUi();playUi();pageUi();}
function init(){
  const pickV=()=>$('vfile').click(),d=$('vdrop');d.onclick=pickV;$('vAgain').onclick=pickV;d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pickV();}};$('vfile').onchange=e=>{const f=e.target.files[0];e.target.value='';open(f);};
  ['dragover','dragenter'].forEach(t=>d.addEventListener(t,e=>{e.preventDefault();d.classList.add('over');}));['dragleave','drop'].forEach(t=>d.addEventListener(t,e=>{e.preventDefault();d.classList.remove('over');}));d.addEventListener('drop',e=>open(e.dataTransfer.files[0]));
  seg('vizSeg',v=>{R.viz=v;syncUI();render();});seg('frameSeg',v=>{R.frame=v;R.z=1;R.ox=R.oy=0;ui();render();});seg('showSeg',v=>{R.show=v;if(v==='cover')leave();syncUI();render();});
  seg('covSeg',v=>{R.cov=v;if(v==='frame'){if(!R.v){R.cov='photo';setSeg('covSeg','photo');status('Πρόσθεσε πρώτα ένα βίντεο.');}else grab();}render();});$('covGrab').onclick=()=>{R.show='video';setSeg('showSeg','video');syncUI();render();toast('Σταμάτησε το βίντεο στο καρέ που θέλεις και μετά άνοιξε ξανά το Cover.');R.cov='photo';setSeg('covSeg','photo');};
  $('vz').oninput=e=>{R.z=+e.target.value;$('vzOut').textContent=Math.round(R.z*100)+'%';render();};$('vg').oninput=e=>{R.gain=+e.target.value;$('vgOut').textContent=R.gain?Math.round(R.gain*100)+'%':'Σίγαση';if(R.v)R.v.volume=Math.min(1,R.gain);};
  $('tPlay').onclick=toggle;$('tSetA').onclick=()=>R.v&&setA(R.v.currentTime);$('tSetB').onclick=()=>R.v&&setB(R.v.currentTime);
  $('tNear').onclick=()=>{R.near=!R.near;$('tNear').setAttribute('aria-pressed',String(R.near));trimUi();thumbs();};
  $('tA').onchange=e=>{const t=parse(e.target.value);if(t!==null){setA(t);seek(R.a);}e.target.value=fmt(R.a);};$('tB').onchange=e=>{const t=parse(e.target.value);if(t!==null){setB(t);seek(R.b-.6);}e.target.value=fmt(R.b);};
  const tl=$('tlBar');let g=null;const at=e=>{const r=tl.getBoundingClientRect(),[p,q]=span();return p+(q-p)*Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));};
  const mv=e=>{const t=at(e);if(g==='a'){setA(t);seek(R.a);}else if(g==='b'){setB(t);seek(R.b);}else seek(t);};
  tl.addEventListener('pointerdown',e=>{if(!R.dur)return;leave();const r=tl.getBoundingClientRect(),px=e.clientX-r.left,da=Math.abs(px-pc(R.a)/100*r.width),db=Math.abs(px-pc(R.b)/100*r.width),lim=26;g=Math.min(da,db)>lim?'s':da<db||(da===db&&px<r.width/2)?'a':'b';tl.setPointerCapture(e.pointerId);mv(e);e.preventDefault();});
  tl.addEventListener('pointermove',e=>{if(g)mv(e);});const end=()=>{if(g&&R.near&&g!=='s'){trimUi();thumbs();}g=null;};tl.addEventListener('pointerup',end);tl.addEventListener('pointercancel',end);
  for(const[i,f,k]of[['tlA',setA,'a'],['tlB',setB,'b']])$(i).addEventListener('keydown',e=>{const s={ArrowLeft:-.1,ArrowRight:.1,PageDown:-1,PageUp:1}[e.key];if(!s)return;e.preventDefault();f(R[k]+s);seek(R[k]);});
  $('reelMake').onclick=run;
  /* moving the picture inside its frame */
  let m=null;cv.addEventListener('pointerdown',e=>{if(st.mod!=='reel'||R.show!=='video')return;if(!R.file){m={tap:true};return;}const p=pt(e);m={x:p.x,y:p.y,ox:R.ox,oy:R.oy,mv:false};cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{if(!m||m.tap)return;const p=pt(e),r=box();if(Math.hypot(p.x-m.x,p.y-m.y)>12)m.mv=true;if(!m.mv||R.viz==='audio')return;R.ox=m.ox+(p.x-m.x)/r.w;R.oy=m.oy+(p.y-m.y)/r.h;render();});
  cv.addEventListener('click',()=>{if(st.mod!=='reel'||R.show!=='video'||!m)return;const k=m;m=null;if(k.tap)pickV();else if(!k.mv)toggle();});cv.addEventListener('pointercancel',()=>{m=null;});
  document.addEventListener('keydown',e=>{if(st.mod==='reel'&&e.key===' '&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)&&document.activeElement!==$('vdrop')){e.preventDefault();toggle();}});
  addEventListener('beforeunload',e=>{if(running){e.preventDefault();e.returnValue='';}});
  cv.addEventListener('drop',e=>{if(st.mod==='reel'){const f=[...e.dataTransfer.files].find(f=>/^(video|audio)/.test(f.type));if(f)open(f);}});}
function grab(){const c=mk(R.v.videoWidth,R.v.videoHeight);c.getContext('2d').drawImage(R.v,0,0);R.still=c;}
return{R,draw,cover,ui,init,open,leave,showVideo,place,get busy(){return running;},lib,fmt,setA,setB,kit:{logos,corners,hearts,analyse,sides,XB,SIDE,levelAt}};})();
