/* ODAK: sürükle-bırak plan düzenleyicisi (üstten görünüm) */
{
const VS = globalThis.VS, $ = VS.$, $$ = VS.$$;
const cv = $('#plan'), ctx = cv.getContext('2d');
/* elle: kullanıcı planı kendisi yakınlaştırdı ya da kaydırdı */
const P = {s: 30, ox: 0, oy: 0, dpr: 1, w: 0, h: 0, ilk: true, elle: false};
const imlecler = new Map();
let surukle = null, yerles = null, suruklenen = null, fare = null, pinc = null;
const dokunmatik = matchMedia('(pointer: coarse)').matches;

const v = () => VS.st.vaka;
const ekrandan = (px, py) => ({x: (px - P.ox) / P.s, y: (py - P.oy) / P.s});
const kucukMu = tip => !!VS.tur(tip).kucuk;
const duvarOgesi = tip => !!VS.tur(tip).duvar;
const YONSUZ_TIP = new Set(['hali', 'bitki', 'cop', 'koni', 'pencere']);
const YONSUZ = {has: tip => YONSUZ_TIP.has(tip) || VS.aciklikMi(tip)};

function boyutla() {
  const r = cv.parentElement.getBoundingClientRect();
  if (!r.width || !r.height) return;
  P.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const w = P.w, h = P.h;
  P.w = r.width; P.h = r.height;
  cv.width = Math.round(r.width * P.dpr); cv.height = Math.round(r.height * P.dpr);
  if (!v()) return;
  /* Alan değiştiğinde (telefonun çevrilmesi, panelin açılması, pencerenin büyütülmesi) plan yeniden sığdırılır. Kullanıcı planı kendisi
     yakınlaştırdıysa baktığı nokta ortada kalır; ekran çevrildiğinde plan yine bütünüyle görünür. */
  if (P.ilk || !w || !h || !P.elle || (dokunmatik && (w > h) !== (P.w > P.h))) { P.ilk = false; VS.planSigdir(); return; }
  P.ox += (P.w - w) / 2; P.oy += (P.h - h) / 2;
  ciz();
}
const planGozcu = new ResizeObserver(boyutla);
planGozcu.observe(cv.parentElement);

/* Plan hücresinin tuvaldeki konumu (sınamalar ve yardım katmanı için) */
VS.planEkran = (x, y) => { const r = cv.getBoundingClientRect(); return {x: r.left + P.ox + x * P.s, y: r.top + P.oy + y * P.s, s: P.s}; };
VS.planSigdir = () => {
  const o = v() && v().oda;
  if (!o || !P.w) { P.ilk = true; return; }
  const m = dokunmatik ? 14 : 28, alt = P.h < 300 ? 0 : 30;
  P.elle = false;
  P.s = Math.max(6, Math.min((P.w - 2 * m) / o.w, (P.h - 2 * m - alt) / o.h, 64));
  P.ox = (P.w - o.w * P.s) / 2;
  P.oy = (P.h - alt - o.h * P.s) / 2;
  ciz();
};
function yakinlas(k, px = P.w / 2, py = P.h / 2) {
  const ns = Math.max(6, Math.min(140, P.s * k));
  const c = ekrandan(px, py);
  P.s = ns; P.elle = true;
  P.ox = px - c.x * ns; P.oy = py - c.y * ns;
  ciz();
}

function parlaklik(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return 0.7;
  const n = parseInt(m[1], 16);
  return (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255;
}
function koyulas(hex, k) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const f = c => Math.max(0, Math.min(255, Math.round(c * k)));
  return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(c => f(c).toString(16).padStart(2, '0')).join('');
}
VS.koyulas = koyulas;

function planSprite(n, k) {
  if (n.tip === 'gorsel' || n.tip === 'poster') return null;
  if (k.ozel) { const im = VS.ozelPlan(k.ozel); return im ? {im, x: 0, y: 0, w: im.naturalWidth, h: im.naturalHeight} : null; }
  const d = VS.ikon.hazir && VS.ikon.dizin.plan[n.tip];
  return d ? {im: VS.ikon.plan, x: d[0], y: d[1], w: d[2], h: d[3]} : null;
}
/* Plandaki duvar ve kapı renkleri: boyalı sıva duvarı temanın duvar rengiyle çizilir */
function duvarPlanRenk(t) {
  if (!t || t === 'boya' || t === 'ozel') return null;
  const k = VS.KAPLAMA.duvar[t];
  return k ? (k.plan || k.boya) : null;
}
const aciklikRenk = tip => ({kapi: '#c9a27e', kapi_camli: '#c9a27e', kapi_cam: '#bfe0f2', kapi_metal: '#9aa3ab', kapi_cift: '#d8c3a0', kapi_ameliyat: '#b9d3cf'}[tip] || (VS.tur(tip) || {}).renk || '#c9a27e');
function dikdortgen(n) {
  const [fw, fd] = VS.ayak(n);
  return {x: n.x, y: n.y, w: fw, h: fd};
}
function nesneSirasi(a) {
  const r = n => n.tip === 'hali' ? 0 : duvarOgesi(n.tip) ? 2 : kucukMu(n.tip) ? 3 : 1;
  return a.slice().sort((p, q) => r(p) - r(q));
}

/* Küçük plan resmi: başlangıç ekranındaki olay kartları için, düzenleme araçları olmadan */
VS.planResmi = (V, kanvas, en, boy, bos = 10) => {
  if (!V || !V.oda || !kanvas) return;
  const o = V.oda, dpr = Math.min(window.devicePixelRatio || 1, 2);
  kanvas.width = Math.round(en * dpr); kanvas.height = Math.round(boy * dpr);
  const c = kanvas.getContext('2d');
  const s = Math.min((en - 2 * bos) / o.w, (boy - 2 * bos) / o.h);
  const ox = (en - o.w * s) / 2, oy = (boy - o.h * s) / 2, px = 1 / s;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, en, boy);
  c.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
  c.fillStyle = o.zemin || '#cfc8bd'; c.fillRect(0, 0, o.w, o.h);
  const acik = parlaklik(o.zemin) > 0.5;
  c.lineWidth = px; c.strokeStyle = acik ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.08)';
  c.beginPath();
  for (let i = 0; i <= o.w; i += 2) { c.moveTo(i, 0); c.lineTo(i, o.h); }
  for (let j = 0; j <= o.h; j += 2) { c.moveTo(0, j); c.lineTo(o.w, j); }
  c.stroke();
  const okV = VS.odaKaplama(o, V.meta);
  for (let y = 0; y < o.h; y++) { const r = o.duvar[y] || ''; for (let x = 0; x < o.w; x++) if (r[x] === '1') { c.fillStyle = duvarPlanRenk(VS.duvarKaplama(o, x, y, okV.duvar)) || '#f4f5f6'; c.fillRect(x, y, 1.004, 1.004); } }
  for (const n of nesneSirasi(V.nesneler || [])) {
    const k = VS.tur(n.tip), r = dikdortgen(n);
    if (VS.aciklikMi(n.tip)) { c.fillStyle = n.tip === 'pencere' ? '#9fd0ea' : aciklikRenk(n.tip); c.fillRect(r.x, r.y, r.w, r.h); continue; }
    if (k.duvarda && n.tip !== 'gorsel' && n.tip !== 'poster') continue;
    const sp = planSprite(n, k);
    if (sp) {
      c.save(); c.translate(r.x + r.w / 2, r.y + r.h / 2); c.rotate((n.rot || 0) * Math.PI / 2);
      const dw = (n.rot % 2) ? r.h : r.w, dh = (n.rot % 2) ? r.w : r.h;
      c.drawImage(sp.im, sp.x, sp.y, sp.w, sp.h, -dw / 2, -dh / 2, dw, dh);
      c.restore();
    } else {
      const m = kucukMu(n.tip) ? 0.16 : px;
      c.fillStyle = k.renk || '#9aa0a6'; c.fillRect(r.x + m, r.y + m, r.w - 2 * m, r.h - 2 * m);
      c.strokeStyle = koyulas(k.renk || '#9aa0a6', 0.6); c.lineWidth = px; c.strokeRect(r.x + m, r.y + m, r.w - 2 * m, r.h - 2 * m);
    }
    if (n.ipucu && n.ipucu.acik) { c.strokeStyle = '#ff4f00'; c.lineWidth = 2 * px; c.strokeRect(r.x + 0.05, r.y + 0.05, r.w - 0.1, r.h - 0.1); }
  }
  for (const k of V.karakterler || []) {
    c.fillStyle = k.gorunum && k.gorunum.renk || '#5a6f8a';
    c.beginPath(); c.arc(k.x + 0.5, k.y + 0.5, 0.42, 0, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5 * px, 0.08); c.stroke();
  }
  const b = V.baslangic || {x: 1, y: 1};
  c.fillStyle = '#ff4f00'; c.beginPath(); c.arc(b.x + 0.5, b.y + 0.5, 0.26, 0, 7); c.fill();
};

function ciz() {
  const V = v();
  if (!V || !P.w) return;
  const T = VS.tema, o = V.oda, s = P.s;
  ctx.setTransform(P.dpr, 0, 0, P.dpr, 0, 0);
  ctx.clearRect(0, 0, P.w, P.h);
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, P.w, P.h);
  ctx.setTransform(P.dpr * s, 0, 0, P.dpr * s, P.dpr * P.ox, P.dpr * P.oy);
  const px = 1 / s;
  ctx.fillStyle = o.zemin || '#cfc8bd';
  ctx.fillRect(0, 0, o.w, o.h);
  const alt = o.altlik && VS.resim(o.altlik);
  if (alt) { ctx.globalAlpha = o.altlikSaydam ?? 0.55; ctx.drawImage(alt, 0, 0, o.w, o.h); ctx.globalAlpha = 1; }
  const acik = parlaklik(o.zemin) > 0.5;
  ctx.lineWidth = px;
  for (let i = 0; i <= o.w; i++) { ctx.strokeStyle = acik ? (i % 2 ? 'rgba(0,0,0,.06)' : 'rgba(0,0,0,.13)') : (i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.14)'); ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, o.h); ctx.stroke(); }
  for (let j = 0; j <= o.h; j++) { ctx.strokeStyle = acik ? (j % 2 ? 'rgba(0,0,0,.06)' : 'rgba(0,0,0,.13)') : (j % 2 ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.14)'); ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(o.w, j); ctx.stroke(); }
  const duvarR = T.koyu ? '#c3c7ce' : '#2a2d32', okP = VS.odaKaplama(o, V.meta);
  for (let y = 0; y < o.h; y++) {
    const r = o.duvar[y] || '';
    for (let x = 0; x < o.w; x++) {
      if (r[x] !== '1') continue;
      const kt = VS.duvarKaplama(o, x, y, okP.duvar), kr = duvarPlanRenk(kt);
      ctx.fillStyle = kr || duvarR; ctx.fillRect(x, y, 1.002, 1.002);
      if (kt === 'cam') { ctx.fillStyle = '#4b86a6'; const yat = (o.duvar[y] || '')[x - 1] === '1' || (o.duvar[y] || '')[x + 1] === '1'; if (yat) ctx.fillRect(x, y + 0.44, 1.002, 0.12); else ctx.fillRect(x + 0.44, y, 0.12, 1.002); }
      else if (kr) { ctx.strokeStyle = koyulas(kr, 0.55); ctx.lineWidth = px; ctx.strokeRect(x + px / 2, y + px / 2, 1 - px, 1 - px); }
    }
  }

  const etiketler = [];
  for (const n of nesneSirasi(V.nesneler)) {
    const k = VS.tur(n.tip), r = dikdortgen(n);
    if (VS.aciklikMi(n.tip)) {
      const kapi = VS.kapiMi(n.tip), dr = kapi ? aciklikRenk(n.tip) : '#bfe0f2';
      ctx.fillStyle = dr;
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = kapi ? koyulas(dr, 0.5) : '#4b86a6'; ctx.lineWidth = 2 * px;
      ctx.strokeRect(r.x + px, r.y + px, r.w - 2 * px, r.h - 2 * px);
      ctx.beginPath();
      if (n.tip === 'kapi_cift') { if (r.w >= r.h) { ctx.moveTo(r.x + 0.2, r.y + r.h / 2); ctx.lineTo(r.x + r.w - 0.2, r.y + r.h / 2); ctx.moveTo(r.x + r.w / 2, r.y + 0.15); ctx.lineTo(r.x + r.w / 2, r.y + r.h - 0.15); } else { ctx.moveTo(r.x + r.w / 2, r.y + 0.2); ctx.lineTo(r.x + r.w / 2, r.y + r.h - 0.2); ctx.moveTo(r.x + 0.15, r.y + r.h / 2); ctx.lineTo(r.x + r.w - 0.15, r.y + r.h / 2); } }
      else if (kapi) { if (r.w >= r.h) { ctx.moveTo(r.x + 0.2, r.y + r.h / 2); ctx.lineTo(r.x + r.w - 0.2, r.y + r.h / 2); } else { ctx.moveTo(r.x + r.w / 2, r.y + 0.2); ctx.lineTo(r.x + r.w / 2, r.y + r.h - 0.2); } }
      else if (r.w >= r.h) { ctx.moveTo(r.x, r.y + r.h * 0.38); ctx.lineTo(r.x + r.w, r.y + r.h * 0.38); ctx.moveTo(r.x, r.y + r.h * 0.62); ctx.lineTo(r.x + r.w, r.y + r.h * 0.62); }
      else { ctx.moveTo(r.x + r.w * 0.38, r.y); ctx.lineTo(r.x + r.w * 0.38, r.y + r.h); ctx.moveTo(r.x + r.w * 0.62, r.y); ctx.lineTo(r.x + r.w * 0.62, r.y + r.h); }
      ctx.stroke();
      continue;
    }
    const sp = planSprite(n, k);
    if (sp) {
      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
      ctx.rotate((n.rot || 0) * Math.PI / 2);
      const dw = (n.rot % 2) ? r.h : r.w, dh = (n.rot % 2) ? r.w : r.h;
      if (!kucukMu(n.tip) && !k.duvarda && n.tip !== 'hali') { ctx.fillStyle = T.koyu ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)'; ctx.fillRect(-dw / 2, -dh / 2, dw, dh); }
      ctx.drawImage(sp.im, sp.x, sp.y, sp.w, sp.h, -dw / 2, -dh / 2, dw, dh);
      if (!kucukMu(n.tip) && !k.duvarda && n.tip !== 'hali') { ctx.strokeStyle = T.koyu ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.28)'; ctx.lineWidth = px; ctx.strokeRect(-dw / 2 + px / 2, -dh / 2 + px / 2, dw - px, dh - px); }
      if (!YONSUZ.has(n.tip) && !kucukMu(n.tip)) { ctx.fillStyle = '#ff4f00'; ctx.beginPath(); ctx.moveTo(-0.13, -dh / 2 + 0.2); ctx.lineTo(0.13, -dh / 2 + 0.2); ctx.lineTo(0, -dh / 2 + 0.06); ctx.fill(); }
      ctx.restore();
    } else if (kucukMu(n.tip) && n.tip !== 'kapak') {
      const m = 0.18;
      ctx.fillStyle = k.renk; ctx.fillRect(r.x + m, r.y + m, r.w - 2 * m, r.h - 2 * m);
      ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 1.2 * px; ctx.strokeRect(r.x + m, r.y + m, r.w - 2 * m, r.h - 2 * m);
    } else if (n.tip === 'gorsel' || n.tip === 'poster') {
      ctx.fillStyle = T.koyu ? '#3a3d44' : '#ffffff'; ctx.fillRect(r.x, r.y, r.w, r.h);
      const im = n.varlik && VS.resim(n.varlik);
      if (im) {
        const ka = Math.min(r.w / im.naturalWidth, r.h / im.naturalHeight);
        const w = im.naturalWidth * ka, h = im.naturalHeight * ka;
        ctx.drawImage(im, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
      } else {
        ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = px; ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + r.w, r.y + r.h); ctx.moveTo(r.x + r.w, r.y); ctx.lineTo(r.x, r.y + r.h); ctx.stroke();
      }
      ctx.strokeStyle = '#555'; ctx.lineWidth = 1.2 * px; ctx.strokeRect(r.x, r.y, r.w, r.h);
    } else {
      ctx.globalAlpha = n.tip === 'hali' ? 0.75 : 0.92;
      ctx.fillStyle = k.renk; ctx.fillRect(r.x + px, r.y + px, r.w - 2 * px, r.h - 2 * px);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = koyulas(k.renk, 0.55); ctx.lineWidth = 1.4 * px; ctx.strokeRect(r.x + px, r.y + px, r.w - 2 * px, r.h - 2 * px);
      if (!YONSUZ.has(n.tip)) {
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2, a = 0.2, g = 0.17;
        ctx.fillStyle = koyulas(k.renk, 0.45);
        ctx.beginPath();
        if (n.rot === 0) { ctx.moveTo(cx - a, r.y + g + a); ctx.lineTo(cx + a, r.y + g + a); ctx.lineTo(cx, r.y + g); }
        if (n.rot === 1) { ctx.moveTo(r.x + r.w - g - a, cy - a); ctx.lineTo(r.x + r.w - g - a, cy + a); ctx.lineTo(r.x + r.w - g, cy); }
        if (n.rot === 2) { ctx.moveTo(cx - a, r.y + r.h - g - a); ctx.lineTo(cx + a, r.y + r.h - g - a); ctx.lineTo(cx, r.y + r.h - g); }
        if (n.rot === 3) { ctx.moveTo(r.x + g + a, cy - a); ctx.lineTo(r.x + g + a, cy + a); ctx.lineTo(r.x + g, cy); }
        ctx.fill();
      }
    }
    if (n.ipucu && n.ipucu.acik) {
      ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = 2.2 * px;
      ctx.strokeRect(r.x + 0.04, r.y + 0.04, r.w - 0.08, r.h - 0.08);
      ctx.fillStyle = '#ff4f00'; ctx.beginPath(); ctx.arc(r.x + r.w - 0.14, r.y + 0.14, Math.max(0.1, 4 * px), 0, 7); ctx.fill();
    }
    const ustunde = V.karakterler.some(c => c.x >= r.x && c.x < r.x + r.w && c.y >= r.y && c.y < r.y + r.h);
    if (!ustunde && !kucukMu(n.tip) && !k.duvarda && n.tip !== 'hali' && r.w * s > 58 && r.h * s > 20) etiketler.push({x: r.x + r.w / 2, y: r.y + r.h / 2, g: r.w, h: r.h, t: n.ad || (VS.t ? VS.t(k.ad) : k.ad), renk: parlaklik(k.renk) > 0.55 ? '#111' : '#fff'});
  }
  /* Onay bekleyen sahne önerileri: eşyanın yarı saydam plan görünüşü ve kesik çizgili çerçevesi */
  const vurgulu = VS.sahne ? VS.sahne.vurgu() : '';
  for (const on of V.sahneOneri || []) for (const y of on.yer) {
    const n = {tip: on.tip, x: y[0], y: y[1], rot: y[2], genislik: y[3] || undefined}, k = VS.tur(n.tip), r = dikdortgen(n), sp = planSprite(n, k), secili = on.id === vurgulu;
    ctx.save();
    ctx.globalAlpha = secili ? 0.95 : 0.55;
    if (sp) {
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2); ctx.rotate((n.rot || 0) * Math.PI / 2);
      const dw = (n.rot % 2) ? r.h : r.w, dh = (n.rot % 2) ? r.w : r.h;
      ctx.drawImage(sp.im, sp.x, sp.y, sp.w, sp.h, -dw / 2, -dh / 2, dw, dh);
    } else { ctx.fillStyle = k.renk; ctx.fillRect(r.x + 0.08, r.y + 0.08, r.w - 0.16, r.h - 0.16); }
    ctx.restore();
    ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = (secili ? 3 : 1.8) * px; ctx.setLineDash(secili ? [] : [4 * px, 3 * px]);
    ctx.strokeRect(r.x + 0.03, r.y + 0.03, r.w - 0.06, r.h - 0.06); ctx.setLineDash([]);
    if (secili) etiketler.push({x: r.x + r.w / 2, y: r.y + r.h + 0.1, t: VS.t(k.ad), hap: true});
  }
  /* başlangıç noktası */
  const b = V.baslangic;
  ciz.ok(b.x + 0.5, b.y + 0.5, b.rot, '#ff4f00', 0.42);
  /* karakterler */
  for (const c of V.karakterler) {
    const cx = c.x + 0.5, cy = c.y + 0.5, rr = 0.42, tur = VS.etmenTuru(c), yatar = c.durus === 'yatiyor';
    ciz.ok(cx, cy, c.rot, koyulas(c.gorunum.renk, 0.6), 0.62, true);
    /* İşaretin biçimi etmen türünü gösterir: muhatap daire, edilgen kare, rehber eşkenar dörtgen, tanık kesik çizgili daire */
    const ex = yatar ? rr * 0.72 : rr, ey = yatar ? rr * 1.22 : rr;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((c.rot || 0) * Math.PI / 2);
    ctx.beginPath();
    if (tur === 'edilgen') ctx.roundRect(-ex * 0.92, -ey * 0.92, ex * 1.84, ey * 1.84, rr * 0.32);
    else if (tur === 'rehber') { ctx.moveTo(0, -ey * 1.12); ctx.lineTo(ex * 1.12, 0); ctx.lineTo(0, ey * 1.12); ctx.lineTo(-ex * 1.12, 0); ctx.closePath(); }
    else ctx.ellipse(0, 0, ex, ey, 0, 0, 7);
    ctx.restore();
    ctx.fillStyle = c.gorunum.renk || '#5a6f8a';
    ctx.globalAlpha = tur === 'tanik' ? 0.5 : 1; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * px;
    if (tur === 'tanik') ctx.setLineDash([3.2 * px, 2.6 * px]);
    ctx.stroke(); ctx.setLineDash([]);
    if (c.durus === 'oturuyor') { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.4 * px; ctx.beginPath(); ctx.arc(cx, cy, rr * 0.62, 0, 7); ctx.stroke(); }
    etiketler.push({x: cx, y: cy, t: (c.ad || '?').trim().charAt(0).toLocaleUpperCase('tr-TR'), renk: '#fff', kalin: true});
    etiketler.push({x: cx, y: c.y + 1.08, ust: c.y - 0.06, t: c.ad, hap: true});
  }
  /* seçim */
  const sec = VS.st.sec, so = VS.bul(sec);
  if (so) {
    let r;
    if (sec.tur === 'n') r = dikdortgen(so); else r = {x: so.x, y: so.y, w: 1, h: 1};
    ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = 2.5 * px; ctx.setLineDash([5 * px, 3 * px]);
    ctx.strokeRect(r.x - 0.07, r.y - 0.07, r.w + 0.14, r.h + 0.14); ctx.setLineDash([]);
  }
  /* yerleştirme önizlemesi */
  if (yerles && fare) {
    const g = yerlesimHesapla(yerles, fare.x, fare.y);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = g.gecerli ? (yerles.tip === 'karakter' ? '#5a6f8a' : (VS.tur(yerles.tip) || {}).renk || '#888') : '#d33';
    ctx.fillRect(g.x, g.y, g.w, g.h);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = g.gecerli ? '#ff4f00' : '#d33'; ctx.lineWidth = 2 * px; ctx.strokeRect(g.x, g.y, g.w, g.h);
  }
  if ((VS.st.arac === 'duvar' || VS.st.arac === 'sil' || VS.st.arac === 'kaplama') && fare && !yerles) {
    const x = Math.floor(fare.x), y = Math.floor(fare.y);
    if (x >= 0 && y >= 0 && x < o.w && y < o.h && (VS.st.arac !== 'kaplama' || (o.duvar[y] || '')[x] === '1')) { ctx.fillStyle = 'rgba(255,79,0,.4)'; ctx.fillRect(x, y, 1, 1); }
  }
  /* yazılar ekran ölçeğinde */
  ctx.setTransform(P.dpr, 0, 0, P.dpr, 0, 0);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  /* Yan yana duran kişilerin adları üst üste binmez: altta yer yoksa işaretin üstüne, orada da yoksa bir satır aşağıya yazılır */
  const kutular = [], dolu = (x, y, w) => kutular.some(b => x < b.x + b.w + 3 && x + w + 3 > b.x && y < b.y + 20 && y + 20 > b.y);
  for (const e of etiketler) {
    const sx = P.ox + e.x * s, sy = P.oy + e.y * s;
    if (e.hap) {
      if (s < 14) continue;
      ctx.font = '500 13px ' + VS.TUVAL_YAZI;
      const w = ctx.measureText(e.t).width + 12, yy = [sy, e.ust === undefined ? sy + 21 : P.oy + e.ust * s - 20, sy + 21, sy + 42].find(q => !dolu(sx - w / 2, q, w)) ?? sy;
      kutular.push({x: sx - w / 2, y: yy, w});
      ctx.fillStyle = T.pn2; ctx.globalAlpha = 0.92;
      yuvarlak(sx - w / 2, yy, w, 20, 10); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = T.ink; ctx.fillText(e.t, sx, yy + 10.5);
    } else if (e.kalin) {
      if (s < 18) continue;
      ctx.font = '600 ' + Math.round(Math.min(18, s * 0.5)) + 'px ' + VS.TUVAL_YAZI;
      ctx.fillStyle = e.renk; ctx.fillText(e.t, sx, sy + 0.5);
    } else {
      const g = e.g * s - 6; ctx.fillStyle = e.renk; ctx.font = '500 13px ' + VS.TUVAL_YAZI;
      if (ctx.measureText(e.t).width <= g) { ctx.fillText(e.t, sx, sy); continue; }
      /* Eşyanın adı kendi çizimine sığmıyorsa satırlara bölünür; yine sığmıyorsa yazılmaz (ad, eşya seçildiğinde görünür) */
      ctx.font = '500 11.5px ' + VS.TUVAL_YAZI;
      const satir = [];
      for (const k of e.t.split(' ')) { const y = satir.length ? satir[satir.length - 1] + ' ' + k : k; if (satir.length && ctx.measureText(y).width <= g) satir[satir.length - 1] = y; else satir.push(k); }
      if (satir.length * 14 <= e.h * s && satir.every(x => ctx.measureText(x).width <= g + 8)) satir.forEach((x, i) => ctx.fillText(x, sx, sy + (i - (satir.length - 1) / 2) * 14));
    }
  }
  /* Filigran: planın sol alt köşesinde silik işaret; telefonda işaret gezinme çubuğunda ya da üst çubuktadır */
  ipucuYaz();
  if (VS.filigran && VS.filigran.ciz && !(VS.ekran && VS.ekran.telefon())) {
    /* İpucu kutusu işaretin üstünü örtmez: İşaret kutunun hemen üstüne çizilir */
    const ip = $('#plan-ipucu').offsetHeight;
    ctx.save(); ctx.globalAlpha = 0.42; ctx.textAlign = 'left';
    VS.filigran.ciz(ctx, 12, P.h - 14 - (ip ? ip + 10 : 0), 11, VS.tema.koyu ? 'rgba(236,238,241,.9)' : 'rgba(20,22,26,.85)', null);
    ctx.restore();
  }
}
ciz.ok = (cx, cy, rot, renk, uz, arkada) => {
  const a = [[0, -1], [1, 0], [0, 1], [-1, 0]][rot || 0];
  const px = 1 / P.s;
  ctx.fillStyle = renk;
  ctx.beginPath();
  if (arkada) {
    const t = uz;
    ctx.moveTo(cx + a[0] * t, cy + a[1] * t);
    ctx.lineTo(cx + a[0] * 0.3 - a[1] * 0.26, cy + a[1] * 0.3 + a[0] * 0.26);
    ctx.lineTo(cx + a[0] * 0.3 + a[1] * 0.26, cy + a[1] * 0.3 - a[0] * 0.26);
  } else {
    ctx.moveTo(cx + a[0] * uz, cy + a[1] * uz);
    ctx.lineTo(cx - a[0] * uz * 0.7 - a[1] * uz * 0.75, cy - a[1] * uz * 0.7 + a[0] * uz * 0.75);
    ctx.lineTo(cx - a[0] * uz * 0.25, cy - a[1] * uz * 0.25);
    ctx.lineTo(cx - a[0] * uz * 0.7 + a[1] * uz * 0.75, cy - a[1] * uz * 0.7 - a[0] * uz * 0.75);
  }
  ctx.closePath(); ctx.fill();
  if (!arkada) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5 * px; ctx.stroke(); }
};
function yuvarlak(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function ipucuYaz() {
  const el = $('#plan-ipucu'), o = v().oda;
  /* Dokunmatik ekranda seçili öğenin adı ve en sık kullanılan işlemleri gösterilir; klavye kısayolları bilgisayara özgüdür */
  const secili = dokunmatik && !yerles && VS.st.arac === 'sec' && VS.st.sec ? VS.bul(VS.st.sec) : null;
  if (secili) {
    const ad = VS.st.sec.tur === 'b' ? VS.t('Giriş noktası') : secili.ad || VS.t(VS.tur(secili.tip).ad), im = VS.st.sec.tur + VS.st.sec.id + ad + VS.dilEtkin;
    if (el.dataset.im !== im) {
      el.dataset.im = im; el.className = 'plan-eylem';
      el.innerHTML = `<b translate="no">${VS.esc(ad)}</b><button type="button" class="d kucuk koyu" data-pe="ayar">Özellikler</button>${VS.st.sec.tur === 'b' ? '' : '<button type="button" class="d kucuk" data-pe="dondur">Döndür</button><button type="button" class="d kucuk tehlike" data-pe="sil">Sil</button>'}`;
    }
    return;
  }
  if (el.dataset.im) { delete el.dataset.im; el.className = ''; el.textContent = ''; }
  let t;
  if (yerles) t = dokunmatik ? VS.t('Yerleştirmek için plana dokununuz. Vazgeçmek için Esc.') : VS.t('Yerleştirmek için plana tıklayınız. Vazgeçmek için Esc.');
  else if (VS.st.arac === 'duvar') t = 'Duvar çizmek için hücrelerin üzerinde sürükleyiniz.';
  else if (VS.st.arac === 'sil') t = 'Duvarı kaldırmak için hücrelerin üzerinde sürükleyiniz.';
  else if (VS.st.arac === 'kaplama') t = VS.t('Seçili kaplamayı ({k}) uygulamak için duvar hücrelerinin üzerinde sürükleyiniz.', {k: kaplamaAdi(VS.st.kaplama)});
  else if (VS.st.sec) t = 'R tuşu döndürür, Delete siler, Ctrl+D çoğaltır; ok tuşlarıyla kaydırabilirsiniz.';
  else t = VS.t('Oda {w} m × {h} m. Nesneleri sürükleyip bırakınız; turuncu ok giriş noktasıdır.', {w: (o.w * VS.HUC).toLocaleString(VS.yerel()), h: (o.h * VS.HUC).toLocaleString(VS.yerel())});
  if (el.textContent !== t) el.textContent = t;
}
$('#plan-ipucu').addEventListener('click', e => {
  const b = e.target.closest('[data-pe]');
  if (!b) return;
  if (b.dataset.pe === 'ayar') { VS.sagSekme('secili'); if (VS.darSekme) VS.darSekme('ayar'); }
  else if (b.dataset.pe === 'dondur') VS.secileniDondur(1);
  else VS.secileniSil();
});
VS.kanca('plan', ciz);

/* Yerleşim hesabı */
function merkezle(tip, rot, cx, cy, genislik) {
  const [fw, fd] = tip === 'karakter' ? [1, 1] : VS.ayak({tip, rot, genislik});
  return {x: Math.round(cx - fw / 2), y: Math.round(cy - fd / 2), w: fw, h: fd};
}
function yonBul(tip, cx, cy) {
  const o = v().oda;
  if (duvarOgesi(tip)) {
    const x = Math.floor(cx);
    return (x <= 0 || x >= o.w - 1) ? 1 : 0;
  }
  if (tip === 'karakter' || kucukMu(tip) || YONSUZ.has(tip)) return 0;
  const r = merkezle(tip, 0, cx, cy);
  const u = [[r.y - 1, 2], [o.h - 1 - (r.y + r.h), 0], [r.x - 1, 1], [o.w - 1 - (r.x + r.w), 3]].sort((a, b) => a[0] - b[0])[0];
  return u[0] <= 1 ? u[1] : 0;
}
function sinirla(r) {
  const o = v().oda;
  r.x = Math.max(0, Math.min(o.w - r.w, r.x));
  r.y = Math.max(0, Math.min(o.h - r.h, r.y));
  return r;
}
function yerlesimHesapla(y, cx, cy) {
  const rot = y.rot ?? yonBul(y.tip, cx, cy);
  const r = merkezle(y.tip, rot, cx, cy, y.genislik);
  const o = v().oda;
  const gecerli = cx >= 0 && cy >= 0 && cx < o.w && cy < o.h;
  sinirla(r);
  return Object.assign(r, {rot, gecerli});
}
VS.nesneEkle = (tip, cx, cy, ek = {}) => {
  if (!VS.st.vaka) return null;
  const o = v().oda;
  if (cx == null) { cx = o.w / 2; cy = o.h / 2; }
  const g = yerlesimHesapla(Object.assign({tip}, ek), cx, cy);
  VS.kayitNoktasi();
  if (tip === 'karakter') {
    const dl = VS.olayDili ? VS.olayDili(v()) : 'tr';
    const k = VS.yeniKarakter({x: g.x, y: g.y, ad: VS.td(dl, 'Karakter') + ' ' + (v().karakterler.length + 1), rol: VS.icerikMetni(dl, 'Danışan'), rot: 2});
    v().karakterler.push(k);
    VS.st.sec = {tur: 'k', id: k.id};
    VS.sagSekme && VS.sagSekme('secili');
  } else {
    const temiz = Object.assign({}, ek);
    delete temiz.tip; delete temiz.rot;
    const n = Object.assign({olcek: 1}, temiz, {id: VS.yeniId('n'), tip, x: g.x, y: g.y, rot: g.rot});
    /* Atölyede tanımlanan nesnenin varsayılan etkileşimleri: inceleme metni ve taşınabilirlik */
    const tanim = (v().ozelNesneler || []).find(o => o.id === tip), et = tanim && tanim.etkilesim;
    if (et && et.inceleme && et.inceleme.acik && !n.ipucu) n.ipucu = {acik: true, baslik: et.inceleme.baslik || tanim.ad, aciklama: et.inceleme.aciklama || '', anahtar: et.inceleme.anahtar || tanim.ad, gorsel: null};
    if (et && et.tasinir && n.tasinir === undefined) n.tasinir = true;
    if (tip === 'gorsel' || tip === 'poster') {
      const a = VS.varlik(n.varlik);
      if (a && a.en && a.boy) n.yukseklik = Math.round(Math.min(2.2, (n.genislik || 1) * a.boy / a.en) * 100) / 100;
    }
    v().nesneler.push(n);
    VS.st.sec = {tur: 'n', id: n.id};
  }
  VS.degisti('hepsi');
  return VS.st.sec;
};
VS.yerlestirmeBaslat = (tip, ek = {}) => {
  if (yerles && yerles.tip === tip && yerles.varlik === ek.varlik) { VS.yerlestirmeBitir(); return; }
  yerles = Object.assign({tip}, ek);
  VS.st.arac = 'sec'; aracGoster();
  /* Yatay telefonda katalog planın yanında açık kalır; dikey ekranda plana geçilir */
  if (VS.darSekme && !VS.ekran.kisa()) VS.darSekme('plan');
  VS.yenile(['plan', 'palet']);
};
VS.yerlestirmeBitir = () => { yerles = null; VS.yenile(['plan', 'palet']); };
VS.yerlesen = () => yerles;
VS.paletSurukle = d => { suruklenen = d; };

/* Seçili nesne işlemleri */
VS.secileniDondur = (yon = 1) => {
  const s = VS.st.sec, o = VS.bul(s);
  if (!o) { VS.tost('Önce plandan bir nesne ya da karakter seçiniz.'); return; }
  VS.kayitNoktasi();
  if (s.tur === 'n') {
    const r = dikdortgen(o), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    o.rot = (o.rot + yon + 4) % 4;
    const [fw, fd] = VS.ayak(o);
    const n = sinirla({x: Math.round(cx - fw / 2), y: Math.round(cy - fd / 2), w: fw, h: fd});
    o.x = n.x; o.y = n.y;
  } else o.rot = ((o.rot || 0) + yon + 4) % 4;
  VS.degisti('hepsi');
};
VS.secileniSil = async () => {
  const s = VS.st.sec, o = VS.bul(s);
  if (!o || s.tur === 'b') return;
  if (s.tur === 'k' && ((o.bilgiler || []).length || (o.konular || []).length)) {
    if (!await VS.onay('Karakter silinsin mi?', o.ad + ' ve ona ait konular, gizli bilgiler silinecek. Bu adım Geri al ile geri alınabilir.', 'Sil', 'tehlike')) return;
  }
  VS.kayitNoktasi();
  if (s.tur === 'n') {
    v().nesneler = v().nesneler.filter(n => n !== o);
    for (const k of v().karakterler) for (const b of k.bilgiler) b.ipucu = (b.ipucu || []).filter(i => i !== o.id);
  } else v().karakterler = v().karakterler.filter(k => k !== o);
  VS.st.sec = null;
  VS.degisti('hepsi');
};
VS.secileniCogalt = () => {
  const s = VS.st.sec, o = VS.bul(s);
  if (!o || s.tur === 'b') return;
  VS.kayitNoktasi();
  const c = JSON.parse(JSON.stringify(o));
  c.id = VS.yeniId(s.tur);
  const o2 = v().oda;
  c.x = Math.min(o2.w - 1, o.x + 1); c.y = Math.min(o2.h - 1, o.y + 1);
  if (s.tur === 'n') { v().nesneler.push(c); if (c.ipucu) c.ipucu.baslik = (c.ipucu.baslik || '') + ' (kopya)'; }
  else { c.ad = o.ad + ' (kopya)'; v().karakterler.push(c); }
  VS.st.sec = {tur: s.tur, id: c.id};
  VS.degisti('hepsi');
};
VS.secileniKaydir = (dx, dy) => {
  const s = VS.st.sec, o = VS.bul(s);
  if (!o) return;
  VS.kayitNoktasi();
  const r = s.tur === 'n' ? dikdortgen(o) : {x: o.x, y: o.y, w: 1, h: 1};
  r.x += dx; r.y += dy; sinirla(r);
  o.x = r.x; o.y = r.y;
  VS.degisti('hepsi');
};

/* İsabet testi */
function isabet(fx, fy) {
  const V = v();
  for (let i = V.karakterler.length - 1; i >= 0; i--) {
    const c = V.karakterler[i];
    if (Math.hypot(fx - c.x - 0.5, fy - c.y - 0.5) < 0.55) return {tur: 'k', id: c.id};
  }
  const b = V.baslangic;
  if (Math.hypot(fx - b.x - 0.5, fy - b.y - 0.5) < 0.5) return {tur: 'b'};
  const sira = nesneSirasi(V.nesneler).reverse();
  for (const n of sira) {
    const r = dikdortgen(n);
    if (fx >= r.x && fy >= r.y && fx < r.x + r.w && fy < r.y + r.h) return {tur: 'n', id: n.id};
  }
  return null;
}
function duvarBoya(fx, fy, deger) {
  const o = v().oda, x = Math.floor(fx), y = Math.floor(fy);
  if (x < 0 || y < 0 || x >= o.w || y >= o.h) return false;
  const r = o.duvar[y];
  if (r[x] === deger) return false;
  o.duvar[y] = r.slice(0, x) + deger + r.slice(x + 1);
  return true;
}

/* Duvar kaplaması fırçası: 'oda' değeri hücreye özel kaplamayı kaldırır */
function kaplamaBoya(fx, fy, deger, s) {
  const o = v().oda, x = Math.floor(fx), y = Math.floor(fy);
  if (x < 0 || y < 0 || x >= o.w || y >= o.h || (o.duvar[y] || '')[x] !== '1') return false;
  const k = x + ',' + y, eski = (o.duvarKat || {})[k];
  if (deger === 'oda' ? !eski : eski === deger) return false;
  /* geri alma noktası yalnızca ilk gerçek değişiklikten önce alınır */
  if (s && !s.degisti) { VS.kayitNoktasi(); s.degisti = true; }
  if (deger === 'oda') { delete o.duvarKat[k]; return true; }
  o.duvarKat = o.duvarKat || {};
  o.duvarKat[k] = deger;
  return true;
}
const kaplamaAdi = t => { const a = t === 'oda' ? VS.t('oda kaplaması') : VS.t((VS.KAPLAMA.duvar[t] || {}).ad || ''); return VS.dilEtkin === 'de' ? a : VS.kucukHarf(a); };

/* İşaretçi olayları */
const konum = e => { const r = cv.getBoundingClientRect(); return {px: e.clientX - r.left, py: e.clientY - r.top}; };
cv.addEventListener('pointerdown', e => {
  if (!v()) return;
  cv.focus({preventScroll: true});
  const k = konum(e);
  imlecler.set(e.pointerId, k);
  try { cv.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
  if (imlecler.size === 2) {
    const [a, b] = [...imlecler.values()];
    pinc = {d: Math.hypot(a.px - b.px, a.py - b.py), mx: (a.px + b.px) / 2, my: (a.py + b.py) / 2, s: P.s, ox: P.ox, oy: P.oy};
    if (surukle && surukle.degisti && surukle.tur !== 'pan') VS.degisti('hepsi');
    surukle = null;
    return;
  }
  const f = ekrandan(k.px, k.py);
  fare = f;
  if (e.button === 1 || e.button === 2) { surukle = {tur: 'pan', px: k.px, py: k.py, ox: P.ox, oy: P.oy}; e.preventDefault(); return; }
  if (yerles) {
    const g = yerlesimHesapla(yerles, f.x, f.y);
    if (g.gecerli) {
      const y = yerles;
      if (!e.shiftKey) yerles = null;
      VS.nesneEkle(y.tip, f.x, f.y, y.tip === 'karakter' ? {} : y);
      VS.yenile('palet');
    }
    return;
  }
  if (VS.st.arac === 'duvar' || VS.st.arac === 'sil') {
    VS.kayitNoktasi();
    const deger = VS.st.arac === 'duvar' ? '1' : '0';
    duvarBoya(f.x, f.y, deger);
    surukle = {tur: 'duvar', deger, degisti: true};
    ciz();
    return;
  }
  if (VS.st.arac === 'kaplama') {
    surukle = {tur: 'kaplama', deger: VS.st.kaplama || 'cam', degisti: false};
    kaplamaBoya(f.x, f.y, surukle.deger, surukle);
    ciz();
    return;
  }
  const h = isabet(f.x, f.y);
  if (h) {
    const o = VS.bul(h);
    VS.st.sec = h;
    surukle = {tur: 'tasi', h, dx: f.x - o.x, dy: f.y - o.y, px: k.px, py: k.py, degisti: false};
    VS.yenile(['plan', 'panel']);
    if (VS.sagSekme && VS.st.sag !== 'secili' && h.tur !== 'b') VS.sagSekme('secili');
  } else {
    if (VS.st.sec) { VS.st.sec = null; VS.yenile(['plan', 'panel']); }
    const oneri = VS.sahne ? VS.sahne.isabet(f.x, f.y) : '';
    if (oneri) VS.sahne.sec(oneri);
    surukle = {tur: 'pan', px: k.px, py: k.py, ox: P.ox, oy: P.oy};
  }
});
cv.addEventListener('pointermove', e => {
  if (!v()) return;
  const k = konum(e);
  if (imlecler.has(e.pointerId)) imlecler.set(e.pointerId, k);
  if (pinc && imlecler.size === 2) {
    const [a, b] = [...imlecler.values()];
    const d = Math.hypot(a.px - b.px, a.py - b.py), mx = (a.px + b.px) / 2, my = (a.py + b.py) / 2;
    const ns = Math.max(6, Math.min(140, pinc.s * d / Math.max(1, pinc.d)));
    const c = {x: (pinc.mx - pinc.ox) / pinc.s, y: (pinc.my - pinc.oy) / pinc.s};
    P.s = ns; P.elle = true; P.ox = mx - c.x * ns; P.oy = my - c.y * ns;
    ciz();
    return;
  }
  const f = ekrandan(k.px, k.py);
  fare = f;
  if (!surukle) { if (yerles || VS.st.arac !== 'sec') ciz(); else cv.style.cursor = isabet(f.x, f.y) ? 'grab' : VS.sahne && VS.sahne.isabet(f.x, f.y) ? 'pointer' : 'default'; return; }
  if (surukle.tur === 'pan') { if (Math.hypot(k.px - surukle.px, k.py - surukle.py) > 6) P.elle = true; P.ox = surukle.ox + k.px - surukle.px; P.oy = surukle.oy + k.py - surukle.py; ciz(); return; }
  if (surukle.tur === 'duvar') { if (duvarBoya(f.x, f.y, surukle.deger)) ciz(); else ciz(); return; }
  if (surukle.tur === 'kaplama') { kaplamaBoya(f.x, f.y, surukle.deger, surukle); ciz(); return; }
  if (surukle.tur === 'tasi') {
    if (!surukle.degisti && Math.hypot(k.px - surukle.px, k.py - surukle.py) < 4) return;
    const o = VS.bul(surukle.h);
    if (!o) return;
    const r = surukle.h.tur === 'n' ? dikdortgen(o) : {x: o.x, y: o.y, w: 1, h: 1};
    const nx = Math.round(f.x - surukle.dx - (surukle.h.tur === 'n' ? 0 : 0.0)), ny = Math.round(f.y - surukle.dy);
    const yeni = sinirla({x: surukle.h.tur === 'n' ? nx : Math.floor(f.x), y: surukle.h.tur === 'n' ? ny : Math.floor(f.y), w: r.w, h: r.h});
    if (yeni.x !== o.x || yeni.y !== o.y) {
      if (!surukle.degisti) { VS.kayitNoktasi(); surukle.degisti = true; }
      o.x = yeni.x; o.y = yeni.y;
      cv.style.cursor = 'grabbing';
      ciz();
    }
  }
});
const birak = e => {
  imlecler.delete(e.pointerId);
  if (imlecler.size < 2) pinc = null;
  if (!surukle) return;
  const s = surukle; surukle = null;
  cv.style.cursor = 'default';
  if (s.degisti) VS.degisti('hepsi');
};
cv.addEventListener('pointerup', birak);
cv.addEventListener('pointercancel', birak);
cv.addEventListener('pointerleave', () => { if (!surukle) { fare = null; if (yerles || VS.st.arac !== 'sec') ciz(); } });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => {
  e.preventDefault();
  const k = konum(e);
  if (e.ctrlKey || Math.abs(e.deltaY) >= Math.abs(e.deltaX)) yakinlas(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), k.px, k.py);
  else { P.elle = true; P.ox -= e.deltaX; ciz(); }
}, {passive: false});

/* Kitaplıktan sürükle-bırak */
cv.addEventListener('dragover', e => {
  if (!suruklenen) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  const k = konum(e);
  fare = ekrandan(k.px, k.py);
  yerles = suruklenen;
  ciz();
});
cv.addEventListener('dragleave', () => { if (suruklenen) { yerles = null; ciz(); } });
cv.addEventListener('drop', e => {
  if (!suruklenen) return;
  e.preventDefault();
  const k = konum(e), f = ekrandan(k.px, k.py);
  const d = suruklenen; suruklenen = null; yerles = null;
  VS.nesneEkle(d.tip, f.x, f.y, d.tip === 'karakter' ? {} : d);
  VS.yenile('palet');
});
document.addEventListener('dragend', () => { if (suruklenen) { suruklenen = null; yerles = null; ciz(); } });

/* Araç çubuğu */
function aracGoster() {
  $$('#araclar button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.arac === VS.st.arac)));
}
VS.aracSec = a => { VS.st.arac = a; yerles = null; if (a === 'kaplama') { VS.st.sol = 'nesne'; VS.st.kaplama = VS.st.kaplama || 'cam'; } aracGoster(); ciz(); VS.yenile('palet'); };
$('#araclar').addEventListener('click', e => { const b = e.target.closest('button[data-arac]'); if (b) VS.aracSec(b.dataset.arac); });
$('#b-dondur').onclick = () => VS.secileniDondur(1);
$('#b-sil').onclick = () => VS.secileniSil();
$('#b-kopya').onclick = () => VS.secileniCogalt();
$('#b-yakin').onclick = () => yakinlas(1.25);
$('#b-uzak').onclick = () => yakinlas(0.8);
$('#b-sigdir').onclick = () => VS.planSigdir();

/* Klavye kısayolları */
document.addEventListener('keydown', e => {
  if (VS.st.mod !== 'tasarla' || !$('#modal').hidden) return;
  const t = e.target;
  if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  const mod = e.ctrlKey || e.metaKey, k = e.key;
  if (mod && (k === 'z' || k === 'Z')) { e.preventDefault(); if (e.shiftKey) VS.yinele(); else VS.geriAl(); return; }
  if (mod && (k === 'y' || k === 'Y')) { e.preventDefault(); VS.yinele(); return; }
  if (mod && (k === 'd' || k === 'D')) { e.preventDefault(); VS.secileniCogalt(); return; }
  if (mod) return;
  if (k === 'Escape') { if (yerles) VS.yerlestirmeBitir(); else if (VS.st.sec) { VS.st.sec = null; VS.yenile(['plan', 'panel']); } return; }
  if (k === 'r' || k === 'R') { e.preventDefault(); VS.secileniDondur(e.shiftKey ? -1 : 1); return; }
  if (k === 'Delete' || k === 'Backspace') { if (VS.st.sec) { e.preventDefault(); VS.secileniSil(); } return; }
  if (k === 'v' || k === 'V') return VS.aracSec('sec');
  if (k === 'b' || k === 'B') return VS.aracSec('duvar');
  if (k === 'n' || k === 'N') return VS.aracSec('sil');
  if (k === 'k' || k === 'K') return VS.aracSec('kaplama');
  const ok = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[k];
  if (ok && VS.st.sec) { e.preventDefault(); VS.secileniKaydir(ok[0], ok[1]); }
});
}
