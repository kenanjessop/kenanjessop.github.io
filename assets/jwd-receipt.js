(() => {
  "use strict";
  // Leave disabled until valid IDs and an accurate privacy disclosure are approved.
  const config = {enabled:false, ga4:"", adsId:"", adsLabel:""};
  const key = "jwd:receipt";
  const hash = location.hash.slice(1);
  let fresh = false;
  let id = "";
  if (hash) {
    try {
      const record = JSON.parse(sessionStorage.getItem(key) || "null");
      const age = Date.now() - record?.at;
      if (/^[0-9a-f-]{36}$/i.test(hash) && record?.receipt === hash && age >= 0 && age < 300000) {
        sessionStorage.removeItem(key);
        fresh = true;
        id = hash;
      }
    } catch { /* No verified receipt in this tab. */ }
    history.replaceState(fresh ? {jwdConfirmed:true} : null, "", location.pathname);
  }
  if (!fresh && history.state?.jwdConfirmed !== true) return;
  document.querySelector("#receipt-heading").textContent = "Request received.";
  document.querySelector("#receipt-status").textContent = "Thanks for reaching out. I’ll review your message and get back to you within 24–48 hours.";
  document.querySelector("#receipt-contact").hidden = true;

  const ga = /^G-[A-Z0-9]+$/.test(config.ga4) ? config.ga4 : "";
  const ads = /^AW-\d+$/.test(config.adsId) && /^[A-Za-z0-9_-]+$/.test(config.adsLabel) ? config.adsId : "";
  if (!fresh || !config.enabled || (!ga && !ads) || location.hostname !== "jessopwebdesign.com") return;
  const controls = document.querySelector("#receipt-consent");
  controls.hidden = false;
  document.querySelector("#receipt-decline").addEventListener("click", () => {controls.hidden = true;}, {once:true});
  document.querySelector("#receipt-allow").addEventListener("click", () => {
    controls.hidden = true;
    const sentKey = "jwd:measurement:" + id;
    try {
      if (sessionStorage.getItem(sentKey)) return;
      sessionStorage.setItem(sentKey, "1");
    } catch {return;}
    window.dataLayer = window.dataLayer || [];
    const gtag = function(){window.dataLayer.push(arguments);};
    gtag("consent", "default", {analytics_storage:"denied", ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied"});
    gtag("consent", "update", {analytics_storage:ga ? "granted" : "denied", ad_storage:ads ? "granted" : "denied", ad_user_data:ads ? "granted" : "denied", ad_personalization:"denied"});
    gtag("js", new Date());
    if (ga) {
      gtag("config", ga, {send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false});
      gtag("event", "generate_lead", {send_to:ga});
    }
    if (ads) {
      gtag("config", ads, {send_page_view:false, allow_ad_personalization_signals:false});
      gtag("event", "conversion", {send_to:ads + "/" + config.adsLabel, transaction_id:id});
    }
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + (ga || ads);
    document.head.append(script);
  }, {once:true});
})();
