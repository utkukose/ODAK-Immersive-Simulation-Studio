/* ODAK: etkileşim akışı. Her etkileşim bir tetik, isteğe bağlı koşullar ve sırayla uygulanan etkilerden oluşur.
   Tetikler: öğrencinin nesne ve karakterlerle yaptıkları, zaman, yakınlık, açılan bilgiler ve güven eşikleri.
   Etkiler: karakter sözleri ve duyguları, nesne durumları, karakterlerin giriş, çıkış ve yürüyüşleri, ses, bildirim, puan. */
{
const VS = globalThis.VS;
const A = VS.akis = {};

/* ---------- Katalog ---------- */
A.TETIK = {
  baslangic: {ad: 'Olay başladığında', grup: 'Zaman', alan: []},
  sure: {ad: 'Belirli bir anda', grup: 'Zaman', alan: [{a: 'sn', tur: 'sayi', ad: 'Saniye', vars: 120, en: 0, ust: 7200}]},
  incele: {ad: 'Bir nesne incelendiğinde', grup: 'Nesne', alan: [{a: 'nesne', tur: 'nesne', ad: 'Nesne'}]},
  al: {ad: 'Bir nesne alındığında', grup: 'Nesne', alan: [{a: 'nesne', tur: 'nesne', ad: 'Nesne'}]},
  goster: {ad: 'Bir nesne karaktere gösterildiğinde', grup: 'Nesne', alan: [{a: 'nesne', tur: 'nesne', ad: 'Gösterilen nesne'}, {a: 'karakter', tur: 'karakter', ad: 'Karakter'}]},
  kullan: {ad: 'Bir nesne başka bir nesnede kullanıldığında', grup: 'Nesne', alan: [{a: 'nesne', tur: 'nesne', ad: 'Eldeki nesne'}, {a: 'hedef', tur: 'nesne', ad: 'Hedef nesne'}]},
  yaklas: {ad: 'Öğrenci yaklaştığında', grup: 'Konum', alan: [{a: 'hedef', tur: 'varlik', ad: 'Yaklaşılan'}, {a: 'mesafe', tur: 'sayi', ad: 'Mesafe (m)', vars: 1.4, en: 0.5, ust: 6, adim: 0.1}]},
  konus: {ad: 'Bir karakterle görüşme başladığında', grup: 'Konuşma', alan: [{a: 'karakter', tur: 'karakter', ad: 'Karakter'}]},
  soz: {ad: 'Öğrenci belirli sözcükleri kullandığında', grup: 'Konuşma', alan: [{a: 'karakter', tur: 'karakter', ad: 'Konuşulan karakter', bos: 'Herhangi biri'}, {a: 'anahtar', tur: 'metin', ad: 'Sözcükler (virgülle)'}]},
  davranis: {ad: 'Öğrenci bir iletişim davranışı gösterdiğinde', grup: 'Konuşma', alan: [{a: 'karakter', tur: 'karakter', ad: 'Konuşulan karakter', bos: 'Herhangi biri'}, {a: 'kod', tur: 'kod', ad: 'İletişim davranışı'}]},
  bilgi: {ad: 'Bir gizli bilgi açıldığında', grup: 'Konuşma', alan: [{a: 'bilgi', tur: 'bilgi', ad: 'Gizli bilgi', bos: 'Herhangi biri'}]},
  guven: {ad: 'Güven bir düzeyi geçtiğinde', grup: 'Duygu', alan: [{a: 'karakter', tur: 'karakter', ad: 'Karakter'}, {a: 'yon', tur: 'yon', ad: 'Yön'}, {a: 'esik', tur: 'sayi', ad: 'Düzey', vars: 60, en: 0, ust: 100}]},
  gerginlik: {ad: 'Gerginlik bir düzeyi geçtiğinde', grup: 'Duygu', alan: [{a: 'karakter', tur: 'karakter', ad: 'Karakter'}, {a: 'yon', tur: 'yon', ad: 'Yön'}, {a: 'esik', tur: 'sayi', ad: 'Düzey', vars: 70, en: 0, ust: 100}]},
  kural: {ad: 'Başka bir etkileşimden sonra', grup: 'Akış', alan: [{a: 'kural', tur: 'kural', ad: 'Etkileşim'}]},
  eylem: {ad: 'Edilgen etmene eylem uygulandığında', grup: 'Etmen', alan: [{a: 'eylem', tur: 'eylem', ad: 'Eylem', bos: 'Herhangi bir eylem'}]},
  nesne_eylem: {ad: 'Nesneye eylem uygulandığında', grup: 'Nesne', alan: [{a: 'nesneEylem', tur: 'nesneEylem', ad: 'Nesne eylemi', bos: 'Herhangi bir nesne eylemi'}]},
  yardim: {ad: 'Rehberden ipucu istendiğinde', grup: 'Etmen', alan: [{a: 'karakter', tur: 'karakter', ad: 'Rehber', bos: 'Herhangi bir rehber'}]}
};
A.KOSUL = {
  ipucu: {ad: 'Nesne incelenmişse', alan: [{a: 'nesne', tur: 'nesne', ad: 'Nesne'}, {a: 'degil', tur: 'degil'}]},
  bilgi: {ad: 'Gizli bilgi açılmışsa', alan: [{a: 'bilgi', tur: 'bilgi', ad: 'Gizli bilgi'}, {a: 'degil', tur: 'degil'}]},
  elde: {ad: 'Nesne öğrencinin elindeyse', alan: [{a: 'nesne', tur: 'nesne', ad: 'Nesne'}, {a: 'degil', tur: 'degil'}]},
  guven: {ad: 'Güven düzeyi', alan: [{a: 'karakter', tur: 'karakter', ad: 'Karakter'}, {a: 'op', tur: 'op', ad: 'Karşılaştırma'}, {a: 'deger', tur: 'sayi', ad: 'Düzey', vars: 50, en: 0, ust: 100}]},
  gerginlik: {ad: 'Gerginlik düzeyi', alan: [{a: 'karakter', tur: 'karakter', ad: 'Karakter'}, {a: 'op', tur: 'op', ad: 'Karşılaştırma'}, {a: 'deger', tur: 'sayi', ad: 'Düzey', vars: 50, en: 0, ust: 100}]},
  sure: {ad: 'Geçen süre', alan: [{a: 'op', tur: 'op', ad: 'Karşılaştırma'}, {a: 'sn', tur: 'sayi', ad: 'Saniye', vars: 300, en: 0, ust: 7200}]},
  degisken: {ad: 'Değişken', alan: [{a: 'degisken', tur: 'degisken', ad: 'Değişken'}, {a: 'op', tur: 'op', ad: 'Karşılaştırma'}, {a: 'deger', tur: 'sayi', ad: 'Değer', vars: 1, en: -999, ust: 999}]},
  kural: {ad: 'Başka bir etkileşim gerçekleşmişse', alan: [{a: 'kural', tur: 'kural', ad: 'Etkileşim'}, {a: 'degil', tur: 'degil'}]},
  ortamda: {ad: 'Karakter ortamdaysa', alan: [{a: 'karakter', tur: 'karakter', ad: 'Karakter'}, {a: 'degil', tur: 'degil'}]},
  eylem: {ad: 'Eylem uygulanmışsa', alan: [{a: 'eylem', tur: 'eylem', ad: 'Eylem'}, {a: 'degil', tur: 'degil'}]},
  nesne_eylem: {ad: 'Nesne eylemi uygulanmışsa', alan: [{a: 'nesneEylem', tur: 'nesneEylem', ad: 'Nesne eylemi'}, {a: 'degil', tur: 'degil'}]}
};
A.ETKI = {
  soyle: {ad: 'Karakter konuşur', grup: 'Karakter', alan: [{a: 'karakter', tur: 'karakter', ad: 'Karakter'}, {a: 'metin', tur: 'uzun', ad: 'Söz (her satır bir söyleyiş)'}]},
  duygu: {ad: 'Güven ve gerginlik değişir', grup: 'Karakter', alan: [{a: 'karakter', tur: 'karakter', ad: 'Karakter'}, {a: 'guven', tur: 'sayi', ad: 'Güven', vars: 0, en: -50, ust: 50}, {a: 'gerginlik', tur: 'sayi', ad: 'Gerginlik', vars: 0, en: -50, ust: 50}]},
  esik: {ad: 'Bilginin açılma eşiği değişir', grup: 'Karakter', alan: [{a: 'bilgi', tur: 'bilgi', ad: 'Gizli bilgi'}, {a: 'fark', tur: 'sayi', ad: 'Fark (eksi kolaylaştırır)', vars: -15, en: -80, ust: 80}]},
  bilgi_ac: {ad: 'Gizli bilgi açılır', grup: 'Karakter', alan: [{a: 'bilgi', tur: 'bilgi', ad: 'Gizli bilgi'}]},
  ver: {ad: 'Karakter öğrenciye nesne verir', grup: 'Karakter', alan: [{a: 'karakter', tur: 'karakter', ad: 'Veren'}, {a: 'nesne', tur: 'nesne', ad: 'Nesne'}]},
  karakter_gir: {ad: 'Karakter ortama girer', grup: 'Karakter', alan: [{a: 'karakter', tur: 'karakter', ad: 'Karakter'}]},
  karakter_cik: {ad: 'Karakter ortamdan çıkar', grup: 'Karakter', alan: [{a: 'karakter', tur: 'karakter', ad: 'Karakter'}]},
  karakter_yuru: {ad: 'Karakter bir yere yürür', grup: 'Karakter', alan: [{a: 'karakter', tur: 'karakter', ad: 'Karakter'}, {a: 'hedef', tur: 'varlik', ad: 'Hedef', oyuncu: true}]},
  nesne_goster: {ad: 'Nesne görünür olur', grup: 'Ortam', alan: [{a: 'nesne', tur: 'nesne', ad: 'Nesne'}]},
  nesne_gizle: {ad: 'Nesne gizlenir', grup: 'Ortam', alan: [{a: 'nesne', tur: 'nesne', ad: 'Nesne'}]},
  nesne_durum: {ad: 'Nesnenin durumu değişir', grup: 'Ortam', alan: [{a: 'nesne', tur: 'nesne', ad: 'Nesne'}, {a: 'durum', tur: 'durum', ad: 'Durum'}]},
  ipucu: {ad: 'Nesneye yeni ipucu eklenir', grup: 'Ortam', alan: [{a: 'nesne', tur: 'nesne', ad: 'Nesne'}, {a: 'baslik', tur: 'metin', ad: 'İpucu başlığı'}, {a: 'metin', tur: 'uzun', ad: 'İncelenince görülen'}]},
  ses: {ad: 'Ses duyulur', grup: 'Ortam', alan: [{a: 'ses', tur: 'ses', ad: 'Ses türü'}]},
  bildirim: {ad: 'Öğrenciye bildirim gelir', grup: 'Ortam', alan: [{a: 'metin', tur: 'uzun', ad: 'Bildirim metni'}]},
  degisken: {ad: 'Değişken güncellenir', grup: 'Akış', alan: [{a: 'degisken', tur: 'degisken', ad: 'Değişken'}, {a: 'islem', tur: 'islem', ad: 'İşlem'}, {a: 'deger', tur: 'sayi', ad: 'Değer', vars: 1, en: -999, ust: 999}]},
  puan: {ad: 'Kritik adım kaydedilir', grup: 'Akış', alan: [{a: 'ad', tur: 'metin', ad: 'Adımın adı'}, {a: 'puan', tur: 'sayi', ad: 'Puan', vars: 10, en: -100, ust: 100}]},
  bekle: {ad: 'Bekleme', grup: 'Akış', alan: [{a: 'sn', tur: 'sayi', ad: 'Saniye', vars: 3, en: 0.5, ust: 120, adim: 0.5}]},
  bitir: {ad: 'Olay sona erer', grup: 'Akış', alan: [{a: 'sonuc', tur: 'uzun', ad: 'Sonuç metni'}]}
};
A.DURUM = {normal: 'Olağan', vurgulu: 'Vurgulu', uyari: 'Yanıp sönen uyarı ışığı', titresir: 'Titreşir', devrik: 'Devrik', kapali: 'Karartılmış'};
A.SES = {telefon: 'Telefon çalar', alarm: 'Alarm', kapi: 'Kapı çalınır', bip: 'Uyarı sinyali', adim: 'Ayak sesleri', kirilma: 'Kırılma sesi'};
A.OP = {en_az: 'en az', en_cok: 'en çok', esit: 'eşit'};
A.ISLEM = {artir: 'artır', azalt: 'azalt', ata: 'ata'};
A.YON = {ustu: 'üstüne çıktığında', alti: 'altına indiğinde'};

/* ---------- Türkçe ekler (özel adlar kesme işaretiyle) ---------- */
const UNLU = 'aıoueiöüâîû', KALIN = 'aıouâû', DUZ = 'aeıi', SERT = 'fstkçşhp';
function sonUnlu(s) { for (let i = s.length - 1; i >= 0; i--) if (UNLU.includes(s[i])) return s[i]; return 'e'; }
A.ek = (ad, ek) => {
  const s = String(ad || '').trim();
  if (!s) return '';
  const k = s.toLocaleLowerCase('tr-TR'), u = sonUnlu(k), son = k[k.length - 1];
  const unluyle = UNLU.includes(son), kalin = KALIN.includes(u), duz = DUZ.includes(u) || 'âî'.includes(u);
  const i4 = kalin ? (duz ? 'ı' : 'u') : (duz ? 'i' : 'ü');
  const a2 = kalin ? 'a' : 'e';
  let e = '';
  if (ek === 'e') e = (unluyle ? 'y' : '') + a2;
  else if (ek === 'in') e = (unluyle ? 'n' : '') + i4 + 'n';
  else if (ek === 'i') e = (unluyle ? 'y' : '') + i4;
  else if (ek === 'de') e = (SERT.includes(son) ? 't' : 'd') + a2;
  else if (ek === 'den') e = (SERT.includes(son) ? 't' : 'd') + a2 + 'n';
  else if (ek === 'le') e = (unluyle ? 'y' : '') + 'l' + a2;
  return s + "'" + e;
};

/* ---------- Adlar ---------- */
const nesneAd = n => n ? ((n.ipucu && n.ipucu.acik && n.ipucu.baslik) || n.ad || VS.t((VS.tur(n.tip) || {}).ad || 'Nesne')) : VS.t('Nesne');
A.nesneAd = nesneAd;
A.bilgiler = v => (v.karakterler || []).filter(c => VS.etmenTuru(c) === 'muhatap').flatMap(c => (c.bilgiler || []).map(b => ({ref: c.id + ':' + b.id, kid: c.id, bid: b.id, b, c})));
A.nesneEylemleri = v => (v.nesneler || []).flatMap(n => { const t = (v.ozelNesneler || []).find(o => o.id === n.tip); return (((t || {}).etkilesim || {}).eylemler || []).map(e => ({ref: n.id + ':' + e.id, nid: n.id, eid: e.id, e, n, ad: (n.ad || t.ad) + ': ' + e.ad})); });
A.eylemler = v => (v.karakterler || []).filter(c => VS.etmenTuru(c) === 'edilgen').flatMap(c => (c.eylemler || []).map(e => ({ref: c.id + ':' + e.id, kid: c.id, eid: e.id, e, c})));
A.ad = (v, tur, ref) => {
  if (!ref) return '';
  if (tur === 'nesne') return nesneAd((v.nesneler || []).find(n => n.id === ref)) ;
  if (tur === 'karakter') return ((v.karakterler || []).find(k => k.id === ref) || {}).ad || 'Karakter';
  if (tur === 'bilgi') { const x = A.bilgiler(v).find(x => x.ref === ref); return x ? x.b.baslik : 'Gizli bilgi'; }
  if (tur === 'eylem') { const x = A.eylemler(v).find(x => x.ref === ref); return x ? x.e.ad : 'Eylem'; }
  if (tur === 'nesneEylem') { const x = A.nesneEylemleri(v).find(x => x.ref === ref); return x ? x.ad : 'Nesne eylemi'; }
  if (tur === 'kural') { const k = (v.etkilesimler || []).find(x => x.id === ref); return k ? (k.ad || 'Etkileşim') : 'Etkileşim'; }
  if (tur === 'degisken') { const d = (v.degiskenler || []).find(x => x.id === ref); return d ? d.ad : 'Değişken'; }
  if (tur === 'varlik') {
    if (ref === 'oyuncu') return 'öğrenci';
    const [t, id] = String(ref).split(':');
    return t === 'k' ? A.ad(v, 'karakter', id) : A.ad(v, 'nesne', id);
  }
  return String(ref);
};
const tirnak = s => '“' + s + '”';
const isaretli = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
const satir1 = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean)[0] || '';

/* ---------- Okunabilir cümleler ----------
   Türkçede ekler adlara göre çekilir; diğer arayüz dillerinde cümleler çeviri sözlüğündeki kalıplardan kurulur. */
const TIRNAK = {fr: ['« ', ' »'], de: ['„', '“'], it: ['«', '»'], ru: ['«', '»'], es: ['«', '»'], zh: ['“', '”'], ja: ['「', '」'], hi: ['“', '”'], en: ['“', '”']};
const tir = s => { const q = TIRNAK[VS.dilEtkin] || TIRNAK.en; return q[0] + s + q[1]; };
const T = (m, p) => VS.t(m, p);
const sayiYaz = x => (VS.ondalikVirgul && VS.ondalikVirgul() ? String(x).replace('.', ',') : String(x));
const adT = (v, tur, ref, yedek) => (ref ? A.ad(v, tur, ref) : '') || T(yedek);
function tetikDil(t, v) {
  const n = () => tir(adT(v, 'nesne', t.nesne, 'Herhangi bir nesne')), k = () => adT(v, 'karakter', t.karakter, 'Karakter');
  switch (t && t.tur) {
    case 'baslangic': return T('Olay başladığında');
    case 'sure': return T('Olayın {n}. saniyesinde', {n: Math.round(t.sn || 0)});
    case 'incele': return T('{n} incelendiğinde', {n: n()});
    case 'al': return T('{n} alındığında', {n: n()});
    case 'goster': return t.karakter ? T('{n}, {k} karakterine gösterildiğinde', {n: n(), k: k()}) : T('{n} bir karaktere gösterildiğinde', {n: n()});
    case 'kullan': return T('{n}, {h} üzerinde kullanıldığında', {n: n(), h: tir(adT(v, 'nesne', t.hedef, 'bir nesne'))});
    case 'yaklas': return T('Öğrenci {h} yakınına geldiğinde ({m} m)', {h: String(t.hedef || '').startsWith('k:') ? A.ad(v, 'varlik', t.hedef) : tir(A.ad(v, 'varlik', t.hedef)), m: sayiYaz(t.mesafe ?? 1.4)});
    case 'konus': return t.karakter ? T('{k} ile görüşme başladığında', {k: k()}) : T('Bir karakterle görüşme başladığında');
    case 'soz': return t.karakter ? T('Öğrenci {k} karakterine {a} sözcüklerinden birini söylediğinde', {k: k(), a: tir(t.anahtar || '')}) : T('Öğrenci {a} sözcüklerinden birini söylediğinde', {a: tir(t.anahtar || '')});
    case 'davranis': { const d = tir(T(((VS.ETKI || {})[t.kod] || {}).ad || 'bir iletişim davranışı'));
      return t.karakter ? T('Öğrenci {k} ile konuşurken {d} davranışını gösterdiğinde', {k: k(), d}) : T('Öğrenci {d} davranışını gösterdiğinde', {d}); }
    case 'bilgi': return t.bilgi ? T('{b} bilgisi açığa çıktığında', {b: tir(A.ad(v, 'bilgi', t.bilgi))}) : T('Herhangi bir gizli bilgi açığa çıktığında');
    case 'guven': return T(t.yon === 'alti' ? '{k} karakterinin güveni {e} düzeyinin altına indiğinde' : '{k} karakterinin güveni {e} düzeyinin üstüne çıktığında', {k: k(), e: t.esik ?? 60});
    case 'gerginlik': return T(t.yon === 'alti' ? '{k} karakterinin gerginliği {e} düzeyinin altına indiğinde' : '{k} karakterinin gerginliği {e} düzeyinin üstüne çıktığında', {k: k(), e: t.esik ?? 70});
    case 'kural': return T('{r} etkileşiminden sonra', {r: tir(A.ad(v, 'kural', t.kural))});
    case 'eylem': { const x = A.eylemler(v).find(y => y.ref === t.eylem); return x ? T('{k} karakterine {e} uygulandığında', {k: x.c.ad, e: tir(x.e.ad)}) : T('Edilgen etmene herhangi bir eylem uygulandığında'); }
    case 'yardim': return t.karakter ? T('{k} karakterinden ipucu istendiğinde', {k: k()}) : T('Rehberden ipucu istendiğinde');
    case 'nesne_eylem': return t.nesneEylem ? T('{e} uygulandığında', {e: tir(A.ad(v, 'nesneEylem', t.nesneEylem))}) : T('Herhangi bir nesne eylemi uygulandığında');
    default: return T('Tetik seçilmedi');
  }
}
function kosulDil(c, v) {
  const d = !!c.degil, op = c.op || 'en_az';
  const k = () => adT(v, 'karakter', c.karakter, 'Karakter');
  switch (c.tur) {
    case 'ipucu': return T(d ? '{n} incelenmemişse' : '{n} incelenmişse', {n: tir(A.ad(v, 'nesne', c.nesne))});
    case 'bilgi': return T(d ? '{b} bilgisi açılmamışsa' : '{b} bilgisi açılmışsa', {b: tir(A.ad(v, 'bilgi', c.bilgi))});
    case 'elde': return T(d ? '{n} öğrencinin elinde değilse' : '{n} öğrencinin elindeyse', {n: tir(A.ad(v, 'nesne', c.nesne))});
    case 'guven': return T(op === 'en_cok' ? '{k} karakterinin güveni en çok {d} ise' : op === 'esit' ? '{k} karakterinin güveni tam {d} ise' : '{k} karakterinin güveni en az {d} ise', {k: k(), d: c.deger ?? 50});
    case 'gerginlik': return T(op === 'en_cok' ? '{k} karakterinin gerginliği en çok {d} ise' : op === 'esit' ? '{k} karakterinin gerginliği tam {d} ise' : '{k} karakterinin gerginliği en az {d} ise', {k: k(), d: c.deger ?? 50});
    case 'sure': return T(op === 'en_cok' ? 'Geçen süre en çok {s} saniye ise' : op === 'esit' ? 'Geçen süre tam {s} saniye ise' : 'Geçen süre en az {s} saniye ise', {s: c.sn ?? 300});
    case 'degisken': return T(op === 'en_cok' ? '{v} en çok {d} ise' : op === 'esit' ? '{v} tam {d} ise' : '{v} en az {d} ise', {v: tir(A.ad(v, 'degisken', c.degisken)), d: c.deger ?? 1});
    case 'kural': return T(d ? '{r} gerçekleşmemişse' : '{r} gerçekleşmişse', {r: tir(A.ad(v, 'kural', c.kural))});
    case 'eylem': return T(d ? '{e} uygulanmamışsa' : '{e} uygulanmışsa', {e: tir(A.ad(v, 'eylem', c.eylem))});
    case 'nesne_eylem': return T(d ? '{e} uygulanmamışsa' : '{e} uygulanmışsa', {e: tir(A.ad(v, 'nesneEylem', c.nesneEylem))});
    case 'ortamda': return T(d ? '{k} ortamda değilse' : '{k} ortamdaysa', {k: k()});
    default: return T('Koşul');
  }
}
function etkiDil(e, v) {
  const k = () => adT(v, 'karakter', e.karakter, 'Karakter'), n = () => tir(adT(v, 'nesne', e.nesne, 'Nesne'));
  switch (e.tur) {
    case 'soyle': return k() + ': ' + tir(satir1(e.metin) || '…');
    case 'duygu': { const p = []; if (Number(e.guven)) p.push(T('güven {x}', {x: isaretli(Number(e.guven))})); if (Number(e.gerginlik)) p.push(T('gerginlik {x}', {x: isaretli(Number(e.gerginlik))})); return k() + ': ' + (p.join(', ') || T('duygu durumu değişmez')); }
    case 'esik': return T(Number(e.fark) < 0 ? '{b} bilgisinin açılma eşiği {n} puan düşer' : '{b} bilgisinin açılma eşiği {n} puan yükselir', {b: tir(A.ad(v, 'bilgi', e.bilgi)), n: Math.abs(Number(e.fark) || 0)});
    case 'bilgi_ac': return T('{b} bilgisi açılır', {b: tir(A.ad(v, 'bilgi', e.bilgi))});
    case 'ver': return T('{k} öğrenciye {n} verir', {k: k(), n: n()});
    case 'karakter_gir': return T('{k} ortama girer', {k: k()});
    case 'karakter_cik': return T('{k} ortamdan çıkar', {k: k()});
    case 'karakter_yuru': return e.hedef === 'oyuncu' ? T('{k} öğrencinin yanına yürür', {k: k()}) : T('{k}, {h} yanına yürür', {k: k(), h: String(e.hedef || '').startsWith('k:') ? A.ad(v, 'varlik', e.hedef) : tir(A.ad(v, 'varlik', e.hedef))});
    case 'nesne_goster': return T('{n} görünür olur', {n: n()});
    case 'nesne_gizle': return T('{n} gizlenir', {n: n()});
    case 'nesne_durum': return n() + ': ' + VS.kucukHarf(T(A.DURUM[e.durum] || 'Olağan'));
    case 'ipucu': return T('{n} için yeni ipucu: {b}', {n: n(), b: tir(e.baslik || satir1(e.metin) || '…')});
    case 'ses': return T('Ses: {s}', {s: VS.kucukHarf(T(A.SES[e.ses] || 'Uyarı sinyali'))});
    case 'bildirim': return T('Bildirim: {m}', {m: tir(satir1(e.metin) || '…')});
    case 'degisken': return e.islem === 'ata' ? T('{v} değeri {d} olur', {v: tir(A.ad(v, 'degisken', e.degisken)), d: e.deger ?? 0})
      : T(e.islem === 'azalt' ? '{v} {d} azalır' : '{v} {d} artar', {v: tir(A.ad(v, 'degisken', e.degisken)), d: Math.abs(Number(e.deger ?? 1))});
    case 'puan': return T('Kritik adım: {a} ({p} puan)', {a: tir(e.ad || T('Adım')), p: isaretli(Number(e.puan) || 0)});
    case 'bekle': return T('{s} saniye beklenir', {s: sayiYaz(e.sn ?? 3)});
    case 'bitir': return e.sonuc ? T('Olay sona erer: {m}', {m: tir(satir1(e.sonuc))}) : T('Olay sona erer');
    default: return T('Etki');
  }
}
A.tetikCumle = (t, v) => {
  if (VS.dilEtkin && VS.dilEtkin !== 'tr') return tetikDil(t, v);
  const n = () => tirnak(A.ad(v, 'nesne', t.nesne) || 'Herhangi bir nesne'), k = () => A.ad(v, 'karakter', t.karakter);
  switch (t && t.tur) {
    case 'baslangic': return 'Olay başladığında';
    case 'sure': return 'Olayın ' + Math.round(t.sn || 0) + '. saniyesinde';
    case 'incele': return n() + ' incelendiğinde';
    case 'al': return n() + ' alındığında';
    case 'goster': return n() + ' ' + (t.karakter ? A.ek(k(), 'e') : 'bir karaktere') + ' gösterildiğinde';
    case 'kullan': return n() + ', ' + tirnak(A.ad(v, 'nesne', t.hedef) || 'bir nesne') + ' üzerinde kullanıldığında';
    case 'yaklas': {
      const h = t.hedef || '';
      const ad = h.startsWith('k:') ? A.ek(A.ad(v, 'varlik', h), 'in') + ' yakınına' : tirnak(A.ad(v, 'varlik', h)) + ' yakınına';
      return 'Öğrenci ' + ad + ' geldiğinde (' + String(t.mesafe ?? 1.4).replace('.', ',') + ' m)';
    }
    case 'konus': return (t.karakter ? A.ek(k(), 'le') : 'Bir karakterle') + ' görüşme başladığında';
    case 'soz': return 'Öğrenci ' + (t.karakter ? A.ek(k(), 'e') + ' ' : '') + tirnak(t.anahtar || '') + ' sözcüklerinden birini söylediğinde';
    case 'davranis': return 'Öğrenci ' + (t.karakter ? A.ek(k(), 'le') + ' konuşurken ' : '') + tirnak(((VS.ETKI || {})[t.kod] || {}).ad || 'bir iletişim davranışı') + ' davranışını gösterdiğinde';
    case 'bilgi': return t.bilgi ? tirnak(A.ad(v, 'bilgi', t.bilgi)) + ' bilgisi açığa çıktığında' : 'Herhangi bir gizli bilgi açığa çıktığında';
    case 'guven': return A.ek(k(), 'in') + ' güveni ' + (t.esik ?? 60) + ' düzeyinin ' + (t.yon === 'alti' ? 'altına indiğinde' : 'üstüne çıktığında');
    case 'gerginlik': return A.ek(k(), 'in') + ' gerginliği ' + (t.esik ?? 70) + ' düzeyinin ' + (t.yon === 'alti' ? 'altına indiğinde' : 'üstüne çıktığında');
    case 'kural': return tirnak(A.ad(v, 'kural', t.kural)) + ' etkileşiminden sonra';
    case 'eylem': { const x = A.eylemler(v).find(y => y.ref === t.eylem); return x ? A.ek(x.c.ad, 'e') + ' ' + tirnak(x.e.ad) + ' uygulandığında' : 'Edilgen etmene herhangi bir eylem uygulandığında'; }
    case 'yardim': return (t.karakter ? A.ek(k(), 'den') : 'Rehberden') + ' ipucu istendiğinde';
    case 'nesne_eylem': return t.nesneEylem ? tirnak(A.ad(v, 'nesneEylem', t.nesneEylem)) + ' uygulandığında' : 'Herhangi bir nesne eylemi uygulandığında';
    default: return 'Tetik seçilmedi';
  }
};
A.kosulCumle = (c, v) => {
  if (VS.dilEtkin && VS.dilEtkin !== 'tr') return kosulDil(c, v);
  const d = !!c.degil;
  const op = {en_az: ' en az ', en_cok: ' en çok ', esit: ' tam '}[c.op || 'en_az'];
  switch (c.tur) {
    case 'ipucu': return tirnak(A.ad(v, 'nesne', c.nesne)) + (d ? ' incelenmemişse' : ' incelenmişse');
    case 'bilgi': return tirnak(A.ad(v, 'bilgi', c.bilgi)) + ' bilgisi' + (d ? ' açılmamışsa' : ' açılmışsa');
    case 'elde': return tirnak(A.ad(v, 'nesne', c.nesne)) + (d ? ' öğrencinin elinde değilse' : ' öğrencinin elindeyse');
    case 'guven': return A.ek(A.ad(v, 'karakter', c.karakter), 'in') + ' güveni' + op + (c.deger ?? 50) + ' ise';
    case 'gerginlik': return A.ek(A.ad(v, 'karakter', c.karakter), 'in') + ' gerginliği' + op + (c.deger ?? 50) + ' ise';
    case 'sure': return 'Geçen süre' + op + (c.sn ?? 300) + ' saniye ise';
    case 'degisken': return tirnak(A.ad(v, 'degisken', c.degisken)) + op + (c.deger ?? 1) + ' ise';
    case 'kural': return tirnak(A.ad(v, 'kural', c.kural)) + (d ? ' gerçekleşmemişse' : ' gerçekleşmişse');
    case 'eylem': return tirnak(A.ad(v, 'eylem', c.eylem)) + (d ? ' uygulanmamışsa' : ' uygulanmışsa');
    case 'nesne_eylem': return tirnak(A.ad(v, 'nesneEylem', c.nesneEylem)) + (d ? ' uygulanmamışsa' : ' uygulanmışsa');
    case 'ortamda': return A.ad(v, 'karakter', c.karakter) + (d ? ' ortamda değilse' : ' ortamdaysa');
    default: return 'Koşul';
  }
};
A.etkiCumle = (e, v) => {
  if (VS.dilEtkin && VS.dilEtkin !== 'tr') return etkiDil(e, v);
  const k = () => A.ad(v, 'karakter', e.karakter), n = () => tirnak(A.ad(v, 'nesne', e.nesne));
  switch (e.tur) {
    case 'soyle': return k() + ': ' + tirnak(satir1(e.metin) || '…');
    case 'duygu': { const p = []; if (Number(e.guven)) p.push('güven ' + isaretli(Number(e.guven))); if (Number(e.gerginlik)) p.push('gerginlik ' + isaretli(Number(e.gerginlik))); return k() + ': ' + (p.join(', ') || 'duygu durumu değişmez'); }
    case 'esik': return tirnak(A.ad(v, 'bilgi', e.bilgi)) + ' bilgisinin açılma eşiği ' + Math.abs(Number(e.fark) || 0) + (Number(e.fark) < 0 ? ' puan düşer' : ' puan yükselir');
    case 'bilgi_ac': return tirnak(A.ad(v, 'bilgi', e.bilgi)) + ' bilgisi açılır';
    case 'ver': return k() + ' öğrenciye ' + n() + ' verir';
    case 'karakter_gir': return k() + ' ortama girer';
    case 'karakter_cik': return k() + ' ortamdan çıkar';
    case 'karakter_yuru': return k() + ' ' + (e.hedef === 'oyuncu' ? 'öğrencinin' : String(e.hedef || '').startsWith('k:') ? A.ek(A.ad(v, 'varlik', e.hedef), 'in') : tirnak(A.ad(v, 'varlik', e.hedef))) + ' yanına yürür';
    case 'nesne_goster': return n() + ' görünür olur';
    case 'nesne_gizle': return n() + ' gizlenir';
    case 'nesne_durum': return n() + ': ' + (A.DURUM[e.durum] || 'Olağan').toLocaleLowerCase('tr-TR');
    case 'ipucu': return n() + ' için yeni ipucu: ' + tirnak(e.baslik || satir1(e.metin) || '…');
    case 'ses': return 'Ses: ' + (A.SES[e.ses] || 'Uyarı sinyali').toLocaleLowerCase('tr-TR');
    case 'bildirim': return 'Bildirim: ' + tirnak(satir1(e.metin) || '…');
    case 'degisken': return tirnak(A.ad(v, 'degisken', e.degisken)) + (e.islem === 'ata' ? ' değeri ' + (e.deger ?? 0) + ' olur' : ' ' + Math.abs(Number(e.deger ?? 1)) + (e.islem === 'azalt' ? ' azalır' : ' artar'));
    case 'puan': return 'Kritik adım: ' + tirnak(e.ad || 'Adım') + ' (' + isaretli(Number(e.puan) || 0) + ' puan)';
    case 'bekle': return String(e.sn ?? 3).replace('.', ',') + ' saniye beklenir';
    case 'bitir': return 'Olay sona erer' + (e.sonuc ? ': ' + tirnak(satir1(e.sonuc)) : '');
    default: return 'Etki';
  }
};
A.ozet = (k, v) => A.tetikCumle(k.tetik || {}, v) + ' → ' + (k.etkiler || []).map(e => A.etkiCumle(e, v)).join('; ');

/* ---------- Yardımcılar ---------- */
/* Karakterin sözündeki {soz}, öğrencinin tetiği doğuran cümlesiyle değiştirilir (ör. talimatın geri okunması) */
A.sozYerlestir = (m, x) => {
  const s = String((x && x.metin) || '').replace(/\s+/g, ' ').trim();
  const kisa = s.length > 160 ? s.slice(0, 157).replace(/\s+\S*$/, '') + '…' : s;
  return String(m || '').replace(/\{soz\}/g, kisa || '…');
};
A.yeniId = v => { let i = 1; const var_ = new Set((v.etkilesimler || []).map(k => k.id)); while (var_.has('e' + i)) i++; return 'e' + i; };
A.yeniDegiskenId = v => { let i = 1; const var_ = new Set((v.degiskenler || []).map(k => k.id)); while (var_.has('d' + i)) i++; return 'd' + i; };
A.bos = (v, tetikTur = 'incele') => ({id: A.yeniId(v), ad: '', acik: true, tekrar: 'bir', sans: 100, tetik: {tur: tetikTur}, kosullar: [], etkiler: [], kaynak: 'elle'});
/* Etkileşimlerin birbirine bağlanması: bir etkileşimin etkisi başka bir etkileşimin tetiğini ya da koşulunu doğurursa bağlantı vardır */
A.baglantilar = v => {
  const l = (v.etkilesimler || []).filter(k => k.durum !== 'red');
  const out = [];
  for (const a of l) for (const b of l) {
    if (a === b) continue;
    const t = b.tetik || {};
    let neden = '';
    for (const e of a.etkiler || []) {
      if (t.tur === 'kural' && t.kural === a.id) neden = 'sonra';
      else if (t.tur === 'bilgi' && e.tur === 'bilgi_ac' && (!t.bilgi || t.bilgi === e.bilgi)) neden = 'bilgi';
      else if (t.tur === 'al' && e.tur === 'ver' && (!t.nesne || t.nesne === e.nesne)) neden = 'nesne';
      else if ((t.tur === 'incele' || t.tur === 'al') && e.tur === 'nesne_goster' && t.nesne === e.nesne) neden = 'görünür';
      else if ((t.tur === 'guven' || t.tur === 'gerginlik') && e.tur === 'duygu' && e.karakter === t.karakter) neden = 'duygu';
      else if (t.tur === 'konus' && e.tur === 'karakter_gir' && e.karakter === t.karakter) neden = 'giriş';
      if (neden) break;
    }
    if (!neden) for (const c of b.kosullar || []) {
      if (c.tur === 'kural' && c.kural === a.id) { neden = 'koşul'; break; }
      if (c.tur === 'degisken' && (a.etkiler || []).some(e => e.tur === 'degisken' && e.degisken === c.degisken)) { neden = 'değişken'; break; }
      if (c.tur === 'elde' && (a.etkiler || []).some(e => e.tur === 'ver' && e.nesne === c.nesne)) { neden = 'nesne'; break; }
      if (c.tur === 'bilgi' && (a.etkiler || []).some(e => e.tur === 'bilgi_ac' && e.bilgi === c.bilgi)) { neden = 'bilgi'; break; }
    }
    if (neden) out.push({a: a.id, b: b.id, neden});
  }
  return out;
};
/* Etkileşimlerin başvurduğu öğeler (karakter, nesne, bilgi) */
A.varliklar = k => {
  const s = new Set();
  const ek = o => {
    if (!o) return;
    if (o.karakter) s.add('k:' + o.karakter);
    if (o.eylem) s.add('k:' + String(o.eylem).split(':')[0]);
    if (o.nesneEylem) s.add('n:' + String(o.nesneEylem).split(':')[0]);
    if (o.nesne) s.add('n:' + o.nesne);
    if (o.hedef && o.hedef !== 'oyuncu') s.add(String(o.hedef).includes(':') ? o.hedef : 'n:' + o.hedef);
    if (o.bilgi) s.add('k:' + String(o.bilgi).split(':')[0]);
  };
  ek(k.tetik); (k.kosullar || []).forEach(ek); (k.etkiler || []).forEach(ek);
  return [...s];
};
/* Eksik başvuruları bulur */
A.denetle = v => {
  const sorun = [];
  const nes = new Set((v.nesneler || []).map(n => n.id)), kar = new Set((v.karakterler || []).map(k => k.id)), bil = new Set(A.bilgiler(v).map(x => x.ref));
  const kur = new Set((v.etkilesimler || []).map(k => k.id)), deg = new Set((v.degiskenler || []).map(d => d.id)), ey = new Set(A.eylemler(v).map(x => x.ref)), ne = new Set(A.nesneEylemleri(v).map(x => x.ref));
  const bak = (k, o, yer) => {
    if (!o) return;
    if (o.nesne && !nes.has(o.nesne)) sorun.push({k: k.id, metin: yer + ': nesne silinmiş'});
    if (o.hedef && o.hedef !== 'oyuncu') { const [t, id] = String(o.hedef).includes(':') ? String(o.hedef).split(':') : ['n', o.hedef]; if ((t === 'k' && !kar.has(id)) || (t === 'n' && !nes.has(id))) sorun.push({k: k.id, metin: yer + ': hedef silinmiş'}); }
    if (o.karakter && !kar.has(o.karakter)) sorun.push({k: k.id, metin: yer + ': karakter silinmiş'});
    if (o.bilgi && !bil.has(o.bilgi)) sorun.push({k: k.id, metin: yer + ': gizli bilgi silinmiş'});
    if (o.kural && !kur.has(o.kural)) sorun.push({k: k.id, metin: yer + ': bağlı etkileşim silinmiş'});
    if (o.degisken && !deg.has(o.degisken)) sorun.push({k: k.id, metin: yer + ': değişken silinmiş'});
    if (o.eylem && !ey.has(o.eylem)) sorun.push({k: k.id, metin: yer + ': eylem silinmiş'});
    if (o.nesneEylem && !ne.has(o.nesneEylem)) sorun.push({k: k.id, metin: yer + ': nesne eylemi silinmiş'});
  };
  for (const k of v.etkilesimler || []) {
    if (!k.tetik || !A.TETIK[k.tetik.tur]) sorun.push({k: k.id, metin: 'Tetik seçilmemiş'});
    if (!(k.etkiler || []).length) sorun.push({k: k.id, metin: 'Etki eklenmemiş'});
    bak(k, k.tetik, 'Tetik');
    (k.kosullar || []).forEach(c => bak(k, c, 'Koşul'));
    (k.etkiler || []).forEach(e => bak(k, e, 'Etki'));
  }
  return sorun;
};

/* ---------- Çalıştırıcı ---------- */
/* u: oynatma katmanının sağladığı uygulayıcılar (soyle, duygu, esik, bilgiAc, ver, nesneGorunur, nesneDurum, ipucu,
   karakterGir, karakterCik, karakterYuru, ses, bildirim, bitir, uzaklik) */
A.Calistirici = class {
  constructor(v, motor, u) {
    this.v = v; this.m = motor; this.u = u || {};
    this.dil = VS.olayDili ? VS.olayDili(v) : 'tr';
    this.kurallar = (v.etkilesimler || []).filter(k => k && k.acik !== false && k.durum !== 'oneri' && k.durum !== 'red' && k.tetik && A.TETIK[k.tetik.tur]);
    this.sayi = {}; this.kayit = []; this.adimlar = [];
    this.deg = Object.fromEntries((v.degiskenler || []).map(d => [d.id, Number(d.deger) || 0]));
    this.elde = new Set();
    this.ortamda = new Set((v.karakterler || []).filter(k => !k.disarida).map(k => k.id));
    this.yakin = new Set(); this.t0 = null; this.bitti = false; this.derinlik = 0; this.zincir = 0;
    this.onceki = {};
    for (const k of v.karakterler || []) { const D = motor && motor.d[k.id]; if (D) this.onceki[k.id] = {guven: D.guven, gerginlik: D.gerginlik}; }
  }
  sn() { return this.t0 ? (Date.now() - this.t0) / 1000 : 0; }
  basla() { this.t0 = Date.now(); this.olay('baslangic', {}); }
  durdur() { this.bitti = true; }
  bilgiAcik(ref) { const [kid, bid] = String(ref || '').split(':'); const D = this.m && this.m.d[kid]; return !!(D && D.acilan[bid]); }
  kosulTut(c) {
    const op = (a, b) => c.op === 'en_cok' ? a <= b : c.op === 'esit' ? a === b : a >= b;
    let s;
    switch (c.tur) {
      case 'ipucu': s = !!(this.m && this.m.ipucu[c.nesne]); break;
      case 'bilgi': s = this.bilgiAcik(c.bilgi); break;
      case 'elde': s = this.elde.has(c.nesne); break;
      case 'guven': { const D = this.m && this.m.d[c.karakter]; return !!D && op(D.guven, Number(c.deger ?? 50)); }
      case 'gerginlik': { const D = this.m && this.m.d[c.karakter]; return !!D && op(D.gerginlik, Number(c.deger ?? 50)); }
      case 'sure': return op(Math.floor(this.sn()), Number(c.sn ?? 300));
      case 'degisken': return op(Number(this.deg[c.degisken] || 0), Number(c.deger ?? 1));
      case 'kural': s = !!this.sayi[c.kural]; break;
      case 'ortamda': s = this.ortamda.has(c.karakter); break;
      case 'eylem': s = !!(this.m && this.m.eylemKaydi.some(r => r.kim + ':' + r.eylem === c.eylem)); break;
      case 'nesne_eylem': s = !!(this.m && this.m.nesneKaydi.some(r => r.nesne + ':' + r.eylem === c.nesneEylem)); break;
      default: return true;
    }
    return c.degil ? !s : s;
  }
  eslesir(t, tur, x) {
    if (t.tur !== tur) return false;
    switch (tur) {
      case 'incele': case 'al': return !t.nesne || t.nesne === x.nesne;
      case 'goster': return (!t.nesne || t.nesne === x.nesne) && (!t.karakter || t.karakter === x.karakter);
      case 'kullan': return (!t.nesne || t.nesne === x.nesne) && (!t.hedef || t.hedef === x.hedef);
      case 'konus': return !t.karakter || t.karakter === x.karakter;
      case 'soz': return (!t.karakter || t.karakter === x.karakter) && !!t.anahtar && VS.eslestir(VS.kelimeler(x.metin, this.dil), VS.anahtarlar(t.anahtar, this.dil)).n > 0;
      case 'davranis': return (!t.karakter || t.karakter === x.karakter) && !!t.kod && (x.kod || []).includes(t.kod);
      case 'bilgi': return !t.bilgi || t.bilgi === x.bilgi;
      case 'kural': return t.kural === x.kural;
      case 'yaklas': return t.hedef === x.hedef;
      case 'guven': case 'gerginlik': return (!t.karakter || t.karakter === x.karakter) && (t.yon || 'ustu') === x.yon && Number(t.esik ?? 60) === x.esik;
      case 'baslangic': return true;
      case 'sure': return true;
      case 'eylem': return !t.eylem || t.eylem === x.eylem;
      case 'nesne_eylem': return !t.nesneEylem || t.nesneEylem === x.ref;
      case 'yardim': return !t.karakter || t.karakter === x.karakter;
      default: return false;
    }
  }
  /* Bir olay bildirilir; eşleşen etkileşimler sırayla çalışır. Dönüş: en az bir etkileşim çalıştıysa true */
  olay(tur, x = {}) {
    if (this.bitti) return false;
    let oldu = false;
    for (const k of this.kurallar) {
      if (!this.eslesir(k.tetik, tur, x)) continue;
      if (this.calistir(k, x)) oldu = true;
    }
    return oldu;
  }
  calistir(k, x) {
    if (this.bitti) return false;
    if ((this.sayi[k.id] || 0) > 0 && k.tekrar !== 'her') return false;
    if (!(k.kosullar || []).every(c => this.kosulTut(c))) return false;
    if (Number(k.sans ?? 100) < 100 && Math.random() * 100 >= Number(k.sans)) return false;
    if (this.derinlik > 8) return false;
    this.sayi[k.id] = (this.sayi[k.id] || 0) + 1;
    this.kayit.push({sn: Math.round(this.sn()), id: k.id, ad: k.ad || A.tetikCumle(k.tetik, this.v), ozet: A.ozet(k, this.v)});
    this.derinlik++;
    this.uygula(k, x).finally(() => { this.derinlik = Math.max(0, this.derinlik - 1); });
    return true;
  }
  async uygula(k, x = {}) {
    for (const e of k.etkiler || []) {
      if (this.bitti) return;
      try {
        if (e.tur === 'bekle') { await new Promise(r => setTimeout(r, Math.min(120, Math.max(0.2, Number(e.sn) || 1)) * 1000)); continue; }
        await this.etki(e, x);
      } catch (err) { console.warn('Etkileşim etkisi uygulanamadı', e, err); }
    }
    this.olay('kural', {kural: k.id});
  }
  async etki(e, x = {}) {
    const u = this.u;
    switch (e.tur) {
      case 'soyle': if (u.soyle) await u.soyle(e.karakter, A.sozYerlestir(e.metin, x)); break;
      case 'duygu': if (u.duygu) u.duygu(e.karakter, Number(e.guven) || 0, Number(e.gerginlik) || 0); this.esikKontrol(); break;
      case 'esik': { const [kid, bid] = String(e.bilgi || '').split(':'); if (u.esik) u.esik(kid, bid, Number(e.fark) || 0); break; }
      case 'bilgi_ac': { const [kid, bid] = String(e.bilgi || '').split(':'); if (!this.bilgiAcik(e.bilgi) && u.bilgiAc) { await u.bilgiAc(kid, bid); this.olay('bilgi', {bilgi: e.bilgi}); } break; }
      case 'ver': if (u.ver) { await u.ver(e.karakter, e.nesne); this.elde.add(e.nesne); this.olay('al', {nesne: e.nesne}); } break;
      case 'karakter_gir': if (!this.ortamda.has(e.karakter) && u.karakterGir) { this.ortamda.add(e.karakter); await u.karakterGir(e.karakter); } break;
      case 'karakter_cik': if (this.ortamda.has(e.karakter) && u.karakterCik) { this.ortamda.delete(e.karakter); await u.karakterCik(e.karakter); } break;
      case 'karakter_yuru': if (u.karakterYuru) await u.karakterYuru(e.karakter, e.hedef); break;
      case 'nesne_goster': if (u.nesneGorunur) u.nesneGorunur(e.nesne, true); break;
      case 'nesne_gizle': if (u.nesneGorunur) u.nesneGorunur(e.nesne, false); break;
      case 'nesne_durum': if (u.nesneDurum) u.nesneDurum(e.nesne, e.durum || 'normal'); break;
      case 'ipucu': if (u.ipucu) u.ipucu(e.nesne, e.baslik, e.metin); break;
      case 'ses': if (u.ses) u.ses(e.ses || 'bip'); break;
      case 'bildirim': if (u.bildirim) u.bildirim(this.m ? this.m.sec(e.metin, 'b:' + e.metin) : satir1(e.metin)); break;
      case 'degisken': {
        const d = Number(e.deger ?? 1), s = Number(this.deg[e.degisken] || 0);
        this.deg[e.degisken] = e.islem === 'ata' ? d : e.islem === 'azalt' ? s - d : s + d;
        break;
      }
      case 'puan': this.adimlar.push({sn: Math.round(this.sn()), ad: e.ad || 'Adım', puan: Number(e.puan) || 0}); if (u.adim) u.adim(e.ad, Number(e.puan) || 0); break;
      case 'bitir': this.bitti = true; if (u.bitir) u.bitir(e.sonuc || ''); break;
    }
  }
  /* Güven ve gerginlik eşik geçişleri */
  esikKontrol() {
    if (!this.m) return;
    for (const [kid, o] of Object.entries(this.onceki)) {
      const D = this.m.d[kid];
      if (!D) continue;
      for (const k of this.kurallar) {
        const t = k.tetik;
        if ((t.tur !== 'guven' && t.tur !== 'gerginlik') || (t.karakter && t.karakter !== kid)) continue;
        const e = Number(t.esik ?? 60), a = o[t.tur], b = D[t.tur];
        const yon = a < e && b >= e ? 'ustu' : a > e && b <= e ? 'alti' : '';
        if (yon && yon === (t.yon || 'ustu')) this.calistir(k, {karakter: kid});
      }
      this.onceki[kid] = {guven: D.guven, gerginlik: D.gerginlik};
    }
  }
  /* Her saniye: zamanlı tetikler ve yakınlık */
  tik() {
    if (this.bitti || !this.t0) return;
    const s = this.sn();
    for (const k of this.kurallar) {
      const t = k.tetik;
      if (t.tur === 'sure' && s >= Number(t.sn || 0) && !this.sayi[k.id]) this.calistir(k, {});
      else if (t.tur === 'yaklas' && this.u.uzaklik) {
        const m = this.u.uzaklik(t.hedef);
        const yakin = m != null && m <= Number(t.mesafe ?? 1.4);
        const anahtar = k.id;
        if (yakin && !this.yakin.has(anahtar)) { this.yakin.add(anahtar); this.calistir(k, {hedef: t.hedef}); }
        else if (!yakin && m != null && m > Number(t.mesafe ?? 1.4) + 0.6) this.yakin.delete(anahtar);
      }
    }
  }
  ozet() { return {kayit: this.kayit.slice(), adimlar: this.adimlar.slice(), degiskenler: Object.assign({}, this.deg), elde: [...this.elde]}; }
};

/* Kural tabanlı önerilerde ve hazır kalıplarda öneri adları ile gerekçeler arayüz dilinde,
   karakter sözleri, bildirimler ve puan kalemleri olayın dilinde yazılır */
let ICD = 'tr';
const olayDil = v => (VS.olayDili ? VS.olayDili(v) : 'tr');
const IC = s => s;
const C = (s, p) => VS.icerikMetni(ICD, s, p);
const ekli = (ad, e) => (ICD === 'tr' ? A.ek(ad, e) : ad);
const uiEkli = (ad, e) => (!VS.dilEtkin || VS.dilEtkin === 'tr' ? A.ek(ad, e) : ad);
/* ---------- Hazır kalıplar ---------- */
A.KALIPLAR = [
  {ad: 'Kanıt gösterme', aciklama: 'Öğrenci bir ipucu nesnesini ilgili karaktere gösterince karakter tepki verir ve bilgi kolaylaşır.', yap: v => {
    const b = A.bilgiler(v).find(x => (x.b.ipucu || []).length) || A.bilgiler(v)[0];
    const nid = b && (b.b.ipucu || [])[0];
    const n = (v.nesneler || []).find(x => x.id === nid) || (v.nesneler || []).find(x => x.ipucu && x.ipucu.acik);
    const kid = b ? b.kid : (v.karakterler[0] || {}).id;
    return {ad: 'Kanıt gösterme', tetik: {tur: 'goster', nesne: n && n.id, karakter: kid}, etkiler: [{tur: 'soyle', karakter: kid, metin: C('Bunu nereden buldunuz?\nBunu size kim verdi?')}, {tur: 'duygu', karakter: kid, guven: -2, gerginlik: 6}].concat(b ? [{tur: 'esik', bilgi: b.ref, fark: -15}] : []), ayar: n ? {nesne: {[n.id]: {tasinir: true}}} : null};
  }},
  {ad: 'Telefon çalar', aciklama: 'Belirli bir anda telefon çalar ve öğrenciye bir bildirim gelir.', yap: v => ({ad: 'Telefon çalar', tetik: {tur: 'sure', sn: Math.round((v.meta.sureDk || 15) * 60 * 0.4)}, etkiler: [{tur: 'ses', ses: 'telefon'}, {tur: 'bekle', sn: 2}, {tur: 'bildirim', metin: C('Bölüm başkanlığından mesaj: Konuyla ilgili kısa bir bilgi notu bekleniyor.')}]})},
  {ad: 'Uyarı alarmı', aciklama: 'Bir cihaz alarm verir; nesne yanıp söner, karakter tepki verir.', yap: v => {
    const n = (v.nesneler || []).find(x => /buzdolab|konsol|makine|pres|cihaz|monit/i.test(x.tip + ' ' + (x.ad || ''))) || (v.nesneler || [])[0];
    const k = (v.karakterler || [])[0];
    return {ad: 'Uyarı alarmı', tetik: {tur: 'sure', sn: Math.round((v.meta.sureDk || 15) * 60 * 0.5)}, etkiler: [{tur: 'ses', ses: 'alarm'}, {tur: 'nesne_durum', nesne: n && n.id, durum: 'uyari'}].concat(k ? [{tur: 'bekle', sn: 1.5}, {tur: 'soyle', karakter: k.id, metin: C('Bu alarm sık çalar, önemli bir şey değildir.\nŞu cihaz yine uyarı veriyor.')}] : [])};
  }},
  {ad: 'Karakter içeri girer', aciklama: 'Başlangıçta ortamda olmayan bir karakter belirli bir anda içeri girip öğrenciye yaklaşır.', yap: v => {
    const k = (v.karakterler || []).find(x => x.disarida) || (v.karakterler || [])[1] || (v.karakterler || [])[0];
    return {ad: 'Karakter içeri girer', tetik: {tur: 'sure', sn: Math.round((v.meta.sureDk || 15) * 60 * 0.3)}, etkiler: [{tur: 'ses', ses: 'kapi'}, {tur: 'karakter_gir', karakter: k && k.id}, {tur: 'karakter_yuru', karakter: k && k.id, hedef: 'oyuncu'}, {tur: 'soyle', karakter: k && k.id, metin: C('Merhaba, beni çağırmışsınız.')}], ayar: k ? {karakter: {[k.id]: {disarida: true}}} : null};
  }},
  {ad: 'Tehlikeye yaklaşma', aciklama: 'Öğrenci tehlikeli bir nesneye yaklaşınca karakter uyarır.', yap: v => {
    const n = (v.nesneler || []).find(x => /pres|makine|torna|konsol|ocak|buzdolab/i.test(x.tip + ' ' + (x.ad || ''))) || (v.nesneler || [])[0];
    const k = (v.karakterler || [])[0];
    return {ad: 'Tehlikeye yaklaşma', tekrar: 'her', tetik: {tur: 'yaklas', hedef: n ? 'n:' + n.id : '', mesafe: 1.2}, etkiler: [{tur: 'soyle', karakter: k && k.id, metin: C('Dikkat edin, oraya yaklaşmayın lütfen.\nOrası güvenli değil, biraz geri durun.')}]};
  }},
  {ad: 'Kritik adım puanı', aciklama: 'Bir gizli bilgi açığa çıkınca rapora kritik adım olarak puan yazılır.', yap: v => {
    const b = A.bilgiler(v)[0];
    return {ad: 'Kritik adım puanı', tetik: {tur: 'bilgi', bilgi: b && b.ref}, etkiler: [{tur: 'puan', ad: C('Açığa çıkarılan bilgi: {b}', {b: b ? b.b.baslik : C('gizli bilgi')}), puan: 10}]};
  }},
  {ad: 'Karakter belge verir', aciklama: 'Güven yükselince karakter öğrenciye bir belge verir.', yap: v => {
    const k = (v.karakterler || [])[0];
    const n = (v.nesneler || []).find(x => VS.tur(x.tip) && VS.tur(x.tip).kucuk);
    return {ad: 'Karakter belge verir', tetik: {tur: 'guven', karakter: k && k.id, yon: 'ustu', esik: 65}, etkiler: [{tur: 'soyle', karakter: k && k.id, metin: C('Size bir şey göstermek istiyorum. Şuna bakınız.')}, {tur: 'ver', karakter: k && k.id, nesne: n && n.id}], ayar: n ? {nesne: {[n.id]: {tasinir: true}}} : null};
  }},
  {ad: 'Olayın sonu', aciklama: 'Bütün gizli bilgiler açılınca öğrenciye bildirim gelir ve olay sona erer.', yap: v => {
    const l = A.bilgiler(v);
    return {ad: 'Olayın sonu', tetik: {tur: 'bilgi'}, kosullar: l.map(x => ({tur: 'bilgi', bilgi: x.ref})), etkiler: [{tur: 'bildirim', metin: C('Olayın kritik bilgilerini açığa çıkardınız. Görüşmeyi uygun biçimde kapatabilirsiniz.')}]};
  }}
];
A.kaliptan = (v, i) => {
  const s = A.KALIPLAR[i];
  if (!s) return null;
  ICD = olayDil(v);
  const k = Object.assign(A.bos(v), s.yap(v));
  k.kaynak = 'kalip';
  return k;
};

/* ---------- Kural tabanlı öneriler ---------- */
const ORTAM_OLAY = {
  laboratuvar: {ses: 'alarm', nesne: /buzdolab|konsol/, bildirim: IC('Numune dolabının sıcaklık uyarısı çaldı.'), soz: IC('Bu alarm son zamanlarda sık çalıyor.\nŞu dolap yine uyarı veriyor.')},
  atolye: {ses: 'alarm', nesne: /pres|makine|konsol/, bildirim: IC('Üretim hattından haber geldi: Pres makinesinin yeniden çalıştırılması isteniyor.'), soz: IC('Sipariş yetişmezse başımız yanar.\nHat bekliyor, makineyi bir an önce çalıştırmamız lazım.')},
  poliklinik: {ses: 'kapi', bildirim: IC('Hemşire kapıyı çaldı: Sırada bekleyen hastalar var.'), soz: IC('Sizi çok tutmak istemem, sırada bekleyenler var.')},
  gorusme: {ses: 'telefon', bildirim: IC('Telefonunuz titredi: Bir sonraki görüşmeniz on dakika sonra.'), soz: IC('Sanırım süremiz azalıyor.')},
  ev: {ses: 'kapi', bildirim: IC('Kapı çalındı: Komşu kısa bir süreliğine uğradı.'), soz: IC('Komşumuz olmalı, sonra uğrar.')},
  ofis: {ses: 'telefon', bildirim: IC('Telefon çaldı: Yöneticiniz toplantının öne alındığını bildirdi.'), soz: IC('Toplantı öne alındıysa acele etmemiz gerekir.')},
  ameliyathane: {ses: 'bip', nesne: /anestezi|monitor/, bildirim: IC('Anestezi ekibi hazır olduğunu bildirdi: Ameliyata birkaç dakika içinde başlanacak.'), soz: IC('Başlamak üzere miyiz?\nBiraz korkuyorum açıkçası.')},
  hastaodasi: {ses: 'bip', nesne: /monitor|serum/, bildirim: IC('Serum pompası uyarı verdi: Serum bitmek üzere.'), soz: IC('Bu alet gece de birkaç kez öttü.\nYine mi bir sorun var?')},
  acil: {ses: 'alarm', nesne: /monitor/, bildirim: IC('Monitör alarm veriyor: Oksijen satürasyonu düşüyor.'), soz: IC('Ne oluyor? Neden ötüyor bu?\nBir sorun mu var?')},
  koridor: {ses: 'adim', bildirim: IC('Koridordan hızla bir sedye geçti; görevliler yolun açılmasını istedi.'), soz: IC('Burada bir an bile sakin kalmıyor.\nHerkes bir yere koşuyor.')},
  bekleme: {ses: 'bip', bildirim: IC('Sıra ekranında yeni bir numara çağrıldı.'), soz: IC('Bizden sonra gelenler önce mi giriyor?\nSıra bize ne zaman gelecek?')},
  eczane: {ses: 'kapi', bildirim: IC('Eczaneye yeni bir müşteri girdi ve sıraya geçti.'), soz: IC('Sizi fazla tutmayayım, arkada bekleyenler var.')},
  amfi: {ses: 'adim', bildirim: IC('Bir sonraki dersin öğrencileri amfiye girmeye başladı.'), soz: IC('Sanırım salonu boşaltmamız gerekiyor.')},
  kutuphane: {ses: 'bip', bildirim: IC('Duyuru yapıldı: Kütüphane on beş dakika içinde kapanacak.'), soz: IC('Kapanmadan önce bitirmem gereken bir iş var.')},
  yurt: {ses: 'kapi', bildirim: IC('Kapı çalındı: Oda arkadaşı odaya dönmek istiyor.'), soz: IC('O gelmeden konuşmayı bitirsek iyi olur.')},
  toplanti: {ses: 'telefon', bildirim: IC('Telefon çaldı: Toplantı salonunun bir sonraki rezervasyonu yarım saat sonra başlıyor.'), soz: IC('Zamanımız daralıyor, kararı bugün vermemiz gerekiyor.')},
  durusma: {ses: 'kapi', bildirim: IC('Mübaşir bir sonraki dosyanın taraflarının kapıda beklediğini bildirdi.'), soz: IC('Daha ne kadar sürecek? Söyleyeceklerimi söyledim.')}
};
A.oner = v => {
  ICD = olayDil(v);
  const l = [], ek = k => { const x = Object.assign(A.bos(v), k, {durum: 'oneri', kaynak: 'kural'}); x.id = 'o' + (l.length + 1) + '_' + Date.now().toString(36); l.push(x); };
  const bilgiler = A.bilgiler(v), sure = (v.meta.sureDk || 15) * 60;
  const tur = c => VS.etmenTuru(c), kar = v.karakterler || [];
  const muhatap = kar.filter(c => tur(c) === 'muhatap'), rehber = kar.find(c => tur(c) === 'rehber'), konusan = rehber || muhatap[0];
  /* 1. Kanıt gösterme: ipucu nesnesi bilgiyi saklayan karaktere gösterilir */
  for (const x of bilgiler) {
    for (const nid of x.b.ipucu || []) {
      const n = (v.nesneler || []).find(o => o.id === nid);
      if (!n) continue;
      const kucuk = VS.tur(n.tip) && VS.tur(n.tip).kucuk;
      const ima = satir1(x.b.ima);
      ek({ad: T('{n} gösterilir: {k}', {n: nesneAd(n), k: x.c.ad}), gerekce: T('Bu nesne {kin} sakladığı bilgiyle ilgilidir. Kanıtı göstermek karakteri savunmaya iter ama bilginin açılmasını kolaylaştırır.', {kin: uiEkli(x.c.ad, 'in')}),
        tetik: {tur: kucuk ? 'goster' : 'soz', nesne: kucuk ? nid : undefined, karakter: x.kid, anahtar: kucuk ? undefined : String((n.ipucu && n.ipucu.anahtar) || '').split(',').slice(0, 3).join(',')},
        etkiler: [{tur: 'soyle', karakter: x.kid, metin: (ima ? ima + '\n' : '') + C('Bunu nereden buldunuz?')}, {tur: 'duygu', karakter: x.kid, guven: -2, gerginlik: 6}, {tur: 'esik', bilgi: x.ref, fark: -15}],
        ayar: kucuk ? {nesne: {[nid]: {tasinir: true}}} : null});
      /* Aynı kanıt başka bir karaktere gösterilince yönlendirme */
      const diger = muhatap.find(c => c.id !== x.kid);
      if (kucuk && diger) ek({ad: T('{n} gösterilir: {k}', {n: nesneAd(n), k: diger.ad}), gerekce: T('Kanıtın yanlış kişiye gösterilmesi durumunda karakter öğrenciyi doğru kişiye yönlendirir.'),
        tetik: {tur: 'goster', nesne: nid, karakter: diger.id}, etkiler: [{tur: 'soyle', karakter: diger.id, metin: C('Bunu en iyi {k} bilir, ona sormanız gerekir.\nBu konuda size {k} yardımcı olabilir.', {k: x.c.ad})}], ayar: {nesne: {[nid]: {tasinir: true}}}});
      break;
    }
  }
  /* 2. Zaman baskısı: ortama uygun bir olay */
  const o = ORTAM_OLAY[v.meta.ortam] || ORTAM_OLAY.ofis;
  const nesne = o.nesne ? (v.nesneler || []).find(n => o.nesne.test(n.tip + ' ' + (n.ad || ''))) : null;
  const gergin = kar.filter(c => tur(c) === 'muhatap' || tur(c) === 'tanik').sort((a, b) => ((b.kisilik || {}).gerginlik || 0) - ((a.kisilik || {}).gerginlik || 0))[0];
  ek({ad: T('Zaman baskısı'), gerekce: T('Olayın ortasında beklenmedik bir gelişme öğrencinin önceliklendirme becerisini sınar.'), tetik: {tur: 'sure', sn: Math.round(sure * 0.45)},
    etkiler: [{tur: 'ses', ses: o.ses}].concat(nesne ? [{tur: 'nesne_durum', nesne: nesne.id, durum: 'uyari'}] : []).concat([{tur: 'bekle', sn: 1.5}, {tur: 'bildirim', metin: C(o.bildirim)}])
      .concat(gergin ? [{tur: 'soyle', karakter: gergin.id, metin: C(o.soz)}, {tur: 'duygu', karakter: gergin.id, guven: 0, gerginlik: 5}] : [])});
  if (nesne) ek({ad: T('Uyarı sonlanır'), gerekce: T('Uyarı ışığı bir süre sonra söner; ortam olağan durumuna döner.'), tetik: {tur: 'kural', kural: l[l.length - 1].id},
    etkiler: [{tur: 'bekle', sn: 20}, {tur: 'nesne_durum', nesne: nesne.id, durum: 'normal'}]});
  /* 3. Tehlikeli nesneye yaklaşma */
  const tehlike = (v.nesneler || []).find(n => /pres|makine|torna|ocak/i.test(n.tip + ' ' + (n.ad || '')));
  if (tehlike && konusan) ek({ad: T('Tehlikeye yaklaşma uyarısı'), gerekce: rehber ? T('Öğrencinin iş güvenliği farkındalığı ölçülür; rehber yaklaşan öğrenciyi uyarır.') : T('Öğrencinin iş güvenliği farkındalığı ölçülür; karakter yaklaşan öğrenciyi uyarır.'), tekrar: 'her',
    tetik: {tur: 'yaklas', hedef: 'n:' + tehlike.id, mesafe: 1.2}, etkiler: [{tur: 'soyle', karakter: konusan.id, metin: C('Dikkat edin, makinenin yanına fazla yaklaşmayın.\nOrası tehlikeli, lütfen biraz geri durun.')}, {tur: 'puan', ad: C('Tehlikeli bölgeye yaklaşıldı'), puan: -5}]});
  /* 4. Kritik adımlar: her gizli bilgi için rapora puan */
  for (const x of bilgiler) ek({ad: T('Kritik adım: {b}', {b: x.b.baslik}), gerekce: T('Bilginin açığa çıkması raporda kritik adım olarak görünür.'), tetik: {tur: 'bilgi', bilgi: x.ref}, etkiler: [{tur: 'puan', ad: C('Açığa çıkarılan bilgi: {b}', {b: x.b.baslik}), puan: 10}]});
  /* 5. Güven yükselince karakterin kendiliğinden paylaşımı */
  for (const c of muhatap.slice(0, 2)) {
    const b = (c.bilgiler || [])[0];
    if (!b) continue;
    ek({ad: T('{k} rahatlar', {k: c.ad}), gerekce: T('Güven belirgin biçimde arttığında karakter bilgiye yaklaşan bir ipucu verir.'), tetik: {tur: 'guven', karakter: c.id, yon: 'ustu', esik: 70},
      etkiler: [{tur: 'soyle', karakter: c.id, metin: satir1(b.ima) || 'Aslında söylemem gereken bir şey var.'}, {tur: 'esik', bilgi: c.id + ':' + b.id, fark: -10}]});
  }
  /* 6. Tanıkların tepkileri: bağlı olduğu etmen gerginleştikçe tanık da tepki verir */
  for (const c of kar.filter(x => tur(x) === 'tanik' && (x.etkilenme || []).length)) {
    ek({ad: T('{k} kaygılanır', {k: c.ad}), gerekce: T('{k} görüşmeye katılmaz; bağlı olduğu etmenin gerginliği ona da yansır. Gerginliği yükselince ortama tepki verir ve görüşmenin havası değişir.', {k: c.ad}), tetik: {tur: 'gerginlik', karakter: c.id, yon: 'ustu', esik: 70},
      etkiler: [{tur: 'soyle', karakter: c.id, metin: C('Ne oluyor, neden kimse bir şey söylemiyor?\nLütfen bize ne olduğunu anlatın.')}]});
    ek({ad: T('{k} rahatlar', {k: c.ad}), gerekce: T('Bağlı olduğu etmen sakinleştikçe tanığın gerginliği de düşer.'), tetik: {tur: 'gerginlik', karakter: c.id, yon: 'alti', esik: 30},
      etkiler: [{tur: 'soyle', karakter: c.id, metin: C('Biraz içim rahatladı.')}]});
  }
  /* 7. Edilgen etmenler: kaçınılması gereken eylem uyarısı ve uygulamanın tamamlanması */
  for (const c of kar.filter(x => tur(x) === 'edilgen')) {
    for (const e of (c.eylemler || []).filter(x => x.tur === 'kacinilmali').slice(0, 2))
      ek({ad: T('Uyarı: {e}', {e: e.ad}), gerekce: rehber ? T('Kaçınılması gereken bir eylem uygulandığında {r} öğrenciyi uyarır. Puan kesintisi raporda ayrıca hesaplanır.', {r: rehber.ad}) : T('Kaçınılması gereken bir eylem uygulandığında öğrenciye bildirim gelir. Puan kesintisi raporda ayrıca hesaplanır.'),
        tetik: {tur: 'eylem', eylem: c.id + ':' + e.id}, etkiler: rehber ? [{tur: 'soyle', karakter: rehber.id, metin: C('Durunuz, bu uygulama {ke} zarar verebilir.', {ke: ekli(c.ad, 'e')})}] : [{tur: 'bildirim', metin: C('Bu uygulama {ke} zarar verebilir.', {ke: ekli(c.ad, 'e')})}]});
    const bek = (c.eylemler || []).filter(x => x.tur === 'beklenen');
    if (bek.length > 1) ek({ad: T('{k}: uygulama tamamlanır', {k: c.ad}), gerekce: T('Beklenen bütün adımlar uygulandığında öğrenci bulgularını özetlemeye yönlendirilir.'), tetik: {tur: 'eylem'}, kosullar: bek.map(e => ({tur: 'eylem', eylem: c.id + ':' + e.id})),
      etkiler: rehber ? [{tur: 'soyle', karakter: rehber.id, metin: C('Beklenen adımları tamamladınız. Şimdi bulgularınızı kısaca özetleyiniz.')}] : [{tur: 'bildirim', metin: C('Beklenen adımları tamamladınız.')}]});
    if (rehber && bek.length) ek({ad: T('{k} yardım önerir', {k: rehber.ad}), gerekce: T('Sürenin üçte biri geçtiği hâlde ilk adım uygulanmamışsa rehber ipucu almayı önerir.'), tetik: {tur: 'sure', sn: Math.round(sure / 3)},
      kosullar: [{tur: 'eylem', eylem: c.id + ':' + bek.slice().sort((a, b) => (a.sira || 99) - (b.sira || 99))[0].id, degil: true}],
      etkiler: [{tur: 'soyle', karakter: rehber.id, metin: C('Nereden başlayacağınızdan emin değilseniz benden ipucu isteyebilirsiniz.')}]});
  }
  /* 8. Olayın sonu */
  if (bilgiler.length > 1) ek({ad: T('Olayın sonu'), gerekce: T('Bütün kritik bilgiler açılınca öğrenci görüşmeyi kapatmaya yönlendirilir.'), tetik: {tur: 'bilgi'}, kosullar: bilgiler.map(x => ({tur: 'bilgi', bilgi: x.ref})),
    etkiler: [{tur: 'bildirim', metin: C('Olayın kritik bilgilerini açığa çıkardınız. Görüşmeyi uygun biçimde kapatabilirsiniz.')}]});
  return l;
};
/* Öneri onaylanınca ayar değişiklikleri (taşınabilir nesne, sonradan giren karakter) olaya uygulanır */
A.ayarUygula = (v, k) => {
  const a = k && k.ayar;
  if (!a) return;
  for (const [id, o] of Object.entries(a.nesne || {})) { const n = (v.nesneler || []).find(x => x.id === id); if (n) Object.assign(n, o); }
  for (const [id, o] of Object.entries(a.karakter || {})) { const c = (v.karakterler || []).find(x => x.id === id); if (c) Object.assign(c, o); }
};

/* ---------- Dil modeli istemi ---------- */
A.istem = v => {
  const kar = (v.karakterler || []).map(c => ({id: c.id, ad: c.ad, rol: c.rol, etmen: VS.etmenTuru(c)}));
  const eyl = A.eylemler(v).map(x => ({id: x.ref, etmen: x.c.ad, ad: x.e.ad, tur: x.e.tur}));
  const nes = (v.nesneler || []).filter(n => !VS.aciklikMi(n.tip) && n.tip !== 'baslangic').slice(0, 40).map(n => ({id: n.id, ad: nesneAd(n), kucuk: !!(VS.tur(n.tip) || {}).kucuk, ipucu: !!(n.ipucu && n.ipucu.acik)}));
  const bil = A.bilgiler(v).map(x => ({id: x.ref, sahibi: x.c.ad, baslik: x.b.baslik}));
  const neyl = A.nesneEylemleri(v).map(x => ({id: x.ref, nesne: x.n.ad || (x.ad.split(':')[0]), ad: x.e.ad, beklenen: !!x.e.beklenen}));
  return 'AŞAMA: etkileşim\n\nOlay: ' + v.meta.ad + '\nAlan: ' + (v.meta.alan || '-') + '\nÖğrencinin rolü: ' + (v.meta.ogrenciRolu || '-') + '\nSüre: ' + (v.meta.sureDk || 15) + ' dakika\nBrifing: ' + (v.meta.brifing || '-') + '\n'
    + 'Karakterler (JSON): ' + JSON.stringify(kar) + '\nNesneler (JSON): ' + JSON.stringify(nes) + '\nGizli bilgiler (JSON): ' + JSON.stringify(bil) + (eyl.length ? '\nEdilgen etmenlere uygulanabilecek eylemler (JSON): ' + JSON.stringify(eyl) : '') + (neyl.length ? '\nNesnelere uygulanabilecek eylemler (JSON): ' + JSON.stringify(neyl) : '') + '\n\n'
    + 'Etmen türleri: muhatap öğrenciyle konuşur; tanık öğrenciyle konuşmaz, diğer etmenlerden etkilenir ve yalnızca eşiklere bağlı tepki verir; edilgen dönüt vermez, öğrenci onun üzerinde eylem uygular; rehber yönerge ve uyarı verir. '
    + 'Edilgen etmene soyle etkisi ve konus tetiği verme; uyarıları rehbere ya da bildirime yaptır.\n\n'
    + 'Görev: Bu olay için ortamı canlandıran, öğrencinin karar vermesini ve gözlem yapmasını gerektiren 5-8 etkileşim öner. Etkileşimler gerçek uygulamaya uygun olmalı; nesneler, karakterler ve zaman birbirine bağlanmalıdır '
    + '(örneğin kanıtın doğru ya da yanlış kişiye gösterilmesi, belirli bir anda gelen telefon ya da alarm, tehlikeli bir yere yaklaşma, güven artınca karakterin belge vermesi). Yalnızca yukarıdaki kimlikleri kullan; yeni karakter ya da nesne uydurma. '
    + 'Gizli bilgiyi doğrudan açan etkiyi (bilgi_ac) yalnızca güçlü bir kanıt gösterildiğinde kullan.\n\n'
    + (VS.pedagoji && VS.pedagoji.akisIstem(v) ? VS.pedagoji.akisIstem(v) + '\n\n' : '')
    + 'Tetik türleri: baslangic, sure {sn}, incele {nesne}, al {nesne}, goster {nesne, karakter}, kullan {nesne, hedef}, yaklas {hedef: "n:nesneKimliği" ya da "k:karakterKimliği", mesafe}, konus {karakter}, soz {karakter, anahtar}, davranis {karakter, kod: ' + (VS.KOD_SIRA || []).join('|') + '} (öğrencinin iletişim davranışı), bilgi {bilgi}, guven {karakter, yon: ustu|alti, esik}, gerginlik {karakter, yon, esik}, eylem {eylem}, yardim {karakter}, nesne_eylem {nesneEylem}.\n'
    + 'Koşul türleri: ipucu {nesne, degil}, bilgi {bilgi, degil}, elde {nesne, degil}, guven {karakter, op: en_az|en_cok, deger}, gerginlik {karakter, op, deger}, sure {op, sn}, eylem {eylem, degil}, nesne_eylem {nesneEylem, degil}.\n'
    + 'Etki türleri: soyle {karakter, metin}, duygu {karakter, guven, gerginlik (-20 ile 20 arası)}, esik {bilgi, fark (-30 ile 30 arası; eksi kolaylaştırır)}, bilgi_ac {bilgi}, ver {karakter, nesne}, karakter_gir {karakter}, karakter_cik {karakter}, karakter_yuru {karakter, hedef: "oyuncu" ya da "n:nesneKimliği"}, '
    + 'nesne_goster {nesne}, nesne_gizle {nesne}, nesne_durum {nesne, durum: normal|vurgulu|uyari|titresir|devrik}, ipucu {nesne, baslik, metin}, ses {ses: telefon|alarm|kapi|bip|adim|kirilma}, bildirim {metin}, puan {ad, puan}, bekle {sn}.\n\n'
    + 'JSON biçimi:\n{"etkilesimler": [{"ad": "kısa ad", "gerekce": "pedagojik amacı, tek cümle", "tekrar": "bir|her", "tetik": {"tur": "...", ...}, "kosullar": [], "etkiler": [{"tur": "...", ...}]}]}';
};
A.yanitAl = (j, v) => {
  const l = j && Array.isArray(j.etkilesimler) ? j.etkilesimler : [];
  const kar = new Set((v.karakterler || []).map(k => k.id)), nes = new Set((v.nesneler || []).map(n => n.id)), bil = new Set(A.bilgiler(v).map(x => x.ref)), eyl = new Set(A.eylemler(v).map(x => x.ref)), neyl = new Set(A.nesneEylemleri(v).map(x => x.ref));
  const sessiz = new Set((v.karakterler || []).filter(k => VS.etmenTuru(k) === 'edilgen').map(k => k.id));
  const metin = (x, n = 300) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, n) : '';
  const sayi = (x, a, b, d) => { const n = Number(x); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : d; };
  const hedef = h => { const s = String(h || ''); if (s === 'oyuncu') return s; if (/^[nk]:/.test(s)) { const [t, id] = s.split(':'); return (t === 'k' ? kar : nes).has(id) ? s : ''; } return nes.has(s) ? 'n:' + s : kar.has(s) ? 'k:' + s : ''; };
  const temiz = (o, kat) => {
    if (!o || typeof o !== 'object' || !kat[o.tur]) return null;
    const r = {tur: o.tur};
    for (const f of kat[o.tur].alan) {
      const d = o[f.a];
      if (f.tur === 'nesne') { if (d && nes.has(d)) r[f.a] = d; else if (d) return null; }
      else if (f.tur === 'karakter') { if (d && kar.has(d)) r[f.a] = d; else if (d) return null; }
      else if (f.tur === 'bilgi') { if (d && bil.has(d)) r[f.a] = d; else if (d) return null; }
      else if (f.tur === 'eylem') { if (d && eyl.has(d)) r[f.a] = d; else if (d) return null; }
      else if (f.tur === 'nesneEylem') { if (d && neyl.has(d)) r[f.a] = d; else if (d) return null; }
      else if (f.tur === 'varlik') { const h = hedef(d); if (h) r[f.a] = h; else if (d) return null; }
      else if (f.tur === 'sayi') r[f.a] = sayi(d, f.en ?? -999, f.ust ?? 9999, f.vars ?? 0);
      else if (f.tur === 'metin' || f.tur === 'uzun') r[f.a] = metin(d, f.tur === 'uzun' ? 600 : 160);
      else if (f.tur === 'yon') r[f.a] = d === 'alti' ? 'alti' : 'ustu';
      else if (f.tur === 'op') r[f.a] = A.OP[d] ? d : 'en_az';
      else if (f.tur === 'durum') r[f.a] = A.DURUM[d] ? d : 'vurgulu';
      else if (f.tur === 'ses') r[f.a] = A.SES[d] ? d : 'bip';
      else if (f.tur === 'degil') r[f.a] = !!d;
      else if (f.tur === 'kod') { if (VS.KOD_SIRA && VS.KOD_SIRA.includes(d)) r[f.a] = d; else return null; }
    }
    return r;
  };
  const out = [];
  for (const x of l.slice(0, 10)) {
    if (!x || typeof x !== 'object') continue;
    const tetik = temiz(x.tetik, A.TETIK);
    const etkiler = (Array.isArray(x.etkiler) ? x.etkiler : []).map(e => temiz(e, A.ETKI)).filter(e => e && !(e.tur === 'soyle' && sessiz.has(e.karakter))).slice(0, 6);
    if (tetik && (tetik.tur === 'konus' || tetik.tur === 'soz') && sessiz.has(tetik.karakter)) continue;
    if (!tetik || !etkiler.length) continue;
    const kosullar = (Array.isArray(x.kosullar) ? x.kosullar : []).map(c => temiz(c, A.KOSUL)).filter(Boolean).slice(0, 4);
    const k = Object.assign(A.bos(v), {ad: metin(x.ad, 80) || 'Etkileşim', gerekce: metin(x.gerekce, 300), tekrar: x.tekrar === 'her' ? 'her' : 'bir', tetik, kosullar, etkiler, durum: 'oneri', kaynak: 'yz'});
    k.id = 'y' + (out.length + 1) + '_' + Date.now().toString(36);
    const ayar = {};
    for (const e of [tetik].concat(etkiler)) if ((e.tur === 'goster' || e.tur === 'al' || e.tur === 'ver' || e.tur === 'kullan') && e.nesne) { ayar.nesne = ayar.nesne || {}; ayar.nesne[e.nesne] = {tasinir: true}; }
    for (const e of etkiler) if (e.tur === 'karakter_gir' && e.karakter) { ayar.karakter = ayar.karakter || {}; ayar.karakter[e.karakter] = {disarida: true}; }
    if (Object.keys(ayar).length) k.ayar = ayar;
    out.push(k);
  }
  return out;
};
}
