/* ODAK: Hazırla bölümünün "Açık olay" görünümü. Olaya tanımlanmış bütün ayrıntılar (olay bilgileri, karakterler, göstergeler, konular, gizli
   bilgiler, tepkiler, hazır cümleler, nesneler, etkileşimler) tek sayfada görünür ve yerinde düzenlenir. Düzenleyiciler Tasarla bölümündeki
   özellikler paneliyle aynıdır; değişiklik iki bölümde birden geçerli olur. */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const t = (m, p) => VS.t(m, p);
const v = () => VS.st.vaka;
const acik = new Set();        /* düzenlenmekte olan bölümler: "olay", "k:<kimlik>:<bölüm>", "n:<kimlik>", "e:<kimlik>" */
let olayKimlik = null;

const satirL = x => String(Array.isArray(x) ? x.join('\n') : x || '').split('\n').map(y => y.trim()).filter(Boolean);
const alan = (etiket, x) => (String(x ?? '').trim() ? `<div class="oge-alan"><span>${esc(t(etiket))}</span><p>${esc(x)}</p></div>` : '');
const liste = (etiket, x, bicim) => { const l = satirL(x); return l.length ? `<div class="oge-alan"><span>${esc(t(etiket))}${l.length > 1 ? `<small>${esc(t('{n} söyleyiş', {n: l.length}))}</small>` : ''}</span>${l.map(y => `<p class="var">${bicim ? bicim(y) : esc(y)}</p>`).join('')}</div>` : ''; };
const oge = (baslik, alt, govde) => `<article class="oge" data-durum="onay"><header><h3>${esc(baslik)}${alt ? `<small>${esc(alt)}</small>` : ''}</h3></header>${govde ? `<div class="oge-govde">${govde}</div>` : ''}</article>`;
const bos = m => `<p class="not" style="margin:0">${esc(t(m))}</p>`;
const dugme = (hz, ad, ek = '', tur = '') => `<button type="button" class="d kucuk ${tur}" data-ay="${hz}" ${ek}>${esc(t(ad))}</button>`;
/* Bölüm: okunabilir içerik ya da düzenleyici */
function blok(anahtar, baslik, oku, duzenle, ek = '') {
  const a = acik.has(anahtar);
  return `<section class="ay-blok${a ? ' duzen' : ''}" data-blok="${esc(anahtar)}"><header><h3>${esc(baslik)}</h3><div class="dugme-sira">${a ? '' : ek}${duzenle ? dugme(a ? 'bitir' : 'duzenle', a ? 'Bitir' : 'Düzenle', `data-b="${esc(anahtar)}" aria-expanded="${a}"`, a ? 'ana' : '') : ''}</div></header>
    <div class="ay-govde">${a ? `<div class="ay-form">${duzenle()}</div>` : oku()}</div></section>`;
}

/* ---------- Olay bilgileri ---------- */
function olayBolumu(V) {
  const m = V.meta, OT = VS.OLAY_TURU[m.tur] || {}, alt = (OT.alt || []).find(x => x[0] === m.altTur);
  const oku = () => {
    const cz = m.cozum;
    return `<dl class="ay-liste">${[['Alan', m.alan], ['Öğrencinin rolü', m.konum === 'kendisi' ? t('Kendisi olarak katılır.') : m.ogrenciRolu], ['Süre', t('{n} dakika', {n: m.sureDk})], ['Olay türü', t(OT.ad || '') + (alt ? ', ' + t(alt[1]) : '')],
      ['Değerlendirme', t(VS.DEGERLENDIRME[m.degerlendirme] || '')], ['Olayın dili', (VS.DILLER[VS.olayDili(V)] || {}).ad || VS.olayDili(V)], ['Öğrenme-öğretme yaklaşımı', m.yaklasim ? t(m.yaklasim.ad) : [...new Set((m.olcekler || []).map(o => o.cerceve).filter(Boolean))].join(', ') || t('Seçilmedi')], ['Değerlendirme ölçütleri', (m.olcutler || []).map(x => t(VS.OLCUT[x])).join(', ')], ['Kaçınılması gereken teknik terimler', m.jargon]]
      .filter(([, d]) => String(d || '').trim()).map(([a, d]) => `<div><dt>${esc(t(a))}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>
      ${alan('Brifing', m.brifing)}
      ${cz && (cz.odaklar || []).length ? `<div class="oge-alan"><span>${esc(t('Çözüm odakları'))}</span>${cz.ozet ? `<p>${esc(cz.ozet)}</p>` : ''}<ul class="ay-ul">${cz.odaklar.map(o => `<li><b>${esc(o.ad)}</b>${o.yol ? '<br>' + esc(o.yol) : ''}</li>`).join('')}</ul></div>` : ''}
      ${(m.olcekler || []).length ? `<div class="oge-alan"><span>${esc(t('Olaya özgü ölçekler'))}</span><ul class="ay-ul">${m.olcekler.map(o => `<li><b>${esc(o.ad)}</b> <small>${esc(t('başlangıç {n}', {n: o.bas ?? 50}))}</small>${o.aciklama ? '<br>' + esc(o.aciklama) : ''}</li>`).join('')}</ul></div>` : ''}
      ${(m.gorevler || []).length ? `<div class="oge-alan"><span>${esc(t('Görevler'))}</span><ul class="ay-ul">${m.gorevler.map(g => `<li>${esc(g.ad)}</li>`).join('')}</ul></div>` : ''}`;
  };
  const cozumForm = () => {
    const cz = m.cozum, A = VS.panelArac.A;
    if (!cz || !(cz.odaklar || []).length) return '';
    return `<div class="baslik">Çözüm odakları</div>${A.uzun('Özet', 'meta.cozum.ozet', cz.ozet || '', 2)}${cz.odaklar.map((o, i) => `<div class="kart">${A.metin((i + 1) + '. odak', `meta.cozum.odaklar.${i}.ad`, o.ad)}${A.uzun('Ulaşılamadığında gösterilecek yol', `meta.cozum.odaklar.${i}.yol`, o.yol || '', 2)}</div>`).join('')}${A.uzun('İyi bir çözümün tarifi', 'meta.cozum.iyi', cz.iyi || '', 2)}`;
  };
  return blok('olay', t('Olay bilgileri ve değerlendirme'), oku, () => cozumForm() + VS.paneller.olay());
}

/* ---------- Karakterler ---------- */
const BOLUM_AD = {kimlik: 'Kimlik ve açılış sözü', kisilik: 'Kişilik ve başlangıç durumu', gostergeler: 'Karakter göstergeleri', konular: 'Konular', bilgiler: 'Gizli bilgiler', tepkiler: 'Tepkiler', cumleler: 'Hazır cümleler', araya: 'Araya girme',
  etkilenme: 'Etkilenme bağları', eylemler: 'Eylemler', rehberlik: 'Rehberlik'};
const BOLUMLER = {muhatap: ['kimlik', 'kisilik', 'gostergeler', 'bilgiler', 'konular', 'tepkiler', 'cumleler', 'araya'], tanik: ['kimlik', 'kisilik', 'gostergeler', 'etkilenme'], edilgen: ['kimlik', 'eylemler', 'gostergeler'], rehber: ['kimlik', 'rehberlik']};
function karakterOku(V, c, b) {
  const kars = V.karakterler, bilgiAdi = id => { for (const k of kars) { const x = (k.bilgiler || []).find(y => y.id === id); if (x) return x.baslik; } return id; };
  const kosul = y => {
    const m = /^\[([^\]]*)\]\s*(.*)$/.exec(y);
    if (!m) return esc(y);
    const l = m[1].split(/[,\s]+/).filter(Boolean).map(k => k[0] === '-' ? t('"{b}" anlatılmadan önce', {b: bilgiAdi(k.slice(1))}) : t('"{b}" anlatıldıktan sonra', {b: bilgiAdi(k)}));
    return esc(m[2]) + ` <small class="hz-kosul">${esc(l.join(', '))}</small>`;
  };
  const ks = c.kisilik || {}, PE = VS.panelEk;
  switch (b) {
    case 'kimlik': return `<dl class="ay-liste">${[['Rolü', c.rol], ['Yaş', c.yas], ['Etmen türü', t(VS.ETMEN[VS.etmenTuru(c)].uzun)], ['Ortamda', t(c.disarida ? 'Başlangıçta ortamda değil, bir etkileşimle içeri girer' : 'Başlangıçta ortamda')]].map(([a, d]) => `<div><dt>${esc(t(a))}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>${VS.etmenTuru(c) === 'muhatap' ? liste('Açılış cümlesi', c.acilis) : ''}`;
    case 'kisilik': return `<div class="gs-cipler"><span class="gs-cip">${esc(t('Güven'))} <b>${ks.guven}</b></span><span class="gs-cip">${esc(t('Gerginlik'))} <b>${ks.gerginlik}</b></span>${VS.etmenTuru(c) === 'muhatap' ? `<span class="gs-cip">${esc(t('Yargıya duyarlılık'))} <b>×${esc(VS.sayiYaz(ks.hassasiyet ?? 1, 1, 1))}</b></span><span class="gs-cip">${esc(t('Savunmacılık'))} <b>×${esc(VS.sayiYaz(ks.savunma ?? 1, 1, 1))}</b></span>` : ''}</div>`;
    case 'gostergeler': return (c.gostergeler || []).length ? `<div class="ay-gosterge">${c.gostergeler.map(g => `<div><div class="gs-cipler"><span class="gs-cip"><span translate="no">${esc(g.ad)}</span> <b>${g.bas}</b>${PE.hedefYaz(g) ? `<i>${esc(PE.hedefYaz(g))}</i>` : ''}</span></div><p>${esc(g.aciklama || '')}</p></div>`).join('')}</div>`
      : bos('Bu karakterde yalnızca güven ve gerginlik izlenir. Kitaplıktan olayın yaklaşımına ve değerlendirme ölçütlerine uygun göstergeler ekleyebilirsiniz.');
    case 'konular': return (c.konular || []).map(k => oge(k.ad, '', alan('Anahtar sözcükler', k.anahtar) + liste('Örnek sorular', k.ornek) + liste('Güven düşükken', k.temkinli) + liste('Güven yeterliyken', k.acik) + liste('Yalnızca tanımada kullanılan cümleler', k.tanima))).join('') || bos('Konu tanımlanmamış.');
    case 'bilgiler': return (c.bilgiler || []).map(x => {
      const ip = (x.ipucu || []).map(id => (V.nesneler || []).find(n => n.id === id)).filter(Boolean).map(n => (n.ipucu && n.ipucu.baslik) || VS.akis.nesneAd(n));
      return oge(x.baslik, t('Açılma eşiği {e}', {e: x.esik}), alan('Anahtar sözcükler', x.anahtar) + alan('İpucu nesnesi', ip.join(', ')) + liste('Bilgiyi açtığı cümle', x.acilis) + liste('Güven yetersizken kaçamak yanıtı', x.kacamak) + liste('İma', x.ima) + liste('Yeniden sorulunca eklediği', x.devam) + liste('Örnek sorular', x.ornek) + liste('Yalnızca tanımada kullanılan cümleler', x.tanima));
    }).join('') || bos(V.meta.konum === 'kendisi' ? 'Öğrenilecek bilgi tanımlanmamış.' : 'Gizli bilgi tanımlanmamış.');
    case 'tepkiler': { const kt = c.tepkiler || {}, gr = PE.tepkiSira(kt).filter(([, g]) => g.length);
      return gr.map(([ad, g]) => oge(t(ad), '', g.map(a => liste(PE.tepkiEtiket(a), kt[a], kosul)).join(''))).join('') || bos('Bu karaktere özgü iletişim tepkisi yazılmamış; karakter genel yanıtları kullanır. Dil modeliyle zenginleştirerek ekleyebilirsiniz.'); }
    case 'cumleler': { const l = c.cumleler || []; if (!l.length) return bos('Yazılmış hazır cümle yok; öneriler konulardan ve gizli bilgilerden kendiliğinden üretilir.');
      const gr = {}; for (const s of l) (gr[s.olumsuz ? 'kacin' : PE.cumleTur(s)] = gr[s.olumsuz ? 'kacin' : PE.cumleTur(s)] || []).push(s);
      return `<div class="oge-govde" style="padding:0">${PE.CUMLE_TUR.concat([['kacin', 'Kaçınılması gereken cümleler']]).filter(([k]) => gr[k]).map(([k, ad]) => `<div class="oge-alan"><span>${esc(t(ad))}</span>${gr[k].map(s => `<p class="var">${esc(s.metin)}${s.yanit ? `<small class="ay-yanit">${esc(satirL(s.yanit)[0] || '')}</small>` : ''}</p>`).join('')}</div>`).join('')}</div>`; }
    case 'araya': return (c.araya || []).map(a => oge(t('Tetikleyen sözcükler: {a}', {a: a.anahtar}), '', liste('Araya girerken söylediği', a.soz))).join('') || bos('Araya girme kuralı tanımlanmamış.');
    case 'etkilenme': return (c.etkilenme || []).length ? `<ul class="ay-ul">${c.etkilenme.map(e => { const k = kars.find(x => x.id === e.kaynak); return `<li>${esc((k ? k.ad : e.kaynak) + ' (' + VS.yuzde(e.oran) + (e.yon === 'ters' ? ', ' + t('ters yönde') : '') + ')')}</li>`; }).join('')}</ul>` : bos('Etkilenme bağı tanımlanmamış.');
    case 'eylemler': { const l = c.eylemler || []; return ['beklenen', 'serbest', 'kacinilmali'].map(k => { const y = l.filter(e => e.tur === k); return y.length ? `<div class="oge-alan"><span>${esc(t(VS.EYLEM_TUR.find ? (VS.EYLEM_TUR.find(x => x[0] === k) || [k, k])[1] : VS.EYLEM_TUR[k]))}</span>${y.map(e => `<p class="var">${e.sira ? e.sira + '. ' : ''}${esc(e.ad)}</p>`).join('')}</div>` : ''; }).join('') || bos('Eylem tanımlanmamış.'); }
    case 'rehberlik': return alan('Yönerge', (c.rehber || {}).yonerge) + liste('İpuçları', (c.rehber || {}).ipuclari) || bos('Yönerge yazılmamış.');
    default: return '';
  }
}
function karakterBolumu(V, c, model) {
  const tur = VS.etmenTuru(c), say = {gostergeler: (c.gostergeler || []).length, konular: (c.konular || []).length, bilgiler: (c.bilgiler || []).length, cumleler: (c.cumleler || []).length, araya: (c.araya || []).length, eylemler: (c.eylemler || []).length, etkilenme: (c.etkilenme || []).length,
    tepkiler: VS.panelEk.tepkiSira(c.tepkiler || {}).reduce((a, [, g]) => a + g.length, 0)};
  const ek = {gostergeler: `<button type="button" class="d kucuk" data-islem="gs-kitaplik" data-k="${esc(c.id)}">${esc(t('Kitaplıktan seç'))}</button>`,
    tepkiler: model && tur === 'muhatap' ? `<button type="button" class="d kucuk" data-hz="acik-zengin" data-k="${esc(c.id)}">${esc(t('Dil modeliyle zenginleştir'))}</button>` : ''};
  return `<section class="hz-bolum ay-kisi" id="ay-k-${esc(c.id)}"><header><h2 translate="no">${esc(c.ad)}<small>${esc(c.rol || '')} <span class="rozet duz">${esc(t(VS.ETMEN[tur].uzun))}</span></small></h2><div class="dugme-sira"><button type="button" class="d kucuk" data-hz="acik-tasarla" data-k="${esc(c.id)}">${esc(t('Tasarla\'da aç'))}</button></div></header>
    ${BOLUMLER[tur].map(b => blok(`k:${c.id}:${b}`, t(b === 'bilgiler' && V.meta.konum === 'kendisi' ? 'Öğrenilecek bilgiler' : BOLUM_AD[b]) + (say[b] !== undefined ? ` (${say[b]})` : ''), () => karakterOku(V, c, b), () => VS.paneller.karakterBolum(c, b), ek[b] || '')).join('')}</section>`;
}

/* ---------- Sahne ve nesneler ---------- */
function sahneBolumu(V) {
  const l = (V.nesneler || []).filter(n => !VS.aciklikMi(n.tip) && n.tip !== 'baslangic'), onemli = n => (n.ipucu && n.ipucu.acik) || n.tasinir || n.sahip || (VS.akisDuzen ? VS.akisDuzen.ilgili('n:' + n.id).length : 0) || acik.has('n:' + n.id);
  const a = l.filter(onemli), b = l.filter(n => !onemli(n));
  const oku = n => {
    const bag = V.karakterler.flatMap(c => (c.bilgiler || []).filter(x => (x.ipucu || []).includes(n.id)).map(x => c.ad + ': ' + x.baslik)), et = VS.akisDuzen ? VS.akisDuzen.ilgili('n:' + n.id) : [], sahip = V.karakterler.find(c => c.id === n.sahip), fark = VS.akis.farkEden(V, n.id);
    return `<div class="gs-cipler">${[n.ipucu && n.ipucu.acik && 'İpucu', n.tasinir && 'Alınabilir', n.gizli && 'Başlangıçta gizli'].filter(Boolean).map(x => `<span class="gs-cip">${esc(t(x))}</span>`).join('')}</div>
      ${n.ipucu && n.ipucu.acik ? alan('Öğrenci incelediğinde gördüğü', n.ipucu.aciklama) + alan('Anahtar sözcükler', n.ipucu.anahtar) : ''}${alan('Bağlı gizli bilgiler', bag.join('; '))}${sahip ? alan('Sahibi', sahip.ad) : ''}
      <div class="oge-alan"><span>${esc(t('Karakter tepkileri ve etkileşimler'))}</span>${et.map(k => `<p class="var">${esc(VS.akis.ozet(k, V))}</p>`).join('')}${!et.length && fark ? `<p class="var">${esc(t('{k}, nesnenin incelendiğini ya da alındığını fark eder.', {k: (V.karakterler.find(c => c.id === fark.kid) || {}).ad}))}</p>` : !et.length ? `<p class="var">${esc(t('Tepki tanımlanmamış.'))}</p>` : ''}</div>`;
  };
  const say = {}; for (const n of b) { const ad = VS.akis.nesneAd(n); say[ad] = say[ad] || {n: 0, id: n.id}; say[ad].n++; }
  return `<section class="hz-bolum" id="ay-sahne"><header><h2>${esc(t('Sahne ve nesneler'))}<small>${esc(t('{n} nesne, {g} m × {d} m', {n: l.length, g: VS.sayiYaz(V.oda.w * VS.HUC, 1, 0), d: VS.sayiYaz(V.oda.h * VS.HUC, 1, 0)}))}</small></h2><div class="dugme-sira">${dugme('plan', 'Planda düzenle')}</div></header>
    <canvas class="ay-plan" role="img" aria-label="${esc(t('Ortamın plan önizlemesi'))}"></canvas>
    ${a.map(n => blok('n:' + n.id, VS.akis.nesneAd(n), () => oku(n), () => VS.paneller.nesne(n))).join('')}
    ${b.length ? `<div class="oge-alan"><span>${esc(t('Diğer nesneler'))}</span><div class="gs-cipler">${Object.entries(say).map(([ad, x]) => `<button type="button" class="gs-cip" data-ay="duzenle" data-b="n:${esc(x.id)}" title="${esc(t('Düzenle'))}">${esc(ad)}${x.n > 1 ? ` <b>×${x.n}</b>` : ''}</button>`).join('')}</div></div>` : ''}</section>`;
}

/* ---------- Etkileşim akışı ---------- */
function akisBolumu(V) {
  const A = VS.akis, l = V.etkilesimler || [], PA = VS.panelArac.A;
  const kart = (k, i) => {
    const a = 'e:' + k.id;
    const oku = () => `<div class="ay-akis"><p><i>${esc(t('Ne olduğunda'))}</i>${esc(A.tetikCumle(k.tetik || {}, V))}</p>${(k.kosullar || []).length ? `<p><i>${esc(t('Koşullar'))}</i>${k.kosullar.map(c => esc(A.kosulCumle(c, V))).join('; ')}</p>` : ''}<div><i>${esc(t('O zaman'))}</i><ul class="ay-ul">${(k.etkiler || []).map(e => `<li>${esc(e.tur === 'soyle' ? A.ad(V, 'karakter', e.karakter) + ': ' + satirL(e.metin).join(' / ') : A.etkiCumle(e, V))}</li>`).join('')}</ul></div>${k.gerekce ? `<p class="gerekce">${esc(k.gerekce)}</p>` : ''}</div>`;
    const duz = () => PA.metin('Etkileşimin adı', `etkilesimler.${i}.ad`, k.ad || '') + (k.etkiler || []).map((e, j) => e.tur === 'soyle' ? PA.uzun(t('{k} söyler (her satır bir söyleyiş)', {k: A.ad(V, 'karakter', e.karakter)}), `etkilesimler.${i}.etkiler.${j}.metin`, e.metin || '', 2)
        : e.tur === 'bildirim' || e.tur === 'ipucu' ? PA.uzun(t(A.ETKI[e.tur].ad), `etkilesimler.${i}.etkiler.${j}.metin`, e.metin || '', 2) : e.tur === 'olcek' ? PA.sayi(A.ad(V, 'olcum', e.olcum), `etkilesimler.${i}.etkiler.${j}.fark`, e.fark || 0, -60, 60) : `<p class="not">${esc(A.etkiCumle(e, V))}</p>`).join('')
      + PA.kutu('Etkin', `etkilesimler.${i}.acik`, k.acik !== false) + `<div class="dugme-sira" style="justify-content:flex-start">${dugme('akista', 'Tetik, koşul ve etkileri akışta düzenle', `data-id="${esc(k.id)}"`)}${dugme('etk-sil', 'Etkileşimi sil', `data-id="${esc(k.id)}"`, 'tehlike')}</div>`;
    return blok(a, (k.ad || A.tetikCumle(k.tetik || {}, V)) + (k.durum === 'oneri' ? ' (' + t('öneri') + ')' : k.acik === false ? ' (' + t('kapalı') + ')' : ''), oku, duz, k.durum === 'oneri' ? dugme('etk-onay', 'Onayla', `data-id="${esc(k.id)}"`, 'ana') : '');
  };
  const tan = A.tanimli(V);
  return `<section class="hz-bolum" id="ay-akis"><header><h2>${esc(t('Etkileşim akışı'))}<small>${esc(t('{n} etkileşim', {n: l.length}))}</small></h2><div class="dugme-sira">${dugme('akis-ac', 'Akış görünümünü aç')}</div></header>
    ${l.map(kart).join('') || `<div class="kart">${bos('Bu olayda etkileşim tanımlanmamış. Akış görünümünde olayın içeriğine göre öneriler hazırlanır.')}</div>`}
    ${tan.length ? `<section class="ay-blok"><header><h3>${esc(t('Olayın tanımından gelen davranışlar'))} (${tan.length})</h3></header><div class="ay-govde"><p class="not" style="margin-top:0">${esc(t('Bu davranışlar karakterlerin ve nesnelerin tanımından gelir; ayrıca etkileşim eklenmesi gerekmez.'))}</p><ul class="ay-ul">${tan.map(x => `<li>${esc(x.metin)}</li>`).join('')}</ul></div></section>` : ''}</section>`;
}

/* ---------- Görünüm ---------- */
function html(model) {
  const V = v();
  if (!V || !(V.karakterler || []).length) return `<div class="kart">${bos('Açık bir olay yok ya da olayda karakter bulunmamaktadır. Yeni bir olay hazırlayabilir ya da başlangıçtan bir örnek olay açabilirsiniz.')}</div>`;
  if (olayKimlik !== V.kimlik) { olayKimlik = V.kimlik; acik.clear(); }
  const kars = V.karakterler, nav = [['ay-olay', t('Olay')]].concat(kars.map(c => ['ay-k-' + c.id, c.ad]), [['ay-sahne', t('Sahne ve nesneler')], ['ay-akis', t('Etkileşim akışı')]]);
  return `<div class="ay"><div class="ay-ust"><nav aria-label="${esc(t('Olayın bölümleri'))}">${nav.map(([id, ad]) => `<button type="button" data-ay="git" data-b="${esc(id)}">${esc(ad)}</button>`).join('')}</nav><div class="dugme-sira">${dugme('geri', 'Geri al')}${dugme('oyna', 'Dene', '', 'ana')}</div></div>
    <p class="not ay-not">${esc(t('Açık olaya tanımlanmış bütün ayrıntılar burada görünür. Her bölüm yerinde düzenlenir; değişiklikler Tasarla ve Oyna bölümlerinde de geçerli olur.'))}</p>
    <section class="hz-bolum" id="ay-olay"><header><h2 translate="no">${esc(V.meta.ad)}</h2></header>${olayBolumu(V)}${V.meta.kaynakMetin ? `<section class="ay-blok"><header><h3>${esc(t('Senaryo'))}</h3></header><div class="ay-govde"><p style="white-space:pre-line;margin:0">${esc(V.meta.kaynakMetin)}</p></div></section>` : ''}</section>
    ${kars.map(c => karakterBolumu(V, c, model)).join('')}${sahneBolumu(V)}${akisBolumu(V)}</div>`;
}
function sonra() {
  const c = document.querySelector('#hz-ic .ay-plan');
  if (c) requestAnimationFrame(() => { const r = c.getBoundingClientRect(); if (r.width) VS.planResmi(v(), c, r.width, r.height || 220, 6); });
}
/* Düzenleme sürerken odak ve kaydırma konumu korunur */
function yenile() {
  if (VS.st.mod !== 'hazirla' || VS.hazirla.gorunum() !== 'acik') return;
  const kap = $('#hz-ic'), kay = $('#v-hazirla'), ust = kay ? kay.scrollTop : 0, od = document.activeElement && kap.contains(document.activeElement) ? document.activeElement : null, yol = od && od.dataset ? od.dataset.yol : null;
  VS.hazirla.ciz();
  if (kay) kay.scrollTop = ust;
  if (yol) { const e = kap.querySelector(`[data-yol="${CSS.escape(yol)}"]`); if (e) e.focus({preventScroll: true}); }
}
async function tikla(e) {
  const b = e.target.closest('[data-ay]');
  if (!b) return;
  const i = b.dataset.ay, V = v();
  if (i === 'git') { const h = document.getElementById(b.dataset.b); if (h) h.scrollIntoView({behavior: VS.hareketAzalt() ? 'auto' : 'smooth', block: 'start'}); }
  else if (i === 'duzenle' || i === 'bitir') {
    const a = b.dataset.b;
    if (i === 'duzenle') { acik.add(a); const p = a.split(':'); if (p[0] === 'k') { const c = V.karakterler.find(x => x.id === p[1]); if (c) VS.paneller.ogeAc(c, p[2]); } } else acik.delete(a);
    yenile();
    const s = document.querySelector(`#hz-ic [data-blok="${CSS.escape(a)}"]`);
    if (s) { const f = i === 'duzenle' ? s.querySelector('.ay-form input, .ay-form textarea, .ay-form select') : s.querySelector('header button[data-ay]'); if (f) f.focus({preventScroll: true}); const r = s.getBoundingClientRect(); if (r.top < 70 || r.top > innerHeight - 120) s.scrollIntoView({block: 'start'}); }
  }
  else if (i === 'geri') VS.geriAl();
  else if (i === 'oyna') VS.modSec('oyna');
  else if (i === 'plan') { VS.modSec('tasarla'); if (VS.akisDuzen) VS.akisDuzen.gorunumSec('plan', false); }
  else if (i === 'akis-ac') { VS.modSec('tasarla'); if (VS.akisDuzen) VS.akisDuzen.gorunumSec('akis', false); }
  else if (i === 'akista') { VS.modSec('tasarla'); if (VS.akisDuzen) VS.akisDuzen.ac(b.dataset.id); }
  else if (i === 'etk-sil') { VS.kayitNoktasi(); V.etkilesimler = V.etkilesimler.filter(k => k.id !== b.dataset.id); VS.degisti('hepsi'); VS.tost(t('Etkileşim silindi. "Geri al" ile geri getirebilirsiniz.'), 3200); }
  else if (i === 'etk-onay') { const k = V.etkilesimler.find(x => x.id === b.dataset.id); if (k) { VS.kayitNoktasi(); delete k.durum; VS.akis.ayarUygula(V, k); VS.degisti('hepsi'); } }
}
VS.ayrinti = {html, sonra, yenile, ac: b => acik.add(b)};
VS.kanca('ayrinti', yenile);
/* Tasarla bölümünün özellikler panelindeki alanlar ve düğmeler bu görünümde de aynı biçimde çalışır */
VS.paneller.bagla($('#hz-ic'));
$('#hz-ic').addEventListener('click', tikla);
}
