/* Charts, comparison cards, data-flow and architecture diagrams.
   All values are calculated from window.FARM_DATA (Dataset 1 and Dataset 2 records). */
(function () {
'use strict';
const D = window.FARM_DATA, F = {}; D.fields.forEach((f, i) => F[f] = i);
const CROPS = D.crops, CH = D.channels;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const C = { before: '#3d6fc4', after: '#e0761f', blue: '#3d6fc4', orange: '#e0761f', ink: '#1d1d1f', muted: '#6e6e73', grid: '#ececf0',
  cat: ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6'] };
const money = (v, d = 0) => (v < 0 ? '−' : '') + '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const k = v => '$' + (v / 1000).toFixed(1) + 'K';
const avg = (rows, fn) => rows.length ? rows.reduce((a, r) => a + fn(r), 0) / rows.length : 0;
const sum = (rows, i) => rows.reduce((a, r) => a + r[i], 0);
const K1 = r => r[F.gp] / r[F.rev] * 100, K2 = r => r[F.tc] / r[F.sell], K3 = r => r[F.waste] / r[F.harvest] * 100, K4 = r => r[F.sell] / r[F.hrs];
window.KPIF = { K1, K2, K3, K4, avg };

/* ---------- Chart.js defaults + value label plugin ---------- */
if (window.Chart) {
  Chart.defaults.font.family = '-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,"Helvetica Neue",Arial,sans-serif';
  Chart.defaults.font.size = 12; Chart.defaults.color = C.muted;
  Chart.defaults.plugins.legend.labels.boxWidth = 10; Chart.defaults.plugins.legend.labels.boxHeight = 10;
  Chart.defaults.plugins.legend.labels.useBorderRadius = true; Chart.defaults.plugins.legend.labels.borderRadius = 3;
  Chart.defaults.plugins.tooltip.backgroundColor = '#1d1d1f'; Chart.defaults.plugins.tooltip.padding = 10; Chart.defaults.plugins.tooltip.cornerRadius = 10;
  Chart.defaults.animation.duration = 1100; Chart.defaults.animation.easing = 'easeOutQuart';
  Chart.register({ id: 'vlab', afterDatasetsDraw(ch, _a, o) {
    if (!o || !o.fmt) return; const { ctx } = ch; ctx.save(); ctx.font = '600 11.5px -apple-system,Inter,Arial'; ctx.fillStyle = '#3a3a3c';
    ch.data.datasets.forEach((ds, di) => { const m = ch.getDatasetMeta(di); if (m.hidden || ds.noLabel) return; m.data.forEach((el, i) => {
      const v = ds.data[i]; if (v == null) return; const hz = ch.options.indexAxis === 'y';
      ctx.textAlign = hz ? 'left' : 'center'; ctx.textBaseline = hz ? 'middle' : 'bottom'; ctx.fillText(o.fmt(v), hz ? el.x + 6 : el.x, hz ? el.y : el.y - 5); }); });
    ctx.restore(); } });
}
const grid = { color: C.grid, drawTicks: false }, noGrid = { display: false };
const charts = {};
function make(id, cfg) { const el = document.getElementById(id); if (!el || !window.Chart) return; if (charts[id]) { charts[id].data = cfg.data; charts[id].options = cfg.options; charts[id].update(); return; } charts[id] = new Chart(el, cfg); }

/* ---------- Dataset 1 dashboard ---------- */
const state = { crop: -1, ch: -1 };
const fCrop = document.getElementById('fCrop'), fCh = document.getElementById('fCh');
CROPS.forEach((c, i) => fCrop.insertAdjacentHTML('beforeend', `<option value="${i}">${c}</option>`));
CH.forEach((c, i) => fCh.insertAdjacentHTML('beforeend', `<option value="${i}">${c}</option>`));
const rowsB = () => D.before.filter(r => (state.crop < 0 || r[F.crop] === state.crop) && (state.ch < 0 || r[F.ch] === state.ch));

function kpis(rows) {
  const card = (h, f, v, s) => `<div class="kpi"><div class="kh">${h}</div><div class="kf">${f}</div><div class="kv">${v}</div><div class="kc">${s}</div></div>`;
  document.getElementById('d1Kpis').innerHTML =
    card('Profit Margin', 'gross profit ÷ revenue', avg(rows, K1).toFixed(2) + '%', `${k(sum(rows, F.gp))} profit on ${k(sum(rows, F.rev))} revenue`) +
    card('Production Cost per kg', 'total cost ÷ sellable kg', money(avg(rows, K2), 2), `${k(sum(rows, F.tc))} total cost`) +
    card('Waste / Spoilage Rate', 'waste kg ÷ harvest kg', avg(rows, K3).toFixed(2) + '%', `${Math.round(sum(rows, F.waste)).toLocaleString()} kg wasted`) +
    card('Labor Productivity', 'sellable kg ÷ labor hours', avg(rows, K4).toFixed(2) + ' kg/h', `${Math.round(sum(rows, F.hrs)).toLocaleString()} labor hours · ${rows.length.toLocaleString()} records`);
}
function byMonth(rows) { const out = MON.slice(0, 8).map(() => []); rows.forEach(r => out[r[F.m] - 1] && out[r[F.m] - 1].push(r)); return out; }
const COSTS = [['Labor', 'labor'], ['Water & facility', 'other'], ['Electricity', 'elec'], ['Distribution', 'dist'], ['Packaging', 'pack'], ['Nutrients', 'nut'], ['Seeds', 'seed']];

function drawDashboard() {
  const rows = rowsB(); kpis(rows);
  const bm = byMonth(rows), labs = MON.slice(0, 8);
  make('cMonthly', { type: 'line', data: { labels: labs, datasets: [
      { label: 'Revenue', data: bm.map(m => Math.round(sum(m, F.rev))), borderColor: C.blue, backgroundColor: C.blue, borderWidth: 2.5, tension: .35, pointRadius: 4, pointHoverRadius: 6 },
      { label: 'Gross profit', data: bm.map(m => Math.round(sum(m, F.gp))), borderColor: C.orange, backgroundColor: C.orange, borderWidth: 2.5, tension: .35, pointRadius: 4, pointHoverRadius: 6 }] },
    options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
      plugins: { legend: { position: 'top', align: 'end' }, tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${money(c.raw)}` } } },
      scales: { x: { grid: noGrid }, y: { grid, border: { display: false }, beginAtZero: true, ticks: { callback: v => '$' + v / 1000 + 'K' } } } } });

  const crops = CROPS.map((c, i) => ({ c, rows: rows.filter(r => r[F.crop] === i) })).filter(x => x.rows.length);
  const gp = crops.map(x => ({ c: x.c, v: sum(x.rows, F.gp) })).sort((a, b) => b.v - a.v);
  make('cProfitCrop', { type: 'bar', data: { labels: gp.map(x => x.c), datasets: [{ data: gp.map(x => Math.round(x.v)), backgroundColor: C.blue, borderRadius: 6, barPercentage: .62 }] },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, layout: { padding: { right: 56 } }, plugins: { legend: { display: false }, vlab: { fmt: k }, tooltip: { callbacks: { label: c => ' ' + money(c.raw) } } },
      scales: { x: { grid, border: { display: false }, ticks: { callback: v => '$' + v / 1000 + 'K' } }, y: { grid: noGrid } } } });
  const mg = crops.map(x => ({ c: x.c, v: avg(x.rows, K1) })).sort((a, b) => b.v - a.v);
  make('cMarginCrop', { type: 'bar', data: { labels: mg.map(x => x.c), datasets: [{ data: mg.map(x => +x.v.toFixed(1)), backgroundColor: C.orange, borderRadius: 6, barPercentage: .62 }] },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, layout: { padding: { right: 48 } }, plugins: { legend: { display: false }, vlab: { fmt: v => v.toFixed(1) + '%' }, tooltip: { callbacks: { label: c => ' ' + c.raw + '% average margin' } } },
      scales: { x: { grid, border: { display: false }, beginAtZero: true, ticks: { callback: v => v + '%' } }, y: { grid: noGrid } } } });

  const tc = sum(rows, F.tc), cs = COSTS.map(([l, f]) => sum(rows, F[f]));
  make('cCostDonut', { type: 'doughnut', data: { labels: COSTS.map(x => x[0]), datasets: [{ data: cs.map(v => Math.round(v)), backgroundColor: C.cat, borderColor: '#fff', borderWidth: 2, hoverOffset: 6 }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'right', labels: { generateLabels: ch => ch.data.labels.map((l, i) => ({ text: `${l}  ${(cs[i] / tc * 100).toFixed(1)}%`, fillStyle: C.cat[i], strokeStyle: C.cat[i], index: i, borderRadius: 3 })) } },
      tooltip: { callbacks: { label: c => ` ${c.label}: ${money(c.raw)} (${(c.raw / tc * 100).toFixed(1)}%)` } } } } });

  make('cCostArea', { type: 'line', data: { labels: labs, datasets: COSTS.map(([l, f], i) => ({ label: l, data: bm.map(m => Math.round(sum(m, F[f]))), fill: true, backgroundColor: C.cat[i] + 'cc', borderColor: '#fff', borderWidth: 1.5, pointRadius: 0, tension: .3 })) },
    options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
      plugins: { legend: { position: 'bottom', labels: { padding: 10 } }, tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${money(c.raw)}` } } },
      scales: { x: { grid: noGrid }, y: { stacked: true, grid, border: { display: false }, ticks: { callback: v => '$' + v / 1000 + 'K' } } } } });

  // heatmap crop x month (average record margin)
  const cell = [], all = [];
  CROPS.forEach((c, i) => { if (state.crop >= 0 && state.crop !== i) return; const r = rows.filter(x => x[F.crop] === i); const bmc = byMonth(r).map(m => m.length ? avg(m, K1) : null); cell.push([c, bmc]); bmc.forEach(v => v != null && all.push(v)); });
  const lo = Math.min(...all), hi = Math.max(...all);
  const shade = v => { const t = hi > lo ? (v - lo) / (hi - lo) : .5; const a = [255, 243, 230], b = [196, 86, 15]; const m = a.map((x, j) => Math.round(x + (b[j] - x) * t)); return { bg: `rgb(${m})`, fg: t > .55 ? '#fff' : '#3a2a1c' }; };
  document.getElementById('heat').innerHTML = `<div class="heat" style="grid-template-columns:auto repeat(8,minmax(0,1fr))"><div></div>${labs.map(m => `<div class="hh">${m}</div>`).join('')}
    ${cell.map(([c, vs]) => `<div class="hl">${c}</div>${vs.map((v, j) => { if (v == null) return '<div class="hc" style="background:#f2f2f5">–</div>'; const s = shade(v); return `<div class="hc" style="background:${s.bg};color:${s.fg}" title="${c}, ${labs[j]}: ${v.toFixed(1)}%">${v.toFixed(0)}</div>`; }).join('')}`).join('')}</div>
    <div class="heat-scale"><span>${lo.toFixed(0)}%</span><span class="bar" style="background:linear-gradient(90deg,rgb(255,243,230),rgb(196,86,15))"></span><span>${hi.toFixed(0)}% average margin</span></div>`;

  const bins = Array.from({ length: 17 }, (_, i) => i + 1), hist = bins.map(() => 0);
  rows.forEach(r => { const w = K3(r); const b = Math.min(16, Math.max(0, Math.floor(w) - 1)); hist[b]++; });
  make('cWasteHist', { type: 'bar', data: { labels: bins.map(b => b + '–' + (b + 1) + '%'), datasets: [{ data: hist, backgroundColor: bins.map(b => b >= 10 ? C.orange : C.blue), borderRadius: 4, barPercentage: .92, categoryPercentage: .95 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { title: c => 'Waste rate ' + c[0].label, label: c => ` ${c.raw} records` } } },
      scales: { x: { grid: noGrid, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 9 } }, y: { grid, border: { display: false }, title: { display: true, text: 'Records' } } } } });

  const chs = CH.map((c, i) => ({ c, rows: rows.filter(r => r[F.ch] === i) })).filter(x => x.rows.length);
  const per = (x, f) => sum(x.rows, f) / sum(x.rows, F.sell);
  const metrics = [['Price per kg', x => sum(x.rows, F.rev) / sum(x.rows, F.sell)], ['Cost per kg', x => avg(x.rows, K2)], ['Packaging + delivery per kg', x => per(x, F.pack) + per(x, F.dist)]];
  make('cChannel', { type: 'bar', data: { labels: metrics.map(m => m[0]), datasets: chs.map(x => ({ label: x.c, data: metrics.map(m => +m[1](x).toFixed(2)), backgroundColor: x.c === 'Restaurant' ? C.blue : C.orange, borderRadius: 6, barPercentage: .7, categoryPercentage: .62 })) },
    options: { responsive: true, maintainAspectRatio: false, layout: { padding: { top: 18 } }, plugins: { legend: { position: 'top', align: 'end' }, vlab: { fmt: v => '$' + v.toFixed(2) }, tooltip: { callbacks: { label: c => ` ${c.dataset.label}: $${c.raw.toFixed(2)} per kg` } } },
      scales: { x: { grid: noGrid }, y: { grid, border: { display: false }, beginAtZero: true, ticks: { callback: v => '$' + v } } } } });
}
let dashDrawn = false;
function initDashboard() { if (dashDrawn) return; dashDrawn = true; drawDashboard(); }
fCrop.onchange = () => { state.crop = +fCrop.value; drawDashboard(); };
fCh.onchange = () => { state.ch = +fCh.value; drawDashboard(); };
document.getElementById('fReset').onclick = () => { state.crop = -1; state.ch = -1; fCrop.value = '-1'; fCh.value = '-1'; drawDashboard(); };

/* ---------- Comparison (Data 1 vs Data 2) ---------- */
const M = window.KPI_MONTHLY;
const KP = [
  { key: 'KPI1_Profit_Margin_pct', name: 'Profit margin', fn: K1, fmt: v => v.toFixed(2) + '%', chg: (b, a) => `+${(a - b).toFixed(2)} pts`, up: true,
    note: 'Every crop gains 1.5 to 2.1 points, and the gain comes only from lower cost because prices are unchanged.' },
  { key: 'KPI2_Cost_per_kg', name: 'Production cost per kg', fn: K2, fmt: v => '$' + v.toFixed(2), chg: (b, a) => `${((a / b - 1) * 100).toFixed(1)}%`, up: false,
    note: 'Less waste and fewer labor hours mean each sellable kilogram carries less cost.' },
  { key: 'KPI3_Waste_Rate_pct', name: 'Waste / spoilage rate', fn: K3, fmt: v => v.toFixed(2) + '%', chg: (b, a) => `${((a / b - 1) * 100).toFixed(1)}%`, up: false,
    note: 'Harvesting to confirmed orders cuts waste for every crop; spinach is still highest at 8.8%.' },
  { key: 'KPI4_Labor_Productivity_kg_per_hr', name: 'Labor productivity', fn: K4, fmt: v => v.toFixed(2) + ' kg/h', chg: (b, a) => `+${((a / b - 1) * 100).toFixed(1)}%`, up: true,
    note: 'Digital records free staff time, so the same harvest needs about 10% fewer hours.' }];
function buildCompare() {
  const host = document.getElementById('cmp');
  host.innerHTML = KP.map((kp, i) => { const b = avg(D.before, kp.fn), a = avg(D.after, kp.fn), mx = Math.max(b, a) * 1.08;
    return `<div class="cmp-card reveal"><div class="hd"><h3>${kp.name}</h3><span class="chg">${kp.chg(b, a)}</span></div>
      <div class="bars">
        <div class="bar-row"><span class="lab">Data 1 · before</span><span class="track"><span class="fill" data-w="${b / mx}" style="background:${C.before}"></span></span><span class="val">${kp.fmt(b)}</span></div>
        <div class="bar-row"><span class="lab">Data 2 · after <span class="pill sim" style="padding:1px 6px;font-size:10.5px">sim</span></span><span class="track"><span class="fill" data-w="${a / mx}" style="background:${C.after}"></span></span><span class="val">${kp.fmt(a)}</span></div></div>
      <div class="chart-box small"><canvas id="cm${i}" aria-label="${kp.name} by month, Dataset 1 then Dataset 2"></canvas></div>
      <p class="note">${kp.note}</p></div>`; }).join('');
}
function drawCompare(i) {
  const kp = KP[i], n = M.periods.length, split = M.ds.indexOf('Dataset 2');
  const labs = M.periods.map(p => MON[+p.slice(5) - 1] + ' ' + p.slice(2, 4));
  const vals = M[kp.key];
  make('cm' + i, { type: 'line', data: { labels: labs, datasets: [
      { label: 'Data 1', data: vals.map((v, j) => j < split ? v : null), borderColor: C.before, backgroundColor: C.before, borderWidth: 2, pointRadius: 2.5, tension: .3, spanGaps: false },
      { label: 'Data 2 (simulated)', data: vals.map((v, j) => j >= split ? v : null), borderColor: C.after, backgroundColor: C.after, borderWidth: 2, pointRadius: 2.5, tension: .3 }] },
    options: { responsive: true, maintainAspectRatio: false, animation: { duration: 1400 }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${kp.fmt(c.raw)}` } } },
      scales: { x: { grid: noGrid, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 6, font: { size: 10.5 } } }, y: { grid, border: { display: false }, ticks: { maxTicksLimit: 4, font: { size: 10.5 } } } } },
    plugins: [{ id: 'divider', afterDraw(ch) { const x = (ch.scales.x.getPixelForValue(split - 1) + ch.scales.x.getPixelForValue(split)) / 2, { top, bottom } = ch.chartArea, c = ch.ctx;
      c.save(); c.strokeStyle = '#aeaeb2'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x, top); c.lineTo(x, bottom); c.stroke(); c.restore(); } }] });
}

/* ---------- Data flow SVG ---------- */
function buildFlow() {
  const N = [['Staff', 'Record harvest'], ['System', 'Inventory'], ['Customer', 'Order from stock'], ['Staff', 'Fulfil order'], ['Database', 'Sale record'], ['Management', 'Dashboard']];
  const W = 1080, H = 250, w = 150, gap = (W - 40 - w * 6) / 5;
  const xs = N.map((_, i) => 20 + i * (w + gap));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Data flow: staff record harvest, inventory, customer order from stock, staff fulfil, sale record in the central database, dashboard">`;
  // central DB
  s += `<g class="node"><rect x="${W / 2 - 170}" y="170" width="340" height="56" rx="14" style="fill:#fff6ee;stroke:#f1c9a5"/><text x="${W / 2}" y="196" text-anchor="middle" font-size="14" font-weight="700">Central farm database</text><text x="${W / 2}" y="214" text-anchor="middle" font-size="11.5" fill="#6e6e73">Neon PostgreSQL (target) · browser storage (prototype)</text></g>`;
  N.forEach((n, i) => { const x = xs[i];
    if (i < 5) { const d = `M${x + w} 66 L${xs[i + 1]} 66`; s += `<path class="edge" d="${d}"/><path class="pulse" d="${d}" style="animation-delay:${i * .4}s"/>`; }
    const d2 = `M${x + w / 2} 92 C ${x + w / 2} 140, ${W / 2} 130, ${W / 2} 170`; s += `<path class="edge" d="${d2}" style="stroke-dasharray:3 4"/>`;
    s += `<g class="node"><rect x="${x}" y="40" width="${w}" height="52" rx="12"/><text x="${x + w / 2}" y="61" text-anchor="middle" font-size="10.5" fill="${i % 2 ? '#2a64b8' : '#c4560f'}" font-weight="700" letter-spacing=".06em">${n[0].toUpperCase()}</text><text x="${x + w / 2}" y="79" text-anchor="middle" font-size="13.5" font-weight="600">${n[1]}</text></g>`; });
  s += `<path class="pulse" d="M${W / 2} 170 C ${W / 2} 130, ${xs[5] + w / 2} 140, ${xs[5] + w / 2} 92" style="animation-delay:1.2s"/></svg>`;
  document.getElementById('flowSvg').innerHTML = s;
}

/* ---------- Enterprise architecture SVG ---------- */
const EA = {
  b1: ['Business', 'Customer order management', 'Manage orders and subscriptions', 'Restaurants and households order from live stock within limits; subscriptions and standing orders repeat automatically.', ['d1', 'a1']],
  b2: ['Business', 'Production & cost management', 'Track production and operating costs', 'Each harvest batch records harvest and waste kg, electricity, labor hours, seed and nutrient cost.', ['d2', 'a2']],
  b3: ['Business', 'Business performance monitoring', 'Monitor profit and performance', 'Management follows profit margin, cost per kg, waste rate and labor productivity by crop, channel and month.', ['d3', 'a3']],
  d1: ['Data', 'Customer data', 'Accounts, orders, subscriptions', 'CUSTOMER, ORDERS, ORDER_ITEM and SUBSCRIPTION tables.', ['b1', 'a1', 'db']],
  d2: ['Data', 'Production data', 'Harvests and inventory', 'HARVEST_BATCH and INVENTORY tables; sellable kg becomes stock.', ['b2', 'a2', 'db']],
  d3: ['Data', 'Financial data', 'Sales records and prices', 'FACT_PRODUCTION_SALES with revenue, every cost and gross profit; PRICE_LIST by crop and channel.', ['b3', 'a3', 'db']],
  db: ['Data', 'Centralized farm database', 'One source of truth', 'Every portal reads and writes the same database, so the dashboard reflects the farm floor. Selected strategy: integrated data management.', ['d1', 'd2', 'd3', 'a1', 'a2', 'a3', 't4']],
  a1: ['Application', 'Customer portal', 'Order & subscribe', 'Shop from live stock, build subscription boxes or standing orders, create a profile and track deliveries.', ['db', 'd1', 't2']],
  a2: ['Application', 'Staff portal', 'Record & update', 'Record Harvest & Sale, Harvest Planner, Orders to Fulfil and My Entries.', ['db', 'd2', 't2']],
  a3: ['Application', 'Management dashboard', 'Monitor & decide', 'KPIs, charts by crop/channel/month, pricing tool and the Before vs After comparison.', ['db', 'd3', 't2']],
  t1: ['Technology', 'Vercel / cloud hosting', 'Application deployment', 'Deploys the app from GitHub. The prototype runs on GitHub Pages.', ['t2']],
  t2: ['Technology', 'Next.js / Node.js', 'Front end + back end', 'React and Tailwind interface; Node.js serves the REST API.', ['a1', 'a2', 'a3', 't3']],
  t3: ['Technology', 'REST API & JSON', 'Data exchange', 'Endpoints such as POST /api/harvests, POST /api/orders, POST /api/records and GET /api/kpis.', ['t2', 't4']],
  t4: ['Technology', 'Neon PostgreSQL', 'Relational cloud database', 'Stores all tables of the farm database.', ['db', 't3']],
  t5: ['Technology', 'JWT authorization', 'Role-based access', 'Each role (customer, staff, management) sees only its own data.', ['t2']],
  t6: ['Technology', 'SSL/TLS encryption', 'Secure transmission', 'Encrypts all traffic between users and the application.', ['t2']]
};
function buildEA() {
  const W = 760, rows = [['BUSINESS', ['b1', 'b2', 'b3'], 30], ['DATA', ['d1', 'd2', 'd3', 'db'], 140], ['APPLICATIONS', ['a1', 'a2', 'a3'], 250], ['TECHNOLOGY', ['t1', 't2', 't3', 't4', 't5', 't6'], 360]];
  const pos = {}; let s = `<svg viewBox="0 0 ${W} 450" role="group" aria-label="Interactive enterprise architecture diagram">`;
  rows.forEach(([lab, ids, y]) => { const n = ids.length, gx = 110, avail = W - gx - 10, w = n > 4 ? (avail - (n - 1) * 8) / n : (avail - (n - 1) * 14) / n, h = n > 4 ? 64 : 58, gap = n > 4 ? 8 : 14;
    s += `<rect x="0" y="${y - 12}" width="${W}" height="${h + 24}" rx="14" fill="${lab === 'DATA' || lab === 'TECHNOLOGY' ? '#f0f6fd' : '#fff6ee'}"/><text class="layer-label" x="12" y="${y + h / 2 + 4}">${lab}</text>`;
    ids.forEach((id, i) => { const x = gx + i * (w + gap); pos[id] = { x: x + w / 2, top: y, bot: y + h }; });
    ids.forEach((id, i) => { const x = gx + i * (w + gap); const t = EA[id]; const words = t[1].split(' '); let l1 = '', l2 = '';
      words.forEach(wd => { if ((l1 + ' ' + wd).trim().length <= (n > 4 ? 12 : 22) && !l2) l1 = (l1 + ' ' + wd).trim(); else l2 = (l2 + ' ' + wd).trim(); });
      s += `<g class="comp" data-id="${id}" tabindex="0" role="button" aria-label="${t[1]}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/><text x="${x + w / 2}" y="${y + (l2 ? 24 : 30)}" text-anchor="middle">${l1}</text>${l2 ? `<text x="${x + w / 2}" y="${y + 39}" text-anchor="middle">${l2}</text>` : ''}${n <= 4 ? `<text class="sub" x="${x + w / 2}" y="${y + (l2 ? 52 : 46)}" text-anchor="middle">${t[2]}</text>` : ''}</g>`; }); });
  const wires = [['b1', 'd1'], ['b2', 'd2'], ['b3', 'd3'], ['d1', 'a1'], ['d2', 'a2'], ['d3', 'a3'], ['a1', 't2'], ['a2', 't2'], ['a3', 't2'], ['db', 't4'], ['db', 'a1'], ['db', 'a2'], ['db', 'a3']];
  let w = ''; wires.forEach(([a, b]) => { const A = pos[a], B = pos[b]; w += `<path class="wire" data-a="${a}" data-b="${b}" d="M${A.x} ${A.bot} C ${A.x} ${A.bot + 26}, ${B.x} ${B.top - 26}, ${B.x} ${B.top}"/>`; });
  ['d1', 'd2', 'd3'].forEach(a => { const A = pos[a], B = pos.db; w += `<path class="wire" data-a="${a}" data-b="db" d="M${A.x + 40} ${A.top + 29} L${B.x - 60} ${B.top + 29}" style="opacity:.0"/>`; });
  s = s.replace('role="group" aria-label="Interactive enterprise architecture diagram">', 'role="group" aria-label="Interactive enterprise architecture diagram">' + w) + '</svg>';
  const host = document.getElementById('eaSvg'); host.innerHTML = s;
  const det = document.getElementById('eaDetail');
  const pick = id => { const t = EA[id]; host.querySelectorAll('.comp').forEach(g => g.classList.toggle('on', g.dataset.id === id || t[4].includes(g.dataset.id)));
    host.querySelectorAll('.wire').forEach(p => p.classList.toggle('live', p.dataset.a === id || p.dataset.b === id));
    det.innerHTML = `<div class="layer">${t[0]} layer</div><h3>${t[1]}</h3><p class="muted">${t[3]}</p><p class="small" style="margin:0"><b>Connected to:</b> ${t[4].map(x => EA[x][1]).join(', ')}</p>`;
    if (window.gsap) gsap.fromTo(det, { opacity: .3, y: 6 }, { opacity: 1, y: 0, duration: .4, ease: 'power2.out' }); };
  host.querySelectorAll('.comp').forEach(g => { g.addEventListener('click', () => pick(g.dataset.id)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g.dataset.id); } }); });
  pick('db');
}

window.SiteCharts = { initDashboard, buildCompare, drawCompare, buildFlow, buildEA };
})();
