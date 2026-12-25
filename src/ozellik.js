/* ODAK: özellikler panelinin sayfaları. Ayarlar iç içe açılan bölümler yerine tek tek sayfalarda gösterilir: genel bakış, bölüm ve öğe
   (ör. Mehmet Bey, Konular, Ders kaydı). Sayfanın üstünde bulunulan yer yazar; üst sayfaya oradan dönülür. Aynı anda yalnızca bir düzey
   görünür. Arama, bütün ayarları ve olayın metinlerini tarar. Sayfaların içeriğini paneller.js ve diyalogpanel.js hazırlar:
   kök    {k, ad, alt, bas, hizli, bolumler, son, ust: {ad, git}}
   bölüm  {k, ad, grup, ozet, uyari, ic} ya da öğelerden oluşuyorsa {k, ad, grup, ozet, once, ogeler, son, bos}
   öğe    {k, ad, ozet, uyari, ic, baslikYol} */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const t = (m, p) => VS.t(m, p);
const SAG = '<svg class="oz-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const SOL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const yer = {kok: '', b: '', o: ''}, kayma = new Map();
let isaretli = '';
const O = VS.ozellik = {yer, ara: null};
const adres = () => [yer.kok, yer.b, yer.o].join('|');
const kisalt = O.kisalt = (s, n = 64) => { const x = String(s || '').replace(/\s+/g, ' ').trim(); return x.length > n ? x.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : x; };
O.say = (l, ad, n = 3) => { const a = l.map(x => String(ad(x) || '').trim()).filter(Boolean); return a.slice(0, n).join(', ') + (a.length > n ? '…' : ''); };

/* Bir sayfaya götüren satır */
const satir = (x, git, icerik) => `<button type="button" class="oz-satir" data-git="${esc(git)}"><span class="oz-metin"><b${icerik ? ' translate="no"' : ''}>${esc(x.ad || t('Adsız'))}</b>${x.ozet ? `<small translate="no">${esc(kisalt(x.ozet, 110))}</small>` : ''}${x.uyari ? `<small class="oz-uyari" translate="no">${esc(x.uyari)}</small>` : ''}</span>${SAG}</button>`;
O.satir = satir;
const bolumBul = kok => kok.bolumler.find(b => b.k === yer.b) || null;

/* Bulunulan yer satırı: bir üst sayfaya dönüş düğmesi ve üst sayfaların adları. Açık sayfanın adı hemen altında başlık olarak yazar. */
function yol(kok, b, ogeler, i) {
  const l = [];
  if (kok.ust) l.push({ad: kok.ust.ad, git: kok.ust.git});
  if (b) l.push({ad: kok.ad, git: '', icerik: kok.icerik});
  if (ogeler) l.push({ad: b.ad, git: b.k});
  if (!l.length) return '';
  /* Üç üst sayfa dar panele sığmaz; en üstteki sayfaya sekmeden de dönülür */
  if (l.length > 2) l.shift();
  const ust = l[l.length - 1];
  const gec = ogeler && ogeler.length > 1 ? `<span class="oz-gec"><button type="button" data-git="${esc(b.k + '/' + ogeler[(i - 1 + ogeler.length) % ogeler.length].k)}" aria-label="${esc(t('Önceki öğe'))}" title="${esc(t('Önceki öğe'))}">${SOL}</button><i translate="no">${i + 1} / ${ogeler.length}</i><button type="button" data-git="${esc(b.k + '/' + ogeler[(i + 1) % ogeler.length].k)}" aria-label="${esc(t('Sonraki öğe'))}" title="${esc(t('Sonraki öğe'))}">${SAG}</button></span>` : '';
  return `<nav class="oz-yol" aria-label="${esc(t('Bulunduğunuz yer'))}"><button type="button" class="oz-geri" data-git="${esc(ust.git)}" aria-label="${esc(t('Geri dön: {ad}', {ad: ust.icerik ? ust.ad : t(ust.ad)}))}">${SOL}</button><ol>${l.map(x => `<li><button type="button" data-git="${esc(x.git)}"${x.icerik ? ' translate="no"' : ''}>${esc(x.ad)}</button></li>`).join('')}</ol>${gec}</nav>`;
}
const bas = kok => kok.bas || `<h3 class="oz-baslik" tabindex="-1"${kok.icerik ? ' translate="no"' : ''}>${esc(kok.ad)}</h3>${kok.alt ? `<p class="not oz-alt">${esc(kok.alt)}</p>` : ''}`;
function genel(kok) {
  const gr = [];
  for (const b of kok.bolumler) { let g = gr.find(x => x.ad === (b.grup || '')); if (!g) gr.push(g = {ad: b.grup || '', l: []}); g.l.push(b); }
  return yol(kok) + bas(kok) + (kok.hizli || '') + gr.map(g => `<section class="oz-grup">${g.ad ? `<h4>${esc(g.ad)}</h4>` : ''}<div class="oz-liste">${g.l.map(b => b.ham ? b.ham() : satir(b, b.k)).join('')}</div></section>`).join('') + (kok.son || '');
}
function bolumSayfa(kok, b) {
  const l = b.ogeler ? b.ogeler() : null;
  const i = l && yer.o ? l.findIndex(x => x.k === yer.o) : -1;
  if (i >= 0) return yol(kok, b, l, i) + `<h3 class="oz-baslik" tabindex="-1" translate="no"${l[i].baslikYol ? ` data-baslik-yol="${esc(l[i].baslikYol)}"` : ''}>${esc(l[i].ad || t('Adsız'))}</h3>${l[i].ic()}`;
  yer.o = '';
  return yol(kok, b) + `<h3 class="oz-baslik" tabindex="-1">${esc(b.ad)}</h3>`
    + (l ? (b.once ? b.once() : '') + (l.length ? `<div class="oz-liste">${l.map(x => satir(x, b.k + '/' + x.k, true)).join('')}</div>` : b.bos ? `<p class="not">${esc(b.bos)}</p>` : '') + (b.son ? b.son() : '') : b.ic());
}
/* Kökün, bulunulan yere göre sayfası */
O.ciz = kok => {
  if (yer.kok !== kok.k) { yer.kok = kok.k; yer.b = ''; yer.o = ''; }
  const b = yer.b ? bolumBul(kok) : null;
  if (yer.b && !b) { yer.b = ''; yer.o = ''; }
  return b ? bolumSayfa(kok, b) : genel(kok);
};
/* Panel çizildikten sonra: kaydırma konumu ve aramadan gelinen alanın vurgusu */
O.sonra = kap => {
  $('#sag').toggleAttribute('data-derin', !!(yer.b || O.ara !== null));
  if (!isaretli) return;
  const e = kap.querySelector(`[data-yol="${CSS.escape(isaretli)}"]`);
  isaretli = '';
  if (!e) return;
  const d = e.closest('details'); if (d) d.open = true;
  const al = e.closest('.alan, .secim') || e;
  al.scrollIntoView({block: 'center'});
  al.classList.add('oz-isaret'); setTimeout(() => al.classList.remove('oz-isaret'), 2200);
};
const cizdir = () => VS.panelCiz();
function gecis(odak) {
  const s = $('#sag');
  s.scrollTop = kayma.get(adres()) || 0;
  const ic = $('#sag-ic');
  if (!VS.hareketAzalt()) { ic.classList.remove('oz-gel'); void ic.offsetWidth; ic.classList.add('oz-gel'); }
  if (odak !== false) { const h = ic.querySelector('.oz-baslik'); if (h) h.focus({preventScroll: true}); }
}
/* Aynı kökte sayfa değiştirir: '' genel bakış, 'konular' bölüm, 'konular/t1' öğe; '@...' başka köke geçer */
O.git = p => {
  kayma.set(adres(), $('#sag').scrollTop);
  const geri = !p || p[0] === '@' || (yer.o && p === yer.b);
  if (!geri) kayma.delete([yer.kok].concat(p.split('/'), p.includes('/') ? [] : ['']).join('|'));
  O.ara = null;
  if (p === '@oda') { VS.st.sec = null; VS.st.sag = 'secili'; yer.kok = ''; cizdir(); VS.yenile('plan'); gecis(); return; }
  if (p === '@kisiler') { VS.st.sag = 'karakter'; yer.kok = ''; cizdir(); gecis(); return; }
  const [b, o] = p.split('/');
  yer.b = b || ''; yer.o = o || '';
  cizdir(); gecis();
};
/* Panelin dışından bir sayfayı açar: kök 'oda', 'n:<kimlik>', 'k:<kimlik>', 'olay' ya da 'test' */
O.ac = (kok, b = '', o = '', alan = '') => {
  const [tur, id] = kok.split(':');
  if (tur === 'k' || tur === 'n') { VS.st.sec = {tur, id}; VS.st.sag = 'secili'; }
  else if (tur === 'oda') { VS.st.sec = null; VS.st.sag = 'secili'; }
  else VS.st.sag = tur === 'olay' ? 'vaka' : 'test';
  O.ara = null;
  yer.kok = kok; yer.b = b; yer.o = o; isaretli = alan;
  if (VS.darSekme && VS.ekran.tek()) VS.darSekme('ayar');
  cizdir(); VS.yenile('plan');
  if (!alan) gecis(false);
  if (VS.rehber) VS.rehber.kontrol();
};
/* Öğelerden oluşan bölümün tek sayfada, açılır kartlarla gösterimi (Hazırla bölümündeki açık olay görünümü) */
O.duz = (b, acik) => (b.ogeler ? (b.once ? b.once() : '') + (b.ogeler().map(x => { const a = 'oge:' + b.k + ':' + x.k; return `<details class="kart olcek-kart" data-ac="${esc(a)}"${acik.has(a) ? ' open' : ''}><summary><span translate="no">${esc(x.ad || t('Adsız'))}</span>${x.ozet ? ` <small class="gs-ozet" translate="no">${esc(kisalt(x.ozet, 40))}</small>` : ''}</summary>${x.ic()}</details>`; }).join('') || (b.bos ? `<p class="not">${esc(b.bos)}</p>` : '')) + (b.son ? b.son() : '') : b.ic());

/* ---------- Arama ---------- */
const sade = s => VS.kucukHarf(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/\s+/g, ' ').trim();
let dizin = null;
VS.kanca('dizin', () => { dizin = null; });
function dizinKur() {
  const l = [], kap = document.createElement('template');
  const ekle = (kok, b, o, html) => {
    const yolu = [kok.ust ? t(kok.ust.ad) : '', kok.icerik ? kok.ad : t(kok.ad), b ? t(b.ad) : '', o ? o.ad : ''].filter(Boolean);
    const hedef = {kok: kok.k, b: b ? b.k : '', o: o ? o.k : ''};
    l.push(Object.assign({et: yolu[yolu.length - 1], yolu: yolu.slice(0, -1), ara: sade(yolu[yolu.length - 1] + ' ' + ((o || b || {}).ozet || '')), agir: 0}, hedef));
    kap.innerHTML = html;
    for (const e of kap.content.querySelectorAll('[data-yol]')) {
      const al = e.closest('.alan, .secim'), sp = al && (al.matches('.secim') ? al : al.querySelector('span')), sb = sp && sp.querySelector('b');
      const et = t(String(sp ? sp.textContent : '').replace(sb ? sb.textContent : '\u0000', '').replace(/\s+/g, ' ').trim());
      const d = e.tagName === 'SELECT' ? (e.selectedOptions[0] || {}).textContent || '' : e.tagName === 'TEXTAREA' ? e.textContent : e.type === 'checkbox' ? '' : e.getAttribute('value') || '';
      if (et) l.push(Object.assign({et, yolu, deger: kisalt(d, 90), ara: sade(et), icerik: sade(d), alan: e.dataset.yol, agir: 1}, hedef));
    }
  };
  for (const kok of VS.panelKokleri()) {
    ekle(kok, null, null, (kok.bas || '') + (kok.hizli || ''));
    for (const b of kok.bolumler) {
      if (b.ham) continue;
      ekle(kok, b, null, b.ogeler ? (b.once ? b.once() : '') + (b.son ? b.son() : '') : b.ic());
      if (b.ogeler) for (const o of b.ogeler()) ekle(kok, b, o, o.ic());
    }
  }
  return l;
}
function bul(soru) {
  const s = sade(soru).split(' ').filter(Boolean);
  if (!s.length || s.join('').length < 2) return null;
  dizin = dizin || dizinKur();
  const puan = x => (s.every(k => x.ara.includes(k)) ? (x.ara.startsWith(s[0]) ? 3 : 2) + (x.agir ? 0 : 0.5) : s.every(k => (x.ara + ' ' + (x.icerik || '')).includes(k)) ? 1 : 0);
  return dizin.map(x => [puan(x), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 40).map(x => x[1]);
}
const sonucHtml = () => {
  const l = bul(O.ara || '');
  if (!l) return `<p class="not">${esc(t('Bir ayarın adını, bir kişiyi ya da olayda geçen bir sözcüğü yazınız. Örneğin süre, güven, brifing.'))}</p>`;
  if (!l.length) return `<p class="not">${esc(t('Bu sözcükle eşleşen bir ayar ya da metin bulunamadı.'))}</p>`;
  return `<div class="oz-liste">${l.map((x, i) => `<button type="button" class="oz-satir" data-bul="${i}"><span class="oz-metin" translate="no"><b>${esc(x.et)}</b><small>${esc(x.yolu.join(' › '))}</small>${x.deger ? `<small class="oz-deger">${esc(x.deger)}</small>` : ''}</span>${SAG}</button>`).join('')}</div>`;
};
O.araHtml = () => `<div class="oz-ara"><input type="search" id="oz-ara" value="${esc(O.ara)}" placeholder="${esc(t('Ayar, kişi ya da metin arayınız'))}" aria-label="${esc(t('Ayarlarda ara'))}" autocomplete="off"><button type="button" class="d kucuk" data-git="^">${esc(t('Kapat'))}</button></div><div id="oz-sonuc" aria-live="polite">${sonucHtml()}</div>`;
O.araAc = () => { O.ara = ''; cizdir(); $('#sag').scrollTop = 0; const g = $('#oz-ara'); if (g) g.focus(); };

const sag = $('#sag');
sag.addEventListener('click', e => {
  const g = e.target.closest('[data-git]');
  if (g) {
    if (g.dataset.git === '^') { O.ara = null; cizdir(); gecis(false); return; }
    O.git(g.dataset.git); return;
  }
  const r = e.target.closest('[data-bul]');
  if (r) { const x = (bul(O.ara) || [])[Number(r.dataset.bul)]; if (x) O.ac(x.kok, x.b, x.o, x.alan || ''); }
});
sag.addEventListener('input', e => {
  if (e.target.id === 'oz-ara') { O.ara = e.target.value; $('#oz-sonuc').innerHTML = sonucHtml(); return; }
  /* Öğenin adı yazılırken başlık da güncellenir */
  const y = e.target.dataset && e.target.dataset.yol, h = y && sag.querySelector(`[data-baslik-yol="${CSS.escape(y)}"]`);
  if (h) h.textContent = e.target.value || t('Adsız');
});
sag.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (O.ara !== null) { e.stopPropagation(); O.ara = null; cizdir(); gecis(false); }
  else if (yer.b && !e.target.matches('input, textarea, select')) { e.stopPropagation(); O.git(yer.o ? yer.b : ''); }
});
$('#oz-ara-ac').addEventListener('click', e => { e.stopPropagation(); if (O.ara === null) O.araAc(); else { O.ara = null; cizdir(); } });
}
