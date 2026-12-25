/* ODAK: oynatma arayüzü, görüşme paneli, ses ve dikte */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const W = VS.dunya;
const O = VS.oyun = {motor: null, vaka: null, aktif: null, basladi: false, bitti: true, surum: null, tanisilan: new Set(), mesgul: false, ses: false};
let saatId = null, sureUyari = false, ttsY = null, dikteY = null, tanima = null, dikteTaban = '', konusmaKuyrugu = Promise.resolve();
const dokunmatik = matchMedia('(pointer: coarse)').matches;
const karakter = id => O.vaka && O.vaka.karakterler.find(k => k.id === id);
const nesne = id => O.vaka && O.vaka.nesneler.find(n => n.id === id);
const bekle = ms => new Promise(r => setTimeout(r, ms));
const ilk = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean)[0] || '';
const t = VS.t;
const dil = () => VS.olayDili(O.vaka);
const yerel = () => (VS.DILLER[dil()] || VS.DILLER.tr).yerel;
/* Başlıklar cümle içinde küçük harfle başlar; kısaltmalar (CV, ECG) olduğu gibi kalır */
const icinde = a => { a = String(a || ''); return /^\p{Lu}\p{Lu}/u.test(a) ? a : a.charAt(0).toLocaleLowerCase(yerel()) + a.slice(1); };

/* ---------- Oturum ---------- */
/* Pedagojik yaklaşımlar için bu cihazdaki deneme sayısı (bilişsel çıraklıkta rehber desteğinin azalması, bilinçli uygulamada karşılaştırma) */
const denemeAnahtar = () => 'odak-deneme:' + (O.vaka.kimlik || O.vaka.meta.ad || '');
const denemeSayisi = () => Math.max(0, parseInt(VS.depo.oku(denemeAnahtar()) || '0', 10) || 0);
function hedefGecmis(y) {
  if (!y || !y.hedef) return;
  const a = 'odak-hedef:' + (O.vaka.kimlik || O.vaka.meta.ad || '') + ':' + y.hedef.olcut;
  let l = [];
  try { l = JSON.parse(VS.depo.oku(a) || '[]'); if (!Array.isArray(l)) l = []; } catch (e) { l = []; }
  y.hedef.gecmis = l.slice(-5);
  l.push({t: Date.now(), d: y.hedef.deger});
  VS.depo.yaz(a, JSON.stringify(l.slice(-10)));
}
function yeniOturum() {
  O.vaka = JSON.parse(JSON.stringify(VS.st.vaka));
  O.motor = new VS.Motor(O.vaka, {karistir: true});
  O.motor.deneme = denemeSayisi();
  O.akis = new VS.akis.Calistirici(O.vaka, O.motor, uygulayici());
  O.secili = null; O.sonuc = '';
  O.canta = [];
  O.surum = VS.st.vaka.zaman;
  O.aktif = null; O.basladi = false; O.bitti = false; O.tanisilan = new Set(); O.mesgul = false; O.destekGosterildi = false; sureUyari = false;
  O.iskele = null; clearTimeout(bekleId);
  O.acilis = {}; O.yorumOzet = null;
  if (VS.yorum) VS.yorum.sifirla();
  $('#s-akis').innerHTML = '';
  $('#sohbet').hidden = true;
  cantaCiz(); $('#bildirim').hidden = true; $('#altyazi').hidden = true;
  ipucuSayac(0);
  $('#hud-ad').textContent = O.vaka.meta.ad;
  $('#hud-rol').textContent = O.vaka.meta.konum === 'kendisi' ? t((VS.OLAY_TURU[O.vaka.meta.tur] || {}).ad || 'Olay') : t('Rolünüz: {rol}', {rol: O.vaka.meta.ogrenciRolu || t('Uzman')});
  sureYaz();
  O.kuruldu = false;
}
O.ac = async () => {
  if (!O.motor || O.bitti || O.surum !== VS.st.vaka.zaman) {
    if (O.motor && !O.bitti && O.basladi) VS.tost(t('Olay değiştiği için görüşme yeniden başlatıldı.'));
    yeniOturum();
  }
  if (!O.kuruldu) {
    const yk = $('#yukleniyor');
    yk.hidden = false;
    try {
      await W.yukle((p, m) => { $('#yuk-cubuk').style.width = Math.round(p * 100) + '%'; $('#yuk-metin').textContent = m; });
    } catch (e) {
      yk.hidden = true;
      const s = await VS.modal({baslik: t('3B motor yüklenemedi'), govde: '<p>' + esc(t('Grafik motoru indirilemedi. İnternet bağlantınızı denetleyip yeniden deneyiniz.')) + '</p>', dugmeler: [{ad: t(VS.st.ogrenci ? 'Kapat' : 'Tasarıma dön')}, {ad: t('Yeniden dene'), tur: 'ana'}]});
      if (s === 1) return O.ac();
      VS.modSec(VS.st.ogrenci ? 'oyna' : 'tasarla');
      return;
    }
    if (VS.st.mod !== 'oyna') { yk.hidden = true; return; }
    $('#yuk-metin').textContent = t('Ortam kurulmaktadır.');
    await bekle(30);
    try {
      await W.kur(O.vaka, (p, m) => { $('#yuk-cubuk').style.width = Math.round(p * 100) + '%'; $('#yuk-metin').textContent = m; });
    } catch (e) {
      console.error(e);
      yk.hidden = true;
      await VS.modal({baslik: t('Ortam kurulamadı'), govde: '<p>' + esc(t('3B ortam hazırlanırken bir sorun oluştu. Sayfayı yenileyip yeniden deneyiniz.')) + '</p>', dugmeler: [{ad: t('Tamam'), tur: 'ana'}]});
      VS.modSec(VS.st.ogrenci ? 'oyna' : 'tasarla');
      return;
    }
    if (VS.st.mod !== 'oyna') { yk.hidden = true; return; }
    O.vaka.karakterler.forEach(k => W.ruhAyarla(k.id, O.motor.ruh(k.id)));
    O.kuruldu = true;
    yk.hidden = true;
  }
  if (VS.st.mod !== 'oyna') return;
  W.baslat();
  if (!O.basladi) brifing();
  else { hudGoster(); W.bakisYenile(); }
};
O.kapat = () => {
  W.durdur();
  sesDur();
  if (dikteY && $('#s-mik').classList.contains('dinliyor')) dikteY.stop().catch(() => {});
};
function brifing() {
  const m = O.vaka.meta;
  $('#br-ad').textContent = m.ad;
  $('#br-ornek').hidden = !m.ornek;
  const tur = VS.OLAY_TURU[m.tur] || VS.OLAY_TURU.ders, alt = (tur.alt.find(([k]) => k === m.altTur) || [])[1];
  $('#br-etiket').innerHTML = [t(alt || tur.ad), m.alan, m.konum === 'kendisi' ? t('Kendiniz olarak katılırsınız') : t('Rolünüz: {rol}', {rol: m.ogrenciRolu || t('Uzman')}), t('{n} dakika', {n: m.sureDk}),
    m.degerlendirme === 'gorev' ? t('{n} görev', {n: (m.gorevler || []).length}) : m.degerlendirme === 'yansitma' ? t('Puansız') : '']
    .filter((t, i, l) => t && l.indexOf(t) === i).map(t => `<span class="rozet duz">${esc(t)}</span>`).join('');
  $('#br-yz').hidden = !(m.yz && m.yz.kaynak && m.yz.kaynak !== 'kural');
  $('#br-metin').textContent = m.brifing || t('Ortamı inceleyiniz ve karakterlerle görüşünüz.');
  /* Benzetim ve rapor gizliliği notu: danışmanlıkta ve özet ya da öğrencide kalan raporlarda */
  const paylasim = !!(VS.st.odev || VS.st.acikOlay || (VS.st.paylasim && VS.sunucu && VS.sunucu.ben)), scorm = !!(VS.scorm && VS.scorm.etkin);
  const gNot = [m.tur === 'danismanlik' ? t('Bu görüşme bir benzetimdir; gerçek bir danışmanlık hizmeti değildir.') : '',
    m.gizlilik === 'ogrencide' ? t('Raporunuz yalnızca sizde kalır.') + (paylasim ? ' ' + t('Sunucuya yalnızca olayı tamamladığınız bilgisi gider.') : '')
      : m.gizlilik === 'ozet' && paylasim ? t('Raporunuzun özeti paylaşılır; görüşme dökümü paylaşılmaz.') : paylasim ? t('Raporunuz olayı veren öğretim elemanıyla paylaşılır.') : '',
    scorm ? t('Öğrenme yönetim sistemine yalnızca tamamlanma durumu, süre ve puan iletilir.') : '',
    VS.st.paylasim && !(VS.sunucu && VS.sunucu.ben) ? t('Giriş yapmadan oynuyorsunuz; sonucunuz adınız olmadan sayılır.') : ''].filter(Boolean).join(' ');
  $('#br-gizlilik').hidden = !gNot; $('#br-gizlilik').textContent = gNot;
  const konusmali = O.vaka.karakterler.some(c => VS.etmenTuru(c) === 'muhatap');
  $('#br-basla').textContent = t(konusmali ? 'Görüşmeye başla' : 'Olaya başla');
  $('#b-bitir').textContent = t(konusmali ? 'Görüşmeyi bitir' : 'Olayı bitir');
  $('#br-ornek').textContent = t('Kurgusal örnek olay');
  $('#br-ogrenci').value = VS.st.ogrenciAdi || '';
  const P = VS.platformDuzelt(m.platform), AD = {masaustu: t('masaüstü bilgisayar'), mobil: t('telefon ve tablet'), vr: t('sanal gerçeklik gözlüğü')};
  O.platform = dokunmatik ? 'mobil' : 'masaustu';
  /* Dil modeli desteği: öğrenci, yazdığı cümlelerin bir dil modeliyle yorumlanabileceğini görüşmeden önce öğrenir */
  $('#br-yorum').hidden = !(VS.yorum && VS.yorum.sunulur(O.vaka) && O.vaka.karakterler.some(c => VS.etmenTuru(c) === 'muhatap') && (P.konusma[O.platform] || 'ikisi') !== 'oneri');
  $('#br-platform').innerHTML = [['masaustu', t('Masaüstü')], ['mobil', t('Telefon ve tablet')], ['vr', t('Sanal gerçeklik')]].filter(([k]) => P[k])
    .map(([k, a]) => `<span class="rozet ${k === P.onerilen ? 'acc' : 'duz'}">${esc(k === P.onerilen ? t('Önerilen: {ad}', {ad: a}) : a)}</span>`).join('');
  const izin = P[O.platform];
  const liste = ['masaustu', 'mobil', 'vr'].filter(k => P[k]).map(k => AD[k]).join(', ');
  $('#br-uyari').hidden = izin && !(O.platform === 'mobil' && P.yatay && innerHeight > innerWidth);
  $('#br-uyari').textContent = !izin ? t('Bu olay şu cihazlarla deneyimlenmek üzere hazırlanmıştır: {l}.', {l: liste}) + ' ' + t(VS.st.ogrenci ? 'Lütfen uygun bir cihazla açınız.' : 'Öğretim elemanı olarak önizleyebilirsiniz.') : t('Daha rahat bir görünüm için cihazınızı yatay konuma çeviriniz.');
  $('#br-basla').disabled = !izin && !!VS.st.ogrenci;
  $('#br-y-masa').hidden = dokunmatik; $('#br-y-mobil').hidden = !dokunmatik;
  $('#br-vr-metin').textContent = t(P.vrHareket === 'isinlanma' ? 'Kumandanın tetiğine zemine bakarak bastığınızda o noktaya ışınlanırsınız.' : 'Sol kol çubuğuyla yürüyünüz.') + ' ' + t(P.vrDonus === 'adimli' ? 'Sağ kol çubuğuyla adım adım dönünüz.' : 'Sağ kol çubuğuyla dönünüz.') + ' ' + t('Konuşmak için karaktere tetikle dokunup karşınıza gelen cümlelerden birini seçiniz.');
  $('#brifing').hidden = false;
  if (W.tanitim) W.tanitim(true);
  ['#nisan', '#hedef-etiket', '#hud-alt', '#joy'].forEach(s => { $(s).hidden = true; });
  W.vrDestek().then(var_ => { $('#br-vr').hidden = !var_ || !P.vr; $('#br-y-vr').hidden = !var_ || !P.vr; });
  $('#brifing').scrollTop = 0;
  setTimeout(() => $('#br-basla').focus({preventScroll: true}), 60);
}
function basla(vrIle) {
  VS.st.ogrenciAdi = $('#br-ogrenci').value.trim();
  const P = VS.platformDuzelt(O.vaka.meta.platform);
  if (vrIle) O.platform = 'vr';
  O.konusma = P.konusma[O.platform] || 'ikisi';
  $('#v-oyna').classList.toggle('buyuk-yazi', !!P.buyukYazi);
  if (P.seslendirme && !O.ses) $('#s-ses').click();
  if (W.vrAyar) W.vrAyar({hareket: P.vrHareket, donus: P.vrDonus, durus: P.vrDurus, karartma: P.vrKarartma});
  if (vrIle) { if (W.tanitim) W.tanitim(false); } else if (W.girisUcus) W.girisUcus(1500);
  $('#brifing').hidden = true;
  O.basladi = true;
  O.baslaZaman = Date.now();
  O.motor.olcekBasla();
  if (O.vaka.meta.yaklasim) VS.depo.yaz(denemeAnahtar(), String(O.motor.deneme + 1));
  clearInterval(saatId);
  saatId = setInterval(() => { sureYaz(); olcekYaz(); if (O.aktif && O.motor.gosterge.some(g => g.tanim.dakika || g.tanim.sonra)) gostergeCiz(); if (O.akis && O.basladi && !O.bitti) O.akis.tik(); }, 1000);
  sureYaz(); olcekYaz();
  hudGoster();
  if (O.akis) O.akis.basla();
  gorevCiz();
  /* Rehber etmenlerin yönergeleri giriş uçuşundan sonra duyulur */
  O.vaka.karakterler.filter(c => VS.etmenTuru(c) === 'rehber' && c.rehber && c.rehber.yonerge).forEach((c, i) => setTimeout(() => { if (O.basladi && !O.bitti) rehberSoyle(c.id, c.rehber.yonerge); }, 1900 + i * 5000));
  if (vrIle) W.vrBaslat();
  else setTimeout(() => { const c = $('#sahne canvas'); if (c) c.focus({preventScroll: true}); }, 30);
}
function hudGoster() {
  $('#nisan').hidden = false;
  $('#joy').hidden = !dokunmatik;
  const alt = $('#hud-alt');
  alt.hidden = dokunmatik;
  if (!dokunmatik) { clearTimeout(hudGoster.z); hudGoster.z = setTimeout(() => { alt.hidden = true; }, 14000); }
}
/* Olaya özgü ölçekler: oyunda gösterilmesi istenen ölçekler üst çubukta değer ve dilim rengiyle görünür */
function olcekYaz() {
  const el = $('#hud-olcek');
  const l = O.motor && O.vaka ? O.motor.olcekDurum().filter(o => o.goster) : [];
  el.hidden = !l.length;
  if (!l.length) return;
  el.innerHTML = l.map(o => `<span class="ho ${o.ton}" title="${esc(o.ad + ': ' + o.deger + (o.dilim ? ', ' + o.dilim.ad : ''))}"><span class="ho-ad" translate="no">${esc(o.ad)}</span><span class="ho-cubuk"><i style="width:${o.deger}%"></i></span><b>${o.deger}</b></span>`).join('');
}
function sureYaz() {
  const el = $('#hud-sure');
  if (!O.vaka) return;
  const top = (O.vaka.meta.sureDk || 15) * 60;
  const gecen = O.basladi ? Math.floor((Date.now() - O.baslaZaman) / 1000) : 0;
  const kalan = top - gecen, a = Math.abs(kalan);
  el.textContent = (kalan < 0 ? '+' : '') + String(Math.floor(a / 60)).padStart(2, '0') + ':' + String(a % 60).padStart(2, '0');
  el.classList.toggle('az', kalan < 60);
  if (kalan <= 0 && !sureUyari && O.basladi && !O.bitti) { sureUyari = true; VS.tost(t('Görüşme süresi doldu. Uygun bir yerde görüşmeyi bitiriniz.'), 6000); }
}
$('#br-basla').onclick = () => basla(false);
$('#br-vr').onclick = () => basla(true);
$('#br-ogrenci').addEventListener('keydown', e => { if (e.key === 'Enter') basla(false); });

/* ---------- Hedef ve etkileşim ---------- */
W.hedefDegisti = h => {
  const et = $('#hedef-etiket'), ni = $('#nisan');
  ni.classList.toggle('hedefte', !!h);
  if (!h || !O.basladi) { et.hidden = true; return; }
  const ad = h.tur === 'k' ? (karakter(h.id) || {}).ad : nesneAdi(h.id);
  const ET = {muhatap: t('konuş'), tanik: t('izle'), edilgen: t('uygula'), rehber: t('yardım iste')};
  const eylem = h.tur === 'k' ? ET[VS.etmenTuru(karakter(h.id))] : (O.secili && O.secili !== h.id && kullanimVar(O.secili, h.id) ? t('{ad} kullan', {ad: nesneAdi(O.secili)}) : nesne(h.id) && nesneEylemleri(nesne(h.id)).length ? t('kullan') : t('incele'));
  et.innerHTML = '<b>' + esc(ad) + '</b><span class="eylem">' + (dokunmatik ? esc(t('Dokununuz: {e}', {e: eylem})) : '<kbd>E</kbd> ' + esc(eylem)) + '</span>';
  et.hidden = false;
};
W.etkilesim = h => {
  if (!O.basladi || O.bitti) return;
  if (h.tur === 'k') {
    const t = VS.etmenTuru(karakter(h.id));
    if (t === 'edilgen') eylemAc(h.id);
    else if (t === 'rehber') rehberAc(h.id);
    else if (t === 'tanik') tanikBak(h.id);
    else konus(h.id);
    return;
  }
  /* Elde bir nesne tutulurken başka bir nesneyle etkileşim: kullanma */
  if (O.secili && O.secili !== h.id && O.akis) {
    const oldu = O.akis.olay('kullan', {nesne: O.secili, hedef: h.id});
    if (oldu) { VS.tost(t('{ad} kullanıldı.', {ad: tirnakli(nesneAdi(O.secili))}), 2200); return; }
  }
  incele(h.id);
};
W.vrSecim = (i, metin) => {
  if (O.vrMod === 'eylem') { const e = (O.vrEylemler || [])[i]; W.vrGizle(); O.vrMod = null; if (e) eylemUygula(O.vrKim, e.id); return; }
  if (O.vrMod === 'rehber') { W.vrGizle(); O.vrMod = null; if (i === 0 && metin && metin !== t('İpucu kalmadı')) ipucuAl(O.vrKim); else if (i === 1) rehberSoyle(O.vrKim, karakter(O.vrKim).rehber.yonerge); return; }
  if (O.vrMod === 'incele') {
    const ne = (O.vrNesneEylem || []).find(x => x.ad === metin);
    if (ne && O.vrNesne) { const r = nesneEylemUygula(O.vrNesne, ne.id); W.vrGoster({baslik: ne.ad, metin: (r && r.sonuc) || t('Uygulandı.'), secenekler: [t('Kapat')]}); O.vrNesneEylem = []; return; }
    if (metin === t('Çantaya al') && O.vrNesne) nesneAl(O.vrNesne); W.vrGizle(); O.vrMod = null; return;
  }
  { const nid = (O.sonOneriler || [])[i] && O.sonOneriler[i].goster; if (nid) { nesneGoster(nid); return; } }
  const s = (O.sonOneriler || [])[i];
  if (!s) return;
  if (s.daha) { const S = iskeleDurumu(); S.istek++; kademeAyarla(S.kademe + 1, 'istek'); oneriCiz(); vrYenile(O.vrSonMetin || ''); return; }
  const kul = O.motor._kullanilan = O.motor._kullanilan || {};
  (kul[O.aktif] = kul[O.aktif] || new Set()).add(s.metin);
  gonder(s.metin, s.ek, s.niyet, true);
};
W.vrBitti = () => { O.vrMod = null; };

function ruhGuncelle(id) {
  const r = O.motor.ruh(id);
  W.ruhAyarla(id, r);
  if (id !== O.aktif) return;
  const b = $('#s-ruh');
  b.textContent = r.etiket; b.className = 'rozet ' + r.ton;
  b.hidden = !O.vaka.meta.gostergeler;
  gostergeCiz();
}
/* Konuşulan karakterin durumu: güven, gerginlik ve karaktere özgü göstergeler. Son turdaki değişim değerin yanında kısa süre görünür. */
function gostergeCiz() {
  const kap = $('#s-gosterge'), id = O.aktif, D = id && O.motor && O.motor.d[id];
  if (!D || kap.hidden) return;
  const l = [{ref: 'guven', ad: t('Güven'), deger: Math.round(D.guven), iyi: 'yuksek', ton: ''}, {ref: 'gerginlik', ad: t('Gerginlik'), deger: Math.round(D.gerginlik), iyi: 'dusuk', ton: ''}].concat(O.motor.gostergeDurum(id).filter(g => g.goster));
  const imza = id + '|' + l.map(g => g.ref).join(',');
  if (kap.dataset.imza !== imza) {
    kap.dataset.imza = imza; O.gostergeOnce = {};
    kap.innerHTML = l.map(g => `<div class="sg" data-g="${esc(g.ref)}"><div class="sg-ust"><span class="sg-ad" translate="no" title="${esc(g.ad)}">${esc(g.ad)}</span><span class="sg-fark" aria-hidden="true"></span><b></b></div><div class="cubuk${g.ref === 'gerginlik' ? ' r' : ''}"><i${g.ref === 'guven' ? ' id="s-g"' : g.ref === 'gerginlik' ? ' id="s-r"' : ''}></i></div></div>`).join('');
  }
  const once = O.gostergeOnce || (O.gostergeOnce = {});
  l.forEach((g, i) => {
    const s = kap.children[i], a = once[g.ref];
    if (a === g.deger) return;
    s.className = 'sg' + (g.ton ? ' ' + g.ton : '');
    s.querySelector('b').textContent = g.deger;
    s.querySelector('.cubuk i').style.width = g.deger + '%';
    s.setAttribute('role', 'img'); s.setAttribute('aria-label', g.ad + ': ' + g.deger + (g.duzey ? ', ' + g.duzey : ''));
    if (a !== undefined) {
      const f = s.querySelector('.sg-fark'), fark = g.deger - a;
      f.textContent = (fark > 0 ? '+' : '−') + Math.abs(fark);
      f.className = 'sg-fark acik ' + ((fark > 0) === (g.iyi === 'yuksek') ? 'iyi' : 'kotu');
      clearTimeout(f.z); f.z = setTimeout(() => f.classList.remove('acik'), 4500);
    }
    once[g.ref] = g.deger;
  });
}
function kisilerCiz() {
  const l = [...O.tanisilan];
  $('#s-kisiler').innerHTML = l.length > 1 ? l.map(id => `<button type="button" data-k="${esc(id)}" aria-pressed="${id === O.aktif}">${esc((karakter(id) || {}).ad)}</button>`).join('') : '';
}
/* Öğrenci kendisi olarak katıldığında (danışmanlık, oryantasyon) kriz ifadeleri gerçek destek kaynaklarına yönlendirilir */

function destekKontrol(metin) {
  if (O.vaka.meta.konum !== 'kendisi' || O.destekGosterildi || !VS.krizVar(metin, dil())) return;
  O.destekGosterildi = true;
  VS.modal({baslik: t('Yalnız değilsiniz'), govde: '<p>' + esc(t('Bu görüşme bir benzetimdir; karşınızdaki karakter gerçek bir danışman değildir. Yazdıklarınız sizin için önemliyse lütfen gerçek bir destekle konuşunuz.')) + '</p><p><b>'
    + esc(t('Acil bir durumdaysanız 112 Acil Çağrı Merkezini arayınız.')) + '</b> ' + esc(t('Üniversitenizin psikolojik danışma ve rehberlik merkezine ya da güvendiğiniz bir yakınınıza da başvurabilirsiniz.')) + '</p>',
    dugmeler: [{ad: t('Anladım'), tur: 'ana'}]});
}
/* Tanık: görüşmeye katılmaz, olanları izler */
function tanikBak(id) {
  const c = karakter(id), r = O.motor.ruh(id);
  const metin = t('{ad} görüşmeye katılmaz; olanları izler.', {ad: c.ad}) + (O.vaka.meta.gostergeler && r ? ' ' + t('Şu anki hâli: {durum}.', {durum: r.etiket.toLocaleLowerCase(yerel())}) : '');
  if (O.vrAktif()) { O.vrMod = 'incele'; W.vrGoster({baslik: c.ad, metin, secenekler: [t('Kapat')]}); return; }
  VS.tost(metin, 3200);
  if (O.akis) O.akis.olay('yaklas', {hedef: 'k:' + id});
}
/* Edilgen: öğrenci eylem seçer, etmen dönüt vermez */
function eylemAc(id) {
  const c = karakter(id);
  /* Eylemler abece sırasıyla gösterilir: tasarımdaki sıra ve tür öğrenciye ipucu vermez */
  const l = (c.eylemler || []).slice().sort((a, b) => String(a.ad).localeCompare(String(b.ad), dil()));
  if (!l.length) { VS.tost(t('{ad} için tanımlı eylem yok.', {ad: c.ad})); return; }
  const yapilan = new Set(O.motor.eylemKaydi.filter(r => r.kim === id).map(r => r.eylem));
  if (O.vrAktif()) { O.vrMod = 'eylem'; O.vrKim = id; O.vrEylemler = l.slice(0, 7); W.vrGoster({baslik: c.ad, metin: t('Uygulanacak eylemi seçiniz.'), secenekler: O.vrEylemler.map(e => e.ad)}); return; }
  const govde = document.createElement('div');
  const gd = O.vaka.meta.gostergeler ? O.motor.gostergeDurum(id).filter(g => g.goster) : [];
  govde.innerHTML = `<p class="not" style="margin-top:0">${esc(c.rol || '')}</p>${gd.length ? `<div class="eylem-gosterge">${gd.map(g => `<span>${esc(g.ad)}: <b>${esc(g.deger + ' (' + g.duzey.toLocaleLowerCase(yerel()) + ')')}</b></span>`).join('')}</div>` : ''}<div class="eylem-liste">${l.map(e => `<button type="button" class="d${yapilan.has(e.id) ? ' yapildi' : ''}" data-e="${esc(e.id)}">${esc(e.ad)}</button>`).join('')}</div>
    <p class="not">${esc(t('Seçtiğiniz eylem uygulanır. {ad} dönüt vermez; uygulama sırası raporda değerlendirilir.', {ad: c.ad}))}</p>`;
  govde.addEventListener('click', ev => { const b = ev.target.closest('[data-e]'); if (!b) return; $('#modal').hidden = true; eylemUygula(id, b.dataset.e); });
  VS.modal({baslik: t('{ad}: eylem uygula', {ad: c.ad}), govde, dugmeler: [{ad: t('Kapat')}]});
}
function eylemUygula(id, eid) {
  const r = O.motor.uygula(id, eid);
  if (!r) return;
  VS.tost(t('Uygulandı: {ad}', {ad: r.ad}), 2000);
  if (!$('#sohbet').hidden) balon('beden', '(' + r.ad + '.)');
  if (O.akis) O.akis.olay('eylem', {eylem: id + ':' + eid});
  gorevCiz();
}
/* Rehber: yönerge ve istendiğinde ipucu */
function rehberSoyle(id, metin) {
  const c = karakter(id);
  if (!c || !String(metin || '').trim()) return;
  const m = O.motor.sec(metin, 'rehber:' + id);
  altyazi(c.ad, m);
  W.konusuyor(id, Math.max(1.2, m.split(/\s+/).length * 0.33));
  if (O.ses) seslendir(m, c);
  if (!$('#sohbet').hidden) balon('sistem', c.ad + ': ' + m);
}
function rehberAc(id) {
  const c = karakter(id), R = c.rehber || {}, kalan = Math.max(0, O.motor.ipucuSiniri(id) - (O.motor.ipucuSay[id] || 0));
  if (O.vrAktif()) { O.vrMod = 'rehber'; O.vrKim = id; W.vrGoster({baslik: c.ad, metin: R.yonerge || t('Size yol gösterebilirim.'), secenekler: [kalan > 0 ? t('İpucu iste ({n})', {n: kalan}) : t('İpucu kalmadı'), t('Yönergeyi tekrarla'), t('Kapat')]}); return; }
  const govde = document.createElement('div');
  govde.innerHTML = `<p>${esc(R.yonerge || t('{ad} size yol gösterir.', {ad: c.ad}))}</p><p class="not" id="rehber-kalan">${esc(rehberKalan(kalan, R))}</p><div id="rehber-ipucu"></div>`;
  VS.modal({baslik: c.ad, govde, dugmeler: [{ad: t('Kapat')}].concat(kalan > 0 ? [{ad: t('İpucu iste'), tur: 'ana', fn: () => { ipucuAl(id, true); return false; }}] : [])});
}
const rehberKalan = (kalan, R) => kalan > 0 ? t('Kalan ipucu: {n}.', {n: kalan}) + (Number(R.ceza) ? ' ' + t('Her ipucu toplam puandan {n} puan düşürür.', {n: Number(R.ceza)}) : '') : t('İpucu kalmadı.');
function ipucuAl(id, pencere) {
  const c = karakter(id), h = O.motor.ipucuIste(id);
  if (!h) { VS.tost(t('İpucu kalmadı.')); return; }
  if (pencere) {
    const k = $('#rehber-ipucu');
    if (k) k.insertAdjacentHTML('beforeend', `<p class="rehber-ipucu">${esc(h.metin)}</p>`);
    const n = $('#rehber-kalan'); if (n) n.textContent = rehberKalan(h.kalan, c.rehber || {});
    const b = [...document.querySelectorAll('#modal-dugme button')].find(x => x.textContent === t('İpucu iste'));
    if (b && !h.kalan) b.remove();
  }
  rehberSoyle(id, h.metin);
  if (O.akis) O.akis.olay('yardim', {karakter: id});
  gorevCiz();
}
/* Görev listesi: oryantasyon gibi olaylarda ekranda görünür ve kendiliğinden işaretlenir */
function gorevCiz() {
  const k = $('#gorev-hud');
  if (!k || !O.motor) return;
  const y = O.vaka.meta.yaklasim, yl = y && y.goster ? O.motor.yaklasimAdimlari({elde: O.canta || []}).filter(a => !a.olumsuz) : [];
  const l = O.vaka.meta.degerlendirme === 'gorev' ? O.motor.gorevler({elde: O.canta || []}) : yl;
  k.hidden = !l.length || !O.basladi;
  if (!l.length) return;
  const once = new Set([...k.querySelectorAll('li.tamam')].map(x => x.dataset.g));
  const baslik = l === yl ? y.ad : t('Görevler');
  k.classList.toggle('yaklasim', l === yl);
  /* Telefonda liste kapalı başlar; başlığa dokunulunca açılır. Yeni tamamlanan görev kapalıyken de kısa süre görünür. */
  const acik = O.gorevAcik ?? !VS.ekran.telefon();
  k.classList.toggle('kapali', !acik);
  k.innerHTML = `<button type="button" class="gh-bas" aria-expanded="${acik}"><b>${esc(baslik)} <span>${l.filter(g => g.tamam).length} / ${l.length}</span></b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><ol>${l.map(g => `<li data-g="${esc(g.id)}" class="${g.tamam ? 'tamam' : ''}${g.tamam && !once.has(g.id) ? ' g-yeni' : ''}"><span>${esc(g.ad)}${g.hedef ? ` <small>(${esc(t('şu an {d}', {d: g.hedef.birim === '%' ? VS.yuzde(g.hedef.deger) : g.hedef.deger}))})</small>` : ''}</span></li>`).join('')}</ol>`;
  if (k.querySelector('.g-yeni')) { clearTimeout(gorevCiz.z); gorevCiz.z = setTimeout(() => { for (const x of k.querySelectorAll('.g-yeni')) x.classList.remove('g-yeni'); }, 4200); }
}
$('#gorev-hud').addEventListener('click', e => { if (!e.target.closest('.gh-bas')) return; O.gorevAcik = $('#gorev-hud').classList.contains('kapali'); gorevCiz(); });
/* Brifingdeki yatay ekran önerisi, telefon çevrildiğinde kalkar */
addEventListener('odak-ekran', () => {
  if ($('#brifing').hidden || !O.vaka) return;
  const P = VS.platformDuzelt(O.vaka.meta.platform); if (P[O.platform] && O.platform === 'mobil') $('#br-uyari').hidden = !(P.yatay && innerHeight > innerWidth);
});
function konus(id) {
  const c = karakter(id);
  if (!c || VS.etmenTuru(c) !== 'muhatap') return;
  if (O.aktif && O.aktif !== id) W.birak(O.aktif);
  O.aktif = id; W.odak = id;
  W.yuzunuDon(id);
  if (VS.ekran.telefon() && !O.vrAktif() && W.yuzuneBak) W.yuzuneBak(id);
  $('#sohbet').hidden = false;
  $('#hud-alt').hidden = true;
  $('#s-ad').textContent = c.ad;
  $('#s-rol').textContent = c.rol || '';
  $('#s-gosterge').hidden = !O.vaka.meta.gostergeler;
  $('#s-gosterge').dataset.imza = '';
  ruhGuncelle(id);
  const yeni = !O.tanisilan.has(id);
  O.tanisilan.add(id);
  kisilerCiz();
  oneriCiz();
  gosterDugme();
  if (O.akis) setTimeout(() => O.akis.olay('konus', {karakter: id}), yeni ? 1400 : 200);
  if (VS.yorum && O.konusma !== 'oneri' && !O.vrAktif()) VS.yorum.isit(O, id);
  yorumDugme();
  if (yeni) {
    const satir = O.motor.tanis(id);
    (O.acilis = O.acilis || {})[id] = satir.filter(s => s.tur !== 'beden').map(s => s.metin).join(' ');
    setTimeout(gorevCiz, 0);
    O.mesgul = true;
    (async () => {
      for (const s of satir) await satirGoster(s, 500);
      O.mesgul = false;
      vrYenile(satir.length ? satir[satir.length - 1].metin : '');
      /* Karşılama sürerken seçilen ya da yazılan cümle karşılama bitince gönderilir */
      const sonraki = O.sira && O.sira.shift();
      if (sonraki && sonraki[2] === O.aktif && !O.bitti) gonder(sonraki[0], sonraki[1], sonraki[3], sonraki[4]);
      else { if (O.sira) O.sira.length = 0; if (O.aktif === id) oneriCiz(); }
    })();
  } else {
    balon('sistem', t('{ad} ile görüşme sürmektedir.', {ad: c.ad}));
    vrYenile('');
  }
  if (!dokunmatik && O.konusma !== 'oneri') setTimeout(() => $('#s-girdi').focus(), 40);
}
/* Atölyede tanımlanan nesne eylemleri: öğrenci uygular, nesne dönüt verir ve durumu değişebilir */
function nesneTanimi(n) { return (O.vaka.ozelNesneler || []).find(o => o.id === n.tip) || null; }
/* Eylemler alfabetik sırayla sunulur; tanımlandıkları sıra beklenen uygulama sırasını açığa vurmaz */
function nesneEylemleri(n) { const t = (O.vaka.ozelNesneler || []).find(o => o.id === n.tip); return (((t || {}).etkilesim || {}).eylemler || []).slice().sort((a, b) => a.ad.localeCompare(b.ad, dil())); }
function nesneEylemUygula(nid, eid) {
  const r = O.motor.nesneEylem(nid, eid);
  if (!r) return null;
  if (r.durum === 'gizle') W.nesneGorunur(nid, false); else if (r.durum) W.nesneDurum(nid, r.durum);
  if (!$('#sohbet').hidden) balon('beden', '(' + r.ad + '.)');
  if (O.akis) O.akis.olay('nesne_eylem', {ref: nid + ':' + eid, nesne: nid});
  gorevCiz();
  return r;
}
function nesneEylemKutusu(nid, eyl) {
  const d = document.createElement('div'), yapilan = new Set(O.motor.nesneKaydi.filter(r => r.nesne === nid).map(r => r.eylem));
  d.className = 'nesne-eylem';
  d.innerHTML = `<p class="not">${esc(t('Uygulayabileceğiniz eylemler'))}</p><div class="eylem-liste">${eyl.map(e => `<button type="button" class="d${yapilan.has(e.id) ? ' yapildi' : ''}" data-ne="${esc(e.id)}">${esc(e.ad)}</button>`).join('')}</div><div class="nesne-sonuc" aria-live="polite"></div>`;
  d.addEventListener('click', ev => {
    const b = ev.target.closest('[data-ne]');
    if (!b) return;
    const r = nesneEylemUygula(nid, b.dataset.ne);
    if (!r) return;
    b.classList.add('yapildi');
    const p = document.createElement('p'); p.className = 'rehber-ipucu'; p.textContent = r.sonuc || t('{ad} uygulandı.', {ad: r.ad});
    d.querySelector('.nesne-sonuc').appendChild(p);
  });
  return d;
}
async function incele(nid) {
  const n = nesne(nid);
  if (!n) return;
  const k = VS.tur(n.tip);
  const ip = n.ipucu && n.ipucu.acik ? n.ipucu : null;
  const alinir = !!n.tasinir && !O.canta.includes(nid);
  const dugmeler = alinir ? [{ad: t('Kapat')}, {ad: t('Çantaya al'), tur: 'ana'}] : [{ad: t('Kapat'), tur: 'ana'}];
  const eyl = nesneEylemleri(n);
  O.vrNesneEylem = eyl.slice(0, 5);
  if (ip) {
    const yeni = O.motor.ipucuBul(nid);
    if (yeni) setTimeout(gorevCiz, 0);
    ipucuSayac(Object.keys(O.motor.ipucu).length);
    if (W.vrGoster && O.vrAktif()) { O.vrMod = 'incele'; O.vrNesne = nid; W.vrGoster({baslik: ip.baslik || n.ad || t(k.ad), metin: ip.aciklama, secenekler: O.vrNesneEylem.map(e => e.ad).concat(alinir ? [t('Çantaya al'), t('Kapat')] : [t('Kapat')])}); if (O.akis) O.akis.olay('incele', {nesne: nid}); return; }
    const a = ip.gorsel && VS.varlik(ip.gorsel);
    const kap = document.createElement('div');
    if (a) { const im = document.createElement('img'); im.src = a.veri; im.alt = ''; kap.appendChild(im); }
    const p = document.createElement('p'); p.textContent = ip.aciklama || t('Dikkat çekici bir ayrıntı.'); kap.appendChild(p);
    if (!yeni) { const q = document.createElement('p'); q.className = 'not'; q.textContent = t('Bu ayrıntıyı daha önce incelediniz.'); kap.appendChild(q); }
    if (alinir) { const q = document.createElement('p'); q.className = 'not'; q.textContent = t('Bu nesneyi alıp bir karaktere gösterebilir ya da başka bir nesnede kullanabilirsiniz.'); kap.appendChild(q); }
    if (eyl.length) kap.appendChild(nesneEylemKutusu(nid, eyl));
    const s = await VS.modal({baslik: ip.baslik || n.ad || t(k.ad), govde: kap, dugmeler});
    if (alinir && s === 1) nesneAl(nid);
  } else {
    if (O.vrAktif()) { O.vrMod = 'incele'; O.vrNesne = nid; W.vrGoster({baslik: n.ad || t(k.ad), metin: t(eyl.length ? 'Uygulanacak eylemi seçiniz.' : alinir ? 'Bu nesneyi alabilirsiniz.' : 'Dikkat çekici bir ayrıntı bulunmamaktadır.'), secenekler: O.vrNesneEylem.map(e => e.ad).concat(alinir ? [t('Çantaya al'), t('Kapat')] : [t('Kapat')])}); if (O.akis) O.akis.olay('incele', {nesne: nid}); return; }
    const kap = document.createElement('div');
    kap.innerHTML = alinir ? '<p>' + esc(t('Bu nesneyi alıp bir karaktere gösterebilir ya da başka bir nesnede kullanabilirsiniz.')) + '</p>' : eyl.length ? '' : '<p>' + esc(t('Dikkat çekici bir ayrıntı bulunmamaktadır.')) + '</p>';
    if (eyl.length) kap.appendChild(nesneEylemKutusu(nid, eyl));
    const s = await VS.modal({baslik: n.ad || (nesneTanimi(n) ? nesneTanimi(n).ad : t(k.ad)), govde: kap, dugmeler});
    if (alinir && s === 1) nesneAl(nid);
  }
  if (O.akis) O.akis.olay('incele', {nesne: nid});
  const c = $('#sahne canvas'); if (c) c.focus({preventScroll: true});
}
O.vrAktif = () => !!(W.vrAcik && W.vrAcik());
O.konus = id => konus(id);
function ipucuSayac(n) { $('#hud-ipucu').innerHTML = '<span class="uzun">' + esc(t('İncelenen ipucu:')) + '</span><span class="kisa">' + esc(t('İpucu:')) + '</span> ' + n; }

/* ---------- Mesajlaşma ---------- */
function balon(tur, metin, kim) {
  const d = document.createElement('div');
  d.className = 'bl ' + ({ben: 'ben', soz: 'o', araya: 'o araya', beden: 'beden', sistem: 'sistem'}[tur] || 'o');
  if (kim) { const b = document.createElement('b'); b.textContent = kim; d.appendChild(b); }
  d.appendChild(document.createTextNode(metin));
  const a = $('#s-akis');
  a.appendChild(d);
  a.scrollTop = a.scrollHeight;
  return d;
}
function yaziyorGoster() {
  const a = $('#s-akis'), yz = document.createElement('div');
  yz.className = 'yaziyor'; yz.innerHTML = '<i></i><i></i><i></i>';
  a.appendChild(yz); a.scrollTop = a.scrollHeight;
  return yz;
}
/* onceden: yanıttan önce zaten beklenen süre (dil modelinin yorumu); yazıyor göstergesi bu süre kadar kısalır */
async function satirGoster(s, gecikme, onceden = 0) {
  const yz = s.tur !== 'beden' ? yaziyorGoster() : null;
  await bekle(s.tur === 'beden' ? 250 : Math.max(150, Math.min(1700, gecikme + s.metin.length * 14) - onceden));
  if (yz) yz.remove();
  const c = karakter(s.kim);
  const ad = s.tur === 'araya' || s.kim !== O.aktif ? (c ? c.ad : '') : '';
  balon(s.tur, s.metin, ad);
  if (s.tur !== 'beden') {
    W.konusuyor(s.kim, Math.max(1.2, s.metin.split(/\s+/).length * 0.33));
    if (O.ses) seslendir(s.metin, c);
  }
}
/* Dil modeline bağlam olarak verilen son satırlar: karakterin karşılaması, öğrencinin cümleleri ve karakterin yanıtları */
function yorumGecmis(id) {
  const l = [];
  if (O.acilis && O.acilis[id]) l.push({kim: 'kar', metin: O.acilis[id]});
  for (const k of O.motor.kayit) {
    if (k.kime !== id || k.eylem) continue;
    l.push({kim: 'ogr', metin: k.metin});
    const y = (k.satirlar || []).filter(s => s.kim === id && s.tur === 'soz').map(s => s.metin).join(' ');
    if (y) l.push({kim: 'kar', metin: y});
  }
  return l.slice(-4);
}
async function gonder(metin, ek = '', niyet = null, oneri = false) {
  metin = String(metin || '').trim();
  if (!metin || !O.aktif || O.bitti) return;
  if (O.mesgul) {
    /* Karakter yanıt verirken yazılan cümle sıraya alınır ve yanıt bitince gönderilir */
    (O.sira = O.sira || []).push([metin, ek, O.aktif, niyet, oneri]);
    const g0 = $('#s-girdi'); g0.value = ''; boyutla();
    return;
  }
  if (dikteY && $('#s-mik').classList.contains('dinliyor')) { try { await dikteY.stop(); } catch (e) { /* yok */ } }
  if (tanima) try { tanima.stop(); } catch (e) { /* yok */ }
  const g = $('#s-girdi');
  g.value = ''; boyutla(); dikteTaban = '';
  balon('ben', metin);
  destekKontrol(metin);
  O.mesgul = true;
  const id = O.aktif;
  /* Dil modeli desteği: yazılan cümleyi motor tanıyamadığında (ya da öğretim elemanı istediyse her yazılan cümlede) dil modeli cümlenin
     yöneldiği konu, bilgi ya da hazır cümleyle iletişim türünü seçer; yanıtı ve puanları motor belirler. Model yanıt vermezse motor sürdürür. */
  let yorum = null, beklendi = 0;
  if (!niyet && !oneri && !ek && VS.yorum && VS.yorum.etkin(O.vaka)) {
    const tn = O.motor.tani(id, metin);
    /* Kısa onay, takip sorusu ve sözlükten tanınan görüş, duygu ya da destek cümlesi motorun konuşma durumuyla yanıtlanır; modele gönderilmez */
    if (VS.yorum.kip(O.vaka) === 'her' ? !['kisa', 'yazi', 'tekrar', 'surdurme', 'eylem'].includes(tn.neden) : !tn.emin) {
      const yz = yaziyorGoster(), t0 = performance.now();
      const y = await VS.yorum.iste(O, id, metin, tn, yorumGecmis(id));
      beklendi = performance.now() - t0;
      yz.remove();
      if (y) { niyet = y.niyet || null; yorum = y.yorum; }
    }
  }
  const once = acikBilgiler(), konuOnce = Object.keys((O.motor.d[id] || {}).konuVer || {}).length;
  const r = O.motor.isle(id, ek ? metin + ' ' + ek : metin, niyet, yorum);
  r.metin = metin;
  if (oneri) r.oneri = true;
  /* Yazılan cümle bir hazır cümleye benzetildiyse o cümle de söylenmiş sayılır ve öneri listesinden çıkar */
  if (r.benzer && r.benzer.metin) { const kul = O.motor._kullanilan = O.motor._kullanilan || {}; (kul[id] = kul[id] || new Set()).add(r.benzer.metin); }
  iskeleIsle(id, r, oneri, Object.keys((O.motor.d[id] || {}).konuVer || {}).length > konuOnce);
  for (const [i, s] of r.satirlar.entries()) await satirGoster(s, 450, i ? 0 : beklendi);
  O.vaka.karakterler.forEach(k => ruhGuncelle(k.id));
  O.motor.degisenAl();
  O.mesgul = false;
  gorevCiz();
  if (O.akis) {
    O.akis.olay('soz', {karakter: id, metin});
    if (r.kod && r.kod.length) O.akis.olay('davranis', {karakter: id, kod: r.kod, metin});
    for (const b of acikBilgiler()) if (!once.includes(b)) O.akis.olay('bilgi', {bilgi: b});
    O.akis.esikKontrol();
  }
  oneriCiz();
  vrYenile(r.satirlar.filter(s => s.tur !== 'beden').map(s => s.metin).join(' '));
  const sonraki = O.sira && O.sira.shift();
  if (sonraki && sonraki[2] === O.aktif && !O.bitti) gonder(sonraki[0], sonraki[1], sonraki[3], sonraki[4]);
  else if (O.sira) O.sira.length = 0;
}
function boyutla() { const g = $('#s-girdi'); g.style.height = 'auto'; g.style.height = Math.min(132, g.scrollHeight + 2) + 'px'; }
$('#s-girdi').addEventListener('input', () => { boyutla(); bekleKur(); });
$('#s-girdi').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); gonder($('#s-girdi').value); }
  if (e.key === 'Escape') { e.preventDefault(); sohbetKapat(); }
});
$('#s-form').addEventListener('submit', e => { e.preventDefault(); gonder($('#s-girdi').value); });
function sohbetKapat() {
  if (O.aktif) W.birak(O.aktif);
  clearTimeout(bekleId);
  O.aktif = null; W.odak = null;
  $('#sohbet').hidden = true;
  const c = $('#sahne canvas'); if (c) c.focus({preventScroll: true});
}
$('#s-kapat').onclick = sohbetKapat;
$('#s-kisiler').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) konus(b.dataset.k); });
document.addEventListener('keydown', e => {
  if (VS.st.mod !== 'oyna' || e.key !== 'Escape' || !$('#modal').hidden || (VS.bilgiAcikMi && VS.bilgiAcikMi())) return;
  if (!$('#sohbet').hidden) sohbetKapat();
});

/* ---------- Hazır cümle önerileri: olayın dilinde kurulur ---------- */
/* Olaya özgü cümleler konuşmanın durumuna göre süzülür: selam bir kez, açılmış bilginin sorusu gösterilmez,
   ipucuna dayanan cümle ipucu bulununca, özet ve plan cümleleri ilgili bilgi açılınca görünür; kullanılan cümle listeden çıkar */
function ozelOneriler(c, D) {
  const kul = (O.motor._kullanilan = O.motor._kullanilan || {})[c.id] || new Set();
  const konusuldu = x => Object.keys(D.konuVer || {}).some(k => k.startsWith(x + ':'));
  const ust = [], orta = [], neg = [], kap = [];
  for (const s of c.cumleler) {
    const metin = String((s && s.metin) || '').trim();
    if (!metin || kul.has(metin)) continue;
    const n = s.ipucu ? nesne(s.ipucu) : null, b = s.bilgi ? (c.bilgiler || []).find(x => x.id === s.bilgi) : null, k = s.konu ? (c.konular || []).find(x => x.id === s.konu) : null;
    /* Olay sonradan düzenlenip dayandığı bilgi, konu ya da ipucu kaldırılmışsa cümle önerilmez */
    const sonra = VS.cumleSonra(s);
    if ((s.ipucu && !n) || (s.bilgi && !b) || (s.konu && !k) || sonra.some(x => !(c.bilgiler || []).some(y => y.id === x))) continue;
    if (s.tur === 'selam' && D.selam) continue;
    if (s.bilgi && D.acilan[s.bilgi]) continue;
    if (s.ipucu && !O.motor.ipucu[s.ipucu]) continue;
    if (sonra.some(x => !D.acilan[x])) continue;
    if (s.konu && konusuldu(s.konu)) continue;
    /* Gizli ek, ipucuna yapılan atfın tanınması içindir; hedeflenen bilgi ya da konu, cümlenin amacı (niyet) ile iletilir */
    const ek = s.ek !== undefined ? String(s.ek) : (n && n.ipucu ? ilk(n.ipucu.anahtar) : '');
    const o = {metin, ek, niyet: VS.cumleNiyeti(s), olumsuz: !!s.olumsuz, kapanis: !!s.kapanis || s.tur === 'kapanis', tur: s.tur || (s.bilgi ? 'bilgi' : s.konu ? 'konu' : ''), ipucu: !!s.ipucu};
    (o.olumsuz ? neg : o.kapanis ? kap : (s.tur === 'selam' || s.ipucu || sonra.length) ? ust : orta).push(o);
  }
  return [...ust, ...orta].slice(0, 7).concat(neg.slice(0, 2), kap.slice(0, 1));
}
function oneriler(id) {
  const c = karakter(id), D = O.motor.d[id];
  if (!c) return [];
  if (Array.isArray(c.cumleler) && c.cumleler.length) return ozelOneriler(c, D);
  const sen = c.uslup === 'genc', f = (a, b) => t(sen ? a : b);
  const d = dil(), rol0 = O.vaka.meta.ogrenciRolu || VS.varsayilanRol(d), rol = d === 'de' ? rol0 : rol0.toLocaleLowerCase(yerel());
  const l = [];
  /* Öğrenci kendisi olarak katılıyorsa (danışmanlık, oryantasyon) öğrencinin bakışından cümleler */
  if (O.vaka.meta.konum === 'kendisi') {
    if (!D.selam) l.push({metin: t('Merhaba, size bir konuda danışmak istiyorum.'), tur: 'selam'});
    for (const k of c.konular.slice(0, 3)) l.push({metin: t('{ad} hakkında bilgi verebilir misiniz?', {ad: icinde(k.ad)}), ek: ilk(k.anahtar), tur: 'konu'});
    for (const b of c.bilgiler.filter(x => !D.acilan[x.id]).slice(0, 2)) l.push({metin: t('Bilmem gereken başka bir şey var mı?'), ek: ilk(b.anahtar), tur: 'bilgi'});
    l.push({metin: t('Bunu biraz daha açıklar mısınız?'), tur: 'acik'});
    l.push({metin: t('Teşekkür ederim, çok yardımcı oldunuz. İyi günler.'), kapanis: true});
    return l.filter((x, i, a) => a.findIndex(y => y.metin === x.metin) === i);
  }
  if (!D.selam) l.push({metin: t('Merhaba, ben {rol}. Biraz konuşabilir miyiz?', {rol}), tur: 'selam'});
  l.push({metin: t('Burada konuştuklarımız aramızda kalacak.'), tur: 'gizlilik'});
  l.push({metin: f('Son zamanlarda neler oluyor, biraz anlatır mısın?', 'Son zamanlarda neler oluyor, biraz anlatır mısınız?'), tur: 'acik'});
  for (const k of c.konular.slice(0, 2)) l.push({metin: t(sen ? '{ad} hakkında biraz anlatır mısın?' : '{ad} hakkında biraz anlatır mısınız?', {ad: d === 'tr' ? k.ad : icinde(k.ad)}), ek: ilk(k.anahtar), tur: 'konu'});
  for (const nid of Object.keys(O.motor.ipucu)) {
    const n = nesne(nid);
    if (!n || !n.ipucu) continue;
    const b = c.bilgiler.find(x => (x.ipucu || []).includes(nid) && !D.acilan[x.id]);
    if (!b) continue;
    const ad = n.ipucu.baslik ? (d === 'tr' ? n.ipucu.baslik : icinde(n.ipucu.baslik)) : '';
    const metin = ad ? t(sen ? '{ad} dikkatimi çekti. Bunu biraz anlatır mısın?' : '{ad} dikkatimi çekti. Bunu biraz anlatır mısınız?', {ad}) : t(sen ? 'Bu dikkatimi çekti. Bunu biraz anlatır mısın?' : 'Bu dikkatimi çekti. Bunu biraz anlatır mısınız?');
    l.push({metin, ek: ilk(n.ipucu.anahtar) + ' ' + ilk(b.anahtar), olumsuz: false, tur: 'bilgi', ipucu: true});
    if (l.length > 6) break;
  }
  l.push({metin: f('Anladığım kadarıyla bu durum seni epey zorluyor.', 'Anladığım kadarıyla bu durum sizi epey zorluyor.'), tur: 'empati'});
  l.push({metin: f('Neden bunu daha önce söylemedin?', 'Neden bunu daha önce söylemediniz?'), olumsuz: true});
  l.push({metin: f('Hemen bir çözüm bulmalısın.', 'Hemen bir çözüm bulmalısınız.'), olumsuz: true});
  l.push({metin: f('Paylaştığın için teşekkür ederim, görüşmek üzere.', 'Paylaştığınız için teşekkür ederim, görüşmek üzere.'), kapanis: true});
  return l;
}
const oneriAcik = () => O.konusma ? O.konusma !== 'yazi' : !!O.vaka.meta.oneriler;

/* ---------- Kademeli öneri desteği ----------
   Öğrenci hem yazarak hem hazır cümlelerle konuşabiliyorsa öneriler baştan bütünüyle gösterilmez. Destek, koşullu öğretim
   kuralına göre ayarlanır: öğrenci zorlandığında bir kademe artar, kendi cümleleriyle ilerlediğinde bir kademe azalır
   (Wood, Wood ve Middleton 1978; koşulluluk ve desteğin azaltılması: van de Pol, Volman ve Beishuizen 2010; Collins, Brown ve
   Holum 1991). Kademeler: 0 yalnızca "Öneri iste" düğmesi, 1 konuşmanın durumuna göre seçilen strateji ipucu, 2 ipucuna uygun
   iki örnek cümle, 3 bütün öneriler. */
/* Yalnızca hazır cümlelerle konuşulan durumlarda (sanal gerçeklik gözlüğü ya da "Hazır cümlelerle" konuşma) öğrenci yazamaz; bu yüzden
   en alt kademede de birkaç seçenek görünür: 0 üç seçenek (biri kaçınılması gereken bir söz), 1 strateji ipucu ve üç seçenek,
   2 beş seçenek, 3 bütün öneriler. */
const secmeli = () => O.konusma === 'oneri' || !!(O.vrAktif && O.vrAktif());
const kademeli = () => (O.vaka.meta.oneriKademe || 'kademeli') !== 'acik' && (O.konusma === 'ikisi' || secmeli());
let bekleId = 0;
const iskeleDurumu = () => O.iskele || (O.iskele = {kademe: 0, zor: 0, iyi: 0, durgun: 0, enCok: 0, istek: 0, secilen: 0, yazilan: 0, gecmis: [], son: null});
function kademeAyarla(k, neden) {
  const S = iskeleDurumu(), y = Math.max(0, Math.min(3, k));
  S.zor = 0; S.iyi = 0;
  if (y === S.kademe) return;
  S.kademe = y; S.enCok = Math.max(S.enCok, y);
  if (S.gecmis.length < 80) S.gecmis.push({saniye: O.basladi ? Math.round((Date.now() - O.baslaZaman) / 1000) : 0, kademe: y, neden});
}
/* Her turdan sonra zorlanma ve ilerleme işaretleri toplanır. Önerilen cümleyle sağlanan ilerleme desteği azaltmaz. */
function iskeleIsle(id, r, oneri, yeniKonu) {
  const S = iskeleDurumu();
  if (oneri) S.secilen++; else S.yazilan++;
  if (!kademeli()) return;
  /* Yalnızca seçerek konuşulduğunda seçim öğrencinin kendi kararıdır; ilerleme desteği bu durumda da azaltır */
  const kendi = !oneri || secmeli();
  const kod = new Set(r.kod || []), D = O.motor.d[id] || {};
  S.son = {id, kod: [...kod], eslesme: r.eslesme};
  let zor = 0, iyi = 0;
  if (r.eslesme === 'eslesmedi') zor += 2;
  if (kod.has('yargi') || kod.has('suclayici_soru')) zor += 2;
  zor += Math.min(2, ['erken_tavsiye', 'coklu_soru', 'seri_kapali', 'jargon', 'tekrar'].filter(k => kod.has(k)).length);
  if (['kacamak', 'cekince', 'israr'].includes(r.eslesme)) zor += 1;
  if (r.dg <= -5) zor += 1;
  if (r.eslesme === 'devam' && (D.devamSeri || 0) >= 2) zor += 1;
  /* Durgunluk: hata içermeyen ama yeni bilgi, konu ya da ima getirmeyen art arda turlar (selamlaşma ve gizlilik güvencesi sayılmaz) */
  const ilerledi = !!r.acilan || yeniKonu || ['ima', 'hazir', 'bilgi_devam'].includes(r.eslesme);
  S.durgun = ilerledi || zor || kod.has('selam') || kod.has('gizlilik') ? 0 : S.durgun + 1;
  if (S.durgun >= 4) { zor += 1; S.durgun = 0; }
  if (kendi && !zor) {
    if (r.acilan) iyi = 2;
    else if (yeniKonu || ['ima', 'bilgi_devam'].includes(r.eslesme)) iyi = 1;
    else if (r.dg > 0 && ['empati', 'acik_soru', 'ozet', 'onay', 'gizlilik', 'isbirligi', 'destek'].some(k => kod.has(k))) iyi = 1;
  }
  if (zor) { S.zor += zor; S.iyi = 0; }
  if (iyi) { S.iyi += iyi; S.zor = 0; }
  if (S.zor >= 2) kademeAyarla(S.kademe + 1, 'zorlanma');
  else if (S.iyi >= 2) kademeAyarla(S.kademe - 1, 'ilerleme');
}
/* Strateji ipucu: son turdaki davranışa ve karakterin durumuna göre tek bir yönlendirme */
function iskeleIpucu(id) {
  const c = karakter(id), D = O.motor.d[id], S = iskeleDurumu();
  if (!c || !D) return null;
  const kendisi = O.vaka.meta.konum === 'kendisi', son = S.son && S.son.id === id ? S.son : {kod: []}, kod = new Set(son.kod);
  const ip = (k, m) => ({k, m});
  const acik = (c.bilgiler || []).filter(b => !D.acilan[b.id]);
  if (kod.has('yargi') || kod.has('suclayici_soru')) return ip('yargi', t('Yargılayan ya da suçlayan ifadeler yerine durumu anlamaya yönelik bir soru sorunuz.'));
  if (kod.has('jargon')) return ip('dil', t('Teknik terimler yerine gündelik bir dil kullanınız.'));
  if (kod.has('erken_tavsiye')) return ip('dinle', t('Öneride bulunmadan önce yaşananları dinleyiniz.'));
  if (kod.has('coklu_soru')) return ip('tek', t('Her seferinde tek bir soru sorunuz.'));
  if (!D.selam) return ip('selam', kendisi ? t('Kendinizi tanıtarak ne için geldiğinizi belirtebilirsiniz.') : t('Kendinizi tanıtarak ve görüşmenin amacını belirterek başlayabilirsiniz.'));
  if (kod.has('seri_kapali') || kod.has('kapali_soru')) return ip('acik', t('Evet ya da hayır ile yanıtlanan sorular yerine açık uçlu bir soru deneyiniz.'));
  if (kod.has('tekrar')) return ip('konu', t('Aynı soruyu yinelemek yerine henüz konuşulmamış bir konuya geçiniz.'));
  if (son.eslesme === 'eslesmedi') return ip('konu', t('Olaydaki somut bir konu ya da durum hakkında kısa ve açık bir soru sorunuz.'));
  if (!kendisi && acik.length && (son.eslesme === 'kacamak' || D.guven < 40 || D.gerginlik >= 65)) return ip('guven', t('Güven henüz düşük. Duygularını anladığınızı gösteren ya da gizlilik güvencesi veren bir cümle kurabilirsiniz.'));
  if (acik.some(b => (b.ipucu || []).some(n => O.motor.ipucu[n]))) return ip('ipucu', t('Ortamda bulduğunuz ipucuna değinerek soru sorabilirsiniz.'));
  if (!acik.length) return ip('kapanis', kendisi ? t('Teşekkür ederek görüşmeyi kapatabilirsiniz.') : t('Konuşulanları özetleyip görüşmeyi uygun biçimde kapatabilirsiniz.'));
  /* Konuşulmamış konu kalmadıysa ya da görüşme birkaç turdur ilerlemiyorsa ortamdaki ipuçlarına yönlendirilir */
  const konusulmamis = (c.konular || []).some(k => !Object.keys(D.konuVer || {}).some(x => x.startsWith(k.id + ':')));
  if (acik.some(b => (b.ipucu || []).length) && (!konusulmamis || S.durgun >= 2)) return ip('ortam', t('Ortamı incelemek yeni sorular için ipucu verebilir.'));
  return ip('konu', kendisi ? t('Henüz sormadığınız bir konuyu sorabilirsiniz.') : t('Henüz konuşulmamış bir konuyu açık uçlu bir soruyla açmayı deneyiniz.'));
}
/* İkinci kademede ipucuyla uyumlu iki örnek cümle; olumsuz örnekler bu kademede gösterilmez */
const ISKELE_TUR = {selam: ['selam', 'gizlilik'], guven: ['empati', 'gizlilik', 'onay'], yargi: ['empati', 'acik', 'konu'], acik: ['acik', 'konu', 'bilgi'], konu: ['konu', 'bilgi', 'acik'],
  dil: ['acik', 'konu', 'empati'], dinle: ['empati', 'acik', 'konu'], tek: ['acik', 'konu', 'bilgi'], ipucu: [], ortam: ['konu', 'bilgi', 'acik'], kapanis: ['ozet', 'plan', 'kapanis']};
function ipucuSirasi(l, ipc, D) {
  const k = ipc ? ipc.k : 'konu', sira = ISKELE_TUR[k] || [];
  const aday = l.filter(s => !s.olumsuz && (!s.kapanis || k === 'kapanis'));
  const puan = s => k === 'ipucu' ? (s.ipucu ? 0 : 9) : (sira.indexOf(s.kapanis ? 'kapanis' : s.tur) + 1 || 9);
  const sirali = aday.map((s, i) => [s, puan(s), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
  /* Henüz selamlaşılmadıysa selam cümlesi örneklerden biri olarak kalır */
  const selam = D && !D.selam ? aday.find(s => s.tur === 'selam') : null;
  return selam ? [selam].concat(sirali.filter(s => s !== selam)) : sirali;
}
const ikiOneri = (l, ipc, D) => ipucuSirasi(l, ipc, D).slice(0, 2);
/* Aynı turda yeniden çizimde seçeneklerin yeri değişmesin diye turun ve karakterin kimliğinden türetilen sabit bir sayı kullanılır */
const sabitSayi = (anahtar, n) => { let h = 2166136261; for (const ch of String(anahtar)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return n > 0 ? h % n : 0; };
/* Seçmeli kademe: ipucuna uygun iki (2. kademede dört) seçeneğe, varsa kaçınılması gereken bir söz karışır */
function secmeliListe(l, ipc, D, k) {
  if (k >= 3) return l.slice();
  const iyi = ipucuSirasi(l, ipc, D).slice(0, k >= 2 ? 4 : 2), neg = l.filter(s => s.olumsuz);
  if (!neg.length) return ipucuSirasi(l, ipc, D).slice(0, k >= 2 ? 5 : 3);
  const tur = O.motor.kayit.length + ':' + O.aktif;
  iyi.splice(sabitSayi(tur + ':y', iyi.length + 1), 0, neg[sabitSayi(tur + ':n', neg.length)]);
  return iyi;
}
/* Öğrenci uzun süre bir şey yazmazsa yalnızca strateji ipucu görünür; örnek cümleler zorlanma ya da istek gerektirir */
function bekleKur() {
  clearTimeout(bekleId);
  if (!O.aktif || O.bitti || !kademeli() || iskeleDurumu().kademe > 0) return;
  bekleId = setTimeout(() => {
    if (!O.aktif || O.bitti || O.mesgul || !kademeli() || $('#sohbet').hidden || document.hidden) return;
    if ($('#s-girdi').value.trim()) { bekleKur(); return; }
    if (iskeleDurumu().kademe === 0) { kademeAyarla(1, 'bekleme'); oneriCiz(); vrYenile(O.vrSonMetin || ''); }
  }, 40000);
}
/* Rapora giden özet: hangi destek biçimi kullanıldı, en yüksek kademe, istek ve öneriden seçilen cümle sayısı */
function oneriOzeti() {
  if (!oneriAcik() || !O.vaka.karakterler.some(c => VS.etmenTuru(c) === 'muhatap')) return null;
  const S = iskeleDurumu(), acik = (O.vaka.meta.oneriKademe || 'kademeli') === 'acik';
  const kip = acik ? (O.konusma === 'oneri' ? 'yalniz' : 'acik') : S.secmeli || O.konusma === 'oneri' ? 'kademeli_secmeli' : 'kademeli';
  const kd = kip === 'kademeli' || kip === 'kademeli_secmeli';
  return {kip, enYuksekKademe: kd ? S.enCok : null, istek: S.istek, secilen: S.secilen, yazilan: S.yazilan, gecmis: kd ? S.gecmis.slice() : []};
}
/* Öneri listesi daraltılabilir; tercih tarayıcıda saklanır. Yalnızca önerilerle konuşulan olaylarda liste hep açıktır. */
let oneriKapali = null;
const oneriKapaliMi = () => {
  if (oneriKapali === null) { try { oneriKapali = localStorage.getItem('odak-oneri-kapali') === '1'; } catch (e) { oneriKapali = false; } }
  return oneriKapali;
};
function oneriCiz() {
  const kap = $('#s-oneri'), bas = $('#s-oneri-bas'), ac = $('#s-oneri-ac'), ipK = $('#s-ipucu'), iste = $('#s-oneri-iste');
  $('#s-form').classList.toggle('yalniz-oneri', O.konusma === 'oneri');
  if (!O.aktif || !oneriAcik()) { kap.hidden = true; bas.hidden = true; return; }
  const tum = oneriler(O.aktif);
  const yaz = l => { O.sonOneriler = l; kap.innerHTML = l.map((s, i) => `<button type="button" data-i="${i}" title="${esc(s.metin)}">${esc(s.metin)}</button>`).join(''); kap.classList.remove('bekle'); };
  if (kademeli()) {
    const S = iskeleDurumu(), k = S.kademe, sec = secmeli(), ipc0 = k >= 1 || sec ? iskeleIpucu(O.aktif) : null, ipc = k >= 1 ? ipc0 : null;
    const l = sec ? secmeliListe(tum, ipc0, O.motor.d[O.aktif], k) : k >= 3 ? tum : k === 2 ? ikiOneri(tum, ipc, O.motor.d[O.aktif]) : [];
    if (sec) S.secmeli = true;
    yaz(l);
    ac.hidden = true;
    ipK.hidden = !ipc;
    if (ipc) ipK.querySelector('span').textContent = ipc.m;
    iste.hidden = k >= 3 || ((k >= 1 || sec) && tum.length <= l.length);
    iste.querySelector('span').textContent = sec ? t('Daha fazla seçenek') : k === 0 ? t('Öneri iste') : k === 1 ? t('Örnek cümle göster') : t('Daha fazla öneri');
    bas.hidden = ipK.hidden && iste.hidden;
    kap.hidden = !l.length;
    bekleKur();
    return;
  }
  yaz(tum);
  ac.hidden = false; ipK.hidden = true; iste.hidden = true;
  const yalniz = O.konusma === 'oneri', kapali = !yalniz && oneriKapaliMi();
  bas.hidden = yalniz || !tum.length;
  $('#s-oneri-say').textContent = tum.length ? '(' + tum.length + ')' : '';
  ac.setAttribute('aria-expanded', String(!kapali));
  ac.title = t(kapali ? 'Önerileri göster' : 'Önerileri gizle');
  kap.hidden = kapali || !tum.length;
}
$('#s-oneri-iste').addEventListener('click', () => {
  const S = iskeleDurumu();
  S.istek++;
  kademeAyarla(S.kademe + 1, 'istek');
  oneriCiz();
  vrYenile(O.vrSonMetin || '');
  /* Düğme son kademede kaybolursa klavye odağı ilk öneriye geçer */
  if ($('#s-oneri-iste').hidden) { const b = $('#s-oneri button'); if (b) b.focus(); }
});
$('#s-oneri-ac').addEventListener('click', () => {
  oneriKapali = !oneriKapaliMi();
  try { localStorage.setItem('odak-oneri-kapali', oneriKapali ? '1' : '0'); } catch (e) { /* saklanamazsa yalnızca bu oturumda geçerlidir */ }
  oneriCiz();
});
$('#s-oneri').addEventListener('click', e => {
  const b = e.target.closest('button[data-i]');
  const s = b && (O.sonOneriler || [])[Number(b.dataset.i)];
  if (!s) return;
  const kul = O.motor._kullanilan = O.motor._kullanilan || {};
  (kul[O.aktif] = kul[O.aktif] || new Set()).add(s.metin);
  /* Karakter yanıt verirken öneriler beklemeye alınır; yanıt bitince güncel liste çizilir */
  $('#s-oneri').classList.add('bekle');
  gonder(s.metin, s.ek, s.niyet, true);
});
/* Sanal gerçeklik paneli en çok yedi satır gösterir. Kademeli destekte seçenekler aşama aşama açılır; strateji ipucu panelde
   karakterin sözünün altında görünür, son satır "Daha fazla seçenek" olur. */
function vrTumu(l) {
  const kar = []; const neg = l.filter(s => s.olumsuz);
  for (const s of l) if (!neg.includes(s) && kar.length < 5) kar.push(s);
  if (neg.length) kar.splice(Math.min(3, kar.length), 0, neg[sabitSayi(O.motor.kayit.length + ':' + O.aktif + ':n', neg.length)]);
  if (!kar.some(s => s.kapanis) && l.length) kar.push(l[l.length - 1]);
  return kar.filter(Boolean);
}
function vrYenile(metin) {
  if (!O.vrAktif() || !O.aktif) return;
  O.vrMod = 'konus';
  O.vrSonMetin = metin || '';
  const l = oneriler(O.aktif), kd = kademeli(), S = iskeleDurumu(), k = S.kademe;
  let secenek = kd && k < 3 ? secmeliListe(l, iskeleIpucu(O.aktif), O.motor.d[O.aktif], k) : vrTumu(l);
  if (kd) S.secmeli = true;
  const daha = kd && k < 3 && l.length > secenek.length;
  const goster = (O.canta || []).slice(0, kd && k < 2 ? 1 : 2).map(nid => ({metin: t('Göster: {ad}', {ad: nesneAdi(nid)}), goster: nid}));
  secenek = secenek.slice(0, 7 - goster.length - (daha ? 1 : 0));
  secenek.splice(Math.min(2, secenek.length), 0, ...goster);
  if (daha) secenek.push({metin: t('Daha fazla seçenek'), daha: true});
  O.sonOneriler = secenek;
  const c = karakter(O.aktif), ipc = kd && k >= 1 ? iskeleIpucu(O.aktif) : null;
  /* Panelde karakterin durumu: göstergeler açıksa güven, gerginlik ve karaktere özgü göstergeler */
  const D = O.motor.d[O.aktif], gd = O.vaka.meta.gostergeler ? [{ad: t('Güven'), deger: Math.round(D.guven), ton: ''}, {ad: t('Gerginlik'), deger: Math.round(D.gerginlik), ton: ''}].concat(O.motor.gostergeDurum(O.aktif).filter(g => g.goster)) : [];
  W.vrGoster({baslik: c.ad, metin: metin || ('' + (c.rol || '')), ipucu: ipc ? ipc.m : '', gostergeler: gd, secenekler: O.sonOneriler.map(s => s.metin)});
  if (kd) bekleKur();
}

/* ---------- Ses: yanıtları okuma ---------- */
const SES_PERDE = {airy: 1.22, glassy: 1.08, rounded: 0.84, buttery: 0.96};
let trSes = null, trSesDil = '';
function trSesBul() {
  if (!('speechSynthesis' in window)) return null;
  if (trSes && trSesDil === dil()) return trSes;
  trSesDil = dil();
  trSes = speechSynthesis.getVoices().find(s => s.lang && s.lang.toLowerCase().startsWith(dil())) || null;
  return trSes;
}
function seslendir(metin, c) {
  const ses = (c && c.ses) || 'airy';
  if (ttsY) {
    konusmaKuyrugu = konusmaKuyrugu.then(() => ttsY.speak(metin, {voice: ses, language: dil()})).catch(e => {
      if (e && e.code === 'not_granted') { ttsY = null; $('#s-ses').hidden = true; O.ses = false; }
    });
    return;
  }
  if (!VS.icerde && 'speechSynthesis' in window) {
    const u = new SpeechSynthesisUtterance(metin);
    u.lang = yerel(); const v = trSesBul(); if (v) u.voice = v;
    u.pitch = SES_PERDE[ses] || 1; u.rate = 1.02;
    speechSynthesis.speak(u);
  }
}
function sesDur() {
  konusmaKuyrugu = Promise.resolve();
  if (ttsY) try { ttsY.stop(); } catch (e) { /* yok */ }
  if (!VS.icerde && 'speechSynthesis' in window) speechSynthesis.cancel();
}
VS.cap.tts.then(t => {
  if (t) { ttsY = t; $('#s-ses').hidden = false; }
  else if (!VS.icerde && 'speechSynthesis' in window) $('#s-ses').hidden = false;
});
/* Dil modeli desteği düğmesi: olayda destek açıksa ve model erişilebilirse görünür; öğrenci desteği kapatabilir */
function yorumDugme() {
  const d = $('#s-yorum');
  if (!d) return;
  const var_ = !!(VS.yorum && VS.yorum.sunulur(O.vaka)) && O.konusma !== 'oneri' && !O.vrAktif();
  d.hidden = !var_;
  if (!var_) return;
  const acik = !VS.yorum.ogrenciKapatti();
  d.setAttribute('aria-pressed', String(acik));
  d.classList.toggle('ana', acik);
  d.title = t(acik ? 'Dil modeli desteği açık' : 'Dil modeli desteği kapalı');
}
O.yorumDugme = yorumDugme;
$('#s-yorum').onclick = () => {
  const acik = VS.yorum.ogrenciKapatti();
  VS.yorum.ogrenciAyar(acik);
  yorumDugme();
  VS.tost(t(acik ? 'Yazdığınız cümleler gerektiğinde dil modeliyle yorumlanacak.' : 'Dil modeli desteği kapatıldı. Yazdığınız cümleleri yalnızca kural tabanlı motor yorumlayacak.'), 3200);
};
$('#s-ses').onclick = () => {
  O.ses = !O.ses;
  $('#s-ses').setAttribute('aria-pressed', String(O.ses));
  $('#s-ses').classList.toggle('ana', O.ses);
  if (!O.ses) sesDur(); else VS.tost(t('Karakter yanıtları sesli okunacak.'), 2200);
};

/* ---------- Dikte: sesle yazma ---------- */
const mik = $('#s-mik'), girdi = $('#s-girdi');
VS.cap.dictation.then(d => {
  if (d && typeof d.onPartial === 'function' && typeof d.onFinal === 'function') {
    dikteY = d;
    mik.hidden = false;
    d.onPartial(({text}) => { girdi.value = (dikteTaban + ' ' + text).trim(); boyutla(); });
    d.onFinal(({text}) => { dikteTaban = (dikteTaban + ' ' + text).trim(); girdi.value = dikteTaban; boyutla(); });
    if (typeof d.onState === 'function') d.onState(({state}) => { mik.classList.toggle('dinliyor', state === 'listening'); });
    return;
  }
  const SR = !VS.icerde && (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (!SR) return;
  try {
    tanima = new SR();
    tanima.lang = yerel(); tanima.interimResults = true; tanima.continuous = true;
    tanima.onresult = e => {
      let son = '', ara = '';
      for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) son += r[0].transcript; else ara += r[0].transcript; }
      if (son) dikteTaban = (dikteTaban + ' ' + son).trim();
      girdi.value = (dikteTaban + ' ' + ara).trim(); boyutla();
    };
    tanima.onend = () => mik.classList.remove('dinliyor');
    tanima.onerror = () => mik.classList.remove('dinliyor');
    mik.hidden = false;
  } catch (e) { tanima = null; }
});
mik.onclick = () => {
  if (dikteY) {
    if (mik.classList.contains('dinliyor')) { dikteY.stop().catch(() => {}); return; }
    dikteTaban = girdi.value.trim();
    dikteY.start().catch(e => {
      const c = e && (e.code || e.message || e);
      if (c === 'not_granted') { mik.hidden = true; VS.tost(t('Mikrofon izni verilmedi. Yazarak devam edebilirsiniz.')); }
    });
    return;
  }
  if (tanima) {
    if (mik.classList.contains('dinliyor')) { tanima.stop(); return; }
    dikteTaban = girdi.value.trim();
    try { tanima.lang = yerel(); tanima.start(); mik.classList.add('dinliyor'); } catch (e) { mik.classList.remove('dinliyor'); }
  }
};


/* ---------- Etkileşim akışı: çanta, gösterme, bildirim, ses ---------- */
const tirnakli = s => '“' + s + '”';
function nesneAdi(nid) { const n = nesne(nid); if (!n) return ''; const a = VS.akis.nesneAd(n); return a === (VS.tur(n.tip) || {}).ad ? t(a) : a; }
function acikBilgiler() { const l = []; for (const [kid, D] of Object.entries(O.motor.d)) for (const bid of Object.keys(D.acilan)) l.push(kid + ':' + bid); return l; }
function kullanimVar(a, b) { return (O.akis ? O.akis.kurallar : []).some(k => k.tetik.tur === 'kullan' && (!k.tetik.nesne || k.tetik.nesne === a) && (!k.tetik.hedef || k.tetik.hedef === b)); }
function cantaCiz() {
  const kap = $('#canta');
  if (!kap) return;
  const l = O.canta || [];
  kap.hidden = !l.length || !O.basladi;
  kap.innerHTML = '<span class="ck-baslik">' + esc(t('Çanta')) + '</span>' + l.map(nid => `<button type="button" data-n="${esc(nid)}" aria-pressed="${O.secili === nid}" title="${O.secili === nid ? esc(t('Elinizde. Bırakmak için yeniden seçiniz.')) : esc(t('Elinize almak için seçiniz'))}">${VS.ikonHtml ? VS.ikonHtml((nesne(nid) || {}).tip, 28) : ''}<span>${esc(nesneAdi(nid))}</span></button>`).join('');
  gosterDugme();
}
function nesneAl(nid, kimden) {
  if (O.canta.includes(nid)) return;
  O.canta.push(nid);
  W.nesneGorunur(nid, false);
  if (O.akis) { O.akis.elde.add(nid); if (!kimden) O.akis.olay('al', {nesne: nid}); }
  cantaCiz();
  gorevCiz();
  VS.tost(t(kimden ? '{ad} size verildi ve çantaya eklendi.' : '{ad} çantaya eklendi.', {ad: tirnakli(nesneAdi(nid))}), 2400);
}
$('#canta').addEventListener('click', e => {
  const b = e.target.closest('button[data-n]');
  if (!b) return;
  O.secili = O.secili === b.dataset.n ? null : b.dataset.n;
  cantaCiz();
  if (O.secili) VS.tost(t('{ad} elinizde. Bir karaktere göstermek için görüşme panelindeki Göster düğmesini, bir nesnede kullanmak için o nesneyle etkileşimi kullanınız.', {ad: tirnakli(nesneAdi(O.secili))}), 4200);
  if (W.hedefDegisti) W.hedefDegisti(W.hedef());
});
function gosterDugme() { const b = $('#s-goster'); if (b) b.hidden = !(O.canta && O.canta.length); }
$('#s-goster').onclick = () => {
  const m = $('#s-goster-menu');
  if (!m.hidden) { m.hidden = true; return; }
  m.innerHTML = '<b>' + esc(t('Göstereceğiniz nesneyi seçiniz')) + '</b>' + O.canta.map(nid => `<button type="button" data-n="${esc(nid)}">${esc(nesneAdi(nid))}</button>`).join('');
  m.hidden = false;
};
$('#s-goster-menu').addEventListener('click', e => { const b = e.target.closest('button[data-n]'); if (!b) return; $('#s-goster-menu').hidden = true; nesneGoster(b.dataset.n); });
async function nesneGoster(nid) {
  if (!O.aktif || O.mesgul) return;
  const id = O.aktif, n = nesne(nid);
  balon('ben', '(' + t('{ad} gösterilir.', {ad: tirnakli(nesneAdi(nid))}) + ')');
  const D = O.motor.d[id], g0 = D ? D.guven : 0, r0 = D ? D.gerginlik : 0;
  const oldu = O.akis ? O.akis.olay('goster', {nesne: nid, karakter: id}) : false;
  if (oldu) {
    const ip = n && n.ipucu && O.motor.ipucu[nid];
    const k = O.motor.eylem(id, '(' + t('{ad} gösterildi.', {ad: tirnakli(nesneAdi(nid))}) + ')', ip ? [nid] : [], ip ? ['ipucu_atif'] : []);
    setTimeout(() => { if (k && D) { k.dg = D.guven - g0; k.dr = D.gerginlik - r0; } }, 1600);
  } else {
    /* Tanımlı bir tepki yoksa karakter, ipucunun anahtar sözcükleriyle sorulmuş gibi yanıt verir */
    const ek = n && n.ipucu ? [n.ipucu.anahtar, n.ipucu.baslik].filter(Boolean).join(', ') : nesneAdi(nid);
    await gonder(t('Şuna bakar mısınız? Bu konuda ne söyleyebilirsiniz?'), ek);
  }
}
function bildirimGoster(metin) {
  const b = $('#bildirim');
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg><span></span>';
  b.querySelector('span').textContent = metin;
  b.hidden = false; b.classList.remove('gel'); void b.offsetWidth; b.classList.add('gel');
  clearTimeout(bildirimGoster.z);
  bildirimGoster.z = setTimeout(() => { b.hidden = true; }, 7000);
  if (!$('#sohbet').hidden) balon('sistem', metin);
  if (O.vrAktif()) W.vrGoster({baslik: t('Bildirim'), metin, secenekler: [t('Kapat')]}), O.vrMod = 'incele';
}
function altyazi(kim, metin) {
  const a = $('#altyazi');
  a.innerHTML = '<b></b><span></span>';
  a.querySelector('b').textContent = kim;
  a.querySelector('span').textContent = metin;
  a.hidden = false;
  clearTimeout(altyazi.z);
  const sure = Math.min(9000, 2600 + metin.length * 55);
  altyazi.z = setTimeout(() => { a.hidden = true; }, sure);
  if (O.vrAktif && O.vrAktif() && W.vrSoz) W.vrSoz(kim, metin, sure);
}
/* Sesler Web Audio ile üretilir; dosya gerekmez */
let sesBag = null;
function sesCal(tur) {
  try {
    sesBag = sesBag || new (window.AudioContext || window.webkitAudioContext)();
    const ac = sesBag, t0 = ac.currentTime + 0.02, cik = ac.createGain();
    cik.gain.value = 0.18; cik.connect(ac.destination);
    const ton = (f, a, b, tip = 'sine', g = 1) => { const o = ac.createOscillator(), k = ac.createGain(); o.type = tip; o.frequency.value = f; k.gain.setValueAtTime(0, t0 + a); k.gain.linearRampToValueAtTime(g, t0 + a + 0.02); k.gain.setValueAtTime(g, t0 + b - 0.03); k.gain.linearRampToValueAtTime(0, t0 + b); o.connect(k); k.connect(cik); o.start(t0 + a); o.stop(t0 + b + 0.05); return o; };
    const gurultu = (a, b, f, g = 1) => { const n = ac.sampleRate * (b - a), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * 0.25)); const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), k = ac.createGain(); s.buffer = buf; fl.type = 'lowpass'; fl.frequency.value = f; k.gain.value = g; s.connect(fl); fl.connect(k); k.connect(cik); s.start(t0 + a); };
    if (tur === 'telefon') for (const b of [0, 2.2]) for (let i = 0; i < 18; i++) { ton(440, b + i * 0.05, b + i * 0.05 + 0.025, 'sine', 0.8); ton(480, b + i * 0.05 + 0.025, b + i * 0.05 + 0.05, 'sine', 0.8); }
    else if (tur === 'alarm') { const o = ton(700, 0, 2.6, 'square', 0.35); o.frequency.setValueAtTime(700, t0); for (let i = 0; i < 6; i++) { o.frequency.linearRampToValueAtTime(1200, t0 + i * 0.44 + 0.22); o.frequency.linearRampToValueAtTime(700, t0 + i * 0.44 + 0.44); } }
    else if (tur === 'kapi') for (const a of [0, 0.22, 0.44]) gurultu(a, a + 0.12, 380, 1.6);
    else if (tur === 'adim') for (let i = 0; i < 6; i++) gurultu(i * 0.42, i * 0.42 + 0.1, 600, 0.8);
    else if (tur === 'kirilma') { gurultu(0, 0.6, 5200, 1.4); for (let i = 0; i < 5; i++) ton(2400 + Math.random() * 2400, 0.05 + i * 0.06, 0.12 + i * 0.06, 'triangle', 0.25); }
    else for (const a of [0, 0.22, 0.44]) ton(1050, a, a + 0.13, 'sine', 0.7);
  } catch (e) { /* ses desteklenmiyorsa sessiz geçilir */ }
}
O.sesCal = sesCal;
function uygulayici() {
  return {
    soyle: async (kid, metin) => {
      const c = karakter(kid);
      if (!c) return;
      const m = O.motor.sec(metin, 'akis:' + kid + ':' + String(metin).slice(0, 24));
      if (!m) return;
      if (!$('#sohbet').hidden && O.aktif) {
        while (O.mesgul) await bekle(150);
        await satirGoster({kim: kid, metin: m, tur: kid === O.aktif ? 'soz' : 'araya'}, 350);
      } else {
        altyazi(c.ad, m);
        W.konusuyor(kid, Math.max(1.2, m.split(/\s+/).length * 0.33));
        if (O.ses) seslendir(m, c);
      }
      if (O.vrAktif() && O.aktif) vrYenile(m);
    },
    duygu: (kid, g, r) => { O.motor.duygu(kid, g, r); new Set([kid, ...O.motor.degisenAl()]).forEach(ruhGuncelle); },
    /* Gösterge ya da olaya özgü ölçek değişimi; düzey değiştiğinde karakterin davranışı da anlatılır */
    olcek: (ref, fark, ad) => {
      O.motor.olcumDegistir(ref, fark, ad);
      const kid = String(ref).split(':')[0], gb = kid !== 'olay' && O.motor.gostergeBeden(kid);
      if (gb) { if (O.aktif === kid && !$('#sohbet').hidden) balon('beden', gb.metin); else if (karakter(kid)) altyazi(karakter(kid).ad, gb.metin); }
      new Set([kid !== 'olay' ? kid : null, ...O.motor.degisenAl()].filter(Boolean)).forEach(ruhGuncelle); olcekYaz();
    },
    /* Etkileşim tanımlanmamış nesnede de karakter ilgiyi fark eder: konuşma sürüyorsa ya da karakter yakındaysa */
    farkEt: async (kid, nid, bid) => {
      const c = karakter(kid), acik = O.aktif === kid && !$('#sohbet').hidden, m = acik ? 0 : W.uzaklik('k:' + kid);
      if (!c || (!acik && !(m !== null && m !== undefined && m <= 7))) return;
      const sat = O.motor.farkEt(kid, nesneAdi(nid), bid);
      if (acik) { while (O.mesgul) await bekle(150); for (const s of sat) await satirGoster(s, 300); if (O.vrAktif() && sat.length) vrYenile(sat[sat.length - 1].metin); }
      else for (const s of sat) { altyazi(c.ad, s.metin); if (s.tur !== 'beden') { W.konusuyor(kid, Math.max(1.2, s.metin.split(/\s+/).length * 0.33)); if (O.ses) seslendir(s.metin, c); } await bekle(1600); }
      ruhGuncelle(kid);
    },
    esik: (kid, bid, fark) => O.motor.esikDegistir(kid, bid, fark),
    bilgiAc: async (kid, bid) => {
      const s = O.motor.bilgiAc(kid, bid);
      if (s) { const c = karakter(kid); if (!$('#sohbet').hidden && O.aktif) { while (O.mesgul) await bekle(150); await satirGoster(Object.assign({}, s, {tur: kid === O.aktif ? 'soz' : 'araya'}), 350); } else if (c) altyazi(c.ad, s.metin); }
    },
    ver: async (kid, nid) => { const c = karakter(kid); if (c && !$('#sohbet').hidden) balon('beden', '(' + t('{kim}, {ad} uzatır.', {kim: c.ad, ad: tirnakli(nesneAdi(nid))}) + ')'); nesneAl(nid, kid); },
    nesneGorunur: (nid, acik) => W.nesneGorunur(nid, acik),
    nesneDurum: (nid, d) => W.nesneDurum(nid, d),
    ipucu: (nid, baslik, metin) => {
      const n = nesne(nid);
      if (!n) return;
      n.ipucu = Object.assign({}, n.ipucu || {}, {acik: true, baslik: baslik || (n.ipucu && n.ipucu.baslik) || nesneAdi(nid), aciklama: metin || '', anahtar: (n.ipucu && n.ipucu.anahtar) || baslik || ''});
      O.motor.ipucuEkle(n);
      W.nesneDurum(nid, 'vurgulu');
    },
    karakterGir: async kid => { await W.karakterGir(kid); },
    karakterCik: async kid => { if (O.aktif === kid) sohbetKapat(); await W.karakterCik(kid); },
    karakterYuru: async (kid, h) => { await W.karakterYuru(kid, h); },
    ses: tur => sesCal(tur),
    bildirim: m => bildirimGoster(m),
    bitir: sonuc => { O.sonuc = sonuc; if (sonuc) bildirimGoster(sonuc); setTimeout(() => { if (!O.bitti) O.bitir(); }, 3200); },
    uzaklik: h => W.uzaklik(h)
  };
}

/* ---------- Bitirme ---------- */
O.bitir = () => {
  if (!O.motor) return;
  if (O.basladi && VS.st.vaka) VS.st.denendi = VS.st.vaka.kimlik;
  O.bitti = true;
  clearInterval(saatId); clearTimeout(bekleId);
  O.motor.olcekBitir();
  O.kapat();
  $('#sohbet').hidden = true;
  const r = O.motor.rapor({elde: O.canta || []});
  if (O.basladi) hedefGecmis(r.yaklasim);
  if (O.akis) O.akis.durdur();
  VS.st.sonRapor = {r, vaka: O.vaka, ogrenci: VS.st.ogrenciAdi, tarih: Date.now(), sure: O.basladi ? Date.now() - O.baslaZaman : 0,
    akis: O.akis ? O.akis.ozet() : null, sonuc: O.sonuc || '', platform: O.platform || 'masaustu', oneri: oneriOzeti(),
    yorum: O.yorumOzet && O.yorumOzet.istek ? Object.assign({}, O.yorumOzet) : null};
  if ((VS.st.odev || VS.st.acikOlay || VS.st.paylasim) && VS.sunucu) VS.sunucu.sonucGonder(VS.st.sonRapor);
  if (VS.scorm && VS.scorm.etkin) VS.scorm.bitir(VS.st.sonRapor);
  VS.modSec('rapor');
};
$('#b-bitir').onclick = async () => {
  if (!O.basladi) { O.bitir(); return; }
  const konusmali = O.vaka.karakterler.some(c => VS.etmenTuru(c) === 'muhatap'), yansitma = O.vaka.meta.degerlendirme === 'yansitma';
  const baslik = t(konusmali ? 'Görüşme bitirilsin mi?' : 'Olay bitirilsin mi?');
  const metin = t(konusmali ? (yansitma ? 'Görüşme sonlandırılacak ve yansıtma özeti oluşturulacak.' : 'Görüşme sonlandırılacak ve rapor oluşturulacak.') : (yansitma ? 'Olay sonlandırılacak ve yansıtma özeti oluşturulacak.' : 'Olay sonlandırılacak ve rapor oluşturulacak.'));
  if ((await VS.modal({baslik, govde: '<p>' + esc(metin) + '</p>', dugmeler: [{ad: t('Vazgeç')}, {ad: t('Bitir ve raporu gör'), tur: 'ana'}]})) === 1) O.bitir();
};
const tamBtn = $('#b-tam');
tamBtn.hidden = !document.fullscreenEnabled;
tamBtn.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $('#v-oyna').requestFullscreen();
  } catch (e) { VS.tost(t('Tam ekran bu görünümde kullanılamaz.')); tamBtn.hidden = true; }
};
document.addEventListener('fullscreenchange', () => { tamBtn.textContent = t(document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran'); });
}
