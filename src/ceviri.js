/* ODAK: arayüz dili ve çeviri katmanı.
   Arayüz dili kullanıcının seçtiği dildir: Türkçe ve İngilizce varsayılan dillerdir, diğer diller ayrı bir sekmeden seçilir.
   Oyun ve rapor ekranları öğrencinin gördüğü biçimiyle olayın dilinde açılır.
   Anahtar, metnin Türkçe hâlidir. Bir dilde çevirisi bulunmayan metin İngilizce, İngilizcesi de yoksa Türkçe gösterilir.
   Kod içinde VS.t ile çevrilmeyen arayüz metinleri sayfaya yazıldıktan sonra çeviri katmanında çevrilir;
   kullanıcının yazdığı içerik (olay metinleri, adlar) translate="no" ile işaretlenen bölümlerde çevrilmez. */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
VS.DILLER = {
  tr: {ad: 'Türkçe', yerel: 'tr-TR', kisa: 'TR', grup: 'ana'},
  en: {ad: 'English', yerel: 'en-GB', kisa: 'EN', grup: 'ana'},
  es: {ad: 'Español', yerel: 'es-ES', kisa: 'ES', grup: 'diger'},
  fr: {ad: 'Français', yerel: 'fr-FR', kisa: 'FR', grup: 'diger'},
  de: {ad: 'Deutsch', yerel: 'de-DE', kisa: 'DE', grup: 'diger'},
  it: {ad: 'Italiano', yerel: 'it-IT', kisa: 'IT', grup: 'diger'},
  zh: {ad: '中文', yerel: 'zh-CN', kisa: 'ZH', grup: 'diger'},
  ja: {ad: '日本語', yerel: 'ja-JP', kisa: 'JA', grup: 'diger'},
  ru: {ad: 'Русский', yerel: 'ru-RU', kisa: 'RU', grup: 'diger'},
  hi: {ad: 'हिन्दी', yerel: 'hi-IN', kisa: 'HI', grup: 'diger'}
};
VS.DIL_SIRA = Object.keys(VS.DILLER);
VS.SOZLUK = VS.SOZLUK || {};
for (const d of VS.DIL_SIRA) if (d !== 'tr' && !VS.SOZLUK[d]) VS.SOZLUK[d] = {};
VS.dilEtkin = 'tr';
VS.dilGecerli = d => (VS.DILLER[d] ? d : 'tr');
const yerle = (m, p) => (p ? String(m).replace(/\{(\w+)\}/g, (x, k) => (p[k] != null ? p[k] : x)) : m);
/* Bir dilde anahtarın karşılığı: önce o dil, sonra İngilizce; ikisi de yoksa null */
const bul = (d, s) => {
  const S = VS.SOZLUK[d];
  if (!S) return null;
  const a = S[s];
  if (a != null) return a;
  /* Satır sonu ve girinti içeren metinler (şablonlardaki çok satırlı yazılar) sadeleştirilerek denenir */
  if (/\s\s|\n|\t/.test(s)) { const b = S[s.replace(/\s+/g, ' ').trim()]; if (b != null) return b; }
  return null;
};
const karsilik = (d, s) => {
  if (d === 'tr') return null;
  const a = bul(d, s);
  if (a != null) return a;
  const e = d !== 'en' ? bul('en', s) : null;
  return e != null ? e : null;
};
VS.karsilik = karsilik;
/* Etkin dilde metin; p yer tutucuları doldurur: VS.t('{n} dakika', {n: 15}) */
VS.t = (s, p) => { const m = karsilik(VS.dilEtkin, s); return yerle(m == null ? s : m, p); };
/* Belirli bir dilde metin (etkin dili değiştirmeden) */
VS.td = (dil, s, p) => { const m = karsilik(dil, s); return yerle(m == null ? s : m, p); };
VS.yerel = () => VS.DILLER[VS.dilEtkin].yerel;
/* Tuvale yazılan metinler için yazı tipi yığını (sayfadaki --yazi ile aynı) */
/* Japonca metinde Japon yazı tipleri Çince yazı tiplerinden önce gelir; aynı kodlu Kanji karakterleri Japonca biçimiyle görünür */
const TUVAL_GENEL = '"Instrument Sans", system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Nirmala UI", "Noto Sans Devanagari", "Mangal", sans-serif';
const TUVAL_JA = '"Instrument Sans", system-ui, -apple-system, "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic UI", "Yu Gothic", "Meiryo", "Noto Sans JP", "Noto Sans CJK JP", "Segoe UI", Roboto, sans-serif';
Object.defineProperty(VS, 'TUVAL_YAZI', {configurable: true, get: () => (VS.dilEtkin === 'ja' ? TUVAL_JA : TUVAL_GENEL)});
VS.kucukHarf = s => String(s || '').toLocaleLowerCase(VS.yerel());
VS.buyukHarf = s => String(s || '').toLocaleUpperCase(VS.yerel());
VS.tarihYaz = (t, saatli = true) => {
  try {
    return new Date(t).toLocaleString(VS.yerel(), saatli ? {day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'} : {day: 'numeric', month: 'long', year: 'numeric'});
  } catch (e) { return String(new Date(t)); }
};
/* Yüzde: Türkçede işaret önde (%40); Fransızca, Almanca, İspanyolca ve Rusçada boşlukla sonda (40 %); diğerlerinde bitişik sonda (40%) */
VS.yuzde = n => {
  const d = VS.dilEtkin;
  return d === 'tr' ? '%' + n : ['es', 'fr', 'de', 'ru'].includes(d) ? n + '\u00a0%' : n + '%';
};
VS.sayiYaz = (n, basamak = 0, enAz = basamak) => {
  try { return Number(n).toLocaleString(VS.yerel(), {maximumFractionDigits: basamak, minimumFractionDigits: enAz}); } catch (e) { return String(n); }
};
/* Ondalık ayırıcı: virgül kullanan diller */
VS.ondalikVirgul = (d = VS.dilEtkin) => ['tr', 'es', 'fr', 'de', 'it', 'ru'].includes(d);

/* ---------- Arayüz dili: kullanıcının seçimi bu tarayıcıda saklanır ---------- */
const ANAHTAR = 'odak-arayuz-dili';
/* Seçim yoksa tarayıcının tercih ettiği diller sırayla denenir; ODAK'ın desteklediği ilk dil seçilir, hiçbiri yoksa İngilizce kullanılır */
const tarayiciTercihi = () => {
  let liste = [];
  try { liste = (navigator.languages && navigator.languages.length ? [...navigator.languages] : [navigator.language]).filter(Boolean); } catch (e) { liste = []; }
  for (const l of liste) { const k = String(l).toLowerCase().split(/[-_]/)[0]; if (VS.DILLER[k]) return k; }
  return 'en';
};
/* Kullanıcının seçtiği dil bu tarayıcıda saklanır ve tarayıcı dilinin önüne geçer */
VS.arayuzDili = () => {
  if (VS._arayuzDili) return VS._arayuzDili;
  let d = null;
  try { d = localStorage.getItem(ANAHTAR); } catch (e) { d = null; }
  if (VS.DILLER[d]) return d;
  return (VS._arayuzDili = typeof document === 'undefined' || typeof navigator === 'undefined' ? 'tr' : tarayiciTercihi());
};
VS.arayuzDiliSec = d => {
  d = VS.dilGecerli(d);
  try { localStorage.setItem(ANAHTAR, d); } catch (e) { /* tarayıcı saklamaya izin vermiyorsa seçim bu oturumda geçerlidir */ }
  VS._arayuzDili = d;
};
/* Adresle dil seçimi (ör. index.html?dil=fr): tanıtım ve paylaşım için */
try {
  const q = new URLSearchParams(location.search).get('dil');
  if (q && VS.DILLER[q]) VS.arayuzDiliSec(q);
} catch (e) { /* adres çözümlenemezse yok sayılır */ }

/* ---------- Sayfadaki sabit metinler: data-t (metin), data-t-ph (yer tutucu), data-t-title, data-t-aria ---------- */
const ozellik = [['tPh', 'placeholder'], ['tTitle', 'title'], ['tAria', 'aria-label']];
VS.cevir = (kok = document) => {
  for (const e of kok.querySelectorAll('[data-t]')) {
    if (!e.dataset.t) e.dataset.t = e.textContent.trim();
    e.textContent = VS.td(bolgeDili(e), e.dataset.t);
  }
  for (const [k, a] of ozellik) {
    const sec = '[data-' + k.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) + ']';
    for (const e of kok.querySelectorAll(sec)) {
      if (!e.dataset[k]) e.dataset[k] = e.getAttribute(a) || '';
      e.setAttribute(a, VS.td(bolgeDili(e), e.dataset[k]));
    }
  }
};

/* ---------- Çeviri katmanı ---------- */
const OZ = ['placeholder', 'title', 'aria-label', 'alt', 'label'];
const ATLA = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT', 'CODE', 'PRE', 'KBD']);
const orijinal = new WeakMap(), yazilan = new WeakMap();
const ozOrijinal = new WeakMap(), ozYazilan = new WeakMap();
const onbellek = new Map();
/* Yer tutuculu anahtarlar ({n}, {ad} ...) düzenli ifadeye çevrilir; aday bulmak için anahtarın sabit sözcükleri dizinlenir */
let kaliplar = null, kalipDizin = null, kalipSayisi = -1;
const kacir = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const sozcukler = s => String(s).toLocaleLowerCase('tr-TR').split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 2);
function kaliplariKur() {
  const K = VS.SOZLUK_ANAHTAR || [];
  if (kaliplar && kalipSayisi === K.length) return;
  kaliplar = []; kalipDizin = new Map(); kalipSayisi = K.length;
  for (const k of K) {
    if (!/\{\w+\}/.test(k)) continue;
    const adlar = [], parca = k.split(/(\{\w+\})/);
    const re = new RegExp('^' + parca.map(p => { const m = /^\{(\w+)\}$/.exec(p); if (m) { adlar.push(m[1]); return '([\\s\\S]+?)'; } return kacir(p); }).join('') + '$');
    const sabit = sozcukler(parca.filter(p => !/^\{\w+\}$/.test(p)).join(' '));
    if (!sabit.length) continue;
    const x = {k, re, adlar};
    kaliplar.push(x);
    const en = sabit.reduce((a, b) => (b.length > a.length ? b : a));
    if (!kalipDizin.has(en)) kalipDizin.set(en, []);
    kalipDizin.get(en).push(x);
  }
}
/* Birleşik metinlerin parçalara ayrılarak çevrilmesi: "Başlık (3)", "Etiket: değer", "Güven 49", "Tür, rol" */
/* Baş harfi büyütülmüş metin: küçük harfli anahtarla denenir, sonuç yeniden büyük harfle başlar */
const ilkBuyuk = (x, d) => (d === 'zh' || d === 'ja' || !x ? x : x.charAt(0).toLocaleUpperCase(VS.DILLER[d] ? VS.DILLER[d].yerel : 'en') + x.slice(1));
function temelCevir(s, d) {
  let c = karsilik(d, s) ?? kalipla(s, d);
  if (c == null && /^\p{Lu}\p{Ll}/u.test(s)) {
    const k = s.charAt(0).toLocaleLowerCase('tr-TR') + s.slice(1), b = karsilik(d, k) ?? kalipla(k, d);
    if (b != null) c = ilkBuyuk(b, d);
  }
  return c;
}
/* Başta ve sonda kalan işaretler (kaynak köşeli ayracı, iki nokta, nokta) ayrılarak çekirdek metin çevrilir */
function ekAyir(s, d) {
  const m = /^([\])\s.,;:·]*)(.*?)([\s\[(:.,;·]*)$/su.exec(s);
  if (!m || (!m[1] && !m[3]) || !/\p{L}/u.test(m[2])) return null;
  const c = temelCevir(m[2], d) ?? (m[3].startsWith('.') ? temelCevir(m[2] + '.', d)?.replace(/[.。।]$/u, '') : null);
  return c == null ? null : m[1] + c + m[3];
}
/* Birden çok cümle: her cümle ayrı çevrilir */
function cumleler(s, d) {
  const p = s.split(/(?<=[.!?…])\s+(?=\S)/u);
  if (p.length < 2) return null;
  const q = p.map(x => temelCevir(x, d) ?? ekAyir(x, d) ?? parcala(x, d));
  return q.some(x => x != null) ? p.map((x, i) => q[i] ?? x).join(d === 'zh' || d === 'ja' ? '' : ' ') : null;
}
const icCevir = (s, d) => { s = s.trim(); return s ? (temelCevir(s, d) ?? ekAyir(s, d)) : null; };
function parcala(s, d) {
  let m = /^(.+?)\s*\(([^()]*)\)$/.exec(s);
  if (m) { const a = icCevir(m[1], d); if (a != null) { const b = icCevir(m[2], d); return a + ' (' + (b ?? m[2]) + ')'; } }
  m = /^([^:]{2,60}):\s+(.+)$/.exec(s);
  if (m) { const a = icCevir(m[1], d); if (a != null) { const b = icCevir(m[2], d); return a + ': ' + (b ?? m[2]); } }
  m = /^(.+?)\s+([-+−]?[\d.,]+\s?%?)$/.exec(s);
  if (m) { const a = icCevir(m[1], d); if (a != null) return a + ' ' + m[2]; }
  if (s.length < 160 && /[,·] /.test(s)) {
    const ayr = s.includes(' · ') ? ' · ' : ', ', p = s.split(ayr), q = p.map(x => icCevir(x, d));
    if (q.some(x => x != null)) return p.map((x, i) => q[i] ?? x).join(ayr);
  }
  return null;
}
function kalipla(s, d) {
  if (!/\p{L}/u.test(s) || s.length >= 600) return null;
  kaliplariKur();
  const aday = new Set();
  for (const w of sozcukler(s)) { const l = kalipDizin.get(w); if (l) l.forEach(x => aday.add(x)); }
  /* Birden çok kalıp eşleşirse sabit metni en uzun olan (en özgül) kalıp seçilir */
  let en = null, enM = null, enUzun = -1;
  for (const x of aday) {
    const m = x.re.exec(s);
    if (!m || karsilik(d, x.k) == null) continue;
    const uzun = x.k.replace(/\{\w+\}/g, '').length;
    if (uzun > enUzun) { en = x; enM = m; enUzun = uzun; }
  }
  if (!en) return null;
  const p = {};
  en.adlar.forEach((a, i) => { const v = enM[i + 1]; const ic = karsilik(d, v.trim()); p[a] = ic != null ? v.replace(v.trim(), ic) : v; });
  return yerle(karsilik(d, en.k), p);
}
/* Olay içeriğine yazılan hazır metinler (varsayılan cümleler, kural tabanlı öneriler) olayın dilinde üretilir.
   Bu metinler arayüz sözlüğünden ayrı tutulur; ekrandaki çeviri katmanı onlara dokunmaz. */
VS.ICERIK = VS.ICERIK || {};
VS.icerikMetni = (dil, s, p) => {
  const I = VS.ICERIK, c = dil && dil !== 'tr' ? ((I[dil] && I[dil][s]) || (I.en && I.en[s])) : null;
  return yerle(c || s, p);
};
/* Uzun süren işlemlerde geçen süre ve gelen yanıt uzunluğu */
VS.ilerlemeYaz = (sn, uz, on = '') => (on ? on + ' ' : '') + (uz
  ? VS.t('Geçen süre: {s} sn. Gelen yanıt: {n} karakter.', {s: sn, n: Number(uz).toLocaleString(VS.yerel())})
  : VS.t('Geçen süre: {s} sn.', {s: sn}));
/* Türkçe metnin etkin dildeki karşılığı; bulunamazsa null */
function metinCevir(s, d) {
  const anahtar = d + '\u0001' + s;
  if (onbellek.has(anahtar)) return onbellek.get(anahtar);
  let c = temelCevir(s, d);
  if (c == null && /\p{L}/u.test(s)) c = ekAyir(s, d) ?? (s.length < 300 ? parcala(s, d) : null) ?? cumleler(s, d);
  if (onbellek.size > 20000) onbellek.clear();
  onbellek.set(anahtar, c);
  return c;
}
VS.metinCevir = (s, d = VS.dilEtkin) => (d === 'tr' ? s : (metinCevir(String(s).trim(), d) ?? s));
const atlanir = el => {
  for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
    if (ATLA.has(e.tagName) || e.isContentEditable) return true;
    if (e.getAttribute('translate') === 'no') return true;
  }
  return false;
};
/* Bir metin düğümünü verilen dile çevirir; katmanın yazdığı metin yerindeyse özgün metinden yeniden çevrilir, d Türkçeyse özgün metin geri gelir */
function dugumIsle(n, d) {
  const v = n.nodeValue;
  let asil;
  if (yazilan.has(n) && yazilan.get(n) === v) asil = orijinal.get(n);
  else { asil = v; orijinal.set(n, v); yazilan.delete(n); }
  if (asil == null) return;
  const s = asil.trim();
  let yeni = asil;
  if (d !== 'tr' && s && /\p{L}/u.test(s)) { const c = metinCevir(s, d); if (c != null && c !== s) yeni = asil.replace(s, () => c); }
  if (yeni === asil) { yazilan.delete(n); if (v !== asil) n.nodeValue = asil; return; }
  yazilan.set(n, yeni);
  if (v !== yeni) n.nodeValue = yeni;
}
function ozIsle(el, a, d) {
  const v = el.getAttribute(a);
  if (v == null) return;
  const y = ozYazilan.get(el) || {}, o = ozOrijinal.get(el) || {};
  let asil;
  if (y[a] != null && y[a] === v) asil = o[a];
  else { asil = v; o[a] = v; ozOrijinal.set(el, o); delete y[a]; }
  if (asil == null) return;
  let yeni = asil;
  if (d !== 'tr' && /\p{L}/u.test(asil)) { const c = metinCevir(asil.trim(), d); if (c != null && c !== asil.trim()) yeni = c; }
  if (yeni === asil) { delete y[a]; ozYazilan.set(el, y); if (v !== asil) el.setAttribute(a, asil); return; }
  y[a] = yeni; ozYazilan.set(el, y);
  if (v !== yeni) el.setAttribute(a, yeni);
}
/* Çerçeve (üst çubuk, menüler) arayüz dilinde, içerik etkin dilde çevrilir. Öğrenci görünümünde ikisi de olayın dilidir. */
let cerceveDil = 'tr';
const cerceveMi = el => !!(el && el.closest && el.closest('[data-cerceve]'));
const bolgeDili = el => (cerceveMi(el) ? cerceveDil : VS.dilEtkin);
/* Bir alt ağaçtaki metinleri ve öznitelikleri verilen dile çevirir; çevrilmeyecek bölümler (translate="no", yazı alanları) atlanır */
function agacIsle(kok, d, cerceveAtla = false) {
  if (!kok) return;
  if (kok.nodeType === 3) { dugumIsle(kok, d); return; }
  if (kok.nodeType !== 1 && kok.nodeType !== 9 && kok.nodeType !== 11) return;
  /* Yazı alanlarının içeriği çevrilmez; yer tutucu, başlık ve erişilebilirlik adları çevrilir */
  const yaziAlani = x => { if (x.tagName === 'TEXTAREA' && x.getAttribute('translate') !== 'no') for (const a of OZ) if (x.hasAttribute(a)) ozIsle(x, a, d); };
  if (kok.nodeType === 1 && (ATLA.has(kok.tagName) || kok.getAttribute('translate') === 'no')) { yaziAlani(kok); return; }
  const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: x => {
      if (x.nodeType === 3) return NodeFilter.FILTER_ACCEPT;
      if (x.tagName === 'TEXTAREA') { yaziAlani(x); return NodeFilter.FILTER_REJECT; }
      if (ATLA.has(x.tagName) || x.getAttribute('translate') === 'no' || x.isContentEditable || (cerceveAtla && x.hasAttribute('data-cerceve'))) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  if (kok.nodeType === 1) for (const a of OZ) if (kok.hasAttribute(a)) ozIsle(kok, a, d);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.nodeType === 3) dugumIsle(n, d);
    else for (const a of OZ) if (n.hasAttribute(a)) ozIsle(n, a, d);
  }
}
let gozcu = null;
function gozle() {
  if (gozcu || typeof MutationObserver === 'undefined') return;
  gozcu = new MutationObserver(l => {
    for (const m of l) {
      const el = m.type === 'characterData' ? m.target.parentElement : m.target;
      if (!el) continue;
      if (m.type === 'attributes' && el.tagName === 'TEXTAREA' ? el.getAttribute('translate') === 'no' || atlanir(el.parentElement) : atlanir(el)) continue;
      const d = bolgeDili(el);
      if (m.type === 'childList') { if (d !== 'tr') m.addedNodes.forEach(x => agacIsle(x, d)); }
      else if (m.type === 'characterData') { if (d !== 'tr' || yazilan.has(m.target)) dugumIsle(m.target, d); }
      else if (m.type === 'attributes' && OZ.includes(m.attributeName) && (d !== 'tr' || ozYazilan.has(m.target))) ozIsle(m.target, m.attributeName, d);
    }
  });
  gozcu.observe(document.documentElement, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: OZ});
}
/* Sayfanın bütününü güncel dillere göre yeniden çevirir */
function sayfaCevir() {
  if (!document.body) return;
  for (const r of document.querySelectorAll('[data-cerceve]')) agacIsle(r, cerceveDil);
  agacIsle(document.body, VS.dilEtkin, true);
}
VS.ceviriKatmani = {agac: kok => agacIsle(kok, bolgeDili(kok.nodeType === 1 ? kok : kok.parentElement)), metin: metinCevir, sayfa: sayfaCevir};
VS.cerceveDili = () => cerceveDil;

VS.dilAyarla = d => {
  d = VS.dilGecerli(d);
  const cd = VS.st && VS.st.ogrenci ? d : VS.arayuzDili();
  const degisti = VS.dilEtkin !== d || cerceveDil !== cd;
  VS.dilEtkin = d; cerceveDil = cd;
  if (typeof document === 'undefined') return degisti;
  VS.cevir();
  if (degisti || d !== 'tr' || cd !== 'tr') { gozle(); sayfaCevir(); }
  document.documentElement.lang = d;
  for (const r of document.querySelectorAll('[data-cerceve]')) r.lang = cd;
  const b = document.getElementById('b-dil-kisa');
  if (b) b.textContent = VS.DILLER[cerceveDil].kisa;
  return degisti;
};
/* Olay dili seçimi: önce arayüzün dili ve İngilizce (arayüz İngilizceyse İngilizce ve Türkçe), ardından diğer diller */
VS.olayDilSirasi = () => {
  const a = VS.arayuzDili ? VS.arayuzDili() : 'tr', ilk = a === 'en' ? ['en', 'tr'] : [a, 'en'];
  return {ilk, diger: VS.DIL_SIRA.filter(d => !ilk.includes(d))};
};
VS.dilSecenekleri = secili => {
  const e = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const {ilk, diger} = VS.olayDilSirasi(), o = d => `<option value="${d}"${d === secili ? ' selected' : ''} lang="${d}" translate="no">${e(VS.DILLER[d].ad)}</option>`;
  return `<optgroup label="${e(VS.t('Arayüz dili ve İngilizce'))}">${ilk.map(o).join('')}</optgroup><optgroup label="${e(VS.t('Diğer diller'))}">${diger.map(o).join('')}</optgroup>`;
};
VS.olayDiliNotu = () => VS.t('ODAK hangi dilde kullanılıyorsa olay varsayılan olarak o dilde eklenir; düzenleme bu dilde ya da İngilizcede sürdürülür. Başka bir dil gerekiyorsa "Diğer diller" grubundan seçebilirsiniz.');
/* Olayın dili: meta.dil yoksa Türkçe */
VS.olayDili = v => VS.dilGecerli(v && v.meta && v.meta.dil);
}
