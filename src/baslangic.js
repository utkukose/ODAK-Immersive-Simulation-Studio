/* ODAK: başlangıç görünümü. Üzerinde çalışılan olay, yeni olay seçenekleri, örnek olaylar ve çalışma sırası */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const kap = $('#ana-ic');
const IK = {
  hazirla: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
  bos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 10h10v10.5M13.5 14.5h7"/></svg>',
  ac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7V18a1.5 1.5 0 0 0 1.5 1.5h14A1.5 1.5 0 0 0 20.5 18V9.5A1.5 1.5 0 0 0 19 8h-7l-2-2.5H5A1.5 1.5 0 0 0 3.5 7z"/></svg>',
  oyna: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
  foto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5h3.2l1.7-2.6h7.2l1.7 2.6h3.2V19h-17z"/><circle cx="12" cy="13.4" r="3.5"/></svg>',
  yz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/></svg>'
};
const KAYNAK_AD = {claude: 'Claude', yerel: 'kurum sunucusundaki yerel dil modeli', kural: 'kural tabanlı ayrıştırıcı'};
VS.kaynakAdi = (k, model) => (KAYNAK_AD[k] || 'dil modeli') + (k === 'yerel' && model ? ' (' + model + ')' : '');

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
function ciz() {
  const V = VS.st.vaka;
  if (!V) return;
  const m = V.meta, n = sayim(V);
  const T = VS.OLAY_TURU[m.tur] || VS.OLAY_TURU.ders, altAd = (T.alt.find(([k]) => k === m.altTur) || [])[1];
  const etiket = [altAd || T.ad, m.alan, m.konum === 'kendisi' ? 'Öğrenci kendisi olarak katılır' : m.ogrenciRolu ? VS.t('Öğrenci rolü: {r}', {r: m.ogrenciRolu}) : '', m.sureDk ? VS.t('{n} dakika', {n: m.sureDk}) : ''].filter((x, i, a) => x && a.indexOf(x) === i)
    .map(t => `<span class="rozet duz">${esc(t)}</span>`).join('');
  const brif = String(m.brifing || '').trim();
  const kisa = brif.length > 260 ? brif.slice(0, 250).replace(/\s+\S*$/, '') + '...' : brif;
  kap.innerHTML = `
  <section class="ana-ust" aria-label="Üzerinde çalışılan olay">
    <div class="ana-plan" id="ana-sahne"><div class="diorama" id="ana-diorama"><div class="diorama-taban" aria-hidden="true"></div><canvas id="ana-plan" role="img" aria-label="${esc(m.ad)} olayının ortam planı"></canvas><div class="diorama-pin" id="ana-pin" aria-hidden="true"></div></div></div>
    <div class="ana-bilgi">
      <span class="ust-not">Üzerinde çalışılan olay${ornekMi(V) ? '<span class="rozet acc">Kurgusal örnek olay</span>' : ''}</span>
      <h1>${esc(m.ad)}</h1>
      ${kisa ? `<p>${esc(kisa)}</p>` : '<p>Bu olayın brifingi henüz yazılmamıştır. Olay bilgilerini tasarım görünümündeki Olay sekmesinden düzenleyebilirsiniz.</p>'}
      <div class="etiketler" style="margin:0">${etiket}</div>
      <div class="olcu"><div><b>${n.kar}</b><span>karakter</span></div><div><b>${n.bilgi}</b><span>gizli bilgi</span></div><div><b>${n.ipucu}</b><span>ipucu nesnesi</span></div></div>
      ${yzSatiri(m)}
      <div class="dugme-sira" style="justify-content:flex-start;margin-top:auto">
        <button type="button" class="d koyu" data-ana="tasarla">${IK.bos}Tasarıma devam et</button>
        <button type="button" class="d" data-ana="oyna">${IK.oyna}Oyna</button>
      </div>
    </div>
  </section>
  <section class="ana-bolum" aria-labelledby="ana-yeni"><h2 id="ana-yeni">Yeni olay</h2>
    <div class="yeni-izgara">
      <button type="button" class="yeni vurgu" data-ana="hazirla">${IK.hazirla}<b>Senaryodan hazırla</b><span>Olayı birkaç cümleyle anlatınız. Dil modeli bir taslak ve diyaloglar çıkarır; her öğe sizin onayınızdan sonra olaya girer.</span></button>
      <button type="button" class="yeni" data-ana="bos">${IK.bos}<b>Boş ortamla başla</b><span>Bir oda şablonu seçip nesneleri, karakterleri ve gizli bilgileri kendiniz yerleştiriniz.</span></button>
      <button type="button" class="yeni" data-ana="foto">${IK.foto}<b>Fotoğraftan ortam</b><span>Bir mekânın fotoğrafını çekiniz ya da yükleyiniz. Oda planı ve nesneler onayınıza bir taslak olarak gelir.</span></button>
      <button type="button" class="yeni" data-ana="ac">${IK.ac}<b>Olay dosyası aç</b><span>Daha önce kaydettiğiniz .json olay dosyasını yükleyiniz.</span></button>
    </div>
  </section>
  <section class="ana-bolum" aria-labelledby="ana-ornek"><h2 id="ana-ornek">Örnek olaylar</h2>
    <p class="ana-giris">Örnekler kurgusaldır ve on dilde hazırlanmıştır: Türkçe, İngilizce, İspanyolca, Fransızca, Almanca, İtalyanca, Çince, Japonca, Rusça ve Hintçe. Öğrenci olayı ve raporunu olayın dilinde görür.</p>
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
  <footer class="ana-dip"><b>${esc(VS.MARKA.ad)}</b><span>${esc(VS.MARKA.uzun)}</span><span>Süleyman Demirel Üniversitesi Yapay Zekâ Uygulama ve Araştırma Merkezi (YAZEM)</span><span>Sürüm ${esc(VS.SURUM)}</span>
    <nav class="ana-bilgi-bag" aria-label="Hakkında"><button type="button" data-ana="bilgi" data-s="kilavuz">Kullanım kılavuzu</button><button type="button" data-ana="bilgi" data-s="temel">Bilimsel temeller</button><button type="button" data-ana="bilgi" data-s="ekip">Geliştiriciler</button>${VS.sunucu && VS.sunucu.kurumVar() ? '<button type="button" data-ana="bilgi" data-s="kurumlar">Kurumlar</button>' : ''}</nav></footer>`;
  planlariCiz();
  dioramaBagla();
  kurumSeridi();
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
VS.ana = {ciz, planlariCiz};
VS.kanca('ana', () => { if (VS.st.mod === 'ana') ciz(); });
if ('ResizeObserver' in window) { gozcu = new ResizeObserver(() => { if (VS.st.mod === 'ana') planlariCiz(); }); gozcu.observe(kap); }

kap.addEventListener('click', async e => {
  const b = e.target.closest('[data-ana]');
  if (!b) return;
  const i = b.dataset.ana;
  if (i === 'tasarla' || i === 'oyna' || i === 'hazirla') VS.modSec(i);
  else if (i === 'ac') { $('#vaka-dosya').value = ''; $('#vaka-dosya').click(); }
  else if (i === 'bilgi') { if (VS.bilgiAc) VS.bilgiAc(b.dataset.s); }
  else if (i === 'foto') { if (VS.fotoOrtam) VS.fotoOrtam.ac({hedef: 'yeni'}); }
  else if (i === 'suz') { suz[b.dataset.f] = b.dataset.v; galeriYenile(); const ilk = $('#ana-galeri [data-ana="suz"][data-f="' + b.dataset.f + '"][aria-pressed="true"]'); if (ilk) ilk.focus(); }
  else if (i === 'bos') {
    if (!await VS.onay('Boş ortamla yeni olay açılsın mı?', 'Üzerinde çalıştığınız olayın yerine boş bir olay açılacaktır. Önceki olayı korumak için önce Dosya menüsünden kaydediniz.', 'Yeni olay')) return;
    VS.vakaKur(VS.bosVaka('bos'));
    VS.st.sol = 'sablon'; VS.st.sag = 'vaka';
    VS.modSec('tasarla');
    if (VS.darSekme && matchMedia('(max-width: 900px)').matches) VS.darSekme('nesne');
  } else if (i === 'ornek') {
    const o = VS.ORNEKLER[b.dataset.ad];
    if (!o) return;
    if (VS.st.vaka.meta.ad !== o._ad && !await VS.onay('Örnek olay açılsın mı?', '"' + (o._ad || o.ad) + '" örneği üzerinde çalıştığınız olayın yerine açılacaktır. Önceki olayı korumak için önce Dosya menüsünden kaydediniz.', 'Örneği aç')) return;
    if (VS.st.vaka.meta.ad !== o._ad) VS.vakaKur(o.kur());
    VS.modSec('tasarla');
  }
});
}
