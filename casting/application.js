(() => {
  'use strict';
  const formId = 'aOxgYv'; // Published Tally ID. Never place an API key in this file.
  const $ = id => document.getElementById(id);
  const apply = $('apply'), intro = $('intro'), panel = $('application');
  const entry = $('entry'), status = $('status'), retry = $('retry');
  let opened = false, received = false, frame = null, timeout, originY = 0;
  function focusTop(node){
    node.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function complete() {
    received = true;
    clearTimeout(timeout);
    intro.hidden = panel.hidden = true;
    $('thanks').hidden = false;
    entry.replaceChildren();
    focusTop($('thanks').querySelector('h2'));
  }
  function unavailable() {
    status.textContent='The application hasn’t loaded. Check your connection and try again.';
    retry.hidden=false;
  }
  function tally() {
    clearTimeout(timeout);
    retry.hidden=true;
    status.textContent='Loading application…';
    frame=document.createElement('iframe');
    frame.title='Rhino House Media casting application';
    frame.height='760';
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://tally.so/embed/'+encodeURIComponent(formId)+'?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1';
    entry.replaceChildren(frame);
    frame.onerror=unavailable;
    timeout=setTimeout(unavailable,15000);
    if (window.Tally) window.Tally.loadEmbeds();
    else {
      const widget=document.createElement('script');
      widget.src='https://tally.so/widgets/embed.js';
      widget.async=true;
      widget.onload=()=>window.Tally?.loadEmbeds();
      document.head.append(widget);
    }
  }
  window.addEventListener('message',e=>{
    if (received || !frame || e.origin!=='https://tally.so' || e.source!==frame.contentWindow) return;
    let msg;
    try {msg=typeof e.data==='string'? JSON.parse(e.data):e.data;} catch {return;}
    if (!msg || msg.payload?.formId!==formId) return;
    if (msg.event==='Tally.FormLoaded' || msg.event==='Tally.FormPageView') {
      clearTimeout(timeout); status.textContent='';retry.hidden=true;
    }
    if (msg.event==='Tally.FormSubmitted') complete();
  });
  retry.onclick=tally;
  apply.onclick=()=>{
    originY=scrollY;
    intro.hidden=true;
    document.body.classList.add('entering');
    panel.hidden=false;
    apply.setAttribute('aria-expanded','true');
    focusTop($('form-title'));
    if (!opened) {
      tally();
      opened=true;
    } else window.Tally?.loadEmbeds();
  };
  $('back').onclick=()=>{
    panel.hidden=true;intro.hidden=false;
    document.body.classList.remove('entering');
    apply.setAttribute('aria-expanded','false');
    apply.focus({preventScroll:true});
    scrollTo(0,originY);
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && !panel.hidden) $('back').click()});
})();
