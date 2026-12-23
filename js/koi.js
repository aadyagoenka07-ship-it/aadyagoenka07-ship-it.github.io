/* koi cursor: the nose is the pointer, the body follows with limited bend */
(()=>{
 if(!matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const c=document.getElementById('koi');if(!c)return;const x=c.getContext('2d');let W,H,D;
 const fit=()=>{D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*D;c.height=H*D};fit();addEventListener('resize',fit);
 const N=22,SEG=3.6,MAXW=10.5,BEND=.26;
 const P=Array.from({length:N},(_,i)=>({x:-80-i*SEG,y:-80}));
 let mx=-80,my=-80,on=false,hov=0,hovT=0,sp=0,ph=0,last=0,moved=0,nap=0,cdir=1,zt=0;const rip=[],zz=[];
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;moved=performance.now();
  if(!on){on=true;document.documentElement.classList.add('koi');P.forEach((p,i)=>{p.x=mx-i*SEG;p.y=my})}
  hovT=e.target.closest&&e.target.closest('a,button,[role=button],.wt,.wk,summary,label')?1:0},{passive:true});
 document.addEventListener('pointerleave',()=>{mx=-200;my=-200});
 addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){rip.push({x:e.clientX,y:e.clientY,t:0});moved=performance.now()}});
 addEventListener('scroll',()=>{moved=performance.now()},{passive:true});
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 // width profile: round head, full shoulders, long slim tail
 const w=u=>MAXW*(u<.2?.62+1.9*u:Math.pow(Math.cos((u-.2)/.8*Math.PI/2),1.15)*1.0+.06);
 const SPOTS=[[2,.3,6.5,'#b58cf2'],[5,-.45,7.5,'#9c7ae6'],[9,.4,6,'#c9a0f5'],[12,-.25,5.5,'#a685ec'],[15,.3,4,'#d8b4f7'],[7,.85,3,'#f2a7cf']];
 function frame(now){requestAnimationFrame(frame);if(!on)return;
  const dt=Math.min(.05,(now-(last||now))/1000);last=now;const t=now/1000;
  const sleepy=now-moved>4000;if(sleepy&&nap<.01){const a=P[2],b=P[6];cdir=((a.x-P[0].x)*(b.y-P[0].y)-(a.y-P[0].y)*(b.x-P[0].x))<0?-1:1}
  nap+=sleepy?(1-nap)*dt*.9:(0-nap)*Math.min(1,dt*9);
  x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);hov+=(hovT-hov)*.12;
  for(let i=rip.length;i--;){const r=rip[i];r.t+=dt*1.25;if(r.t>1){rip.splice(i,1);continue}
   for(const k of[0,.3]){const q=r.t-k;if(q<0)continue;const R=5+q*44;x.beginPath();x.ellipse(r.x,r.y,R,R*.6,0,0,7);x.strokeStyle=`rgba(170,130,235,${(1-q)*.5})`;x.lineWidth=1.4;x.stroke()}}
  const ox=P[0].x,oy=P[0].y;P[0].x=mx;P[0].y=my;const v=Math.hypot(mx-ox,my-oy);sp+=(Math.min(v,40)-sp)*.08;
  // follow with a bend limit, so turns sweep in smooth arcs
  for(let i=1;i<N;i++){const a=P[i-1],b=P[i];let ang=Math.atan2(a.y-b.y,a.x-b.x);
   if(i>1){const pa=Math.atan2(P[i-2].y-a.y,P[i-2].x-a.x);if(nap>.02)ang+=wrap(pa+cdir*.12-ang)*.07*nap;const d=wrap(ang-pa);if(Math.abs(d)>BEND)ang=pa+Math.sign(d)*BEND}
   const dd=Math.hypot(a.x-b.x,a.y-b.y);if(dd>SEG||i>1){b.x=a.x-Math.cos(ang)*SEG;b.y=a.y-Math.sin(ang)*SEG}}
  // travelling wave: slow and graceful at rest, quicker when swimming
  ph+=dt*((2.6+Math.min(sp,25)*.22)*(1-.8*nap));const amp=(1.6+Math.min(sp,20)*.13)*(1-.55*nap),sc=(1+hov*.15)*(1+Math.sin(t*1.6)*.025*nap);
  const S=P.map((p,i)=>{const n=P[Math.max(0,i-1)],m=P[Math.min(N-1,i+1)];let tx=n.x-m.x,ty=n.y-m.y,l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
   const u=i/(N-1),o=Math.sin(ph-i*.33)*amp*Math.pow(u,1.6)*2;return{x:p.x-ty*o,y:p.y+tx*o,nx:-ty,ny:tx,tx,ty,u}});
  const E=(i,s,f=1)=>{const p=S[i],k=w(p.u)*sc*f;return{x:p.x+p.nx*k*s,y:p.y+p.ny*k*s}};
  function smooth(pts,cont){cont?x.lineTo(pts[0].x,pts[0].y):x.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length-1;i++){const mxp=(pts[i].x+pts[i+1].x)/2,myp=(pts[i].y+pts[i+1].y)/2;x.quadraticCurveTo(pts[i].x,pts[i].y,mxp,myp)}const l=pts[pts.length-1];x.lineTo(l.x,l.y)}
  function body(){const L=[],R=[];for(let i=0;i<N;i++){L.push(E(i,1));R.push(E(i,-1))}
   const h=S[0],k=w(0)*sc;x.beginPath();smooth(L);smooth(R.reverse(),true);
   x.arc(h.x,h.y,k,Math.atan2(-h.ny,-h.nx),Math.atan2(h.ny,h.nx),false);x.closePath()}
  function tail(col){const e=S[N-1],b=S[N-4],ang=Math.atan2(e.y-b.y,e.x-b.x)+Math.sin(ph-N*.33-.6)*.35;
   x.save();x.translate(e.x,e.y);x.rotate(ang);x.scale(sc,sc);const f=Math.sin(ph*1.1)*2.2;
   x.beginPath();x.moveTo(-3,0);x.bezierCurveTo(6,-3,13,-9+f,22,-12+f);x.bezierCurveTo(17,-6,15,-2,16,0);x.bezierCurveTo(15,2,17,6,22,12+f);x.bezierCurveTo(13,9+f,6,3,-3,0);
   x.fillStyle=col||'rgba(196,165,245,.62)';x.fill();
   if(!col){x.strokeStyle='rgba(150,110,220,.25)';x.lineWidth=.6;for(const s of[-1,1]){x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(10,s*4,19,s*(10-f*s*.3));x.stroke()}}
   x.restore()}
  function fins(){const fl=Math.sin(ph*.9)*.3;
   for(const [i,len,wd,base,al] of [[4,10,3.6,.95,.55],[12,6,2.4,1.15,.45]])for(const s of[1,-1]){const p=S[i],k=w(p.u)*sc*.8,a=Math.atan2(-p.ty,-p.tx)+s*(base+fl*(i>6?-.7:1));
    x.save();x.translate(p.x+p.nx*k*s,p.y+p.ny*k*s);x.rotate(a);x.scale(sc,sc);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(len*.55,-wd*s,len,0);x.quadraticCurveTo(len*.5,wd*.6*s,0,0);
    x.fillStyle=`rgba(200,170,246,${al})`;x.fill();x.restore()}}
  function draw(col){tail(col);if(!col)fins();body();
   if(col){x.fillStyle=col;x.fill();return}
   const gr=x.createLinearGradient(S[0].x,S[0].y,S[N-1].x,S[N-1].y);gr.addColorStop(0,'#fffbf8');gr.addColorStop(1,'#f6eefc');x.fillStyle=gr;x.fill();
   x.save();body();x.clip();
   for(const [i,s,r,cl] of SPOTS){const p=S[i],k=w(p.u)*sc;x.beginPath();x.ellipse(p.x+p.nx*k*s,p.y+p.ny*k*s,r*sc,r*.7*sc,Math.atan2(p.ty,p.tx),0,7);x.fillStyle=cl;x.globalAlpha=.9;x.fill()}
      x.globalAlpha=1;x.restore();
   body();x.strokeStyle='rgba(110,80,150,.22)';x.lineWidth=.7;x.stroke();
   const h=S[1],k=w(h.u)*sc*.6;for(const s of[1,-1]){const ex=h.x+h.nx*k*s+h.tx*1.2,ey=h.y+h.ny*k*s+h.ty*1.2;
    if(nap>.55){x.beginPath();const a=Math.atan2(h.ty,h.tx);x.arc(ex,ey,1.5*sc,a-1.2,a+1.2);x.strokeStyle='#2a1f33';x.lineWidth=1;x.lineCap='round';x.stroke()}
    else{x.beginPath();x.arc(ex,ey,1.15*sc,0,7);x.fillStyle='#2a1f33';x.fill()}}}
  x.save();x.translate(5,8);x.globalAlpha=.14;draw('#3b2550');x.restore();
  draw(null);
  if(nap>.85){zt-=dt;if(zt<=0){zt=1.15;zz.push({x:S[0].x+4,y:S[0].y-8,t:0,s:zz.length%2})}}
  for(let i=zz.length;i--;){const q=zz[i];q.t+=dt*.42;if(q.t>1||nap<.3){zz.splice(i,1);continue}
   x.save();x.globalAlpha=Math.min(1,Math.sin(q.t*Math.PI)*1.3)*Math.min(1,nap);x.fillStyle='#7f5bd6';x.font=`italic ${13+q.t*10}px "Instrument Serif",Georgia,serif`;
   x.fillText('z',q.x+q.t*16+Math.sin(q.t*6)*3,q.y-q.t*34);x.restore()}
 }
 requestAnimationFrame(frame);
})();
