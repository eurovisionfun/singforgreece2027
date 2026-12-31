/* Recap: one short video per semi-final. Every artist's clip, in running order, and between them a heart
   that carries the running-order number, fills the screen and shrinks back next to the name. Made on this device. */
const Recap=(()=>{
const {logos,hearts,analyse,sides,XB,SIDE}=Reel.kit,SZ={v:[1080,1920],x:[1920,1080]},FPS=30,SR=48000;
/* seconds: opening, closing, heart growing / staying full / shrinking, sound overlap */
const TOTAL=50,IN=1.8,OUT=2.5,GROW=.34,FULL=.26,BACK=.6,LAP=.16;
const own=new Map(),done={},shape=()=>st.ch==='x'?'x':'v';let job=null;
const list=k=>slots(k).map((a,i)=>a&&{a,n:i+1}).filter(Boolean);
/* the 16:9 version holds the whole picture with nothing of ours on it, so it is the better source for both shapes */
function src(a){for(const q of['x','v']){const c=clipOf(a,q);if(c)return{...c,q,key:c.url||(c.l.url=c.l.url||URL.createObjectURL(c.blob))};}return null;}
function state(k){const L=list(k),miss=L.filter(e=>!src(e.a)),un=st.artists.some(a=>!a.semi),np=L.filter(e=>!plc(e.a)),two=clash(k),out=[];if(!L.length)out.push('Περιμένουμε την κλήρωση');else if(un)out.push('Η κλήρωση δεν έχει ολοκληρωθεί ακόμα');
  if(L.length&&np.length)out.push(`Λείπει η θέση από: ${short(np.map(e=>e.a))}`);if(two.length)out.push(`Τη θέση ${two[0][0]} την έχουν δύο καλλιτέχνες`);if(miss.length)out.push(miss.length===1?`Λείπει το απόσπασμα από: ${short([miss[0].a])}`:miss.length===L.length?'Δεν υπάρχουν ακόμα αποσπάσματα':`Λείπουν ${miss.length} αποσπάσματα`);
  return{ok:L.length>1&&!un&&!np.length&&!two.length&&!miss.length,out,done:L.length-miss.length,of:Math.max(1,L.length)};}
const title=k=>up(st.tx['semi'+k].title.replace(/\s*\n\s*/g,' ').trim())||`${k}ΟΣ ΗΜΙΤΕΛΙΚΟΣ`;
function caption2(k){const L=list(k).filter(e=>e.a.name.trim()),x=st.ch==='x',h=`🇬🇷 SING FOR GREECE 2027 | ${k}ος ΗΜΙΤΕΛΙΚΟΣ`,s=`Ακούστε τα ${L.length} τραγούδια του ${k}ου ημιτελικού με τη σειρά εμφάνισης!`;
  return[h,s,...(x?[]:[L.map(e=>`${e.n}. ${e.a.name.trim()}${e.a.song.trim()?` – «${e.a.song.trim()}»`:''}`).join('\n')]),'Ποιο τραγούδι ξεχωρίσατε; Πείτε μας στα σχόλια!','📹 ΕΡΤ'].join('\n\n');}

/* ---------- drawing ---------- */
const cl=u=>Math.max(0,Math.min(1,u)),out3=u=>1-Math.pow(1-cl(u),3),in3=u=>Math.pow(cl(u),3),mixN=(a,b,t)=>a+(b-a)*t,inOut=u=>{u=cl(u);return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;};
/* ---------- plain flat hearts; the movement comes from their echo ---------- */
const FLAT={mag:'#f610ff',vio:'#4a22d8',lime:'#aef36f'},sprites={};
function glowS(col){const key='g'+col;if(sprites[key])return sprites[key];const c=mk(256,256),x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);[[0,.85],[.25,.5],[.55,.16],[1,0]].forEach(([s,a])=>g.addColorStop(s,hexA(col,a)));x.fillStyle=g;x.fillRect(0,0,256,256);return sprites[key]=c;}
function heart3(c,x,y,s,name,o={}){if(s<3)return;const{rot=0,a=1}=o;c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(rot);c.translate(-s/2,-s*.46);hPath(c,s);c.fillStyle=name==='lime'?FLAT.lime:rel(FLAT[name]);c.fill();c.restore();}
/* the echo: copies of the heart that leave it one after the other and fade */
function echo(c,x,y,s,t,o={}){const{n=4,reach=1.9,a=.9,w=1,speed=.75,fill=.10}=o;for(let i=n-1;i>=0;i--){const f=((t*speed+i/n)%1),q=s*(1+(reach-1)*f),v=(1-f)*(1-f)*a;if(fill){c.save();c.globalAlpha*=v*fill*3;c.translate(x-q/2,y-q*.46);hPath(c,q);c.fillStyle=rel('#a020ff');c.fill();c.restore();}ring(c,x,y,q,v,w);}}
function ring(c,x,y,s,a,w=1){if(a<=.01||s<4)return;c.save();c.globalCompositeOperation='lighter';c.translate(x-s/2,y-s*.46);hPath(c,s);c.lineJoin='round';for(const[k,q]of[[22,.10],[11,.2],[4,.85]]){c.lineWidth=k*w;c.strokeStyle=hexA(rel(k===4?'#ffb3ff':'#f21cff'),q*a);c.stroke();}c.restore();}
/* the background is the equalizer: hearts over the whole frame, lit up to where the sound reaches */
const EQ={v:{cols:12,step:90,size:58},x:{cols:22,step:87.3,size:54}},eqT={};
function tile(col,z){const k=col+z;if(eqT[k])return eqT[k];const c=mk(z,z),x=c.getContext('2d');x.translate(0,z*.04);hPath(x,z);x.fillStyle=col;x.fill();return eqT[k]=c;}
function equal(c,T,t){const{q}=T,[w,h]=SZ[q],g=EQ[q],rows=Math.ceil(h/g.step)+1,mid=(g.cols-1)/2,dim=tile('#ffffff',g.size);c.save();for(let i=0;i<g.cols;i++){const b=Math.round((1-Math.abs(i-mid)/mid)*7),v=T.L?Reel.kit.levelAt(T.L,t,b):.35+.3*Math.abs(Math.sin(i*1.3+t*2)),n=v*rows*.86,x=(i+.5)*w/g.cols-g.size/2;
    for(let k=0;k<rows;k++){const y=h-(k+.75)*g.step-g.size/2,on=cl(n-k);if(on<1){c.globalAlpha=.022*(1-on);c.drawImage(dim,x,y);}if(on>0){c.globalAlpha=on*(.24-.09*k/rows);c.drawImage(tile(hTone(Math.round(k/(rows-1)*10)/10*.62),g.size),x,y);}}}c.restore();}
/* a calm, dark stage */
function calm(c,T,t){c.drawImage(T.bg,0,0);equal(c,T,t);}
/* smallest heart that hides the whole frame */
const cover={};function coverSize(w,h){const k=w+'x'+h;if(cover[k])return cover[k];const x=mk(8,8).getContext('2d');let s=Math.max(w,h);for(;s<12000;s+=80){hPath(x,s);const ox=s/2-w/2,oy=s*.46-h/2;if([[0,0],[w,0],[0,h],[w,h],[w/2,h],[w/2,0]].every(([a,b])=>x.isPointInPath(a+ox,b+oy)))break;}return cover[k]=s*1.04;}
const G={v:{hx:0,s:216,cy:1322,pill:112,font:62,min:34,song:44,gap:20,win:[540,918,740]},x:{s:132,cy:992,pill:70,font:43,min:28,song:30,gap:9,win:[1370,560,800]}};
/* where the heart rests and how the name sits next to it */
function place(e,q){const g=G[q],w=SZ[q][0],nm=up(e.a.name.trim())||'ΟΝΟΜΑ',c=mk(8,8).getContext('2d'),max=q==='v'?w-2*84-g.s*.62:1010;let n=g.font;while(n>g.min&&textW(c,nm,800,n)>max-n*.8)n--;const tw=Math.min(max-n*.8,textW(c,nm,800,n)),pw=g.s*.55+tw+n*.62,x0=q==='v'?(w-(g.s*.5+pw))/2+g.s*.5:XB.x+g.s*.46;return{x:x0,y:g.cy,s:g.s,n,nm,tw,pw,song:e.a.song.trim()};}
function chip(c,p,q,u){if(u<=0)return;const g=G[q],w=p.pw*out3(u),h=g.pill;c.save();c.shadowColor='rgba(6,0,30,.75)';c.shadowBlur=26;c.shadowOffsetY=6;c.fillStyle=LIME;rr(c,p.x,p.y-h/2,Math.max(h,w),h,h/2);c.fill();noGlow(c);rr(c,p.x,p.y-h/2,Math.max(h,w),h,h/2);c.clip();
  font(c,800,p.n);c.fillStyle=rel('#1a0548');c.textAlign='left';c.textBaseline='middle';c.fillText(p.nm,p.x+p.s*.55,p.y+p.n*.05,p.tw+2);c.restore();
  const v=cl((u-.45)/.55);if(p.song&&v>0){c.save();c.globalAlpha=v;glow(c,1.2);const wide=q==='v'?SZ.v[0]-2*SIDE:1010,f=fitText(c,'«'+p.song+'»',700,g.song,g.song*.62,wide,false);font(c,700,f.s);c.fillStyle='#fff';if(q==='v'){c.textAlign='center';c.fillText(f.lines[0],SZ.v[0]/2,p.y+g.s*.5+g.gap+f.s*.8+(1-out3(v))*18);}else{c.textAlign='left';c.fillText(f.lines[0],p.x+p.s*.46,p.y+h/2+g.gap+f.s*.86+(1-out3(v))*10);}c.restore();}}
/* u: 0 = resting next to the name, 1 = the whole screen. from = where it starts or ends */
function bigHeart(c,q,from,u,num,pop,beat,t,mid){const[w,h]=SZ[q],cx=w/2,cy=h/2-(q==='v'?20:0),v=u<=0?0:u>=1?1:u,x=mixN(from.x,cx,v),y=mixN(from.y,cy,v),big=q==='v'?900:830,in1=mixN(from.s*(1+.10*beat),big*(1+.05*beat),Math.pow(v,.9)),rot=mixN(-.12+.05*Math.sin(t*2.2),0,v);
  if(v>0){heart3(c,x,y,mixN(from.s*.8,coverSize(w,h),Math.pow(v,1.25)),'vio',{rot:rot*.6});echo(c,x,y,in1,t,{n:5,reach:2.6,a:.95*v,w:1+v,speed:.8});}
  else echo(c,x,y,from.s,t,{n:3,reach:1.55,a:.8,w:.5,speed:.8,fill:0});
heart3(c,x,y,in1,'mag',{rot,glow:.55+.35*beat});
  if(num!==''&&num!==undefined){const s=String(num),fs=mixN(from.s*(s.length>1?.36:.43),q==='v'?430:400,v)*pop*(s.length>1?1-.1*v:1);c.save();c.translate(x,y-in1*.02);c.rotate(rot*.5);font(c,800,fs);c.textAlign='center';c.textBaseline='middle';c.shadowColor='rgba(70,0,90,.65)';c.shadowBlur=fs*.09;c.shadowOffsetY=fs*.04;c.fillStyle='#fff';c.fillText(s,0,0);c.restore();}}
function back0(q){const[w,h]=SZ[q],a=mk(w,h),c=a.getContext('2d'),g=c.createLinearGradient(0,0,w*.3,h);g.addColorStop(0,rel('#170a4a'));g.addColorStop(.55,rel('#0f0636'));g.addColorStop(1,rel('#1b0a4e'));c.fillStyle=g;c.fillRect(0,0,w,h);return a;}
/* everything that stays still while the clips play */
function fixed(q){const[w,h]=SZ[q],a=mk(w,h),c=a.getContext('2d'),kw=W,kh=H;W=w;H=h;try{if(q==='v')logos(c,326);else{c.save();rr(c,XB.x+1.5,XB.y+1.5,XB.w-3,XB.h-3,21);c.lineWidth=3;c.strokeStyle='rgba(255,255,255,.28)';c.stroke();c.restore();const e=imgs.ef,s=imgs.sfg,cy=1002,w1=122,w2=176,x2=XB.x+XB.w-w2,x1=x2-55-w1;c.save();glow(c,1);if(e)c.drawImage(e,x1,cy-w1*e.height/e.width/2,w1,w1*e.height/e.width);if(s)c.drawImage(s,x2,cy-w2*s.height/s.width/2,w2,w2*s.height/s.width);noGlow(c);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x2-29,cy-34,3,68);c.restore();}}finally{W=kw;H=kh;}return a;}
const BOX={v:{x:0,y:565,w:1080,h:608},x:XB};
/* the clean picture inside a finished clip */
const CROP={x:[XB.x+8,XB.y+8,XB.w-16,XB.h-16],v:[0,567,1080,604]};
function words(c,t,x,y,s,max,col,al='center'){const L=t.split('\n');let n=s;while(n>26&&!L.every(l=>textW(c,l,800,n)<=max))n-=2;font(c,800,n);c.textAlign=al;c.fillStyle=col;L.forEach((l,i)=>c.fillText(l,x,y+i*n*1.02));return n;}
/* opening: every artist flashes inside the heart, one after the other */
function opening(c,T,t){const{q,E,stills,k}=T,[w,h]=SZ[q],[x,y,s0]=G[q].win,run=IN-GROW-.06,step=run/E.length,i=Math.min(E.length-1,Math.floor(Math.max(0,t)/step)),f=cl((t-i*step)/step),s=s0*(1.05-.05*out3(f))*(1+.03*cl(t/run));
  const beat=T.L?Reel.kit.levelAt(T.L,t,0):0;calm(c,T,t,beat);c.save();if(q==='v')logosAt(c,q);else{const e=imgs.ef,g=imgs.sfg;glow(c,1);if(e)c.drawImage(e,190,150-160*e.height/e.width/2,160,160*e.height/e.width);if(g)c.drawImage(g,420,150-226*g.height/g.width/2,226,226*g.height/g.width);noGlow(c);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(384,110,3,80);}
  echo(c,x,y,s*1.16,t,{n:4,reach:1.6,a:.9});heart3(c,x,y,s*1.17*(1+.025*beat),'vio');heart3(c,x,y,s*1.085*(1+.02*beat),'mag');
  c.save();c.translate(x-s/2,y-s*.46);hPath(c,s);c.clip();c.fillStyle='#0a0418';c.fillRect(0,0,s,s);const g=stills[i];if(g){const z=Math.max(s/g.width,s*.96/g.height)*(1.12-.08*f),dw=g.width*z,dh=g.height*z;c.imageSmoothingQuality='high';c.drawImage(g,(s-dw)/2,(s*.96-dh)/2,dw,dh);}c.restore();
  c.shadowColor='rgba(6,0,30,.7)';c.shadowBlur=26;c.shadowOffsetY=6;const sub=`ΤΑ ${E.length} ΤΡΑΓΟΥΔΙΑ\nΜΕ ΤΗ ΣΕΙΡΑ ΕΜΦΑΝΙΣΗΣ`;
  if(q==='v'){words(c,title(k),w/2,462,112,w-2*70,'#fff');words(c,sub,w/2,1436,66,w-2*110,LIME);}else{const m=title(k).split(' ');words(c,[m[0],m.slice(1).join(' ')].join('\n'),190,470,140,660,'#fff','left');words(c,sub,193,730,54,660,LIME,'left');}c.restore();}
function logosAt(c,q){const kw=W,kh=H;[W,H]=SZ[q];try{logos(c,q==='v'?320:96,q==='v'?SIDE:72);}finally{W=kw;H=kh;}}
/* the end: our logo, with a heart that keeps beating */
function closing(c,T,t,d){const{q}=T,[w,h]=SZ[q],v=q==='v',beat=.5+.5*Math.sin(d*8.2);calm(c,T,t);const u=out3(d/.55),e=imgs.ef,lw=(v?620:640)*(1.12-.12*u),lh=e?lw*e.height/e.width:0,cx=w/2,ly=v?h*.44:h*.43,hs=(v?330:270)*(1+.07*beat*beat),hy=v?ly-lh/2-240:0;
  const k=1-inOut(d/.62),B=v?900:830,x0=cx,y0=h/2-(v?20:0),x1=cx+(v?0:-lw/2-190),y1=v?hy:ly+30;
  if(k>0)heart3(c,mixN(x1,x0,k),mixN(y1,y0,k),mixN(hs,coverSize(w,h),Math.pow(k,1.4)),'vio',{a:cl(k*6)});echo(c,mixN(x1,x0,k),mixN(y1,y0,k),mixN(hs,B,k),t,{n:4,reach:2,a:.9});heart3(c,mixN(x1,x0,k),mixN(y1,y0,k),mixN(hs,B,k),'mag',{rot:-.1*(1-k)+.03*Math.sin(d*3),glow:.8});
  const a=cl((d-.32)/.3),off=v?0:120;if(a>0&&e){c.save();c.globalAlpha=a;glow(c,1.4);c.drawImage(e,cx-lw/2+off,ly-lh/2+(1-out3(a))*40,lw,lh);c.restore();}
  const b=cl((d-.5)/.3),b2=cl((d-.68)/.3),n=v?64:54,m=v?74:62,y=ly+lh/2+(v?120:92),site='eurovisionfun.com';
  if(b>0){c.save();c.globalAlpha=b;c.translate(0,(1-out3(b))*30);glow(c,1);font(c,700,n);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('Stay updated on',cx+off,y);c.restore();}
  if(b2>0){c.save();c.globalAlpha=b2;const tw=textW(c,site,800,m),z=.9+.1*out3(b2);c.translate(cx+off,y+n*.5+m*1.05);c.scale(z,z);c.shadowColor='rgba(6,0,30,.6)';c.shadowBlur=22;c.shadowOffsetY=5;c.fillStyle=LIME;rr(c,-tw/2-m*.55,-m*.78,tw+m*1.1,m*1.56,m*.78);c.fill();noGlow(c);font(c,800,m);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1a0548';c.fillText(site,0,m*.02);c.restore();}}
/* one frame; put draws the clip of artist i into its box */
function frame(c,T,t,put){const{q,E,P,seg}=T,N=E.length,end=IN+N*seg;if(t<IN-GROW){opening(c,T,t);return;}const beat=T.L?Reel.kit.levelAt(T.L,t,0):0;
  const i=Math.max(0,Math.min(N-1,Math.floor((t-IN)/seg))),b=IN+i*seg,d=t-b,left=b+seg-t,p=P[i];
  if(t<IN){opening(c,T,t);const u=in3((t-(IN-GROW))/GROW);bigHeart(c,q,{x:G[q].win[0],y:G[q].win[1],s:G[q].win[2]*.9*cl(u*9+.2)},u,'',1,0,t);return;}
  if(t<end&&d<FULL){bigHeart(c,q,p,1,E[i].n,1+.6*Math.pow(1-cl(d/.17),3),Math.sin(cl(d/FULL)*Math.PI)*.8,t);return;}
  if(t>=end){closing(c,T,t,t-end);return;}
  calm(c,T,t,beat);const r=BOX[q];c.save();if(q==='x')rr(c,r.x,r.y,r.w,r.h,22);else{c.beginPath();c.rect(r.x,r.y,r.w,r.h);}c.clip();c.fillStyle='#0a0418';c.fillRect(r.x,r.y,r.w,r.h);c.imageSmoothingQuality='high';put&&put(r);c.restore();c.drawImage(T.fix,0,0);
  chip(c,p,q,(d-FULL-BACK*.62)/.36);const u=left<GROW?in3(1-left/GROW):1-inOut((d-FULL)/BACK),old=left<.1&&i<=N-1?cl(left/.1):1;const spring=left<GROW?0:Math.sin(cl((d-FULL-BACK*.75)/.45)*Math.PI*2)*(1-cl((d-FULL-BACK*.75)/.45))*.9;bigHeart(c,q,p,u,E[i].n,u>0&&left<GROW?.4+.6*old:1,beat*.8+spring,t);}

/* ---------- sound and picture of each clip ---------- */
const blobs=new Map();async function blobOf(s){if(s.blob)return s.blob;if(blobs.has(s.key))return blobs.get(s.key);const r=await fetch(s.url);if(!r.ok)throw new Error('load');const b=await r.blob();blobs.set(s.key,b);return b;}
async function sound(M,file){const i=new M.Input({formats:M.ALL_FORMATS,source:new M.BlobSource(file)}),dur=await i.computeDuration(),at=await i.getPrimaryAudioTrack(),vt=await i.getPrimaryVideoTrack();if(!vt||!await vt.canDecode())throw new Error('nodec');
  let P=null;if(at&&await at.canDecode()){const n=Math.ceil(dur*SR),ch=[new Float32Array(n),new Float32Array(n)];for await(const w of new M.AudioBufferSink(at).buffers()){const B=w.buffer,o=Math.round(w.timestamp*SR),k=B.sampleRate/SR;for(let j=0;j<2;j++){const s=B.getChannelData(Math.min(j,B.numberOfChannels-1)),m=Math.floor(s.length/k);for(let z=Math.max(0,-o);z<m&&o+z<n;z++)ch[j][o+z]=k===1?s[z]:s[Math.floor(z*k)];}}P={ch,n,sr:SR};}
  return{i,vt,dur,P};}
/* the liveliest part: where the sound stays loudest, away from the closing fade */
function best(P,dur,need,lo,hi){if(!P||hi<=lo)return Math.max(0,Math.min(lo,dur-need));const B=.1,h=Math.round(B*SR),e=[];for(let s=0;s<P.n;s+=h){let v=0;for(let z=s;z<Math.min(P.n,s+h);z+=4)v+=P.ch[0][z]*P.ch[0][z];e.push(Math.sqrt(v/(h/4)));}
  let top=lo,m=-1;const w=Math.round(need/B);for(let a=lo;a<=hi;a+=B){const s=Math.round(a/B);let v=0;for(let z=s;z<s+w;z++)v+=e[z]||0;const rise=(e[s]||0)-(e[s-3]||0);v+=Math.max(0,rise)*w*.15;if(v>m){m=v;top=a;}}return top;}
const rms=(P,a,b)=>{let v=0,n=0;for(let z=Math.round(a*SR);z<Math.min(P.n,b*SR);z+=3){v+=P.ch[0][z]*P.ch[0][z];n++;}return Math.sqrt(v/Math.max(1,n));};
/* one soundtrack: each part overlaps the next a little, all at the same loudness */
function mixAll(S,seg,total){const n=Math.round(total*SR),ch=[new Float32Array(n),new Float32Array(n)],N=S.length;S.forEach((s,i)=>{if(!s.P)return;const b=IN+i*seg,t0=i?b-LAP/2:0,t1=i===N-1?total:b+seg+LAP/2,g=Math.min(3.2,Math.max(.4,.17/Math.max(.02,rms(s.P,s.at,s.at+seg))));
    for(let z=Math.round(t0*SR);z<Math.min(n,Math.round(t1*SR));z++){const t=z/SR,o=Math.round((s.at+t-b)*SR);if(o<0||o>=s.P.n)continue;const fi=cl((t-t0)/(i?LAP:.08)),fo=i===N-1?cl((t1-t)/1):cl((t1-t)/LAP),k=g*Math.sin(Math.PI/2*fi)*Math.sin(Math.PI/2*fo);ch[0][z]+=s.P.ch[0][o]*k;ch[1][z]+=s.P.ch[1][o]*k;}});
  for(const c of ch)for(let z=0;z<n;z++){const v=c[z];c[z]=Math.abs(v)<.8?v:Math.sign(v)*(.8+.18*Math.tanh((Math.abs(v)-.8)/.18));}return{ch,n,sr:SR};}

async function make(k,q,tell){const M=await Reel.lib(),[w,h]=SZ[q],J=job={stop:false},ck=()=>{if(J.stop)throw new Error('cancel');};if(!await M.canEncodeVideo('avc',{width:w,height:h}))throw new Error('noenc');if(!await M.canEncodeAudio('aac')){await loadScript(new URL('aac.js',location.href).href);window.MediabunnyAacEncoder.registerAacEncoder();}
  const E=list(k).map(e=>({...e,s:src(e.a)})).filter(e=>e.s),N=E.length;if(N<2)throw new Error('few');const S=[];let seg=Math.max(3,Math.min(6,(TOTAL-IN-OUT)/N));
  for(let i=0;i<N;i++){tell(.02+.2*i/N,`Διαβάζεται το απόσπασμα ${i+1} από ${N}…`);let f;try{f=await blobOf(E[i].s);}catch(e){throw new Error('load');}ck();S.push({...await sound(M,f),q:E[i].s.q});ck();}
  seg=Math.max(1,Math.min(seg,...S.map(s=>s.dur-.2)));
  S.forEach((s,i)=>{const lo=i?.15:Math.min(IN,Math.max(0,s.dur-seg-1)),hi=Math.max(lo,s.dur-seg-(i===N-1?OUT:0)-1),o=own.get(E[i].a.id);s.at=o===undefined?best(s.P,s.dur,seg,lo,hi):Math.max(0,Math.min(o,s.dur-seg));s.auto=s.at;});
  const total=IN+N*seg+OUT,mixd=mixAll(S,seg,total),L=analyse(mixd,0),T={q,k,E,seg,L,bg:back0(q),fix:fixed(q),P:E.map(e=>place(e,q)),stills:[]};
  for(let i=0;i<N;i++){const s=S[i],g=await new M.CanvasSink(s.vt).getCanvas(Math.min(s.dur-.1,s.at+seg*.5)),c=CROP[s.q],o=mk(960,Math.round(960*c[3]/c[2]));if(g)o.getContext('2d').drawImage(g.canvas,...c,0,0,o.width,o.height);T.stills.push(o);ck();}
  const c=mk(w,h),x=c.getContext('2d',{alpha:false}),out=new M.Output({format:new M.Mp4OutputFormat({fastStart:'in-memory'}),target:new M.BufferTarget()}),V=new M.CanvasSource(c,{codec:'avc',bitrate:8e6,keyFrameInterval:2}),A=new M.AudioSampleSource({codec:'aac',bitrate:192e3});out.addVideoTrack(V,{frameRate:FPS});out.addAudioTrack(A);
  let wl=null,it=null,cur=null,nxt=null;try{wl=await navigator.wakeLock.request('screen');}catch(e){}
  const shut=async()=>{if(cur)cur.close();if(nxt&&nxt!==cur)nxt.close();cur=nxt=null;if(it)await it.return();it=null;};
  try{await out.start();let at=0;const snd=async upto=>{while(at<mixd.n&&at/SR<upto){const n=Math.min(SR,mixd.n-at),f=new Float32Array(n*2);for(let z=0;z<n;z++){f[z*2]=mixd.ch[0][at+z];f[z*2+1]=mixd.ch[1][at+z];}const s=new M.AudioSample({data:f,format:'f32',numberOfChannels:2,sampleRate:SR,timestamp:at/SR});await A.add(s);s.close();at+=n;}};
    let on=-1;const NF=Math.round(total*FPS);for(let f=0;f<NF;f++){if(J.stop){await out.cancel();throw new Error('cancel');}const t=f/FPS,i=Math.floor((t-IN)/seg+1e-6);await snd(t+1);
      if(i>=0&&i<N){const s=S[i];if(i!==on){await shut();on=i;it=new M.VideoSampleSink(s.vt).samples(s.at,Math.min(s.dur,s.at+seg+.2));nxt=(await it.next()).value||null;}const want=s.at+t-IN-i*seg;while(nxt&&(!cur||nxt.timestamp<=want+.004)){if(cur)cur.close();cur=nxt;nxt=(await it.next()).value||null;}}
      const z=i>=0&&i<N?CROP[S[i].q]:null;frame(x,T,Math.min(t,total),z&&cur?r=>cur.draw(x,...z,r.x,r.y,r.w,r.h):null);await V.add(t,1/FPS);if(f%5===0){tell(.24+.76*f/NF,`Το reel ετοιμάζεται (${Math.round(24+76*f/NF)}%). Μην κλείσεις τη σελίδα.`);await new Promise(r=>setTimeout(r,0));}}
    await snd(1e9);await out.finalize();}
  finally{await shut().catch(()=>{});try{wl&&wl.release();}catch(e){}}
  return{blob:new Blob([out.target.buffer],{type:'video/mp4'}),dur:total,at:new Map(E.map((e,i)=>[e.a.id,S[i].at])),seg,ids:E.map(e=>e.a.id+e.n+e.s.key).join()};}

/* ---------- a still for the card and the page ---------- */
function poster(c,k,w,h){const q=w>h?'x':'v',key=JSON.stringify([k,q,st.hue,st.bd,st.tx['semi'+k].title,list(k).length]);if(c.canvas.dataset.k===key)return;c.canvas.dataset.k=key;const[a,b]=SZ[q],o=mk(a,b),x=o.getContext('2d');bigHeart(x,q,{x:a/2,y:b/2,s:100},1,'',1,0,.4);x.save();x.shadowColor='rgba(70,0,90,.6)';x.shadowBlur=20;words(x,title(k).replace(' ','\n'),a/2,b/2-40,q==='v'?124:116,q==='v'?640:610,'#fff');x.restore();if(q==='v')logosAt(x,q);const s=Math.max(w/a,h/b);c.imageSmoothingQuality='high';c.drawImage(o,(w-a*s)/2,(h-b*s)/2,a*s,b*s);}

/* ---------- the page ---------- */
const WHY={cancel:'Η δημιουργία του reel ακυρώθηκε.',few:'Χρειάζονται τουλάχιστον δύο αποσπάσματα.',load:'Ένα από τα αποσπάσματα δεν κατέβηκε. Έλεγξε τη σύνδεσή σου και δοκίμασε ξανά.',noenc:'Ο browser σου δεν μπορεί να δημιουργήσει βίντεο. Άνοιξε την πλατφόρμα από την τελευταία έκδοση του Chrome ή του Safari.',nodec:'Ο browser σου δεν μπορεί να διαβάσει ένα από τα αποσπάσματα. Δοκίμασε από Chrome ή Safari.'};
let was='',pct=0,msg='';
function ui(){const k=+st.view===2?2:1,q=shape(),L=list(k),r=state(k),id=k+q,D=done[id],n=L.filter(e=>src(e.a)).length,busyNow=!!job,now=D&&D.ids!==L.map(e=>{const s=src(e.a);return s?e.a.id+e.n+s.key:'';}).filter(Boolean).join();
  $('rcT').textContent=`Reel ${k}ου ημιτελικού`;$('rcS').textContent=r.ok?`Υπάρχουν όλα τα αποσπάσματα. Το reel θα έχει διάρκεια περίπου ${Math.round(IN+OUT+n*Math.max(3,Math.min(6,(TOTAL-IN-OUT)/n)))} δευτερόλεπτα.`:r.out.join('. ')+'.'+(n>1?` Μπορείς να το δημιουργήσεις και τώρα, με όσα υπάρχουν (${n} από ${L.length}).`:'');$('rcS').classList.toggle('good',r.ok);
  const b=$('rcMake');b.disabled=!busyNow&&n<2;b.textContent=busyNow?'Ακύρωση':D?'Δημιουργία ξανά':'Δημιουργία reel';b.className='btn '+(busyNow||(D&&!now)?'cut':'primary');$('rcGet').hidden=!D||busyNow;$('rcCap').hidden=!L.length;$('rcOld').hidden=!D||!now||busyNow;
  $('rcBar').hidden=$('rcMsg').hidden=!busyNow;$('rcBar').firstChild.style.width=pct*100+'%';$('rcMsg').textContent=msg;
  const box=$('rcBox');box.classList.toggle('hz',q==='x');const key=id+(D?D.url:'')+(D?'':'p');if(box.dataset.k!==key){box.dataset.k=key;if(D){const v=document.createElement('video');v.controls=true;v.playsInline=true;v.setAttribute('playsinline','');v.src=D.url;box.replaceChildren(v);}else box.replaceChildren(q==='x'?mk(960,540):mk(540,960));}if(!D){const c=box.firstChild;poster(c.getContext('2d'),k,c.width,c.height);}
  const lk=JSON.stringify([k,L.map(e=>{const s=src(e.a);return[e.n,e.a.id,e.a.name,e.a.song,s&&s.key,s&&s.dur];}),D&&D.url,busyNow]);if(lk===was)return;if($('rcList').contains(document.activeElement)&&/range/.test(document.activeElement.type)&&!busyNow)return;was=lk;
  $('rcList').replaceChildren(...L.map(e=>{const s=src(e.a),row=document.createElement('div'),nr=document.createElement('b'),t=document.createElement('span'),nm=toArt(e.a),sg=document.createElement('small');row.className='rcRow'+(s?'':' no');nr.textContent=e.n;nm.textContent=e.a.name.trim()||'Χωρίς όνομα';sg.textContent=s?e.a.song.trim()?'«'+e.a.song.trim()+'»':'':'Δεν υπάρχει ακόμα απόσπασμα';t.append(nm,sg);row.append(nr,t);
    if(!s){row.append(btn('Προσθήκη','sm',()=>go(e.a.id)));return row;}
    const play=btn('▶','sm rcP',()=>hear(e,s,play,rg));play.setAttribute('aria-label','Άκουσε το σημείο: '+nm.textContent);const rg=document.createElement('input');rg.type='range';rg.min=0;rg.step=.1;rg.max=Math.max(.1,(s.dur||30)-3.2).toFixed(1);const D0=D&&D.at.get(e.a.id);rg.value=own.has(e.a.id)?own.get(e.a.id):D0||0;rg.setAttribute('aria-label','Από ποιο σημείο θα ακουστεί: '+nm.textContent);rg.disabled=busyNow;
    const w=document.createElement('label'),l=document.createElement('small'),say=()=>{l.textContent=own.has(e.a.id)?`Ξεκινάει από το ${Reel.fmt(own.get(e.a.id))}`:D0!==undefined&&D0!==false?`Αυτόματα, από το ${Reel.fmt(D0)}`:'Αυτόματα, στο πιο δυνατό σημείο';};say();rg.oninput=()=>{own.set(e.a.id,+rg.value);say();stopHear();};w.className='rcW';w.append(rg,l);row.append(play,w);return row;}));}
let ear=null,earB=null,earT=0;function stopHear(){clearTimeout(earT);if(ear)ear.pause();if(earB)earB.textContent='▶';earB=null;}
function hear(e,s,b,rg){if(earB===b){stopHear();return;}stopHear();const v=ear=ear||document.createElement('video');v.playsInline=true;if(v.dataset.k!==s.key){v.dataset.k=s.key;v.src=s.key;}const t=+rg.value;earB=b;b.textContent='❚❚';const f=()=>{v.currentTime=t;v.play().then(()=>{earT=setTimeout(stopHear,3200);}).catch(stopHear);};v.readyState>0?f():(v.onloadedmetadata=f);v.onerror=stopHear;}
async function run(){if(job){job.stop=true;return;}if(Reel.busy){toast('Περίμενε να ολοκληρωθεί το προηγούμενο βίντεο.');return;}const k=+st.view===2?2:1,q=shape(),id=k+q;stopHear();job={stop:false};pct=0;msg='Ξεκινάει…';ui();
  try{const r=await make(k,q,(p,m)=>{pct=p;msg=m;if(st.mod==='rec'){$('rcBar').firstChild.style.width=p*100+'%';$('rcMsg').textContent=m;}});if(done[id])URL.revokeObjectURL(done[id].url);r.url=URL.createObjectURL(r.blob);done[id]=r;toast(`Το reel του ${k}ου ημιτελικού είναι έτοιμο (${Math.round(r.dur)} δευτερόλεπτα).`);}
  catch(e){if(!/cancel/i.test(e.message))console.error(e);toast(WHY[e.message]||'Το reel δεν ολοκληρώθηκε. Δοκίμασε ξανά.');}finally{job=null;was='';if(st.mod==='rec')ui();}}
async function get(){const k=+st.view===2?2:1,q=shape(),D=done[k+q];if(!D)return;const n=`sfg2027-${k===1?'1os':'2os'}-imitelikos-${q==='x'?'x-16x9':'reel'}.mp4`;try{if(!dl)throw 0;await dl.save({filename:n,data:D.blob,ask:true});}catch(e){if(e&&e.code==='declined')return;toast('Η λήψη δεν λειτουργεί εδώ. Κράτα πατημένο το βίντεο για να το αποθηκεύσεις.');}}
function init(){$('rcMake').onclick=run;$('rcGet').onclick=get;$('rcCap').onclick=()=>copy(caption2(+st.view===2?2:1),$('rcCap'));addEventListener('beforeunload',e=>{if(job){e.preventDefault();e.returnValue='';}});}
const stage=(q,k,E,seg,stills)=>({q,k,E,seg,L:null,bg:back0(q),fix:fixed(q),P:E.map(e=>place(e,q)),stills});
return{kit:{sound,blobOf,src,best,rms},state,ui,init,poster,make,frame,stage,caption:caption2,own,done,stop:stopHear,get busy(){return!!job;}};})();
