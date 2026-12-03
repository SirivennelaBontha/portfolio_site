/* Navigation, content rendering and restrained GSAP animations. */
(function () {
'use strict';
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasG = !!(window.gsap && window.ScrollTrigger);
if (hasG) gsap.registerPlugin(ScrollTrigger, window.ScrollToPlugin);

/* ---------- content tables ---------- */
$('#srcList').innerHTML = (window.SOURCES || []).map(s => `<div class="src-item"><span class="n">${s.n}</span><div><a href="${s.url}" target="_blank" rel="noopener">${s.title}</a><p><b>Finding:</b> ${s.finding}</p><p><b>Why it matters here:</b> ${s.relevance}</p></div></div>`).join('');
$('#varTable').innerHTML = (window.VARS || []).map(v => `<tr><td class="mono" style="background:none">${v[0]}</td><td>${v[1]}</td><td>${v[2]}</td></tr>`).join('');
const R = window.RACI;
if (R) {
  let h = `<thead><tr><th>Deliverable</th>${R.names.map((n, i) => `<th class="c" style="text-align:center">${n.split(' ')[0]}<div style="font-weight:500;text-transform:none;letter-spacing:0">${R.roles[i]}</div></th>`).join('')}<th>Status</th></tr></thead><tbody>`;
  let ph = '';
  R.rows.forEach(r => { const p = r[0].replace('\n', ' '); if (p !== ph) { ph = p; h += `<tr class="phase-row"><td colspan="${R.names.length + 2}">${p}</td></tr>`; }
    h += `<tr><td>${r[1]}</td>${r[2].split('').map(c => `<td class="c"><span class="dotc ${c}">${c}</span></td>`).join('')}<td><span class="${r[3] === 'Done' ? 'st-done' : r[3] === 'In progress' ? 'st-prog' : 'st-next'}">${r[3]}</span></td></tr>`; });
  $('#raciTable').innerHTML = h + '</tbody>';
  // roadmap from the same phases
  const phases = []; R.rows.forEach(r => { const [name, wk] = r[0].split('\n'); let p = phases.find(x => x.name === name); if (!p) phases.push(p = { name, wk: wk.replace(/[()]/g, ''), items: [] }); p.items.push([r[1], r[3]]); });
  $('#road').insertAdjacentHTML('beforeend', phases.map((p, i) => `<div class="phase reveal"><div class="dot">${i + 1}</div><div class="wk">${p.wk}</div><h3>${p.name}</h3><ul>${p.items.map(([t, s]) => `<li><span>${t}</span><span class="${s === 'Done' ? 'st-done' : s === 'In progress' ? 'st-prog' : 'st-next'}">${s}</span></li>`).join('')}</ul></div>`).join(''));
}
window.SiteCharts.buildCompare(); window.SiteCharts.buildFlow(); window.SiteCharts.buildEA();
if (window.lucide) lucide.createIcons({ attrs: { 'stroke-width': 1.8 } });

/* ---------- smooth navigation ---------- */
function go(hash) { const t = $(hash); if (!t) return; closeMenu();
  if (hasG && !reduce) gsap.to(window, { duration: .9, ease: 'power3.inOut', scrollTo: { y: t, offsetY: hash === '#home' ? 0 : 44 } }); else t.scrollIntoView();
  history.replaceState(null, '', hash); }
document.addEventListener('click', e => { const a = e.target.closest('a[data-go]'); if (!a) return; const h = a.getAttribute('href'); if (h && h.startsWith('#')) { e.preventDefault(); go(h); } });
const panel = $('#indexPanel');
function openMenu() { panel.style.visibility = 'visible'; if (hasG) gsap.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: .3 }); else panel.style.opacity = 1;
  if (hasG && !reduce) gsap.fromTo($$('.index-grid a'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .025, ease: 'power2.out' }); $('#menuClose').focus(); }
function closeMenu() { if (panel.style.visibility !== 'visible') return; if (hasG) gsap.to(panel, { opacity: 0, duration: .25, onComplete: () => panel.style.visibility = 'hidden' }); else { panel.style.opacity = 0; panel.style.visibility = 'hidden'; } }
$('#menuBtn').onclick = openMenu; $('#menuClose').onclick = closeMenu;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

/* active nav link + progress */
const navLinks = $$('.nav-links a');
const secs = ['problem', 'research', 'data', 'dashboard', 'flow', 'solution', 'architecture', 'kpis', 'plan', 'app', 'benefits', 'ethics', 'lessons', 'appendix'].map(id => $('#' + id));
const mapNav = { research: 'problem', flow: 'dashboard', plan: 'kpis', ethics: 'benefits', appendix: 'lessons' };
function onScroll() { const y = window.scrollY + 120; let cur = null; secs.forEach(s => { if (s && s.offsetTop <= y) cur = s.id; });
  const target = mapNav[cur] || cur; navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + target));
  const p = window.scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight); $('#progress').style.transform = `scaleX(${p})`; }
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- accordions ---------- */
$$('.acc-btn').forEach(b => { const p = b.nextElementSibling; if (b.getAttribute('aria-expanded') === 'true') p.style.height = 'auto';
  b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', String(!open));
    if (!hasG || reduce) { p.style.height = open ? '0' : 'auto'; return; }
    if (open) gsap.fromTo(p, { height: p.scrollHeight }, { height: 0, duration: .45, ease: 'power2.inOut', onComplete: () => ScrollTrigger.refresh() });
    else gsap.fromTo(p, { height: 0 }, { height: p.scrollHeight, duration: .5, ease: 'power2.out', onComplete: () => { p.style.height = 'auto'; ScrollTrigger.refresh(); } }); }); });

/* ---------- counters ---------- */
function fmtCount(el, v) { const d = +(el.dataset.dec || 0), f = el.dataset.fmt, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
  let s = f === 'k' ? '$' + (v / 1000).toFixed(1) + 'K' : v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  return f === 'k' ? s.replace('$', pre || '$') : pre + s + suf; }
function count(el) { const to = +el.dataset.count; if (!hasG || reduce) { el.textContent = fmtCount(el, to); return; }
  const o = { v: 0 }; gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', onUpdate: () => el.textContent = fmtCount(el, o.v) }); }

/* ---------- research sticky story ---------- */
const ins = $$('#story .insight'), dots = $$('#storyDots i');
function setStory(i) { ins.forEach((x, j) => x.classList.toggle('on', j === i)); dots.forEach((x, j) => x.classList.toggle('on', j === i));
  const big = $('#storyBig'), cap = $('#storyCap'); if (big.textContent === ins[i].dataset.big) return;
  if (hasG && !reduce) gsap.timeline().to([big, cap], { opacity: 0, y: -10, duration: .2 }).call(() => { big.textContent = ins[i].dataset.big; cap.textContent = ins[i].dataset.cap; }).to([big, cap], { opacity: 1, y: 0, duration: .35, ease: 'power2.out' });
  else { big.textContent = ins[i].dataset.big; cap.textContent = ins[i].dataset.cap; } }

/* ---------- comparison bars ---------- */
function growBars(card) { $$('.fill', card).forEach((f, i) => { const w = +f.dataset.w; if (hasG && !reduce) gsap.to(f, { scaleX: w, duration: 1.2, delay: i * .15, ease: 'power3.out' }); else f.style.transform = `scaleX(${w})`; }); }

if (!hasG) { // fallback: show everything
  $$('[data-count]').forEach(count); window.SiteCharts.initDashboard(); $$('.cmp-card').forEach(growBars); [0, 1, 2, 3].forEach(window.SiteCharts.drawCompare); return;
}

/* ---------- hero ---------- */
const title = $('#heroTitle');
$$('.line', title).forEach(line => { const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const frag = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) frag.append(w); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.append(s); } }); c.replaceWith(frag); } else walk(c); }); }; walk(line); });
if (!reduce) {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.from('.hero .kicker', { y: 16, opacity: 0, duration: .7 })
    .from($$('.w', title), { yPercent: 110, duration: 1.1, stagger: .07 }, '-=.4')
    .from(['#heroSub', '#heroTeam', '#heroCta'], { y: 22, opacity: 0, duration: .8, stagger: .1 }, '-=.6')
    .from('#heroFrame .tile', { clipPath: 'inset(30% 0% 0% 0% round 22px)', opacity: 0, y: 40, duration: 1.2, stagger: .1, ease: 'power3.out' }, '-=.7')
    .from('#heroFrame img', { scale: 1.2, duration: 1.6, stagger: .1, ease: 'power3.out' }, '<')
    .from('.hero-visual .float', { y: 20, opacity: 0, duration: .7, stagger: .12 }, '-=.6')
    .from('.scroll-ind', { opacity: 0, duration: .6 }, '-=.3');
  $$('#heroFrame .tile').forEach((t, i) => gsap.to(t, { y: [-40, -70, -55, -30][i], ease: 'none', scrollTrigger: { trigger: '#heroVisual', start: 'top 80%', end: 'bottom top', scrub: true } }));
  gsap.to('.hero-bg .b1', { x: 60, y: 30, duration: 14, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('.hero-bg .b2', { x: -50, y: 40, duration: 17, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('.hero-bg .b3', { x: 40, y: -30, duration: 12, repeat: -1, yoyo: true, ease: 'sine.inOut' });
}

/* ---------- reveals ---------- */
if (!reduce) {
  gsap.set('.reveal', { y: 28, opacity: 0 });
  ScrollTrigger.batch('.reveal', { start: 'top 88%', once: true, onEnter: b => gsap.to(b, { y: 0, opacity: 1, duration: .9, stagger: .08, ease: 'power3.out', overwrite: true }) });
  $$('.reveal-img').forEach(el => gsap.fromTo(el, { clipPath: 'inset(12% 8% 12% 8% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.3, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 85%', once: true } }));
  $$('.fs .ph img, .feature .ph img').forEach(img => gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } }));
}
$$('[data-count]').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => count(el) }));
ScrollTrigger.create({ trigger: '#dashboard .dash', start: 'top 85%', once: true, onEnter: () => window.SiteCharts.initDashboard() });
$$('.cmp-card').forEach((c, i) => ScrollTrigger.create({ trigger: c, start: 'top 85%', once: true, onEnter: () => { growBars(c); window.SiteCharts.drawCompare(i); } }));
if (!reduce) gsap.to('#roadFill', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#road', start: 'top 80%', end: 'bottom 60%', scrub: true } });
else $('#roadFill').style.transform = 'scaleX(1)';
ins.forEach((el, i) => ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: s => s.isActive && setStory(i) }));
addEventListener('load', () => ScrollTrigger.refresh());
})();
