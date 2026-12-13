(() => {
  const trigger = document.getElementById('x22-trigger');
  if (!trigger || typeof HTMLDialogElement === 'undefined' ||
      typeof HTMLDialogElement.prototype.showModal !== 'function') return;
  trigger.hidden = false;
  let pending = false, module, notice;
  trigger.addEventListener('click', async () => {
    if (pending) return;
    pending = true;
    trigger.setAttribute('aria-busy','true');
    try {
      module ??= await import('./jwd-22.js');
      await module.open(trigger);
      if (notice) notice.textContent = '';
    } catch {
      if (!notice) {
        notice = document.createElement('span');
        notice.setAttribute('role','status');
        notice.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
        trigger.after(notice);
      }
      notice.textContent = 'The remembrance couldn’t open. You can try 22 again.';
    } finally {
      trigger.removeAttribute('aria-busy');
      pending = false;
    }
  });
})();
