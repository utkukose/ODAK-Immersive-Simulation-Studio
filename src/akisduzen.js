/* ODAK: etkileşim akışı tasarımı. Tasarla görünümünün ortasında Plan, Akış ve Matris sekmeleri bulunur.
   Akış: etkileşimler tetik türüne göre şeritlerde kart olarak durur; birbirini doğuran etkileşimler çizgiyle bağlanır.
   Matris: hangi nesne hangi karaktere gösterildiğinde ne olacağı tek tabloda tanımlanır. */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc, A = VS.akis;
const v = () => VS.st.vaka;
const D = VS.akisDuzen = {secili: null, filtre: 'hepsi', is: null, mxHepsi: false};
const SERIT = [
  ['zaman', 'Zaman', ['baslangic', 'sure']],
  ['nesne', 'Nesneler ve konum', ['incele', 'al', 'goster', 'kullan', 'yaklas']],
  ['eylem', 'Eylemler', ['eylem', 'nesne_eylem']],
  ['konusma', 'Konuşma ve duygu', ['konus', 'soz', 'davranis', 'bilgi', 'guven', 'gerginlik', 'olcek', 'yardim']],
  ['akis', 'Zincirleme', ['kural']]
];
const ETKI_IKON = {
  soyle: '<path d="M5 6h14v9H9l-4 3z"/>', duygu: '<path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.6 12 20 12 20z"/>',
  esik: '<path d="M4 18h16M7 14l4-4 3 3 5-6"/>', olcek: '<path d="M4 16a8 8 0 0 1 16 0"/><path d="M12 16l4-5"/>', bilgi_ac: '<path d="M8 11V8a4 4 0 0 1 8 0"/><rect x="5" y="11" width="14" height="9" rx="2"/>',
  ver: '<path d="M4 13h4l3 2h5a2 2 0 0 0 0-4h-3"/><path d="M4 18h12l5-5"/>', karakter_gir: '<path d="M10 4h8v16h-8M3 12h10M9 8l4 4-4 4"/>',
  karakter_cik: '<path d="M14 4H6v16h8M11 12h10M17 8l4 4-4 4"/>', karakter_yuru: '<circle cx="13" cy="4.5" r="1.8"/><path d="M9 21l2-6 3 2v4M8 11l3-3 3 2 2 3M11 8l-1 5"/>',
  nesne_goster: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>', nesne_gizle: '<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3 3.6M6.2 7.6A17 17 0 0 0 2 12s3.6 6 10 6a9.6 9.6 0 0 0 4-.8"/>',
  nesne_durum: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>', ipucu: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  ses: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9a4 4 0 0 1 0 6"/>', bildirim: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  degisken: '<path d="M7 4L5 20M15 4l-2 16M4 9h16M3 15h16"/>', puan: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  bekle: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', bitir: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'
};
const ikon = t => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ETKI_IKON[t] || '<circle cx="12" cy="12" r="3"/>'}</svg>`;
const KAYNAK = {ornek: 'Örnek olay', kural: 'Öneri', yz: 'Dil modeli önerisi', kalip: 'Hazır kalıp', yaklasim: 'Pedagojik yaklaşım'};

/* ---------- Orta görünüm seçimi ---------- */
const GORUNUMLER = ['plan', 'akis', 'matris'];
function gorunumSec(g, hareketli = true) {
  const onceki = VS.st.orta || 'plan';
  if (hareketli && onceki !== g && VS.st.mod === 'tasarla' && innerWidth > 900) {
    VS.gecis($('#orta'), 'orta', GORUNUMLER.indexOf(g) > GORUNUMLER.indexOf(onceki) ? 'ileri' : 'geri', () => gorunumSec(g, false));
    return;
  }
  VS.st.orta = g;
  const o = $('#orta');
  o.dataset.gor = g;
  $('#v-tasarla').dataset.orta = g;
  if (onceki !== g) { D.secili = null; cekmeceCiz(); }
  $('#plan-kap').hidden = g !== 'plan';
  $('#akis-kap').hidden = g !== 'akis';
  $('#matris-kap').hidden = g !== 'matris';
  for (const b of document.querySelectorAll('#orta-gor button')) b.setAttribute('aria-selected', String(b.dataset.gor === g));
  if (g === 'akis') { ciz(); ilkOneri(); }
  else if (g === 'matris') matrisCiz();
  else { D.secili = null; cekmeceCiz(); if (VS.planSigdir) requestAnimationFrame(() => VS.yenile('plan')); }
  if (VS.rehber) VS.rehber.kontrol();
}
D.gorunumSec = gorunumSec;
/* Hazırla'da oluşturulan olay önce sahnesiyle açılır; etkileşim önerileri, öğretim elemanı sahneyi düzenleyip Akış sekmesini ilk kez açtığında
   olayı hazırlayan kaynaktan istenir. Öneriler böylece sahnenin son hâline göre kurulur. */
function ilkOneri() {
  const V = v(), k = V && V.meta.akisKaynak;
  if (!k || D.is || VS.kilit.is) return;
  delete V.meta.akisKaynak;
  VS.degisti(['ust'], false);
  if (k === 'kural' || !(VS.hazirla.modelKaynak && VS.hazirla.modelKaynak())) kuralOner(); else yzOner({kaynak: k, yedek: true});
}
document.querySelector('#orta-gor').addEventListener('click', e => { const b = e.target.closest('button[data-gor]'); if (b) gorunumSec(b.dataset.gor); });

/* ---------- Seçenek listeleri ---------- */
const nesneSec = () => v().nesneler.filter(n => !VS.aciklikMi(n.tip)).map(n => [n.id, n.tasinir ? VS.t('{ad} (alınabilir)', {ad: A.nesneAd(n)}) : A.nesneAd(n)]);
const karSec = () => v().karakterler.map(c => [c.id, c.ad]);
const bilgiSec = () => A.bilgiler(v()).map(x => [x.ref, x.c.ad + ': ' + x.b.baslik]);
const eylemSec = () => A.eylemler(v()).map(x => [x.ref, x.c.ad + ': ' + x.e.ad]);
const nesneEylemSec = () => A.nesneEylemleri(v()).map(x => [x.ref, x.ad]);
const kuralSec = id => v().etkilesimler.filter(k => k.id !== id && k.durum !== 'oneri').map(k => [k.id, k.ad || A.tetikCumle(k.tetik, v())]);
const degSec = () => (v().degiskenler || []).map(d => [d.id, d.ad]);
function secim(yol, d, l, bos) {
  return `<select data-k="${esc(yol)}">${bos !== undefined ? `<option value="">${esc(bos)}</option>` : ''}${l.map(([a, b]) => `<option value="${esc(a)}"${String(a) === String(d ?? '') ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
}
function varlikSecim(yol, d, oyuncu) {
  return `<select data-k="${esc(yol)}"><option value="">Seçiniz</option>${oyuncu ? `<option value="oyuncu"${d === 'oyuncu' ? ' selected' : ''}>Öğrenci</option>` : ''}`
    + `<optgroup label="Karakterler">${karSec().map(([a, b]) => `<option value="k:${esc(a)}"${d === 'k:' + a ? ' selected' : ''}>${esc(b)}</option>`).join('')}</optgroup>`
    + `<optgroup label="Nesneler">${nesneSec().map(([a, b]) => `<option value="n:${esc(a)}"${d === 'n:' + a ? ' selected' : ''}>${esc(b)}</option>`).join('')}</optgroup></select>`;
}
function alanHtml(f, o, yol) {
  const d = o[f.a], y = yol + '.' + f.a;
  let g = '';
  switch (f.tur) {
    case 'nesne': g = secim(y, d, nesneSec(), f.bos || 'Nesne seçiniz'); break;
    case 'karakter': g = secim(y, d, karSec(), f.bos || 'Karakter seçiniz'); break;
    case 'bilgi': g = secim(y, d, bilgiSec(), f.bos || 'Gizli bilgi seçiniz'); break;
    case 'eylem': g = secim(y, d, eylemSec(), f.bos || 'Eylem seçiniz'); break;
    case 'nesneEylem': g = secim(y, d, nesneEylemSec(), f.bos || 'Nesne eylemi seçiniz'); break;
    case 'olcum': g = secim(y, d, VS.olcumler(v()).map(o => [o.ref, (o.sahibi ? o.sahibi : VS.t('Olay')) + ': ' + o.ad]), 'Gösterge seçiniz'); break;
    case 'kural': g = secim(y, d, kuralSec(D.secili), 'Etkileşim seçiniz'); break;
    case 'degisken': g = `<div class="ak-yan">${secim(y, d, degSec(), 'Değişken seçiniz')}<button type="button" class="d kucuk" data-ad="degisken-yeni" data-yol="${esc(y)}">Yeni</button></div>`; break;
    case 'varlik': g = varlikSecim(y, d, f.oyuncu); break;
    case 'sayi': g = `<input type="number" data-k="${esc(y)}" data-tip="sayi" value="${esc(d ?? f.vars ?? 0)}" min="${f.en ?? ''}" max="${f.ust ?? ''}" step="${f.adim || 1}">`; break;
    case 'metin': g = `<input type="text" data-k="${esc(y)}" value="${esc(d || '')}">`; break;
    case 'uzun': g = `<textarea data-k="${esc(y)}" rows="2">${esc(d || '')}</textarea>`; break;
    case 'yon': g = secim(y, d || 'ustu', Object.entries(A.YON)); break;
    case 'op': g = secim(y, d || 'en_az', Object.entries(A.OP)); break;
    case 'islem': g = secim(y, d || 'artir', Object.entries(A.ISLEM)); break;
    case 'durum': g = secim(y, d || 'vurgulu', Object.entries(A.DURUM)); break;
    case 'ses': g = `<div class="ak-yan">${secim(y, d || 'bip', Object.entries(A.SES))}<button type="button" class="d kucuk" data-ad="ses-dinle" data-yol="${esc(y)}">Dinle</button></div>`; break;
    case 'kod': g = secim(y, d, (VS.KOD_SIRA || []).map(x => [x, (VS.ETKI[x] || {}).ad || x]), 'Davranış seçiniz'); break;
    case 'degil': return `<label class="secim"><input type="checkbox" data-k="${esc(y)}" data-tip="bool"${d ? ' checked' : ''}> Tersine çevir (koşul sağlanmıyorsa)</label>`;
  }
  return `<label class="alan"><span>${esc(f.ad || '')}</span>${g}</label>`;
}
const turSecim = (yol, d, kat, grupla) => {
  if (!grupla) return `<select data-k="${esc(yol)}" data-tur-sec>${Object.entries(kat).map(([a, x]) => `<option value="${a}"${a === d ? ' selected' : ''}>${esc(x.ad)}</option>`).join('')}</select>`;
  const gr = {};
  for (const [a, x] of Object.entries(kat)) (gr[x.grup] = gr[x.grup] || []).push([a, x]);
  return `<select data-k="${esc(yol)}" data-tur-sec>${Object.entries(gr).map(([g, l]) => `<optgroup label="${esc(g)}">${l.map(([a, x]) => `<option value="${a}"${a === d ? ' selected' : ''}>${esc(x.ad)}</option>`).join('')}</optgroup>`).join('')}</select>`;
};
const varsayilan = (kat, tur) => { const o = {tur}; for (const f of (kat[tur] || {alan: []}).alan) if (f.vars !== undefined) o[f.a] = f.vars; return o; };

/* ---------- Kartlar ---------- */
function kartHtml(k, sorun) {
  const V = v(), oneri = k.durum === 'oneri', kapali = k.acik === false;
  const ks = (k.kosullar || []).map(c => `<li>${esc(A.kosulCumle(c, V))}</li>`).join('');
  const es = (k.etkiler || []).map(e => `<li>${ikon(e.tur)}<span>${esc(A.etkiCumle(e, V))}</span></li>`).join('') || '<li class="bos">Etki eklenmemiştir.</li>';
  const kaynak = KAYNAK[k.kaynak];
  const alt = oneri
    ? `<button type="button" class="d kucuk ana" data-ad="onayla" data-id="${esc(k.id)}">Onayla</button><button type="button" class="d kucuk" data-ad="duzenle" data-id="${esc(k.id)}">Düzenle</button><button type="button" class="d kucuk tehlike" data-ad="cikar" data-id="${esc(k.id)}">Çıkar</button>`
    : `<button type="button" class="d kucuk" data-ad="duzenle" data-id="${esc(k.id)}">Düzenle</button><button type="button" class="d kucuk" data-ad="cogalt" data-id="${esc(k.id)}">Çoğalt</button><label class="secim ak-etkin"><input type="checkbox" data-ad="etkin" data-id="${esc(k.id)}"${kapali ? '' : ' checked'}> Etkin</label>`;
  return `<article class="ak-kart${oneri ? ' oneri' : ''}${kapali ? ' kapali' : ''}${sorun ? ' sorunlu' : ''}${D.secili === k.id ? ' secili' : ''}" data-id="${esc(k.id)}" tabindex="0">
    <header><b>${esc(k.ad || A.tetikCumle(k.tetik, V))}</b>${kaynak ? `<span class="rozet ${oneri ? 'acc' : 'duz'}">${esc(kaynak)}</span>` : ''}${k.tekrar === 'her' ? '<span class="rozet duz">Her seferinde</span>' : ''}${Number(k.sans ?? 100) < 100 ? `<span class="rozet duz">%${Number(k.sans)} olasılık</span>` : ''}</header>
    <div class="ak-bol"><i>Ne zaman</i><p>${esc(A.tetikCumle(k.tetik || {}, V))}</p></div>
    ${ks ? `<div class="ak-bol"><i>Eğer</i><ul>${ks}</ul></div>` : ''}
    <div class="ak-bol"><i>O zaman</i><ol class="ak-etkiler">${es}</ol></div>
    ${k.gerekce ? `<p class="gerekce">${esc(k.gerekce)}</p>` : ''}
    ${sorun ? `<p class="uyari" style="margin:8px 0 0">${sorun.map(esc).join('. ')}.</p>` : ''}
    <footer>${alt}</footer></article>`;
}
/* Olayda hiç etkileşim yoksa akış görünümü boş açılmaz: olayın karakterlerinden, nesnelerinden ve göstergelerinden çıkan öneriler bir kez
   kendiliğinden hazırlanır. Öneriler onaylanana kadar öğrencinin oturumunda çalışmaz; tümü silinirse yeniden eklenmez. */
function kendiligindenOner(V) {
  if (D.is || VS.kilit.is || (V.etkilesimler || []).length || V.meta.akisOnerildi || !(V.karakterler || []).length) return;
  if (VS.misafir && VS.misafir()) return;
  V.meta.akisOnerildi = true;
  const l = A.oner(V);
  if (!l.length) return;
  V.etkilesimler = l;
  VS.degisti(['ust'], false);
}
function ciz() {
  const kap = $('#akis-kap');
  if (!kap || VS.st.orta !== 'akis') return;
  kendiligindenOner(v());
  const V = v(), l = V.etkilesimler || [];
  const sorunlar = {};
  for (const s of A.denetle(V)) (sorunlar[s.k] = sorunlar[s.k] || []).push(s.metin);
  const oneriSay = l.filter(k => k.durum === 'oneri').length, sorunSay = Object.keys(sorunlar).length;
  const gorunur = l.filter(k => D.filtre === 'oneri' ? k.durum === 'oneri' : D.filtre === 'sorun' ? sorunlar[k.id] : true);
  const modelVar = !!(VS.hazirla && VS.hazirla.modelVar());
  const seritler = SERIT.map(([id, ad, turler]) => {
    const kartlar = gorunur.filter(k => turler.includes((k.tetik || {}).tur)).map(k => kartHtml(k, sorunlar[k.id])).join('');
    return `<section class="ak-serit" data-s="${id}"><h3>${esc(ad)}</h3>${kartlar || '<p class="not ak-bos-serit">Bu şeritte etkileşim yoktur.</p>'}</section>`;
  }).join('');
  const bos = !l.length ? `<div class="ak-bos"><h3>Ortamı canlandırınız</h3><p>Etkileşimler; nesneleri, karakterleri ve zamanı birbirine bağlar. Öğrenci bir kanıtı yanlış kişiye gösterdiğinde, tehlikeli bir makineye yaklaştığında ya da görüşmenin ortasında telefon çaldığında ne olacağını burada tanımlarsınız. Etkileşimleri dil modeli çalıştırmaz; bütün etkileşimler sizin onayınızla çalışır.</p>
    <div class="dugme-sira" style="justify-content:flex-start"><button type="button" class="d ana" data-ad="oner">Olaya göre öneri al</button>${modelVar ? `<button type="button" class="d" data-ad="yz-oner">Dil modeliyle öner</button>` : ''}<button type="button" class="d" data-ad="yeni">Boş etkileşim ekle</button></div></div>` : '';
  const tan = A.tanimli(V);
  const tanimli = tan.length ? `<details class="ak-tanimli"${D.tanimliKapali ? '' : ' open'}><summary>${esc(VS.t('Olayın tanımından gelen davranışlar'))} (${tan.length})</summary><p class="not">${esc(VS.t('Bu davranışlar karakterlerin ve nesnelerin tanımından gelir; ayrıca etkileşim eklenmesi gerekmez.'))}</p>
      <ul>${tan.map(x => `<li><span>${esc(x.metin)}</span>${x.kid ? `<button type="button" class="d kucuk" data-ad="tanim-ac" data-k="${esc(x.kid)}" data-b="${esc(x.bolum)}">Düzenle</button>` : ''}</li>`).join('')}</ul></details>` : '';
  const kendi = oneriSay && l.every(k => k.durum === 'oneri' && k.kaynak === 'kural') ? `<p class="ak-kendi" role="status">${esc(VS.t('Bu olayda etkileşim tanımlanmamıştı. Olayın karakterlerinden ve nesnelerinden {n} öneri hazırlandı; onayladıklarınız öğrencinin oturumunda çalışır.', {n: oneriSay}))}</p>` : '';
  kap.innerHTML = `<div class="ak-ust">
      <div><h2>Etkileşim akışı</h2><p class="not">Kartlar tetik türüne göre şeritlere ayrılır. Bir etkileşimin sonucu başka bir etkileşimi başlatıyorsa aralarında çizgi görünür.</p></div>
      <div class="ak-arac" role="toolbar" aria-label="Akış araçları">
        <button type="button" class="d ana kucuk" data-ad="yeni">Yeni etkileşim</button>
        <div class="ak-menu"><button type="button" class="d kucuk" data-ad="kalip-ac" aria-expanded="false" aria-haspopup="true">Hazır kalıplar</button><div class="ak-menu-ic" hidden>${A.KALIPLAR.map((x, i) => `<button type="button" data-ad="kalip" data-i="${i}"><b>${esc(x.ad)}</b><span>${esc(x.aciklama)}</span></button>`).join('')}</div></div>
        <button type="button" class="d kucuk" data-ad="oner">Öneri al</button>
        <button type="button" class="d kucuk" data-ad="yz-oner"${modelVar ? '' : ' disabled title="Dil modeli bulunamadı"'}>Dil modeliyle öner</button>
        <button type="button" class="d kucuk" data-ad="degiskenler">Değişkenler (${(V.degiskenler || []).length})</button>
      </div>
    </div>
    ${l.length ? `<div class="ak-filtre" role="radiogroup" aria-label="Süzgeç">
      ${[['hepsi', 'Tümü (' + l.length + ')'], ['oneri', 'Onay bekleyen (' + oneriSay + ')'], ['sorun', 'Sorunlu (' + sorunSay + ')']].map(([a, b]) => `<button type="button" role="radio" aria-checked="${D.filtre === a}" data-ad="filtre" data-f="${a}">${b}</button>`).join('')}
      ${oneriSay ? `<span style="flex:1"></span><button type="button" class="d kucuk ana" data-ad="tum-onay">Önerilerin tümünü onayla</button><button type="button" class="d kucuk" data-ad="tum-cikar">Önerileri temizle</button>` : ''}
    </div>` : ''}
    ${kendi}
    ${bos || `<div class="ak-pano"><svg class="ak-bag" aria-hidden="true"></svg>${seritler}</div>`}
    ${tanimli}`;
  const td = kap.querySelector('.ak-tanimli');
  if (td) td.addEventListener('toggle', () => { D.tanimliKapali = !td.open; });
  cekmeceCiz();
  requestAnimationFrame(baglantiCiz);
}
D.ciz = ciz;
/* Bağlantı çizgileri: kartların sağ kenarından bağlı kartın sol kenarına eğri */
function baglantiCiz() {
  const pano = document.querySelector('#akis-kap .ak-pano'), svg = pano && pano.querySelector('.ak-bag');
  if (!svg) return;
  const pr = pano.getBoundingClientRect();
  svg.setAttribute('width', pano.scrollWidth); svg.setAttribute('height', pano.scrollHeight);
  const kart = id => pano.querySelector(`.ak-kart[data-id="${CSS.escape(id)}"]`);
  let h = '';
  for (const b of A.baglantilar(v())) {
    const ka = kart(b.a), kb = kart(b.b);
    if (!ka || !kb) continue;
    const ra = ka.getBoundingClientRect(), rb = kb.getBoundingClientRect();
    const x1 = ra.right - pr.left + pano.scrollLeft, y1 = ra.top - pr.top + Math.min(ra.height / 2, 46) + pano.scrollTop;
    const x2 = rb.left - pr.left + pano.scrollLeft, y2 = rb.top - pr.top + Math.min(rb.height / 2, 46) + pano.scrollTop;
    const dx = Math.max(40, Math.abs(x2 - x1) / 2);
    const vurgu = D.secili && (D.secili === b.a || D.secili === b.b);
    const d = x2 > x1 + 10 ? `M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}` : `M${x1} ${y1} C${x1 + 70} ${y1} ${x2 - 70} ${y2} ${x2} ${y2}`;
    h += `<path d="${d}" class="${vurgu ? 'vurgu' : ''}"><title>${esc(b.neden)}</title></path><circle cx="${x2}" cy="${y2}" r="3.5" class="${vurgu ? 'vurgu' : ''}"/>`;
  }
  svg.innerHTML = h;
}
window.addEventListener('resize', () => { if (VS.st.orta === 'akis') requestAnimationFrame(baglantiCiz); });

/* ---------- Düzenleme çekmecesi ---------- */
const secili = () => (v().etkilesimler || []).find(k => k.id === D.secili);
function cekmeceCiz() {
  const kap = $('#ak-cekmece');
  if (!kap) return;
  const k = secili();
  if (!k || VS.st.orta === 'plan') { kap.hidden = true; kap.innerHTML = ''; return; }
  const V = v();
  const kos = (k.kosullar || []).map((c, i) => `<div class="ak-satir"><div class="ak-satir-ust">${turSecim('kosullar.' + i + '.tur', c.tur, A.KOSUL)}<button type="button" class="d ikon kucuk" data-ad="kosul-sil" data-i="${i}" aria-label="Koşulu sil" title="Koşulu sil">×</button></div>${(A.KOSUL[c.tur] || {alan: []}).alan.map(f => alanHtml(f, c, 'kosullar.' + i)).join('')}</div>`).join('');
  const etk = (k.etkiler || []).map((e, i) => `<div class="ak-satir"><div class="ak-satir-ust"><span class="ak-sira">${i + 1}</span>${turSecim('etkiler.' + i + '.tur', e.tur, A.ETKI, true)}
      <button type="button" class="d ikon kucuk" data-ad="etki-yukari" data-i="${i}" aria-label="Yukarı taşı" title="Yukarı taşı"${i ? '' : ' disabled'}>↑</button><button type="button" class="d ikon kucuk" data-ad="etki-asagi" data-i="${i}" aria-label="Aşağı taşı" title="Aşağı taşı"${i < k.etkiler.length - 1 ? '' : ' disabled'}>↓</button><button type="button" class="d ikon kucuk" data-ad="etki-sil" data-i="${i}" aria-label="Etkiyi sil" title="Etkiyi sil">×</button></div>
      ${(A.ETKI[e.tur] || {alan: []}).alan.map(f => alanHtml(f, e, 'etkiler.' + i)).join('')}</div>`).join('');
  kap.innerHTML = `<header><b>Etkileşimi düzenle</b><button type="button" class="d ikon" data-ad="kapat" aria-label="Kapat">×</button></header>
    <div class="ak-cek-ic">
      <p class="ak-onizle" id="ak-onizle">${esc(A.ozet(k, V))}</p>
      ${k.durum === 'oneri' ? `<div class="uyari" style="margin:0 0 12px">Bu etkileşim bir öneridir; onaylanana kadar öğrencinin oturumunda çalışmaz.<div class="dugme-sira" style="justify-content:flex-start;margin:8px 0 0"><button type="button" class="d kucuk ana" data-ad="onayla" data-id="${esc(k.id)}">Onayla</button></div></div>` : ''}
      <label class="alan"><span>Ad</span><input type="text" data-k="ad" value="${esc(k.ad || '')}" placeholder="Kanıt gösterme"></label>
      <div class="iki"><label class="alan"><span>Tekrar</span>${secim('tekrar', k.tekrar || 'bir', [['bir', 'Bir kez çalışır'], ['her', 'Her seferinde çalışır']])}</label>
        <label class="alan"><span>Olasılık (%)</span><input type="number" data-k="sans" data-tip="sayi" min="1" max="100" value="${esc(k.sans ?? 100)}"></label></div>
      <h4>Ne zaman</h4>
      <div class="ak-satir">${turSecim('tetik.tur', (k.tetik || {}).tur, A.TETIK, true)}${(A.TETIK[(k.tetik || {}).tur] || {alan: []}).alan.map(f => alanHtml(f, k.tetik, 'tetik')).join('')}</div>
      <h4>Eğer <small>isteğe bağlı</small></h4>
      ${kos || '<p class="not">Koşul yoksa etkileşim tetik gerçekleştiğinde çalışır.</p>'}
      <div class="ak-ekle"><select data-ad="kosul-ekle"><option value="">Koşul ekle</option>${Object.entries(A.KOSUL).map(([a, x]) => `<option value="${a}">${esc(x.ad)}</option>`).join('')}</select></div>
      <h4>O zaman</h4>
      ${etk || '<p class="not">En az bir etki ekleyiniz. Etkiler yukarıdan aşağıya sırayla uygulanır; araya bekleme koyabilirsiniz.</p>'}
      <div class="ak-ekle"><select data-ad="etki-ekle"><option value="">Etki ekle</option>${(() => { const gr = {}; for (const [a, x] of Object.entries(A.ETKI)) (gr[x.grup] = gr[x.grup] || []).push([a, x]); return Object.entries(gr).map(([g, l]) => `<optgroup label="${esc(g)}">${l.map(([a, x]) => `<option value="${a}">${esc(x.ad)}</option>`).join('')}</optgroup>`).join(''); })()}</select></div>
    </div>
    <footer><button type="button" class="d kucuk" data-ad="cogalt" data-id="${esc(k.id)}">Çoğalt</button><button type="button" class="d kucuk tehlike" data-ad="sil" data-id="${esc(k.id)}">Sil</button><span style="flex:1"></span><button type="button" class="d kucuk ana" data-ad="kapat">Tamam</button></footer>`;
  kap.hidden = false;
}
function yolYaz(k, yol, deger) {
  const p = yol.split('.');
  let o = k;
  while (p.length > 1) { const a = p.shift(); if (o[a] == null) o[a] = /^\d+$/.test(p[0]) ? [] : {}; o = o[a]; }
  o[p[0]] = deger;
}
function yolOku(k, yol) { return yol.split('.').reduce((o, a) => o == null ? undefined : o[a], k); }
function kartYenile() {
  const k = secili();
  if (!k) return;
  const o = $('#ak-onizle'); if (o) o.textContent = A.ozet(k, v());
  if (VS.st.orta === 'akis') {
    const el = document.querySelector(`#akis-kap .ak-kart[data-id="${CSS.escape(k.id)}"]`);
    if (el) { const t = document.createElement('div'); t.innerHTML = kartHtml(k, null); el.replaceWith(t.firstElementChild); requestAnimationFrame(baglantiCiz); }
  }
}
let kayitAlindi = false;
const cek = document.querySelector('#ak-cekmece');
cek.addEventListener('focusin', () => { kayitAlindi = false; });
cek.addEventListener('input', e => {
  const el = e.target, k = secili();
  if (!k || !el.dataset.k || el.tagName === 'SELECT' || el.type === 'checkbox') return;
  if (!kayitAlindi) { VS.kayitNoktasi(); kayitAlindi = true; }
  let d = el.value;
  if (el.dataset.tip === 'sayi') { d = parseFloat(String(d).replace(',', '.')); if (!isFinite(d)) return; }
  yolYaz(k, el.dataset.k, d);
  VS.degisti(['ust'], true);
  kartYenile();
});
cek.addEventListener('change', e => {
  const el = e.target, k = secili();
  if (!k) return;
  if (el.dataset.ad === 'kosul-ekle' || el.dataset.ad === 'etki-ekle') {
    if (!el.value) return;
    VS.kayitNoktasi();
    if (el.dataset.ad === 'kosul-ekle') (k.kosullar = k.kosullar || []).push(varsayilan(A.KOSUL, el.value));
    else (k.etkiler = k.etkiler || []).push(varsayilan(A.ETKI, el.value));
    VS.degisti(['ust']); cekmeceCiz(); kartYenile();
    return;
  }
  if (!el.dataset.k) return;
  VS.kayitNoktasi();
  if (el.hasAttribute('data-tur-sec')) {
    const yol = el.dataset.k.replace(/\.tur$/, '');
    const kat = yol === 'tetik' ? A.TETIK : yol.startsWith('kosullar') ? A.KOSUL : A.ETKI;
    yolYaz(k, yol, varsayilan(kat, el.value));
    VS.degisti(['ust']); cekmeceCiz(); kartYenile();
    return;
  }
  let d = el.type === 'checkbox' ? el.checked : el.value;
  if (el.dataset.tip === 'sayi') { d = parseFloat(String(d).replace(',', '.')); if (!isFinite(d)) return; }
  yolYaz(k, el.dataset.k, d);
  /* Gösterilen ya da kullanılan nesne alınabilir olmalıdır */
  if (/^tetik\.nesne$/.test(el.dataset.k) && ['goster', 'al', 'kullan'].includes(k.tetik.tur)) { const n = v().nesneler.find(x => x.id === d); if (n && !n.tasinir) { n.tasinir = true; VS.tost(A.nesneAd(n) + ' alınabilir nesne olarak işaretlendi.', 2600); } }
  if (/^etkiler\.\d+\.nesne$/.test(el.dataset.k) && yolOku(k, el.dataset.k.replace(/nesne$/, 'tur')) === 'ver') { const n = v().nesneler.find(x => x.id === d); if (n) n.tasinir = true; }
  if (/^etkiler\.\d+\.karakter$/.test(el.dataset.k) && yolOku(k, el.dataset.k.replace(/karakter$/, 'tur')) === 'karakter_gir') { const c = v().karakterler.find(x => x.id === d); if (c && !c.disarida) { c.disarida = true; VS.tost(c.ad + ' başlangıçta ortamda olmayacak şekilde ayarlandı.', 2800); } }
  VS.degisti(['ust', 'plan']);
  kartYenile();
});
cek.addEventListener('click', e => {
  const b = e.target.closest('[data-ad]');
  if (!b || b.tagName === 'SELECT') return;
  const k = secili(), i = Number(b.dataset.i);
  if (b.dataset.ad === 'kapat') { D.secili = null; cekmeceCiz(); if (VS.st.orta === 'akis') ciz(); else matrisCiz(); return; }
  if (b.dataset.ad === 'ses-dinle') { const s = yolOku(k, b.dataset.yol); if (VS.oyun && VS.oyun.sesCal) VS.oyun.sesCal(s || 'bip'); return; }
  if (b.dataset.ad === 'degisken-yeni') { degiskenEkle(ad => { if (ad && k) { yolYaz(k, b.dataset.yol, ad); VS.degisti(['ust']); cekmeceCiz(); kartYenile(); } }); return; }
  if (!k) return;
  if (['kosul-sil', 'etki-sil', 'etki-yukari', 'etki-asagi'].includes(b.dataset.ad)) {
    VS.kayitNoktasi();
    if (b.dataset.ad === 'kosul-sil') k.kosullar.splice(i, 1);
    else if (b.dataset.ad === 'etki-sil') k.etkiler.splice(i, 1);
    else { const j = b.dataset.ad === 'etki-yukari' ? i - 1 : i + 1; if (j >= 0 && j < k.etkiler.length) [k.etkiler[i], k.etkiler[j]] = [k.etkiler[j], k.etkiler[i]]; }
    VS.degisti(['ust']); cekmeceCiz(); kartYenile();
    return;
  }
  ortakEylem(b);
});

/* ---------- Ortak eylemler (pano, matris ve çekmece) ---------- */
function ekle(k, ac = true) {
  VS.kayitNoktasi();
  (v().etkilesimler = v().etkilesimler || []).push(k);
  if (k.ayar && k.durum !== 'oneri') A.ayarUygula(v(), k);
  if (ac) D.secili = k.id;
  VS.degisti(['ust', 'plan']);
  if (VS.st.orta === 'matris') matrisCiz(); else ciz();
}
function onayla(k) { delete k.durum; A.ayarUygula(v(), k); }
const ayni = (a, b) => JSON.stringify([a.tetik, (a.etkiler || [])[0]]) === JSON.stringify([b.tetik, (b.etkiler || [])[0]]);
function ortakEylem(b) {
  const V = v(), id = b.dataset.id, k = (V.etkilesimler || []).find(x => x.id === id);
  switch (b.dataset.ad) {
    case 'yeni': ekle(A.bos(V, 'incele')); break;
    /* Tanımdan gelen davranış, karakterin özelliklerindeki ilgili bölümde düzenlenir */
    case 'tanim-ac': {
      VS.panelArac.acikBolum.add(b.dataset.b); VS.st.sec = {tur: 'k', id: b.dataset.k}; VS.sagSekme('secili');
      if (VS.darSekme && matchMedia('(max-width: 900px)').matches) VS.darSekme('ayar');
      const e = document.querySelector(`#sag-ic details[data-ac="${CSS.escape(b.dataset.b)}"]`);
      if (e) e.scrollIntoView({block: 'start'});
      break;
    }
    case 'duzenle': D.secili = id; if (VS.st.orta === 'akis') ciz(); else cekmeceCiz(); break;
    case 'onayla': if (k) { VS.kayitNoktasi(); onayla(k); VS.degisti(['ust', 'plan']); ciz(); if (VS.st.orta === 'matris') matrisCiz(); } break;
    case 'cikar': case 'sil': if (k) { VS.kayitNoktasi(); V.etkilesimler.splice(V.etkilesimler.indexOf(k), 1); if (D.secili === id) D.secili = null; VS.degisti(['ust']); if (VS.st.orta === 'matris') matrisCiz(); else ciz(); } break;
    case 'cogalt': if (k) { const c = JSON.parse(JSON.stringify(k)); c.id = A.yeniId(V); { const dl = VS.olayDili ? VS.olayDili(V) : 'tr'; c.ad = VS.td(dl, '{ad} (kopya)', {ad: k.ad || VS.td(dl, 'Etkileşim')}); } delete c.durum; ekle(c); } break;
    case 'tum-onay': VS.kayitNoktasi(); V.etkilesimler.filter(x => x.durum === 'oneri').forEach(onayla); VS.degisti(['ust', 'plan']); ciz(); VS.tost('Öneriler onaylandı.'); break;
    case 'tum-cikar': VS.kayitNoktasi(); V.etkilesimler = V.etkilesimler.filter(x => x.durum !== 'oneri'); VS.degisti(['ust']); ciz(); break;
    case 'filtre': D.filtre = b.dataset.f; ciz(); break;
    case 'kalip-ac': { const m = b.parentElement.querySelector('.ak-menu-ic'); m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden)); if (!m.hidden) menuYerlestir(b, m); break; }
    case 'kalip': { const x = A.kaliptan(V, Number(b.dataset.i)); if (x) ekle(x); break; }
    case 'oner': kuralOner(true, 'hepsi'); break;
    case 'yz-oner': yzOner(); break;
    case 'degiskenler': degiskenler(); break;
    case 'etkin': break;
  }
}
/* Açılır menü düğmenin altında, kaydırma alanına sığdığı yöne doğru açılır; alanın altına taşacaksa kendi içinde kayar */
function menuYerlestir(b, m) {
  const kap = b.closest('#akis-kap, #matris-kap') || document.body, alan = kap.getBoundingClientRect(), d = b.getBoundingClientRect();
  m.style.left = m.style.right = '';
  const gen = Math.min(340, alan.width - 16);
  m.style.width = gen + 'px';
  /* Düğmenin sağ kenarından sola doğru yer yoksa menü düğmenin sol kenarından sağa açılır */
  if (d.right - alan.left < gen + 8) { m.style.left = Math.max(alan.left + 8 - d.left, 0) + 'px'; m.style.right = 'auto'; }
  else { m.style.right = '0'; m.style.left = 'auto'; }
  const ust = d.bottom + 6, alt = Math.min(window.innerHeight, alan.bottom) - 12;
  m.style.maxHeight = Math.max(220, alt - ust) + 'px';
}
/* o.kaynak: öneriyi isteyecek dil modeli; o.yedek: yanıt alınamazsa kural tabanlı önerilere geçilir */
async function yzOner(o = {}) {
  if (D.is || !VS.hazirla) return;
  /* Yerel modelden yalnızca karakterlerin sözleri istenir; etkileşimler bu içerikten kurulur (akis.js, yuvalı istem) */
  const V = v(), yerel = VS.hazirla.kaynagi(o.kaynak) !== 'claude';
  if (yerel && !A.yuvaVar(V)) { VS.tost('Olaydaki nesneler, göstergeler ve gizli bilgiler için etkileşim bulunmaktadır. Yeni öneri almadan önce onay bekleyen önerileri inceleyiniz.', 5600); return; }
  const ic = new AbortController(), t0 = Date.now();
  D.is = {ic, metin: 'İstek gönderilmektedir.'};
  /* Öneriler gelene kadar tasarım ekranının tamamı pasiftir (plan, katalog, özellikler, akış ve üst araçlar) */
  VS.kilit.ac({ad: 'Dil modeli etkileşim önerileri hazırlamaktadır', durdur: () => ic.abort()});
  VS.kilit.yaz(VS.t(D.is.metin));
  ciz();
  const guncel = (n, sira) => { if (!D.is) return; D.is.metin = VS.ilerlemeYaz(Math.round((Date.now() - t0) / 1000), n, sira ? VS.t('Sıranız: {n}.', {n: sira}) : ''); VS.kilit.yaz(D.is.metin); };
  const saat = setInterval(() => guncel(D.is && D.is.n, D.is && D.is.sira), 1000);
  try {
    const j = await VS.hazirla.sor(yerel ? A.yuvaIstem(V) : A.istem(V), {tier: 'default', enCok: yerel ? 1600 : 2200, sema: yerel ? A.yuvaSema(V) : null, dil: VS.olayDili(V), ic, kaynak: o.kaynak, ilerleme: n => { D.is.n = n; guncel(n); }, sira: s => { D.is.sira = s; guncel(0, s); }});
    /* Onay bekleyen kural tabanlı önerinin yerine modelin önerisi geçer; yalnızca onaylanmış ya da modelden gelmiş aynı etkileşim yinelenmez */
    const yeniMi = x => !V.etkilesimler.some(y => !(y.durum === 'oneri' && y.kaynak === 'kural') && ayni(x, y)), l = (yerel ? A.yuvaAl(j, V) : A.yanitAl(j, V)).filter(yeniMi);
    /* Modelin yanıtından çok az öneri çıkarsa kalanı kural tabanlı önerilerle tamamlanır */
    const ek = l.length && l.length < 3 ? A.oner(V).filter(x => !V.etkilesimler.some(y => ayni(x, y)) && !l.some(y => JSON.stringify(y.tetik) === JSON.stringify(x.tetik))).slice(0, 4 - l.length) : [];
    l.push(...ek);
    if (!l.length) { if (o.yedek) yedekOner(); else VS.tost('Dil modelinin yanıtında kullanılabilir bir etkileşim bulunamadı. Yeniden deneyebilir ya da kural tabanlı öneri alabilirsiniz.', 5200); }
    else {
      VS.kayitNoktasi();
      const eski = A.yerineGecen(V, l);
      if (eski.size) V.etkilesimler = V.etkilesimler.filter(k => !eski.has(k.id));
      V.etkilesimler.push(...l); D.filtre = 'oneri'; VS.degisti(['ust']); VS.tost(VS.t('{n} etkileşim önerildi. Önerileri inceleyip onaylayınız.', {n: l.length}) + (ek.length ? ' ' + VS.t('Bunların {n} tanesi kural tabanlıdır.', {n: ek.length}) : ''), 4600); }
  } catch (e) {
    if (e && e.name === 'AbortError') VS.tost('İşlem durduruldu.');
    else if (o.yedek) yedekOner();
    else if (VS.hataGoster) VS.hataGoster(e);
    else VS.tost('Öneri alınamadı.');
  } finally { clearInterval(saat); D.is = null; VS.kilit.kapat(); ciz(); }
}
/* Kural tabanlı öneriler; eklenen öneri sayısını döndürür */
function kuralOner(bildir = true, filtre = 'oneri') {
  const V = v(), yeni = A.oner(V).filter(x => !(V.etkilesimler || []).some(y => ayni(x, y)));
  if (!yeni.length) { if (bildir) VS.tost('Olayda önerilecek yeni bir etkileşim bulunamadı.'); return 0; }
  VS.kayitNoktasi(); (V.etkilesimler = V.etkilesimler || []).push(...yeni); D.filtre = filtre; VS.degisti(['ust']); ciz();
  if (bildir) VS.tost(yeni.length + ' etkileşim önerildi. Onaylamadığınız öneriler öğrencinin oturumunda çalışmaz.', 4200);
  return yeni.length;
}
function yedekOner() {
  const n = kuralOner(false);
  VS.tost(n ? 'Dil modelinden öneri alınamadı; ' + n + ' kural tabanlı etkileşim önerildi. Önerileri inceleyip onaylayınız.' : 'Dil modelinden öneri alınamadı.', 5200);
}
D.yzOner = o => yzOner(o);
D.kuralOner = () => kuralOner();
function degiskenEkle(cb) {
  VS.modal({baslik: 'Yeni değişken', govde: '<label class="alan"><span>Değişkenin adı</span><input type="text" id="dg-ad" placeholder="Uyarı sayısı"></label><label class="alan"><span>Başlangıç değeri</span><input type="number" id="dg-deger" value="0"></label>',
    dugmeler: [{ad: 'Vazgeç'}, {ad: 'Ekle', tur: 'ana'}]}).then(t => {
    if (t !== 1) return cb && cb(null);
    const ad = ($('#dg-ad') || {}).value || '';
    if (!ad.trim()) return cb && cb(null);
    VS.kayitNoktasi();
    const d = {id: A.yeniDegiskenId(v()), ad: ad.trim(), deger: Number(($('#dg-deger') || {}).value) || 0};
    (v().degiskenler = v().degiskenler || []).push(d);
    VS.degisti(['ust']);
    if (cb) cb(d.id);
  });
  setTimeout(() => { const e = $('#dg-ad'); if (e) e.focus(); }, 60);
}
function degiskenler() {
  const l = v().degiskenler || [];
  const govde = document.createElement('div');
  govde.innerHTML = `<p class="not">Değişkenler sayaç ya da bayrak gibi çalışır: Bir etkileşim değeri artırır, başka bir etkileşim koşul olarak okur. Örneğin öğrencinin tehlikeli bölgeye kaç kez yaklaştığı sayılabilir.</p>
    ${l.length ? `<table class="tablo"><thead><tr><th>Ad</th><th>Başlangıç</th><th></th></tr></thead><tbody>${l.map((d, i) => `<tr><td>${esc(d.ad)}</td><td>${esc(d.deger)}</td><td><button type="button" class="d kucuk tehlike" data-dg-sil="${i}">Sil</button></td></tr>`).join('')}</tbody></table>` : '<p class="not">Henüz değişken yok.</p>'}`;
  govde.addEventListener('click', e => { const b = e.target.closest('[data-dg-sil]'); if (!b) return; VS.kayitNoktasi(); l.splice(Number(b.dataset.dgSil), 1); VS.degisti(['ust']); b.closest('tr').remove(); });
  VS.modal({baslik: 'Değişkenler', govde, dugmeler: [{ad: 'Kapat'}, {ad: 'Yeni değişken', tur: 'ana'}]}).then(t => { if (t === 1) degiskenEkle(() => { ciz(); }); else ciz(); });
}
const akisKap = document.querySelector('#akis-kap');
akisKap.addEventListener('click', e => {
  const b = e.target.closest('[data-ad]');
  if (b && b.dataset.ad !== 'etkin') { ortakEylem(b); return; }
  const kart = e.target.closest('.ak-kart');
  if (kart && !e.target.closest('button, input, label')) { D.secili = kart.dataset.id; ciz(); }
});
akisKap.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.ad !== 'etkin') return;
  const k = (v().etkilesimler || []).find(x => x.id === el.dataset.id);
  if (!k) return;
  VS.kayitNoktasi(); k.acik = el.checked; VS.degisti(['ust']); ciz();
});
akisKap.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ak-kart')) { e.preventDefault(); D.secili = e.target.dataset.id; ciz(); } });
const menuKapat = () => { for (const m of document.querySelectorAll('.ak-menu-ic')) { m.hidden = true; const d = m.parentElement.querySelector('[aria-expanded]'); if (d) d.setAttribute('aria-expanded', 'false'); } };
document.addEventListener('click', e => { if (!e.target.closest('.ak-menu')) menuKapat(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') menuKapat(); });

/* ---------- Gösterme matrisi ---------- */
function matrisCiz() {
  const kap = $('#matris-kap');
  if (!kap || VS.st.orta !== 'matris') return;
  const V = v(), kar = V.karakterler;
  const ns = V.nesneler.filter(n => !VS.aciklikMi(n.tip) && (D.mxHepsi || n.tasinir || (n.ipucu && n.ipucu.acik) || (VS.tur(n.tip) || {}).kucuk));
  const kural = (nid, kid) => (V.etkilesimler || []).find(k => k.tetik && k.tetik.tur === 'goster' && k.tetik.nesne === nid && k.tetik.karakter === kid);
  const ozet = k => {
    const s = (k.etkiler || []).find(e => e.tur === 'soyle'), d = (k.etkiler || []).find(e => e.tur === 'duygu'), b = (k.etkiler || []).find(e => e.tur === 'esik' || e.tur === 'bilgi_ac');
    return `<span class="mx-soz">${esc(s ? String(s.metin || '').split('\n')[0] || 'Söz yazılmamış' : A.etkiCumle((k.etkiler || [])[0] || {}, V))}</span>`
      + (d ? `<small>${esc(VS.t('Güven {g}, gerginlik {r}', {g: (Number(d.guven) > 0 ? '+' : '') + (Number(d.guven) || 0), r: (Number(d.gerginlik) > 0 ? '+' : '') + (Number(d.gerginlik) || 0)}))}</small>` : '')
      + (b ? `<small>${b.tur === 'bilgi_ac' ? 'Bilgiyi açar' : 'Bilgiyi kolaylaştırır'}</small>` : '');
  };
  const satir = ns.map(n => `<tr><th scope="row"><span class="mx-nesne">${VS.ikonHtml ? VS.ikonHtml(n.tip, 30) : ''}<span>${esc(A.nesneAd(n))}${n.tasinir ? '' : '<small>Alınamaz</small>'}</span></span></th>${kar.map(c => {
    const k = kural(n.id, c.id);
    return `<td>${k ? `<button type="button" class="mx-hucre dolu${k.durum === 'oneri' ? ' oneri' : ''}${D.secili === k.id ? ' secili' : ''}" data-ad="duzenle" data-id="${esc(k.id)}">${ozet(k)}</button>` : `<button type="button" class="mx-hucre" data-mx="${esc(n.id)}" data-k="${esc(c.id)}" aria-label="${esc(VS.t('{n} ve {k} için tepki ekle', {n: A.nesneAd(n), k: c.ad}))}"><span>Tepki ekle</span></button>`}</td>`;
  }).join('')}</tr>`).join('');
  const kullan = (V.etkilesimler || []).filter(k => k.tetik && k.tetik.tur === 'kullan');
  kap.innerHTML = `<div class="ak-ust"><div><h2>Gösterme matrisi</h2><p class="not">Satırdaki nesne sütundaki karaktere gösterildiğinde ne olacağını tanımlayınız. Boş hücrelerde karakter, nesnenin ipucu sözcükleriyle sorulmuş gibi yanıt verir. Bir hücreye tepki eklendiğinde nesne alınabilir olarak işaretlenir.</p></div>
      <div class="ak-arac"><label class="secim"><input type="checkbox" data-mx-hepsi${D.mxHepsi ? ' checked' : ''}> Bütün nesneleri göster</label></div></div>
    ${kar.length && ns.length ? `<div class="mx-kap"><table class="mx-tablo"><thead><tr><th scope="col">Nesne</th>${kar.map(c => `<th scope="col">${esc(c.ad)}</th>`).join('')}</tr></thead><tbody>${satir}</tbody></table></div>` : '<p class="not">Matris için en az bir karakter ve bir nesne gerekir.</p>'}
    <h3 class="mx-alt">Nesne üzerinde kullanma</h3>
    <p class="not">Öğrenci çantasındaki bir nesneyi elinde tutarken başka bir nesneyle etkileşime girdiğinde çalışır (anahtarla dolabı açmak, numuneyi cihaza koymak gibi).</p>
    <div class="mx-kullan">${kullan.map(k => `<button type="button" class="mx-hucre dolu" data-ad="duzenle" data-id="${esc(k.id)}"><span class="mx-soz">${esc(A.tetikCumle(k.tetik, V))}</span><small>${esc((k.etkiler || []).map(e => A.etkiCumle(e, V)).join('; ') || 'Etki yok')}</small></button>`).join('')}
      <button type="button" class="d kucuk" data-ad="kullan-yeni">Kullanım ekle</button></div>`;
  cekmeceCiz();
}
D.matrisCiz = matrisCiz;
const mxKap = document.querySelector('#matris-kap');
mxKap.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.mx) {
    const V = v(), c = V.karakterler.find(x => x.id === b.dataset.k), n = V.nesneler.find(x => x.id === b.dataset.mx);
    const bil = A.bilgiler(V).find(x => x.kid === c.id && (x.b.ipucu || []).includes(n.id));
    const k = Object.assign(A.bos(V, 'goster'), {ad: VS.td(VS.olayDili ? VS.olayDili(V) : 'tr', '{n} gösterilir: {k}', {n: A.nesneAd(n), k: c.ad}), tetik: {tur: 'goster', nesne: n.id, karakter: c.id},
      etkiler: [{tur: 'soyle', karakter: c.id, metin: ''}, {tur: 'duygu', karakter: c.id, guven: 0, gerginlik: bil ? 5 : 0}].concat(bil ? [{tur: 'esik', bilgi: bil.ref, fark: -15}] : []), ayar: {nesne: {[n.id]: {tasinir: true}}}});
    ekle(k);
    setTimeout(() => { const t = document.querySelector('#ak-cekmece textarea'); if (t) t.focus(); }, 60);
    return;
  }
  if (b.dataset.ad === 'kullan-yeni') {
    const V = v(), kucuk = V.nesneler.find(x => x.tasinir) || V.nesneler.find(x => (VS.tur(x.tip) || {}).kucuk);
    ekle(Object.assign(A.bos(V, 'kullan'), {ad: 'Nesne kullanma', tetik: {tur: 'kullan', nesne: kucuk && kucuk.id}, etkiler: [{tur: 'bildirim', metin: ''}]}));
    return;
  }
  if (b.dataset.ad) ortakEylem(b);
});
mxKap.addEventListener('change', e => { if (e.target.hasAttribute('data-mx-hepsi')) { D.mxHepsi = e.target.checked; matrisCiz(); } });

/* Geri alma ve olay değişince yeniden çizim */
VS.kanca('akis', () => { if (D.secili && !secili()) D.secili = null; if (VS.st.orta === 'akis') ciz(); else if (VS.st.orta === 'matris') matrisCiz(); });
/* Seçili nesne ya da karakterin etkileşimleri (özellik panelinden) */
D.ilgili = ref => (v().etkilesimler || []).filter(k => A.varliklar(k).includes(ref));
D.ac = id => { gorunumSec('akis'); D.secili = id; ciz(); const el = document.querySelector(`#akis-kap .ak-kart[data-id="${CSS.escape(id)}"]`); if (el) el.scrollIntoView({block: 'nearest', behavior: 'smooth'}); };
}
