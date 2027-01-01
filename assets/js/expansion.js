(()=>{const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};const root=document.documentElement;function theme(v){v=v==='light'?'light':'dark';root.dataset.theme=v;set('tb-theme',v);document.querySelectorAll('[data-theme-toggle]').forEach(b=>{b.innerHTML=v==='dark'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 14.1A9 9 0 0 1 9.9 3.2 9 9 0 1 0 20.8 14.1Z"/></svg>';b.setAttribute('aria-label',v==='dark'?'Switch to light theme':'Switch to dark theme');b.title=v==='dark'?'Light theme':'Dark theme'})}theme(get('tb-theme',matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'));document.querySelectorAll('[data-theme-toggle]').forEach(b=>b.onclick=()=>theme(root.dataset.theme==='dark'?'light':'dark'));const done=get('tb-done',{});const date=()=>new Date().toLocaleDateString('en-CA');function render(){const n=Object.keys(done).length;const days=new Set(Object.values(done));let streak=0,d=new Date();while(days.has(d.toLocaleDateString('en-CA'))){streak++;d.setDate(d.getDate()-1)}document.querySelectorAll('[data-progress]').forEach(e=>e.textContent=n*25+' XP · '+n+' completed · '+streak+' day streak · '+(n>=10?'Master':n>=3?'Builder':n?'First steps':'Beginner'))}document.querySelectorAll('[data-complete]').forEach(b=>{const id=b.dataset.complete||location.pathname;b.textContent=done[id]?'Completed ✓':'Mark complete (+25 XP)';b.onclick=()=>{if(!done[id]){done[id]=date();set('tb-done',done);b.textContent='Completed ✓';render()}}});render();document.querySelectorAll('[data-ad-choice]').forEach(b=>b.onclick=()=>{set('tb-ad-choice',b.dataset.adChoice);document.querySelectorAll('[data-ad-status]').forEach(e=>e.textContent='Preference saved. Advertising remains disabled pending consent platform setup.')});})();
;(()=>{const menu=document.querySelector('.nav-menu'),links=document.getElementById('site-navigation');if(!menu||!links)return;const mq=matchMedia('(max-width:1000px)');let open=false;function render(){menu.hidden=!mq.matches;menu.setAttribute('aria-expanded',String(mq.matches&&open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');links.dataset.collapsed=String(mq.matches&&!open)}menu.onclick=()=>{open=!open;render()};mq.addEventListener('change',()=>{open=false;render()});links.addEventListener('click',e=>{if(e.target.closest('a')&&mq.matches){open=false;render()}});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mq.matches&&open){open=false;render();menu.focus()}});for(const a of links.querySelectorAll('a')){const u=new URL(a.href,location.href);if(u.origin===location.origin&&u.pathname===location.pathname&&!u.hash)a.setAttribute('aria-current','page')}render()})();

/* Warm same-origin navigation only after a visitor shows intent. */
;(()=>{
  if (navigator.connection && navigator.connection.saveData) return;
  const seen = new Set();
  function warm(event) {
    const link = event.target.closest && event.target.closest('.site-header a, .topic-strip a, .course-topic-nav a');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    let url;
    try { url = new URL(link.href, location.href); } catch { return; }
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    url.hash = '';
    if (seen.has(url.href)) return;
    seen.add(url.href);
    const hint = document.createElement('link');
    hint.rel = 'prefetch'; hint.href = url.href;
    document.head.append(hint);
  }
  document.addEventListener('pointerover', warm, {passive:true});
  document.addEventListener('focusin', warm, {passive:true});
  document.addEventListener('touchstart', warm, {passive:true});
})();
