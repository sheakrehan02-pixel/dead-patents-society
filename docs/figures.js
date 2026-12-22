const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (parent, tag, at = {}, text) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; parent.appendChild(e); return e; };
const line = (g, d, c = 'l') => el(g, 'path', { d, class: c });
const label = (g, x, y, s, c = 'n', anchor = 'start') => el(g, 'text', { x, y, class: c, 'text-anchor': anchor }, s);
// a numeral with a slightly bent lead line, the way draftsmen drew them
const lead = (g, n, x, y, tx, ty) => { const mx = (x + tx) / 2 + (ty - y) * .12, my = (y + ty) / 2 - (tx - x) * .12; line(g, `M${x} ${y}Q${mx} ${my} ${tx} ${ty}`, 't'); label(g, x + (tx > x ? -5 : 5), y + 6, n, 'n', tx > x ? 'end' : 'start'); };
const hatch = (g, x, y, w, h, gap = 9) => { let d = ''; for (let i = -h; i < w; i += gap) { const a = Math.max(i, 0), b = Math.min(i + h, w); if (b > a) d += `M${x + a} ${y + h - (a - i)}L${x + b} ${y + h - (b - i)}`; } line(g, d, 't'); };

// ---- 1. the insole ----
(() => {
  const svg = $('f1'), kg = $('kg'), DOME = .45; let load = 0, pressing = false, clicked = false, audio;
  const need = () => Math.ceil(kg.value * .2 / DOME - 1e-9);
  function draw() {
    svg.innerHTML = ''; const n = need(), g = el(svg, 'g'), limit = n * DOME, flat = load >= limit;
    const top = flat ? 192 : 172 + 6 * load / limit;
    // sole of the foot, pressing down
    line(g, `M44 ${top - 6}C40 ${top - 60} 62 ${top - 96} 116 ${top - 112}L128 ${top - 150}M516 ${top - 6}C526 ${top - 40} 500 ${top - 58} 438 ${top - 66}C360 ${top - 78} 306 ${top - 118} 262 ${top - 154}`);
    line(g, `M44 ${top - 6}C120 ${top - 2} 200 ${top - 3} 280 ${top - 5}S470 ${top - 2} 516 ${top - 6}`);
    el(g, 'rect', { x: 40, y: top, width: 480, height: 13, class: 'w' }); hatch(g, 40, top, 480, 13, 11);
    el(g, 'rect', { x: 40, y: 262, width: 480, height: 15, class: 'w' }); hatch(g, 40, 262, 480, 15, 11);
    for (let s = 0; s < 4; s++) { const cx = 100 + s * 120, count = Math.floor(n / 4) + (s < n % 4 ? 1 : 0), gap = Math.min(4.2, 34 / count);
      for (let k = 0; k < count; k++) { const y = 261 - k * gap * (flat ? .62 : 1), h = flat ? -5 : 30 - 5 * load / limit; line(g, `M${cx - 44} ${y}Q${cx} ${y - 2 * h} ${cx + 44} ${y}`, 'l'); }
      const peak = flat ? 261 - count * gap * .62 : 261 - (count - 1) * gap - (30 - 5 * load / limit); el(g, 'rect', { x: cx - 7, y: top + 13, width: 14, height: Math.max(2, peak - top - 13), class: 'w' }); }
    lead(g, '10', 26, 322, 62, 270); lead(g, '12', 534, 150, 500, top + 4); lead(g, '18', 196, 322, 226, 256);
    if (flat) { label(g, 280, 40, 'click!', 'p', 'middle').setAttribute('style', 'font-size:58px'); }
    label(g, 280, 362, 'Fig. 1', 'f', 'middle');
    $('o1').innerHTML = `At ${kg.value} kg (${Math.round(kg.value * 2.2046)} lb), 20% is ${(kg.value * .2).toFixed(1)} kg. That takes <b>${n} domes</b>, about ${Math.ceil(n / 4)} in each of four stacks.${load ? ` On your foot now: ${load.toFixed(1)} kg.` : ''}`;
  }
  function snap() { try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); const t = audio.currentTime, b = audio.createBuffer(1, 2200, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 90) + .5 * Math.sin(i * .33) * Math.exp(-i / 260); const s = audio.createBufferSource(), v = audio.createGain(); v.gain.value = .35; s.buffer = b; s.connect(v).connect(audio.destination); s.start(t); } catch {} }
  function tick() { const limit = need() * DOME; load = pressing ? Math.min(load + limit / 55, limit * 1.25) : Math.max(0, load - limit / 12); if (load >= limit && !clicked) { clicked = true; snap(); } if (load < limit * .7) clicked = false; draw(); if (pressing || load > 0) requestAnimationFrame(tick); }
  const down = () => { if (!pressing) { const idle = load === 0; pressing = true; if (idle) tick(); } }, up = () => { pressing = false; };
  const b = $('step'); b.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); down(); } }); b.addEventListener('keyup', up); b.addEventListener('blur', up);
  kg.addEventListener('input', draw); draw();
})();

// ---- 2. the bandage ----
(() => {
  const svg = $('f2'), st = $('st'), ci = $('ci');
  // pressure x circumference from the patent's own table: 644 at 50% stretch, 966 at 75%
  const constant = e => e <= 50 ? 644 * e / 50 : 644 + (966 - 644) * (e - 50) / 25;
  function draw() {
    svg.innerHTML = ''; const g = el(svg, 'g'), e = +st.value, k = 1 + e / 100, H = 170 - e * .16, y = 60, S = 4.2;
    line(g, `M14 ${y}H546M14 ${y + H}H546`); let d = ''; for (let x = 14; x < 546; x += 5 * k) d += `M${x.toFixed(1)} ${y}v5M${x.toFixed(1)} ${y + H}v-5`; line(g, d, 't');
    let x = 26; const mid = y + H / 2 - 44, near = (a, b) => Math.abs(a / b - 1) < .035;
    for (let i = 0; x < 540; i++) { const big = i % 2, w = (big ? 12 : 7.5) * k * S, h = (big ? 21 : 11) * S; if (x + w > 542) break; const sq = near(w, h); el(g, 'rect', { x, y: mid, width: w, height: h, class: sq ? 'b' : 'l', 'stroke-width': sq ? 3 : 1.6 }); if (i < 2) lead(g, big ? '3' : '2', x + w / 2 + (big ? 40 : -4), 28, x + w / 2, mid); x += w + 3.2 * k * S; }
    line(g, `M14 ${mid}H546`, 't');
    label(g, 280, 312, 'Fig. 2', 'f', 'middle');
    const p = constant(e) / ci.value, small = near(7.5 * k, 11), large = near(12 * k, 21);
    $('o2').innerHTML = `Stretched ${e}% around a leg ${ci.value} cm (${(ci.value / 2.54).toFixed(1)} in) around: <b>about ${Math.round(p)} mmHg</b>.${small ? ' The small ones are square.' : large ? ' The big ones are square.' : ''}`;
  }
  st.addEventListener('input', draw); ci.addEventListener('input', draw); draw();
  if (!still) { let t = 0, seen = false; const io = new IntersectionObserver(v => { if (v[0].isIntersecting && !seen) { seen = true; io.disconnect(); const run = () => { if (++t > 50 || +st.value !== t - 1) return; st.value = t; draw(); requestAnimationFrame(run); }; run(); } }, { threshold: .6 }); io.observe(svg); }
})();

// ---- 3. the tremor weight ----
(() => {
  const svg = $('f3'), hz = $('hz'), MU = .1, Z = .1, TUNED = 5;
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const m = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; };
  function solve(r) { const c = [1, 2 * Z * r], T = div(c, [1 - r * r, 2 * Z * r]); const arm = div([1, 0], [1 + MU * T[0], MU * T[1]]); return { arm, weight: mul(arm, T) }; }
  const at = (z, ph) => z[0] * Math.cos(ph) - z[1] * Math.sin(ph);
  function arm(g, dy, c, dash) { const p = line(g, `M8 ${96 + dy * .25}C120 ${88 + dy * .4} 210 ${92 + dy * .7} 300 ${100 + dy}C352 ${84 + dy} 402 ${88 + dy} 470 ${108 + dy}Q500 ${116 + dy} 492 ${128 + dy}Q470 ${134 + dy} 418 ${126 + dy}Q480 ${142 + dy} 470 ${154 + dy}Q430 ${160 + dy} 372 ${156 + dy}Q340 ${164 + dy} 300 ${160 + dy}C200 ${172 + dy * .7} 110 ${182 + dy * .4} 8 ${188 + dy * .25}`, c); if (dash) p.setAttribute('stroke-dasharray', '3 6'); return p; }
  let ph = 0, last = 0, on = false;
  function draw() {
    svg.innerHTML = ''; const g = el(svg, 'g'), r = hz.value / 10 / TUNED, s = solve(r), A = 17, y = A * at(s.arm, ph), w = A * at(s.weight, ph);
    arm(g, A * Math.cos(ph), 't', true); arm(g, y, 'l');
    const top = 166 + y, base = 262 + w, x = 236; el(g, 'path', { d: `M206 ${100 + y * .8}Q200 ${134 + y} 208 ${168 + y}H262Q268 ${134 + y} 262 ${98 + y * .8}`, class: 'l' });
    let d = `M${x} ${top}v6`; const n = 7, h = (base - top - 14) / n; for (let i = 0; i < n; i++) d += `l${i % 2 ? -26 : 13 * (i ? 2 : 1)} ${h}`; d += `L${x} ${base - 2}`; line(g, d); el(g, 'rect', { x: x - 30, y: base, width: 60, height: 36, class: 'w' }); hatch(g, x - 30, base, 60, 36, 8);
    lead(g, '12', 92, 232, 110, 180 + y * .4); lead(g, '14', 316, 226, 252, 220 + (y + w) / 2); lead(g, '16', 332, 292, 268, base + 18);
    label(g, 400, 366, 'Fig. 3', 'f', 'middle');
    const c = 100 * (Math.hypot(...s.arm) - 1), f = (hz.value / 10).toFixed(1);
    $('o3').innerHTML = `${f} shakes a second: the weight makes the tremor <b>${Math.abs(c) < .5 ? 'no different' : Math.round(Math.abs(c)) + '% ' + (c < 0 ? 'smaller' : 'bigger')}</b>. The dashed arm has no weight on it.`;
  }
  function run(t) { if (!on) return; ph += Math.min(.05, (t - last) / 1000) * hz.value / 10 * 2 * Math.PI * .22; last = t; draw(); requestAnimationFrame(run); }   // slowed down so it can be watched
  hz.addEventListener('input', draw); draw();
  if (!still) new IntersectionObserver(v => { const was = on; on = v[0].isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(run); } }).observe(svg);
})();

// ---- 4. the whistle ----
(() => {
  const svg = $('f4'), fl = $('fl');
  function draw() {
    svg.innerHTML = ''; const g = el(svg, 'g'), q = +fl.value, on = q >= 7.8;
    line(g, 'M250 128V34Q250 18 268 18H330Q348 18 348 34V120'); line(g, 'M262 18V8H336V18');
    line(g, 'M250 128Q246 150 226 152H70V236H252Q300 236 330 214Q348 200 348 172V120'); line(g, 'M70 152Q58 194 70 236', 'l');
    line(g, 'M250 60H348M250 66H348', 't'); line(g, 'M290 66V150L274 164', 'l'); line(g, 'M308 66V150L284 178', 'l');
    line(g, 'M96 236V262H252Q330 262 366 214L392 214'); line(g, 'M392 202V226', 'l'); line(g, 'M96 236H252', 'l');
    el(g, 'rect', { x: 366, y: 202, width: 40, height: 24, class: 'w' }); line(g, 'M376 202V214L394 214', 'l');
    lead(g, '55', 188, 62, 250, 84); lead(g, '64', 200, 296, 214, 250); lead(g, '58', 440, 246, 402, 220);
    if (q) { const v = Math.min(1, q / 60), n = 3; for (let i = 0; i < n; i++) { const y = 172 + i * 22, w = 26 + 62 * v; line(g, `M${40} ${y}h${-w * .55}m10 -6l-10 6l10 6`, 'b'); } }
    if (on) for (let i = 0; i < 3; i++) line(g, `M${418 + i * 13} ${198 - i * 9}Q${430 + i * 15} ${214} ${418 + i * 13} ${230 + i * 9}`, 'b');
    if (on) label(g, 418, 168, q < 25 ? 'now!' : q <= 45 ? 'now!' : 'now! now!', 'p').setAttribute('style', 'font-size:40px');
    // the scale
    label(g, 280, 322, 'Fig. 4', 'f', 'middle');
    $('o4').innerHTML = `${q} liters a minute. ` + (!q ? 'Silent.' : !on ? 'Still silent.' : q < 20 ? '<b>It whistles, but this is far too slow.</b>' : q <= 45 ? 'It whistles, and this is about right.' : '<b>It still whistles, and this is too fast.</b>');
  }
  fl.addEventListener('input', draw); draw();
})();

// ---- 5. the peak flow meter ----
(() => {
  const svg = $('f5'); let y = 296, v = 0, t = 0, run = false;
  function draw() {
    svg.innerHTML = ''; const g = el(svg, 'g');
    line(g, 'M236 306L206 40M324 306L354 40'); line(g, 'M206 40H354M206 48H354', 'l'); let d = ''; for (let x = 222; x < 350; x += 18) d += `M${x} 40v8`; line(g, d, 't');
    line(g, 'M236 306H324M236 314H324M236 306V350H130V322H236M324 306V350H236'); d = ''; for (let x = 248; x < 322; x += 15) d += `M${x} 306v8`; line(g, d, 't'); line(g, 'M130 316V356', 'l');
    const half = 41 + 0, cx = 280; line(g, `M${cx - 2} 22V322M${cx + 2} 22V322`, 'l'); el(g, 'circle', { cx, cy: 14, r: 9, class: 'w' });
    el(g, 'rect', { x: cx - half, y: y - 7, width: 2 * half, height: 8, class: 'w' }); el(g, 'rect', { x: cx + 3, y: y - 19, width: 15, height: 12, fill: '#000' });
    d = ''; for (let i = 0; i < 9; i++) { const sy = 284 - i * 27, sx = 324 + (306 - sy) * 30 / 266; d += `M${sx + 5} ${sy}h${i % 2 ? 8 : 14}`; } line(g, d, 't');
    if (run && t < 26) for (let i = 0; i < 3; i++) line(g, `M${66 - i * 4} ${326 + i * 10}h44m-9 -5l9 5l-9 5`, 'b');
    lead(g, '20', 158, y - 26 < 60 ? 70 : y - 26, 238, y - 4); lead(g, '26', 396, y - 40 < 70 ? 80 : y - 40, 299, y - 13); lead(g, '22', 330, 14, 283, 30); lead(g, '14', 94, 290, 134, 330);
    label(g, 280, 392, 'Fig. 5', 'f', 'middle');
  }
  function step() { t++; const push = t < 26 ? 1.55 * (296 - 0) / (296 + 1.6 * (296 - y)) : 0; if (t < 26) v = Math.min(9, v + push - .55); else v = 0; y = Math.max(70, y - Math.max(0, v)); draw(); if (t < 40) requestAnimationFrame(step); else run = false; }
  $('blow').addEventListener('click', () => { if (run) return; y = 296; v = 0; t = 0; run = true; if (still) { y = 120; run = false; draw(); } else step(); }); draw();
})();
