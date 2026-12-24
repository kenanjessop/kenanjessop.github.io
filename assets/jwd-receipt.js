(() => {
  "use strict";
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

  if (fresh) window.JWDAnalytics?.lead(id);
})();
