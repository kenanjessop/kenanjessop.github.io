(() => {
  const os=matchMedia("(prefers-reduced-motion: reduce)");
  const small=matchMedia("(max-width: 800px), (pointer: coarse)");
  const stage=document.getElementById("orbit-stage");
  const video=stage?.querySelector("video");
  const button=document.getElementById("site-motion");
  const skip=document.querySelector(".skip-motion");
  if(!stage||!video||!button)return;
  let paused=false,onScreen=false,blocked=false,scheduled=false,sourceReady=false,inFlight=false;
  let objectURL, streamReader, generation=0, firstFramePending=false;
  const warm=window.__jwdWarm;
  delete window.__jwdWarm;
  let waitingTimer;
  try{paused=localStorage.getItem("jwd-background-motion")==="off";}catch{}
  function permitted(){return !os.matches&&!paused;}
  function visible(){return permitted()&&onScreen&&!document.hidden;}
  function controls(){
    button.hidden=false;
    if(skip)skip.hidden=false;
    button.disabled=os.matches;
    button.setAttribute("aria-checked",String(permitted()));
    button.querySelector("span").textContent=os.matches?"off (system)":paused?"off":"on";
  }
  function bind(src,transport) {
    sourceReady=true;
    stage.dataset.transport=transport;
    video.src=src;
    video.preload="auto";
    update();
  }
  function useObject(blob){
    if(blob.size<1000)throw new Error("Incomplete media");
    if(objectURL)URL.revokeObjectURL(objectURL);
    objectURL=URL.createObjectURL(blob);
    bind(objectURL,"blob");
  }
  function ordinary(url,response){
    return (response || fetch(url,{headers:{Range:"bytes=0-1"},credentials:"same-origin"}))
      .then(async reply=>{
        if(!reply)throw new Error("Media unavailable");
        if(reply.status===206){bind(url,"range");return;}
        if(reply.status!==200)throw new Error("Media unavailable");
        useObject(await reply.blob());
      });
  }
  function stream(API,format,response,onFail){
    let ms, buffer, done=false;
    const stamp=++generation;
    function fail(){
      if(done||stamp!==generation)return;
      done=true;
      clearTimeout(deadline);
      streamReader?.cancel().catch(()=>{});
      video.pause();
      video.removeAttribute("src");
      sourceReady=false;inFlight=false;firstFramePending=false;
      if(objectURL){URL.revokeObjectURL(objectURL);objectURL=undefined;}
      onFail();
    }
    // Some vendor engines advertise MSE even when their media pipeline
    // cannot attach it. Keep the established MP4 path as a bounded fallback.
    const deadline=setTimeout(()=>{if(video.readyState<2)fail();},2400);
    try{ms=new API();objectURL=URL.createObjectURL(ms);}
    catch{fail();return;}
    ms.addEventListener("sourceclose",()=>{if(!done)fail();},{once:true});
    ms.addEventListener("sourceopen",async()=>{
      try{
        buffer=ms.addSourceBuffer(format);
        const r=await response;
        if(!r?.ok||!r.body?.getReader)throw new Error("Streaming unavailable");
        streamReader=r.body.getReader();
        for(;;){
          const chunk=await streamReader.read();
          if(done||stamp!==generation)return;
          if(chunk.done)break;
          await new Promise((ok,no)=>{
            const clear=()=>{buffer.removeEventListener("updateend",finish);buffer.removeEventListener("error",error);buffer.removeEventListener("abort",error);};
            const finish=()=>{clear();ok();};
            const error=()=>{clear();no(new Error("Buffer rejected"));};
            buffer.addEventListener("updateend",finish);
            buffer.addEventListener("error",error);
            buffer.addEventListener("abort",error);
            try{buffer.appendBuffer(chunk.value);}catch{error();}
          });
        }
        if(ms.readyState==="open")ms.endOfStream();
        clearTimeout(deadline);done=true;
      }catch{fail();}
    },{once:true});
    bind(objectURL,"stream");
  }
  function assign(){
    if(scheduled)return;
    scheduled=true;
    if(!video.canPlayType("video/mp4")){blocked=true;return;}
    video.defaultMuted=true;video.muted=true;video.playsInline=true;
    video.disableRemotePlayback=true;
    const mobile=small.matches||navigator.connection?.saveData;
    const url="assets/jwd-systems-"+(mobile?"mobile":"desktop")+".mp4";
    const format='video/mp4; codecs="avc1.'+(mobile?'64001f':'640020')+'"';
    const API=[window.ManagedMediaSource,window.MediaSource].find(api=>api?.isTypeSupported?.(format));
    const warmed=warm?.mobile===mobile&&warm.streaming===!!API?warm.response:null;
    const fallback=(r=null)=>ordinary(url,r).catch(()=>{
      if(r)ordinary(url).catch(()=>{blocked=true;if(visible())stage.dataset.mode="fallback";});
      else{blocked=true;if(visible())stage.dataset.mode="fallback";}
    });
    if(API){
      const path=url.replace(".mp4","-stream.mp4");
      stream(API,format,warmed||fetch(path,{credentials:"same-origin"}),()=>fallback());
    }else fallback(warmed);
  }
  function update(){
    controls();
    if(!visible()){
      clearTimeout(waitingTimer);
      delete stage.dataset.running;
      video.pause();
      if(!permitted())stage.dataset.mode="still";
      return;
    }
    stage.dataset.running="";
    if(!stage.dataset.mode||stage.dataset.mode==="still")stage.dataset.mode="fallback";
    assign();
    if(blocked||!sourceReady||inFlight||!video.paused)return;
    inFlight=true;
    try{
      Promise.resolve(video.play()).catch(e=>{
        if(!visible()||e?.name==="AbortError")return;
        blocked=true;stage.dataset.mode="fallback";
      }).finally(()=>{inFlight=false;});
    }catch{inFlight=false;blocked=true;stage.dataset.mode="fallback";}
  }
  function live(){
    clearTimeout(waitingTimer);
    if(!visible()||stage.dataset.mode==="film"||firstFramePending)return;
    firstFramePending=true;
    const id=generation;
    const show=()=>{
      firstFramePending=false;
      if(id===generation&&visible()&&!video.paused&&video.readyState>=2)stage.dataset.mode="film";
    };
    if(typeof video.requestVideoFrameCallback==="function")video.requestVideoFrameCallback(show);
    // WebKit may defer the video-frame callback even after playback starts.
    // "playing" + a ready frame is safe; keep the poster if not decoded.
    requestAnimationFrame(()=>{if(video.readyState>=3)show();});
  }
  video.addEventListener("playing",live);
  video.addEventListener("waiting",()=>{
    clearTimeout(waitingTimer);
    if(visible())waitingTimer=setTimeout(()=>{if(visible()&&video.readyState<3)stage.dataset.mode="fallback";},850);
  });
  video.addEventListener("error",()=>{blocked=true;if(visible())stage.dataset.mode="fallback";});
  button.addEventListener("click",()=>{
    if(os.matches)return;
    paused=!paused;
    if(!paused)blocked=false;
    try{localStorage.setItem("jwd-background-motion",paused?"off":"on");}catch{}
    update();reveals();
  });
  document.addEventListener("visibilitychange",update);
  window.addEventListener("pagehide",event=>{if(!event.persisted){streamReader?.cancel().catch(()=>{});if(objectURL)URL.revokeObjectURL(objectURL);}});
  if("IntersectionObserver" in window){
    new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting&&entry.intersectionRatio>=.06;update();},{threshold:[0,.06]}).observe(stage);
  }else{
    onScreen=true;update();
  }
  controls();
  // IntersectionObserver's first delivery may be a frame later. Start now
  // at the top, then let the observer manage every later entrance and exit.
  if(!location.hash||location.hash==="#top"){
    const a=stage.getBoundingClientRect();
    onScreen=a.bottom>0&&a.top<innerHeight&&a.height>0;
    if(onScreen)update();
  }
  let intro;
  const parts=[...document.querySelectorAll("main section:not(.hero) h2, main section:not(.hero) .sub, .benefit, .step, .project-preview, .price")];
  function reveals(){
    intro?.disconnect();
    parts.forEach(p=>delete p.dataset.reveal);
    document.documentElement.classList.toggle("jwd-in",permitted());
    if(!permitted()||!("IntersectionObserver" in window))return;
    intro=new IntersectionObserver(entries=>{
      for(const e of entries){
        if(e.intersectionRatio>=.10)e.target.dataset.reveal="shown";
        else if(!e.isIntersecting)e.target.dataset.reveal="waiting";
      }
    },{threshold:[0,.10]});
    parts.forEach((p,i)=>{
      if(p.getBoundingClientRect().top>=innerHeight)p.dataset.reveal="waiting";
      p.style.setProperty("--reveal-delay",(i%3)*42+"ms");
      intro.observe(p);
    });
  }
  const change=()=>{update();reveals();};
  if(os.addEventListener)os.addEventListener("change",change);
  else os.addListener?.(change);
  reveals();
})();
