/* koi: with a mouse, the koi is the cursor (nose = pointer) and naps when idle.
   On touch screens it swims across the hero by itself; tap it and it swishes away.
   Clicking Email / Copy email / Resume makes it spin and burst bubbles and hearts.
   Over a project card its spots take that card's colour. */
(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const c=document.getElementById('koi');if(!c)return;const x=c.getContext('2d');
 const MOUSE=matchMedia('(hover:hover) and (pointer:fine)').matches,html=document.documentElement;
 let W,H,D;const fit=()=>{D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*D;c.height=H*D};fit();addEventListener('resize',fit);
 const N=22,SEG=3.6,MAXW=10.5,BEND=.26,TAU=Math.PI*2;
 const P=Array.from({length:N},(_,i)=>({x:-80-i*SEG,y:-80}));
 const place=(hx,hy,dx)=>P.forEach((p,i)=>{p.x=hx-dx*i*SEG;p.y=hy});
 let mx=-80,my=-80,on=false,hov=0,hovT=0,sp=0,ph=0,last=0,moved=0,nap=0,cdir=1,zt=0,spin=0,dirty=true;
 const rip=[],zz=[],fx=[];
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

 /* colour: hue/saturation drift towards the card under the pointer */
 const BASE={h:266,s:72};let hue=BASE.h,sat=BASE.s,tH=BASE.h,tS=BASE.s;
 const hexHue=hex=>{const m=/^#?([0-9a-f]{6})$/i.exec(hex.trim());if(!m)return null;const n=parseInt(m[1],16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,M=Math.max(r,g,b),m2=Math.min(r,g,b),d=M-m2;if(!d)return null;
  let h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;return(h*60+360)%360};
 const cardHue=new WeakMap();
 function aim(el){const card=el&&el.closest&&el.closest('.pc');if(!card){tH=BASE.h;tS=BASE.s;return}
  if(!cardHue.has(card))cardHue.set(card,hexHue(getComputedStyle(card).getPropertyValue('--c'))??BASE.h);tH=cardHue.get(card);tS=Math.abs(wrap((tH-BASE.h)*Math.PI/180))<.3?BASE.s:58}
 const hs=(l,a=1,dh=0,s=sat)=>`hsla(${(hue+dh+360)%360},${s}%,${l}%,${a})`;

 /* celebration burst for email / resume clicks */
 function burst(bx,by){spin=1e-4;for(let i=0;i<16;i++){const a=Math.random()*TAU,v=60+Math.random()*120,heart=i%3===0;
  fx.push({x:bx,y:by,vx:Math.cos(a)*v,vy:Math.sin(a)*v-70,r:heart?5+Math.random()*3:2+Math.random()*4,t:0,life:.9+Math.random()*.6,heart,dh:heart?(i%2?70:40):0})}dirty=true}
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="mailto:"],a[href*="Resume"],#cpy');if(!a)return;
  let bx=e.clientX,by=e.clientY;if(!bx&&!by){const r=a.getBoundingClientRect();bx=r.left+r.width/2;by=r.top+r.height/2}burst(bx,by);moved=performance.now()},true);

 /* ---- mouse: the koi is the cursor ---- */
 if(MOUSE){
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;moved=performance.now();
   if(!on){on=true;html.classList.add('koi');place(mx,my,1)}
   hovT=e.target.closest&&e.target.closest('a,button,[role=button],.wt,.wk,summary,label')?1:0;aim(e.target)},{passive:true});
  document.addEventListener('pointerleave',()=>{mx=-200;my=-200});
  addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){rip.push({x:e.clientX,y:e.clientY,t:0});moved=performance.now()}});
  addEventListener('scroll',()=>{moved=performance.now()},{passive:true});
 }

 /* ---- touch: a koi swims across the hero now and then ---- */
 const hero=document.querySelector('.hero');
 const swim={on:false,wait:1.6,dir:1,x:0,y0:0,t:0,v:52,boost:0,vy:0,dy:0};
 function heroVisible(){if(!hero)return false;const r=hero.getBoundingClientRect();return r.bottom>80&&r.top<H-80}
 function startSwim(){const r=hero.getBoundingClientRect(),top=r.top+scrollY,h=Math.min(r.height,H);
  swim.on=true;swim.dir=-swim.dir;swim.x=swim.dir>0?-40:W+40;swim.y0=top+h*(.3+Math.random()*.45);swim.t=Math.random()*9;swim.boost=0;swim.dy=0;swim.vy=0;
  place(swim.x,swim.y0,swim.dir)}
 if(!MOUSE&&hero){
  on=true;html.classList.add('koi-auto');swim.dir=Math.random()<.5?1:-1;
  addEventListener('pointerdown',e=>{if(!swim.on||e.pointerType==='mouse')return;const px=e.clientX,py=e.clientY+scrollY;
   if(P.some(p=>Math.hypot(p.x-px,p.y-py)<38)){swim.boost=230;swim.vy=(P[0].y>py?1:-1)*90;rip.push({x:e.clientX,y:e.clientY,t:0});
    for(let i=0;i<6;i++){const a=Math.random()*TAU;fx.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*50,vy:Math.sin(a)*50-40,r:2+Math.random()*3,t:0,life:.8,heart:false,dh:0})}}},{passive:true});
 }

 const w=u=>MAXW*(u<.2?.62+1.9*u:Math.pow(Math.cos((u-.2)/.8*Math.PI/2),1.15)*1.0+.06);
 // spot: segment, side, radius, lightness, hue shift
 const SPOTS=[[2,.3,6.5,73,0],[5,-.45,7.5,66,-6],[9,.4,6,80,4],[12,-.25,5.5,70,-3],[15,.3,4,85,6],[7,.85,3,82,70]];

 function frame(now){requestAnimationFrame(frame);if(!on)return;
  const dt=Math.min(.05,(now-(last||now))/1000);last=now;const t=now/1000;
  hue+=wrap((tH-hue)*Math.PI/180)*180/Math.PI*Math.min(1,dt*3.5);sat+=(tS-sat)*Math.min(1,dt*3.5);
  if(spin>0){spin+=dt/.85;if(spin>=1)spin=0}

  // where is the head this frame?
  let fish=true,oy=0;
  if(MOUSE){const ox=P[0].x,oy0=P[0].y;P[0].x=mx;P[0].y=my;sp+=(Math.min(Math.hypot(mx-ox,my-oy0),40)-sp)*.08}
  else{
   if(!swim.on){fish=false;if(heroVisible()){swim.wait-=dt;if(swim.wait<=0)startSwim()}}
   if(swim.on){swim.t+=dt;swim.boost*=Math.pow(.25,dt);swim.vy*=Math.pow(.3,dt);swim.dy+=swim.vy*dt;
    const ox=P[0].x,oy0=P[0].y;swim.x+=swim.dir*(swim.v+swim.boost)*dt;
    P[0].x=swim.x;P[0].y=swim.y0+swim.dy+Math.sin(swim.t*.85)*26+Math.sin(swim.t*.31)*14;
    sp+=(Math.min(Math.hypot(P[0].x-ox,P[0].y-oy0)*2.2,40)-sp)*.08;
    if(swim.dir>0?P[0].x>W+140:P[0].x<-140){swim.on=false;swim.wait=7+Math.random()*5;fish=false}}
   oy=-scrollY;moved=now}
  if(!fish&&!rip.length&&!fx.length){if(dirty){x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);dirty=false}return}
  dirty=true;

  const sleepy=MOUSE&&now-moved>4000;if(sleepy&&nap<.01){const a=P[2],b=P[6];cdir=((a.x-P[0].x)*(b.y-P[0].y)-(a.y-P[0].y)*(b.x-P[0].x))<0?-1:1}
  nap+=sleepy?(1-nap)*dt*.9:(0-nap)*Math.min(1,dt*9);
  x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);hov+=(hovT-hov)*.12;
  for(let i=rip.length;i--;){const r=rip[i];r.t+=dt*1.25;if(r.t>1){rip.splice(i,1);continue}
   for(const k of[0,.3]){const q=r.t-k;if(q<0)continue;const R=5+q*44;x.beginPath();x.ellipse(r.x,r.y,R,R*.6,0,0,7);x.strokeStyle=hs(68,(1-q)*.5);x.lineWidth=1.4;x.stroke()}}

  if(fish){
   for(let i=1;i<N;i++){const a=P[i-1],b=P[i];let ang=Math.atan2(a.y-b.y,a.x-b.x);
    if(i>1){const pa=Math.atan2(P[i-2].y-a.y,P[i-2].x-a.x);if(nap>.02)ang+=wrap(pa+cdir*.12-ang)*.07*nap;const d=wrap(ang-pa);if(Math.abs(d)>BEND)ang=pa+Math.sign(d)*BEND}
    b.x=a.x-Math.cos(ang)*SEG;b.y=a.y-Math.sin(ang)*SEG}
   ph+=dt*((2.6+Math.min(sp,25)*.22)*(1-.8*nap));
   const amp=(1.6+Math.min(sp,20)*.13)*(1-.55*nap),sc=(MOUSE?1:1.12)*(1+hov*.15)*(1+Math.sin(t*1.6)*.025*nap);
   const S=P.map((p,i)=>{const n=P[Math.max(0,i-1)],m=P[Math.min(N-1,i+1)];let tx=n.x-m.x,ty=n.y-m.y,l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
    const u=i/(N-1),o=Math.sin(ph-i*.33)*amp*Math.pow(u,1.6)*2;return{x:p.x-ty*o,y:p.y+tx*o,nx:-ty,ny:tx,tx,ty,u}});
   const E=(i,s)=>{const p=S[i],k=w(p.u)*sc;return{x:p.x+p.nx*k*s,y:p.y+p.ny*k*s}};
   const smooth=(pts,cont)=>{cont?x.lineTo(pts[0].x,pts[0].y):x.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length-1;i++)x.quadraticCurveTo(pts[i].x,pts[i].y,(pts[i].x+pts[i+1].x)/2,(pts[i].y+pts[i+1].y)/2);const l=pts[pts.length-1];x.lineTo(l.x,l.y)};
   const body=()=>{const L=[],R=[];for(let i=0;i<N;i++){L.push(E(i,1));R.push(E(i,-1))}
    const h=S[0],k=w(0)*sc;x.beginPath();smooth(L);smooth(R.reverse(),true);x.arc(h.x,h.y,k,Math.atan2(-h.ny,-h.nx),Math.atan2(h.ny,h.nx),false);x.closePath()};
   const tail=col=>{const e=S[N-1],b=S[N-4],ang=Math.atan2(e.y-b.y,e.x-b.x)+Math.sin(ph-N*.33-.6)*.35;
    x.save();x.translate(e.x,e.y);x.rotate(ang);x.scale(sc,sc);const f=Math.sin(ph*1.1)*2.2;
    x.beginPath();x.moveTo(-3,0);x.bezierCurveTo(6,-3,13,-9+f,22,-12+f);x.bezierCurveTo(17,-6,15,-2,16,0);x.bezierCurveTo(15,2,17,6,22,12+f);x.bezierCurveTo(13,9+f,6,3,-3,0);
    x.fillStyle=col||hs(80,.62);x.fill();
    if(!col){x.strokeStyle=hs(55,.25,0,40);x.lineWidth=.6;for(const s of[-1,1]){x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(10,s*4,19,s*(10-f*s*.3));x.stroke()}}
    x.restore()};
   const fins=()=>{const fl=Math.sin(ph*.9)*.3;
    for(const [i,len,wd,base,al] of [[4,10,3.6,.95,.55],[12,6,2.4,1.15,.45]])for(const s of[1,-1]){const p=S[i],k=w(p.u)*sc*.8,a=Math.atan2(-p.ty,-p.tx)+s*(base+fl*(i>6?-.7:1));
     x.save();x.translate(p.x+p.nx*k*s,p.y+p.ny*k*s);x.rotate(a);x.scale(sc,sc);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(len*.55,-wd*s,len,0);x.quadraticCurveTo(len*.5,wd*.6*s,0,0);
     x.fillStyle=hs(82,al);x.fill();x.restore()}};
   const draw=col=>{tail(col);if(!col)fins();body();
    if(col){x.fillStyle=col;x.fill();return}
    const gr=x.createLinearGradient(S[0].x,S[0].y,S[N-1].x,S[N-1].y);gr.addColorStop(0,'#fffbf8');gr.addColorStop(1,hs(96,1,0,70));x.fillStyle=gr;x.fill();
    x.save();body();x.clip();
    for(const [i,s,r,l,dh] of SPOTS){const p=S[i],k=w(p.u)*sc;x.beginPath();x.ellipse(p.x+p.nx*k*s,p.y+p.ny*k*s,r*sc,r*.7*sc,Math.atan2(p.ty,p.tx),0,7);x.fillStyle=hs(l,.92,dh,dh>50?75:sat);x.fill()}
    x.restore();
    body();x.strokeStyle=hs(35,.22,0,30);x.lineWidth=.7;x.stroke();
    const h=S[1],k=w(h.u)*sc*.6;for(const s of[1,-1]){const ex=h.x+h.nx*k*s+h.tx*1.2,ey=h.y+h.ny*k*s+h.ty*1.2;
     if(nap>.55){x.beginPath();const a=Math.atan2(h.ty,h.tx);x.arc(ex,ey,1.5*sc,a-1.2,a+1.2);x.strokeStyle='#2a1f33';x.lineWidth=1;x.lineCap='round';x.stroke()}
     else{x.beginPath();x.arc(ex,ey,1.15*sc,0,7);x.fillStyle='#2a1f33';x.fill()}}};
   x.save();x.translate(0,oy);
   if(spin>0){const e=spin<.5?2*spin*spin:1-Math.pow(-2*spin+2,2)/2;x.translate(S[0].x,S[0].y);x.rotate(e*TAU);x.translate(-S[0].x,-S[0].y)}
   x.save();x.translate(5,8);x.globalAlpha=.14;draw('#3b2550');x.restore();
   draw(null);x.restore();
   if(nap>.85){zt-=dt;if(zt<=0){zt=1.15;zz.push({x:S[0].x+4,y:S[0].y-8,t:0})}}
   for(let i=zz.length;i--;){const q=zz[i];q.t+=dt*.42;if(q.t>1||nap<.3){zz.splice(i,1);continue}
    x.save();x.globalAlpha=Math.min(1,Math.sin(q.t*Math.PI)*1.3)*Math.min(1,nap);x.fillStyle=hs(58,1,0,55);x.font=`italic ${13+q.t*10}px "Instrument Serif",Georgia,serif`;
    x.fillText('z',q.x+q.t*16+Math.sin(q.t*6)*3,q.y-q.t*34);x.restore()}
  }

  // bubbles and hearts
  for(let i=fx.length;i--;){const f=fx[i];f.t+=dt;if(f.t>f.life){fx.splice(i,1);continue}
   f.vx*=Math.pow(.15,dt);f.vy=f.vy*Math.pow(.2,dt)-40*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;const a=1-f.t/f.life;
   x.save();x.globalAlpha=Math.min(1,a*1.6);x.translate(f.x,f.y);
   if(f.heart){const r=f.r*(.7+.3*Math.min(1,f.t*6));x.rotate(Math.sin(f.t*5)*.25);x.beginPath();x.moveTo(0,r*.35);
    x.bezierCurveTo(-r*1.1,-r*.4,-r*.5,-r*1.2,0,-r*.45);x.bezierCurveTo(r*.5,-r*1.2,r*1.1,-r*.4,0,r*.35);x.fillStyle=hs(76,1,f.dh,80);x.fill()}
   else{x.beginPath();x.arc(0,0,f.r,0,TAU);x.strokeStyle=hs(62,.8);x.lineWidth=1.2;x.stroke();x.beginPath();x.arc(-f.r*.35,-f.r*.35,f.r*.25,0,TAU);x.fillStyle='rgba(255,255,255,.9)';x.fill()}
   x.restore()}
 }
 requestAnimationFrame(frame);
})();
