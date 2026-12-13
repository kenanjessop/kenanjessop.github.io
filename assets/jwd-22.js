const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const asset = name => new URL(name, import.meta.url).href;
let dialog, css, opener, fadeTimer, stopFilm, token = 0, photoEnabled = true;
function stylesheet() {
  return css ??= new Promise((resolve) => {
    const item = document.createElement('link');
    item.rel = 'stylesheet';
    item.href = asset('jwd-22.css');
    item.addEventListener('load', () => resolve(true), {once:true});
    item.addEventListener('error', () => {item.remove(); css=undefined;resolve(false);},{once:true});
    document.head.append(item);
  });
}
function element() {
  const el=document.createElement('dialog');
  el.id='x22-memorial';
  el.setAttribute('aria-label','Xavier Smith remembrance');
  el.setAttribute('data-nosnippet','');
  el.innerHTML = `
    <div class="x22-toolbar">
      <button class="x22-skip" type="button" hidden>Skip intro</button>
      <button class="x22-close" type="button" autofocus>Close <span aria-hidden="true">×</span></button>
    </div>
    <div class="x22-status" role="status"></div>
    <div class="x22-scene" aria-hidden="true" hidden>
      <canvas class="x22-film"></canvas>
      <canvas class="x22-subject"></canvas>
    </div>
    <div class="x22-letter" hidden>
      <div class="x22-letter-inside">
        <div class="x22-title">
          <h2 class="x22-number" tabindex="-1">22 FOREVER</h2>
          <p class="x22-name">In loving memory of Xavier Smith</p>
          <div class="x22-rule" aria-hidden="true"></div>
        </div>
        <figure class="x22-photo" hidden>
          <img width="1080" height="1080" alt="Xavier on his blue Yamaha R1 at night, wearing a silver helmet and red pants" decoding="async">
        </figure>
        <div class="x22-copy">
          <p class="x22-step">Life looks a little different without you here. There are so many things I wish you could see, so many memories we should still be making, and so many roads we should have ridden together.</p>
          <p class="x22-step">As I continue building a life of my own, know that you’ll always be a part of it. Every accomplishment, every milestone, and every road ahead, I’m carrying you with me.</p>
          <p class="x22-step x22-emphasis">Until the day we ride together again, little brother.</p>
          <p class="x22-step">I love you. I miss you. I’ll never forget you.</p>
          <div class="x22-verse x22-step">
            <blockquote>“The LORD is nigh unto them that are of a broken heart.”</blockquote>
            <cite>— Psalm 34:18</cite>
          </div>
          <div class="x22-signoff x22-step">
            <strong>LONG LIVE XAVIER</strong>
            <span>22FOREVER · LLX</span>
          </div>
        </div>
      </div>
    </div>`;
  el.querySelector('.x22-close').addEventListener('click',()=>el.close());
  el.querySelector('.x22-skip').addEventListener('click',()=>finish(true));
  el.addEventListener('close',()=>{
    token++;
    stopFilm?.();
    stopFilm=undefined;
    clearTimeout(fadeTimer);
    document.documentElement.classList.remove('x22-open');
    opener?.focus({preventScroll:true});
    opener=null;
  });
  document.body.append(el);
  return el;
}
function finish(focusLetter=false, natural=false) {
  if (!dialog?.open || dialog.dataset.scene==='letter') return;
  if (!natural) {stopFilm?.(); stopFilm=undefined;}
  const scene=dialog.querySelector('.x22-scene');
  const letter=dialog.querySelector('.x22-letter');
  const skip=dialog.querySelector('.x22-skip');
  const transfer=focusLetter || document.activeElement===skip;
  const canFade=dialog.dataset.scene==='intro'&&!reduced.matches&&!focusLetter;
  dialog.dataset.scene='letter';
  dialog.toggleAttribute('data-dissolve',canFade);
  letter.hidden=false;
  if (canFade) fadeTimer=setTimeout(()=>{scene.hidden=true;stopFilm?.();stopFilm=undefined;},1820);
  else scene.hidden=true;
  if (photoEnabled) {
    const figure=letter.querySelector('.x22-photo');
    const img=figure.querySelector('img');
    if (!img.getAttribute('src')) {
      img.addEventListener('error',()=>{photoEnabled=false;figure.hidden=true;},{once:true});
      img.src=asset('jwd-22-photo.jpg');
    }
    figure.hidden=false;
  }
  if (transfer) letter.querySelector('.x22-number').focus({preventScroll:true});
  else if (!reduced.matches) dialog.querySelector('.x22-status').textContent='The remembrance is ready.';
  skip.hidden=true;
  dialog.scrollTop=0;
}
export async function open(trigger) {
  const styled=await stylesheet();
  dialog ??= element();
  if (dialog.open) return;
  opener=trigger;
  const scene=dialog.querySelector('.x22-scene');
  const letter=dialog.querySelector('.x22-letter');
  const skip=dialog.querySelector('.x22-skip');
  const canvas=scene.querySelector('.x22-film');
  const stamp=++token;
  scene.hidden=true;
  letter.hidden=true;
  skip.hidden=true;
  dialog.querySelector('.x22-status').textContent='';
  dialog.removeAttribute('data-dissolve');
  dialog.dataset.scene='enter';
  dialog.showModal();
  document.documentElement.classList.add('x22-open');
  dialog.querySelector('.x22-close').focus({preventScroll:true});
  if (reduced.matches||!styled) {finish();return;}
  scene.hidden=false;
  skip.hidden=false;
  const load = import('./jwd-22-film.js').then(film => film.prepare(canvas)).catch(() => null);
  const start = await Promise.race([load,new Promise(resolve=>setTimeout(()=>resolve(null),4000))]);
  if (stamp!==token || !dialog.open || dialog.dataset.scene==='letter') return;
  if(reduced.matches||!start){finish();return;}
  dialog.dataset.scene='intro';
  const photoWarm=new Image();
  photoWarm.src=asset('jwd-22-photo.jpg');
  stopFilm=start(()=>{if(stamp===token&&dialog.open)finish(false,true);});

}
const watch=()=>{
 if(!reduced.matches||!dialog?.open)return;
 if(dialog.dataset.scene!=='letter'){finish();return;}
 dialog.removeAttribute('data-dissolve');
 dialog.querySelector('.x22-scene').hidden=true;
 stopFilm?.();
 stopFilm=undefined;
 clearTimeout(fadeTimer);
};
if (reduced.addEventListener)reduced.addEventListener('change',watch);
else reduced.addListener?.(watch);
