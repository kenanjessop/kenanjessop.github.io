(() => {
 const bar=document.querySelector(".jwd-mobile-edge");
 if(!bar)return;
 const profile=matchMedia("(max-width:950px)");
 const root=document.documentElement;
 function size(){
  if(!profile.matches){root.style.removeProperty("--jwd-mobile-nav-height");return}
  const v=Math.ceil(bar.getBoundingClientRect().height);
  if(v>0)root.style.setProperty("--jwd-mobile-nav-height",v+"px");
 }
 if(typeof ResizeObserver==="function")new ResizeObserver(size).observe(bar);
 window.addEventListener("pageshow",size);
 // WebKit may position keyboard focus beneath the sticky masthead when
 // traversing upward at short viewport heights. Keep the focused control visible.
 document.addEventListener("focusin",event=>{
  const el=event.target;
  if(!profile.matches||bar.contains(el)||!(el instanceof HTMLElement)||!el.matches(":focus-visible"))return;
  requestAnimationFrame(()=>{
   if(el!==document.activeElement||!profile.matches)return;
   const bounds=el.getBoundingClientRect(),top=bar.getBoundingClientRect().bottom;
   if(top>0&&bounds.top>=0&&bounds.top<top&&bounds.bottom>0){
    window.scrollBy({top:bounds.top-top-8,behavior:"instant"});
   }
  });
 });
 if(profile.addEventListener)profile.addEventListener("change",size);
 else profile.addListener?.(size);
 size();
})();
