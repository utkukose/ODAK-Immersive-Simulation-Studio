/* ODAK: soru denetimi. Öğrencinin konulara ve bilgilere kendi cümleleriyle ulaşıp ulaşamayacağı, olay öğrencilere verilmeden önce denenir.
   Olası sorular konu ve bilgi adlarından, görev adlarından ve yazılmış örnek sorulardan kurulur; dil modeli varsa değişik söyleyişler de
   yazdırılabilir. Yanlış konuya giden ya da tanınmayan soru doğru konunun tanıma cümlelerine eklenir. Tanıma cümleleri öğrenciye önerilmez;
   yalnızca yazılan sorunun hangi konuya ait olduğunu belirlemekte kullanılır. */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
const satirlar = s => String(s || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
const adi = (tur, x) => String((tur === 'bilgi' ? x.baslik : x.ad) || '').trim();
const sade = s => VS.dil.sade(String(s || '')).replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
const EN_COK = 24;

/* Konu ya da bilgi adından kurulan soru. Ad, tanıma cümlesi olarak eklenirken soru kalıbı eklenmez; kalıp başka konuların sorularını da çekerdi. */
const KALIP = {
  tr: (ad, kendisi) => ad + (kendisi ? ' hakkında bilgi alabilir miyim?' : ' konusunu biraz anlatır mısınız?'),
  en: ad => 'Could you tell me about this: ' + ad + '?', es: ad => '¿Me puede hablar de esto: ' + ad + '?', fr: ad => 'Pouvez-vous me parler de ceci : ' + ad + ' ?',
  de: ad => 'Können Sie mir dazu etwas sagen: ' + ad + '?', it: ad => 'Può parlarmi di questo: ' + ad + '?', ru: ad => 'Расскажите об этом, пожалуйста: ' + ad + '?',
  zh: ad => '能跟我说说' + ad + '吗？', ja: ad => ad + 'について教えていただけますか？', hi: ad => ad + ' के बारे में बताइए?'
};
/* Görev adı soruya çevrilir: "Ders kaydının nasıl kesinleştiğini öğren" → "Ders kaydının nasıl kesinleştiğini öğrenmek istiyorum." */
function gorevSorusu(ad, dil) {
  const a = String(ad || '').replace(/^[^:：]{2,40}[:：]\s*/, '').replace(/[.!]+$/, '').trim();
  if (dil !== 'tr') return {soru: a + '?', tanim: a};
  const m = /(öğren|sor|bul|belirle|araştır|anla)(iniz|ınız|unuz|ünüz)?$/iu.exec(a);
  return {soru: m ? a.slice(0, a.length - (m[2] || '').length) + (/(bul|sor|araştır|anla)$/iu.test(m[1]) ? 'mak' : 'mek') + ' istiyorum.' : a + '?', tanim: a};
}
const bagliMi = (ref, kid, id) => [].concat(ref || []).some(r => { const p = String(r).split(':'); return p.length > 1 ? p[0] === kid && p[1] === id : p[0] === id; });

/* Bir hedefin denenecek soruları: [{soru, tanim, kaynak}]. tanim: soru bağlanırken tanıma cümlesi olarak yazılacak metin */
function sorular(v, k, tur, x, ek) {
  const dil = VS.olayDili(v), m = v.meta || {}, l = [], gor = new Set();
  const ekle = (soru, tanim, kaynak) => { const a = sade(soru); if (a && !gor.has(a)) { gor.add(a); l.push({soru, tanim: tanim || soru, kaynak}); } };
  const ad = adi(tur, x);
  if (ad) ekle((KALIP[dil] || KALIP.en)(ad, m.konum === 'kendisi'), ad, 'ad');
  for (const g of Array.isArray(m.gorevler) ? m.gorevler : []) if (g && g.kosul && g.kosul.tur === tur && bagliMi(g.kosul.ref, k.id, x.id)) {
    const q = gorevSorusu(g.ad, dil);
    if (sade(q.tanim) !== sade(ad)) ekle(q.soru, q.tanim, 'gorev');
  }
  for (const s of satirlar(x.ornek)) ekle(s, s, 'ornek');
  for (const s of ek || []) if (s.kid === k.id && s.tur === tur && s.id === x.id) ekle(s.soru, s.soru, s.kaynak || 'model');
  return l;
}
const hedefler = v => (v.karakterler || []).filter(k => VS.etmenTuru(k) === 'muhatap').flatMap(k => [['bilgi', k.bilgiler], ['konu', k.konular]].flatMap(([tur, l]) => (l || []).map(x => ({k, tur, x}))));
function motorKur(v) {
  const M = new VS.Motor(JSON.parse(JSON.stringify(v)));
  for (const d of Object.values(M.d)) { d.selam = true; d.tanisti = true; }
  return M;
}
/* Sorunun motorda gittiği yer. durum: 'dogru', 'baska' (başka bir konu ya da bilgi) ya da 'yok' (tanınmadı) */
function yer(M, k, soru) {
  const z = M.cozumle(k.id, soru, null, null), tur = z.bilgi ? 'bilgi' : z.konu ? 'konu' : '', id = tur ? (z.bilgi || z.konu).id : '';
  const x = tur && (k[tur === 'bilgi' ? 'bilgiler' : 'konular'] || []).find(y => y.id === id);
  return x ? {tur, x} : null;
}
function denetle(v, ek) {
  const M = motorKur(v), l = hedefler(v).flatMap(({k, tur, x}) => sorular(v, k, tur, x, ek).map(q => Object.assign({k, tur, x}, q)));
  /* Aynı soru iki yerde örnek olarak yazılmışsa ikisi de beklenen yerdir */
  for (const s of l) { const b = s.bulunan = yer(M, s.k, s.soru); s.durum = !b ? 'yok' : b.x === s.x || l.some(y => y !== s && y.x === b.x && y.k === s.k && sade(y.soru) === sade(s.soru)) ? 'dogru' : 'baska'; }
  return l;
}
/* Soruyu hedefin tanıma cümlelerine ekler; cümle zaten varsa false döner */
function bagla(x, metin) {
  const l = satirlar(x.tanima), m = String(metin || '').replace(/\s+/g, ' ').trim();
  if (!m || l.some(y => sade(y) === sade(m))) return false;
  x.tanima = l.concat([m]).slice(-EN_COK).join('\n');
  return true;
}
/* Dil modeliyle hazırlanan olayda adlardan ve örnek sorulardan kurulan soruların hedefi kesindir; yanlış gidenler olay oluşturulurken bağlanır */
function otomatik(v) {
  let n = 0;
  for (let tur = 0; tur < 2; tur++) {
    let bu = 0;
    for (const s of denetle(v)) if (s.durum !== 'dogru' && bagla(s.x, s.tanim)) bu++;
    n += bu;
    if (!bu) break;
  }
  return n;
}
/* Dil modeline karakter başına bir istek: her konu ve bilgi için öğrencinin ağzından, birbirinden farklı sözcüklerle yazılmış sorular.
   l: [{ad, yanit, bilgi}], olay: {ad, rol, kendisi, brifing, dil}, k: {ad, rol} */
const ISTEK = 5;
function istem(olay, k, l) {
  const tr = olay.dil === 'tr';
  return 'AŞAMA: soru\n\nOlay: ' + (olay.ad || '-') + '\nÖğrencinin rolü: ' + (olay.kendisi ? 'öğrencinin kendisi' : olay.rol || '-') + '\nBrifing: ' + (olay.brifing || '-') + '\nGörüşülen kişi: ' + k.ad + ' (' + k.rol + ')\n\nKonular:\n'
    + l.map((h, i) => 'k' + (i + 1) + ': ' + h.ad + (h.yanit ? ' (kişinin yanıtı: "' + h.yanit.slice(0, 180) + '")' : '')).join('\n')
    + '\n\nGörev: Her konu için, o yanıtı almak isteyen bir öğrencinin bu kişiye yazabileceği ' + ISTEK + ' kısa soru yaz. Bütün sorular öğrencinin ağzındandır ve günlük dille yazılır. Bir konunun soruları birbirinden farklı olsun: Birinci soru konunun adındaki sözcüklerle sorulur; ikinci ve üçüncü soruda aynı şey bambaşka sözcüklerle sorulur; dördüncü soruda öğrenci kendi durumunu anlatır; beşinci soru çok kısadır ama yine tam bir sorudur. Her satır soru işaretiyle biter; başlık ya da tek sözcük yazılmaz. Bir konunun sorusu başka bir konunun yanıtını istemez. '
    + (olay.kendisi ? '' : 'Öğrenci, kişinin sakladığı durumu henüz bilmez; o konudaki sorular durumu ortaya çıkarmaya yöneliktir. ')
    + (tr ? (olay.kendisi ? 'Örnek (konu: Sınav notuna itiraz): "Sınav notuma nasıl itiraz ederim?", "Kâğıdıma yeniden bakılmasını isteyebilir miyim?", "Puanımın yanlış hesaplandığını düşünüyorsam kime başvurmalıyım?", "Notum beklediğimden düşük geldi, ne yapabilirim?", "İtiraz süresi kaç gün?"'
      : 'Örnek (konu: İlacı düzensiz kullanma): "İlaçlarınızı düzenli kullanıyor musunuz?", "Hapları içmeyi unuttuğunuz oluyor mu?", "Tedavinin sizi zorlayan bir yanı var mı?", "Reçetenizi gördüm, nasıl kullandığınızı anlatır mısınız?", "Dozu atladığınız oldu mu?"') : '')
    + '\n\nJSON biçimi:\n{' + l.map((h, i) => '"k' + (i + 1) + '": [' + Array(ISTEK).fill('"..."').join(', ') + ']').join(', ') + '}';
}
function sema(n) {
  const dizi = {type: 'array', minItems: ISTEK, maxItems: ISTEK, items: {type: 'string', minLength: 5, maxLength: 120}}, a = Array.from({length: n}, (_, i) => 'k' + (i + 1));
  return {type: 'object', properties: Object.fromEntries(a.map(x => [x, dizi])), required: a, additionalProperties: false};
}
/* Yanıttaki sorular, hedef sırasıyla dizi dizi döner */
/* "Bakım kaydı", "İletişim" gibi soru olmayan başlık parçaları alınmaz */
const soruGibi = s => /[?？؟]["”»]?\s*$/.test(s) || (/[\u3040-\u30ff\u4e00-\u9fff]/.test(s) ? s.length >= 8 : s.split(/\s+/).length >= 4);
const yanitAl = (j, n) => Array.from({length: n}, (_, i) => [...new Set([].concat((j && j['k' + (i + 1)]) || []).filter(s => typeof s === 'string').map(s => s.replace(/\s+/g, ' ').replace(/^["“«]|["”»]$/g, '').trim()).filter(s => s.length > 4 && s.length <= 160 && soruGibi(s)))].slice(0, 8));
const enCok = n => 200 + n * 190;
/* Modelin yazdığı soru, başka bir hedefe belirgin biçimde daha uygunsa o hedefin sorusu sayılmaz. l: [{tur, x, sorular}], x: konu ya da bilgi */
function siralayici(l, dil) {
  const k = VS.yeniKarakter({id: 'k', ad: 'K', etmen: 'muhatap', konular: l.filter(h => h.tur === 'konu').map(h => h.x), bilgiler: l.filter(h => h.tur === 'bilgi').map(h => h.x)});
  const M = motorKur({meta: {dil}, karakterler: [k], nesneler: []});
  /* Sorunun hedeflere uygunluğu, en uygundan başlayarak: [{tur, id, puan}] */
  return s => M.cozumle('k', s, null, null).uygun || [];
}
function ayikla(l, dil) {
  const sirala = siralayici(l, dil);
  return l.map(h => (h.sorular || []).filter(s => {
    const u = sirala(s), o = u.find(y => y.tur === h.tur && y.id === h.x.id);
    return !u.length || !o || u[0] === o || u[0].puan - o.puan < 1;
  }));
}
const Z = VS.soru = {sorular, hedefler, denetle, bagla, otomatik, istem, sema, yanitAl, enCok, ayikla, siralayici};

if (typeof document !== 'undefined' && VS.panelArac) {
const $ = VS.$, esc = VS.esc, t = (m, p) => VS.t(m, p);
const {dugme} = VS.panelArac;
const v = () => VS.st.vaka;
/* Dil modelinin yazdığı sorular olaya girmez; açık olay için bellekte tutulur */
const S = {kimlik: '', uretilen: [], kendi: null, bellek: null};
const uretilen = () => { if (S.kimlik !== v().kimlik) { S.kimlik = v().kimlik; S.uretilen = []; S.kendi = null; } return S.uretilen; };
function sonuc() {
  const V = v(), ek = uretilen(), im = JSON.stringify([V.kimlik, V.karakterler.map(k => [k.id, k.ad, k.etmen, k.konular, k.bilgiler, k.cumleler]), V.meta.gorevler, V.meta.cozum, V.meta.dil, V.meta.konum, ek]);
  if (S.bellek && S.bellek.im === im) return S.bellek.l;
  let l = [];
  try { l = denetle(V, ek); } catch (e) { l = []; }
  S.bellek = {im, l};
  return l;
}
/* Yanlış giden soru sayısı (hazırlık adımları ve Test sekmesi) */
Z.yanlis = () => sonuc().filter(s => s.durum !== 'dogru');
const anahtar = s => [s.k.id, s.tur, s.x.id, s.soru].join('|');
const yerAdi = b => (b ? adi(b.tur, b.x) || t('Adsız') : '');
const ALTI = {ad: 'Addan kuruldu', gorev: 'Görevden kuruldu', ornek: 'Örnek soru', model: 'Dil modeli yazdı'};
const kart = s => `<li class="sd-oge"><p class="sd-soru" translate="no">${esc(s.soru)}</p>
  <p class="sd-yer">${s.durum === 'yok' ? esc(t('Karakter bu soruyu tanımadı.')) : `${esc(t('Gittiği yer'))}: <b translate="no">${esc(yerAdi(s.bulunan))}</b>`}<br>${esc(t('Beklenen yer'))}: <b translate="no">${esc(adi(s.tur, s.x) || t('Adsız'))}</b></p>
  <div class="dugme-dizi">${dugme('sd-bagla', 'Doğru yere bağla', 'ana', `data-s="${esc(anahtar(s))}"`)}${dugme('sd-ac', s.tur === 'bilgi' ? 'Bilgiyi aç' : 'Konuyu aç', '', `data-s="${esc(anahtar(s))}"`)}</div></li>`;
function kendiHtml() {
  const muh = v().karakterler.filter(k => VS.etmenTuru(k) === 'muhatap'), K = S.kendi, k = muh.find(x => K && x.id === K.kid) || muh[0];
  let s = '';
  if (K && K.soru) {
    const b = yer(motorKur(v()), k, K.soru), l = hedefler(v()).filter(h => h.k === k);
    s = `<div class="sd-sonuc" role="status"><p>${b ? `${esc(t('Bu sorunun gittiği yer'))}: <b translate="no">${esc(yerAdi(b))}</b>` : esc(t('Karakter bu soruyu tanımadı.'))}</p>
      <label class="alan"><span>Doğru yer farklıysa seçiniz</span><select id="sd-hedef"><option value="">Seçiniz</option>${l.filter(h => !b || h.x !== b.x).map(h => `<option value="${esc(h.tur + ':' + h.x.id)}">${esc(adi(h.tur, h.x) || t('Adsız'))}</option>`).join('')}</select></label>
      ${dugme('sd-kendi-bagla', 'Soruyu seçilen yere bağla')}</div>`;
  }
  return `<form id="sd-form" class="sd-form">${muh.length > 1 ? `<label class="alan"><span>Karakter</span><select id="sd-kisi">${muh.map(x => `<option value="${esc(x.id)}"${x === k ? ' selected' : ''}>${esc(x.ad)}</option>`).join('')}</select></label>` : ''}
    <label class="alan"><span>Kendi sorunuzu deneyiniz</span><input type="text" id="sd-girdi" autocomplete="off" value="${esc(K ? K.soru : '')}" placeholder="Kitabı geç getirirsem ne olur?"></label><button class="d kucuk koyu">Dene</button></form>${s}`;
}
const modelVar = () => !!(VS.hazirla && VS.hazirla.modelKaynak && VS.hazirla.modelKaynak());
function ic() {
  const l = sonuc(), kotu = l.filter(s => s.durum !== 'dogru'), iyi = l.length - kotu.length;
  const aciklama = `<p class="not">Öğrencinin kendi cümleleriyle sorabileceği sorular burada denenir. Yanlış konuya giden ya da tanınmayan soruyu doğru yere bağlayabilirsiniz. Bağlanan soru öğrenciye önerilmez; yalnızca yazdığı cümlenin tanınmasında kullanılır.</p>`;
  if (!l.length) return aciklama + '<p class="not">Denetim için bir karaktere konu ya da bilgi ekleyiniz.</p>';
  const oz = `<div class="sd-ozet${kotu.length ? '' : ' tamam'}"><b translate="no">${iyi} / ${l.length}</b><span>${esc(kotu.length ? t('soru doğru yere ulaştı') : t('Denenen soruların tümü doğru yere ulaştı.'))}</span><i aria-hidden="true"><u style="width:${Math.round(100 * iyi / l.length)}%"></u></i></div>`;
  const gr = [];
  for (const s of l) { let g = gr.find(y => y.x === s.x); if (!g) gr.push(g = {x: s.x, k: s.k, tur: s.tur, l: []}); g.l.push(s); }
  return aciklama + oz
    + (kotu.length ? `<ul class="sd-liste">${kotu.slice(0, 12).map(kart).join('')}</ul>${kotu.length > 1 ? `<div class="dugme-dizi">${dugme('sd-hepsi', 'Tümünü doğru yere bağla')}</div>` : ''}` : '')
    + kendiHtml()
    + (modelVar() ? `<div class="sd-model"><p class="not">Dil modeli her konu ve bilgi için değişik sorular yazabilir. Bu sorular olaya eklenmez; yalnızca burada denenir.</p>${dugme('sd-model', 'Dil modeliyle soru yazdır')}</div>` : '')
    + `<details class="oz-diger" data-ac="sd-tumu"><summary>Denenen bütün sorular</summary><div>${gr.map(g => `<div class="sd-grup"><h5 translate="no">${esc(adi(g.tur, g.x) || t('Adsız'))}</h5><ul>${g.l.map(s => `<li class="${s.durum === 'dogru' ? 'iyi' : 'kotu'}"><span translate="no">${esc(s.soru)}</span><small>${esc(t(ALTI[s.kaynak] || ''))}</small></li>`).join('')}</ul></div>`).join('')}</div></details>`;
}
Z.bolum = () => {
  const l = sonuc(), n = l.filter(s => s.durum !== 'dogru').length;
  return {k: 'soru', ad: 'Soru denetimi', ozet: !l.length ? t('Konu ve bilgi eklendiğinde kullanılır') : n ? '' : t('{n} sorunun tümü doğru yere ulaştı', {n: l.length}), uyari: n ? t('{n} soru yanlış yere ulaştı', {n}) : '', ic};
};
/* Dil modeline karakter başına bir istek gönderilir: her konu ve bilgi için öğrencinin ağzından, addaki sözcükleri yinelemeyen sorular */
async function modelle() {
  if (VS.kilit.is) return;
  const V = v(), kaynak = VS.hazirla.modelKaynak(), dil = VS.olayDili(V), kisiler = V.karakterler.filter(k => VS.etmenTuru(k) === 'muhatap' && ((k.konular || []).length || (k.bilgiler || []).length));
  if (!kaynak || !kisiler.length) return;
  const iptal = new AbortController(), t0 = Date.now(), yeni = [];
  let uz = 0, sira = 0, no = 0, durdu = false;
  VS.kilit.ac({ad: 'Dil modeli deneme soruları yazmaktadır', durdur: () => iptal.abort()});
  VS.kilit.yaz(t('İstek gönderilmektedir.'));
  const yaz = () => VS.kilit.yaz((kisiler.length > 1 ? no + ' / ' + kisiler.length + ' · ' : '') + VS.ilerlemeYaz(Math.round((Date.now() - t0) / 1000), uz, sira ? t('Sıranız: {n}.', {n: sira}) : '')), saat = setInterval(yaz, 1000);
  try {
    for (const k of kisiler) {
      no++; uz = 0;
      const H = hedefler(V).filter(h => h.k === k).slice(0, 10), olay = {ad: V.meta.ad, rol: V.meta.ogrenciRolu, kendisi: V.meta.konum === 'kendisi', brifing: V.meta.brifing, dil};
      const j = await VS.hazirla.sor(istem(olay, k, H.map(h => ({ad: adi(h.tur, h.x), yanit: satirlar(h.tur === 'bilgi' ? h.x.acilis : h.x.acik)[0] || ''}))), {tier: 'default', yeni: true, enCok: enCok(H.length), sema: sema(H.length), dil, ic: iptal, kaynak,
        ilerleme: n => { uz = n; sira = 0; yaz(); }, sira: s => { sira = s; yaz(); }});
      yanitAl(j, H.length).forEach((l, i) => l.forEach(q => yeni.push({kid: k.id, tur: H[i].tur, id: H[i].x.id, soru: q})));
    }
  } catch (e) { durdu = !!(e && e.name === 'AbortError') || iptal.signal.aborted; if (!durdu && !yeni.length) VS.tost('Dil modelinden soru alınamadı.', 4600); }
  finally { clearInterval(saat); VS.kilit.kapat(); }
  if (v() !== V || !yeni.length) { if (durdu) VS.tost('İşlem durduruldu.'); return; }
  uretilen(); S.uretilen = yeni;
  VS.panelCiz();
  const n = Z.yanlis().length;
  VS.tost(t('{n} soru yazıldı.', {n: yeni.length}) + ' ' + (n ? t('{n} soru yanlış yere ulaştı', {n}) + '.' : t('Denenen soruların tümü doğru yere ulaştı.')), 4600);
}
Z.tikla = (i, b) => {
  if (!i.startsWith('sd-')) return false;
  const s = b.dataset.s ? sonuc().find(y => anahtar(y) === b.dataset.s) : null;
  if (i === 'sd-model') modelle();
  else if (i === 'sd-ac' && s) VS.ozellik.ac('k:' + s.k.id, s.tur === 'bilgi' ? 'bilgiler' : 'konular', s.x.id);
  else if (i === 'sd-bagla' || i === 'sd-hepsi') {
    const l = i === 'sd-hepsi' ? Z.yanlis() : s ? [s] : [];
    if (!l.length) return true;
    VS.kayitNoktasi();
    const n = l.filter(y => bagla(y.x, y.tanim)).length;
    VS.degisti('hepsi');
    /* Cümle eklendiği hâlde başka yere gidiyorsa iki konunun anahtar sözcükleri çakışıyordur */
    VS.tost(n ? (n > 1 ? t('{n} soru doğru yere bağlandı.', {n}) : 'Soru doğru yere bağlandı.') : 'Bu soru iki yere birden uymaktadır. Konulardan birinin anahtar sözcüklerini gözden geçiriniz.', n ? 2800 : 5200);
  }
  else if (i === 'sd-kendi-bagla') {
    const h = ($('#sd-hedef') || {}).value || '', K = S.kendi, [tur, id] = h.split(':');
    const o = K && h && hedefler(v()).find(y => y.tur === tur && y.x.id === id && y.k.id === K.kid);
    if (!o) { VS.tost('Önce sorunun ait olduğu yeri seçiniz.'); return true; }
    VS.kayitNoktasi(); bagla(o.x, K.soru); VS.degisti('hepsi'); VS.tost('Soru doğru yere bağlandı.', 2800);
  }
  return true;
};
document.addEventListener('submit', e => {
  if (e.target.id !== 'sd-form') return;
  e.preventDefault();
  const q = $('#sd-girdi').value.trim(), kisi = $('#sd-kisi'), muh = v().karakterler.filter(k => VS.etmenTuru(k) === 'muhatap');
  uretilen(); S.kendi = q ? {kid: kisi ? kisi.value : (muh[0] || {}).id, soru: q} : null;
  VS.panelCiz();
  const g = $('#sd-girdi'); if (g && !VS.ekran.telefon()) g.focus();
});
}
}
