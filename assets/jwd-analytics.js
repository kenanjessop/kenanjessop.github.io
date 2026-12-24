(() => {
  "use strict";
  const id = "G-R6WNFWT804", pref = "jwd:analytics-consent";
  const production = ["jessopwebdesign.com","www.jessopwebdesign.com"].includes(location.hostname);
  window["ga-disable-" + id] = true;
  if (!production) return;
  let choice = "unset";
  try {const stored = localStorage.getItem(pref); if (["granted","denied"].includes(stored)) choice = stored;} catch {}
  let loaded = false, pending = null;
  const counted = new Set();
  function gtag(){(window.dataLayer ||= []).push(arguments);}
  function params() {
    const u = new URL(location.pathname, "https://jessopwebdesign.com/");
    const query = new URLSearchParams(location.search);
    // Preserve only recognizable ad-click IDs, not arbitrary visitor query strings.
    for (const key of ["gclid","gbraid","wbraid"]) {
      const val = query.get(key);
      if (val && /^[A-Za-z0-9_-]{8,160}$/.test(val)) u.searchParams.set(key,val);
    }
    let referrer = "";
    try {referrer = document.referrer ? new URL(document.referrer).origin + "/" : "";} catch {}
    return {page_location:u.href,page_referrer:referrer};
  }
  function start() {
    if (choice !== "granted") return;
    window["ga-disable-" + id] = false;
    if (!loaded) {
      loaded = true;
      gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
      gtag("consent","update",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
      gtag("js",new Date());
      gtag("set",params());
      gtag("config",id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
      gtag("event","page_view",{send_to:id,...params()});
      const script=document.createElement("script");
      script.async=true;script.src="https://www.googletagmanager.com/gtag/js?id="+id;
      document.head.append(script);
    }
    if (pending) {const receipt=pending;pending=null;lead(receipt);}
  }
  function lead(receipt) {
    if (typeof receipt !== "string" || !/^[0-9a-f-]{36}$/i.test(receipt)) return;
    if (choice === "unset") {pending=receipt;return;}
    if (choice !== "granted" || counted.has(receipt)) return;
    const key="jwd:analytics-lead:"+receipt;
    try {if(sessionStorage.getItem(key)) return; sessionStorage.setItem(key,"1");} catch {return;}
    counted.add(receipt);
    start();
    gtag("event","generate_lead",{send_to:id,...params()});
  }
  window.JWDAnalytics=Object.freeze({lead});
  const wrapper=document.createElement("div");
  wrapper.className="jwd-analytics-controls";
  wrapper.innerHTML='<button type="button" class="jwd-analytics-settings" aria-expanded="false">Analytics privacy</button><section class="jwd-analytics-panel" aria-label="Analytics privacy preferences" hidden><p>Allow optional analytics to help me understand what works on this site? Google Analytics will measure visits and confirmed inquiries, not your form answers.</p><div><button type="button" data-choice="granted">Allow analytics</button><button type="button" data-choice="denied">No thanks</button></div><a href="/privacy.html">Privacy policy</a></section>';
  document.body.append(wrapper);
  const toggle=wrapper.querySelector(".jwd-analytics-settings"), panel=wrapper.querySelector(".jwd-analytics-panel");
  function show(open){panel.hidden=!open;toggle.setAttribute("aria-expanded",String(open));}
  function syncChoice() {
    wrapper.querySelector('[data-choice="granted"]').textContent = choice==="granted" ? "Keep analytics on" : "Allow analytics";
    wrapper.querySelector('[data-choice="denied"]').textContent = choice==="granted" ? "Turn analytics off" : "No thanks";
  }
  syncChoice();
  show(choice==="unset");
  toggle.addEventListener("click",()=>show(panel.hidden));
  panel.addEventListener("keydown",e=>{if(e.key==="Escape"){show(false);toggle.focus();}});
  function applyChoice(next) {
    choice=next;
    if(next==="granted"){start();}
    else {
      pending=null;
      window["ga-disable-"+id]=true;
      // Remove this property's first-party analytics cookies; no consent-denied ping.
      for(const key of document.cookie.split(";").map(x=>x.trim().split("=")[0]).filter(x=>x==="_ga"||x==="_ga_R6WNFWT804")){
        for(const domain of ["",".jessopwebdesign.com","jessopwebdesign.com"]){
          document.cookie=key+"=; Max-Age=0; Path=/; SameSite=Lax"+(domain?"; Domain="+domain:"");
        }
      }
    }
    syncChoice();show(choice==="unset");
  }
  wrapper.querySelectorAll("[data-choice]").forEach(button=>button.addEventListener("click",()=>{
    const next=button.dataset.choice;
    try{localStorage.setItem(pref,next);}catch{}
    applyChoice(next);toggle.focus();
  }));
  // Revocation in another tab or while a page was in browser history supersedes stale consent.
  window.addEventListener("storage",event=>{
    if (event.storageArea!==localStorage || (event.key!==pref && event.key!==null)) return;
    const next=event.newValue;
    applyChoice(["granted","denied"].includes(next) ? next : "unset");
  });
  window.addEventListener("pageshow",event=>{
    if (!event.persisted) return;
    try {
      const saved=localStorage.getItem(pref);
      const next=["granted","denied"].includes(saved) ? saved : "unset";
      if(next!==choice) applyChoice(next);
    } catch {applyChoice("unset");}
  });
  if(choice==="granted")start();
})();
