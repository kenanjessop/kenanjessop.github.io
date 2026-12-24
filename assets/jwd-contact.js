(() => {
    const form = document.getElementById("leadForm");
    const statusNode = document.getElementById("formStatus");
    const errorNode = document.getElementById("formError");
    const submitButton = form.querySelector('button[type="submit"]');
    const requestType = form.elements.request_type;
    const packageMenu = form.elements.package;
    const isPreview = !!document.querySelector('meta[name="jwd-private-preview"]') || !["jessopwebdesign.com","www.jessopwebdesign.com"].includes(location.hostname);
    const required = ["name","email","message"].map(key => form.elements[key]);
    form.noValidate = true;
    document.querySelectorAll("[data-intent]").forEach(link => {
      link.addEventListener("click", () => {
        requestType.value = link.dataset.intent;
        packageMenu.value = link.dataset.package || "";
        if (link.dataset.siteType) form.elements.site_type.value = link.dataset.siteType;
      });
    });
    const errors = {name:"Enter your name.",email:"Enter a valid email address.",message:"Tell me a little about your project."};
    function setFieldError(control, text) {
      const node=document.getElementById(control.id+"Error");
      node.textContent=text;
      if (text) control.setAttribute("aria-invalid","true");
      else control.removeAttribute("aria-invalid");
    }
    function fieldMessage(control) {
      return !control.value.trim() || !control.validity.valid ? errors[control.id] : "";
    }
    required.forEach(control => {
      control.addEventListener("input", () => {
        if (control.hasAttribute("aria-invalid")) setFieldError(control, fieldMessage(control));
      });
    });
    let sending = false, submitted = false;
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (sending || submitted) return;
      errorNode.textContent="";
      statusNode.textContent="";
      let first;
      required.forEach(control => {
        const text = fieldMessage(control); setFieldError(control, text);
        if (text && !first) first=control;
      });
      if (first) {
        errorNode.textContent = "Check the highlighted fields before sending.";
        first.focus();
        return;
      }
      if (isPreview) {
        statusNode.textContent = "Preview only. This test request was not sent.";
        return;
      }
      sending=true;
      form.setAttribute("aria-busy","true");
      submitButton.disabled=true;
      submitButton.textContent="Sending…";
      const timerController = new AbortController();
      const timer = setTimeout(() => timerController.abort(), 12000);
      try {
        const body = new FormData(form);
        required.forEach(control => body.set(control.name,control.value.trim()));
        const response = await fetch(form.action, {method:"POST",body,headers:{Accept:"application/json"},signal:timerController.signal});
        const result = await response.json().catch(() => ({}));
        if (response.ok && result.ok === true) {
          submitted = true;
          form.reset();
          statusNode.textContent="Request sent. I’ll reply within 24–48 hours.";
          // Keep a non-identifying, one-use receipt in this tab only.
          try {
            const receipt = crypto.randomUUID();
            sessionStorage.setItem("jwd:receipt", JSON.stringify({receipt, at: Date.now()}));
            location.assign("/thank-you/#" + receipt);
          } catch { /* The inline confirmation is the fallback if storage is blocked. */ }
        } else if (response.status === 429) {
          errorNode.textContent="Too many attempts right now. Your details are still here. Wait a little or use the email link.";
        } else if (response.status === 422 || response.status === 400) {
          errorNode.textContent="The request wasn’t accepted. Check your details and try again, or use the email link.";
        } else {
          errorNode.textContent="The request wasn’t confirmed. Your details are still here. You can retry or use the email link.";
        }
      } catch (e) {
        errorNode.textContent="I couldn’t confirm the request. Your details are still here. Check your connection or use the email link.";
      } finally {
        clearTimeout(timer);
        sending=false;
        form.removeAttribute("aria-busy");
        submitButton.disabled=submitted;
        submitButton.textContent=submitted ? "Request sent" : "Send Request";
      }
    });
})();
