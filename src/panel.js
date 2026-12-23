/* ODAK: hesap paneli. Öğrenci için ödevler; öğretim elemanı için olaylar, kütüphane ve dersler; yönetici için yönetim bölümleri */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const S = VS.sunucu;
const kap = $('#panel-ic');
const P = VS.panel = {bolum: null, ders: null, odev: null, sonucSekme: 'liste', durum: 'bekliyor', kul: {ara: '', rol: ''}, bas: 'bekliyor', kut: 'istek', ait: 'istek', nis: 'istek', nkSekme: 'katalog', den: {sayfa: 0, eylem: '', ara: ''}, dersSekme: 'odevler',
  ep: 'toplu', tp: null, kay: 'islem', gk: {sayfa: 0, sonuc: '', ara: ''}, zk: {sayfa: 0}};

/* ---------- Biçimlendirme ---------- */
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
/* Tarih, süre ve sayılar arayüz dilinin biçimiyle yazılır; Türkçede eski biçim korunur */
const tarih = (sn, saatli = true) => {
  if (!sn) return '';
  const d = new Date(sn * 1000);
  if (VS.dilEtkin && VS.dilEtkin !== 'tr') return VS.tarihYaz(d, saatli);
  return d.getDate() + ' ' + AYLAR[d.getMonth()] + ' ' + d.getFullYear() + (saatli ? ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') : '');
};
const T = (m, p) => VS.t(m, p);
const once = sn => {
  if (!sn) return T('hiç');
  const f = Math.round(Date.now() / 1000 - sn);
  if (f < 60) return T('az önce');
  if (f < 3600) return T('{n} dakika önce', {n: Math.floor(f / 60)});
  if (f < 86400) return T('{n} saat önce', {n: Math.floor(f / 3600)});
  if (f < 86400 * 30) return T('{n} gün önce', {n: Math.floor(f / 86400)});
  return tarih(sn, false);
};
const kalan = sn => {
  const f = sn - Date.now() / 1000;
  if (f <= 0) return T('Süre doldu');
  if (f < 3600) return T('{n} dakika kaldı', {n: Math.ceil(f / 60)});
  if (f < 86400) return T('{n} saat kaldı', {n: Math.ceil(f / 3600)});
  return T('{n} gün kaldı', {n: Math.ceil(f / 86400)});
};
const boyut = b => b > 1048576 ? VS.sayiYaz(b / 1048576, 1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
const sayi = n => Number(n || 0).toLocaleString(VS.yerel());
const IK = {
  geri: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  kopya: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  indir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  arti: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  oyna: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
  evet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  hayir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 7l10 10M17 7 7 17"/></svg>',
  uyari: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2v.3"/></svg>',
  yukari: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14.5l6-6 6 6"/></svg>',
  asagi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg>',
  zarf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6" stroke-linecap="round"/></svg>',
};
const rozet = (metin, tur = 'duz') => `<span class="rozet ${tur}">${esc(metin)}</span>`;

/* ---------- Bölümler ---------- */
const BOLUMLER = {
  odevler: ['Ödevlerim', 'ogrenci'], acik: ['Açık olaylar', 'ortak'], aistek: ['Açık olay istekleri', 'yonetici'],
  olaylar: ['Olaylarım', 'ogretim'], kutuphane: ['Olay kütüphanesi', 'ogretim'], nkutuphane: ['Nesne kütüphanesi', 'ogretim'], dersler: ['Derslerim', 'ogretim'], nistek: ['Nesne istekleri', 'yonetici'],
  ozet: ['Özet', 'yonetici'], basvurular: ['Başvurular', 'yonetici'], kullanicilar: ['Kullanıcılar', 'yonetici'], kistek: ['Olay kütüphanesi istekleri', 'yonetici'],
  model: ['Dil modeli', 'yonetici'], eposta: ['E-posta', 'yonetici'], ayarlar: ['Ayarlar', 'yonetici'], denetim: ['Kayıtlar', 'yonetici'],
  paylasimlar: ['Paylaşım bağlantıları', 'yonetici'], kurumlar: ['Kurumlar', 'yonetici'], hesabim: ['Hesabım', 'hesap'],
};
function izinli() {
  if (!S.ben) return [];
  if (S.ben.rol === 'ogrenci') return ['odevler', 'acik', 'hesabim'];
  const l = ['olaylar', 'kutuphane', 'nkutuphane', 'dersler', 'acik', 'hesabim'];
  if (S.ben.rol === 'yonetici') l.unshift('ozet', 'basvurular', 'kullanicilar', 'kistek', 'aistek', 'nistek', 'paylasimlar', 'kurumlar', 'model', 'eposta', 'ayarlar', 'denetim');
  return l;
}
let rozetler = {};
function ciz() {
  if (!S.ben) { kap.innerHTML = ''; return; }
  const l = izinli();
  if (!l.includes(P.bolum)) P.bolum = l[0];
  const grup = (ad, adlar) => adlar.length ? `<div class="pn-grup"><span>${ad}</span>${adlar.map(k => `<button type="button" data-pb="${k}" aria-current="${P.bolum === k}">${esc(BOLUMLER[k][0])}${rozetler[k] ? `<i>${rozetler[k]}</i>` : ''}</button>`).join('')}</div>` : '';
  const ortak = S.ben.rol === 'ogrenci' ? 'ogrenci' : 'ogretim', grubu = k => BOLUMLER[k][1] === 'ortak' ? ortak : BOLUMLER[k][1];
  const yon = l.filter(k => grubu(k) === 'yonetici'), og = l.filter(k => grubu(k) === 'ogretim'), ogr = l.filter(k => grubu(k) === 'ogrenci'), hs = l.filter(k => grubu(k) === 'hesap');
  kap.innerHTML = `${S.tanitim ? `<div class="pn-tanitim">${IK.uyari}<span>Tanıtım kipi: Bu ekranlar örnek verilerle çalışır. E-posta gönderilmez ve değişiklikler sayfa yenilenince kaybolur.</span></div>` : ''}
    <div class="pn-duzen"><nav class="pn-nav" aria-label="Panel bölümleri">${grup('Yönetim', yon)}${grup('Öğretim', og)}${grup('Öğrenci', ogr)}${grup('Hesap', hs)}</nav><div class="pn-icerik" id="pn-icerik"></div></div>`;
  /* Dar ekranda bölüm düğmeleri yatay kayar; açık bölüm görünür alana getirilir */
  const nav = kap.querySelector('.pn-nav'), ak = nav && nav.querySelector('[aria-current=true]');
  if (ak && nav.scrollWidth > nav.clientWidth) { const r = ak.getBoundingClientRect(), nr = nav.getBoundingClientRect(); nav.scrollLeft += (r.left + r.width / 2) - (nr.left + nr.width / 2); }
  bolumCiz();
}
P.ciz = ciz;
P.ac = (bolum, ek) => { P.bolum = bolum; Object.assign(P, ek || {}); if (VS.st.mod !== 'panel') VS.modSec('panel'); else ciz(); };
const icerik = () => $('#pn-icerik');
async function bolumCiz() {
  const el = icerik();
  if (!el) return;
  el.innerHTML = '<div class="pn-yukleniyor" aria-busy="true"><i></i><i></i><i></i></div>';
  try {
    const f = CIZICI[P.bolum];
    el.innerHTML = await f();
    el.querySelectorAll('.pn-giris').forEach((x, i) => { x.style.setProperty('--i', i); });
    if (P.bolum === 'ozet' || (P.bolum === 'denetim' && P.kay === 'ziyaret')) grafikBagla(el);
    if (P.bolum === 'eposta' && P.ep === 'yaz') tpSayiGuncelle(0);
    if (VS.rehber) VS.rehber.kontrol();
  } catch (e) {
    if (e.kod === 401) return;
    el.innerHTML = `<div class="pn-bos">${IK.uyari}<h2>Bölüm yüklenemedi</h2><p class="not">${esc(e.message)}</p><button class="d" data-pa="yenile">Yeniden dene</button></div>`;
  }
}
const ust = (baslik, aciklama, eylemler = '') => `<header class="pn-ust"><div><h1>${esc(baslik)}</h1>${aciklama ? `<p class="not">${aciklama}</p>` : ''}</div>${eylemler ? `<div class="dugme-sira">${eylemler}</div>` : ''}</header>`;
const bos = (baslik, metin, eylem = '') => `<div class="pn-bos"><h2>${esc(baslik)}</h2><p class="not">${metin}</p>${eylem}</div>`;

const CIZICI = {};

/* ---------- Öğrenci: ödevler ---------- */
CIZICI.odevler = async () => {
  const d = await S.api('GET', 'api/odevlerim');
  const kartlar = d.odevler.map(o => {
    const gecti = o.bitis && o.bitis < d.zaman, bitti = o.yapilan >= o.hak, baslamadi = o.baslangic && o.baslangic > d.zaman;
    const durum = bitti ? rozet('Tamamlandı', 'iyi') : gecti ? rozet('Süre doldu', 'kotu') : baslamadi ? rozet('Henüz başlamadı') : o.bitis ? rozet(kalan(o.bitis), 'acc') : rozet('Süresiz');
    return `<article class="pn-kart pn-giris odev"><header><div><h3 translate="no">${esc(o.baslik)}</h3><p class="not">${esc(o.ders)}, ${esc(o.ogretim || '')}</p></div>${durum}</header>
      <dl class="pn-ozellik"><div><dt>Son gün</dt><dd>${o.bitis ? esc(tarih(o.bitis)) : 'Belirtilmedi'}</dd></div><div><dt>Deneme</dt><dd>${o.yapilan} / ${o.hak}</dd></div><div><dt>En yüksek puan</dt><dd>${o.en_iyi == null ? 'Yok' : o.en_iyi}</dd></div></dl>
      <div class="dugme-sira">${bitti ? '<p class="not" style="margin:0">Deneme hakkınız kalmamıştır.</p>' : gecti ? '<p class="not" style="margin:0">Teslim süresi dolmuştur.</p>' : `<button class="d ana" data-pa="odev-basla" data-id="${o.id}"${baslamadi ? ' disabled' : ''}>${IK.oyna}${o.yapilan ? 'Yeniden dene' : 'Başla'}</button>`}</div></article>`;
  }).join('');
  return ust('Ödevlerim', 'Öğretim elemanlarınızın verdiği olaylar burada listelenir. Görüşmeyi bitirdiğinizde raporunuz öğretim elemanınıza otomatik olarak iletilir.', `<button class="d" data-pa="derse-katil">${IK.arti}Derse katıl</button>`)
    + (kartlar ? `<div class="pn-izgara">${kartlar}</div>` : bos('Henüz ödev yok', 'Bir derse katıldıktan sonra öğretim elemanınızın verdiği ödevler burada görünür.', `<button class="d ana" data-pa="derse-katil">Derse katıl</button>`));
};

/* ---------- Öğretim: olaylarım ---------- */
const KUT = {yok: '', istek: ['Kütüphane incelemesinde', 'acc'], onayli: ['Kütüphanede', 'iyi'], red: ['Kütüphaneye alınmadı', 'kotu']};
const ACIK = {istek: ['İncelemede', 'acc'], onayli: ['Yayında', 'iyi'], red: ['Yayımlanmadı', 'kotu']};
const turAd = t => (VS.OLAY_TURU[t] || VS.OLAY_TURU.ders).ad;
function acikHucre(o) {
  if (o.erisim !== 'acik') return `<span class="not">Derste atanır</span>`;
  const d = ACIK[o.acik];
  const dug = o.acik === 'onayli' ? `<button class="d kucuk" data-pa="olay-acik-sonuc" data-id="${o.id}">Kullanım (${o.acik_kullanim || 0})</button><button class="d kucuk" data-pa="olay-acik-kaldir" data-id="${o.id}">Yayından kaldır</button>`
    : o.acik === 'istek' ? '' : `<button class="d kucuk" data-pa="olay-acik" data-id="${o.id}">Yayımlama isteği</button>`;
  return `<div class="pn-acik">${d ? rozet(d[0], d[1]) : ''}${dug}</div>`;
}
let olayOnbellek = [];
const PAYLASIM = {gizli: ['Gizli bağlantı', 'acc'], herkes: ['Herkese açık bağlantı', 'iyi']};
CIZICI.olaylar = async () => {
  const d = await S.api('GET', 'api/olaylar');
  olayOnbellek = d.olaylar;
  const k = VS.st.sunucuKayit, V = VS.st.vaka, bagli = k && V && k.kimlik === V.kimlik;
  const acik = V ? `<div class="pn-kart pn-giris acik-olay"><div><span class="not">Açık olay</span><h3 translate="no">${esc(V.meta.ad)}</h3><p class="not">${bagli ? 'Sunucudaki kaydına bağlıdır; değişiklikler kendiliğinden kaydedilir.' : 'Bu olay yalnızca bu tarayıcıda saklanmaktadır.'}</p></div>
    <div class="dugme-sira">${bagli ? rozet('Sunucuya bağlı', 'iyi') : `<button class="d ana" data-pa="olay-kaydet">Sunucuya kaydet</button>`}<button class="d" data-pa="git" data-mod="tasarla">Tasarıma git</button></div></div>` : '';
  const satirlar = d.olaylar.map(o => {
    const kt = KUT[o.kutuphane];
    const pb = PAYLASIM[o.paylasim];
    return `<tr class="pn-giris"><td><b translate="no">${esc(o.baslik)}</b><span class="not">${esc(turAd(o.tur))}, ${o.alan ? `<span translate="no">${esc(o.alan)}</span>` : esc(VS.t('alan belirtilmedi'))}</span></td><td>${esc(once(o.guncelleme))}</td><td>${boyut(o.boyut)}</td><td>${kt ? rozet(kt[0], kt[1]) : ''}</td><td>${acikHucre(o)}</td>
      <td><div class="pn-acik">${pb ? rozet(pb[0], pb[1]) : ''}<button class="d kucuk" data-pa="olay-paylas" data-id="${o.id}">${pb ? 'Ayarlar' : 'Bağlantı oluştur'}</button>${pb || o.paylasim_kullanim ? `<button class="d kucuk" data-pa="olay-paylas-sonuc" data-id="${o.id}">Sonuçlar (${o.paylasim_kullanim || 0})</button>` : ''}</div></td>
      <td class="pn-eylem"><button class="d kucuk" data-pa="olay-ac" data-id="${o.id}">Aç</button><button class="d kucuk" data-pa="olay-odev" data-id="${o.id}">Ödev ver</button>
      ${o.kutuphane === 'yok' || o.kutuphane === 'red' ? `<button class="d kucuk" data-pa="olay-kutuphane" data-id="${o.id}">Kütüphaneye gönder</button>` : ''}<button class="d kucuk tehlike" data-pa="olay-sil" data-id="${o.id}">Sil</button></td></tr>`;
  }).join('');
  return ust('Olaylarım', 'Sunucuda saklanan olaylarınız. Açtığınız olay tasarım görünümüne yüklenir ve değişiklikler kendiliğinden kaydedilir.')
    + acik + (satirlar ? `<div class="pn-tablo"><table><thead><tr><th>Olay</th><th>Son değişiklik</th><th>Boyut</th><th>Kütüphane</th><th>Açık katalog</th><th>Bağlantı</th><th><span class="gizli">Eylemler</span></th></tr></thead><tbody>${satirlar}</tbody></table></div>`
      : bos('Sunucuda kayıtlı olay yok', 'Açık olayı sunucuya kaydederek başlayabilirsiniz.'));
};

/* ---------- Herkes: açık olaylar ---------- */
const GIZ_KISA = {paylasilir: 'Sonuç olay sahibiyle paylaşılır', ozet: 'Yalnızca özet paylaşılır', ogrencide: 'Rapor yalnızca sizde kalır'};
const DEG_KISA = {puanli: 'Puanlı', gorev: 'Görev listesi', yansitma: 'Puansız yansıtma'};
CIZICI.acik = async () => {
  const d = await S.api('GET', 'api/acik');
  const gruplar = Object.keys(VS.OLAY_TURU).map(t => [t, d.olaylar.filter(o => (o.tur || 'ders') === t)]).filter(([, l]) => l.length);
  const kart = o => {
    const T = VS.OLAY_TURU[o.tur] || VS.OLAY_TURU.ders, alt = (T.alt.find(([k]) => k === o.altTur) || [])[1];
    const altBas = [alt || T.ad, o.alan].filter((x, i, l) => x && l.findIndex(y => String(y).toLocaleLowerCase('tr-TR') === String(x).toLocaleLowerCase('tr-TR')) === i).join(', ');
    return `<article class="pn-kart pn-giris"><header><div><h3 translate="no">${esc(o.baslik)}</h3><p class="not">${esc(altBas)}</p></div>${o.yapilan ? rozet(o.yapilan + ' kez yapıldı', 'iyi') : ''}</header>
      ${o.brifing ? `<p class="not pn-brifing">${esc(o.brifing)}</p>` : ''}
      <dl class="pn-ozellik"><div><dt>Süre</dt><dd>${o.sureDk ? esc(VS.t('{n} dakika', {n: o.sureDk})) : 'Belirtilmedi'}</dd></div><div><dt>Değerlendirme</dt><dd>${esc(DEG_KISA[o.degerlendirme] || 'Puanlı')}</dd></div><div><dt>Gizlilik</dt><dd>${esc(GIZ_KISA[o.gizlilik] || GIZ_KISA.paylasilir)}</dd></div></dl>
      <p class="pn-yazar">${esc([o.unvan, o.yazar].filter(Boolean).join(' '))}${o.birim ? ', ' + esc(o.birim) : ''}</p>
      <div class="dugme-sira"><button class="d ana" data-pa="acik-basla" data-id="${o.id}">${IK.oyna}${o.yapilan ? 'Yeniden yap' : 'Başla'}</button></div></article>`;
  };
  const govde = gruplar.map(([t, l]) => `<section class="pn-tur"><h2>${esc(VS.OLAY_TURU[t].ad)}</h2><p class="not">${esc(VS.OLAY_TURU[t].aciklama)}</p><div class="pn-izgara">${l.map(kart).join('')}</div></section>`).join('');
  return ust('Açık olaylar', 'Bir derse bağlı olmadan deneyimleyebileceğiniz danışmanlık, oryantasyon ve eğitim olayları. Her olayın raporunun kiminle paylaşılacağı kartında yazılıdır.')
    + (govde || bos('Açık katalogda olay yok', 'Öğretim elemanlarının yayımladığı olaylar yönetici onayından sonra burada görünür.'));
};
async function acikSonuc(id) {
  const d = await S.api('GET', 'api/olaylar/' + id + '/acik-sonuclar');
  const g = d.olay.gizlilik;
  const satir = d.satirlar.map(x => `<tr><td>${esc(x.ad || '')}</td><td>${x.puan == null ? '' : x.puan}</td><td>${x.sure ? Math.round(x.sure / 60) + ' dk' : ''}</td><td>${esc(tarih(x.olusturma))}</td></tr>`).join('');
  const cz = g !== 'ogrencide' && d.satirlar.length >= 2 ? VS.analiz.html(VS.analiz.cozumle(d.satirlar.map(x => ({rapor: x.rapor || {}, ogrenci: x.ad, puan: x.puan, platform: x.platform, zaman: x.olusturma})))) : '';
  VS.modal({baslik: d.olay.baslik + ': kullanım', govde: `<div class="olcu"><div><b>${d.deneme}</b><span>tamamlanma</span></div><div><b>${d.ogrenci}</b><span>öğrenci</span></div><div><b>${d.ortalama == null ? '–' : d.ortalama}</b><span>ortalama puan</span></div></div>
    <p class="not">${esc(VS.GIZLILIK[g] || '')}.</p>${g === 'ogrencide' ? '' : satir ? `<div class="pn-tablo"><table><thead><tr><th>Öğrenci</th><th>Puan</th><th>Süre</th><th>Tarih</th></tr></thead><tbody>${satir}</tbody></table></div>` : '<p class="not">Henüz tamamlanan deneme yok.</p>'}
    ${cz ? `<details class="az-kaynak" style="margin-top:12px"><summary>Çözümleme</summary>${cz}</details>` : ''}`,
    dugmeler: [{ad: 'Kapat', tur: 'ana'}]});
}

/* ---------- Yönetim: açık olay istekleri ---------- */
CIZICI.aistek = async () => {
  const d = await S.api('GET', 'api/yonetim/acik?durum=' + P.ait);
  if (P.ait === 'istek') { rozetler.aistek = d.olaylar.length; navRozet(); }
  const filtre = [['istek', 'İnceleme bekleyen'], ['onayli', 'Yayındaki'], ['red', 'Yayımlanmayan']].map(([k, a]) => `<button type="button" data-pa="ait-filtre" data-k="${k}" aria-pressed="${P.ait === k}">${a}</button>`).join('');
  const kartlar = d.olaylar.map(o => `<article class="pn-kart pn-giris"><header><div><h3 translate="no">${esc(o.baslik)}</h3><p class="not">${esc(turAd(o.tur))}, ${esc(o.yazar || '')}, ${esc(o.eposta)}</p></div>${rozet(GIZ_KISA[o.gizlilik] || '')}</header>
    ${o.acik_not ? `<blockquote>${esc(o.acik_not)}</blockquote>` : ''}
    ${o.acik_bayrak && o.acik_bayrak.length ? `<div class="kv-uyari">${IK.uyari}<div><b>Gerçek kişisel veri olabilecek ifadeler bulundu</b>${o.acik_bayrak.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>` : `<p class="kv-temiz">${IK.evet}Kişisel veri taramasında bulgu yok</p>`}
    ${P.ait === 'onayli' ? `<p class="not">Tamamlanma: ${o.kullanim || 0}</p>` : ''}
    <div class="dugme-sira"><button class="d" data-pa="kut-onizle" data-id="${o.id}">İçeriği incele</button>${P.ait === 'istek' ? `<button class="d ana" data-pa="ait-karar" data-k="onay" data-id="${o.id}">${IK.evet}Yayımla</button><button class="d tehlike" data-pa="ait-karar" data-k="red" data-id="${o.id}">Yayımlama</button>` : P.ait === 'onayli' ? `<button class="d tehlike" data-pa="ait-karar" data-k="kaldir" data-id="${o.id}">Yayından kaldır</button>` : ''}</div></article>`).join('');
  return ust('Açık olay istekleri', 'Derse kayıt gerekmeden bütün öğrencilere açılacak olaylar. Yayımlanan sürüm onay anındaki hâlidir; olay sahibinin sonraki değişiklikleri yeniden onaylanınca yayına girer.')
    + `<div class="pn-filtre">${filtre}</div>` + (kartlar ? `<div class="pn-liste">${kartlar}</div>` : bos('Liste boş', P.ait === 'istek' ? 'İnceleme bekleyen olay yok.' : 'Bu durumda olay yok.'));
};
async function aitKarar(id, k) {
  let not_ = '';
  if (k !== 'onay') {
    const i = await VS.modal({baslik: k === 'red' ? 'Yayımlamama gerekçesi' : 'Yayından kaldır', govde: `<label class="alan"><span>Gerekçe${k === 'red' ? ' (olay sahibine iletilir)' : ''}</span><textarea id="pk-not" rows="3"></textarea></label>`,
      dugmeler: [{ad: 'Vazgeç'}, {ad: k === 'red' ? 'Gönder' : 'Kaldır', tur: 'tehlike', fn: () => { not_ = $('#pk-not').value; }}]});
    if (i !== 1) return;
  }
  try { await S.api('POST', 'api/yonetim/acik/' + id + '/karar', {karar: k, not: not_}); VS.tost(k === 'onay' ? 'Olay açık katalogda yayımlandı.' : k === 'red' ? 'Olay sahibine bildirildi.' : 'Olay yayından kaldırıldı.'); bolumCiz(); }
  catch (e) { VS.tost(e.message, 5200); }
}

/* ---------- Ortak nesne kütüphanesi: öğretim elemanı görünümü ve yönetici incelemesi ---------- */
CIZICI.nkutuphane = async () => {
  const d = await S.api('GET', 'api/nesneler'), K = VS.kutuphane, benim = P.nkSekme === 'benim';
  const olay = VS.st.vaka ? VS.st.vaka.meta.ad : '';
  const sekme = [['katalog', 'Yayımlanan nesneler', d.nesneler.length], ['benim', 'Gönderdiklerim', d.benim.length]].map(([k, a, n]) => `<button type="button" data-pa="nk-sekme" data-k="${k}" aria-pressed="${P.nkSekme === k}">${esc(T(a))} (${n})</button>`).join('');
  const l = benim ? d.benim : d.nesneler;
  const kartlar = l.map((n, i) => K.kart(n, {durum: benim, yazar: !benim, dugmeler: benim
    ? `<button class="d tehlike" data-pa="nk-sil" data-id="${n.id}">${n.yayinda ? 'Kütüphaneden kaldır' : 'Gönderimi geri çek'}</button>`
    : olay ? `<button class="d ana" data-pa="nk-ekle" data-id="${n.id}">Açık olaya ekle</button>` : ''}).replace('class="pn-kart nk-kart"', `class="pn-kart nk-kart pn-giris" style="--i:${i}"`)).join('');
  return ust('Nesne kütüphanesi', esc(VS.t('Öğretim elemanlarının nesne atölyesinde hazırlayıp yöneticiye onaylattığı nesneler. Bir nesneyi olaya eklediğinizde tanımı olayın içine kopyalanır; kütüphanedeki sonraki değişiklikler olayı etkilemez.')) + ' '
    + (olay ? esc(VS.t('Açık olay: {ad}.', {ad: '\u0001'})).replace('\u0001', `<b translate="no">${esc(olay)}</b>`) : esc(VS.t('Nesne eklemek için önce tasarım görünümünde bir olay açınız.'))))
    + `<div class="pn-filtre">${sekme}</div>` + (kartlar ? `<div class="pn-izgara">${kartlar}</div>` : bos(benim ? 'Henüz nesne göndermediniz' : 'Kütüphane henüz boş', 'Tasarım görünümünde nesne atölyesini açıp hazırladığınız nesneyi “Ortak kütüphaneye gönder” düğmesiyle incelemeye gönderebilirsiniz.'));
};
CIZICI.nistek = async () => {
  const d = await S.api('GET', 'api/yonetim/nesneler?durum=' + P.nis);
  if (P.nis === 'istek') { rozetler.nistek = d.nesneler.length; navRozet(); }
  const filtre = [['istek', 'İnceleme bekleyen'], ['onayli', 'Yayındaki'], ['red', 'Yayımlanmayan']].map(([k, a]) => `<button type="button" data-pa="nis-filtre" data-k="${k}" aria-pressed="${P.nis === k}">${a}</button>`).join('');
  const kartlar = d.nesneler.map(n => {
    const veri = n.bayrak && n.bayrak.length ? `<div class="kv-uyari">${IK.uyari}<div><b>Gerçek kişisel veri olabilecek ifadeler bulundu</b>${n.bayrak.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>` : `<p class="kv-temiz">${IK.evet}Kişisel veri taramasında bulgu yok</p>`;
    const dug = P.nis === 'istek' ? `<button class="d ana" data-pa="nis-karar" data-k="onay" data-id="${n.id}">${IK.evet}Yayımla</button><button class="d tehlike" data-pa="nis-karar" data-k="red" data-id="${n.id}">Yayımlama</button>`
      : P.nis === 'onayli' ? `<button class="d tehlike" data-pa="nis-karar" data-k="kaldir" data-id="${n.id}">Yayından kaldır</button>` : '';
    return VS.kutuphane.kart(n, {ayrinti: true, eposta: true, dugmeler: dug, ek: veri}).replace('class="pn-kart nk-kart"', 'class="pn-kart nk-kart nk-genis pn-giris"');
  }).join('');
  return ust('Nesne istekleri', 'Öğretim elemanlarının ortak kütüphaneye gönderdiği nesneler. Eylem adlarını, öğrenciye verilecek dönüt metinlerini ve açıklamayı inceleyiniz. Yayımlanan sürüm onay anındaki hâlidir; nesne sahibinin sonraki gönderimi yeniden incelemeye düşer.')
    + `<div class="pn-filtre">${filtre}</div>` + (kartlar ? `<div class="pn-liste">${kartlar}</div>` : bos('Liste boş', P.nis === 'istek' ? 'İnceleme bekleyen nesne yok.' : 'Bu durumda nesne yok.'));
};
async function nisKarar(id, k) {
  let not_ = '';
  const i = await VS.modal({baslik: k === 'onay' ? 'Nesneyi yayımla' : k === 'red' ? 'Yayımlamama gerekçesi' : 'Yayından kaldır',
    govde: `<label class="alan"><span>${k === 'onay' ? 'Nesne sahibi için not (isteğe bağlı)' : 'Gerekçe' + (k === 'red' ? ' (nesne sahibine iletilir)' : '')}</span><textarea id="pk-not" rows="3"></textarea></label>${k === 'kaldir' ? '<p class="not">Nesneyi daha önce olaylarına ekleyen öğretim elemanlarının kopyaları etkilenmez.</p>' : ''}`,
    dugmeler: [{ad: 'Vazgeç'}, {ad: k === 'onay' ? 'Yayımla' : k === 'red' ? 'Gönder' : 'Kaldır', tur: k === 'onay' ? 'ana' : 'tehlike', fn: () => { not_ = $('#pk-not').value; }}]});
  if (i !== 1) return;
  try { await S.api('POST', 'api/yonetim/nesneler/' + id + '/karar', {karar: k, not: not_}); VS.tost(k === 'onay' ? 'Nesne ortak kütüphanede yayımlandı.' : k === 'red' ? 'Nesne sahibine bildirildi.' : 'Nesne yayından kaldırıldı.'); bolumCiz(); }
  catch (e) { VS.tost(e.message, 5200); }
}

/* ---------- Öğretim: kütüphane ---------- */
CIZICI.kutuphane = async () => {
  const d = await S.api('GET', 'api/kutuphane');
  const kartlar = d.olaylar.map(o => `<article class="pn-kart pn-giris"><header><div><h3 translate="no">${esc(o.baslik)}</h3><p class="not">${esc(o.alan || '')}</p></div></header>
    <p class="pn-yazar">${esc([o.unvan, o.yazar].filter(Boolean).join(' '))}${o.birim ? ', ' + esc(o.birim) : ''}</p>${o.kutuphane_not ? `<p class="not">${esc(o.kutuphane_not)}</p>` : ''}
    <div class="dugme-sira"><button class="d ana" data-pa="kutuphane-kopyala" data-id="${o.id}">${IK.kopya}Kopyala ve aç</button></div></article>`).join('');
  return ust('Kütüphane', 'Öğretim elemanlarının paylaştığı ve yönetici tarafından incelenen olaylar. Kopyaladığınız olay sizin olaylarınıza eklenir; özgün olay değişmez.')
    + (kartlar ? `<div class="pn-izgara">${kartlar}</div>` : bos('Kütüphane henüz boş', 'Olaylarım bölümünden bir olayı kütüphaneye gönderebilirsiniz.'));
};

/* ---------- Öğretim: dersler ---------- */
CIZICI.dersler = async () => {
  if (P.odev) return odevSonuclari();
  if (P.ders) return dersAyrinti();
  const d = await S.api('GET', 'api/dersler');
  const kartlar = d.dersler.map(x => `<article class="pn-kart pn-giris ders"><header><div><h3 translate="no">${esc(x.ad)}</h3><p class="not">${esc(x.donem || '')}</p></div>${x.acik ? rozet('Katılıma açık', 'iyi') : rozet('Katılım kapalı')}</header>
    <div class="ders-kod-kucuk"><span>Katılım kodu</span><b>${esc(x.kod)}</b></div>
    <dl class="pn-ozellik"><div><dt>Öğrenci</dt><dd>${x.uye}</dd></div><div><dt>Ödev</dt><dd>${x.odev}</dd></div></dl>
    <div class="dugme-sira"><button class="d ana" data-pa="ders-ac" data-id="${x.id}">Dersi aç</button></div></article>`).join('');
  return ust('Derslerim', 'Her ders için öğrencilerle paylaşacağınız bir katılım kodu oluşturulur. Öğrenciler kodla ve üniversite e-posta adresleriyle derse katılır.')
    + `<form class="pn-kart pn-giris pn-satir-form" data-pf="ders-ekle"><label class="alan"><span>Ders adı</span><input name="ad" required placeholder="Ör. TIP 402 Hekimlik Uygulamaları"></label><label class="alan"><span>Dönem</span><input name="donem" placeholder="2026-2027 Bahar"></label><button class="d ana" type="submit">${IK.arti}Ders oluştur</button></form>`
    + (kartlar ? `<div class="pn-izgara">${kartlar}</div>` : bos('Henüz ders yok', 'Yukarıdaki formla ilk dersinizi oluşturunuz.'));
};
async function dersAyrinti() {
  const d = await S.api('GET', 'api/dersler/' + P.ders), x = d.ders;
  if (!olayOnbellek.length) { try { olayOnbellek = (await S.api('GET', 'api/olaylar')).olaylar; } catch (e) { olayOnbellek = []; } }
  const odevler = d.odevler.map(o => `<tr class="pn-giris"><td><b>${esc(o.baslik)}</b><span class="not">Veriliş: ${esc(tarih(o.olusturma, false))}</span></td><td>${o.bitis ? esc(tarih(o.bitis)) : 'Süresiz'}</td><td>${o.hak}</td>
    <td>${o.tamamlayan} / ${d.uyeler.length}</td><td>${o.ortalama == null ? '' : `<span class="puan-cubuk" style="--p:${o.ortalama}"><b>${o.ortalama}</b></span>`}</td>
    <td class="pn-eylem"><button class="d kucuk" data-pa="odev-sonuc" data-id="${o.id}">Sonuçlar</button><button class="d kucuk tehlike" data-pa="odev-sil" data-id="${o.id}">Sil</button></td></tr>`).join('');
  const uyeler = d.uyeler.map(u => `<tr class="pn-giris"><td><b>${esc(u.ad)}</b></td><td>${esc(u.eposta)}</td><td>${esc(tarih(u.katilim, false))}</td><td>${u.deneme}</td>
    <td class="pn-eylem"><button class="d kucuk tehlike" data-pa="uye-cikar" data-id="${u.id}">Dersten çıkar</button></td></tr>`).join('');
  const sekme = (k, a, n) => `<button type="button" data-pa="ders-sekme" data-k="${k}" aria-pressed="${P.dersSekme === k}">${a} <i>${n}</i></button>`;
  const sec = olayOnbellek.map(o => `<option value="${o.id}">${esc(o.baslik)}</option>`).join('');
  return `<button class="d kucuk pn-geri" data-pa="ders-kapat">${IK.geri}Derslerim</button>`
    + ust(x.ad, esc(x.donem || ''), `<button class="d" data-pa="ders-acik" data-acik="${x.acik ? 0 : 1}">${x.acik ? 'Katılımı kapat' : 'Katılımı aç'}</button><button class="d tehlike" data-pa="ders-sil">Dersi sil</button>`)
    + `<div class="ders-kod pn-giris"><div><span>Katılım kodu</span><b aria-label="Katılım kodu ${esc(x.kod.split('').join(' '))}">${esc(x.kod).split('').map(c => `<i>${c}</i>`).join('')}</b><p class="not">Öğrenciler Giriş penceresindeki Derse katıl bölümüne bu kodu yazar.${x.acik ? '' : ' ' + esc(T('Katılım şu anda kapalıdır.'))}</p></div>
      <div class="dugme-sira"><button class="d" data-pa="kod-kopya" data-kod="${esc(x.kod)}">${IK.kopya}Kodu kopyala</button><button class="d" data-pa="kod-yeni">Yeni kod üret</button></div></div>`
    + `<div class="pn-sekmeler">${sekme('odevler', 'Ödevler', d.odevler.length)}${sekme('uyeler', 'Öğrenciler', d.uyeler.length)}</div>`
    + (P.dersSekme === 'odevler'
      ? `<form class="pn-kart pn-giris pn-satir-form" data-pf="odev-ekle">${sec ? `<label class="alan"><span>Olay</span><select name="olay" required>${sec}</select></label>
          <label class="alan"><span>Son gün</span><input type="datetime-local" name="bitis"></label><label class="alan kisa"><span>Deneme hakkı</span><input type="number" name="hak" min="1" max="20" value="1"></label><button class="d ana" type="submit">${IK.arti}Ödev ver</button>`
          : '<p class="not" style="margin:0">Ödev vermek için önce Olaylarım bölümünde sunucuya kayıtlı bir olayınız olmalıdır.</p>'}</form>`
        + (odevler ? `<div class="pn-tablo"><table><thead><tr><th>Ödev</th><th>Son gün</th><th>Hak</th><th>Tamamlayan</th><th>Ortalama</th><th><span class="gizli">Eylemler</span></th></tr></thead><tbody>${odevler}</tbody></table></div>` : bos('Henüz ödev verilmedi', 'Bir olay seçip son günü ve deneme hakkını belirleyerek ödev veriniz.'))
      : (uyeler ? `<div class="pn-tablo"><table><thead><tr><th>Öğrenci</th><th>E-posta</th><th>Katılım</th><th>Deneme</th><th><span class="gizli">Eylemler</span></th></tr></thead><tbody>${uyeler}</tbody></table></div>` : bos('Henüz katılan öğrenci yok', 'Katılım kodunu öğrencilerinizle paylaşınız.')));
}
/* İyileştirme önerileri: karakterlerin anlayamadığı öğrenci sözlerinden olaya eklenebilecek konular */
const DURAK = new Set('ve veya ile bir bu şu o da de mi mu mı mü ne için gibi daha çok az ama fakat ki ben sen siz biz onlar bana size beni sizi benim sizin acaba nasıl neden niye hangi kadar sonra önce şimdi peki evet hayır tamam lütfen olarak olan oldu olur var yok mısınız musunuz misiniz mısın musun misin değil hep her en'.split(' '));
function iyilestirme(sonuclar) {
  const sozler = [], say = new Map();
  for (const s of sonuclar) for (const t of (s.rapor && s.rapor.dokum) || []) {
    const kod = t.davranislar || [];
    if (t.eylem || !(t.eslesme === 'eslesmedi' || (t.eslesme === 'genel' && (kod.includes('acik_soru') || kod.includes('kapali_soru'))))) continue;
    const m = String(t.soylenen || '').trim();
    if (m.length < 12) continue;
    sozler.push({metin: m, kime: t.kime});
    const gorulen = new Set();
    for (const w of m.toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü\s]/g, ' ').split(/\s+/)) {
      if (w.length < 4 || DURAK.has(w)) continue;
      const kok = w.slice(0, 5);
      if (gorulen.has(kok)) continue;
      gorulen.add(kok);
      const x = say.get(kok) || {n: 0, ornek: w};
      x.n++; say.set(kok, x);
    }
  }
  const sozcuk = [...say.values()].filter(x => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 12);
  return {sozler: sozler.slice(0, 8), sozcuk, toplam: sozler.length};
}
async function odevSonuclari() {
  const d = await S.api('GET', 'api/odevler/' + P.odev + '/sonuclar');
  const l = d.sonuclar, puanlar = l.map(x => x.puan || 0);
  const ort = puanlar.length ? Math.round(puanlar.reduce((a, b) => a + b, 0) / puanlar.length) : 0;
  const iy = iyilestirme(l);
  const CIHAZ = {masaustu: 'Masaüstü', mobil: 'Mobil', vr: 'Sanal gerçeklik'};
  const satirlar = l.map((x, i) => {
    const r = x.rapor || {}, b = r.bilgiler || [];
    return `<tr class="pn-giris"><td><b>${esc(x.ad)}</b><span class="not">${esc(x.eposta)}</span></td><td><span class="puan-cubuk" style="--p:${x.puan || 0}"><b>${x.puan || 0}</b></span></td>
      <td>${b.length ? b.filter(y => y.acildi).length + ' / ' + b.length : ''}</td><td>${Math.round((x.sure || 0) / 60)} dk</td><td>${esc(CIHAZ[x.platform] || x.platform || '')}</td><td>${esc(tarih(x.olusturma))}</td>
      <td class="pn-eylem"><button class="d kucuk" data-pa="sonuc-ayrinti" data-i="${i}">Ayrıntı</button></td></tr>`;
  }).join('');
  sonucOnbellek = l;
  const csv = S.indirAdres('api/odevler/' + P.odev + '/sonuclar?bicim=csv');
  const sekme = (k, ad) => `<button type="button" data-pa="sonuc-sekme" data-k="${k}" aria-pressed="${P.sonucSekme === k}">${ad}</button>`;
  const bas = `<button class="d kucuk pn-geri" data-pa="odev-kapat">${IK.geri}Ders</button>`
    + ust(d.odev.baslik, esc(T('Deneme hakkı {n}', {n: d.odev.hak}) + (d.odev.bitis ? ', ' + T('son gün {t}', {t: tarih(d.odev.bitis)}) : '')), csv ? `<a class="d" href="${csv}" download>${IK.indir}Tabloyu indir (.csv)</a>` : `<button class="d" data-pa="tanitim-indir">${IK.indir}Tabloyu indir (.csv)</button>`)
    + `<div class="pn-filtre">${sekme('liste', 'Sonuçlar')}${sekme('cozum', 'Çözümleme')}</div>`;
  /* Çözümleme: madde çözümlemesi, güvenirlik, iletişim profili, süreç ve öğrenme eğrisi */
  if (P.sonucSekme === 'cozum') return bas + (l.length ? VS.analiz.html(VS.analiz.cozumle(l.map(x => ({rapor: x.rapor || {}, ogrenci: x.eposta || x.ad, puan: x.puan, platform: x.platform, zaman: x.olusturma})))) : bos('Henüz sonuç yok', 'Çözümleme, öğrenciler olayı tamamladıkça oluşur.'));
  return bas
    + `<div class="pn-kpi pn-giris"><div><span>Deneme</span><b>${l.length}</b></div><div><span>Ortalama puan</span><b>${l.length ? ort : '–'}</b></div><div><span>En yüksek</span><b>${l.length ? Math.max(...puanlar) : '–'}</b></div><div><span>En düşük</span><b>${l.length ? Math.min(...puanlar) : '–'}</b></div></div>`
    + (satirlar ? `<div class="pn-tablo"><table><thead><tr><th>Öğrenci</th><th>Puan</th><th>Açılan bilgi</th><th>Süre</th><th>Cihaz</th><th>Tarih</th><th><span class="gizli">Eylemler</span></th></tr></thead><tbody>${satirlar}</tbody></table></div>` : bos('Henüz sonuç yok', 'Öğrenciler görüşmeyi bitirdikçe sonuçlar burada görünür.'))
    + `<section class="pn-kart pn-giris iyilestir"><h2>İyileştirme önerileri</h2>${iy.toplam ? `<p class="not">Öğrencilerin ${iy.toplam} sözüne karakterler tanımlı bir konuyla yanıt veremedi. Sık geçen sözcükler olaya yeni konu ya da anahtar sözcük olarak eklenebilir.</p>
      ${iy.sozcuk.length ? `<div class="iy-sozcuk">${iy.sozcuk.map(x => `<span>${esc(x.ornek)}<i>${x.n}</i></span>`).join('')}</div>` : ''}
      <ul class="iy-soz">${iy.sozler.map(s => `<li><span class="not">${esc(s.kime || '')}</span>${esc(s.metin)}</li>`).join('')}</ul>`
      : '<p class="not">Öğrencilerin bütün sözleri tanımlı konularla karşılandı ya da henüz yeterli sonuç yok.</p>'}</section>`;
}
let sonucOnbellek = [];
function sonucAyrinti(i) {
  const x = sonucOnbellek[i];
  if (!x) return;
  const r = x.rapor || {}, b = r.bilgiler || [], on = r.oneriler || [], d = (r.dokum || []).slice(0, 40), ol = r.olcutler || [], gs = r.gostergeler || [];
  const gsSatir = g => `<li>${g.hedefeUlasti === null || g.hedefeUlasti === undefined ? '' : g.hedefeUlasti ? IK.evet : IK.hayir}<span>${esc(g.karakter)}: ${esc(g.ad)} ${g.baslangic} → ${g.son}${g.hedefeUlasti === null || g.hedefeUlasti === undefined ? '' : `<small class="not"> ${esc(T(g.hedefeUlasti ? 'Hedefe ulaşıldı ({h})' : 'Hedefe ulaşılmadı ({h})', {h: (g.iyiYon === 'dusuk' ? '≤ ' : '≥ ') + g.hedef}))}</small>`}</span></li>`;
  VS.modal({baslik: x.ad + ': ' + (x.puan || 0) + ' puan', govde: `<div class="sonuc-ayr">
    ${b.length ? `<h3>Gizli bilgiler</h3><ul>${b.map(y => `<li>${y.acildi ? IK.evet : IK.hayir}<span>${esc(y.baslik)}<small class="not"> ${esc(y.kim || '')}</small></span></li>`).join('')}</ul>` : ''}
    ${ol.length ? `<h3>Değerlendirme ölçütleri</h3><ul class="duz">${ol.map(o => `<li>${esc(o.ad)}: ${VS.yuzde(o.oran)}</li>`).join('')}</ul>` : ''}
    ${gs.length ? `<h3>Karakter göstergeleri</h3><ul>${gs.map(gsSatir).join('')}</ul>` : ''}
    ${on.length ? `<h3>Öneriler</h3><ul class="duz">${on.map(y => `<li>${esc(y)}</li>`).join('')}</ul>` : ''}
    ${d.length ? `<h3>Görüşme dökümü</h3><ol class="dokum">${d.map(t => `<li><b>${esc(t.soylenen)}</b>${(t.yanit || []).map(y => `<span>${esc(y.kim || '')}: ${esc(y.metin)}</span>`).join('')}</li>`).join('')}</ol>` : ''}</div>`, dugmeler: [{ad: 'Kapat', tur: 'ana'}]});
}

/* ---------- Yönetim: özet ---------- */
CIZICI.ozet = async () => {
  const d = await S.api('GET', 'api/yonetim/ozet');
  rozetler = {basvurular: d.bekleyen_basvuru || 0, kistek: d.kutuphane_istek || 0, aistek: d.acik_istek || 0, nistek: d.nesne_istek || 0};
  navRozet();
  const r = d.roller || {};
  const kpi = (ad, deger, alt, bolum) => `<button type="button" class="pn-kpi-d pn-giris"${bolum ? ` data-pb="${bolum}"` : ' disabled'}><span>${ad}</span><b>${deger}</b>${alt ? `<small>${alt}</small>` : ''}</button>`;
  const uyarilar = [];
  if (!d.smtp) uyarilar.push('E-posta sunucusu tanımlı değildir. Kodlar ve bildirimler gönderilmez; E-posta bölümünde ve sunucu günlüğünde bekler.');
  if (d.eposta_hata) uyarilar.push('Son yedi günde ' + d.eposta_hata + ' e-posta gönderilemedi.');
  if (d.bekleyen_basvuru) uyarilar.push(d.bekleyen_basvuru + ' başvuru incelemenizi beklemektedir.');
  if (d.kutuphane_istek) uyarilar.push(d.kutuphane_istek + ' olay kütüphane incelemesi beklemektedir.');
  if (d.acik_istek) uyarilar.push(d.acik_istek + ' olay açık katalog onayı beklemektedir.');
  if (d.nesne_istek) uyarilar.push(d.nesne_istek + ' nesne ortak kütüphane onayı beklemektedir.');
  const son = (d.son || []).map(x => `<li><span class="not">${esc(once(x.zaman))}</span><b>${esc(EYLEM[x.eylem] || x.eylem)}</b><span>${esc(x.hedef || '')}${x.eposta && x.eposta !== x.hedef ? (x.hedef ? ', ' : '') + esc(VS.t('{e} tarafından', {e: x.eposta})) : ''}</span></li>`).join('');
  return ust('Özet', 'Sistemin genel durumu, son iki haftanın etkinliği ve dikkat isteyen konular.')
    + (uyarilar.length ? `<div class="pn-uyarilar pn-giris">${uyarilar.map(u => `<p>${IK.uyari}<span>${esc(u)}</span></p>`).join('')}</div>` : '')
    + `<div class="pn-kpi-izgara">${kpi('Bekleyen başvuru', d.bekleyen_basvuru, 'incelenecek', 'basvurular')}${kpi('Öğretim elemanı', sayi((r.ogretim || 0) + (r.yonetici || 0)), (r.yonetici || 0) + ' yönetici dâhil', 'kullanicilar')}
      ${kpi('Öğrenci', sayi(r.ogrenci || 0), d.askida ? d.askida + ' hesap askıda' : 'etkin hesap', 'kullanicilar')}${kpi('Olay', sayi(d.olay), d.kutuphane_istek ? d.kutuphane_istek + ' kütüphane isteği' : 'sunucuda kayıtlı', 'kistek')}
      ${kpi('Açık ders', sayi(d.ders), sayi(d.odev) + ' ödev')}${kpi('Bu haftaki deneme', sayi(d.deneme_hafta), 'öğrenci görüşmesi')}
      ${kpi('Bugün dil modeli', sayi(d.llm_bugun), VS.t('ortalama {n} sn', {n: VS.sayiYaz(d.llm_ort_sn, 1, 0)}), 'model')}${kpi('Veritabanı', VS.sayiYaz(d.veritabani_mb, 1, 0) + ' MB', 'yedek alınabilir', 'ayarlar')}</div>`
    + `<div class="pn-iki"><section class="pn-kart pn-giris"><h2>Son 14 gün</h2>${grafik(d.gunluk, 'deneme', 'Öğrenci denemesi', 'var(--s1)')}${grafik(d.gunluk, 'llm', 'Dil modeli isteği', 'var(--acc)')}${grafik(d.gunluk, 'giris', 'Giriş', 'var(--ok)')}</section>
      <section class="pn-kart pn-giris"><h2>Sistem</h2><dl class="pn-sistem"><div><dt>E-posta</dt><dd>${d.smtp ? rozet('Tanımlı', 'iyi') : rozet('Tanımlı değil', 'kotu')}</dd></div>
        <div><dt>Dil modeli kuyruğu</dt><dd>${d.kuyruk.aktif} çalışan, ${d.kuyruk.bekleyen} bekleyen</dd></div><div><dt>Eşzamanlı istek sınırı</dt><dd>${d.kuyruk.eszamanli}</dd></div>
        <div><dt>Bekleyen e-posta</dt><dd>${d.eposta_bekleyen}</dd></div></dl><h2 style="margin-top:18px">Son etkinlik</h2><ul class="pn-akis">${son || '<li class="not">Kayıt yok.</li>'}</ul></section></div>`;
};
function grafik(gunler, alan, ad, renk, gun = 14) {
  const w = 560, h = 92, ust_ = 14, alt = 20, l = (gunler || []).map(x => typeof x.gun === 'string' ? Object.assign({}, x, {gun: Date.parse(x.gun + 'T12:00:00') / 1000}) : x), en = Math.max(1, ...l.map(x => x[alan] || 0));
  const bw = (w - 12) / l.length, top = l.reduce((a, x) => a + (x[alan] || 0), 0);
  const cubuk = l.map((x, i) => {
    const v = x[alan] || 0, bh = Math.max(v ? 3 : 0, (h - ust_ - alt) * v / en), xx = 6 + i * bw + bw * 0.2, gw = bw * 0.6, y = h - alt - bh;
    const g = new Date(x.gun * 1000), etiket = VS.dilEtkin && VS.dilEtkin !== 'tr' ? g.toLocaleDateString(VS.yerel(), {day: 'numeric', month: 'short'}) : g.getDate() + ' ' + AYLAR[g.getMonth()].slice(0, 3);
    return `<g class="gr-c" data-ipucu="${esc(etiket + ': ' + VS.t(ad) + ' ' + v)}"><rect x="${xx - bw * 0.2}" y="${ust_}" width="${bw}" height="${h - ust_ - alt}" fill="transparent"/>${v ? `<path d="M${xx},${h - alt} V${y + Math.min(4, bh)} q0,-4 4,-4 h${gw - 8} q4,0 4,4 V${h - alt} Z" fill="${renk}"/>` : ''}
      ${i % (l.length > 20 ? 3 : 2) === 0 || i === l.length - 1 ? `<text x="${xx + gw / 2}" y="${h - 5}" text-anchor="middle">${g.getDate()}</text>` : ''}</g>`;
  }).join('');
  return `<figure class="gr"><figcaption><span>${esc(ad)}</span><b>${sayi(top)}</b></figcaption><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(VS.t('{ad}: son {g} günde toplam {n}', {ad: VS.t(ad), g: gun, n: top}))}"><line x1="6" x2="${w - 6}" y1="${h - alt}" y2="${h - alt}" class="gr-eksen"/>${cubuk}</svg></figure>`;
}
function grafikBagla(el) {
  let ip = el.querySelector('.gr-ipucu');
  if (!ip) { ip = document.createElement('div'); ip.className = 'gr-ipucu'; ip.hidden = true; el.appendChild(ip); }
  el.querySelectorAll('.gr-c').forEach(g => {
    g.addEventListener('pointerenter', () => { ip.textContent = g.dataset.ipucu; ip.hidden = false; g.classList.add('ust'); });
    g.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); ip.style.left = (e.clientX - r.left + 12) + 'px'; ip.style.top = (e.clientY - r.top - 34) + 'px'; });
    g.addEventListener('pointerleave', () => { ip.hidden = true; g.classList.remove('ust'); });
  });
}
function navRozet() {
  document.querySelectorAll('.pn-nav [data-pb]').forEach(b => {
    const n = rozetler[b.dataset.pb];
    let i = b.querySelector('i');
    if (n && !i) { i = document.createElement('i'); b.appendChild(i); }
    if (i) { if (n) i.textContent = n; else i.remove(); }
  });
}

/* ---------- Yönetim: başvurular ---------- */
const SINYAL = {
  kurum_alani: [v => v, 'Kurum e-posta alanı', 'Kurum dışı e-posta alanı'],
  akademik_alan: [v => v, 'Akademik alan adı', 'Akademik olmayan alan adı'],
  profil_ayni_alan: [v => v, 'Profil sayfası aynı alanda', 'Profil sayfası farklı alanda ya da yok'],
  orcid_gecerli: [v => v, 'ORCID sağlaması geçerli', 'ORCID sağlaması geçersiz'],
};
let basvuruOnbellek = [];
CIZICI.basvurular = async () => {
  const d = await S.api('GET', 'api/yonetim/basvurular?durum=' + P.bas);
  basvuruOnbellek = d.basvurular;
  rozetler.basvurular = (d.sayi || {}).bekliyor || 0; navRozet();
  const filtre = [['bekliyor', 'Bekleyen'], ['bilgi_istendi', 'Bilgi istenen'], ['onaylandi', 'Onaylanan'], ['reddedildi', 'Reddedilen'], ['hepsi', 'Tümü']]
    .map(([k, a]) => `<button type="button" data-pa="bas-filtre" data-k="${k}" aria-pressed="${P.bas === k}">${a}${k !== 'hepsi' && (d.sayi || {})[k] ? ` <i>${d.sayi[k]}</i>` : ''}</button>`).join('');
  const DURUM = {bekliyor: ['Bekliyor', 'acc'], bilgi_istendi: ['Bilgi istendi', 'duz'], onaylandi: ['Onaylandı', 'iyi'], reddedildi: ['Reddedildi', 'kotu']};
  const kartlar = d.basvurular.map(b => {
    const s = b.sinyaller || {};
    const sin = Object.entries(SINYAL).filter(([k]) => s[k] !== null && s[k] !== undefined).map(([k, [f, iyi, kotu]]) => `<li class="${f(s[k]) ? 'iyi' : 'kotu'}">${f(s[k]) ? IK.evet : IK.hayir}${f(s[k]) ? iyi : kotu}</li>`).join('')
      + (s.onceki_red ? `<li class="kotu">${IK.uyari}${esc(T('Daha önce {n} kez reddedildi', {n: s.onceki_red}))}</li>` : '') + (s.ayni_baglanti_24s > 1 ? `<li class="kotu">${IK.uyari}${esc(T('Aynı bağlantıdan 24 saatte {n} başvuru', {n: s.ayni_baglanti_24s}))}</li>` : '');
    const dr = DURUM[b.durum] || [b.durum, 'duz'];
    const karar = b.durum === 'bekliyor' || b.durum === 'bilgi_istendi';
    return `<article class="pn-kart pn-giris basvuru"><header><div><h3 translate="no">${esc([b.unvan, b.ad].filter(Boolean).join(' '))}</h3><p class="not">${esc(b.eposta)}</p></div>${rozet(dr[0], dr[1])}</header>
      <dl class="pn-ozellik genis"><div><dt>Kurum ve birim</dt><dd>${esc([b.kurum, b.birim].filter(Boolean).join(', ') || 'Belirtilmedi')}</dd></div><div><dt>Ders</dt><dd>${esc(b.ders || 'Belirtilmedi')}</dd></div>
        <div><dt>Profil</dt><dd>${b.profil ? `<a href="${esc(/^https?:/i.test(b.profil) ? b.profil : 'https://' + b.profil)}" target="_blank" rel="noopener noreferrer">${esc(b.profil.replace(/^https?:\/\//, ''))}</a>` : 'Yok'}</dd></div>
        <div><dt>ORCID</dt><dd>${b.orcid ? `<a href="https://orcid.org/${esc(b.orcid)}" target="_blank" rel="noopener noreferrer">${esc(b.orcid)}</a>` : 'Yok'}</dd></div></dl>
      ${b.gerekce ? `<blockquote>${esc(b.gerekce)}</blockquote>` : ''}<ul class="sinyal">${sin}</ul>
      <p class="not pn-zaman">${esc(VS.t('Başvuru: {t}', {t: tarih(b.olusturma)}))}${b.guncelleme !== b.olusturma ? ', ' + esc(VS.t('son güncelleme {z}', {z: once(b.guncelleme)})) : ''}${b.inceleyen_eposta ? ', ' + esc(VS.t('inceleyen {e}', {e: b.inceleyen_eposta})) : ''}</p>
      ${b.karar_notu ? `<p class="not"><b>Başvuru sahibine iletilen not:</b> ${esc(b.karar_notu)}</p>` : ''}${b.ic_not ? `<p class="not"><b>İç not:</b> ${esc(b.ic_not)}</p>` : ''}
      ${karar ? `<div class="dugme-sira"><button class="d ana" data-pa="bas-karar" data-k="onay" data-id="${b.id}">${IK.evet}Onayla</button><button class="d" data-pa="bas-karar" data-k="bilgi" data-id="${b.id}">Bilgi iste</button><button class="d tehlike" data-pa="bas-karar" data-k="red" data-id="${b.id}">Reddet</button><button class="d kucuk" data-pa="bas-karar" data-k="not" data-id="${b.id}">İç not</button></div>` : ''}</article>`;
  }).join('');
  return ust('Başvurular', 'Başvuruyu kimin yaptığını doğrulama işaretleriyle inceleyiniz. Onaylanan başvuru sahibine ilk giriş kodu e-postayla gönderilir; kod gönderilmeden hesap açılmaz.')
    + `<div class="pn-filtre">${filtre}</div>` + (kartlar ? `<div class="pn-liste">${kartlar}</div>` : bos('Bu durumda başvuru yok', 'Yeni başvurular geldiğinde burada listelenir.'));
};
async function basvuruKarar(id, k) {
  const b = basvuruOnbellek.find(x => String(x.id) === String(id));
  if (!b) return;
  const ad = [b.unvan, b.ad].filter(Boolean).join(' ');
  const BAS = {onay: 'Başvuruyu onayla', bilgi: 'Ek bilgi iste', red: 'Başvuruyu reddet', not: 'İç not'};
  const ACK = {onay: `${esc(ad)} için hesap açılacak ve ilk giriş kodu ${esc(b.eposta)} adresine gönderilecektir.`, bilgi: 'Başvuru sahibine aşağıdaki ileti gönderilir; başvuru formunu aynı adresle yeniden göndererek başvurusunu günceller.',
    red: 'Başvuru sahibine ret bildirimi gönderilir. Gerekçe yazmanız önerilir.', not: 'İç not yalnızca yöneticilere görünür.'};
  const govde = `<p>${ACK[k]}</p>${k === 'onay' ? `<label class="alan"><span>Rol</span><select id="pk-rol"><option value="ogretim">Öğretim elemanı</option><option value="yonetici">Yönetici</option></select></label>` : ''}
    ${k !== 'not' ? `<label class="alan"><span>${k === 'onay' ? 'Hoş geldin notu (isteğe bağlı)' : k === 'bilgi' ? 'İstenen bilgi' : 'Gerekçe'}</span><textarea id="pk-not" rows="3"></textarea></label>` : ''}
    <label class="alan"><span>İç not (isteğe bağlı)</span><textarea id="pk-ic" rows="2">${esc(b.ic_not || '')}</textarea></label>`;
  const i = await VS.modal({baslik: BAS[k], govde, dugmeler: [{ad: 'Vazgeç'}, {ad: k === 'onay' ? 'Onayla ve kodu gönder' : k === 'bilgi' ? 'İletiyi gönder' : k === 'red' ? 'Reddet' : 'Kaydet', tur: k === 'red' ? 'tehlike' : 'ana', fn: () => {
    if (k === 'bilgi' && !$('#pk-not').value.trim()) { VS.tost('İstenen bilgiyi yazınız.'); return false; }
    karar = {karar: k, not: $('#pk-not') ? $('#pk-not').value : '', ic_not: $('#pk-ic').value, rol: $('#pk-rol') ? $('#pk-rol').value : undefined};
  }}]});
  if (i !== 1) return;
  try { await S.api('POST', 'api/yonetim/basvurular/' + id + '/karar', karar); VS.tost({onay: 'Başvuru onaylandı; ilk giriş kodu gönderildi.', bilgi: 'Bilgi isteği gönderildi.', red: 'Başvuru reddedildi.', not: 'Not kaydedildi.'}[k]); bolumCiz(); }
  catch (e) { VS.tost(e.message, 5200); }
}
let karar = null;

/* ---------- Yönetim: kullanıcılar ---------- */
let kullaniciOnbellek = [];
CIZICI.kullanicilar = async () => {
  const q = new URLSearchParams({ara: P.kul.ara, rol: P.kul.rol});
  const d = await S.api('GET', 'api/yonetim/kullanicilar?' + q);
  kullaniciOnbellek = d.kullanicilar;
  const satirlar = d.kullanicilar.map(k => {
    const ben = S.ben && S.ben.id === k.id, kilitli = ben || k.ana;
    return `<tr class="pn-giris${k.durum !== 'etkin' ? ' soluk' : ''}"><td><b>${esc([k.unvan, k.ad].filter(Boolean).join(' ') || 'Adı yazılmamış')}</b>${k.ana ? ' ' + rozet('Ana kullanıcı') : ''}${k.kullanici_adi ? `<span class="not">${esc(VS.t('Kullanıcı adı: {a}', {a: k.kullanici_adi}))}</span>` : ''}${k.eposta ? `<span class="not">${esc(k.eposta)}</span>` : ''}${k.birim ? `<span class="not">${esc(k.birim)}</span>` : ''}</td>
      <td><select data-pa="kul-rol" data-id="${k.id}" aria-label="Rol"${kilitli ? ' disabled' : ''}>${Object.entries(S.ROL_AD).map(([r, a]) => `<option value="${r}"${k.rol === r ? ' selected' : ''}>${a}</option>`).join('')}</select></td>
      <td>${k.durum === 'etkin' ? rozet('Etkin', 'iyi') : rozet('Askıda', 'kotu')}</td><td>${esc(once(k.son_giris))}</td><td>${k.olay}${k.depolama ? `<span class="not">${boyut(k.depolama)}</span>` : ''}</td>
      <td>${k.rol === 'ogrenci' ? '' : `<input type="number" min="0" class="kota" data-pa="kul-kota" data-id="${k.id}" value="${k.kota == null ? '' : k.kota}" placeholder="${d.varsayilan_kota}" aria-label="Günlük dil modeli kotası"><span class="not">${esc(VS.t('{n} istek / 30 gün', {n: k.llm_30}))}</span>`}</td>
      <td class="pn-eylem">${k.durum === 'etkin' && k.eposta ? `<button class="d kucuk" data-pa="kul-yaz" data-id="${k.id}">E-posta yaz</button>` : ''}${k.parolali && !k.ana ? `<button class="d kucuk" data-pa="kul-parola" data-id="${k.id}">Parolayı değiştir</button>` : ''}${kilitli ? '' : `<button class="d kucuk" data-pa="kul-durum" data-id="${k.id}" data-d="${k.durum === 'etkin' ? 'askida' : 'etkin'}">${k.durum === 'etkin' ? 'Askıya al' : 'Etkinleştir'}</button>`}${ben ? '' : `<button class="d kucuk" data-pa="kul-oturum" data-id="${k.id}">Oturumları kapat</button>`}${kilitli ? '' : `<button class="d kucuk tehlike" data-pa="kul-sil" data-id="${k.id}">Verileri sil</button>`}</td></tr>`;
  }).join('');
  return ust('Kullanıcılar', 'Rolleri, hesap durumunu ve kişisel dil modeli kotalarını yönetiniz. Kota alanı boş bırakılırsa genel kota uygulanır. Kullanıcı adı ve parolayla girilen hesaplar da buradan açılır; ana kullanıcı .env dosyasından yönetilir.', `<button class="d ana" data-pa="kul-ekle">${IK.arti}Kullanıcı ekle</button>`)
    + `<form class="pn-filtre-form" data-pf="kul-ara"><input type="search" name="ara" value="${esc(P.kul.ara)}" placeholder="Ad, e-posta, kullanıcı adı ya da birim ara" aria-label="Kullanıcı ara">
      <select name="rol" aria-label="Rol"><option value="">Bütün roller</option>${Object.entries(S.ROL_AD).map(([r, a]) => `<option value="${r}"${P.kul.rol === r ? ' selected' : ''}>${a}</option>`).join('')}</select><button class="d" type="submit">Ara</button></form>`
    + (satirlar ? `<div class="pn-tablo"><table><thead><tr><th>Kullanıcı</th><th>Rol</th><th>Durum</th><th>Son giriş</th><th>Olay</th><th>Dil modeli kotası</th><th><span class="gizli">Eylemler</span></th></tr></thead><tbody>${satirlar}</tbody></table></div>` : bos('Kullanıcı bulunamadı', 'Aramanızı değiştiriniz.'));
};

/* ---------- Yönetim: kütüphane istekleri ---------- */
CIZICI.kistek = async () => {
  const d = await S.api('GET', 'api/yonetim/kutuphane?durum=' + P.kut);
  if (P.kut === 'istek') { rozetler.kistek = d.olaylar.length; navRozet(); }
  const filtre = [['istek', 'İnceleme bekleyen'], ['onayli', 'Kütüphanedeki'], ['red', 'Alınmayan']].map(([k, a]) => `<button type="button" data-pa="kut-filtre" data-k="${k}" aria-pressed="${P.kut === k}">${a}</button>`).join('');
  const kartlar = d.olaylar.map(o => `<article class="pn-kart pn-giris"><header><div><h3 translate="no">${esc(o.baslik)}</h3><p class="not">${esc(o.yazar || '')}, ${esc(o.eposta)}</p></div>${rozet(boyut(o.boyut))}</header>
    ${o.kutuphane_not ? `<blockquote>${esc(o.kutuphane_not)}</blockquote>` : ''}
    ${o.kutuphane_bayrak && o.kutuphane_bayrak.length ? `<div class="kv-uyari">${IK.uyari}<div><b>Gerçek kişisel veri olabilecek ifadeler bulundu</b>${o.kutuphane_bayrak.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>` : `<p class="kv-temiz">${IK.evet}Kişisel veri taramasında bulgu yok</p>`}
    <div class="dugme-sira"><button class="d" data-pa="kut-onizle" data-id="${o.id}">İçeriği incele</button>${P.kut === 'istek' ? `<button class="d ana" data-pa="kut-karar" data-k="onay" data-id="${o.id}">${IK.evet}Kütüphaneye al</button><button class="d tehlike" data-pa="kut-karar" data-k="red" data-id="${o.id}">Alma</button>` : P.kut === 'onayli' ? `<button class="d tehlike" data-pa="kut-karar" data-k="kaldir" data-id="${o.id}">Kütüphaneden kaldır</button>` : ''}</div></article>`).join('');
  return ust('Kütüphane istekleri', 'Öğretim elemanlarının paylaşmak istediği olaylar. Gönderim sırasında olay metni T.C. kimlik numarası, telefon numarası ve e-posta adresi gibi gerçek kişisel veriler için taranır.')
    + `<div class="pn-filtre">${filtre}</div>` + (kartlar ? `<div class="pn-liste">${kartlar}</div>` : bos('Liste boş', P.kut === 'istek' ? 'İnceleme bekleyen olay yok.' : 'Bu durumda olay yok.'));
};
async function kutOnizle(id) {
  const d = await S.api('GET', 'api/yonetim/kutuphane/' + id), v = d.veri || {}, m = v.meta || {};
  const kar = (v.karakterler || []), bilgi = kar.reduce((a, k) => a + (k.bilgiler || []).length, 0), ip = (v.nesneler || []).filter(n => n.ipucu && n.ipucu.acik).length;
  VS.modal({baslik: m.ad || 'Olay', govde: `<p class="not">${esc(VS.t((VS.OLAY_TURU[m.tur] || VS.OLAY_TURU.ders).ad))}, ${esc(m.alan || '')}${m.konum === 'kendisi' ? ', ' + esc(VS.t('öğrenci kendisi olarak katılır')) : m.ogrenciRolu ? ', ' + esc(VS.t('öğrenci rolü: {r}', {r: m.ogrenciRolu})) : ''}${m.sureDk ? ', ' + esc(VS.t('{n} dakika', {n: m.sureDk})) : ''}${m.gizlilik ? '. ' + esc(VS.t(VS.GIZLILIK[m.gizlilik] || '')) : ''}</p>
    <p>${esc(m.brifing || 'Brifing yazılmamış.')}</p><div class="olcu"><div><b>${kar.length}</b><span>karakter</span></div><div><b>${bilgi}</b><span>gizli bilgi</span></div><div><b>${ip}</b><span>ipucu nesnesi</span></div></div>
    <ul class="duz">${kar.map(k => `<li><b>${esc(k.ad)}</b>, ${esc(k.rol || '')} <span class="not">(${esc(VS.kucukHarf(VS.t(VS.ETMEN[VS.etmenTuru(k)].uzun)))})</span>${(k.bilgiler || []).length && VS.etmenTuru(k) === 'muhatap' ? ': ' + (k.bilgiler || []).map(b => esc(b.baslik)).join(', ') : ''}</li>`).join('')}</ul>`,
    dugmeler: [{ad: 'Kapat', tur: 'ana'}]});
}
async function kutKarar(id, k) {
  let not_ = '';
  if (k !== 'onay') {
    const i = await VS.modal({baslik: k === 'red' ? 'Kütüphaneye alma' : 'Kütüphaneden kaldır', govde: `<label class="alan"><span>Gerekçe${k === 'red' ? ' (olay sahibine iletilir)' : ''}</span><textarea id="pk-not" rows="3"></textarea></label>`,
      dugmeler: [{ad: 'Vazgeç'}, {ad: k === 'red' ? 'Gönder' : 'Kaldır', tur: 'tehlike', fn: () => { not_ = $('#pk-not').value; }}]});
    if (i !== 1) return;
  }
  try { await S.api('POST', 'api/yonetim/kutuphane/' + id + '/karar', {karar: k, not: not_}); VS.tost(k === 'onay' ? 'Olay kütüphaneye alındı.' : k === 'red' ? 'Olay sahibine bildirildi.' : 'Olay kütüphaneden kaldırıldı.'); bolumCiz(); }
  catch (e) { VS.tost(e.message, 5200); }
}

/* ---------- Yönetim: dil modeli ---------- */
CIZICI.model = async () => {
  const d = await S.api('GET', 'api/yonetim/model');
  const sg = d.saglik, K = d.kuyruk, YK = K.yorum || {};
  const sn = n => esc(VS.t('{n} sn', {n: VS.sayiYaz(n, 1, 0)}));
  const kisi = d.kisi.map(k => `<tr class="pn-giris"><td><b>${esc(k.ad || k.eposta)}</b><span class="not">${esc(k.eposta)}</span></td><td>${k.istek}</td><td>${sn(k.ort_sn)}</td><td>${sn(k.bekleme_sn)}</td></tr>`).join('');
  const sunucular = (d.sunucular || []).map((x, i) => { const h = (K.sunucular || [])[i] || {};
    const fark = x.yuva && h.eszamanli && x.yuva !== h.eszamanli ? `<span class="not">${esc(VS.t('Model sunucusunda {m} yuva bulunmaktadır; ODAK_LLM_ESZAMANLI değeri {n}. İki değerin aynı olması gerekir.', {m: x.yuva, n: h.eszamanli}))}</span>` : '';
    return `<tr><td><b>${esc(x.adres)}</b>${h.sorunlu ? `<span class="not">${esc(h.son_hata || 'Bağlantı kurulamadı.')}</span>` : ''}${fark}</td><td>${x.durum === 200 ? rozet('Çalışıyor', 'iyi') : rozet('Yanıt yok', 'kotu')}</td><td>${esc(x.model ? String(x.model).split('/').pop() : '-')}</td><td>${h.aktif || 0} / ${h.eszamanli || '-'}</td><td>${h.toplam || 0}</td></tr>`; }).join('');
  const yorumDurum = !d.oyun_llm ? rozet('Devre dışı', 'kotu') : d.oyun_llm_misafir ? rozet('Bütün kullanıcılara', 'iyi') : rozet('Yalnızca oturum açanlara', 'iyi');
  return ust('Dil modeli', 'Senaryodan taslak ve diyalog üreten, görüşmelerde de öğrencinin yazdığı cümleleri yorumlayan yerel modelin durumu.')
    + `<div class="pn-kpi pn-giris"><div><span>Durum</span><b class="${sg && sg.durum === 200 ? 'iyi' : 'kotu'}">${sg && sg.durum === 200 ? 'Çalışıyor' : 'Yanıt yok'}</b></div><div><span>Model</span><b class="kucuk-b">${esc(sg && sg.model ? String(sg.model).split('/').pop() : 'Bilinmiyor')}</b></div>
      <div><span>Olay hazırlama</span><b>${K.aktif} / ${K.bekleyen}</b><small>çalışan / bekleyen</small></div><div><span>Bugünkü görüşme yorumu</span><b>${YK.yanit || 0} / ${YK.istek || 0}</b><small>${YK.yanit ? esc(VS.t('ortalama {n} sn', {n: VS.sayiYaz((YK.ort_ms || 0) / 1000, 1, 1)})) : 'yanıtlanan / istenen'}</small></div>
      <div><span>Genel günlük kota</span><b>${d.kota}</b><small>olay hazırlama isteği, kişi başına</small></div></div>
    <section class="pn-kart pn-giris"><h2>Model sunucuları</h2><div class="pn-tablo"><table><thead><tr><th>Adres</th><th>Durum</th><th>Model</th><th>Çalışan / yuva</th><th>Toplam istek</th></tr></thead><tbody>${sunucular}</tbody></table></div>
      <p class="not">Toplam ${K.eszamanli} yuva bulunmaktadır. ${K.eszamanli >= 2 && d.oyun_llm ? `Olay hazırlama istekleri en fazla ${K.hazirla_siniri} yuvayı kullanır; bir yuva görüşme yorumlarına ayrılır.` : 'Olay hazırlama ve görüşme yorumları aynı yuvaları paylaşır; olay hazırlama sürerken görüşme yorumları yanıtsız kalabilir.'} Birden çok model sunucusu ODAK_LLM satırına virgülle ayrılarak yazılır; istekler boş yuvası olan, en az yüklü sunucuya gider ve yanıt vermeyen sunucu bir süre atlanır.</p></section>
    <section class="pn-kart pn-giris"><h2>Görüşmelerde dil modeli desteği</h2><dl class="pn-sistem"><div><dt>Durum</dt><dd>${yorumDurum}</dd></div><div><dt>Bugünkü istek</dt><dd>${YK.istek || 0}</dd></div>
      <div><dt>Yanıtlanan</dt><dd>${YK.yanit || 0}</dd></div><div><dt>Boş yuva bulunamayan</dt><dd>${YK.mesgul || 0}</dd></div><div><dt>Hata ya da zaman aşımı</dt><dd>${YK.hata || 0}</dd></div></dl>
      <p class="not">Kural tabanlı motor öğrencinin yazdığı cümleyi açıkça tanıyamadığında model, cümlenin karakterin hangi konusuna ya da bilgisine yöneldiğini ve iletişim türünü seçer. Karakterin yanıtını ve puanları motor belirler. Öğrencinin cümlesi yalnızca yorum için modele gönderilir ve kaydedilmez. Boş yuva bulunamazsa ya da model yedi saniye içinde yanıt vermezse görüşme motorla sürer. Destek Ayarlar bölümünden kapatılabilir.</p></section>
    <section class="pn-kart pn-giris"><h2>Son yedi gün: olay hazırlama</h2>${kisi ? `<div class="pn-tablo"><table><thead><tr><th>Kullanıcı</th><th>İstek</th><th>Ortalama süre</th><th>Ortalama bekleme</th></tr></thead><tbody>${kisi}</tbody></table></div>` : '<p class="not">Son yedi günde istek yapılmadı.</p>'}
    <p class="not">Her model sunucusunun aynı anda işleyeceği istek sayısı ODAK_LLM_ESZAMANLI ortam değişkeniyle ayarlanır ve llama.cpp sunucusunun -np değeriyle aynı olmalıdır. Sıradaki olay hazırlama isteğinin sahibi sıradaki yerini görür.</p></section>`;
};

/* ---------- Yönetim: ayarlar ---------- */
const AYAR_ALAN = [
  ['Başvuru ve katılım', [['basvuru_acik', 'Öğretim elemanı başvuruları açık', 'bool'], ['ogretim_alanlari', 'Kurum e-posta alanları (başvuru doğrulaması)', 'liste', 'Virgülle ayırınız. Ör. sdu.edu.tr'], ['ogrenci_alanlari', 'Öğrenci e-posta alanları (derse katılım)', 'liste', 'Ör. ogr.sdu.edu.tr, sdu.edu.tr']]],
  ['Giriş ve güvenlik', [['kod_dakika', 'Giriş kodunun geçerlilik süresi (dakika)', 'sayi'], ['ilk_kod_saat', 'Onay iletisindeki ilk giriş kodunun geçerlilik süresi (saat)', 'sayi'], ['oturum_saat', 'Oturum süresi (saat)', 'sayi']]],
  ['Kaynak sınırları', [['gunluk_llm_kota', 'Kişi başına günlük dil modeli isteği', 'sayi'], ['kullanici_depolama_mb', 'Kişi başına olay depolama alanı (MB)', 'sayi']]],
  ['Görüşmelerde dil modeli', [['oyun_llm', 'Öğrencinin yazdığı cümleleri motor tanıyamadığında dil modeli yorumlasın', 'bool'], ['oyun_llm_misafir', 'Oturum açmadan örnek olayları deneyen ziyaretçiler de bu destekten yararlansın', 'bool']]],
  ['Paylaşım', [['herkese_acik_baglanti', 'Öğretim elemanları olayları bağlantıya sahip olan herkesle paylaşabilir (kapatılırsa yalnızca gizli bağlantı kullanılır)', 'bool']]],
  ['E-posta gönderim hızı', [['eposta_dakika', 'E-posta sunucusunun dakikada kabul ettiği ileti sayısı (giriş kodları dâhil)', 'sayi', 'Kurum e-posta sunucusunun sınırını aşmayınız. Exchange, oturum açarak gönderen bir hesaptan varsayılan olarak dakikada 5 ileti kabul eder.'],
    ['toplu_dakika', 'Toplu e-postanın dakikalık payı', 'sayi', 'Giriş kodları her zaman önce gönderilir; toplu e-posta yalnızca dakikada artan payı kullanır.'], ['toplu_gunluk', 'Toplu e-postanın günlük payı', 'sayi', 'Bu sayıyı aşan gönderim ertesi güne kendiliğinden devreder.']]],
  ['Kişisel verilerin saklanması', [['deneme_saklama_gun', 'Öğrenci denemelerinin saklama süresi (gün, 0 sınırsız)', 'sayi'], ['basvuru_saklama_gun', 'Reddedilen başvuruların saklama süresi (gün)', 'sayi'],
    ['giris_kaydi_gun', 'Giriş kodu kayıtlarının saklama süresi (gün)', 'sayi'], ['ziyaret_kaydi_gun', 'Ziyaret kayıtlarının saklama süresi (gün)', 'sayi'],
    ['eposta_kaydi_gun', 'Gönderilen e-postaların ve toplu gönderim alıcı listelerinin saklama süresi (gün)', 'sayi'], ['denetim_saklama_gun', 'Yönetim işlemleri kaydının saklama süresi (gün)', 'sayi']]],
  ['Duyuru ve bakım', [['duyuru', 'Bütün kullanıcılara gösterilen duyuru', 'uzun', 'Boş bırakılırsa duyuru gösterilmez.'], ['bakim', 'Bakım kipi (yöneticiler dışında erişim kapanır)', 'bool']]],
];
CIZICI.ayarlar = async () => {
  const d = await S.api('GET', 'api/yonetim/ayarlar'), a = d.ayarlar;
  const alan = ([k, ad, tur, ipucu]) => tur === 'bool' ? `<label class="secim"><input type="checkbox" name="${k}"${a[k] ? ' checked' : ''}> ${esc(ad)}</label>`
    : tur === 'uzun' ? `<label class="alan"><span>${esc(ad)}</span><textarea name="${k}" rows="2">${esc(a[k] || '')}</textarea>${ipucu ? `<small class="not">${esc(ipucu)}</small>` : ''}</label>`
    : `<label class="alan"><span>${esc(ad)}</span><input name="${k}" ${tur === 'sayi' ? 'type="number" min="0"' : ''} value="${esc(Array.isArray(a[k]) ? a[k].join(', ') : a[k])}">${ipucu ? `<small class="not">${esc(ipucu)}</small>` : ''}</label>`;
  const yedek = S.indirAdres('api/yonetim/yedek');
  return ust('Ayarlar', 'Değişiklikler kaydedildiği anda bütün kullanıcılar için geçerli olur ve denetim kaydına işlenir.')
    + `<form data-pf="ayarlar" class="pn-ayar">${AYAR_ALAN.map(([g, l]) => `<fieldset class="pn-kart pn-giris"><legend>${esc(g)}</legend>${l.map(alan).join('')}</fieldset>`).join('')}
      <div class="pn-yapiskan"><button class="d ana" type="submit">Ayarları kaydet</button></div></form>
    <section class="pn-kart pn-giris"><h2>Sunucu</h2><dl class="pn-sistem"><div><dt>Adres</dt><dd>${esc(d.site)}</dd></div><div><dt>Kurum</dt><dd>${esc(d.kurum)}</dd></div>
      <div><dt>E-posta sunucusu</dt><dd>${d.smtp.tanimli ? esc(d.smtp.sunucu + ', ' + d.smtp.gonderen) : 'Tanımlı değil'}</dd></div><div><dt>Dil modeli</dt><dd>${esc(d.llm)}</dd></div></dl>
      <p class="not">Bu değerler sunucunun ortam değişkenlerinden okunur ve KURULUM.txt dosyasında açıklanmıştır.</p>
      <h2 style="margin-top:16px">Yedek</h2><p class="not">Veritabanının o anki tam kopyası indirilir: hesaplar, olaylar, dersler, sonuçlar ve denetim kaydı. Yedek dosyasını güvenli bir yerde saklayınız.</p>
      <div class="dugme-sira" style="justify-content:flex-start">${yedek ? `<a class="d" href="${yedek}" download>${IK.indir}Veritabanı yedeğini indir</a>` : `<button class="d" data-pa="tanitim-indir">${IK.indir}Veritabanı yedeğini indir</button>`}</div></section>`;
};

/* ---------- Yönetim: denetim kaydı ---------- */
const EYLEM = {giris: 'Giriş', basvuru: 'Başvuru', basvuru_onaylandi: 'Başvuru onaylandı', basvuru_reddedildi: 'Başvuru reddedildi', basvuru_bilgi_istendi: 'Başvuru için bilgi istendi',
  kullanici_eklendi: 'Kullanıcı eklendi', kullanici_degisti: 'Kullanıcı değiştirildi', kullanici_verisi_silindi: 'Kullanıcı verisi silindi', oturumlar_kapatildi: 'Oturumlar kapatıldı',
  kutuphane_istegi: 'Kütüphane isteği', kutuphane_onay: 'Kütüphaneye alındı', kutuphane_red: 'Kütüphaneye alınmadı', kutuphane_kaldir: 'Kütüphaneden kaldırıldı', ayar_degisti: 'Ayar değiştirildi',
  yedek_alindi: 'Yedek alındı', denetim_disa_aktarildi: 'Denetim kaydı indirildi', olay_silindi: 'Olay silindi', ders_silindi: 'Ders silindi', ogrenci_hesabi: 'Öğrenci hesabı açıldı', yonetici_olusturuldu: 'Yönetici hesabı açıldı',
  acik_istegi: 'Açık katalog isteği', acik_onay: 'Açık katalogda yayımlandı', acik_red: 'Açık katalogda yayımlanmadı', acik_kaldir: 'Açık katalogdan kaldırıldı', acik_kaldirildi: 'Açık katalogdan geri çekildi',
  nesne_istegi: 'Nesne kütüphanesi isteği', nesne_onay: 'Nesne yayımlandı', nesne_red: 'Nesne yayımlanmadı', nesne_kaldir: 'Nesne yayından kaldırıldı', nesne_silindi: 'Nesne kütüphaneden silindi',
  paylasim_acildi: 'Paylaşım bağlantısı oluşturuldu', paylasim_guncellendi: 'Paylaşım ayarları değişti', paylasim_yenilendi: 'Paylaşım bağlantısı yenilendi', paylasim_kapatildi: 'Paylaşım kapatıldı', paylasim_yonetici_kapatti: 'Paylaşımı yönetici kapattı',
  cikis: 'Çıkış', ders_eklendi: 'Ders oluşturuldu', odev_eklendi: 'Ödev verildi', odev_silindi: 'Ödev silindi', kurum_eklendi: 'Kurum eklendi', kurum_guncellendi: 'Kurum güncellendi', kurum_silindi: 'Kurum silindi',
  kurum_sirasi: 'Kurumların sırası değişti', toplu_eposta_gonderildi: 'Toplu e-posta gönderildi', toplu_eposta_durduruldu: 'Toplu e-posta durduruldu', duyuru_tercihi: 'Duyuru e-postası tercihi değişti', kayit_disa_aktarildi: 'Kayıt indirildi'};
/* ---------- Yönetim: paylaşım bağlantıları ---------- */
CIZICI.paylasimlar = async () => {
  const d = await S.api('GET', 'api/yonetim/paylasimlar');
  const satir = d.paylasimlar.map(x => `<tr class="pn-giris"><td><b>${esc(x.baslik)}</b><span class="not">${esc(x.yazar || '')}, ${esc(x.eposta)}</span></td>
    <td>${rozet(x.mod === 'herkes' ? 'Herkese açık' : 'Gizli', x.mod === 'herkes' ? 'iyi' : 'acc')}${x.mod === 'gizli' ? `<span class="not">${esc(VS.t('{k} kişi, {d} ders', {k: x.kisi_sayisi, d: x.ders_sayisi}))}</span>` : ''}</td>
    <td>${x.acilma}</td><td>${x.tamamlanan}${x.anonim ? ` <span class="not">${esc(VS.t('({n} adsız)', {n: x.anonim}))}</span>` : ''}</td><td>${x.bitis ? esc(tarih(x.bitis, false)) + (x.suresi_doldu ? ' ' + rozet('Süresi doldu', 'kotu') : '') : '<span class="not">Süresiz</span>'}</td>
    <td>${esc(once(x.guncelleme))}</td><td class="pn-eylem"><button class="d kucuk tehlike" data-pa="pyl-kapat" data-id="${x.olay}">Kapat</button></td></tr>`).join('');
  return ust('Paylaşım bağlantıları', 'Öğretim elemanlarının oluşturduğu gizli ve herkese açık olay bağlantıları. Bağlantı adresleri yöneticiye gösterilmez; gerektiğinde bir paylaşımı kapatabilirsiniz.')
    + (d.herkese_acik_izin ? '' : `<p class="pyl-uyari">Herkese açık bağlantı Ayarlar bölümünde kapatılmıştır; herkese açık bağlantılar şu anda açılmaz.</p>`)
    + (satir ? `<div class="pn-tablo"><table><thead><tr><th>Olay</th><th>Biçim</th><th>Açılma</th><th>Tamamlanan</th><th>Son geçerlilik</th><th>Son değişiklik</th><th><span class="gizli">Eylemler</span></th></tr></thead><tbody>${satir}</tbody></table></div>`
      : bos('Paylaşım bağlantısı yok', 'Öğretim elemanları olaylarını bağlantıyla paylaştığında burada listelenir.'));
};
/* Denetim kaydının ayrıntı sütunu sunucuda Türkçe tutulur; bilinen kalıplar arayüz dilinde gösterilir */
const DENETIM_ROL = {yonetici: 'Yönetici', ogretim: 'Öğretim elemanı', ogrenci: 'Öğrenci'};
const ayrintiYaz = s => {
  s = String(s || ''); let m;
  if ((m = /^(\d+) oturum$/.exec(s))) return VS.t('{n} oturum', {n: m[1]});
  if ((m = /^(\d+) bayt$/.exec(s))) return VS.t('{n} bayt', {n: m[1]});
  if ((m = /^(\d+) alıcı$/.exec(s))) return VS.t('{n} alıcı', {n: m[1]});
  if ((m = /^(\d+) alıcıya gönderilmedi$/.exec(s))) return VS.t('{n} alıcıya gönderilmedi', {n: m[1]});
  if ((m = /^ders: (.+)$/.exec(s))) return VS.t('ders: {ad}', {ad: m[1]});
  if ((m = /^ders #(\d+)$/.exec(s))) return VS.t('ders #{n}', {n: m[1]});
  if ((m = /^başvuru #(\d+)$/.exec(s))) return VS.t('başvuru #{n}', {n: m[1]});
  if (/^(rol|durum|kota): |^parola değiştirildi|kullanıcı adı ve parolayla giriş$/.test(s)) return VS.dilEtkin === 'tr' ? s : s.split(', ').map(ayrintiParca).join(', ');
  return VS.t(s);
};
/* Hesap değişikliği kayıtları virgülle ayrılmış parçalardan oluşur (ör. "rol: ogretim, durum: askida") */
const ayrintiParca = s => {
  let m;
  if ((m = /^rol: (\w+)$/.exec(s))) return VS.t('rol: {r}', {r: VS.t(DENETIM_ROL[m[1]] || m[1])});
  if ((m = /^durum: (\w+)$/.exec(s))) return VS.t('durum: {0}', {0: m[1] === 'askida' ? VS.t('Askıda') : m[1] === 'etkin' ? VS.t('Etkin') : m[1]});
  if ((m = /^kota: (.+)$/.exec(s))) return VS.t('kota: {k}', {k: m[1] === 'varsayılan' ? VS.t('Varsayılan') : m[1]});
  if (s === 'parola değiştirildi') return VS.t('parola değiştirildi');
  if (s === 'kullanıcı adı ve parolayla giriş') return VS.t('kullanıcı adı ve parolayla giriş');
  return VS.t(s);
};
/* ---------- Yönetim: e-posta ---------- */
const KITLE_ROL = {ogretim: 'öğretim elemanları', yonetici: 'yöneticiler', ogrenci: 'öğrenciler'};
const kitleYaz = k => {
  if (!k || k.tur === 'herkes') return VS.t('Herkes');
  if (k.tur === 'roller') {
    const l = (k.roller || []).map(r => VS.t(KITLE_ROL[r] || r)).join(', '), b = (k.birimler || []).length;
    return b ? VS.t('Roller: {l} ({n} birim)', {l, n: b}) : VS.t('Roller: {l}', {l});
  }
  if (k.tur === 'dersler') return VS.t('{n} dersin öğrencileri', {n: (k.dersler || []).length});
  return VS.t('{n} seçilen kişi', {n: (k.kisiler || []).length});
};
const tpYeni = ek => Object.assign({tur: 'herkes', roller: ['ogretim'], birimler: [], dersler: [], kisiler: [], konu: '', govde: '', konu_en: '', govde_en: '', en: false}, ek || {});
let tpSecenek = null, tpSayac = null;
CIZICI.eposta = async () => {
  const sekmeler = [['toplu', 'Toplu e-posta'], ['sistem', 'Sistem iletileri']].map(([k, a]) => `<button type="button" data-pa="ep-sekme" data-k="${k}" aria-pressed="${(P.ep === 'yaz' ? 'toplu' : P.ep) === k}">${a}</button>`).join('');
  if (P.ep === 'sistem') return sistemIletileri(sekmeler);
  if (P.ep === 'yaz') return tpYazCiz();
  return tpListe(sekmeler);
};
async function sistemIletileri(sekmeler) {
  const d = await S.api('GET', 'api/yonetim/eposta');
  const DUR = {gonderildi: ['Gönderildi', 'iyi'], bekliyor: ['Gönderilmedi', 'acc'], hata: ['Hata', 'kotu']};
  const satir = d.iletiler.map(x => `<details class="pn-ileti pn-giris"><summary><span>${rozet((DUR[x.durum] || [x.durum])[0], (DUR[x.durum] || [0, 'duz'])[1])}</span><b>${esc(x.konu)}</b><span class="not">${esc(x.alici)}</span><span class="not">${esc(once(x.zaman))}</span></summary>
    <pre>${esc(x.govde)}</pre>${x.hata ? `<p class="not" style="color:var(--bad)">${esc(x.hata)}</p>` : ''}</details>`).join('');
  return ust('E-posta', d.smtp ? 'Sistemin gönderdiği giriş kodları, başvuru yanıtları ve bildirimler. Güvenlik nedeniyle iletilerdeki kodlar gizlenir.' : 'E-posta sunucusu tanımlı değildir. İletiler gönderilmez; kurulum sırasında ilk yönetici girişi için kodlar burada ve sunucu günlüğünde görünür.',
    `<button class="d" data-pa="eposta-dene">Deneme iletisi gönder</button>`)
    + `<div class="pn-filtre">${sekmeler}</div>` + (satir ? `<div class="pn-liste sik">${satir}</div>` : bos('İleti yok', 'Gönderilen iletiler burada listelenir.'));
}
async function tpListe(sekmeler) {
  const d = await S.api('GET', 'api/yonetim/toplu-eposta'), hiz = d.hiz || {};
  const kartlar = d.kampanyalar.map(k => {
    const s = k.sayilar, oran = s.toplam ? Math.round(100 * s.gonderildi / s.toplam) : 0;
    const durum = s.bekliyor ? rozet('Gönderiliyor', 'acc') : k.durduruldu ? rozet('Durduruldu') : rozet('Bitti', 'iyi');
    const ek = [s.bekliyor ? sayi(s.bekliyor) + ' bekliyor' : '', s.hata ? sayi(s.hata) + ' gönderilemedi' : '', s.atlandi ? sayi(s.atlandi) + ' atlandı' : '', s.durduruldu ? sayi(s.durduruldu) + ' durduruldu' : ''].filter(Boolean).join(', ');
    return `<article class="pn-kart pn-giris tp-kart"><header><div><h3 translate="no">${esc(k.konu)}</h3><p class="not">${esc(kitleYaz(k.kitle))}. ${esc(tarih(k.olusturma))}, ${esc(k.olusturan_eposta || '')}</p></div>${durum}</header>
      <div class="tp-ilerleme" role="progressbar" aria-label="Gönderilen ileti" aria-valuemin="0" aria-valuemax="${s.toplam}" aria-valuenow="${s.gonderildi}"><i style="width:${oran}%"></i></div>
      <p class="tp-sayi"><b>${sayi(s.gonderildi)}/${sayi(s.toplam)} gönderildi</b>${ek ? `<span class="not">${esc(ek)}</span>` : ''}</p>
      <div class="dugme-sira">${k.arsiv ? '<span class="not">Alıcı listesi saklama süresi dolduğu için silindi.</span>' : `<button class="d kucuk" data-pa="tp-ayrinti" data-id="${k.id}">Alıcılar</button>`}${s.bekliyor ? `<button class="d kucuk tehlike" data-pa="tp-durdur" data-id="${k.id}">Bekleyenleri durdur</button>` : ''}</div></article>`;
  }).join('');
  return ust('E-posta', 'Kayıtlı kullanıcılara duyuru e-postası gönderebilir ve sistemin gönderdiği iletileri izleyebilirsiniz.', `<button class="d ana" data-pa="tp-yeni"${d.smtp ? '' : ' disabled'}>${IK.arti}Yeni e-posta</button>`)
    + `<div class="pn-filtre">${sekmeler}</div>`
    + (d.smtp ? '' : `<p class="pyl-uyari">E-posta sunucusu tanımlı olmadığından toplu e-posta gönderilemez. SMTP ayarları KURULUM.txt dosyasında açıklanmıştır.</p>`)
    + `<p class="not tp-hiz">${esc(VS.t('İletiler arka planda, dakikada en çok {d} ve günde en çok {g} ileti olacak biçimde gönderilir. Giriş kodları her zaman önce gönderilir; büyük bir gönderim sonraki günlere kendiliğinden yayılır. Bugün {b} toplu ileti gönderildi.', {d: sayi(hiz.dakika), g: sayi(hiz.gunluk), b: sayi(d.bugun)}))}</p>`
    + (kartlar ? `<div class="pn-liste">${kartlar}</div>` : bos('Henüz toplu e-posta gönderilmedi', 'Yeni e-posta düğmesiyle bütün kullanıcılara, belirli rollere ve birimlere, bir dersin öğrencilerine ya da seçtiğiniz kişilere ileti gönderebilirsiniz.'));
}
const tpKisiCiz = () => (P.tp.kisiler || []).map(k => `<span class="tp-kisi"><span><b>${esc(k.ad || k.eposta)}</b><small>${esc(k.eposta)}</small></span><button type="button" data-pa="tp-kisi-cikar" data-id="${k.id}" aria-label="${esc(VS.t('{ad}: alıcılardan çıkar', {ad: k.ad || k.eposta}))}">${IK.hayir}</button></span>`).join('');
async function tpYazCiz() {
  if (!tpSecenek) tpSecenek = await S.api('GET', 'api/yonetim/toplu-eposta/secenekler');
  const o = tpSecenek, t = P.tp || (P.tp = tpYeni());
  const rolKutu = Object.entries(S.ROL_AD).map(([r, a]) => `<label class="secim"><input type="checkbox" name="rol" value="${r}"${t.roller.includes(r) ? ' checked' : ''}> ${esc(a)} <small class="not">${sayi((o.roller || {})[r] || 0)}</small></label>`).join('');
  const birimKutu = (o.birimler || []).map(b => `<label class="secim"><input type="checkbox" name="birim" value="${esc(b.birim)}"${t.birimler.includes(b.birim) ? ' checked' : ''}> ${esc(b.birim)} <small class="not">${sayi(b.n)}</small></label>`).join('') || '<p class="not">Birimi yazılmış hesap yok.</p>';
  const dersKutu = (o.dersler || []).map(d => `<label class="secim"><input type="checkbox" name="ders" value="${d.id}"${t.dersler.includes(d.id) ? ' checked' : ''}> <span>${esc(d.ad)}${d.donem ? ', ' + esc(d.donem) : ''} <small class="not">${esc(d.sahip)}, ${esc(VS.t('{n} öğrenci', {n: sayi(d.uye)}))}</small></span></label>`).join('') || '<p class="not">Henüz ders oluşturulmadı.</p>';
  const tur = (v, a, ac) => `<label class="tp-tur"><input type="radio" name="tur" value="${v}"${t.tur === v ? ' checked' : ''}><span><b>${a}</b><small>${ac}</small></span></label>`;
  return ust('Yeni e-posta', 'Alıcıları seçiniz, iletiyi yazınız ve göndermeden önce kendinize bir deneme gönderiniz. Duyuru e-postalarını kapatan kişilere ileti gönderilmez.', `<button class="d" data-pa="tp-iptal">Vazgeç</button>`)
    + `<div class="tp-yaz" id="tp-yaz">
      <fieldset class="pn-kart pn-giris"><legend>Kime</legend>
        <div class="tp-turler" role="radiogroup" aria-label="Alıcılar">${tur('herkes', 'Herkes', 'Bütün etkin hesaplar')}${tur('roller', 'Rol ve birime göre', 'Öğretim elemanları, öğrenciler, birimler')}${tur('dersler', 'Ders öğrencileri', 'Seçilen derslere katılanlar')}${tur('kisiler', 'Seçilen kişiler', 'Adla ya da e-postayla arayınız')}</div>
        <div class="tp-alt" data-tur="roller"${t.tur === 'roller' ? '' : ' hidden'}><p class="tp-alt-baslik">Roller</p><div class="tp-secimler">${rolKutu}</div>
          <p class="tp-alt-baslik">Birimler <small class="not">Birim seçmezseniz seçilen rollerdeki herkese gönderilir.</small></p><div class="tp-secimler kaydir">${birimKutu}</div></div>
        <div class="tp-alt" data-tur="dersler"${t.tur === 'dersler' ? '' : ' hidden'}><div class="tp-secimler kaydir">${dersKutu}</div></div>
        <div class="tp-alt" data-tur="kisiler"${t.tur === 'kisiler' ? '' : ' hidden'}><div class="tp-ara"><input type="search" id="tp-ara" placeholder="Ad ya da e-posta" aria-label="Kişi ara"><button type="button" class="d" data-pa="tp-kisi-ara">Ara</button></div>
          <div class="tp-sonuc" id="tp-sonuc"></div><div class="tp-kisiler" id="tp-kisiler">${tpKisiCiz()}</div></div>
        <p class="tp-ozet" id="tp-ozet" aria-live="polite"><span class="not">Alıcılar hesaplanıyor.</span></p>
      </fieldset>
      <fieldset class="pn-kart pn-giris"><legend>İleti</legend>
        <label class="alan"><span>Konu</span><input id="tp-konu" maxlength="200" value="${esc(t.konu)}"></label>
        <label class="alan"><span>Metin</span><textarea id="tp-govde" rows="9" maxlength="20000">${esc(t.govde)}</textarea><small class="not">İleti, alıcının unvanı ve adıyla "Sayın ..." hitabıyla başlar. Altına merkezin imzası ve duyuru e-postalarını kapatma bağlantısı eklenir.</small></label>
        <details class="tp-en"${t.en ? ' open' : ''}><summary>İngilizce sürüm (isteğe bağlı)</summary>
          <label class="alan"><span>Konu (İngilizce)</span><input id="tp-konu-en" maxlength="200" value="${esc(t.konu_en)}"></label>
          <label class="alan"><span>Metin (İngilizce)</span><textarea id="tp-govde-en" rows="6" maxlength="20000">${esc(t.govde_en)}</textarea><small class="not">Yazılırsa Türkçe metnin altına eklenir; konu iki dilde yazılır.</small></label></details>
      </fieldset>
      <div class="pn-yapiskan"><button class="d" data-pa="tp-dene">Kendime deneme gönder</button><button class="d ana" data-pa="tp-gonder">${IK.zarf}Gönder</button></div>
    </div>`;
}
function tpOku() {
  const k = $('#tp-yaz'), t = P.tp;
  if (!k || !t) return t;
  t.tur = (k.querySelector('input[name=tur]:checked') || {}).value || 'herkes';
  t.roller = [...k.querySelectorAll('input[name=rol]:checked')].map(x => x.value);
  t.birimler = [...k.querySelectorAll('input[name=birim]:checked')].map(x => x.value);
  t.dersler = [...k.querySelectorAll('input[name=ders]:checked')].map(x => Number(x.value));
  t.konu = $('#tp-konu').value; t.govde = $('#tp-govde').value; t.konu_en = $('#tp-konu-en').value; t.govde_en = $('#tp-govde-en').value;
  t.en = k.querySelector('.tp-en').open;
  k.querySelectorAll('.tp-alt').forEach(a => { a.hidden = a.dataset.tur !== t.tur; });
  return t;
}
const tpKitle = t => t.tur === 'roller' ? {tur: 'roller', roller: t.roller, birimler: t.birimler} : t.tur === 'dersler' ? {tur: 'dersler', dersler: t.dersler}
  : t.tur === 'kisiler' ? {tur: 'kisiler', kisiler: t.kisiler.map(k => k.id)} : {tur: 'herkes'};
const tpEksik = t => t.tur === 'roller' && !t.roller.length ? 'En az bir rol seçiniz.' : t.tur === 'dersler' && !t.dersler.length ? 'En az bir ders seçiniz.' : t.tur === 'kisiler' && !t.kisiler.length ? 'Aramayla en az bir kişi ekleyiniz.' : '';
function tpSayiGuncelle(gecikme = 250) {
  clearTimeout(tpSayac);
  tpSayac = setTimeout(async () => {
    const t = tpOku(), el = $('#tp-ozet');
    if (!t || !el) return;
    const eksik = tpEksik(t);
    if (eksik) { el.innerHTML = `<span class="not">${esc(eksik)}</span>`; return; }
    try {
      const d = await S.api('POST', 'api/yonetim/toplu-eposta/sayi', {kitle: tpKitle(t)});
      if (!$('#tp-ozet')) return;
      el.innerHTML = `<b>${esc(VS.t('Bu e-posta {n} kişiye gidecek.', {n: sayi(d.ulasacak)}))}</b>${d.birakmis ? ` <span class="not">${esc(VS.t('{n} kişi duyuru e-postalarını kapattığı için ileti almayacak.', {n: sayi(d.birakmis)}))}</span>` : ''}`;
    } catch (e) { el.textContent = e.message; }
  }, gecikme);
}
async function tpKisiAra() {
  const d = await S.api('GET', 'api/yonetim/toplu-eposta/kisiler?ara=' + encodeURIComponent(($('#tp-ara') || {}).value || ''));
  const secili = new Set(P.tp.kisiler.map(k => k.id));
  $('#tp-sonuc').innerHTML = d.kisiler.length ? d.kisiler.map(k => `<button type="button" class="tp-aday" data-pa="tp-kisi-ekle" data-id="${k.id}" data-ad="${esc(k.ad || '')}" data-eposta="${esc(k.eposta)}"${secili.has(k.id) ? ' disabled' : ''}>
    <span><b>${esc(k.ad || k.eposta)}</b><small>${esc(k.eposta)}${k.duyuru_kapali ? ', duyuru e-postalarını kapatmış' : ''}</small></span>${IK.arti}</button>`).join('') : '<p class="not">Eşleşen etkin hesap yok.</p>';
}
function tpMetin(t) {
  if (!t.konu.trim() || !t.govde.trim()) { VS.tost('Konuyu ve ileti metnini yazınız.'); return false; }
  if (!!t.konu_en.trim() !== !!t.govde_en.trim()) { VS.tost('İngilizce sürüm için hem konuyu hem metni yazınız ya da ikisini de boş bırakınız.', 5200); return false; }
  return true;
}
async function tpDene() {
  const t = tpOku();
  if (!tpMetin(t)) return;
  const d = await S.api('POST', 'api/yonetim/toplu-eposta/dene', {konu: t.konu, govde: t.govde, konu_en: t.konu_en, govde_en: t.govde_en});
  VS.tost(d.durum === 'gonderildi' ? 'Deneme iletisi ' + d.eposta + ' adresine gönderildi.' : d.durum === 'hata' ? 'Deneme iletisi gönderilemedi; ayrıntı Sistem iletileri bölümünde görünür.' : 'Deneme iletisi Sistem iletileri bölümüne bırakıldı.', 5200);
}
async function tpGonder() {
  const t = tpOku();
  const eksik = tpEksik(t);
  if (eksik) { VS.tost(eksik); return; }
  if (!tpMetin(t)) return;
  const d = await S.api('POST', 'api/yonetim/toplu-eposta/sayi', {kitle: tpKitle(t)});
  if (!d.ulasacak) { VS.tost('Seçilen alıcılar arasında duyuru e-postası alabilecek kimse yok.', 5200); return; }
  const hiz = (tpSecenek && tpSecenek.hiz) || {dakika: 3, gunluk: 225};
  const dk = Math.ceil(d.ulasacak / Math.max(1, hiz.dakika)), gun = Math.ceil(d.ulasacak / Math.max(1, hiz.gunluk));
  const p = {k: t.konu.trim(), n: sayi(d.ulasacak), g: gun, d: dk};
  const govde = gun > 1 ? T('"{k}" konulu ileti {n} kişiye gönderilecektir. Gönderim yaklaşık {g} gün sürer; bu sırada bekleyen iletileri durdurabilirsiniz.', p)
    : dk <= 1 ? T('"{k}" konulu ileti {n} kişiye gönderilecektir. Gönderim bir dakika içinde tamamlanır; bu sırada bekleyen iletileri durdurabilirsiniz.', p)
    : T('"{k}" konulu ileti {n} kişiye gönderilecektir. Gönderim yaklaşık {d} dakika sürer; bu sırada bekleyen iletileri durdurabilirsiniz.', p);
  if (!await VS.onay('E-posta gönderilsin mi?', govde, 'Gönder')) return;
  const y = await S.api('POST', 'api/yonetim/toplu-eposta', {konu: t.konu, govde: t.govde, konu_en: t.konu_en, govde_en: t.govde_en, kitle: tpKitle(t)});
  VS.tost(sayi(y.alici) + ' kişiye gönderim başladı.');
  P.tp = null; P.ep = 'toplu'; bolumCiz();
}
async function tpAyrinti(id) {
  const d = await S.api('GET', 'api/yonetim/toplu-eposta/' + id);
  const DUR = {gonderildi: ['Gönderildi', 'iyi'], bekliyor: ['Bekliyor', 'acc'], hata: ['Gönderilemedi', 'kotu'], atlandi: ['Atlandı', 'duz'], durduruldu: ['Durduruldu', 'duz']};
  const satir = d.alicilar.map(a => { const r = DUR[a.durum] || [a.durum, 'duz'];
    return `<tr><td><b>${esc(a.ad || '')}</b><span class="not">${esc(a.eposta)}</span></td><td>${rozet(r[0], r[1])}${a.durum === 'bekliyor' && a.deneme ? `<span class="not">${a.deneme}. denemede iletilemedi, yeniden denenecek</span>` : ''}</td><td class="not">${a.gonderim ? esc(tarih(a.gonderim)) : esc(a.hata || '')}</td></tr>`; }).join('');
  VS.modal({baslik: d.konu, genis: true, govde: `<p class="not">${esc(kitleYaz(d.kitle))}. ${esc(tarih(d.olusturma))}, ${esc(d.olusturan_eposta || '')}</p>
    <details class="tp-metin"><summary>İleti metni</summary><pre>${esc(d.govde)}${d.govde_en ? '\n\n— English —\n\n' + esc(d.govde_en) : ''}</pre></details>
    <div class="pn-tablo"><table class="sik"><thead><tr><th>Alıcı</th><th>Durum</th><th>Gönderim zamanı ya da hata</th></tr></thead><tbody>${satir}</tbody></table></div>`, dugmeler: [{ad: 'Kapat', tur: 'ana'}]});
}

/* ---------- Yönetim: kurumlar ---------- */
const KURUM_TUR = {kullanan: 'Kullanan kurum', isbirligi: 'İş birliği yapılan kurum', destek: 'Destekleyen kurum'};
let kurumOnbellek = [];
CIZICI.kurumlar = async () => {
  const d = await S.api('GET', 'api/yonetim/kurumlar');
  kurumOnbellek = d.kurumlar;
  const GOR = [['kapali', 'Kapalı: Yalnızca bu panelde görünür'], ['uyeler', 'Oturum açmış kullanıcılar'], ['herkes', 'Herkes: Giriş yapmadan da görünür']];
  const satirlar = d.kurumlar.map((k, i) => `<li class="kr-satir pn-giris${k.gorunur ? '' : ' soluk'}">
      <span class="kr-logo">${S.kurumLogo(k)}</span>
      <div class="kr-bilgi"><b>${esc(k.ad)}</b><span class="not">${esc([KURUM_TUR[k.tur], [k.sehir, k.ulke].filter(Boolean).join(', ')].filter(Boolean).join(', '))}</span>${k.baglanti ? `<a href="${esc(k.baglanti)}" target="_blank" rel="noopener noreferrer">${esc(k.baglanti.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>` : ''}</div>
      <label class="secim kr-gor"><input type="checkbox" data-pa="kr-gorunur" data-id="${k.id}"${k.gorunur ? ' checked' : ''}> Listede</label>
      <div class="kr-sira"><button class="d ikon kucuk" data-pa="kr-tasi" data-id="${k.id}" data-y="-1" aria-label="${esc(k.ad)}: yukarı taşı"${i ? '' : ' disabled'}>${IK.yukari}</button><button class="d ikon kucuk" data-pa="kr-tasi" data-id="${k.id}" data-y="1" aria-label="${esc(k.ad)}: aşağı taşı"${i < d.kurumlar.length - 1 ? '' : ' disabled'}>${IK.asagi}</button></div>
      <div class="kr-eylem"><button class="d kucuk" data-pa="kr-duzenle" data-id="${k.id}">Düzenle</button><button class="d kucuk tehlike" data-pa="kr-sil" data-id="${k.id}">Sil</button></div></li>`).join('');
  return ust('Kurumlar', 'ODAK\'ı kullanan, iş birliği yapılan ve destekleyen kurumlar. Görünürlük açıksa liste Hakkında penceresinde ve başlangıç sayfasında logolarıyla gösterilir.', `<button class="d ana" data-pa="kr-ekle">${IK.arti}Kurum ekle</button>`)
    + `<form class="pn-kart pn-giris kr-ayar" data-pf="kr-ayar"><h2>Görünürlük</h2>
        <label class="alan"><span>Bu bölümü kimler görür</span><select name="kurumlar_gorunurluk">${GOR.map(([v, a]) => `<option value="${v}"${d.gorunurluk === v ? ' selected' : ''}>${a}</option>`).join('')}</select></label>
        <label class="alan"><span>Başlık</span><input name="kurumlar_baslik" maxlength="120" value="${esc(d.baslik || '')}"></label>
        <label class="alan"><span>Açıklama (isteğe bağlı)</span><textarea name="kurumlar_aciklama" rows="2" maxlength="600">${esc(d.aciklama || '')}</textarea></label>
        <div class="dugme-sira"><button class="d" type="submit">Görünürlüğü kaydet</button></div></form>`
    + (satirlar ? `<ul class="kr-liste">${satirlar}</ul>` : bos('Henüz kurum eklenmedi', 'Kurumları adı ve logosuyla ekleyiniz. Görünürlüğü açtığınızda liste kullanıcılara gösterilir.'));
};
async function logoKucult(f) {
  if (!/^image\/(png|jpeg|webp)$/.test(f.type)) throw new Error('Logo PNG, JPEG ya da WebP biçiminde olmalıdır.');
  if (f.size > 15 * 1048576) throw new Error('Dosya çok büyük.');
  const url = await new Promise((coz, red) => { const r = new FileReader(); r.onload = () => coz(r.result); r.onerror = () => red(new Error('Dosya okunamadı.')); r.readAsDataURL(f); });
  const img = await new Promise((coz, red) => { const i = new Image(); i.onload = () => coz(i); i.onerror = () => red(new Error('Görsel açılamadı.')); i.src = url; });
  const o = Math.min(1, 480 / img.naturalWidth, 240 / img.naturalHeight);
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth * o)); c.height = Math.max(1, Math.round(img.naturalHeight * o));
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(img, 0, 0, c.width, c.height);
  let d = c.toDataURL('image/webp', 0.9);
  if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/png');
  if (d.length > 780000) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); d = c.toDataURL('image/jpeg', 0.86); }
  return d;
}
async function kurumDuzenle(id) {
  const k = id ? kurumOnbellek.find(x => String(x.id) === String(id)) : null;
  const el = document.createElement('div');
  el.innerHTML = `<div class="iki"><label class="alan"><span>Kurum adı</span><input id="kr-ad" maxlength="160" value="${esc(k ? k.ad : '')}"></label><label class="alan"><span>Tür</span><select id="kr-tur">${Object.entries(KURUM_TUR).map(([v, a]) => `<option value="${v}"${(k ? k.tur : 'kullanan') === v ? ' selected' : ''}>${a}</option>`).join('')}</select></label></div>
    <div class="iki"><label class="alan"><span>Şehir</span><input id="kr-sehir" maxlength="60" value="${esc(k ? k.sehir : '')}"></label><label class="alan"><span>Ülke</span><input id="kr-ulke" maxlength="60" value="${esc(k ? k.ulke : 'Türkiye')}"></label></div>
    <label class="alan"><span>Web adresi (isteğe bağlı)</span><input id="kr-baglanti" type="url" maxlength="300" placeholder="https://" value="${esc(k ? k.baglanti : '')}"></label>
    <label class="alan"><span>Kısa açıklama (isteğe bağlı)</span><textarea id="kr-aciklama" rows="2" maxlength="400">${esc(k ? k.aciklama : '')}</textarea></label>
    <div class="kr-gorsel"><span class="kr-logo buyuk" id="kr-onizleme"></span><div><div class="dugme-sira" style="justify-content:flex-start;margin:0"><label class="d kucuk kr-dosya">Logo seç<input type="file" id="kr-dosya" accept="image/png,image/jpeg,image/webp"></label><button type="button" class="d kucuk" id="kr-kaldir">Logoyu kaldır</button></div>
      <p class="not">PNG, JPEG ya da WebP. Görsel en çok 480×240 piksele küçültülür; saydam arka planlı logolar en iyi sonucu verir. Logo eklenmezse adın baş harfleri gösterilir.</p></div></div>
    <label class="secim"><input type="checkbox" id="kr-gorunur"${!k || k.gorunur ? ' checked' : ''}> Listede göster</label>`;
  let gorsel = null, sil = false;
  const q = s => el.querySelector(s);
  const onizle = () => {
    const eski = k && k.gorsel && !sil;
    q('#kr-onizleme').innerHTML = gorsel ? `<img src="${gorsel}" alt="">` : eski ? S.kurumLogo(k) : S.kurumLogo({ad: q('#kr-ad').value || '?'});
    q('#kr-kaldir').hidden = !(gorsel || eski);
  };
  q('#kr-dosya').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { gorsel = await logoKucult(f); sil = false; onizle(); } catch (er) { VS.tost(er.message, 5200); } });
  q('#kr-kaldir').addEventListener('click', () => { gorsel = null; sil = true; onizle(); });
  q('#kr-ad').addEventListener('input', onizle);
  onizle();
  let v = null;
  const i = await VS.modal({baslik: k ? 'Kurumu düzenle' : 'Kurum ekle', govde: el, dugmeler: [{ad: 'Vazgeç'}, {ad: k ? 'Kaydet' : 'Ekle', tur: 'ana', fn: () => {
    v = {ad: q('#kr-ad').value.trim(), tur: q('#kr-tur').value, sehir: q('#kr-sehir').value.trim(), ulke: q('#kr-ulke').value.trim(), baglanti: q('#kr-baglanti').value.trim(), aciklama: q('#kr-aciklama').value.trim(), gorunur: q('#kr-gorunur').checked};
    if (!v.ad) { VS.tost('Kurum adını yazınız.'); return false; }
    if (v.baglanti && !/^https?:\/\//i.test(v.baglanti)) v.baglanti = 'https://' + v.baglanti;
    if (gorsel) v.gorsel = gorsel; else if (sil) v.gorsel_sil = true;
  }}]});
  if (i !== 1) return;
  if (k) await S.api('PATCH', 'api/yonetim/kurumlar/' + k.id, v); else await S.api('POST', 'api/yonetim/kurumlar', v);
  VS.tost(k ? 'Kurum güncellendi.' : 'Kurum eklendi.');
  await kurumlarYenile();
  bolumCiz();
}
async function kurumlarYenile() {
  S.kurumlarSifirla();
  try { S.durum = await S.api('GET', 'api/durum'); } catch (e) { /* durum yenilenemedi */ }
}

/* ---------- Hesap ---------- */
CIZICI.hesabim = async () => {
  const d = await S.api('GET', 'api/ben');
  return ust('Hesabım', 'Hesap bilgileriniz ve e-posta tercihiniz.')
    + `<section class="pn-kart pn-giris"><h2>Hesap</h2><dl class="pn-sistem"><div><dt>Ad</dt><dd>${esc([d.unvan, d.ad].filter(Boolean).join(' ') || 'Yazılmamış')}</dd></div>${d.kullanici_adi ? `<div><dt>Kullanıcı adı</dt><dd translate="no">${esc(d.kullanici_adi)}</dd></div>` : ''}${d.eposta ? `<div><dt>E-posta</dt><dd>${esc(d.eposta)}</dd></div>` : ''}
      <div><dt>Rol</dt><dd>${esc(S.ROL_AD[d.rol] || d.rol)}</dd></div>${d.birim ? `<div><dt>Birim</dt><dd>${esc(d.birim)}</dd></div>` : ''}${d.rol !== 'ogrenci' ? `<div><dt>Bugünkü dil modeli kullanımı</dt><dd>${sayi(d.llm_bugun)} / ${d.llm_kota ? sayi(d.llm_kota) : 'sınırsız'}</dd></div>` : ''}</dl>
      <p class="not">Ad, unvan ya da birim bilgisinde bir yanlışlık varsa merkez yöneticisine bildiriniz.</p></section>
    <section class="pn-kart pn-giris"><h2>E-posta tercihi</h2>
      <label class="secim"><input type="checkbox" data-pa="duyuru-tercih"${d.duyuru_kapali ? '' : ' checked'}> Merkezin duyuru e-postalarını almak istiyorum</label>
      <p class="not">Giriş kodları, derse katılım kodları ve hesabınızla ilgili zorunlu iletiler bu tercihten etkilenmez.</p></section>
    <section class="pn-kart pn-giris"><h2>Ekran rehberleri</h2>
      <p class="not">Her görünümde ve panel bölümünde adım adım bir rehber bulunur. Kapattığınız rehberleri üst çubuktaki rehber düğmesiyle açabilir ya da hepsini yeniden etkinleştirebilirsiniz.</p>
      <div class="dugme-sira" style="justify-content:flex-start"><button class="d" data-pa="rehber-sifirla">Bütün rehberleri yeniden göster</button></div></section>`;
};

/* ---------- Yönetim: kayıtlar ---------- */
const AMAC = {giris: 'Giriş', katil: 'Derse katılım', ilk: 'İlk giriş'};
const SONUC = {gonderildi: ['Kod gönderildi', 'iyi'], hesap_yok: ['Hesap yok', 'duz'], askida: ['Hesap askıda', 'kotu'], sinir: ['Çok sık istendi', 'kotu']};
const AKIBET = {kullanildi: ['Kullanıldı', 'iyi'], bekliyor: ['Geçerli', 'acc'], suresi_doldu: ['Süresi doldu', 'duz'], yenisi_istendi: ['Yenisi istendi', 'duz']};
const tarayiciKisa = ua => {
  const s = String(ua || '');
  const t = /Edg\//.test(s) ? 'Edge' : /OPR\//.test(s) ? 'Opera' : /Firefox\//.test(s) ? 'Firefox' : /Chrome\//.test(s) ? 'Chrome' : /Safari\//.test(s) ? 'Safari' : s ? 'Diğer' : '';
  const i = /Android/.test(s) ? 'Android' : /iPhone|iPad/.test(s) ? 'iOS' : /Windows/.test(s) ? 'Windows' : /Mac OS X/.test(s) ? 'macOS' : /Linux/.test(s) ? 'Linux' : '';
  return [t, i].filter(Boolean).join(', ');
};
CIZICI.denetim = async () => {
  const sekmeler = [['islem', 'Yönetim işlemleri'], ['giris', 'Giriş kodları'], ['ziyaret', 'Ziyaretler']].map(([k, a]) => `<button type="button" data-pa="kay-sekme" data-k="${k}" aria-pressed="${P.kay === k}">${a}</button>`).join('');
  if (P.kay === 'giris') return girisKayitlari(sekmeler);
  if (P.kay === 'ziyaret') return ziyaretKayitlari(sekmeler);
  const q = new URLSearchParams({sayfa: P.den.sayfa, eylem: P.den.eylem, ara: P.den.ara});
  const d = await S.api('GET', 'api/yonetim/denetim?' + q);
  const satirlar = d.kayitlar.map(x => `<tr class="pn-giris"><td>${esc(tarih(x.zaman))}</td><td>${esc(x.eposta || 'Sistem')}</td><td><b>${esc(EYLEM[x.eylem] || x.eylem)}</b></td><td>${esc(x.hedef || '')}</td><td class="not">${esc(ayrintiYaz(x.ayrinti))}</td><td class="not">${esc(x.ip || '')}</td></tr>`).join('');
  const csv = S.indirAdres('api/yonetim/denetim?' + new URLSearchParams({eylem: P.den.eylem, ara: P.den.ara, bicim: 'csv'}));
  return ust('Kayıtlar', 'Girişler, başvuru kararları, rol ve ayar değişiklikleri, e-posta gönderimleri, silme ve yedekleme işlemleri değiştirilemez biçimde kaydedilir.',
    csv ? `<a class="d" href="${csv}" download>${IK.indir}Kaydı indir (.csv)</a>` : `<button class="d" data-pa="tanitim-indir">${IK.indir}Kaydı indir (.csv)</button>`)
    + `<div class="pn-filtre">${sekmeler}</div>`
    + `<form class="pn-filtre-form" data-pf="den-ara"><input type="search" name="ara" value="${esc(P.den.ara)}" placeholder="Kullanıcı, hedef ya da ayrıntı ara" aria-label="Kayıtlarda ara">
      <select name="eylem" aria-label="Eylem"><option value="">Bütün eylemler</option>${d.eylemler.map(e => `<option value="${esc(e)}"${P.den.eylem === e ? ' selected' : ''}>${esc(EYLEM[e] || e)}</option>`).join('')}</select><button class="d" type="submit">Süz</button></form>`
    + (satirlar ? `<div class="pn-tablo"><table class="sik"><thead><tr><th>Zaman</th><th>Kullanıcı</th><th>Eylem</th><th>Hedef</th><th>Ayrıntı</th><th>Bağlantı</th></tr></thead><tbody>${satirlar}</tbody></table></div>
      <div class="dugme-sira pn-sayfa"><button class="d kucuk" data-pa="den-sayfa" data-y="-1"${P.den.sayfa ? '' : ' disabled'}>Önceki</button><span class="not">Sayfa ${P.den.sayfa + 1}</span><button class="d kucuk" data-pa="den-sayfa" data-y="1"${d.kayitlar.length < 100 ? ' disabled' : ''}>Sonraki</button></div>` : bos('Kayıt bulunamadı', 'Süzgeci değiştiriniz.'));
};
async function girisKayitlari(sekmeler) {
  const q = new URLSearchParams({sayfa: P.gk.sayfa, sonuc: P.gk.sonuc, ara: P.gk.ara});
  const d = await S.api('GET', 'api/yonetim/kayitlar/giris?' + q), h = d.hafta || {};
  const satirlar = d.kayitlar.map(x => { const s = SONUC[x.sonuc] || [x.sonuc, 'duz'], a = AKIBET[x.akibet];
    return `<tr class="pn-giris"><td>${esc(tarih(x.zaman))}</td><td><b>${esc(x.eposta)}</b></td><td>${esc(AMAC[x.amac] || x.amac)}</td><td>${rozet(s[0], s[1])}${x.gonderim && x.gonderim !== 'gonderildi' ? `<span class="not">E-posta: ${x.gonderim === 'hata' ? 'gönderilemedi' : 'sunucuda bekliyor'}</span>` : ''}</td>
      <td>${a ? rozet(a[0], a[1]) : ''}${x.hatali ? `<span class="not">${x.hatali} hatalı deneme</span>` : ''}</td><td class="not">${esc(x.ip || '')}<span class="not">${esc(tarayiciKisa(x.tarayici))}</span></td></tr>`; }).join('');
  const csv = S.indirAdres('api/yonetim/kayitlar/giris?' + new URLSearchParams({sonuc: P.gk.sonuc, ara: P.gk.ara, bicim: 'csv'}));
  const kpi = (ad, deger, alt) => `<div class="pn-kpi-d pn-giris" role="group"><span>${ad}</span><b>${sayi(deger)}</b>${alt ? `<small>${alt}</small>` : ''}</div>`;
  return ust('Kayıtlar', `Giriş ve derse katılım kodu istekleri, sonuçları ve kodların akıbeti. Kodun kendisi saklanmaz; kayıtlar ${sayi(d.saklama)} gün sonra silinir.`,
    csv ? `<a class="d" href="${csv}" download>${IK.indir}Kaydı indir (.csv)</a>` : `<button class="d" data-pa="tanitim-indir">${IK.indir}Kaydı indir (.csv)</button>`)
    + `<div class="pn-filtre">${sekmeler}</div>`
    + `<div class="pn-kpi-izgara">${kpi('Gönderilen kod', h.gonderildi || 0, 'son yedi gün')}${kpi('Kullanılan kod', h.kullanildi || 0, 'son yedi gün')}${kpi('Hesabı olmayan adres', h.hesap_yok || 0, 'son yedi gün')}${kpi('Çok sık istek', h.sinir || 0, 'son yedi gün')}</div>`
    + `<form class="pn-filtre-form" data-pf="gk-ara"><input type="search" name="ara" value="${esc(P.gk.ara)}" placeholder="E-posta ya da IP adresi ara" aria-label="Giriş kayıtlarında ara">
      <select name="sonuc" aria-label="Sonuç"><option value="">Bütün sonuçlar</option>${Object.entries(SONUC).map(([k, [a]]) => `<option value="${k}"${P.gk.sonuc === k ? ' selected' : ''}>${a}</option>`).join('')}</select><button class="d" type="submit">Süz</button></form>`
    + (satirlar ? `<div class="pn-tablo"><table class="sik"><thead><tr><th>Zaman</th><th>E-posta</th><th>Amaç</th><th>Sonuç</th><th>Kodun akıbeti</th><th>Bağlantı</th></tr></thead><tbody>${satirlar}</tbody></table></div>
      <div class="dugme-sira pn-sayfa"><button class="d kucuk" data-pa="gk-sayfa" data-y="-1"${P.gk.sayfa ? '' : ' disabled'}>Önceki</button><span class="not">Sayfa ${P.gk.sayfa + 1}</span><button class="d kucuk" data-pa="gk-sayfa" data-y="1"${d.kayitlar.length < 100 ? ' disabled' : ''}>Sonraki</button></div>` : bos('Kayıt bulunamadı', 'Süzgeci değiştiriniz.'));
}
const SAYFA_AD = {ana: 'Başlangıç', baslangic: 'Başlangıç', hazirla: 'Hazırla', tasarla: 'Tasarla', oyna: 'Oyna', rapor: 'Rapor', panel: 'Panel', paylasim: 'Paylaşım bağlantısı', duyuru: 'Duyuru tercihi', diger: 'Diğer'};
async function ziyaretKayitlari(sekmeler) {
  const q = new URLSearchParams({sayfa: P.zk.sayfa});
  const d = await S.api('GET', 'api/yonetim/kayitlar/ziyaret?' + q);
  const top = (alan) => d.gunluk.reduce((a, x) => a + (x[alan] || 0), 0);
  const kpi = (ad, deger, alt) => `<div class="pn-kpi-d pn-giris" role="group"><span>${ad}</span><b>${sayi(deger)}</b>${alt ? `<small>${alt}</small>` : ''}</div>`;
  const sayfalar = (d.sayfalar || []).map(x => `<tr><td>${esc(SAYFA_AD[x.sayfa] || x.sayfa)}</td><td>${sayi(x.n)}</td></tr>`).join('');
  const satirlar = d.kayitlar.map(x => `<tr class="pn-giris"><td>${esc(tarih(x.zaman))}</td><td>${esc(SAYFA_AD[x.sayfa] || x.sayfa)}</td><td class="not">${esc(x.ip || '')}</td><td class="not">${esc(tarayiciKisa(x.tarayici))}</td></tr>`).join('');
  const csv = S.indirAdres('api/yonetim/kayitlar/ziyaret?bicim=csv');
  return ust('Kayıtlar', `Sayfa açılışları güvenlik ve kullanım istatistiği için kaydedilir; kayıtlar hesaplarla ilişkilendirilmez ve ${sayi(d.saklama)} gün sonra silinir. Ziyaretçi sayısı, IP adresi ve tarayıcıdan her gün yeniden türetilen bir özetle hesaplanır.`,
    csv ? `<a class="d" href="${csv}" download>${IK.indir}Kaydı indir (.csv)</a>` : `<button class="d" data-pa="tanitim-indir">${IK.indir}Kaydı indir (.csv)</button>`)
    + `<div class="pn-filtre">${sekmeler}</div>`
    + `<div class="pn-kpi-izgara">${kpi('Bugünkü ziyaretçi', d.bugun.ziyaretci)}${kpi('Bugünkü açılış', d.bugun.acilis)}${kpi('Ziyaretçi', top('ziyaretci'), 'son 30 gün, günlük toplam')}${kpi('Açılış', top('acilis'), 'son 30 gün')}</div>`
    + `<div class="pn-iki"><section class="pn-kart pn-giris"><h2>Son 30 gün</h2>${grafik(d.gunluk, 'ziyaretci', 'Günlük ziyaretçi', 'var(--s1)', 30)}${grafik(d.gunluk, 'acilis', 'Sayfa açılışı', 'var(--acc)', 30)}</section>
      <section class="pn-kart pn-giris"><h2>Bölümler</h2>${sayfalar ? `<div class="pn-tablo"><table class="sik"><thead><tr><th>Bölüm</th><th>Açılış (30 gün)</th></tr></thead><tbody>${sayfalar}</tbody></table></div>` : '<p class="not">Kayıt yok.</p>'}</section></div>`
    + (satirlar ? `<h2 class="kay-ara">Son açılışlar</h2><div class="pn-tablo"><table class="sik"><thead><tr><th>Zaman</th><th>Bölüm</th><th>IP adresi</th><th>Tarayıcı</th></tr></thead><tbody>${satirlar}</tbody></table></div>
      <div class="dugme-sira pn-sayfa"><button class="d kucuk" data-pa="zk-sayfa" data-y="-1"${P.zk.sayfa ? '' : ' disabled'}>Önceki</button><span class="not">Sayfa ${P.zk.sayfa + 1}</span><button class="d kucuk" data-pa="zk-sayfa" data-y="1"${d.kayitlar.length < 100 ? ' disabled' : ''}>Sonraki</button></div>` : '');
}

/* ---------- Eylemler ---------- */
async function olayAc(id) {
  const V = VS.st.vaka, k = VS.st.sunucuKayit;
  if (V && !(k && k.kimlik === V.kimlik) && !await VS.onay('Açık olay kapatılsın mı?', 'Açık olay sunucuya kayıtlı değildir. Kaybolmaması için önce sunucuya ya da dosyaya kaydediniz.', 'Olayı aç')) return;
  const d = await S.api('GET', 'api/olaylar/' + id);
  VS.vakaKur(d.veri, false);
  S.kayitBagla(d.id, d.surum);
  VS.modSec('tasarla');
  VS.tost('Olay açıldı. Değişiklikler sunucuya kendiliğinden kaydedilir.');
}
async function eylem(b) {
  const a = b.dataset.pa, id = b.dataset.id;
  try {
    if (a === 'yenile') bolumCiz();
    else if (a === 'git') VS.modSec(b.dataset.mod);
    else if (a === 'rehber-sifirla') { if (VS.rehber) { VS.rehber.sifirla(); VS.tost('Rehberler yeniden etkinleştirildi. Her ekranın rehberi bir sonraki açılışta görünür.'); } }
    else if (a === 'derse-katil') S.ac('katil');
    else if (a === 'odev-basla') S.odevAc(id);
    else if (a === 'acik-basla') S.acikAc(id);
    else if (a === 'olay-acik') {
      let not_ = '';
      const i = await VS.modal({baslik: 'Açık katalogda yayımlama isteği', govde: '<p>Olay yönetici onayından sonra derse kayıt gerekmeden bütün öğrencilere açılır. Yayımlanan sürüm onay anındaki hâlidir. Olayda gerçek kişilere ait bilgi bulunmadığından emin olunuz.</p><label class="alan"><span>Yönetici için not</span><textarea id="pk-not" rows="3" placeholder="Olayın amacı ve hedef kitlesi"></textarea></label>',
        dugmeler: [{ad: 'Vazgeç'}, {ad: 'İstek gönder', tur: 'ana', fn: () => { not_ = $('#pk-not').value; }}]});
      if (i !== 1) return;
      const d = await S.api('POST', 'api/olaylar/' + id + '/acik', {not: not_});
      VS.tost(d.bayrak && d.bayrak.length ? 'İstek gönderildi. Olayda kişisel veri olabilecek ifadeler bulundu; yönetici inceleyecektir.' : 'Yayımlama isteği yönetici incelemesine gönderildi.', 5200);
      bolumCiz();
    }
    else if (a === 'olay-acik-kaldir') { if (await VS.onay('Olay yayından kaldırılsın mı?', 'Olay açık katalogdan kaldırılır. Öğrencilerin önceki tamamlama kayıtları korunur.', 'Kaldır', 'tehlike')) { await S.api('DELETE', 'api/olaylar/' + id + '/acik'); bolumCiz(); } }
    else if (a === 'olay-acik-sonuc') await acikSonuc(id);
    else if (a === 'olay-paylas') { await VS.paylasimAc(Number(id)); }
    else if (a === 'olay-paylas-sonuc') await VS.paylasimSonuclari(Number(id));
    else if (a === 'pyl-kapat') { if (await VS.onay('Paylaşım kapatılsın mı?', 'Bağlantı çalışmayı durdurur ve olay sahibi yeni bir bağlantı oluşturana kadar açılamaz. Kayıtlı sonuçlar korunur.', 'Paylaşımı kapat', 'tehlike')) { await S.api('DELETE', 'api/yonetim/paylasimlar/' + id); VS.tost('Paylaşım kapatıldı.'); bolumCiz(); } }
    else if (a === 'ait-filtre') { P.ait = b.dataset.k; bolumCiz(); }
    else if (a === 'nis-filtre') { P.nis = b.dataset.k; bolumCiz(); }
    else if (a === 'nis-karar') nisKarar(id, b.dataset.k);
    else if (a === 'nk-sekme') { P.nkSekme = b.dataset.k; bolumCiz(); }
    else if (a === 'nk-ekle') { if (await VS.kutuphane.ekle(Number(id))) VS.modSec('tasarla'); }
    else if (a === 'nk-sil') { if (await VS.onay('Nesne kütüphaneden kaldırılsın mı?', 'Gönderiminiz ve yayımlanan sürüm silinir. Nesneyi daha önce olaylarına ekleyen öğretim elemanlarının kopyaları etkilenmez.', 'Kaldır', 'tehlike')) { await S.api('DELETE', 'api/nesneler/' + id); VS.tost('Nesne kütüphaneden kaldırıldı.'); bolumCiz(); } }
    else if (a === 'ait-karar') aitKarar(id, b.dataset.k);
    else if (a === 'olay-kaydet') { if (await S.kaydet(false)) bolumCiz(); }
    else if (a === 'olay-ac') await olayAc(id);
    else if (a === 'olay-odev') { P.bolum = 'dersler'; P.ders = null; P.odev = null; ciz(); VS.tost('Ödev vermek için bir ders açınız.'); }
    else if (a === 'olay-kutuphane') {
      let not_ = '';
      const i = await VS.modal({baslik: 'Kütüphaneye gönder', govde: '<p>Olay yönetici incelemesinden sonra bütün öğretim elemanlarının kopyalayabileceği kütüphaneye eklenir. Olayda gerçek kişilere ait bilgi bulunmadığından emin olunuz.</p><label class="alan"><span>Diğer öğretim elemanları için not</span><textarea id="pk-not" rows="3" placeholder="Hangi derste, hangi beceriler için kullanılabileceğini yazınız."></textarea></label>',
        dugmeler: [{ad: 'Vazgeç'}, {ad: 'Gönder', tur: 'ana', fn: () => { not_ = $('#pk-not').value; }}]});
      if (i !== 1) return;
      const d = await S.api('POST', 'api/olaylar/' + id + '/kutuphane', {not: not_});
      VS.tost(d.bayrak && d.bayrak.length ? 'Gönderildi. Olayda kişisel veri olabilecek ifadeler bulundu; yönetici inceleyecektir.' : 'Olay kütüphane incelemesine gönderildi.', 5200);
      bolumCiz();
    } else if (a === 'olay-sil') {
      const o = olayOnbellek.find(x => String(x.id) === id);
      if (!await VS.onay('Olay silinsin mi?', (o ? '"' + o.baslik + '" ' : '') + 'olayı sunucudan silinecektir. Bu olayla verilmiş ödevler ve sonuçları etkilenmez.', 'Sil', 'tehlike')) return;
      await S.api('DELETE', 'api/olaylar/' + id);
      if (VS.st.sunucuKayit && String(VS.st.sunucuKayit.id) === id) S.kayitBagla(null);
      bolumCiz();
    } else if (a === 'kutuphane-kopyala') {
      const d = await S.api('GET', 'api/kutuphane/' + id);
      const v = JSON.parse(JSON.stringify(d.veri));
      v.kimlik = VS.yeniId ? VS.yeniId('o') : 'o' + Date.now();
      v.meta = Object.assign({}, v.meta, {ad: (v.meta && v.meta.ad || 'Olay') + ' (kopya)'});
      const y = await S.api('POST', 'api/olaylar', {veri: v});
      VS.vakaKur(v, false);
      S.kayitBagla(y.id, y.surum);
      VS.modSec('tasarla');
      VS.tost('Kopya olaylarınıza eklendi ve açıldı.');
    } else if (a === 'ders-ac') { P.ders = id; P.dersSekme = 'odevler'; bolumCiz(); }
    else if (a === 'ders-kapat') { P.ders = null; bolumCiz(); }
    else if (a === 'ders-sekme') { P.dersSekme = b.dataset.k; bolumCiz(); }
    else if (a === 'ders-acik') { await S.api('PATCH', 'api/dersler/' + P.ders, {acik: b.dataset.acik === '1'}); bolumCiz(); }
    else if (a === 'kod-yeni') { if (await VS.onay('Yeni katılım kodu üretilsin mi?', 'Eski kod geçersiz olur. Derse katılmış öğrenciler etkilenmez.', 'Yeni kod üret')) { await S.api('PATCH', 'api/dersler/' + P.ders, {yeni_kod: true}); bolumCiz(); } }
    else if (a === 'kod-kopya') { try { await navigator.clipboard.writeText(b.dataset.kod); VS.tost('Katılım kodu kopyalandı.'); } catch (e) { VS.tost('Katılım kodu: ' + b.dataset.kod); } }
    else if (a === 'ders-sil') { if (await VS.onay('Ders silinsin mi?', 'Ders, ödevleri ve öğrenci sonuçları kalıcı olarak silinecektir.', 'Dersi sil', 'tehlike')) { await S.api('DELETE', 'api/dersler/' + P.ders); P.ders = null; bolumCiz(); } }
    else if (a === 'uye-cikar') { if (await VS.onay('Öğrenci dersten çıkarılsın mı?', 'Öğrencinin bu dersteki sonuçları saklanmaya devam eder.', 'Çıkar', 'tehlike')) { await S.api('DELETE', 'api/dersler/' + P.ders + '/uyeler/' + id); bolumCiz(); } }
    else if (a === 'odev-sonuc') { P.odev = id; P.sonucSekme = 'liste'; bolumCiz(); }
    else if (a === 'sonuc-sekme') { P.sonucSekme = b.dataset.k; bolumCiz(); }
    else if (a === 'odev-kapat') { P.odev = null; bolumCiz(); }
    else if (a === 'odev-sil') { if (await VS.onay('Ödev silinsin mi?', 'Ödev ve öğrencilerin bu ödevdeki sonuçları kalıcı olarak silinecektir.', 'Sil', 'tehlike')) { await S.api('DELETE', 'api/odevler/' + id); bolumCiz(); } }
    else if (a === 'sonuc-ayrinti') sonucAyrinti(+b.dataset.i);
    else if (a === 'bas-filtre') { P.bas = b.dataset.k; bolumCiz(); }
    else if (a === 'bas-karar') basvuruKarar(id, b.dataset.k);
    else if (a === 'kut-filtre') { P.kut = b.dataset.k; bolumCiz(); }
    else if (a === 'kut-onizle') await kutOnizle(id);
    else if (a === 'kut-karar') kutKarar(id, b.dataset.k);
    else if (a === 'kul-durum') { const k = kullaniciOnbellek.find(x => String(x.id) === id); if (b.dataset.d === 'askida' && !await VS.onay('Hesap askıya alınsın mı?', VS.t('{k} hesabının açık oturumları kapatılır ve hesap yeniden etkinleştirilene kadar giriş yapılamaz.', {k: k ? (k.eposta || k.kullanici_adi) : ''}), 'Askıya al', 'tehlike')) return; await S.api('PATCH', 'api/yonetim/kullanicilar/' + id, {durum: b.dataset.d}); bolumCiz(); }
    else if (a === 'kul-oturum') { const d = await S.api('DELETE', 'api/yonetim/kullanicilar/' + id + '/oturumlar'); VS.tost(d.kapatilan + ' oturum kapatıldı.'); }
    else if (a === 'kul-sil') {
      const k = kullaniciOnbellek.find(x => String(x.id) === id);
      const kim = k ? (k.eposta || k.kullanici_adi) : '', adla = k && !k.eposta;
      const i = await VS.modal({baslik: 'Kişisel veriler silinsin mi?', govde: `<p><b>${esc(kim)}</b> hesabı ile bu hesaba ait olaylar, dersler, öğrenci sonuçları, oturumlar ve dil modeli kullanım kayıtları kalıcı olarak silinir. Denetim kaydındaki e-posta adresi maskelenir.</p><p class="not">${adla ? 'Bu işlem geri alınamaz. Onaylamak için kullanıcı adını yazınız.' : 'Bu işlem geri alınamaz. Onaylamak için e-posta adresini yazınız.'}</p><label class="alan"><span>${adla ? 'Kullanıcı adı' : 'E-posta adresi'}</span><input id="pk-onay" autocomplete="off"></label>`,
        dugmeler: [{ad: 'Vazgeç'}, {ad: 'Kalıcı olarak sil', tur: 'tehlike', fn: () => { if ($('#pk-onay').value.trim().toLowerCase() !== kim) { VS.tost(adla ? VS.t('Kullanıcı adı eşleşmedi.') : 'E-posta adresi eşleşmedi.'); return false; } }}]});
      if (i !== 1) return;
      await S.api('DELETE', 'api/yonetim/kullanicilar/' + id); VS.tost('Kullanıcının verileri silindi.'); bolumCiz();
    } else if (a === 'kul-ekle') {
      let v = null;
      const enAz = 8;
      const p = VS.modal({baslik: 'Kullanıcı ekle', govde: `<p class="not">Başvuru beklemeden hesap açılır. E-posta koduyla girilen hesaplarda bildirim seçilirse kişiye ilk giriş kodu gönderilir. Kullanıcı adı ve parolayla girilen hesaplarda e-posta gönderilmez; parolayı kişiye siz iletirsiniz.</p>
        <label class="alan"><span>Giriş yöntemi</span><select id="pk-yontem"><option value="kod">E-posta adresine gönderilen kod</option><option value="parola">Kullanıcı adı ve parola</option></select></label>
        <div class="iki"><label class="alan"><span>Unvan</span><input id="pk-unvan"></label><label class="alan"><span>Ad soyad</span><input id="pk-ad"></label></div>
        <div id="pk-parolali" hidden><div class="iki"><label class="alan"><span>Kullanıcı adı</span><input id="pk-kadi" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="ornek.kullanici"></label>
        <label class="alan"><span>Parola</span><span class="pk-parola"><input id="pk-parola" autocomplete="new-password" spellcheck="false"><button type="button" class="d kucuk" id="pk-uret">Parola üret</button></span></label></div>
        <p class="not">${esc(VS.t('Kullanıcı adı 3-32 karakter olmalı; küçük harf, rakam, nokta, tire ve alt çizgi içerebilir.'))} ${esc(VS.t('Parola en az {n} karakter olmalıdır.', {n: enAz}))}</p></div>
        <label class="alan"><span id="pk-eposta-ad">E-posta adresi</span><input id="pk-eposta" type="email"></label><div class="iki"><label class="alan"><span>Birim</span><input id="pk-birim"></label><label class="alan"><span>Rol</span><select id="pk-rol"><option value="ogretim">Öğretim elemanı</option><option value="yonetici">Yönetici</option><option value="ogrenci">Öğrenci</option></select></label></div>
        <label class="secim" id="pk-bildir-sat"><input type="checkbox" id="pk-bildir" checked> İlk giriş kodunu e-postayla gönder</label>`,
        dugmeler: [{ad: 'Vazgeç'}, {ad: 'Hesabı aç', tur: 'ana', fn: () => {
          const parolali = $('#pk-yontem').value === 'parola';
          v = {unvan: $('#pk-unvan').value, ad: $('#pk-ad').value, eposta: $('#pk-eposta').value.trim(), birim: $('#pk-birim').value, rol: $('#pk-rol').value, bildir: !parolali && $('#pk-bildir').checked};
          if (parolali) {
            Object.assign(v, {giris: 'parola', kullanici_adi: $('#pk-kadi').value.trim().toLowerCase(), parola: $('#pk-parola').value});
            if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(v.kullanici_adi)) { VS.tost(VS.t('Kullanıcı adı 3-32 karakter olmalı; küçük harf, rakam, nokta, tire ve alt çizgi içerebilir.')); return false; }
            if (v.parola.length < enAz) { VS.tost(VS.t('Parola en az {n} karakter olmalıdır.', {n: enAz})); return false; }
            if (v.eposta && !v.eposta.includes('@')) { VS.tost('Geçerli bir e-posta adresi yazınız ya da alanı boş bırakınız.'); return false; }
          } else if (!v.eposta.includes('@')) { VS.tost('Geçerli bir e-posta adresi yazınız.'); return false; }
        }}]});
      const yontem = $('#pk-yontem');
      yontem.onchange = () => {
        const parolali = yontem.value === 'parola';
        $('#pk-parolali').hidden = !parolali; $('#pk-bildir-sat').hidden = parolali;
        $('#pk-eposta-ad').textContent = VS.t(parolali ? 'E-posta adresi (isteğe bağlı)' : 'E-posta adresi');
        if (parolali && !$('#pk-parola').value) $('#pk-parola').value = VS.parolaUret();
      };
      $('#pk-uret').onclick = () => { $('#pk-parola').value = VS.parolaUret(); };
      const i = await p;
      if (i !== 1) return;
      await S.api('POST', 'api/yonetim/kullanicilar', v);
      if (v.giris === 'parola') await VS.modal({baslik: VS.t('Hesap açıldı'), govde: `<p>${esc(VS.t('Bu bilgileri kişiye güvenli bir yoldan iletiniz. Parola bir daha gösterilmez.'))}</p><dl class="pk-bilgi"><dt>${esc(VS.t('Kullanıcı adı'))}</dt><dd translate="no">${esc(v.kullanici_adi)}</dd><dt>${esc(VS.t('Parola'))}</dt><dd translate="no">${esc(v.parola)}</dd></dl>`});
      else VS.tost('Hesap açıldı.');
      bolumCiz();
    } else if (a === 'kul-parola') {
      const k = kullaniciOnbellek.find(x => String(x.id) === id);
      let yeni = VS.parolaUret();
      const p = VS.modal({baslik: 'Parolayı değiştir', govde: `<p>${esc(VS.t('{k} hesabı için yeni parola belirleyiniz. Hesabın açık oturumları kapatılır.', {k: k ? k.kullanici_adi : ''}))}</p>
        <label class="alan"><span>Yeni parola</span><span class="pk-parola"><input id="pk-parola" autocomplete="new-password" spellcheck="false" value="${esc(yeni)}"><button type="button" class="d kucuk" id="pk-uret">Parola üret</button></span></label>`,
        dugmeler: [{ad: 'Vazgeç'}, {ad: 'Parolayı kaydet', tur: 'ana', fn: () => { yeni = $('#pk-parola').value; if (yeni.length < 8) { VS.tost(VS.t('Parola en az {n} karakter olmalıdır.', {n: 8})); return false; } }}]});
      $('#pk-uret').onclick = () => { $('#pk-parola').value = VS.parolaUret(); };
      if (await p !== 1) return;
      await S.api('PATCH', 'api/yonetim/kullanicilar/' + id, {parola: yeni});
      await VS.modal({baslik: VS.t('Parola değiştirildi'), govde: `<p>${esc(VS.t('Bu bilgileri kişiye güvenli bir yoldan iletiniz. Parola bir daha gösterilmez.'))}</p><dl class="pk-bilgi"><dt>${esc(VS.t('Kullanıcı adı'))}</dt><dd translate="no">${esc(k ? k.kullanici_adi : '')}</dd><dt>${esc(VS.t('Parola'))}</dt><dd translate="no">${esc(yeni)}</dd></dl>`});
    } else if (a === 'eposta-dene') { const d = await S.api('POST', 'api/yonetim/eposta/dene', {}); VS.tost(d.durum === 'gonderildi' ? 'Deneme iletisi gönderildi.' : d.durum === 'hata' ? 'İleti gönderilemedi; ayrıntı listede görünür.' : 'E-posta sunucusu tanımlı olmadığından ileti listede bekletildi.', 5200); bolumCiz(); }
    else if (a === 'den-sayfa') { P.den.sayfa = Math.max(0, P.den.sayfa + Number(b.dataset.y)); bolumCiz(); }
    else if (a === 'kay-sekme') { P.kay = b.dataset.k; bolumCiz(); }
    else if (a === 'gk-sayfa') { P.gk.sayfa = Math.max(0, P.gk.sayfa + Number(b.dataset.y)); bolumCiz(); }
    else if (a === 'zk-sayfa') { P.zk.sayfa = Math.max(0, P.zk.sayfa + Number(b.dataset.y)); bolumCiz(); }
    else if (a === 'ep-sekme') { if (P.ep === 'yaz') tpOku(); P.ep = b.dataset.k; bolumCiz(); }
    else if (a === 'tp-yeni') { P.tp = tpYeni(); tpSecenek = null; P.ep = 'yaz'; bolumCiz(); }
    else if (a === 'tp-iptal') {
      const t = tpOku();
      if (t && (t.konu.trim() || t.govde.trim()) && !await VS.onay('Taslak silinsin mi?', 'Yazdığınız ileti gönderilmeden silinecektir.', 'Taslağı sil', 'tehlike')) return;
      P.tp = null; P.ep = 'toplu'; bolumCiz();
    }
    else if (a === 'tp-ayrinti') await tpAyrinti(id);
    else if (a === 'tp-durdur') {
      if (!await VS.onay('Bekleyen iletiler durdurulsun mu?', 'Henüz gönderilmemiş iletiler gönderilmez. Gönderilmiş iletiler geri alınamaz.', 'Durdur', 'tehlike')) return;
      const d = await S.api('POST', 'api/yonetim/toplu-eposta/' + id + '/durdur', {});
      VS.tost(sayi(d.durduruldu) + ' ileti durduruldu.'); bolumCiz();
    }
    else if (a === 'tp-dene') await tpDene();
    else if (a === 'tp-gonder') await tpGonder();
    else if (a === 'tp-kisi-ara') await tpKisiAra();
    else if (a === 'tp-kisi-ekle') {
      if (!P.tp.kisiler.some(k => String(k.id) === id)) P.tp.kisiler.push({id: Number(id), ad: b.dataset.ad, eposta: b.dataset.eposta});
      b.disabled = true; $('#tp-kisiler').innerHTML = tpKisiCiz(); tpSayiGuncelle();
    }
    else if (a === 'tp-kisi-cikar') {
      P.tp.kisiler = P.tp.kisiler.filter(k => String(k.id) !== id); $('#tp-kisiler').innerHTML = tpKisiCiz();
      const ad = $('#tp-sonuc [data-pa="tp-kisi-ekle"][data-id="' + id + '"]'); if (ad) ad.disabled = false;
      tpSayiGuncelle();
    }
    else if (a === 'kul-yaz') {
      const k = kullaniciOnbellek.find(x => String(x.id) === id);
      if (!k) return;
      P.tp = tpYeni({tur: 'kisiler', kisiler: [{id: k.id, ad: [k.unvan, k.ad].filter(Boolean).join(' '), eposta: k.eposta}]}); tpSecenek = null;
      P.bolum = 'eposta'; P.ep = 'yaz'; ciz();
    }
    else if (a === 'kr-ekle') await kurumDuzenle(null);
    else if (a === 'kr-duzenle') await kurumDuzenle(id);
    else if (a === 'kr-sil') {
      const k = kurumOnbellek.find(x => String(x.id) === id);
      if (!await VS.onay('Kurum silinsin mi?', (k ? k.ad + ' ' : '') + 'listeden ve logosuyla birlikte kalıcı olarak silinecektir. Yalnızca gizlemek için Listede kutusunu kaldırabilirsiniz.', 'Sil', 'tehlike')) return;
      await S.api('DELETE', 'api/yonetim/kurumlar/' + id); await kurumlarYenile(); VS.tost('Kurum silindi.'); bolumCiz();
    }
    else if (a === 'kr-tasi') {
      const l = kurumOnbellek.map(k => k.id), i = l.indexOf(Number(id)), j = i + Number(b.dataset.y);
      if (i < 0 || j < 0 || j >= l.length) return;
      [l[i], l[j]] = [l[j], l[i]];
      await S.api('POST', 'api/yonetim/kurumlar/sira', {sira: l}); S.kurumlarSifirla(); await bolumCiz();
      const y = $('#pn-icerik [data-pa="kr-tasi"][data-id="' + id + '"][data-y="' + b.dataset.y + '"]'); if (y && !y.disabled) y.focus();
    }
    else if (a === 'tanitim-indir') VS.tost('Tanıtım kipinde dosya indirilmez. Sunucu kurulumunda bu düğme dosyayı indirir.');
  } catch (e) { VS.tost(e.message, 5200); }
}
kap.addEventListener('click', e => {
  const n = e.target.closest('[data-pb]');
  if (n && !n.disabled) { P.bolum = n.dataset.pb; P.ders = null; P.odev = null; ciz(); kap.scrollIntoView({block: 'start'}); return; }
  const b = e.target.closest('button[data-pa]');
  if (b && !b.disabled) eylem(b);
});
kap.addEventListener('change', async e => {
  const t = e.target;
  try {
    if (t.closest && t.closest('#tp-yaz')) { tpSayiGuncelle(); return; }
    if (t.dataset.pa === 'duyuru-tercih') { const d = await S.api('PUT', 'api/ben/tercihler', {duyuru_kapali: !t.checked}); VS.tost(d.duyuru_kapali ? 'Duyuru e-postaları kapatıldı.' : 'Duyuru e-postaları açıldı.'); }
    else if (t.dataset.pa === 'kr-gorunur') { await S.api('PATCH', 'api/yonetim/kurumlar/' + t.dataset.id, {gorunur: t.checked}); t.closest('.kr-satir').classList.toggle('soluk', !t.checked); await kurumlarYenile(); VS.tost(t.checked ? 'Kurum listede gösteriliyor.' : 'Kurum listeden gizlendi.'); }
    else if (t.dataset.pa === 'kul-rol') { await S.api('PATCH', 'api/yonetim/kullanicilar/' + t.dataset.id, {rol: t.value}); VS.tost('Rol değiştirildi.'); }
    else if (t.dataset.pa === 'kul-kota') { await S.api('PATCH', 'api/yonetim/kullanicilar/' + t.dataset.id, {kota: t.value === '' ? null : Number(t.value)}); VS.tost('Kota kaydedildi.'); }
  } catch (er) { VS.tost(er.message, 5200); bolumCiz(); }
});
kap.addEventListener('input', e => { if (e.target.closest && e.target.closest('#tp-yaz .tp-alt, #tp-yaz .tp-turler')) tpSayiGuncelle(); });
kap.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'tp-ara') { e.preventDefault(); tpKisiAra().catch(er => VS.tost(er.message, 5200)); } });
kap.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f).entries());
  try {
    if (f.dataset.pf === 'ders-ekle') { const d = await S.api('POST', 'api/dersler', v); VS.tost('Ders oluşturuldu. Katılım kodu: ' + d.kod, 5200); P.ders = d.id; bolumCiz(); }
    else if (f.dataset.pf === 'odev-ekle') {
      await S.api('POST', 'api/dersler/' + P.ders + '/odevler', {olay: Number(v.olay), hak: Number(v.hak) || 1, bitis: v.bitis ? Math.round(new Date(v.bitis).getTime() / 1000) : null});
      VS.tost('Ödev verildi. Derse katılan öğrenciler ödevi Ödevlerim bölümünde görür.', 5200); bolumCiz();
    } else if (f.dataset.pf === 'kul-ara') { P.kul = {ara: v.ara || '', rol: v.rol || ''}; bolumCiz(); }
    else if (f.dataset.pf === 'den-ara') { P.den = {sayfa: 0, ara: v.ara || '', eylem: v.eylem || ''}; bolumCiz(); }
    else if (f.dataset.pf === 'gk-ara') { P.gk = {sayfa: 0, ara: v.ara || '', sonuc: v.sonuc || ''}; bolumCiz(); }
    else if (f.dataset.pf === 'kr-ayar') {
      await S.api('PUT', 'api/yonetim/ayarlar', {ayarlar: {kurumlar_gorunurluk: v.kurumlar_gorunurluk, kurumlar_baslik: v.kurumlar_baslik || '', kurumlar_aciklama: v.kurumlar_aciklama || ''}});
      await kurumlarYenile(); S.guncelle();
      VS.tost({kapali: 'Kurumlar bölümü kullanıcılara kapalı.', uyeler: 'Kurumlar bölümü oturum açmış kullanıcılara gösteriliyor.', herkes: 'Kurumlar bölümü herkese gösteriliyor.'}[v.kurumlar_gorunurluk] || 'Kaydedildi.', 5200);
    }
    else if (f.dataset.pf === 'ayarlar') {
      const ay = {};
      for (const [, l] of AYAR_ALAN) for (const [k, , tur] of l) ay[k] = tur === 'bool' ? !!f.elements[k].checked : tur === 'sayi' ? Number(f.elements[k].value || 0) : f.elements[k].value;
      await S.api('PUT', 'api/yonetim/ayarlar', {ayarlar: ay});
      try { S.durum = await S.api('GET', 'api/durum'); S.guncelle(); } catch (er) { /* durum yenilenemedi */ }
      VS.tost('Ayarlar kaydedildi.');
    }
  } catch (er) { VS.tost(er.message, 5200); }
});
}
