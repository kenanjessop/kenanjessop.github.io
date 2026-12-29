(()=>{"use strict";if((location.pathname==="/"||location.pathname==="/index.html")){const legacy={"#contact":"/contact/","#pricing":"/pricing/","#about":"/about/","#work":"/portfolio/","#services":"/services/"};if(legacy[location.hash]){location.replace(legacy[location.hash]);return}}const root=document.documentElement,header=document.getElementById("v10-header"),menu=document.getElementById("v10-menu"),nav=document.getElementById("v10-nav"),service=document.querySelector(".v10-service-toggle"),submenu=document.getElementById("v10-services-menu"),small=matchMedia("(max-width:1120px)"),reduce=matchMedia("(prefers-reduced-motion: reduce)"),motion=document.getElementById("site-motion"),skip=document.querySelector(".skip-motion"),videos=[...document.querySelectorAll(".v10-film")];let enabled=false,heroVisible=true;
function setService(open,focus=false){if(!service||!submenu)return;service.setAttribute("aria-expanded",String(open));service.setAttribute("aria-label",open?"Hide service pages":"Show service pages");submenu.hidden=!open;if(focus)service.focus()}
function setMenu(open,focus=false){if(!menu||!nav)return;menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Close navigation":"Open navigation");nav.classList.toggle("v10-open",open);if(!open)setService(false);if(focus)menu.focus()}
header?.classList.add("v10-ready");if(menu&&document.activeElement===menu&&small.matches)setMenu(true);if(service)service.setAttribute("aria-label","Show service pages");menu?.addEventListener("click",()=>setMenu(menu.getAttribute("aria-expanded")!=="true"));service?.addEventListener("click",()=>setService(service.getAttribute("aria-expanded")!=="true"));
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(service?.getAttribute("aria-expanded")==="true"){setService(false,true);return}if(menu?.getAttribute("aria-expanded")==="true")setMenu(false,true)});
document.addEventListener("pointerdown",e=>{if(!header?.contains(e.target)){setService(false);setMenu(false)}});
nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
small.addEventListener?.("change",()=>setMenu(false));
function allowed(){try{return !reduce.matches&&localStorage.getItem("jwd-background-motion")!=="off"}catch{return !reduce.matches}}
function play(v,on){
on=!!(on&&enabled&&!document.hidden&&!navigator.connection?.saveData);
const narrow=matchMedia("(max-width:800px)").matches;
const source=narrow&&v.dataset.mobileSrc?v.dataset.mobileSrc:v.dataset.src;
const poster=narrow&&v.dataset.mobilePoster?v.dataset.mobilePoster:v.dataset.poster||v.getAttribute("poster");
if(poster&&v.getAttribute("poster")!==poster)v.poster=poster;
const changed=on&&v.getAttribute("src")!==source;
if(!on&&(!enabled||navigator.connection?.saveData))delete v.dataset.jwdVideoActive;
if(on===v._v10Wanted&&!changed&&(!on||!v.paused))return;
v._v10Wanted=on;
if(on){
 v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload="auto";v.autoplay=true;
 v.dataset.jwdVideoActive="true";
 if(changed)v.src=source;
 // Native poster remains in place until the first decoded frame. No transparency gate.
 v.play().catch(()=>{});
}else{
 v.autoplay=false;v.pause();
 if(!enabled||navigator.connection?.saveData)delete v.dataset.jwdVideoActive;
}
}
for(const v of videos)v.addEventListener("error",()=>{delete v.dataset.jwdVideoActive});
// If autoplay is declined by an in-app browser, a normal visitor gesture may resume it.
function resumeFromGesture(){if(!enabled||document.hidden||!heroVisible||navigator.connection?.saveData)return;for(const v of videos)if(v.paused&&!v.error)play(v,true)}
document.addEventListener("pointerdown",resumeFromGesture,{passive:true});
document.addEventListener("touchend",resumeFromGesture,{passive:true});
function sync(){enabled=allowed();root.classList.toggle("v10-motion",enabled);if(motion){motion.hidden=false;motion.disabled=reduce.matches;motion.setAttribute("aria-checked",String(enabled));motion.querySelector("span").textContent=reduce.matches?"off (system)":enabled?"on":"off";if(skip)skip.hidden=false}syncVideos()}
motion?.addEventListener("click",()=>{if(reduce.matches)return;try{localStorage.setItem("jwd-background-motion",enabled?"off":"on")}catch{}sync();dispatchEvent(new Event("storage"))});reduce.addEventListener?.("change",sync);addEventListener("storage",sync);
const promo=document.getElementById("jwd-holiday"),hero=document.querySelector(".v10-hero");
const responsive=matchMedia("(max-width:800px)");
// Some in-app browsers resize the whole web view as the toolbars move.
// Capture the CSS viewport once per phone layout. Leave banner sizing live.
if(hero?.matches(".v10-home .v10-hero--home") && window.CSS?.supports("height","100svh")){
 const portrait=matchMedia("(orientation:portrait)");
 let layout="";
 function sizeHomeHero(){
  const next=responsive.matches && portrait.matches ? String(root.clientWidth) : "";
  if(next===layout)return;
  layout=next;
  hero.style.removeProperty("--jwd-home-vh");
  hero.style.removeProperty("--jwd-home-gap");
  if(!layout)return;
  const probe=document.createElement("div");
  probe.style.cssText="position:fixed;visibility:hidden;pointer-events:none;inset:0 auto auto 0;width:0;height:100svh";
  document.body.appendChild(probe);
  const height=probe.getBoundingClientRect().height;
  const gap=getComputedStyle(hero).marginBottom;
  probe.remove();
  if(height>0){
   hero.style.setProperty("--jwd-home-vh",height+"px");
   hero.style.setProperty("--jwd-home-gap",gap);
  }else layout="";
 }
 sizeHomeHero();
 addEventListener("resize",sizeHomeHero,{passive:true});
 addEventListener("pageshow",sizeHomeHero);
 portrait.addEventListener?.("change",sizeHomeHero);
}
let lastPromo=-1;
function measurePromo(){
 const height=Math.round((promo?.offsetHeight||0)*10)/10;
 if(height!==lastPromo){lastPromo=height;root.style.setProperty("--v11-promo-h",height+"px")}
}
function updateHeader(){header?.classList.toggle("v10-scrolled",scrollY>0)}
function syncVideos(){for(const v of videos)play(v,heroVisible)}
if(promo&&"ResizeObserver" in window)new ResizeObserver(measurePromo).observe(promo);
measurePromo();updateHeader();
if(hero&&"IntersectionObserver" in window){
 new IntersectionObserver(entries=>{
  for(const e of entries){
   if(e.intersectionRatio>=.08)heroVisible=true;
   else if(!e.isIntersecting||e.intersectionRatio<.015)heroVisible=false;
  }
  syncVideos()
 },{threshold:[0,.015,.08]}).observe(hero);
 // Stable, untransformed observer targets; reveal only once on desktop.
 const reveal=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
   if(enabled&&!responsive.matches)e.target.classList.add("v12-reveal-started");
   reveal.unobserve(e.target)
  }
 },{threshold:.12});
 for(const el of document.querySelectorAll(".v10-selected-grid > a,.v10-cap-list > a,.v10-gallery-item,.v10-intro-grid > div,.v10-section-head > div"))reveal.observe(el);
}
addEventListener("scroll",updateHeader,{passive:true});
responsive.addEventListener?.("change",()=>{measurePromo();syncVideos()});
addEventListener("resize",measurePromo,{passive:true});
document.addEventListener("visibilitychange",syncVideos);
addEventListener("pagehide",()=>{for(const v of videos)play(v,false)});
addEventListener("pageshow",()=>{measurePromo();updateHeader();sync()});
const year=document.getElementById("y");if(year)year.textContent=String(new Date().getFullYear());
sync();
})();

/* Exact approved prototype shader; single-owner, stable full-block integration. */
(()=>{
"use strict";
const root=document.documentElement,body=document.body,main=document.querySelector("main"),header=document.querySelector("header"),legacy=!body.classList.contains("v10-page"),promo=document.getElementById("jwd-holiday");
if(!main||!header)return;
const reduce=matchMedia("(prefers-reduced-motion: reduce)"),narrow=matchMedia("(max-width:700px)"),vv=window.visualViewport;
if(legacy){const sync=()=>{let on=true;try{on=localStorage.getItem("jwd-background-motion")!=="off"}catch{}root.classList.toggle("v10-motion",on&&!reduce.matches)};sync();addEventListener("storage",sync);reduce.addEventListener?.("change",sync)}
const canvas=document.createElement("canvas");canvas.id="jwd-v26-stage";canvas.setAttribute("aria-hidden","true");body.append(canvas);
let gl,ext,program,quad,blocks=[],frame=0,buildTask=0,building=false,dirty=true,ready=false,hasContext=false,nav=0,safe=0,promoEnd=0,docEnd=0,w=0,h=0,lastScroll=0,lastFrame=0,sceneTime=0,hover=null,queue=[],lastGeometry="",rebuilds=0,draws=0,styleWrites=0;
const diagnostic=new URLSearchParams(location.search).get("diagnostics")==="1";
 let panel,diagDelta=[],diagLast=0,diagLastPaint=0,diagCost=0,diagScrolls=0,diagContextLoss=0;
 if(diagnostic){panel=document.createElement("details");panel.id="jwd-animation-diagnostics";panel.style.cssText="position:fixed;right:8px;bottom:max(8px,env(safe-area-inset-bottom));z-index:101;max-width:min(330px,94vw);padding:8px 10px;background:#0a1521ef;border:1px solid #6babb4;color:#e4f5f8;font:12px/1.35 monospace;border-radius:5px";const title=document.createElement("summary");title.textContent="Animation diagnostics";const pre=document.createElement("pre");pre.style.cssText="margin:6px 0 0;white-space:pre-wrap;font:inherit";pre.textContent="Scroll down, reverse, and check frame timing.";panel.append(title,pre);body.append(panel)}
 function diagnose(now,start,total){
  if(!diagnostic)return;
  const dt=diagLast?now-diagLast:0;if(dt>0&&dt<200){diagDelta.push(dt);if(diagDelta.length>90)diagDelta.shift()}diagLast=now;diagCost=performance.now()-start;
  if(now-diagLastPaint<150)return;diagLastPaint=now;
  const a=diagDelta,mean=a.length?a.reduce((x,y)=>x+y,0)/a.length:0,peak=a.length?Math.max(...a):0;
  panel.querySelector("pre").textContent=["Renderer: "+(hasContext?"WebGL / single layer":"Native fallback"),"Viewport: "+Math.round(vv?.width||innerWidth)+" × "+Math.round(vv?.height||innerHeight),"Layout: "+innerWidth+" × "+innerHeight,"Visual offset: "+Math.round(vv?.offsetLeft||0)+", "+Math.round(vv?.offsetTop||0),"Scroll: "+Math.round(scrollY)+" / sample events "+diagScrolls,"rAF mean / peak: "+mean.toFixed(1)+" / "+peak.toFixed(1)+" ms","Render work: "+diagCost.toFixed(1)+" ms","Draws / completed builds: "+draws+" / "+rebuilds,"Owned / total blocks: "+blocks.filter(b=>b.owned).length+" / "+blocks.length,"Fragments: "+total,"Context losses: "+diagContextLoss,"Boundary top / bottom: "+(root.dataset.jwdParticleTopBoundary||"native")+" / "+(root.dataset.jwdParticleBottomBoundary||"native"),"Band: "+(root.dataset.jwdParticleBand||"0")+" px; top native: "+(root.dataset.jwdParticleAtTop||"false")+", footer native: "+(root.dataset.jwdParticleAtBottom||"false"),"Local only; no information sent."].join("\n")
 }

const protectedSelector=".v10-hero,.hero,#jwd-holiday,header,nav[aria-label=Primary],input,select,textarea,[contenteditable],video,iframe,#x22-trigger,#x22-memorial,.jwd-footer-remembrance,.v10-media,.v10-service-detail-media,.v10-nav,.v10-header";
const islands="a,button,summary,h1,h2,h3,h4,p,li,figure,img,svg,hr,.price,.special-offer,.step,.service-card,.service-row,.amt,.contact-intro,.agency-handoff-grid>article,.v10-gallery-item,.v10-selected-grid>a,.v10-cap-list>a,.jwd-footer-brand,.v10-hero-actions>a";
// Closed disclosure descendants can expose valid layout rectangles even when
// the browser deliberately does not paint them. Respect native disclosure
// ownership before generating any pixels. aria-hidden icons may still be visual.
function disclosureVisible(el){
 if(el.closest("[hidden]"))return false;
 for(let d=el.closest("details:not([open])");d;d=d.parentElement?.closest("details:not([open])")){
  if(d===el)continue;
  const summary=Array.from(d.children).find(child=>child.tagName==="SUMMARY");
  if(!summary||!summary.contains(el))return false
 }
 return true
}
function shown(el){if(!disclosureVisible(el))return false;const s=getComputedStyle(el);return s.display!=="none"&&s.visibility!=="hidden"&&(s.opacity!=="0"||el.classList.contains("v26-owned"))}
function transparent(c){return !c||c==="transparent"||/rgba\(.*[, ]0\s*\)$/.test(c)}
function radius(s){return Math.max(0,parseFloat(s.borderTopLeftRadius)||0)}
function rounded(ctx,x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,Math.min(r,w*.5,h*.5));else ctx.rect(x,y,w,h)}
function splitCSS(s){const parts=[];let depth=0,start=0;for(let i=0;i<s.length;i++){if(s[i]==="(")depth++;else if(s[i]===")")depth--;else if(s[i]===","&&depth===0){parts.push(s.slice(start,i).trim());start=i+1}}parts.push(s.slice(start).trim());return parts}
function brush(ctx,s,x,y,w,h){
 const bg=s.backgroundImage;if(bg==="none")return s.backgroundColor;
 // Preserve simple CSS gradients actually present on the cards. No external image reconstruction.
 if(!bg.startsWith("linear-gradient(")||splitCSS(bg).length!==1)return transparent(s.backgroundColor)?null:s.backgroundColor;
 const parts=splitCSS(bg.slice(16,-1));let angle=180;
 if(/deg$/.test(parts[0]))angle=parseFloat(parts.shift());else if(parts[0].startsWith("to ")){const dir=parts.shift();angle=dir.includes("right")?90:dir.includes("left")?270:dir.includes("top")?0:180}
 const a=angle*Math.PI/180,dx=Math.sin(a),dy=-Math.cos(a),len=Math.abs(w*dx)+Math.abs(h*dy),cx=x+w/2,cy=y+h/2;
 const g=ctx.createLinearGradient(cx-dx*len/2,cy-dy*len/2,cx+dx*len/2,cy+dy*len/2);
 for(let i=0;i<parts.length;i++){const m=parts[i].match(/^(.*?)(?:\s+([\d.]+)%)?$/),stop=m?.[2]===undefined?i/Math.max(1,parts.length-1):+m[2]/100;try{g.addColorStop(Math.min(1,Math.max(0,stop)),m?.[1]||parts[i])}catch{return s.backgroundColor}}
 return g
}
function paintBorder(ctx,s,x,y,w,h){
 for(const [side,xx,yy,ww,hh] of [["Top",x,y,w,parseFloat(s.borderTopWidth)],["Bottom",x,y+h-parseFloat(s.borderBottomWidth),w,parseFloat(s.borderBottomWidth)],["Left",x,y,parseFloat(s.borderLeftWidth),h],["Right",x+w-parseFloat(s.borderRightWidth),y,parseFloat(s.borderRightWidth),h]]){let col=s["border"+side+"Color"];if(ww>0&&hh>0&&s["border"+side+"Style"]!=="none"&&!transparent(col)){ctx.fillStyle=col;ctx.fillRect(xx,yy,ww,hh)}}
}
function paintBox(ctx,el,base,onlyBorder=false){
 const s=getComputedStyle(el),b=el.getBoundingClientRect(),x=b.left-base.left,y=b.top-base.top,w=b.width,h=b.height;if(w<=0||h<=0)return;
 if(!onlyBorder){const color=brush(ctx,s,x,y,w,h);if(color&&!transparent(color)){ctx.save();rounded(ctx,x,y,w,h,radius(s));ctx.clip();ctx.fillStyle=color;ctx.fillRect(x,y,w,h);ctx.restore()}}
 const widths=[s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth].map(parseFloat),same=widths.every(n=>n===widths[0])&&[s.borderTopColor,s.borderRightColor,s.borderBottomColor,s.borderLeftColor].every(n=>n===s.borderTopColor);
 if(!onlyBorder&&radius(s)&&same&&widths[0]&&!transparent(s.borderTopColor)){ctx.strokeStyle=s.borderTopColor;ctx.lineWidth=widths[0];rounded(ctx,x+widths[0]/2,y+widths[0]/2,w-widths[0],h-widths[0],Math.max(0,radius(s)-widths[0]/2));ctx.stroke()}
 else paintBorder(ctx,s,x,y,w,h)
}
function paintSVG(ctx,el,base){
 const b=el.getBoundingClientRect(),v=el.viewBox?.baseVal;if(!v||!v.width||!v.height)return;
 ctx.save();ctx.translate(b.left-base.left,b.top-base.top);ctx.scale(b.width/v.width,b.height/v.height);ctx.translate(-v.x,-v.y);
 for(const e of el.querySelectorAll("path,line,polyline,polygon,circle,ellipse,rect")){
  const s=getComputedStyle(e);let p=new Path2D();const n=k=>parseFloat(e.getAttribute(k))||0;
  switch(e.tagName.toLowerCase()){
  case"path":try{p=new Path2D(e.getAttribute("d")||"")}catch{continue}break;
  case"line":p.moveTo(n("x1"),n("y1"));p.lineTo(n("x2"),n("y2"));break;
  case"circle":p.arc(n("cx"),n("cy"),n("r"),0,Math.PI*2);break;
  case"ellipse":p.ellipse(n("cx"),n("cy"),n("rx"),n("ry"),0,0,Math.PI*2);break;
  case"rect":p.rect(n("x"),n("y"),n("width"),n("height"));break;
  default:const pts=(e.getAttribute("points")||"").trim().split(/[ ,]+/).map(Number);if(pts.length<2)continue;p.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1]);if(e.tagName==="polygon")p.closePath();
  }
  if(s.fill!=="none"&&!transparent(s.fill)){ctx.fillStyle=s.fill;ctx.fill(p)}
  if(s.stroke!=="none"&&!transparent(s.stroke)){ctx.strokeStyle=s.stroke;ctx.lineWidth=parseFloat(s.strokeWidth)||1;ctx.lineCap=s.strokeLinecap||"butt";ctx.lineJoin=s.strokeLinejoin||"miter";ctx.stroke(p)}
 }
 ctx.restore()
}
function paintPseudo(ctx,el,base,which){
 const st=getComputedStyle(el,which),b=el.getBoundingClientRect(),content=st.content;
 if(content==="none"||content==="normal"||st.display==="none"||st.visibility==="hidden")return;
 const text=(content.match(/^["'](.*?)["']/)||[])[1]||"",w=parseFloat(st.width)||0,h=parseFloat(st.height)||0;
 let x=b.left-base.left,y=b.top-base.top,ww=w,hh=h;
 if(st.position==="absolute"){const left=parseFloat(st.left),top=parseFloat(st.top),right=parseFloat(st.right),bottom=parseFloat(st.bottom);if(Number.isFinite(left))x+=left;else if(Number.isFinite(right))x+=b.width-right-w;if(Number.isFinite(top))y+=top;else if(Number.isFinite(bottom))y+=b.height-bottom-h}
 else if(which==="::after"){x+=Math.max(0,b.width-w);y+=Math.max(0,(b.height-h)/2)}
 if(!ww)ww=parseFloat(st.fontSize)||12;if(!hh)hh=parseFloat(st.lineHeight)||parseFloat(st.fontSize)||12;
 ctx.save();
 if(st.transform&&st.transform!=="none"){try{const m=new DOMMatrixReadOnly(st.transform);ctx.translate(x+ww/2,y+hh/2);ctx.transform(m.a,m.b,m.c,m.d,m.e,m.f);ctx.translate(-x-ww/2,-y-hh/2)}catch{}}
 const color=brush(ctx,st,x,y,ww,hh);if(color&&!transparent(color)){rounded(ctx,x,y,ww,hh,radius(st));ctx.fillStyle=color;ctx.fill()}
 if(radius(st)&&parseFloat(st.borderTopWidth)>0){ctx.strokeStyle=st.borderTopColor;ctx.lineWidth=parseFloat(st.borderTopWidth);rounded(ctx,x+.5,y+.5,ww-1,hh-1,radius(st));ctx.stroke()}else paintBorder(ctx,st,x,y,ww,hh)
 if(text){const size=parseFloat(st.fontSize)||12;ctx.font=[st.fontStyle,st.fontWeight,size+"px",st.fontFamily].join(" ");ctx.fillStyle=st.color;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(text,x+ww/2,y+hh/2)}
 ctx.restore()
}
const imageIslandSelector=".v10-selected-grid figure,.v10-gallery-item figure,.v10-project-device";
function isImageIsland(el){return el.matches(imageIslandSelector)&&!!el.querySelector("img")}
function photoShadows(st){
 const value=st.boxShadow;if(!value||value==="none")return [];
 return splitCSS(value).filter(part=>!part.includes("inset")).map(part=>{
  const color=part.match(/rgba?\([^)]*\)|#[a-fA-F0-9]+/)?.[0]||"rgba(0,0,0,.35)";
  const n=[...part.matchAll(/(-?[\d.]+)px/g)].map(m=>+m[1]);return {color,x:n[0]||0,y:n[1]||0,blur:Math.max(0,n[2]||0),spread:n[3]||0}
 })
}
function imageSurfaceBounds(el,r){
 let l=r.left,t=r.top,rr=r.right,bb=r.bottom;
 for(const e of [el,...el.querySelectorAll("img")]){
  const b=e.getBoundingClientRect(),st=getComputedStyle(e);
  for(const sh of photoShadows(st)){const reach=Math.ceil(sh.blur*1.5+Math.max(0,sh.spread));l=Math.min(l,b.left+sh.x-reach);t=Math.min(t,b.top+sh.y-reach);rr=Math.max(rr,b.right+sh.x+reach);bb=Math.max(bb,b.bottom+sh.y+reach)}
 }
 // Preserve the complete visual island, including the existing CSS shadow.
 const pl=Math.ceil(Math.max(0,r.left-l)),pt=Math.ceil(Math.max(0,r.top-t))+5,pr=Math.ceil(Math.max(0,rr-r.right)),pb=Math.ceil(Math.max(0,bb-r.bottom))+5;
 return {left:r.left-pl,top:r.top-pt,right:r.right+pr,bottom:r.bottom+pb,width:r.width+pl+pr,height:r.height+pt+pb,padL:pl,padT:pt}
}
function paintPhotoShadow(ctx,el,base){
 const st=getComputedStyle(el),b=el.getBoundingClientRect(),scale=ctx.getTransform().a;
 for(const sh of photoShadows(st)){
  ctx.save();ctx.shadowColor=sh.color;ctx.shadowBlur=sh.blur*scale;ctx.shadowOffsetX=sh.x*scale;ctx.shadowOffsetY=sh.y*scale;
  const x=b.left-base.left-sh.spread,y=b.top-base.top-sh.spread,w=b.width+2*sh.spread,h=b.height+2*sh.spread;
  if(w>0&&h>0){rounded(ctx,x,y,w,h,Math.max(0,radius(st)+sh.spread));ctx.fillStyle=transparent(st.backgroundColor)?"#050c14":st.backgroundColor;ctx.fill()}
  ctx.restore()
 }
}
function paintPhotoImage(ctx,el,base){
 const b=el.getBoundingClientRect(),st=getComputedStyle(el);
 paintPhotoShadow(ctx,el,base);paintBox(ctx,el,base);
 const left=(parseFloat(st.borderLeftWidth)||0)+(parseFloat(st.paddingLeft)||0),right=(parseFloat(st.borderRightWidth)||0)+(parseFloat(st.paddingRight)||0),top=(parseFloat(st.borderTopWidth)||0)+(parseFloat(st.paddingTop)||0),bottom=(parseFloat(st.borderBottomWidth)||0)+(parseFloat(st.paddingBottom)||0);
 const w=b.width-left-right,h=b.height-top-bottom;if(w<=0||h<=0)return false;
 ctx.save();ctx.translate(b.left-base.left+left,b.top-base.top+top);
 const ok=imageTexture(ctx,el,{width:w,height:h},Math.max(0,radius(st)-Math.max(left,right,top,bottom)));ctx.restore();return ok
}
function paintImageIsland(ctx,el,base){
 const images=[...el.querySelectorAll("img")];if(!images.length||images.some(im=>!im.complete||!im.naturalWidth))return false;
 const st=getComputedStyle(el),r=el.getBoundingClientRect();
 paintPhotoShadow(ctx,el,base);paintBox(ctx,el,base);paintPseudo(ctx,el,base,"::before");
 ctx.save();
 if(st.overflowX==="hidden"||st.overflowY==="hidden"||st.overflowX==="clip"||st.overflowY==="clip"){
  const l=parseFloat(st.borderLeftWidth)||0,t=parseFloat(st.borderTopWidth)||0,rt=parseFloat(st.borderRightWidth)||0,bt=parseFloat(st.borderBottomWidth)||0;
  rounded(ctx,r.left-base.left+l,r.top-base.top+t,r.width-l-rt,r.height-t-bt,Math.max(0,radius(st)-Math.max(l,t,rt,bt)));ctx.clip()
 }
 for(const im of images)if(!paintPhotoImage(ctx,im,base)){ctx.restore();return false}
 ctx.restore();paintPseudo(ctx,el,base,"::after");return true
}
function paintIsland(ctx,el,base,borderOnly=false){
 if(borderOnly){paintBox(ctx,el,base,true);return true}
 if(isImageIsland(el))return paintImageIsland(ctx,el,base);
 const tree=[el,...el.querySelectorAll("*")];
 // Paint nested standard DOM surfaces and actual photo/icon pixels before text.
 for(const e of tree){
  if(e.closest(protectedSelector)||!shown(e))continue;
  const b=e.getBoundingClientRect();if(b.width<=0||b.height<=0||b.bottom<base.top||b.top>base.bottom)continue;
  if(e.closest("svg")&&e.tagName.toLowerCase()!=="svg")continue;
  if(e.tagName==="IMG"){
   if(!e.complete||!e.naturalWidth)return false;
   ctx.save();ctx.translate(b.left-base.left,b.top-base.top);imageTexture(ctx,e,b);ctx.restore();
  }else if(e.tagName.toLowerCase()==="svg")paintSVG(ctx,e,base);
  else{paintBox(ctx,e,base);paintPseudo(ctx,e,base,"::before");paintPseudo(ctx,e,base,"::after");if(e.tagName==="LI"){const st=getComputedStyle(e);if(st.listStyleType==="disc"||st.listStyleType==="circle"||st.listStyleType==="square"){ctx.fillStyle=st.color;const size=Math.max(2,(parseFloat(st.fontSize)||16)*.12);ctx.beginPath();ctx.arc(b.left-base.left-9,b.top-base.top+(parseFloat(st.lineHeight)||16)*.49,size,0,Math.PI*2);if(st.listStyleType==="circle"){ctx.strokeStyle=st.color;ctx.stroke()}else ctx.fill()}}}
 }
 return textTexture(ctx,el,base)
}
function hasBorder(el){let s=getComputedStyle(el);return ["Top","Right","Bottom","Left"].some(k=>parseFloat(s["border"+k+"Width"])>0&&s["border"+k+"Style"]!=="none"&&!transparent(s["border"+k+"Color"]))}
const VERT=`
precision highp float;
attribute vec2 aCorner;
attribute vec2 aCell;
attribute vec3 aSeed;
uniform vec2 uSize,uOrigin,uViewport;
uniform float uTile,uBand,uTravel,uTime;
uniform mediump float uNav;
varying mediump vec2 vUv;
varying mediump float vAlpha,vY;
void main(){
 vec2 extent=min(vec2(uTile),uSize-aCell);
 vec2 base=aCell+extent*.5;
 vec2 center=uOrigin+base;
 float topDist=center.y-uNav;
 float bottomDist=uViewport.y-center.y;
 float dist=min(topDist,bottomDist);
 float edge=smoothstep(0.0,uBand,dist);
 float dir=topDist<bottomDist?-1.0:1.0;
 // Stable per-cell continuous threshold. The same cell reconstructs on reverse.
 float phase=sin(uTravel*.036+aSeed.y*15.0+uTime*.8);
 float threshold=mix(.10,.78,aSeed.x)+phase*.07*(1.0-edge)*edge;
 float alpha=smoothstep(threshold-.16,threshold+.16,edge)*smoothstep(0.0,.18,edge);
 float broken=1.0-smoothstep(.10,.94,edge);
 // Actual geometry displacement and shrink: independent source pixels move
 // outward toward the edge instead of a stationary texture or overlay.
 vec2 drift=vec2((aSeed.y-.5)*56.0+sin(uTravel*.025+aSeed.z*18.0+uTime)*7.0,
  dir*(12.0+40.0*aSeed.z));
 drift*=broken*broken;
 float scale=mix(.24,1.0,smoothstep(0.0,.94,edge));
 if(edge>=.999){alpha=1.0;drift=vec2(0.0);scale=1.0;}
 vec2 pixel=center+drift+(aCorner-.5)*extent*scale;
 vUv=(aCell+aCorner*extent)/uSize;
 vAlpha=alpha;vY=pixel.y;
 gl_Position=vec4(pixel.x/uViewport.x*2.0-1.0,1.0-pixel.y/uViewport.y*2.0,0.0,1.0);
}`;
const FRAG=`
precision mediump float;
uniform sampler2D uTexture;
uniform mediump float uNav,uBottom;
varying mediump vec2 vUv;
varying mediump float vAlpha,vY;
void main(){
 if(vY<uNav||vY>uBottom||vAlpha<.003)discard;
 vec4 color=texture2D(uTexture,vUv);
 gl_FragColor=vec4(color.rgb,color.a*vAlpha);
}`;
function compile(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function setup(){
 gl=canvas.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:false,powerPreference:"high-performance"});
 if(!gl)return false;ext=gl.getExtension("ANGLE_instanced_arrays");if(!ext)return false;
 program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,VERT));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1]),gl.STATIC_DRAW);
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);return true
}
const attr=n=>gl.getAttribLocation(program,n),uni=n=>gl.getUniformLocation(program,n);
let loc={};
function cacheLocations(){for(const n of ["aCorner","aCell","aSeed"])loc[n]=attr(n);for(const n of ["uSize","uOrigin","uViewport","uTile","uNav","uBand","uTravel","uTime","uTexture","uBottom"])loc[n]=uni(n)}
function hash(x,y,z){let n=(Math.imul(x+17,73856093)^Math.imul(y+53,19349663)^Math.imul(z+31,83492791))>>>0;n=Math.imul(n^(n>>>16),0x45d9f3b)>>>0;n=Math.imul(n^(n>>>16),0x45d9f3b)>>>0;return((n^(n>>>16))>>>0)/4294967295}

const grainSegmenter=typeof Intl.Segmenter==="function"?new Intl.Segmenter(undefined,{granularity:"grapheme"}):null;
function textTexture(ctx,el,base){
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node;
 while((node=walker.nextNode())){
  if(!node.textContent.trim())continue;
  const parent=node.parentElement;if(parent.closest(protectedSelector)||!shown(parent))continue;const style=getComputedStyle(parent),size=parseFloat(style.fontSize);
  if(!size||style.display==="none"||style.visibility==="hidden")continue;
  if(style.color==="rgba(0, 0, 0, 0)"||style.color==="transparent")return false;
  ctx.font=[style.fontStyle,style.fontWeight,size+"px",style.fontFamily].join(" ");
  ctx.fillStyle=style.color;ctx.textBaseline="alphabetic";ctx.textAlign="left";
  const spacingSupported="letterSpacing"in ctx,spacing=style.letterSpacing==="normal"?"0px":style.letterSpacing;
  if(spacingSupported)ctx.letterSpacing=spacing;
  const metrics=ctx.measureText("Hg"),asc=metrics.fontBoundingBoxAscent||size*.8,desc=metrics.fontBoundingBoxDescent||size*.2;
  const text=node.textContent,range=document.createRange(),runs=[];let run;
  const pieces=grainSegmenter?[...grainSegmenter.segment(text)].map(p=>({i:p.index,value:p.segment})):Array.from(text).map((value,i,arr)=>({i:arr.slice(0,i).join("").length,value}));
  for(const part of pieces){
   range.setStart(node,part.i);range.setEnd(node,part.i+part.value.length);const b=range.getBoundingClientRect();if(b.width<.1||b.height<.1)continue;
   if(!run||Math.abs(run.top-b.top)>.8){run={top:b.top,left:b.left,right:b.right,height:b.height,text:"",pieces:[]};runs.push(run)}
   run.text+=part.value;run.pieces.push({value:part.value,left:b.left,right:b.right});if(part.value.trim())run.right=Math.max(run.right,b.right)
  }
  for(const run of runs){let value=run.text.trimEnd();if(style.textTransform==="uppercase")value=value.toUpperCase();else if(style.textTransform==="lowercase")value=value.toLowerCase();if(value){const x=run.left-base.left,baseline=run.top-base.top+(run.height-asc-desc)*.5+asc,nativeWidth=run.right-run.left;
    // Preserve browser positions for letter-spaced glyphs on older Canvas, and
    // when shaping metrics differ detect and use the actual DOM grapheme origins.
    const useOrigins=(!spacingSupported&&Math.abs(parseFloat(spacing)||0)>.01)||Math.abs(ctx.measureText(value).width-nativeWidth)>1.5;
    ctx.fillStyle=style.color;if(useOrigins){for(const part of run.pieces){if(!part.value.trim())continue;const v=style.textTransform==="uppercase"?part.value.toUpperCase():style.textTransform==="lowercase"?part.value.toLowerCase():part.value;ctx.fillText(v,part.left-base.left,baseline)}}else ctx.fillText(value,x,baseline);
    if(style.textDecorationLine.includes("underline")){ctx.fillStyle=style.textDecorationColor||style.color;ctx.fillRect(x,baseline+Math.max(1,size*.08),nativeWidth,Math.max(1,size*.045))}}}
 }
 return true
}
function imageTexture(ctx,el,r,clipRadius=null){
 const iw=el.naturalWidth,ih=el.naturalHeight;if(!iw||!ih)return false;
 const s=getComputedStyle(el),fit=s.objectFit;let dw=r.width,dh=r.height,sx=0,sy=0,sw=iw,sh=ih,dx=0,dy=0;
 if(fit==="cover"){const f=Math.max(r.width/iw,r.height/ih);sw=r.width/f;sh=r.height/f;sx=(iw-sw)/2;sy=(ih-sh)/2}
 else if(fit==="contain"||fit==="scale-down"){const f=Math.min(r.width/iw,r.height/ih,fit==="scale-down"?1:Infinity);dw=iw*f;dh=ih*f;dx=(r.width-dw)/2;dy=(r.height-dh)/2}
 const pos=s.objectPosition.split(/\s+/),value=v=>v?.endsWith("%")?parseFloat(v)/100:null,px=value(pos[0]),py=value(pos[1]);
 if(px!==null){if(fit==="cover")sx=(iw-sw)*px;else dx=(r.width-dw)*px}if(py!==null){if(fit==="cover")sy=(ih-sh)*py;else dy=(r.height-dh)*py}
 const radius=clipRadius===null?(parseFloat(s.borderTopLeftRadius)||0):clipRadius;if(radius&&ctx.roundRect){ctx.beginPath();ctx.roundRect(0,0,r.width,r.height,radius);ctx.clip()}
 ctx.drawImage(el,sx,sy,sw,sh,dx,dy,dw,dh);return true
}
// All text-bearing visual surfaces need actual Range bounds, including nested
// flex labels, tight line boxes, link text, buttons and body copy.
function headingSurfaceBounds(el,r){
 let left=r.left,top=r.top,right=r.right,bottom=r.bottom;
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node;
 while((node=w.nextNode())){if(!node.textContent.trim()||!shown(node.parentElement))continue;const range=document.createRange();range.selectNodeContents(node);
  for(const b of range.getClientRects()){if(b.width>0&&b.height>0){left=Math.min(left,b.left);top=Math.min(top,b.top);right=Math.max(right,b.right);bottom=Math.max(bottom,b.bottom)}}
 }
 const pl=Math.ceil(Math.max(0,r.left-left))+2,pt=Math.ceil(Math.max(0,r.top-top))+2,pr=Math.ceil(Math.max(0,right-r.right))+2,pb=Math.ceil(Math.max(0,bottom-r.bottom))+2;
 return {left:r.left-pl,top:r.top-pt,right:r.right+pr,bottom:r.bottom+pb,width:r.width+pl+pr,height:r.height+pt+pb,padL:pl,padT:pt}
}
function makeBlock(el,r,y,i,borderOnly=false,part=false){
 if(borderOnly&&!part){
  const st=getComputedStyle(el),parts=[],spec=[["Top",r.left,r.top,r.width,parseFloat(st.borderTopWidth)],["Bottom",r.left,r.bottom-parseFloat(st.borderBottomWidth),r.width,parseFloat(st.borderBottomWidth)],["Left",r.left,r.top,parseFloat(st.borderLeftWidth),r.height],["Right",r.right-parseFloat(st.borderRightWidth),r.top,parseFloat(st.borderRightWidth),r.height]];
  for(const [side,x0,y0,w0,h0] of spec){if(w0<=0||h0<=0||st["border"+side+"Style"]==="none"||transparent(st["border"+side+"Color"]))continue;const t=makeBlock(el,{left:x0,top:y0,right:x0+w0,bottom:y0+h0,width:w0,height:h0},y,i+parts.length,true,true);if(t){t.dx=x0-r.left;t.dy=y0-r.top;parts.push(t)}}
  return parts.length?{el,x:r.left,y:r.top+y,w:r.width,h:r.height,borderOnly:true,owned:false,parts}:null
 }
 const domW=r.width,domH=r.height,imageIsland=!borderOnly&&isImageIsland(el),heading=!borderOnly&&!!el.textContent.trim();
 if(imageIsland)r=imageSurfaceBounds(el,r);else if(heading)r=headingSurfaceBounds(el,r);
 if(r.width<=0||r.height<=0||r.width>1800||r.height>1800)return null;
 const scale=Math.min(1.5,Math.max(1,devicePixelRatio||1)),source=document.createElement("canvas");
 source.width=Math.max(1,Math.ceil(r.width*scale));source.height=Math.max(1,Math.ceil(r.height*scale));
 const ctx=source.getContext("2d");ctx.scale(source.width/r.width,source.height/r.height);
 if(!paintIsland(ctx,el,r,borderOnly))return null;
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const tile=narrow.matches?3.25:4,cols=Math.ceil(r.width/tile),rows=Math.ceil(r.height/tile)+(imageIsland?1:0),data=new Float32Array(cols*rows*5);let k=0;
 // Photo surfaces have aligned continuous source pixels but a staggered
 // vertical cell lattice, eliminating a synchronized transition row. The
 // 5px transparent source padding safely absorbs the fractional end cells.
 for(let cy=0;cy<rows;cy++)for(let cx=0;cx<cols;cx++){data[k++]=cx*tile;data[k++]=imageIsland?Math.min(r.height-.01,cy*tile-hash(cx,0,i*3+11)*tile):cy*tile;data[k++]=hash(cx,cy,i*3);data[k++]=hash(cx,cy,i*3+1);data[k++]=hash(cx,cy,i*3+2)}
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 return {el,x:r.left,y:r.top+y,w:r.width,h:r.height,domW,domH,padL:r.padL||0,padT:r.padT||0,imageIsland,heading,tile,cols,rows,texture,buffer,seed:i,owned:false,borderOnly}
}

function allowed(){return hasContext&&root.classList.contains("v10-motion")&&!root.classList.contains("x22-open")&&!reduce.matches&&!document.hidden&&!document.activeElement?.matches(":focus-visible")&&!document.activeElement?.closest("form")}
function ownership(b,on){if(b.owned===on)return;b.owned=on;b.el.classList.toggle(b.borderOnly?"v27-border-owned":"v26-owned",on);styleWrites++}
function clearOwnership(){for(const b of blocks)ownership(b,false);root.classList.remove("v26-active");lastFrame=0}
function disposeBlock(b){ownership(b,false);for(const part of b.parts||[b]){gl?.deleteTexture(part.texture);gl?.deleteBuffer(part.buffer)}}
function targets(){
 const out=[],roots=[main,document.querySelector("footer")].filter(Boolean);
 function walk(el){
  if(el.matches(protectedSelector)||!shown(el))return;
  const st=getComputedStyle(el),box=el.getBoundingClientRect();
  if(box.width<2||box.height<2)return;
  if(isImageIsland(el)){
   const images=[...el.querySelectorAll("img")];
   if(images.every(im=>im.complete&&im.naturalWidth)&&box.width<=1800&&box.height<=1800)out.push({el,borderOnly:false,top:box.top+scrollY,bottom:box.bottom+scrollY});
   return
  }
  // A logo and wrapping label must share one complete texture, never child ownership.
  if(el.matches(".jwd-footer-brand")&&[...el.querySelectorAll("img")].some(im=>!im.complete||!im.naturalWidth))return;
  const photoContainer=el.tagName!=="IMG"&&!!el.querySelector("img")&&!el.classList.contains("jwd-footer-brand");const selectable=(!photoContainer&&el.matches(islands))||(!el.children.length&&el.textContent.trim()&&["SPAN","STRONG","SMALL","DIV","B","EM","DT","DD"].includes(el.tagName));
  const prohibited=!!el.querySelector(protectedSelector);
  const photoReady=[...el.querySelectorAll("img")].every(im=>im.complete&&im.naturalWidth);
  if(selectable&&!prohibited&&photoReady&&box.width<=1800&&box.height<=1800&&(!(el.tagName==="IMG")||el.complete&&el.naturalWidth)){
   out.push({el,borderOnly:false,top:box.top+scrollY,bottom:box.bottom+scrollY});return
  }
  // Decorative border gets independent ownership; do not rasterize background sections/films.
  if(hasBorder(el)&&box.width<=1800&&box.height<=1800&&!el.matches("form,fieldset"))out.push({el,borderOnly:true,top:box.top+scrollY,bottom:box.bottom+scrollY});
  for(const child of el.children)walk(child)
 }
 for(const el of roots)walk(el);
 return out
}
// Full source blocks are drawn exactly like the approved demo. Native source
// remains visible until the corresponding GPU block has actually been drawn.
function sortQueue(){
 const y=Number.isFinite(vv?.pageTop)?vv.pageTop:scrollY,h=vv?.height||innerHeight;
 const dist=q=>q.bottom<y?y-q.bottom:q.top>y+h?q.top-(y+h):0;
 queue.sort((a,b)=>dist(a)-dist(b)||a.top-b.top)
}
function enqueue(){
 const list=targets(),known=new Set(blocks.map(b=>b.el)),pending=new Set(queue.map(x=>x.el));
 for(let i=0;i<list.length;i++){const q=list[i];if(!known.has(q.el)&&!pending.has(q.el)&&!blocks.some(b=>!b.borderOnly&&!q.borderOnly&&(b.el.contains(q.el)||q.el.contains(b.el))))queue.push({...q,i})}
 for(const q of list){if(!q.borderOnly&&q.el.querySelector("img")&&blocks.some(b=>!b.borderOnly&&q.el.contains(b.el))){for(const im of q.el.querySelectorAll("img")){if(im.complete&&im.naturalWidth&&!known.has(im)&&!pending.has(im)&&!blocks.some(b=>!b.borderOnly&&b.el.contains(im))){const r=im.getBoundingClientRect();queue.push({el:im,borderOnly:false,top:r.top+scrollY,bottom:r.bottom+scrollY,i:1000+queue.length})}}}}
 sortQueue()
 if(queue.length&&!building){building=true;buildTask=window.requestIdleCallback?requestIdleCallback(buildBatch,{timeout:90}):setTimeout(()=>buildBatch(null),16)}
}
function buildOne(q){
 if(!shown(q.el)||(q.replace&&!blocks.includes(q.replace)))return false;
 try{const r=q.el.getBoundingClientRect(),b=makeBlock(q.el,r,scrollY,q.i,q.borderOnly);if(b){
   if(q.replace&&blocks.includes(q.replace)){const old=q.replace;b.owned=old.owned;gl.deleteTexture(old.texture);gl.deleteBuffer(old.buffer);blocks[blocks.indexOf(old)]=b}
   else blocks.push(b);
   ready=true;return true
  }}catch(e){console.warn("JWD native source retained",e)}
 return false
}
function buildBatch(deadline){
 buildTask=0;if(!hasContext){building=false;return}
 sortQueue();let n=0,start=performance.now();while(queue.length&&(n===0||deadline?.timeRemaining?.()>6||performance.now()-start<12)&&n<6){buildOne(queue.shift());n++}
 if(queue.length){buildTask=window.requestIdleCallback?requestIdleCallback(buildBatch,{timeout:90}):setTimeout(()=>buildBatch(null),16)}
 else{building=false;rebuilds++}
 if(ready)request()
}
function primeViewport(budget=18){
 sortQueue();const y=Number.isFinite(vv?.pageTop)?vv.pageTop:scrollY,h=vv?.height||innerHeight,start=performance.now();let n=0;
 while(queue.length&&((!ready&&n===0)||(queue[0].top<y+h+400&&queue[0].bottom>y-160))&&(n===0||performance.now()-start<budget)){buildOne(queue.shift());n++}
 return n
}
function retireHidden(){
 const hidden=blocks.filter(b=>!disclosureVisible(b.el));
 if(hidden.length){for(const b of hidden)disposeBlock(b);blocks=blocks.filter(b=>!hidden.includes(b))}
 queue=queue.filter(q=>disclosureVisible(q.el)&&(!q.replace||blocks.includes(q.replace)))
}
let disclosureDirty=false;
function measure(){
 retireHidden();dirty=false;const y=scrollY;
 nav=header.offsetHeight;safe=parseFloat(getComputedStyle(header).top)||0;promoEnd=promo&&!promo.hidden?promo.offsetHeight:0;docEnd=root.scrollHeight;
 let replaced=[];
 for(const b of blocks){
  const r=b.el.getBoundingClientRect();
  if(Math.abs(r.width-(b.domW??b.w))>1||Math.abs(r.height-(b.domH??b.h))>1){disposeBlock(b);replaced.push(b)}else{b.x=r.left-(b.padL||0);b.y=r.top+y-(b.padT||0);for(const part of b.parts||[]){part.x=b.x+part.dx;part.y=b.y+part.dy}}
 }
 if(replaced.length)blocks=blocks.filter(b=>!replaced.includes(b));
 enqueue();
}
function schedule(){dirty=true;request()}
function viewport(){
 const ww=vv?.width||innerWidth,hh=vv?.height||innerHeight;
 if(w!==ww||h!==hh){w=ww;h=hh;const dpr=Math.min(1.5,devicePixelRatio||1);canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));canvas.style.width=w+"px";canvas.style.height=h+"px";gl.viewport(0,0,canvas.width,canvas.height)}
}
function drawRows(b,first,last){
 first=Math.max(0,Math.min(b.rows,first));last=Math.max(first,Math.min(b.rows,last));if(last<=first)return 0;
 gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);gl.enableVertexAttribArray(loc.aCell);gl.vertexAttribPointer(loc.aCell,2,gl.FLOAT,false,20,first*b.cols*20);ext.vertexAttribDivisorANGLE(loc.aCell,1);
 gl.enableVertexAttribArray(loc.aSeed);gl.vertexAttribPointer(loc.aSeed,3,gl.FLOAT,false,20,first*b.cols*20+8);ext.vertexAttribDivisorANGLE(loc.aSeed,1);
 const n=(last-first)*b.cols;ext.drawArraysInstancedANGLE(gl.TRIANGLES,0,6,n);return n
}
function draw(now){
 const drawStart=diagnostic?performance.now():0;frame=0;if(!allowed()){clearOwnership();return}if(dirty)measure();if(disclosureDirty){disclosureDirty=false;primeViewport(24)}if(!ready||queue.length&&now-lastScroll<120)primeViewport(24);if(!ready)return;
 viewport();const y=Number.isFinite(vv?.pageTop)?vv.pageTop:scrollY+(vv?.offsetTop||0),x=vv?.offsetLeft||0;
 // Native, perfectly clear top; the following content is already prepared.
 // Keep the established renderer ready without showing a canvas or hiding the DOM.
 const atTop=scrollY<=1||y<=1;
 if(atTop){
  if(root.classList.contains("v26-active")||blocks.some(b=>b.owned))clearOwnership();
  root.dataset.jwdParticleMode="webgl-instanced";root.dataset.jwdParticleCells="0";root.dataset.jwdParticleScroll=String(Math.max(0,Math.round(y)));root.dataset.jwdParticleAtTop="true";root.dataset.jwdParticleAtBottom="false";root.dataset.jwdParticleTopBoundary="native";root.dataset.jwdParticleBottomBoundary="native";root.dataset.jwdParticleBand="0";
  if(!root.dataset.jwdParticleFirstReadyMs)root.dataset.jwdParticleFirstReadyMs=String(Math.round(performance.now()));
  diagnose(now,drawStart,0);return
 }
 root.dataset.jwdParticleAtTop="false";
 const anchor=Math.max(0,Math.min(y,Math.max(0,docEnd-h))),geom="translate3d("+x+"px,"+anchor+"px,0)";
 if(geom!==lastGeometry){canvas.style.transform=geom;lastGeometry=geom}
 if(!lastFrame)lastFrame=now;sceneTime+=Math.min(32,now-lastFrame)/1000;lastFrame=now;
 const top=legacy?Math.max(0,y-anchor):Math.max(0,y-anchor,Math.max(promoEnd,scrollY+safe)+nav-anchor),bottom=Math.min(h,y+h-anchor),band=Math.min(Math.max(24,(bottom-top)*.25),w<700?80:104);
 // Stop fading the footer at the actual or native scroll limit, so all controls
 // and the remembrance trigger can be reached without a visual fade.
 const atBottom=y+h>=docEnd-2||scrollY+document.documentElement.clientHeight>=docEnd-2;
 root.dataset.jwdParticleTopBoundary=String(Math.round(top));root.dataset.jwdParticleBottomBoundary=String(Math.round(bottom));root.dataset.jwdParticleBand=String(Math.round(band));root.dataset.jwdParticleAtBottom=String(atBottom);
 gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(program);gl.uniform2f(loc.uViewport,w,h);gl.uniform1f(loc.uNav,top);gl.uniform1f(loc.uBottom,bottom);gl.uniform1f(loc.uBand,band);gl.uniform1f(loc.uTravel,y);gl.uniform1f(loc.uTime,sceneTime);gl.uniform1i(loc.uTexture,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(loc.aCorner);gl.vertexAttribPointer(loc.aCorner,2,gl.FLOAT,false,0,0);ext.vertexAttribDivisorANGLE(loc.aCorner,0);
 let total=0;
 for(const b of blocks){
  const py=b.y-anchor,visible=py+b.h>=top-70&&py<=bottom+70;
  const footerNative=atBottom&&(!!b.el.closest("footer")||(!document.querySelector("footer")&&py+b.h>=bottom-band));
  // Only the fully reconstructed interior is native. Keep all edge and
  // offscreen sources exclusively GPU-owned to prevent boundary reappearance.
  // Preserve a never-acquired clear heading natively; after edge entry,
  // hold one owner across reversals to avoid sharp/soft type switching.
  const centerNative=py>=top+band+6&&py+b.h<=bottom-band-6&&!b.owned;
  if(footerNative||centerNative){ownership(b,false);continue}
  // Single ownership persists even outside the GL draw window: never restore a
  // prepared native source beyond either completed dissolve boundary. Draw only
  // viewport rows; the original remains hidden until focus/off/top/footer-end.
  ownership(b,true);
  if(!visible)continue;
  for(const part of b.parts||[b]){
   const pY=part.y-anchor;if(pY+part.h<top-70||pY>bottom+70)continue;
   gl.uniform2f(loc.uSize,part.w,part.h);gl.uniform2f(loc.uOrigin,part.x-x,pY);gl.uniform1f(loc.uTile,part.tile);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,part.texture);
   total+=drawRows(part,Math.floor((top-70-pY)/part.tile),Math.ceil((bottom+70-pY)/part.tile))
  }
 }
 if(!root.classList.contains("v26-active"))root.classList.add("v26-active");draws++;if(!root.dataset.jwdParticleFirstReadyMs)root.dataset.jwdParticleFirstReadyMs=String(Math.round(performance.now()));root.dataset.jwdParticleMode="webgl-instanced";root.dataset.jwdParticleCells=String(total);root.dataset.jwdParticleScroll=String(Math.round(y));root.dataset.jwdParticleDraws=String(draws);root.dataset.jwdParticleBuilds=String(rebuilds);root.dataset.jwdParticleOwnershipWrites=String(styleWrites);root.dataset.jwdImageIslands=String(blocks.filter(b=>b.imageIsland).length);root.dataset.jwdImageIslandsOwned=String(blocks.filter(b=>b.imageIsland&&b.owned).length);
 diagnose(now,drawStart,total);if(now-lastScroll<130)request();else lastFrame=0
}
function request(){if(!frame&&hasContext)frame=requestAnimationFrame(draw)}
let motionBooted=false,bootScheduled=false,heroStartupTimer=0;
function initialize(){
 if(!root.classList.contains("v10-motion")||reduce.matches){bootScheduled=false;return}
 if(motionBooted&&hasContext)return;
 motionBooted=true;clearTimeout(heroStartupTimer);
 if(!hasContext){try{hasContext=setup();if(hasContext)cacheLocations()}catch(e){console.warn("JWD native fallback",e);hasContext=false}if(!hasContext){root.dataset.jwdParticleMode="native-fallback";return}}
 for(const im of document.querySelectorAll(".jwd-footer-brand img[loading=lazy]"))im.loading="eager";
 dirty=true;measure();primeViewport(40);request();for(const im of main.querySelectorAll("img[loading=lazy]")){if(im.getBoundingClientRect().top<innerHeight*3)im.loading="eager"}
}
function scheduleMotionBoot(){
 if(motionBooted||bootScheduled||!root.classList.contains("v10-motion")||reduce.matches)return;
 bootScheduled=true;
 const v=main.querySelector(".v10-film");
 if(!v||!v.dataset.jwdVideoActive){initialize();return}
 // Give the active hero its first painted moving frame before compiling shaders
 // and rasterizing offscreen content. A first scroll always takes precedence.
 const begin=()=>{if(motionBooted)return;requestAnimationFrame(()=>requestAnimationFrame(initialize))};
 if(v.readyState>=2&&!v.paused&&v.currentTime>0.035)begin();
 else if(typeof v.requestVideoFrameCallback==="function"){
  const frame=(_,m)=>{if(motionBooted)return;if(m.mediaTime>0.035)begin();else v.requestVideoFrameCallback(frame)};
  v.requestVideoFrameCallback(frame);
 }else v.addEventListener("playing",begin,{once:true});
 v.addEventListener("error",begin,{once:true});
 // Autoplay refusal, reduced-data/browser restrictions or an offline video
 // must never block natural scrolling. No user-visible loading delay.
 heroStartupTimer=setTimeout(begin,1100);
}
function sync(){if(!allowed()){clearOwnership();if(!hasContext&&root.classList.contains("v10-motion"))scheduleMotionBoot();return}request()}
addEventListener("scroll",()=>{diagScrolls++;if(!motionBooted)initialize();if(diagScrolls===1)root.dataset.jwdParticleFirstScrollReady=String(ready);lastScroll=performance.now();request()},{passive:true});addEventListener("resize",schedule,{passive:true});vv?.addEventListener("resize",request,{passive:true});vv?.addEventListener("scroll",request,{passive:true});
addEventListener("pageshow",schedule);addEventListener("pagehide",clearOwnership);document.addEventListener("visibilitychange",sync);reduce.addEventListener?.("change",sync);document.addEventListener("focusin",sync);document.addEventListener("focusout",()=>requestAnimationFrame(sync));
let priorMotion=root.classList.contains("v10-motion"),priorModal=root.classList.contains("x22-open");
new MutationObserver(()=>{const motion=root.classList.contains("v10-motion"),modal=root.classList.contains("x22-open");if(motion!==priorMotion||modal!==priorModal){priorMotion=motion;priorModal=modal;sync()}}).observe(root,{attributes:true,attributeFilter:["class"]});
if("ResizeObserver"in window){const ro=new ResizeObserver(schedule);for(const el of [main,header,promo,document.querySelector("footer")].filter(Boolean))ro.observe(el)}
document.addEventListener("load",e=>{if(hasContext&&e.target.tagName==="IMG"&&(main.contains(e.target)||e.target.closest(".jwd-footer-brand"))){enqueue();schedule()}},true);
document.addEventListener("pointerover",e=>{if(e.pointerType==="mouse"){const a=e.target.closest("a,button,summary");if(a!==hover){hover=a;request()}}},{passive:true});
document.addEventListener("pointerout",e=>{if(hover&&!hover.contains(e.relatedTarget)){hover=null;request()}},{passive:true});
canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();diagContextLoss++;hasContext=false;ready=false;clearOwnership();blocks=[];queue=[];building=false;root.dataset.jwdParticleMode="native-fallback"});
canvas.addEventListener("webglcontextrestored",()=>{motionBooted=false;bootScheduled=false;initialize()});
scheduleMotionBoot();
 document.fonts?.ready.then(()=>{
  if(!hasContext){scheduleMotionBoot();return}
  // Font loading never gates the first frame. Replace already rendered text textures atomically.
  for(const b of blocks)if(!b.borderOnly&&b.el.textContent.trim()&&!queue.some(q=>q.el===b.el))queue.push({el:b.el,borderOnly:false,top:b.y,bottom:b.y+b.h,i:b.seed??700+queue.length,replace:b});
  if(queue.length&&!building){building=true;buildTask=window.requestIdleCallback?requestIdleCallback(buildBatch,{timeout:120}):setTimeout(()=>buildBatch(null),16)}
  schedule()
 });
 // Native open/hidden changes alter which pixels really exist. The old
 // implementation rebuilt only the summary and left stale answer textures.
 new MutationObserver(records=>{
  if(!records.some(r=>r.attributeName==="hidden"||r.target.tagName==="DETAILS"))return;
  retireHidden();
  if(hasContext)for(const record of records){
   const detail=record.target;if(record.attributeName!=="open"||detail.tagName!=="DETAILS")continue;
   const summary=Array.from(detail.children).find(child=>child.tagName==="SUMMARY");
   const b=blocks.find(b=>!b.borderOnly&&b.el===summary);
   if(b){queue=queue.filter(q=>q.el!==summary);buildOne({el:summary,borderOnly:false,top:b.y,bottom:b.y+b.h,i:b.seed??0,replace:b})}
  }
  disclosureDirty=true;schedule()
 }).observe(main,{subtree:true,attributes:true,attributeFilter:["open","hidden"]});
})();
