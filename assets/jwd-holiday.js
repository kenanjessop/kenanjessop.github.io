(() => {
  "use strict";
  const root = document.documentElement;
  const banner = document.getElementById("jwd-holiday");
  if (!root.hasAttribute("data-jwd-holiday") || !banner) return;
  const end = Date.parse(banner.querySelector("time").dateTime) + 1000;
  const remaining = () => Date.now() < end;
  const form = document.getElementById("leadForm");
  const type = form.elements.request_type;
  const pack = form.elements.package;
  const claim = banner.querySelector(".jwd-holiday__cta");
  const campaign = "Holiday promotion";
  const motion = document.getElementById("site-motion");
  const note = document.createElement("p");
  note.id = "jwd-holiday-form-note";
  note.hidden = true;
  note.textContent = "This request is for the $200 Business package offer. A deposit must be received by January 3, 2027 at 11:59 PM Eastern to secure the discount.";
  pack.after(note);
  const previousDescription = pack.getAttribute("aria-describedby");
  const option = new Option("Holiday offer · Business website", campaign);
  type.add(option);

  function syncForm() {
    const active = remaining() && type.value === campaign && pack.value === "Business";
    note.hidden = !active;
    if (active) pack.setAttribute("aria-describedby", [previousDescription,note.id].filter(Boolean).join(" "));
    else if (previousDescription) pack.setAttribute("aria-describedby", previousDescription);
    else pack.removeAttribute("aria-describedby");
  }
  type.addEventListener("change", () => {
    if (type.value === campaign && remaining()) pack.value = "Business";
    syncForm();
  });
  pack.addEventListener("change", () => {
    if (type.value === campaign && pack.value !== "Business") type.value = "Project quote";
    syncForm();
  });
  form.addEventListener("reset", () => Promise.resolve().then(syncForm));
  document.querySelectorAll("[data-intent]").forEach(link => link.addEventListener("click",syncForm));
  form.addEventListener("formdata", ({formData}) => {
    if (formData.get("request_type") !== campaign) return;
    if (!remaining() || formData.get("package") !== "Business") {
      formData.set("request_type","Project quote");
      return;
    }
    formData.set("promotion","Holiday 2026 · $200 off Business website packages");
    formData.set("_subject","Holiday Offer Inquiry - Jessop Web Design");
  });
  claim.addEventListener("click", event => {
    if (!remaining()) {event.preventDefault();tick();return;}
    event.preventDefault();
    pack.value = "Business";
    type.value = campaign;
    syncForm();
    const heading = document.querySelector("#contact h2");
    if (location.hash !== "#contact") history.pushState(null,"","#contact");
    if (heading) {heading.tabIndex = -1;heading.focus({preventScroll:true});}
    document.getElementById("contact").scrollIntoView({block:"start",behavior:media.matches ? "instant" : "auto"});
  });

  const media = matchMedia("(prefers-reduced-motion: reduce)");
  function syncMotion() {
    let paused = motion?.getAttribute("aria-checked") === "false" && !motion.hidden;
    try {paused ||= localStorage.getItem("jwd-background-motion") === "off";} catch {}
    banner.toggleAttribute("data-static",media.matches || paused);
  }
  if (motion) new MutationObserver(syncMotion).observe(motion,{attributes:true,attributeFilter:["aria-checked","hidden"]});
  media.addEventListener?.("change",syncMotion);
  syncMotion();
  if ("IntersectionObserver" in window) {
    const viewport = new IntersectionObserver(([entry]) => {
      banner.toggleAttribute("data-idle",!entry.isIntersecting || document.hidden);
    });
    viewport.observe(banner);
  }
  document.addEventListener("visibilitychange",() => {
    banner.toggleAttribute("data-idle",document.hidden || banner.getBoundingClientRect().bottom <= 0);
    if (!document.hidden) tick();
  });

  const parts = [...banner.querySelectorAll(".jwd-holiday__time b")];
  let timer;
  function tick() {
    clearTimeout(timer);
    if (!remaining()) {
      if (banner.contains(document.activeElement)) {
        const next = document.querySelector("header .brand");
        next?.focus({preventScroll:true});
      }
      banner.hidden = true;
      root.removeAttribute("data-jwd-holiday");
      if (type.value === campaign) type.value = "Project quote";
      option.remove();
      syncForm();
      return;
    }
    const ms = end - Date.now();
    const seconds = Math.ceil(ms / 1000);
    const values = [Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
    values.forEach((value,i) => {
      const text = String(value).padStart(2,"0");
      if (parts[i].textContent !== text) parts[i].textContent = text;
    });
    timer = setTimeout(tick, ms % 1000 || 1000);
  }
  tick();
  window.addEventListener("pageshow",tick);
})();
