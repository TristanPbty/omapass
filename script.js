(() => {
  const buttons = Array.from(document.querySelectorAll('.ws[data-page]'));
  const pages = Array.from(document.querySelectorAll('.page'));
  const windowEl = document.getElementById('window');
  const titleText = document.getElementById('window-title-text');
  const meta = document.getElementById('window-meta');
  const gotoButtons = Array.from(document.querySelectorAll('[data-goto]'));
  const themeSelect = document.getElementById('theme-select');
  const wallpaperImg = document.querySelector('.wallpaper-img');
  const I18N = {
    fr: { 'site.name':'omapass','theme.label':'thème','page.home':'générateur','page.desktop':'sommaire','dock.label':'sites','home.ov.title':'Oma<span class="accent">pass</span>.','home.ov.text':'Génère des mots de passe solides en un clic.','pass.label':'générateur de mot de passe','pass.length':'Longueur','pass.upper':'Majuscules (A-Z)','pass.lower':'Minuscules (a-z)','pass.num':'Chiffres (0-9)','pass.sym':'Symboles (!@#...)','pass.gen':'Générer','btn.copy':'Copier','copied':'Copié !'},
    en: { 'site.name':'omapass','theme.label':'theme','page.home':'generator','page.desktop':'overview','dock.label':'sites','home.ov.title':'Oma<span class="accent">pass</span>.','home.ov.text':'Generate strong passwords in one click.','pass.label':'password generator','pass.length':'Length','pass.upper':'Uppercase (A-Z)','pass.lower':'Lowercase (a-z)','pass.num':'Numbers (0-9)','pass.sym':'Symbols (!@#...)','pass.gen':'Generate','btn.copy':'Copy','copied':'Copied!'}
  };
  function detectLang(){ const p=Array.isArray(navigator.languages)&&navigator.languages.length?navigator.languages:[navigator.language||'en']; for(const l of p){ if(String(l).toLowerCase().startsWith('fr')) return 'fr'; } return 'en'; }
  let currentLang=detectLang();
  function t(key){ return (I18N[currentLang]&&I18N[currentLang][key]) || (I18N.en&&I18N.en[key]) || key; }
  function applyI18n(){ document.documentElement.lang=currentLang; document.querySelectorAll('[data-i18n]').forEach(el=>{const v=t(el.getAttribute('data-i18n')); if(v) el.textContent=v;}); document.querySelectorAll('[data-i18n-html]').forEach(el=>{const v=t(el.getAttribute('data-i18n-html')); if(v) el.innerHTML=v;}); document.querySelectorAll('[data-i18n-title]').forEach(el=>{const v=t(el.getAttribute('data-i18n-title')); if(v) el.setAttribute('title',v);}); }
  const labels={home:()=>t('page.home'),desktop:()=>t('page.desktop')};
  function setActive(pageId, opts={}){ const btn=buttons.find(b=>b.dataset.page===pageId); if(!btn) return; const isDesktop=pageId==='desktop'; const overview=document.getElementById('overview'); buttons.forEach(b=>{const a=b.dataset.page===pageId; b.classList.toggle('active',a); b.setAttribute('aria-current',a?'page':'false');}); windowEl.classList.toggle('hidden-window',isDesktop); if(overview) overview.hidden=!isDesktop; if(isDesktop){ document.title=`${t('site.name')} — ${labels.desktop()}`; if(overview && !opts.silent){ overview.classList.remove('opening'); void overview.offsetWidth; overview.classList.add('opening'); } } else { pages.forEach(p=>{const a=p.id===`page-${pageId}`; p.classList.toggle('active',a); p.hidden=!a;}); const name=labels[pageId]?labels[pageId]():pageId; titleText.textContent=name; meta.textContent=`${btn.dataset.index} / ${buttons.length}`; document.title=`${t('site.name')} — ${name}`; if(!opts.silent){ windowEl.classList.remove('opening'); void windowEl.offsetWidth; windowEl.classList.add('opening'); } } history.replaceState(null,'',`#${pageId}`); }
  buttons.forEach(btn=>btn.addEventListener('click',()=>setActive(btn.dataset.page)));
  gotoButtons.forEach(btn=>btn.addEventListener('click',()=>setActive(btn.dataset.goto)));
  window.addEventListener('keydown',(e)=>{ if(e.target.closest('input,textarea,select')) return; if(e.key==='1') setActive('home'); if(e.key==='2') setActive('desktop'); });

  // Password
  const out=document.getElementById('pass-output');
  const len=document.getElementById('pass-len');
  const lenVal=document.getElementById('pass-len-val');
  const upper=document.getElementById('pass-upper');
  const lower=document.getElementById('pass-lower');
  const num=document.getElementById('pass-num');
  const sym=document.getElementById('pass-sym');
  const genBtn=document.getElementById('pass-gen');
  const copyBtn=document.getElementById('pass-copy');
  const status=document.getElementById('pass-status');
  function generate(){
    const sets=[]; if(upper.checked) sets.push('ABCDEFGHJKLMNPQRSTUVWXYZ'); if(lower.checked) sets.push('abcdefghijkmnopqrstuvwxyz'); if(num.checked) sets.push('23456789'); if(sym.checked) sets.push('!@#$%&*_-+=?');
    if(!sets.length){ sets.push('abcdefghijkmnopqrstuvwxyz'); lower.checked=true; }
    const all=sets.join(''); const n=parseInt(len.value,10)||16; let pass='';
    // ensure at least one from each set
    sets.forEach(s=>{ pass += s[Math.floor(Math.random()*s.length)]; });
    const arr = new Uint32Array(n);
    crypto.getRandomValues(arr);
    for(let i=pass.length;i<n;i++){ pass += all[arr[i] % all.length]; }
    // shuffle
    pass = pass.split('').sort(()=> (crypto.getRandomValues(new Uint32Array(1))[0]%3)-1).slice(0,n).join('');
    out.textContent = pass;
  }
  len.addEventListener('input',()=>{ lenVal.textContent=len.value; });
  genBtn.addEventListener('click', generate);
  copyBtn.addEventListener('click', async ()=>{ const txt=out.textContent; if(!txt||txt==='—') return; try{ await navigator.clipboard.writeText(txt); status.textContent=t('copied'); setTimeout(()=>{ if(status.textContent===t('copied')) status.textContent=''; },1500);}catch(_){ status.textContent=''; } });

  // Themes
  const THEME_KEY='omarchy-site-theme';
  function hexToRgb(hex){ const m=/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex||''); if(!m) return null; return {r:parseInt(m[1],16),g:parseInt(m[2],16),b:parseInt(m[3],16)}; }
  function rgba(hex,a){ const c=hexToRgb(hex); if(!c) return `rgba(0,0,0,${a})`; return `rgba(${c.r}, ${c.g}, ${c.b}, ${a})`; }
  function applyTheme(theme){ const root=document.documentElement; const isLight=theme.mode==='light'; root.style.setProperty('--bg',theme.bg); root.style.setProperty('--bg-dark',theme.bgDark); root.style.setProperty('--bg-darker',theme.bgDark); root.style.setProperty('--bg-lighter',theme.bgLighter); root.style.setProperty('--bg-selection',theme.selection); root.style.setProperty('--fg',theme.fg); root.style.setProperty('--fg-dark',theme.fgDark); root.style.setProperty('--fg-light',theme.fg); root.style.setProperty('--fg-bright',theme.fgBright); root.style.setProperty('--accent',theme.accent); root.style.setProperty('--accent-soft',rgba(theme.accent,0.14)); root.style.setProperty('--accent-glow',rgba(theme.accent,0.28)); root.style.setProperty('--green',theme.green); root.style.setProperty('--cyan',theme.cyan); root.style.setProperty('--magenta',theme.magenta); root.style.setProperty('--border',theme.border); root.style.setProperty('--border-active',theme.accent); root.style.setProperty('--muted',theme.border); document.body.style.background=theme.bgDark; if(theme.wallpaper){ wallpaperImg.src=theme.wallpaper; wallpaperImg.alt=`Fond ${theme.name}`; } const overlay=document.querySelector('.wallpaper-overlay'); if(overlay){ if(isLight){ overlay.style.background=`radial-gradient(ellipse 80% 60% at 50% 40%, ${rgba(theme.bg,0.10)}, ${rgba(theme.bgDark,0.35)}), linear-gradient(180deg, ${rgba(theme.bg,0.10)} 0%, ${rgba(theme.bgDark,0.30)} 100%)`; wallpaperImg.style.filter='saturate(0.85) brightness(0.95)'; } else { overlay.style.background=`radial-gradient(ellipse 80% 60% at 50% 40%, ${rgba(theme.bgDark,0.08)}, ${rgba(theme.bgDark,0.35)}), linear-gradient(180deg, ${rgba(theme.bgDark,0.08)} 0%, ${rgba(theme.bgDark,0.28)} 100%)`; wallpaperImg.style.filter='saturate(0.9) brightness(0.88)'; } } themeSelect.style.background=rgba(theme.bgLighter,0.85); themeSelect.style.color=theme.fg; themeSelect.style.borderColor=theme.border; try{ localStorage.setItem(THEME_KEY, theme.id);}catch(_){} }
  async function initThemes(){ if(!themeSelect) return; let themes=Array.isArray(window.OMARCHY_THEMES)?window.OMARCHY_THEMES:[]; if(!themes.length){ try{ const res=await fetch('assets/themes.json'); themes=await res.json(); }catch(e){ return; } } themeSelect.innerHTML=''; themes.forEach(t=>{ const opt=document.createElement('option'); opt.value=t.id; opt.textContent=t.name; themeSelect.appendChild(opt); }); const params=new URLSearchParams(location.search); const paramTheme=params.get('theme'); const saved=(()=>{try{return localStorage.getItem(THEME_KEY);}catch(_){return null;}})(); const picked=paramTheme&&themes.find(t=>t.id===paramTheme)?paramTheme:null; const initialId=picked||(themes.find(t=>t.id===saved)?saved:'tokyo-night'); themeSelect.value=initialId; const initialTheme=themes.find(t=>t.id===initialId)||themes[0]; if(initialTheme) applyTheme(initialTheme); themeSelect.addEventListener('change',()=>{ const t=themes.find(x=>x.id===themeSelect.value); if(t) applyTheme(t); }); }

  applyI18n(); generate();
  const initial=(location.hash||'#home').replace('#',''); const valid=buttons.some(b=>b.dataset.page===initial)?initial:'home'; setActive(valid,{silent:false}); initThemes();
})();
