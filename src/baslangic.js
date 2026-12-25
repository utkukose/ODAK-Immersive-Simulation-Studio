/* ODAK: başlangıç görünümü. Üzerinde çalışılan olay, yeni olay seçenekleri, örnek olaylar ve çalışma sırası */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const kap = $('#ana-ic'), sahneKap = $('#ana-sahne-kap');
const IK = {
  hazirla: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
  plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 10h10v10.5M13.5 14.5h7"/></svg>',
  bos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/></svg>',
  ac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7V18a1.5 1.5 0 0 0 1.5 1.5h14A1.5 1.5 0 0 0 20.5 18V9.5A1.5 1.5 0 0 0 19 8h-7l-2-2.5H5A1.5 1.5 0 0 0 3.5 7z"/></svg>',
  oyna: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
  foto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5h3.2l1.7-2.6h7.2l1.7 2.6h3.2V19h-17z"/><circle cx="12" cy="13.4" r="3.5"/></svg>',
  yz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/></svg>'
};
const KAYNAK_AD = {claude: 'Claude', yerel: 'kurum sunucusundaki yerel dil modeli', kural: 'kural tabanlı ayrıştırıcı'};
/* Kaynak adı arayüz diline çevrilerek cümlenin içine yerleştirilir */
VS.kaynakAdi = (k, model) => { const ad = KAYNAK_AD[k] || 'dil modeli'; return (VS.t ? VS.t(ad) : ad) + (k === 'yerel' && model ? ' (' + model + ')' : ''); };

function sayim(V) {
  const bilgi = V.karakterler.reduce((a, k) => a + k.bilgiler.length, 0);
  const ipucu = V.nesneler.filter(n => n.ipucu && n.ipucu.acik).length;
  return {kar: V.karakterler.length, bilgi, ipucu};
}
const ornekMi = V => Object.values(VS.ORNEKLER).some(o => o._ad === V.meta.ad);
Object.values(VS.ORNEKLER).forEach(o => { try { o._v = VS.duzelt(o.kur()); o._ad = o._v.meta.ad; } catch (e) { o._ad = ''; } });

function yzSatiri(m) {
  const y = m.yz;
  if (!y) return '';
  const s = y.sayac || {};
  return `<p class="yz-not">${IK.yz}<span>Senaryo ve diyaloglar ${esc(VS.kaynakAdi(y.kaynak, y.model))} desteğiyle hazırlanmıştır. Onaylanan öğe: ${s.onay || 0}, düzenlenen: ${s.duzen || 0}, çıkarılan: ${s.red || 0}.</span></p>`;
}

/* Örnek olay kitaplığı: dile ve alana göre süzülür */
const ALANLAR = [['saglik', 'Sağlık bilimleri'], ['muhendislik', 'Fen ve mühendislik'], ['psikoloji', 'Psikoloji ve sosyal hizmet'], ['egitim', 'Eğitim, kariyer ve yönetim']];
const ORNEK_ALAN = {poliklinik: 'saglik', acil: 'saglik', atolye: 'muhendislik', laboratuvar: 'muhendislik', danisma: 'psikoloji', ev: 'psikoloji', oryantasyon: 'egitim',
  en_kotu_haber: 'saglik', en_gogus: 'saglik', en_elektrik: 'muhendislik', en_kaygi: 'psikoloji', en_motivasyon: 'psikoloji', en_kariyer: 'egitim', en_lab_uyum: 'muhendislik',
  es_abdomen: 'saglik', es_duelo: 'psikoloji', es_planta: 'muhendislik', es_negociacion: 'egitim', es_tutoria: 'egitim', es_urgencias: 'saglik', tr_etik: 'muhendislik', tr_ameliyat: 'saglik',
  en_eczane: 'saglik', en_santiye: 'muhendislik', es_tabaco: 'psikoloji', tr_yazilim: 'muhendislik', tr_cerrahi: 'saglik',
  fr_abdomen: 'saglik', fr_deuil: 'psikoloji', fr_usine: 'muhendislik', fr_negociation: 'egitim', fr_tutorat: 'egitim', fr_urgences: 'saglik', fr_tabac: 'psikoloji',
  de_bauch: 'saglik', de_trauer: 'psikoloji', de_werk: 'muhendislik', de_verhandlung: 'egitim', de_beratung: 'egitim', de_notaufnahme: 'saglik', de_rauchen: 'psikoloji',
  it_addome: 'saglik', it_lutto: 'psikoloji', it_officina: 'muhendislik', it_trattativa: 'egitim', it_tutorato: 'egitim', it_pronto_soccorso: 'saglik', it_fumo: 'psikoloji',
  zh_fubu: 'saglik', zh_beishang: 'psikoloji', zh_gongchang: 'muhendislik', zh_tanpan: 'egitim', zh_daoshi: 'egitim', zh_jizhen: 'saglik', zh_jieyan: 'psikoloji',
  ja_fukutsu: 'saglik', ja_hitan: 'psikoloji', ja_kojo: 'muhendislik', ja_kosho: 'egitim', ja_shido: 'egitim', ja_kyukyu: 'saglik', ja_kinen: 'psikoloji',
  ru_zhivot: 'saglik', ru_gore: 'psikoloji', ru_zavod: 'muhendislik', ru_peregovory: 'egitim', ru_kurator: 'egitim', ru_priyomnoe: 'saglik', ru_kurenie: 'psikoloji',
  hi_pet: 'saglik', hi_shok: 'psikoloji', hi_karkhana: 'muhendislik', hi_baatcheet: 'egitim', hi_salah: 'egitim', hi_aapatkal: 'saglik', hi_dhumrapan: 'psikoloji'};
/* Kayıtlı olay yoksa arayüz dilindeki bir örnek yüklenir (Türkçede laboratuvar, öteki dillerde o dilin mühendislik örneği) */
VS.ilkOrnek = () => {
  const d = VS.arayuzDili(), l = Object.keys(VS.ORNEKLER).filter(k => VS.ORNEKLER[k]._v && VS.olayDili(VS.ORNEKLER[k]._v) === d);
  const k = d === 'tr' ? 'laboratuvar' : l.find(x => ORNEK_ALAN[x] === 'muhendislik') || l[0] || 'laboratuvar';
  return VS.ORNEKLER[k].kur();
};
/* Örnekler arayüz dili, İngilizce ve diğer diller sırasıyla dizilir; galeri ilk açılışta arayüz dilindeki örnekleri gösterir */
const dilSira = d => { const a = VS.arayuzDili ? VS.arayuzDili() : 'tr'; return d === a ? -2 : d === 'en' ? -1 : VS.DIL_SIRA.indexOf(d); };
const suz = {dil: null, alan: ''};
function galeri() {
  const l = Object.entries(VS.ORNEKLER).filter(([, o]) => o._v).map(([k, o]) => ({k, o, dil: VS.olayDili(o._v), alan: ORNEK_ALAN[k] || ''}))
    .sort((a, b) => dilSira(a.dil) - dilSira(b.dil));
  if (suz.dil === null) suz.dil = l.some(x => x.dil === VS.arayuzDili()) ? VS.arayuzDili() : '';
  const gor = l.filter(x => (!suz.dil || x.dil === suz.dil) && (!suz.alan || x.alan === suz.alan));
  const say = (f, v) => l.filter(x => x[f] === v && (f === 'dil' ? !suz.alan || x.alan === suz.alan : !suz.dil || x.dil === suz.dil)).length;
  const dugme = (f, v, ad, n, dil) => `<button type="button" data-ana="suz" data-f="${f}" data-v="${v}" aria-pressed="${suz[f] === v}"${n === 0 ? ' disabled' : ''}>${dil ? `<span translate="no" lang="${dil}">${esc(ad)}</span>` : esc(ad)}${n == null ? '' : ` <small>${n}</small>`}</button>`;
  const kartlar = gor.map(({k, o, dil}) => {
    const om = o._v.meta, on = sayim(o._v), OT = VS.OLAY_TURU[om.tur] || VS.OLAY_TURU.ders;
    return `<button type="button" class="ornek" data-ana="ornek" data-ad="${k}"><canvas data-ornek="${k}" aria-hidden="true"></canvas><span><b translate="no" lang="${dil}">${esc(om.ad)}</b><span><span>${esc(OT.ad)}</span>, <span translate="no" lang="${dil}">${esc(om.alan)}</span>, <span>${esc(VS.t('{n} karakter', {n: on.kar}))}</span></span><span class="ornek-dil" translate="no" lang="${dil}">${esc(VS.DILLER[dil].ad)}</span></span></button>`;
  }).join('') || '<p class="not">Bu süzgeçle eşleşen örnek olay yok.</p>';
  return `<div class="ornek-suzgec">
      <div class="suz" role="group" aria-label="Olayın dili">${dugme('dil', '', 'Tüm diller')}${VS.DIL_SIRA.slice().sort((a, b) => dilSira(a) - dilSira(b)).map(k => dugme('dil', k, VS.DILLER[k].ad, say('dil', k), k)).join('')}</div>
      <div class="suz" role="group" aria-label="Alan">${dugme('alan', '', 'Tüm alanlar')}${ALANLAR.map(([k, ad]) => dugme('alan', k, ad, say('alan', k))).join('')}</div>
    </div>
    <p class="ornek-sayi" aria-live="polite">${esc(VS.t('{n} örnek olay', {n: gor.length}))}</p>
    <div class="ornekler">${kartlar}</div>`;
}
function galeriYenile() {
  const k = $('#ana-galeri');
  if (!k) return;
  k.innerHTML = galeri();
  for (const c of k.querySelectorAll('canvas[data-ornek]')) {
    const o = VS.ORNEKLER[c.dataset.ornek];
    if (!o || !o._v) continue;
    const r = c.getBoundingClientRect();
    VS.planResmi(o._v, c, r.width || 132, r.height || 92, 6);
  }
}
/* Giriş sahnesi: örnek olayların üç boyutlu ortamlarından bulanık görüntüler sırayla değişir */
const SAHNELER = ['danisma', 'acil', 'atolye', 'laboratuvar', 'poliklinik', 'ev', 'oryantasyon'];
const IK2 = {
  giris: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M14 16l4-4-4-4M18 12H8"/></svg>',
  asagi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/></svg>',
  rapor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 20h16M7 16V11M12 16V6M17 16v-3"/></svg>'
};
/* Kullanıcının üzerinde çalıştığı olay: değiştirilmeden açılan örnek olay çalışma sayılmaz */
const calismaVar = () => !!VS.st.vaka && !VS.misafir() && !VS.st.misafirOrnek && !!VS.st.calisma;
/* Yeni olayın iki yolu: yapay zekâ desteğiyle hazırlama ve yapay zekâ olmadan, boş olaydan başlama */
function yollar() {
  const yol = (tur, im, et, ad, ac) => `<button type="button" class="yol${tur === 'hazirla' ? ' yz' : ''}" data-ana="${tur}"><span class="yol-et">${im}<span>${esc(VS.t(et))}</span></span><b>${esc(VS.t(ad))}</b><span class="yol-ac">${esc(VS.t(ac))}</span></button>`;
  return `<div class="yollar" role="group" aria-label="${esc(VS.t('Yeni olay'))}">${yol('hazirla', IK.hazirla, 'Yapay zekâ desteğiyle', 'Senaryodan hazırla', 'Olayı birkaç cümleyle anlatınız. Dil modeli sahneyi, karakterleri ve diyalogları önerir; her öğe sizin onayınızdan sonra olaya girer.')}${yol('bos', IK.bos, 'Yapay zekâ olmadan', 'Boş olaydan başla', 'Bir ortam seçiniz; karakterleri, konuları ve görevleri kendiniz ekleyiniz. Hazırlık adımları yapılacakları sırayla gösterir.')}</div>`;
}
function sahne() {
  const S = VS.sunucu || {}, misafir = VS.misafir(), a = VS.gorselAdresi;
  const dugmeler = misafir
    ? `<button type="button" class="d ana" data-ana="giris">${IK2.giris}${esc(VS.t('Giriş yap'))}</button><button type="button" class="d gs-ikincil" data-ana="ornekler">${IK2.asagi}${esc(VS.t('Örnek olayları incele'))}</button>`
    : `${calismaVar() ? `<button type="button" class="d ana" data-ana="tasarla">${IK.plan}${esc(VS.t('Tasarıma devam et'))}</button>` : ''}<button type="button" class="d gs-ikincil" data-ana="ornekler">${IK2.asagi}${esc(VS.t('Örnek olaylar'))}</button><button type="button" class="d gs-ikincil" data-ana="foto">${IK.foto}${esc(VS.t('Fotoğraftan ortam'))}</button><button type="button" class="d gs-ikincil" data-ana="ac">${IK.ac}${esc(VS.t('Olay dosyası aç'))}</button>`;
  const ad = S.ben && (S.ben.ad || S.ben.kullanici_adi);
  return `<section class="giris-sahne" aria-labelledby="gs-baslik">
    <div class="gs-arka" aria-hidden="true">${SAHNELER.map((k, i) => `<span style="--i:${i};background-image:url('${a('assets/sahne/' + k + '.webp')}')"></span>`).join('')}</div>
    <div class="gs-ic">
      <div class="gs-panel">
        <h1 id="gs-baslik" class="gs-logo">${VS.logo('tam')}</h1>
        ${ad ? `<p class="gs-selam">${esc(VS.t('Hoş geldiniz, {ad}.', {ad}))}</p>` : ''}
        <p class="gs-ozet">${esc(VS.t('ODAK, öğretim elemanlarının derslerdeki, danışmanlıktaki ve oryantasyondaki olayları üç boyutlu ortamlarda kurguladığı bir benzetim sistemidir. Öğrenciler bu olayları masaüstünde, mobil cihazda ya da sanal gerçeklik gözlüğüyle deneyimler ve görüşmenin ardından ayrıntılı bir rapor alır.'))}</p>
        ${misafir ? '' : yollar()}
        ${misafir ? `<ul class="gs-ozellik">
          <li>${IK.hazirla}<span>${esc(VS.t('Senaryodan taslak çıkaran yerel dil modeli; her öğe öğretim elemanının onayından geçer.'))}</span></li>
          <li>${IK2.plan}<span>${esc(VS.t('Sürükle-bırak planla kurulan odalar, nesneler ve etmen karakterler.'))}</span></li>
          <li>${IK2.rapor}<span>${esc(VS.t('Bilimsel temelli ölçme, öğrenci raporu ve öğretim elemanı için çözümlemeler.'))}</span></li>
        </ul>` : ''}
        <div class="gs-dugmeler">${dugmeler}</div>
        ${misafir ? `<p class="gs-not">${esc(VS.t('Örnek olayları giriş yapmadan inceleyip oynayabilirsiniz. Olay hazırlama ve tasarım araçları giriş yapıldıktan sonra açılır.'))}</p>` : ''}
      </div>
    </div>
    <div class="gs-alt koyu-alan">
      <div class="gs-kurum">${VS.kurumLogolari()}</div>
      <span class="gs-sayac" id="gs-sayac" hidden></span>
    </div>
  </section>`;
}
function calismaBolumu() {
  const V = VS.st.vaka, m = V.meta, n = sayim(V);
  const T = VS.OLAY_TURU[m.tur] || VS.OLAY_TURU.ders, altAd = (T.alt.find(([k]) => k === m.altTur) || [])[1];
  const etiket = [altAd || T.ad, m.alan, m.konum === 'kendisi' ? 'Öğrenci kendisi olarak katılır' : m.ogrenciRolu ? VS.t('Öğrenci rolü: {r}', {r: m.ogrenciRolu}) : '', m.sureDk ? VS.t('{n} dakika', {n: m.sureDk}) : ''].filter((x, i, a) => x && a.indexOf(x) === i)
    .map(t => `<span class="rozet duz">${esc(t)}</span>`).join('');
  const brif = String(m.brifing || '').trim();
  const kisa = brif.length > 260 ? brif.slice(0, 250).replace(/\s+\S*$/, '') + '...' : brif;
  return `<section class="ana-bolum" aria-labelledby="ana-calisma"><h2 id="ana-calisma">${esc(VS.t('Üzerinde çalışılan olay'))}</h2>
  <div class="ana-ust">
    <div class="ana-plan" id="ana-sahne"><div class="diorama" id="ana-diorama"><div class="diorama-taban" aria-hidden="true"></div><canvas id="ana-plan" role="img" aria-label="${esc(m.ad)} olayının ortam planı"></canvas><div class="diorama-pin" id="ana-pin" aria-hidden="true"></div></div></div>
    <div class="ana-bilgi">
      <span class="ust-not">${esc(VS.t('Kaydedilmemiş değişiklikler bu tarayıcıda saklanır'))}${ornekMi(V) ? '<span class="rozet acc">Kurgusal örnek olay</span>' : ''}</span>
      <h3 class="ana-olay-ad">${esc(m.ad)}</h3>
      ${kisa ? `<p>${esc(kisa)}</p>` : '<p>Bu olayın brifingi henüz yazılmamıştır. Olay bilgilerini tasarım görünümündeki Olay sekmesinden düzenleyebilirsiniz.</p>'}
      <div class="etiketler" style="margin:0">${etiket}</div>
      <div class="olcu"><div><b>${n.kar}</b><span>karakter</span></div><div><b>${n.bilgi}</b><span>gizli bilgi</span></div><div><b>${n.ipucu}</b><span>ipucu nesnesi</span></div></div>
      ${yzSatiri(m)}
      <div class="dugme-sira" style="justify-content:flex-start;margin-top:auto">
        <button type="button" class="d koyu" data-ana="tasarla">${IK.plan}Tasarıma devam et</button>
        <button type="button" class="d" data-ana="oyna">${IK.oyna}Oyna</button>
      </div>
    </div>
  </div></section>`;
}
function ciz() {
  const V = VS.st.vaka;
  if (!V) return;
  const misafir = VS.misafir(), calisma = calismaVar();
  sahneKap.innerHTML = sahne();
  kap.innerHTML = `
  ${calisma ? calismaBolumu() : ''}
  <section class="ana-bolum" id="ana-ornek-bolum" aria-labelledby="ana-ornek"><h2 id="ana-ornek">Örnek olaylar</h2>
    <p class="ana-giris">${esc(VS.t(misafir
      ? 'Örnekler kurgusaldır ve on dilde hazırlanmıştır. Bir örneği seçerek temel tanımlarını inceleyebilir ve oynayabilirsiniz. Önce arayüz dilindeki örnekler gösterilir; başka bir dildeki örnekleri dil süzgecinden seçebilirsiniz.'
      : 'Örnekler kurgusaldır ve on dilde hazırlanmıştır. Bir örneği seçerek inceleyebilir, oynayabilir ya da tasarımda açıp kendi olayınıza uyarlayabilirsiniz. Önce arayüz dilindeki örnekler gösterilir; başka bir dildeki örnekleri dil süzgecinden seçebilirsiniz.'))}</p>
    <div id="ana-galeri">${galeri()}</div>
  </section>
  <section class="ana-bolum" aria-labelledby="ana-surec"><h2 id="ana-surec">Çalışma sırası</h2>
    <div class="surec">
      <div><b><i>1</i>Hazırla</b><span>Senaryoyu yazınız ve dil modelinin taslağını öğe öğe onaylayınız.</span></div>
      <div><b><i>2</i>Tasarla</b><span>Ortamı planda düzenleyiniz; karakterleri ve ipucu nesnelerini yerleştiriniz.</span></div>
      <div><b><i>3</i>Oyna</b><span>Görüşmeyi öğrenci gibi deneyiniz. Karakterler dil modeli olmadan, onaylanan metinlerle yanıt verir.</span></div>
      <div><b><i>4</i>Rapor</b><span>Açılan bilgileri, iletişim ölçümlerini ve önerileri inceleyiniz; öğrenci dosyasını paylaşınız.</span></div>
    </div>
  </section>
  <section class="ana-bolum" id="ana-kurum-bolum" aria-labelledby="ana-kurum" hidden><h2 id="ana-kurum">Kurumlar</h2><p class="ana-giris" id="ana-kurum-not" hidden></p><div class="kurum-serit" id="ana-kurumlar"></div></section>
  <footer class="ana-dip">
    <div class="ad-logolar">${VS.logo('tam', 'ad-odak')}${VS.kurumLogolari()}</div>
    <span>${esc(VS.MARKA.uzun)}</span><span>Süleyman Demirel Üniversitesi Yapay Zekâ Uygulama ve Araştırma Merkezi (YAZEM)</span>
    <span class="ad-ekip"><b>${esc(VS.t('Geliştiriciler'))}</b> <span translate="no">Prof. Dr. Utku Köse</span>, <span translate="no">Enes Şenol</span></span>
    <span>Sürüm ${esc(VS.SURUM)}</span>
    <nav class="ana-bilgi-bag" aria-label="Hakkında"><button type="button" data-ana="bilgi" data-s="kilavuz">Kullanım kılavuzu</button><button type="button" data-ana="bilgi" data-s="temel">Bilimsel temeller</button><button type="button" data-ana="bilgi" data-s="ekip">Geliştiriciler</button>${VS.sunucu && VS.sunucu.kurumVar() ? '<button type="button" data-ana="bilgi" data-s="kurumlar">Kurumlar</button>' : ''}</nav></footer>`;
  planlariCiz();
  if (calisma) dioramaBagla();
  kurumSeridi();
  sayacGoster();
}
/* Ziyaretçi sayacı: bir ziyaretçi günde bir kez sayılır */
async function sayacGoster() {
  const S = VS.sunucu, el = $('#gs-sayac');
  if (!el || !S || !S.var || S.tanitim) return;
  try {
    /* Bu açılışın ziyaret kaydı tamamlandıktan sonra sayılar alınır; ilk ziyaretçi de sayaca girer */
    await new Promise(r => setTimeout(r, 0));
    if (S.ziyaretSoz) await S.ziyaretSoz;
    const d = await S.api('GET', 'api/ziyaret/sayac');
    el.textContent = VS.t('Bugün {b}, toplam {t} ziyaret', {b: VS.sayiYaz ? VS.sayiYaz(d.bugun) : d.bugun, t: VS.sayiYaz ? VS.sayiYaz(d.toplam) : d.toplam});
    el.hidden = false;
  } catch (e) { /* sayaç alınamadı */ }
}
/* Örneğin temel tanımları: tür, alan, dil, öğrenci rolü, süre, brifing ve karakterler */
async function ornekAyrinti(k) {
  const o = VS.ORNEKLER[k];
  if (!o || !o._v) return;
  const V = o._v, m = V.meta, dil = VS.olayDili(V), n = sayim(V), OT = VS.OLAY_TURU[m.tur] || VS.OLAY_TURU.ders;
  const altAd = (OT.alt.find(([x]) => x === m.altTur) || [])[1];
  const rol = m.konum === 'kendisi' ? VS.t('Öğrenci kendisi olarak katılır') : m.ogrenciRolu ? VS.t('Öğrenci rolü: {r}', {r: m.ogrenciRolu}) : '';
  const etiket = [altAd || OT.ad, VS.DILLER[dil] ? VS.DILLER[dil].ad : dil, rol, m.sureDk ? VS.t('{n} dakika', {n: m.sureDk}) : ''].filter(Boolean)
    .map((t, i) => `<span class="rozet duz"${i === 1 ? ` translate="no" lang="${dil}"` : ''}>${esc(t)}</span>`).join('');
  const kar = V.karakterler.map(c => `<li><b translate="no" lang="${dil}">${esc(c.ad)}</b><span translate="no" lang="${dil}">${esc(c.rol || '')}</span><span class="not">${esc(VS.t(VS.ETMEN[VS.etmenTuru(c)].uzun))}</span></li>`).join('');
  const gorev = (m.gorevler || []).map(g => `<li translate="no" lang="${dil}">${esc(g.ad || g.metin || g)}</li>`).join('');
  const misafir = VS.misafir();
  const dugmeler = [{ad: VS.t('Kapat')}];
  if (!misafir) dugmeler.push({ad: VS.t('Tasarımda aç')});
  dugmeler.push({ad: VS.t('Oyna'), tur: 'ana'});
  const govde = `<div class="oa-ust"><canvas class="oa-plan" aria-hidden="true"></canvas><div class="oa-bilgi">
      <p class="oa-alan" translate="no" lang="${dil}">${esc(m.alan)}</p><div class="etiketler">${etiket}</div>
      <div class="olcu"><div><b>${n.kar}</b><span>karakter</span></div><div><b>${n.bilgi}</b><span>gizli bilgi</span></div><div><b>${n.ipucu}</b><span>ipucu nesnesi</span></div></div></div></div>
    <h4 class="oa-baslik">${esc(VS.t('Brifing'))}</h4><p class="oa-metin" translate="no" lang="${dil}">${esc(m.brifing || '')}</p>
    <h4 class="oa-baslik">${esc(VS.t('Karakterler'))}</h4><ul class="oa-kar">${kar}</ul>
    ${gorev ? `<h4 class="oa-baslik">${esc(VS.t('Görevler'))}</h4><ul class="duz">${gorev}</ul>` : ''}
    <p class="not oa-not">${esc(VS.t(misafir ? 'Bu örnek kurgusaldır. Oynarken karakterlerle yazışarak ya da sesli konuşarak görüşürsünüz; görüşmenin sonunda raporunuz açılır. Olay giriş yapmadan değiştirilemez.' : 'Bu örnek kurgusaldır. Tasarımda açıldığında üzerinde çalıştığınız olayın yerine geçer.'))}</p>`;
  const p = VS.modal({baslik: m.ad, govde, genis: true, dugmeler});
  const c = document.querySelector('#modal-govde .oa-plan');
  if (c) requestAnimationFrame(() => { const r = c.getBoundingClientRect(); VS.planResmi(V, c, r.width || 220, r.height || 160, 6); });
  const bas = document.getElementById('modal-baslik');
  if (bas) { bas.setAttribute('translate', 'no'); bas.setAttribute('lang', dil); }
  const i = await p;
  if (bas) { bas.removeAttribute('translate'); bas.removeAttribute('lang'); }
  if (i === dugmeler.length - 1) ornekAc(k, 'oyna');
  else if (i === 1 && !misafir) ornekAc(k, 'tasarla');
}
async function ornekAc(k, mod) {
  const o = VS.ORNEKLER[k];
  if (!o) return;
  if (VS.misafir()) {
    VS.st.misafirOrnek = k;
    VS.vakaKur(o.kur(), false);
    VS.misafirUygula();
    VS.modSec(mod === 'tasarla' ? 'ana' : 'oyna');
    return;
  }
  if (VS.st.vaka.meta.ad !== o._ad && calismaVar() && !await VS.onay(VS.t('Örnek olay açılsın mı?'), VS.t('"{ad}" örneği üzerinde çalıştığınız olayın yerine açılacaktır. Önceki olayı korumak için önce Dosya menüsünden kaydediniz.', {ad: o._ad || o.ad}), VS.t('Örneği aç'))) return;
  if (VS.st.vaka.meta.ad !== o._ad) VS.vakaKur(o.kur());
  VS.st.acildi = true;
  VS.modSec(mod);
}
/* ODAK'ı kullanan ve iş birliği yapılan kurumların logoları; yönetim panelinden açılır */
async function kurumSeridi() {
  const S = VS.sunucu;
  if (!S || !S.kurumVar()) return;
  const d = await S.kurumlar(), b = $('#ana-kurum-bolum');
  if (!b || !d.gorunur || !d.kurumlar.length) return;
  b.querySelector('h2').textContent = d.baslik || 'Kurumlar';
  const n = $('#ana-kurum-not');
  n.textContent = d.aciklama || ''; n.hidden = !d.aciklama;
  $('#ana-kurumlar').innerHTML = d.kurumlar.map(k => `<button type="button" class="kurum-mini" data-ana="bilgi" data-s="kurumlar" title="${esc(k.ad)}"><span class="kurum-logo">${S.kurumLogo(k)}</span><span>${esc(k.ad)}</span></button>`).join('');
  b.hidden = false;
}
function planlariCiz() {
  const V = VS.st.vaka, c = $('#ana-plan');
  if (c && V) {
    const kutu = $('#ana-sahne').getBoundingClientRect();
    const en = Math.max(200, Math.min(kutu.width - 44, 680));
    const oran = V.oda.h / V.oda.w;
    const boy = Math.min(en * oran, Math.max(180, kutu.height - 44), 420);
    const en2 = Math.min(en, boy / oran);
    const en3 = Math.min(en2 * 0.95, kutu.width * 0.74), boy3 = en3 * oran;
    c.style.width = en3 + 'px'; c.style.height = boy3 + 'px';
    const d = $('#ana-diorama'); d.style.width = en3 + 'px'; d.style.height = boy3 + 'px';
    VS.planResmi(V, c, en3, boy3, 4);
    /* Karakterler planın üzerinde ayakta duran figürler olarak görünür */
    const o = V.oda, sk = Math.min((en3 - 8) / o.w, (boy3 - 8) / o.h), ox = (en3 - o.w * sk) / 2, oy = (boy3 - o.h * sk) / 2;
    $('#ana-pin').innerHTML = (V.karakterler || []).map((k, i) => `<span class="pin" style="left:${(ox + (k.x + 0.5) * sk).toFixed(1)}px;top:${(oy + (k.y + 0.5) * sk).toFixed(1)}px;--pr:${esc(k.gorunum && k.gorunum.renk || '#5a6f8a')};--pg:${i * 90}ms"><i>${esc(String(k.ad || '?').trim().charAt(0).toLocaleUpperCase('tr-TR'))}</i><small>${esc(k.ad || '')}</small></span>`).join('');
  }
  for (const k of kap.querySelectorAll('canvas[data-ornek]')) {
    const o = VS.ORNEKLER[k.dataset.ornek];
    if (!o || !o._v) continue;
    const r = k.getBoundingClientRect();
    VS.planResmi(o._v, k, r.width || 132, r.height || 92, 6);
  }
}
let gozcu = null;
/* Diorama: imleçle hafifçe döner */
function dioramaBagla() {
  const sh = $('#ana-sahne');
  if (!sh) return;
  sh.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || VS.hareketAzalt()) return;
    const r = sh.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    sh.style.setProperty('--rx', (50 - y * 14).toFixed(2) + 'deg'); sh.style.setProperty('--rz', (-32 + x * 20).toFixed(2) + 'deg');
  });
  sh.addEventListener('pointerleave', () => { sh.style.removeProperty('--rx'); sh.style.removeProperty('--rz'); });
}
VS.ana = {ciz, planlariCiz, dilSifirla: () => { suz.dil = null; }, ornekAyrinti};
VS.kanca('ana', () => { if (VS.st.mod === 'ana') ciz(); });
if ('ResizeObserver' in window) { gozcu = new ResizeObserver(() => { if (VS.st.mod === 'ana') planlariCiz(); }); gozcu.observe(kap); }

const tikla = async e => {
  const b = e.target.closest('[data-ana]');
  if (!b) return;
  const i = b.dataset.ana;
  if (i === 'hazirla') VS.hazirla.yeniAc();
  else if (i === 'tasarla' || i === 'oyna') VS.modSec(i);
  else if (i === 'giris') { const S = VS.sunucu; if (S && S.ac) S.ac(S.var ? 'giris' : 'tanitim'); }
  else if (i === 'ornekler') { const b = $('#ana-ornek-bolum'); if (b) b.scrollIntoView({behavior: VS.hareketAzalt() ? 'auto' : 'smooth', block: 'start'}); }
  else if (i === 'ayrinti') ornekAyrinti(b.dataset.ad);
  else if (i === 'ac') { $('#vaka-dosya').value = ''; $('#vaka-dosya').click(); }
  else if (i === 'bilgi') { if (VS.bilgiAc) VS.bilgiAc(b.dataset.s); }
  else if (i === 'foto') { if (VS.fotoOrtam) VS.fotoOrtam.ac({hedef: 'yeni'}); }
  else if (i === 'suz') { suz[b.dataset.f] = b.dataset.v; galeriYenile(); const ilk = $('#ana-galeri [data-ana="suz"][data-f="' + b.dataset.f + '"][aria-pressed="true"]'); if (ilk) ilk.focus(); }
  else if (i === 'bos') VS.bosOlayAc();
  else if (i === 'ornek') ornekAyrinti(b.dataset.ad);
};
kap.addEventListener('click', tikla);
sahneKap.addEventListener('click', tikla);

/* ---------- Boş olaydan başlama ----------
   Dil modeli kullanılmaz: ad, tür ve başlangıç ortamı seçilir; olay Tasarla bölümünde hazırlık adımlarıyla açılır */
VS.bosOlayAc = async () => {
  const S = {tur: 'ders', ortam: 'bos'}, g = document.createElement('div');
  g.className = 'bo';
  const tur = () => `<div class="olay-tur" role="radiogroup" aria-label="Olay türü">${Object.entries(VS.OLAY_TURU).map(([k, x]) => `<button type="button" role="radio" aria-checked="${S.tur === k}" data-bo="tur" data-t="${k}">${esc(x.ad)}</button>`).join('')}</div><p class="not" style="margin:6px 0 0">${esc(VS.OLAY_TURU[S.tur].aciklama)}</p>`;
  const sirali = ['bos'].concat(VS.ORTAM_SIRA.filter(k => k !== 'bos'));
  g.innerHTML = `<p class="not" style="margin:0 0 14px">Bu yolda yapay zekâ kullanılmaz. Seçimleriniz sonradan Tasarla bölümünden değiştirilebilir.</p>
    ${calismaVar() ? `<p class="uyari">${esc(VS.t('Yeni olay, üzerinde çalıştığınız "{ad}" olayının yerine açılır. Önceki olayı korumak için önce Dosya menüsünden kaydediniz.', {ad: VS.st.vaka.meta.ad}))}</p>` : ''}
    <label class="alan"><span>Olay adı</span><input type="text" id="bo-ad" placeholder="Öğrenci işlerinde ilk gün" autocomplete="off"></label>
    <div class="alan"><span>Olay türü</span><div id="bo-tur">${tur()}</div></div>
    <div class="alan" style="margin-bottom:0"><span>Başlangıç ortamı</span><div class="bo-ortam" role="radiogroup" aria-label="Başlangıç ortamı">${sirali.map(k => `<button type="button" role="radio" aria-checked="${k === 'bos'}" data-bo="ortam" data-o="${k}"><canvas aria-hidden="true"></canvas><span>${esc(k === 'bos' ? VS.t('Boş oda') : VS.t(VS.SABLONLAR[k].ad))}</span></button>`).join('')}</div></div>`;
  g.addEventListener('click', e => {
    const b = e.target.closest('[data-bo]');
    if (!b) return;
    if (b.dataset.bo === 'tur') { S.tur = b.dataset.t; g.querySelector('#bo-tur').innerHTML = tur(); const o = g.querySelector(`[data-t="${S.tur}"]`); if (o) o.focus(); }
    else { S.ortam = b.dataset.o; for (const x of g.querySelectorAll('[data-bo=ortam]')) x.setAttribute('aria-checked', String(x === b)); }
  });
  const p = VS.modal({baslik: VS.t('Boş olaydan başla'), govde: g, genis: true, dugmeler: [{ad: VS.t('Vazgeç')}, {ad: VS.t('Olayı oluştur'), tur: 'ana'}]});
  requestAnimationFrame(() => { for (const b of g.querySelectorAll('[data-bo=ortam]')) { const c = b.querySelector('canvas'); try { VS.planResmi({oda: VS.SABLONLAR[b.dataset.o].kur().oda, nesneler: VS.SABLONLAR[b.dataset.o].kur().nesneler, karakterler: [], baslangic: null, meta: {}}, c, 112, 76, 5); } catch (x) { /* önizleme çizilemezse yalnızca ad görünür */ } } const ad = g.querySelector('#bo-ad'); if (ad && !VS.ekran.telefon()) ad.focus(); });
  if (await p !== 1) return;
  const V = VS.bosVaka(S.ortam), ad = g.querySelector('#bo-ad').value.trim();
  if (ad) V.meta.ad = ad;
  Object.assign(V.meta, {tur: S.tur, altTur: '', konum: null, degerlendirme: null, erisim: null, gizlilik: null});
  VS.olayTuruDuzelt(V.meta);
  if (V.meta.konum === 'kendisi') V.meta.ogrenciRolu = 'Öğrenci';
  VS.vakaKur(V, false);
  VS.st.sol = S.ortam === 'bos' ? 'sablon' : 'nesne'; VS.st.sag = 'vaka'; VS.ozellik.yer.kok = '';
  VS.modSec('tasarla');
  if (VS.darSekme && VS.ekran.tek()) VS.darSekme('ayar');
  VS.tost(VS.t('Olay oluşturuldu. Olay sekmesindeki hazırlık adımları yapılacakları sırayla gösterir.'), 5200);
};
}
