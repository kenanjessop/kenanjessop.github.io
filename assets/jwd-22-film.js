import {atlasSpec,skyline,sun} from './jwd-22-atlas.js';

const file=name=>new URL(name,import.meta.url).href;
const life=14.90;
const dissolve=1.70;
const stopRider=11.17;
const clamp=x=>Math.max(0,Math.min(1,x));
const mod=(x,n)=>(x%n+n)%n;
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const ramp=(x,a,b)=>smooth((x-a)/(b-a));
const rnd=i=>{const n=Math.sin(i*83.112+93.413)*43758.5453;return n-Math.floor(n);};
const img=name=>{const a=new Image();a.src=file(name);return a.decode().then(()=>a);};
const iris=['#2c233c','#3d3145','#775266','#9e665d','#e6a16f','#e7bc81'];

// Surveyed against the 768 × 512 landscape. Each row marks the right lane
// from the inside stripe to the outside shoulder. End where the last visible
// ribbon of road fades into the foothills, not at the sun above the road.
const survey=[
 [425,371,584],[416,379,569],[406,388,549],[395,397,529],
 [385,402,505],[378,401,489],[371,395,468],[365,389,447],
 [358,376,421],[353,363,398],[348,351,378],[344,351,373],
 [340,360,381],[335,375,400],[330,390,413],[326,384,406],
 [322,368,391],[318,358,380]
].reverse();
const knots=survey.map(([y,l,r])=>[y,(l+r)*.5]);
// Piecewise cubic Hermite spline with shape-preserving nodal tangents.
// This produces continuous derivatives and won't overshoot tight lane bends.
function spline(points){
 const slopes=points.slice(1).map(([x,y],i)=>(y-points[i][1])/(x-points[i][0]));
 const m=points.map((_,i)=>{const l=slopes[i-1],r=slopes[i];if(l===undefined)return r;if(r===undefined)return l;return l*r>0?2*l*r/(l+r):0;});
 return x=>{
  let j=0;
  while(j<points.length-2&&x>points[j+1][0])j++;
  const [a,v]=points[j],[b,u]=points[j+1], span=b-a,k=clamp((x-a)/span),k2=k*k,k3=k2*k;
  return [(2*k3-3*k2+1)*v+(k3-2*k2+k)*span*m[j]+(-2*k3+3*k2)*u+(k3-k2)*span*m[j+1],
  ((6*k2-6*k)*v+(-6*k2+6*k)*u)/span+(3*k2-4*k+1)*m[j]+(3*k2-2*k)*m[j+1]];
 };
}
const center=spline(knots);
const progressOnRoad=spline([[0,425],[2.25,416],[4.15,385],[5.88,359],[7.1,342],[8.8,328],[10.1,322],[stopRider,318]]);
const limit=(x,n)=>Math.max(-n,Math.min(n,x));
function heading(t){
 // A heading measured across a short stretch of road represents the line
 // between the two wheels, not an instantaneous zero-length derivative
 // at a waypoint. It also smooths the turntable through the painted S.
 const [front]=progressOnRoad(t+.40);
 const [rear]=progressOnRoad(t-.40);
 if(rear-front<.005)return Math.atan2(-center(front)[1],1.64);
 return Math.atan2(center(front)[0]-center(rear)[0],(rear-front)*1.64);
}
export function ridingAt(t){
 const [y]=progressOnRoad(t);
 const [x]=center(y);
 const pitch=heading(t);
 const turn=heading(t+.28)-heading(t-.28);
 const bank=limit(turn*.125 + pitch*.058,.119);
 const baseLean=(bank*pitch<0?0:bank*ramp(Math.abs(pitch),.02,.29))*(1-.44*ramp(t,7.8,10.7));
 // A touch more bank in the first left only. Contact, heading, spline
 // position and timing are not changed, and the added bank eases to zero.
 const firstLeft=ramp(t,3.35,4.65)*(1-ramp(t,5.84,6.52));
 const lean=baseLean<0?limit(baseLean*(1+.23*firstLeft),.119):baseLean;
 const angle=limit(pitch*34,30);
 const phase=t*10.8+(y===425?0:(425-y)*.067);
 const depth=.024+.976*Math.pow(clamp((y-317.5)/107.5),1.14);
 // Opaque long enough to read the colors; reserve atmosphere for the horizon.
 const opacity=1-ramp(t,9.16,stopRider);
 return {x,y,pitch,turn,lean,angle,phase,depth,opacity};
}
function shadow(c,x,y,rx,ry,opacity,angle=0){
 if(opacity<=0)return;
 c.save();c.globalAlpha=opacity;
 c.translate(x,y);c.rotate(angle);c.scale(Math.max(1,rx),Math.max(.45,ry));
 const ink=c.createRadialGradient(0,0,0,0,0,1);
 ink.addColorStop(0,'#151023a0');ink.addColorStop(.40,'#2a162360');ink.addColorStop(1,'#1c122200');
 c.fillStyle=ink;c.fillRect(-1,-1,2,2);c.restore();
}
function pixelLine(c,x0,y0,x1,y1,color){
 const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));
 c.fillStyle=color;
 for(let k=0;k<=n;k++){const q=k/n;c.fillRect(Math.round(mix(x0,x1,q)),Math.round(mix(y0,y1,q)),1,1);}
}
function grasses(c,x,y,h,t,i,alpha){
 const dir=i%2===0?-1:1,gust=Math.sin(t*1.55+i*.94)+.39*Math.sin(t*3.17+i), blades=5+(i%5);
 c.save();c.globalAlpha=alpha;
 for(let k=0;k<blades;k++){
  const l=Math.max(2,h*(.40+.56*rnd(i*31+k)));
  const bend=(k/(blades-1)-.5)*l*.91+gust*l*.17+dir*l*.06;
  const dx=Math.round(k-blades/2), midY=y-l*.57, pl=x+dx;
  const ink=iris[(k+i)%4], high=iris[Math.min(5,(k+i)%5+1)];
  pixelLine(c,pl,y,pl+bend*.28,midY,ink);
  pixelLine(c,pl+bend*.28,midY,pl+bend,y-l,high);
  if((k+i)%4===1&&l>4){c.fillStyle=iris[4+i%2];c.fillRect(Math.round(pl+bend),Math.round(y-l)-1,1+(i%2),2);}
 }
 c.restore();
}

export async function prepare(canvas){
 const subject=canvas.parentElement.querySelector('.x22-subject');
 const c=canvas.getContext('2d',{alpha:false,desynchronized:true});
 const art=subject.getContext('2d',{alpha:true});
 if(!c||!art)throw Error('Canvas unavailable');
 const [bg,atlas]=await Promise.all([img('jwd-22-pixel-valley.webp'),img('jwd-22-sprite-atlas.webp')]);
 let w=0,h=0,rw=0,rh=0,raf=0,alive=false,observer,dirty,angularPose;
 function size(){
  const b=canvas.getBoundingClientRect();
  if(!b.width||!b.height)return;
  // Match one physical backing pixel to one device pixel on high-DPR
  // phones. Keep large desktop/zoom combinations within mobile GPU limits.
  const dpr=Math.min(devicePixelRatio||1,3,Math.sqrt(3.1e6/(b.width*b.height)));
  const physicalWidth=Math.round(b.width*dpr),physicalHeight=Math.round(b.height*dpr);
  const fit=Math.min(450/b.width,430/b.height,1);
  const nw=Math.round(b.width*fit),nh=Math.round(b.height*fit);
  if(nw===w&&nh===h&&physicalWidth===rw&&physicalHeight===rh)return;
  w=canvas.width=nw;h=canvas.height=nh;
  rw=subject.width=physicalWidth;rh=subject.height=physicalHeight;
  dirty=undefined;
  c.imageSmoothingEnabled=false;
  art.imageSmoothingEnabled=false;
 }
 function draw(t){
  if(!h||!w)return;
  if(dirty){art.setTransform(1,0,0,1,0,0);art.clearRect(...dirty);dirty=undefined;}
  c.resetTransform?.();
  c.imageSmoothingEnabled=false;
  c.fillStyle='#080619';c.fillRect(0,0,w,h);
  const progress=clamp(t/life), drift=Math.sin(progress*Math.PI)*.014;
  const bw=Math.ceil(bg.width*Math.max(w/bg.width,h/bg.height)*(1.027+.094*progress));
  const bh=Math.ceil(bw*bg.height/bg.width);
  const crop=Math.max(0,Math.min(1,(1.50-w/h)/.95));
  const cameraLead=(1-ramp(t,0,7))*.062+.008;
  const ox=Math.round((w-bw)/2 - crop*bw*cameraLead + w*drift),oy=Math.round((h-bh)*.48);
  const sx=ox+sun[0]*bw,sy=oy+sun[1]*bh;
  c.drawImage(bg,ox,oy,bw,bh);

  // Drift the original sky pixels above the mountains in shallow layers so their
  // movement is independent of the road and trees. Distortion falls to zero
  // before the painted skyline; no repeated cloud stickers are introduced.
  const rows=Math.floor(bg.height*skyline);
  for(let r=0;r<rows;r+=5){
   const fall=1-ramp(r/rows,.46,1);
   const dx=Math.round((Math.sin(t*.24+r*.019)*1.9+t*.50)*fall);
   if(!dx)continue;
   const y0=Math.round(oy+r*bh/bg.height),y1=Math.round(oy+(r+5)*bh/bg.height);
   c.drawImage(bg,0,r,bg.width,5,ox+dx,y0,bw,Math.max(1,y1-y0));
  }
  const warm=c.createRadialGradient(sx,sy,0,sx,sy,h*.35);
  warm.addColorStop(0,`rgba(255,186,99,${.066+.146*ramp(t,9.25,13.8)+.012*Math.sin(t*.58)})`);
  warm.addColorStop(1,'rgba(240,140,61,0)');
  c.fillStyle=warm;c.fillRect(0,0,w,h);

  // Airborne points are short-lived and travel at different depths.
  for(let i=0;i<33;i++){
   const y=mod(rnd(i+93)+t*(.012+rnd(i+62)*.012),1);
   const px=mod(rnd(i+9)+.018*t+.008*Math.sin(i+t*.8),1);
   const q=.075 + .24*Math.pow(Math.max(0,Math.sin(i+t*1.6)),2);
   c.globalAlpha=q*ramp(t,.65,2);
   c.fillStyle=i%3===0?'#f4b87a':'#c78c83';
   c.fillRect(Math.round(px*w),Math.round(mix(h*.41,h*.92,y)),1+(i%9===0?1:0),1);
  }
  c.globalAlpha=1;

  const ride=ridingAt(t);
  const {opacity,lean,depth,phase}=ride;
  const x=ox+ride.x/768*bw,y=oy+ride.y/512*bh;
  if(opacity>.001){
   const nominal=Math.max(1,Math.min(h*.342,w*.67)*depth);
   const wheelHeading=Math.sin(ride.angle/180*Math.PI);
   // Ground-plane shadows: the footprint is derived from the cel's
   // forward wheel offset and planted rear axle. Contact remains directly
   // beneath each tire as the camera, scale and bank change.
   const frontX=x+(wheelHeading*.278+lean*.077)*nominal;
   const frontY=y-nominal*.077;
   const trackAxis=Math.atan2(frontY-y,frontX-x);
   const midX=(x+frontX)*.5,midY=(y+frontY)*.5;
   shadow(c,midX+nominal*.037,midY+nominal*.026,
     nominal*.088+Math.hypot(frontX-x,frontY-y)*.65,nominal*.040,opacity*.56,trackAxis);
   shadow(c,frontX,frontY,nominal*.064,nominal*.017,opacity*.73,.02);
   shadow(c,x,y+nominal*.006,nominal*.101,nominal*.023,opacity*.89,.015);
   shadow(c,x,y+nominal*.004,nominal*.047,nominal*.011,opacity*.97,0);
   const {width:aw,height:ah,pad,axleX,axleY,angles,cycles}=atlasSpec;
   const floatCell=(ride.angle-angles[0])/(angles[1]-angles[0]);
   if(angularPose===undefined)angularPose=Math.round(floatCell);
   // Small hysteresis prevents oscillation against the same angle boundary.
   // One cel only: no transparent blending or double outlines at any angle.
   while(floatCell>angularPose+.64&&angularPose<angles.length-1)angularPose++;
   while(floatCell<angularPose-.64&&angularPose>0)angularPose--;
   const pose=mod(Math.floor(phase),cycles);
   const sx=pose*(aw+2*pad)+pad,sy=angularPose*(ah+2*pad)+pad;
   const scale=nominal*rh/h/axleY;
   const sh=Math.max(1,Math.round(ah*scale)),sw=Math.max(1,Math.round(aw*scale));
   const ax=Math.round(x*rw/w),ay=Math.round(y*rh/h);
   const dx=-Math.round(axleX*sw/aw),dy=-Math.round(axleY*sh/ah);
   const extra=Math.ceil(Math.abs(lean)*sh)+4;
   dirty=[ax+dx-extra,ay+dy-3,sw+extra*2,sh+6];
   art.save();
   art.translate(ax,ay);
   art.transform(1,0,-lean,1,0,0);
   art.imageSmoothingEnabled=false;
   art.globalAlpha=opacity;
   art.globalCompositeOperation='source-over';
   art.drawImage(atlas,sx,sy,aw,ah,dx,dy,sw,sh);
   // Busier warm colors appear only in the haze at the very end. source-atop
   // colors pixels in the one displayed cel without creating a second image.
   if(t>9.32){
    art.globalCompositeOperation='source-atop';
    art.globalAlpha=.28*ramp(t,9.32,stopRider);
    art.fillStyle='#efab7e';
    art.fillRect(dx-extra,dy,sw+2*extra,sh);
   }
   art.restore();
   canvas.dataset.cel=String(angles[angularPose]);
   canvas.dataset.phase=String(pose);
  }else{
   canvas.dataset.cel='none';
  }
  // Match the opening vignette to the background, keeping the pixel grid.
  subject.style.opacity=String(ramp(t,.17,1.39));
  // The painted horizon breathes above the road as the rider reaches it.
  const haze= c.createRadialGradient(sx+(Math.sin(t*.29)*w*.017),h*.608,0,sx,h*.608,h*.238);
  haze.addColorStop(0,`rgba(250,177,119,${.041+.15*ramp(t,9.8,13.70)})`);
  haze.addColorStop(.39,'rgba(216,105,109,.035)');haze.addColorStop(1,'rgba(216,105,109,0)');
  c.fillStyle=haze;c.fillRect(0,h*.43,w,h*.41);
  // A few separate foreground plant clusters animate at a faster depth.
  // Keep them on the outer shoulders so the road and character stay readable.
  for(let i=0;i<15;i++){
   const side=i%2===0?-1:1;
   const p=mod(rnd(i+311)+t*.063,1),q=p*p;
   const left=side<0;
   const margin=(.018+.079*rnd(i+130)) * w;
   const xG=left?margin-w*.09*q:w-margin+w*.09*q;
   const yG=h*(.69+.36*q);
   const tall=h*(.019+q*.085)*(.52+rnd(i+78)*.52);
   grasses(c,xG,yG,tall,t,i,.62*Math.sin(p*Math.PI/2)*(1-ramp(p,.91,1)));
  }
  const vignette=c.createRadialGradient(w*.5,h*.53,Math.min(w,h)*.23,w*.5,h*.53,Math.hypot(w,h)*.58);
  vignette.addColorStop(0,'transparent');vignette.addColorStop(1,'#09051e85');
  c.fillStyle=vignette;c.fillRect(0,0,w,h);
  c.fillStyle=`rgba(7,5,17,${1-ramp(t,.17,1.39)})`;
  c.fillRect(0,0,w,h);
 }
 return done=>{
  let elapsed=0,last,crossed=false;
  alive=true;angularPose=undefined;size();draw(0);
  if(typeof ResizeObserver==='function'){observer=new ResizeObserver(size);observer.observe(canvas);}
  function stop(){alive=false;cancelAnimationFrame(raf);observer?.disconnect();}
  function frame(now){
   if(!alive)return;
   if(last!==undefined)elapsed+=Math.min(now-last,250)/1000;
   last=now;
   draw(Math.min(elapsed,life));
   if(!crossed&&elapsed>=life-dissolve){
    crossed=true;
    done();
   }
   if(elapsed>=life){stop();}
   else raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  return stop;
 };
}
