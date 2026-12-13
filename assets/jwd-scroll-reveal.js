/* Restores the original geometric viewport-edge scrub, without touching hero media. */
(() => {
  const preferences=[matchMedia("(prefers-reduced-motion: reduce)"),matchMedia("(prefers-contrast: more)")];
  const main=document.querySelector("main");
  if(!main||!window.requestAnimationFrame)return;
  const selectors=[
    ["section:not(.hero) h2",.29,13],
    ["section:not(.hero) .sub, #contact .contact-intro, .build-note, .about-intro > p",.49,9],
    [".capabilities article, .benefit, .steps > .step, .workGrid > .project, .priceGrid > .price, .special-offer",.32,14]
  ];
  const nodes=selectors.flatMap(([qs,floor,lift])=>[...main.querySelectorAll(qs)].map(el=>({
    el,floor,lift,amount:1,shift:0,
    stagger:el.parentElement.matches(".capabilities,.benefits,.steps,.workGrid,.priceGrid,.special-pricing")?
      Math.min(2,[...el.parentElement.children].indexOf(el)%3)*14:0
  })));
  const header=document.querySelector("body > header");
  const viewport=window.visualViewport;
  const observer=typeof ResizeObserver==="function"?new ResizeObserver(queue):null;
  const canLift=window.CSS?.supports("translate","0 1px");
  let frame=0,enabled=false;
  const clamp=x=>Math.min(1,Math.max(0,x));
  function paint(){
    frame=0;
    if(!enabled)return;
    const viewTop=viewport?.offsetTop||0;
    const bottom=viewTop+(viewport?.height||document.documentElement.clientHeight);
    const top=Math.max(viewTop,header?.getBoundingClientRect().bottom||0);
    const band=Math.max(49,Math.min(138,(bottom-top)*.18));
    // The previous CSS translation is excluded from measurement; read every
    // rect before writing. No scroll listeners perform layout work directly.
    const focus=document.activeElement;
    const result=nodes.map(item=>{
      if(focus&&item.el.contains(focus))return [1,0];
      const b=item.el.getBoundingClientRect();
      const offset=canLift?item.shift:0;
      const depth=Math.min(bottom-(b.top-offset),b.bottom-offset-top);
      const t=clamp(depth/(band+item.stagger));
      const eased=t*t*(3-2*t);
      return [Math.round((item.floor+(1-item.floor)*Math.pow(eased,1.22))*1000)/1000,
              Math.round((1-eased)*item.lift*10)/10];
    });
    nodes.forEach((item,i)=>{
      const [amount,shift]=result[i];
      if(amount===item.amount&&shift===item.shift)return;
      item.amount=amount;item.shift=shift;
      if(amount===1&&shift===0){
        item.el.removeAttribute("data-scroll-reveal");
        item.el.style.removeProperty("--jwd-appear");
        item.el.style.removeProperty("--jwd-rise");
      }else{
        item.el.dataset.scrollReveal="";
        item.el.style.setProperty("--jwd-appear",String(amount));
        item.el.style.setProperty("--jwd-rise",shift+"px");
      }
    });
  }
  function queue(){if(enabled&&!frame)frame=requestAnimationFrame(paint)}
  function settings(){
    const shouldAnimate=preferences.every(query=>!query.matches);
    if(enabled===shouldAnimate)return;
    enabled=shouldAnimate;
    const method=enabled?"addEventListener":"removeEventListener";
    for(const event of ["scroll","resize","pageshow","hashchange"])
      window[method](event,queue,{passive:true});
    viewport?.[method]("resize",queue,{passive:true});
    viewport?.[method]("scroll",queue,{passive:true});
    document[method]("focusin",queue);
    document[method]("focusout",queue);
    if(enabled){observer?.observe(main);if(header)observer?.observe(header);queue();}
    else{
      observer?.disconnect();if(frame)cancelAnimationFrame(frame);frame=0;
      for(const {el} of nodes){
        el.removeAttribute("data-scroll-reveal");
        el.style.removeProperty("--jwd-appear");
        el.style.removeProperty("--jwd-rise");
      }
      nodes.forEach(item=>{item.amount=1;item.shift=0});
    }
  }
  for(const preference of preferences){
    if(preference.addEventListener)preference.addEventListener("change",settings);
    else preference.addListener?.(settings);
  }
  settings();
})();
