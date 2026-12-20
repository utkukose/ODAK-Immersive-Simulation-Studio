/* ODAK: fotoğraftan ortam.
   Öğretim elemanının çektiği ya da yüklediği fotoğraf, sunucudaki yerel görüntü modeliyle (tanıtım sürümünde Claude ile)
   çözümlenir. Oda türü, yaklaşık boyutlar, katalogdaki karşılıklarıyla nesneler ve renkler bir taslak olarak gelir;
   her öğe onaydan sonra ortama girer. Fotoğraf küçültülüp yeniden kodlanır (konum gibi dosya bilgileri silinir),
   yalnızca çözümleme için gönderilir ve saklanmaz. */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const F = VS.fotoOrtam = {};
const EN_COK_FOTO = 3, BOY = 1024, EN_COK_NESNE = 36;
const DUVAR = ['arka', 'sol', 'sag', 'on'];
const DUVAR_AD = {yok: 'Odada', arka: 'Arka duvar', sol: 'Sol duvar', sag: 'Sağ duvar', on: 'Ön duvar'};

/* Model katalog anahtarı dışında bir ad yazarsa en yakın karşılık */
const ESANLAM = {
  'çalışma masası': 'masa', desk: 'masa', table: 'masa', 'öğretmen masası': 'ogrmasa', 'sıra': 'sira', 'öğrenci sırası': 'sira', chair: 'sandalye', armchair: 'koltuk', sofa: 'kanepe', couch: 'kanepe',
  'koltuk takımı': 'kanepe', 'orta sehpa': 'sehpa', 'coffee table': 'sehpa', 'yemek masası': 'yemek', 'dining table': 'yemek', 'hasta yatağı': 'yatak', 'hospital bed': 'yatak', bed: 'evyatak',
  yatak: 'evyatak', 'muayene masası': 'muayene', 'examination table': 'muayene', sedye: 'sedye', stretcher: 'sedye', gurney: 'sedye', 'transport stretcher': 'sedye', 'gardırop': 'dolap', 'dolap': 'dolap', cabinet: 'dolap', wardrobe: 'dolap', locker: 'dolap',
  shelf: 'raf', bookshelf: 'raf', 'kitaplık': 'raf', 'nightstand': 'komodin', 'bedside table': 'komodin', stool: 'tabure', fridge: 'buzdolabi', refrigerator: 'buzdolabi', sink: 'lavabo',
  'lavabo': 'lavabo', rug: 'hali', carpet: 'hali', 'halı': 'hali', plant: 'bitki', 'bitki': 'bitki', 'saksı': 'bitki', 'floor lamp': 'lambader', lamp: 'abajur', 'masa lambası': 'abajur',
  'desk lamp': 'abajur', 'resim': 'cerceve', picture: 'cerceve', frame: 'cerceve', painting: 'cerceve', books: 'kitaplar', 'kitap': 'kitaplar', 'çöp kovası': 'cop', bin: 'cop', trash: 'cop',
  whiteboard: 'tahta', blackboard: 'tahta', board: 'tahta', 'tahta': 'tahta', computer: 'bilgisayar', monitor: 'bilgisayar', laptop: 'bilgisayar', screen: 'bilgisayar', 'ekran': 'bilgisayar',
  tv: 'tv', television: 'tv', 'televizyon': 'tv', workbench: 'tezgah', 'tezgâh': 'tezgah', lathe: 'torna', drill: 'matkap', 'tool cabinet': 'aletdolap', scaffolding: 'iskele', cone: 'koni',
  'iv pole': 'serum', 'patient monitor': 'monitor', poster: 'poster', 'pano': 'gorsel', 'notice board': 'gorsel', door: 'kapi', 'kapı': 'kapi', window: 'pencere', 'pencere': 'pencere',
  'glass door': 'kapi_cam', 'cam kapı': 'kapi_cam', 'metal door': 'kapi_metal', 'steel door': 'kapi_metal', 'fire door': 'kapi_metal', 'demir kapı': 'kapi_metal',
  'double door': 'kapi_cift', 'çift kanatlı kapı': 'kapi_cift', 'swing door': 'kapi_cift', 'hermetic door': 'kapi_ameliyat', 'operating room door': 'kapi_ameliyat', 'sliding door': 'kapi_ameliyat',
  'sürgülü kapı': 'kapi_ameliyat', 'wooden door': 'kapi', 'ahşap kapı': 'kapi', 'classroom door': 'kapi_camli', 'operating table': 'ameliyatmasasi', 'surgical table': 'ameliyatmasasi',
  'ameliyat masası': 'ameliyatmasasi', 'surgical light': 'ameliyatlambasi', 'surgical lamp': 'ameliyatlambasi', 'operating light': 'ameliyatlambasi', 'ameliyat lambası': 'ameliyatlambasi',
  'anesthesia machine': 'anestezi', 'anaesthesia machine': 'anestezi', 'anestezi cihazı': 'anestezi', 'instrument table': 'aletmasasi', 'instrument trolley': 'aletmasasi', 'mayo stand': 'aletmasasi',
  wheelchair: 'tekerleklisandalye', 'tekerlekli sandalye': 'tekerleklisandalye', 'crash cart': 'acilarabasi', 'emergency cart': 'acilarabasi', 'resuscitation cart': 'acilarabasi',
  'acil arabası': 'acilarabasi', 'acil müdahale arabası': 'acilarabasi', 'privacy screen': 'paravan', 'folding screen': 'paravan', 'room divider': 'paravan', paravan: 'paravan',
  'hand sanitizer': 'dezenfektan', 'sanitizer stand': 'dezenfektan', dezenfektan: 'dezenfektan', 'el dezenfektanı': 'dezenfektan', 'water dispenser': 'sebil', 'water cooler': 'sebil',
  sebil: 'sebil', 'su sebili': 'sebil', 'fire extinguisher': 'yangintupu', 'yangın tüpü': 'yangintupu', 'yangın söndürücü': 'yangintupu', 'projection screen': 'perde',
  'projector screen': 'perde', 'projeksiyon perdesi': 'perde', 'waiting chairs': 'beklemekoltugu', 'beam seating': 'beklemekoltugu', 'bekleme koltuğu': 'beklemekoltugu',
  'bekleme sandalyesi': 'beklemekoltugu', bench: 'bank', 'pew': 'bank', bank: 'bank', 'reception desk': 'banko', 'front desk': 'banko', counter: 'banko', 'service counter': 'banko',
  banko: 'banko', 'danışma bankosu': 'banko', lectern: 'kursu', podium: 'kursu', 'kürsü': 'kursu', 'meeting table': 'toplantimasasi', 'conference table': 'toplantimasasi',
  'toplantı masası': 'toplantimasasi', 'judge bench': 'hakimkursusu', "judges' bench": 'hakimkursusu', 'hakim kürsüsü': 'hakimkursusu', 'hâkim kürsüsü': 'hakimkursusu',
  'pharmacy shelf': 'eczanerafi', 'medicine shelf': 'eczanerafi', 'ilaç rafı': 'eczanerafi', 'eczane rafı': 'eczanerafi',
  bag: 'canta', 'çanta': 'canta', bottle: 'sise', 'şişe': 'sise', document: 'belge', paper: 'belge', 'kağıt': 'belge', notebook: 'defter', 'first aid kit': 'ilkyardim', 'hard hat': 'kask'
};
const kucukHarf = s => String(s || '').toLocaleLowerCase('tr-TR').trim();
/* Türkçe harfler düzleştirilerek de karşılaştırılır: "ameliyat lambasi" ile "ameliyat lambası" aynı türdür */
const katla = s => kucukHarf(s).replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[âà]/g, 'a').replace(/[îì]/g, 'i').replace(/[ûù]/g, 'u');
function turBul(t) {
  const k = kucukHarf(t).replace(/\s+/g, ' ');
  if (!k) return null;
  if (VS.KATALOG[k]) return k;
  for (const [a, v] of Object.entries(VS.KATALOG)) if (kucukHarf(v.ad) === k) return a;
  if (ESANLAM[k]) return ESANLAM[k];
  const tek = k.replace(/(lar|ler|s)$/, '');
  for (const [a, v] of Object.entries(VS.KATALOG)) if (kucukHarf(v.ad) === tek) return a;
  if (ESANLAM[tek]) return ESANLAM[tek];
  const kk = katla(k), kt = katla(tek), bitisik = kk.replace(/[\s_-]+/g, '');
  for (const [a, v] of Object.entries(VS.KATALOG)) if (katla(v.ad) === kk || katla(v.ad) === kt || a === bitisik) return a;
  for (const [e, v] of Object.entries(ESANLAM)) if (katla(e) === kk || katla(e) === kt) return v;
  return null;
}

/* Fotoğraf: en uzun kenar 1024 piksel, JPEG; yeniden kodlama EXIF bilgilerini (konum, cihaz) siler */
async function kucult(dosya) {
  let bmp;
  try { bmp = await createImageBitmap(dosya, {imageOrientation: 'from-image'}); } catch (e) { bmp = await createImageBitmap(dosya); }
  const o = Math.min(1, BOY / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * o)); c.height = Math.max(1, Math.round(bmp.height * o));
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  if (bmp.close) bmp.close();
  const blob = await new Promise((coz, red) => c.toBlob(b => (b ? coz(b) : red(new Error('görüntü'))), 'image/jpeg', 0.82));
  const url = await new Promise(coz => { const fr = new FileReader(); fr.onload = () => coz(fr.result); fr.readAsDataURL(blob); });
  return {blob, url, w: c.width, h: c.height};
}

const katalogMetni = () => Object.entries(VS.KATALOG).map(([k, v]) => k + ' (' + kucukHarf(v.ad) + ')').join(', ');
const kaplamaMetni = alan => Object.entries(VS.KAPLAMA[alan]).map(([k, v]) => k + ' (' + kucukHarf(v.ad) + ')').join(', ');
const ORTAMLAR = () => VS.ORTAM_SIRA.join('|');
const ortamMetni = () => VS.ORTAM_SIRA.map(k => k + ' (' + VS.SABLONLAR[k].aciklama + ')').join(', ');
const istem = n => 'AŞAMA: fotoğraf\n\n'
  + (n > 1 ? 'Bu ' + n + ' fotoğraf aynı mekânın farklı açılarıdır; aynı eşyayı iki kez sayma.\n\n' : '')
  + 'Görev: Fotoğraftaki iç mekânı bir olay benzetimi için üç boyutlu bir oda planına dönüştürmeye yardım et. Gördüğün eşyaları aşağıdaki katalogdaki en yakın türle eşleştir ve "tur" alanına katalog anahtarını yaz. '
  + 'Katalogda karşılığı olmayan eşyaların adlarını "katalogDisi" listesine yaz. İnsanları, yüzleri, yazıları ve kişisel bilgileri tarif etme; yalnızca fotoğrafta insan bulunup bulunmadığını "insanVar" alanında belirt. '
  + 'Emin olmadığın eşyayı yazma; en fazla 24 eşya yaz.\n\n'
  + 'Katalog: ' + katalogMetni() + '.\n\n'
  + 'Konum: Odayı yukarıdan bakılan bir plan gibi düşün. x soldan sağa 0 ile 1 arasındadır (fotoğrafın sol kenarı 0, sağ kenarı 1). y arka duvardan kameraya doğru 0 ile 1 arasındadır (arka duvar 0, kameranın durduğu yer 1). '
  + 'Bir duvara dayalı ya da duvarda asılı eşyalar için "duvar" alanına arka, sol, sag ya da on yaz; odanın içindeki eşyalar için yok yaz. Kapı ve pencereler her zaman bir duvardadır; kapının türünü (ahşap, camlı, cam, metal, çift kanatlı, sürgülü) katalogdaki kapı anahtarlarından seç.\n\n'
  + 'Yüzeyler: duvarın, zeminin ve tavanın kaplamasını şu anahtarlardan seç. Duvar: ' + kaplamaMetni('duvar') + '. Zemin: ' + kaplamaMetni('zemin') + '. Tavan: ' + kaplamaMetni('tavan') + '. '
  + 'Duvarlardan biri camsa (cam bölme) "camDuvar" alanına arka, sol, sag ya da on yaz; yoksa boş bırak.\n\n'
  + 'Oda türü: ' + ortamMetni() + '. Mekâna en yakın türü seç.\n\n'
  + 'JSON biçimi:\n{"odaTuru": "' + ORTAMLAR() + '", "genislikM": 6, "derinlikM": 5, "zeminRengi": "#rrggbb", "duvarRengi": "#rrggbb", "duvarKaplamasi": "boya", "zeminKaplamasi": "parke", "tavanKaplamasi": "duz", "camDuvar": "", "insanVar": false, '
  + '"aciklama": "mekânın tek cümlelik tarifi", "nesneler": [{"tur": "katalog anahtarı", "adet": 1, "x": 0.5, "y": 0.2, "duvar": "arka|sol|sag|on|yok", "not": "kısa açıklama"}], "katalogDisi": ["..."]}\n'
  + 'genislikM ve derinlikM odanın metre cinsinden yaklaşık genişliği ve derinliğidir (2,5 ile 12 arası).';

const sayi = (x, a, b, v) => { const t = String(x ?? '').trim(); if (!t) return v; const n = Number(t.replace(',', '.')); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : v; };
const renk = x => (/^#[0-9a-f]{6}$/i.test(String(x || '').trim()) ? String(x).trim().toLowerCase() : null);
const metin = (x, n) => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, n) : '');
/* Oda ölçüleri metre cinsindendir ve yarım metreye yuvarlanır; plan hücresi VS.HUC metredir */
const EN_GEN = 12, EN_DER = 10;
const metre = (x, en, v) => Math.round(sayi(x, 2.5, en, v) * 2) / 2;
const hucre = m => Math.max(4, Math.round(m / (VS.HUC || 0.5)));
function taslakAl(j) {
  if (!j || typeof j !== 'object') throw Object.assign(new Error('biçim'), {code: 'bicim'});
  const disari = (Array.isArray(j.katalogDisi) ? j.katalogDisi : []).map(x => metin(String(x), 40)).filter(Boolean);
  const nesneler = [];
  for (const n of (Array.isArray(j.nesneler) ? j.nesneler : []).slice(0, 40)) {
    if (!n || typeof n !== 'object') continue;
    const tip = turBul(n.tur || n.tip || n.ad);
    if (!tip) { const a = metin(String(/katalog/i.test(String(n.tur)) ? (n.ad || n.not || '') : (n.tur || n.ad || '')), 60); if (a) disari.push(a); continue; }
    nesneler.push({tip, adet: Math.round(sayi(n.adet, 1, 12, 1)), x: sayi(n.x, 0, 1, 0.5), y: sayi(n.y, 0, 1, 0.5), duvar: DUVAR.includes(n.duvar) ? n.duvar : 'yok', not: metin(n.not, 90), onay: true});
  }
  /* Katalogda karşılığı olduğu hâlde katalog dışı yazılan eşyalar işaretsiz öneri olarak listeye girer */
  const kalan = [];
  for (const ad of [...new Set(disari)]) {
    const tip = turBul(ad);
    if (tip && !nesneler.some(n => n.tip === tip)) nesneler.push({tip, adet: 1, x: 0.5, y: 0.5, duvar: VS.KATALOG[tip].duvar ? 'arka' : 'yok', not: 'Katalog dışı olarak bildirildi; katalogdaki karşılığı önerilmektedir.', onay: false});
    else if (!tip && !['duvar', 'zemin', 'tavan'].some(al => VS.KAPLAMA[al][katla(ad)])) kalan.push(ad);
  }
  disari.length = 0; disari.push(...kalan);
  const tur = VS.SABLONLAR[j.odaTuru] ? j.odaTuru : 'bos', vars = VS.ORTAM_KAPLAMA[tur] || VS.ORTAM_KAPLAMA.bos;
  const kp = (alan, x) => {
    const k = kucukHarf(x).replace(/\s+/g, '');
    if (VS.KAPLAMA[alan][k]) return k;
    for (const [a, b] of Object.entries(VS.KAPLAMA[alan])) if (kucukHarf(b.ad) === kucukHarf(x) || katla(b.ad) === katla(x) || a === katla(x).replace(/\s+/g, '')) return a;
    return vars[alan];
  };
  return {oda: {tur, gen: metre(j.genislikM, EN_GEN, 6), der: metre(j.derinlikM, EN_DER, 5), zemin: renk(j.zeminRengi) || '#cfc8bd', duvar: renk(j.duvarRengi) || '#eceae6',
    duvarTur: kp('duvar', j.duvarKaplamasi), zeminTur: kp('zemin', j.zeminKaplamasi), tavanTur: kp('tavan', j.tavanKaplamasi), camDuvar: DUVAR.includes(j.camDuvar) ? j.camDuvar : ''},
    nesneler, disari: [...new Set(disari)].slice(0, 12), insan: j.insanVar === true || j.insanVar === 'true', aciklama: metin(j.aciklama, 220)};
}

/* ---------- Yerleşim: oda kabuğu, kapı, başlangıç noktası ve nesneler ---------- */
const tur = tip => (VS.tur ? VS.tur(tip) : VS.KATALOG[tip]) || {};
function yerlesim(v) {
  const W = v.oda.w, H = v.oda.h, dolu = new Set(), duvarDolu = new Set(), ayrilan = new Set();
  const kareler = (x, y, fw, fd) => { const l = []; for (let i = 0; i < fw; i++) for (let j = 0; j < fd; j++) l.push((x + i) + ',' + (y + j)); return l; };
  const icerde = (x, y, fw, fd) => x >= 1 && y >= 1 && x + fw <= W - 1 && y + fd <= H - 1;
  const serbest = (x, y, fw, fd) => kareler(x, y, fw, fd).every(k => !dolu.has(k) && !ayrilan.has(k));
  const isaretle = n => { const t = tur(n.tip); if (!t.engel || t.kucuk || t.duvar) return; const [fw, fd] = VS.ayak(n); kareler(n.x, n.y, fw, fd).forEach(k => dolu.add(k)); };
  const enYakin = (fw, fd, tx, ty, uygun = () => true) => {
    let en = null, enD = Infinity;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (!icerde(x, y, fw, fd) || !serbest(x, y, fw, fd) || !uygun(x, y)) continue;
      const d = Math.hypot(x + fw / 2 - tx, y + fd / 2 - ty);
      if (d < enD) { enD = d; en = [x, y]; }
    }
    return en;
  };
  return {W, H, dolu, duvarDolu, ayrilan, kareler, icerde, serbest, isaretle, enYakin};
}
/* Duvardaki kapı ve pencereler duvar karesine, duvara dayalı eşyalar duvarın önündeki kareye konur */
function duvaraKoy(Y, n, d, oran) {
  const {W, H} = Y;
  if (tur(n.tip).duvar) {
    n.rot = d === 'sol' || d === 'sag' ? 1 : 0;
    const [fw, fd] = VS.ayak(n), uzun = d === 'sol' || d === 'sag' ? H : W;
    const bas = Math.round(1 + oran * (uzun - 3));
    for (let k = 0; k < uzun; k++) {
      const p = Math.min(uzun - 2 - (d === 'sol' || d === 'sag' ? fd : fw) + 1, Math.max(1, bas + (k % 2 ? -1 : 1) * Math.ceil(k / 2)));
      const [x, y] = d === 'arka' ? [p, 0] : d === 'on' ? [p, H - 1] : d === 'sol' ? [0, p] : [W - 1, p];
      const l = Y.kareler(x, y, fw, fd);
      if (l.some(q => Y.duvarDolu.has(q))) continue;
      l.forEach(q => Y.duvarDolu.add(q));
      n.x = x; n.y = y;
      return true;
    }
    return false;
  }
  n.rot = {arka: 2, on: 0, sol: 1, sag: 3}[d];
  const [fw, fd] = VS.ayak(n);
  const t = d === 'arka' ? [1 + oran * (W - 2), 1] : d === 'on' ? [1 + oran * (W - 2), H - 1 - fd] : d === 'sol' ? [1, 1 + oran * (H - 2)] : [W - 1 - fw, 1 + oran * (H - 2)];
  const sinir = d === 'arka' ? (x, y) => y === 1 : d === 'on' ? (x, y) => y === H - 1 - fd : d === 'sol' ? (x, y) => x === 1 : (x, y) => x === W - 1 - fw;
  const yer = tur(n.tip).engel ? (Y.enYakin(fw, fd, t[0], t[1], sinir) || Y.enYakin(fw, fd, t[0], t[1])) : [Math.round(Math.max(1, Math.min(W - 1 - fw, t[0]))), Math.round(Math.max(1, Math.min(H - 1 - fd, t[1])))];
  if (!yer) return false;
  [n.x, n.y] = yer;
  Y.isaretle(n);
  return true;
}
function serbesteKoy(Y, n, nx, ny) {
  const {W, H} = Y, t = tur(n.tip);
  n.rot = ny < 0.3 ? 2 : nx < 0.15 ? 1 : nx > 0.85 ? 3 : 0;
  const [fw, fd] = VS.ayak(n), tx = 1 + nx * (W - 2), ty = 1 + ny * (H - 2);
  if (!t.engel) { n.x = Math.round(Math.max(1, Math.min(W - 1 - fw, tx - fw / 2))); n.y = Math.round(Math.max(1, Math.min(H - 1 - fd, ty - fd / 2))); return true; }
  const yer = Y.enYakin(fw, fd, tx, ty);
  if (!yer) return false;
  [n.x, n.y] = yer;
  Y.isaretle(n);
  return true;
}
/* Küçük nesneler (bilgisayar, kitap, belge) yakındaki bir masa ya da raf yüzeyine konur */
function yuzeyeKoy(Y, v, n, nx, ny) {
  const tx = 1 + nx * (Y.W - 2), ty = 1 + ny * (Y.H - 2), kullanilan = new Set(v.nesneler.filter(m => tur(m.tip).kucuk).map(m => m.x + ',' + m.y));
  let en = null, enD = Infinity;
  for (const m of v.nesneler) {
    const k = tur(m.tip);
    if (!k.yuzey || k.oturak || k.kucuk) continue;
    const [fw, fd] = VS.ayak(m);
    for (let i = 0; i < fw; i++) for (let j = 0; j < fd; j++) {
      const x = m.x + i, y = m.y + j, d = Math.hypot(x + 0.5 - tx, y + 0.5 - ty);
      if (!kullanilan.has(x + ',' + y) && d < enD) { enD = d; en = [x, y]; }
    }
  }
  if (en && enD < 3.5) { [n.x, n.y] = en; n.rot = 0; return true; }
  return serbesteKoy(Y, n, nx, ny);
}

/* Taslaktan oda: v verilirse o olayın odası ve nesneleri değiştirilir, karakterler ve ipucu nesneleri korunur */
F.uygula = (T, v) => {
  const W = hucre(T.oda.gen) + 2, H = hucre(T.oda.der) + 2, eskiW = v.oda.w, eskiH = v.oda.h;
  const korunan = v.nesneler.filter(n => n.ipucu && n.ipucu.acik);
  const K = VS.KAPLAMA, vars = VS.ORTAM_KAPLAMA[T.oda.tur] || VS.ORTAM_KAPLAMA.bos;
  const dt = K.duvar[T.oda.duvarTur] ? T.oda.duvarTur : vars.duvar, zt = K.zemin[T.oda.zeminTur] ? T.oda.zeminTur : vars.zemin, tt = K.tavan[T.oda.tavanTur] ? T.oda.tavanTur : vars.tavan;
  v.oda = Object.assign({}, v.oda, {w: W, h: H, duvar: VS.cerceve(W, H), zemin: K.zemin[zt].boya ? T.oda.zemin : K.zemin[zt].plan, duvarRenk: T.oda.duvar, duvarTur: dt, zeminTur: zt, tavanTur: tt, duvarKat: {}});
  delete v.oda.altlik; delete v.oda.zeminDesen;
  /* Cam bölme: fotoğrafta camlı görülen duvarın köşeler dışındaki hücreleri */
  const cd = T.oda.camDuvar;
  if (cd) for (let i = 1; i < (cd === 'sol' || cd === 'sag' ? H : W) - 1; i++) { const [x, y] = cd === 'arka' ? [i, 0] : cd === 'on' ? [i, H - 1] : cd === 'sol' ? [0, i] : [W - 1, i]; v.oda.duvarKat[x + ',' + y] = 'cam'; }
  v.nesneler = [];
  const Y = yerlesim(v);
  /* Öğrenci kameranın durduğu yerden, ön duvardaki kapıdan girer ve odaya fotoğraftaki açıyla bakar */
  const kx = Math.max(1, Math.min(W - 2, Math.round(W / 2) - 1));
  const onKapi = T.nesneler.find(n => n.onay && VS.kapiMi(n.tip) && n.duvar === 'on');
  const kapiTip = onKapi ? onKapi.tip : ({ameliyathane: 'kapi_ameliyat', atolye: 'kapi_metal', sinif: 'kapi_camli', laboratuvar: 'kapi_camli', ofis: cd === 'on' ? 'kapi_cam' : 'kapi', acil: 'kapi_cift', koridor: 'kapi_cift',
    amfi: 'kapi_cift', durusma: 'kapi_cift', bekleme: 'kapi_cam', eczane: 'kapi_cam', kutuphane: 'kapi_cam', toplanti: 'kapi_cam'}[T.oda.tur] || 'kapi');
  const kapi = {id: VS.yeniId('n'), tip: kapiTip, x: kx, y: H - 1, rot: 0, olcek: 1};
  duvaraKoy(Y, kapi, 'on', (kx - 1) / Math.max(1, W - 3));
  v.nesneler.push(kapi);
  v.baslangic = {x: kapi.x, y: H - 2, rot: 0};
  [[kapi.x, H - 2], [kapi.x, H - 3], [kapi.x + 1, H - 2]].forEach(([x, y]) => Y.ayrilan.add(x + ',' + y));
  const sira = T.nesneler.filter(n => n.onay).flatMap(n => Array.from({length: Math.max(1, n.adet | 0)}, (_, i) => Object.assign({}, n, {x: Math.max(0, Math.min(1, n.x + (i ? (i % 2 ? 0.07 : -0.07) * Math.ceil(i / 2) : 0)))})))
    .slice(0, EN_COK_NESNE);
  /* Önce duvar öğeleri, sonra büyük eşyalar, en son küçük nesneler */
  const oncelik = n => (tur(n.tip).duvar ? 0 : tur(n.tip).kucuk ? 3 : n.duvar !== 'yok' ? 1 : 2);
  sira.sort((a, b) => oncelik(a) - oncelik(b));
  for (const s of sira) {
    const n = {id: VS.yeniId('n'), tip: s.tip, x: 1, y: 1, rot: 0, olcek: 1};
    if (VS.kapiMi(s.tip) && s.duvar === 'on') continue;
    const d = tur(s.tip).duvar && s.duvar === 'yok' ? 'arka' : s.duvar;
    const oran = d === 'sol' || d === 'sag' ? s.y : s.x;
    const ok = tur(s.tip).kucuk ? yuzeyeKoy(Y, v, n, s.x, s.y) : d !== 'yok' ? duvaraKoy(Y, n, d, oran) : serbesteKoy(Y, n, s.x, s.y);
    if (ok) v.nesneler.push(n);
  }
  /* Korunan ipucu nesneleri ve karakterler eski odadaki göreli konumlarına en yakın boş kareye taşınır */
  for (const n of korunan) {
    const nx = (n.x - 1) / Math.max(1, eskiW - 3), ny = (n.y - 1) / Math.max(1, eskiH - 3);
    if (tur(n.tip).kucuk ? yuzeyeKoy(Y, v, n, nx, ny) : serbesteKoy(Y, n, nx, ny)) v.nesneler.push(n);
  }
  const kalan = new Set(v.nesneler.map(n => n.id));
  for (const c of v.karakterler || []) {
    c.bilgiler = (c.bilgiler || []).map(b => Object.assign(b, {ipucu: (b.ipucu || []).filter(id => kalan.has(id))}));
    const nx = (c.x - 1) / Math.max(1, eskiW - 3), ny = (c.y - 1) / Math.max(1, eskiH - 3);
    const yer = Y.enYakin(1, 1, 1 + nx * (W - 2), 1 + ny * (H - 2));
    if (yer) { [c.x, c.y] = yer; Y.dolu.add(c.x + ',' + c.y); if (c.durus === 'oturuyor' && !v.nesneler.some(n => tur(n.tip).oturak && n.x === c.x && n.y === c.y)) c.durus = 'ayakta'; }
  }
  return v;
};
/* Hazırla adımı için: karakterlerin duracağı boş kareler, başlangıç noktasına dönük */
F.yuvalar = (v, n = 4) => {
  const Y = yerlesim(v);
  v.nesneler.forEach(Y.isaretle);
  (v.karakterler || []).forEach(c => Y.dolu.add(c.x + ',' + c.y));
  const b = v.baslangic || {x: 1, y: v.oda.h - 2};
  for (let i = -1; i <= 1; i++) for (let j = -2; j <= 0; j++) Y.ayrilan.add((b.x + i) + ',' + (b.y + j));
  const l = [], mx = v.oda.w / 2, my = v.oda.h * 0.42;
  for (let k = 0; k < n; k++) {
    const yer = Y.enYakin(1, 1, mx + (k % 2 ? 1.5 : -1.5) * Math.ceil(k / 2), my);
    if (!yer) break;
    Y.dolu.add(yer.join(','));
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) Y.ayrilan.add((yer[0] + i) + ',' + (yer[1] + j));
    const dx = b.x - yer[0], dy = b.y - yer[1];
    l.push([yer[0], yer[1], Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0), 'ayakta']);
  }
  return l;
};
F.vakaKur = T => F.uygula(T, Object.assign(VS.bosVaka('bos'), {karakterler: []}));
F.istem = istem; F.taslakAl = taslakAl; F.turBul = turBul;
F.say = T => T.nesneler.filter(n => n.onay).reduce((a, n) => a + Math.max(1, n.adet | 0), 0);

/* ---------- Pencere ---------- */
const KATALOG_SEC = () => Object.entries(VS.KATALOG).map(([k, v]) => [k, v.ad]).sort((a, b) => a[1].localeCompare(b[1], 'tr'));
function hataMetni(e) {
  const k = e && (e.code || e.kod);
  if (k === 'gorsel_yok') return 'Sunucudaki dil modeli görüntü çözümleme dosyası olmadan çalışmaktadır. Yönetici, docker-compose.yml dosyasındaki "--no-mmproj" satırını silip model hizmetini yeniden başlatmalıdır.';
  if (k === 'claude_gorsel') return 'Bu görünümde Claude fotoğraf çözümlemesine kapalıdır.';
  if (k === 'kota') return e.mesaj || 'Günlük dil modeli kullanım hakkınız dolmuştur.';
  if (k === 'giris') return 'Fotoğraf çözümlemesi için ODAK sunucusunda öğretim elemanı olarak oturum açınız.';
  if (k === 'not_granted') return 'Claude kullanımına izin verilmedi.';
  if (k === 'bicim') return 'Model çözümlenebilir bir yanıt döndürmedi. Fotoğrafı yeniden çözümleyebilir ya da başka bir açıdan çekilmiş bir fotoğraf deneyebilirsiniz.';
  if (e && e.name === 'AbortError') return 'Çözümleme durduruldu.';
  return 'Fotoğraf çözümlenemedi. Model hizmetinin çalıştığını denetleyip yeniden deneyiniz.';
}
/* hedef: 'yeni' (yeni olay), 'mevcut' (bu olayın ortamı), 'hazirla' (Hazırla adımında ortam olarak) */
F.ac = async ({hedef = 'yeni', bitti = null} = {}) => {
  const kaynak = VS.hazirla && VS.hazirla.modelKaynak ? VS.hazirla.modelKaynak() : null;
  if (!kaynak) {
    VS.modal({baslik: 'Fotoğraftan ortam', govde: '<p>Fotoğraf çözümlemesi için bir dil modeli gereklidir. ODAK sunucusunda öğretim elemanı olarak oturum açtığınızda sunucudaki yerel model kullanılır.</p>'});
    return;
  }
  const D = {fotolar: [], T: null, durum: 'sec', ic: null, sure: 0, saat: null};
  const kap = document.createElement('div');
  kap.className = 'fo';
  const ana = () => $('#modal-dugme') && $('#modal-dugme').lastElementChild;
  const etiket = {yeni: 'Yeni olay olarak aç', mevcut: 'Bu olayın ortamına uygula', hazirla: 'Ortam olarak kullan'}[hedef];
  const onizle = () => {
    const c = kap.querySelector('#fo-plan');
    if (!c || !D.T) return;
    const v = F.vakaKur(D.T), r = c.getBoundingClientRect();
    VS.planResmi(v, c, r.width || 360, r.height || 260, 4);
    const say = kap.querySelector('#fo-say');
    if (say) say.textContent = VS.t('{n} nesne, {g} m × {d} m', {n: F.say(D.T), g: VS.sayiYaz(D.T.oda.gen, 1, 0), d: VS.sayiYaz(D.T.oda.der, 1, 0)});
  };
  const fotoSerit = () => D.fotolar.map((f, i) => `<figure class="fo-foto"><img alt="${esc(VS.t('Fotoğraf {n}', {n: i + 1}))}" src="${f.url}">${D.durum === 'sec' ? `<button type="button" class="d ikon kucuk" data-fo="sil" data-i="${i}" aria-label="Fotoğrafı çıkar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>` : ''}</figure>`).join('');
  function ciz() {
    if (D.durum === 'sec' || D.durum === 'hata') {
      kap.innerHTML = `<p class="not" style="margin-top:0">${esc(VS.t(kaynak === 'claude' ? 'Mekânın fotoğrafını odanın girişinden, mümkün olduğunca geniş bir açıyla çekiniz. Aynı mekânın en fazla {n} fotoğrafını ekleyebilirsiniz. Fotoğraf küçültülerek Claude\'a gönderilir, konum gibi dosya bilgileri silinir ve fotoğraf saklanmaz.' : 'Mekânın fotoğrafını odanın girişinden, mümkün olduğunca geniş bir açıyla çekiniz. Aynı mekânın en fazla {n} fotoğrafını ekleyebilirsiniz. Fotoğraf küçültülerek sunucudaki yerel modele gönderilir, konum gibi dosya bilgileri silinir ve fotoğraf saklanmaz.', {n: EN_COK_FOTO}))}</p>
        <div class="fo-serit">${fotoSerit()}${D.fotolar.length < EN_COK_FOTO ? `<label class="fo-ekle"><input type="file" accept="image/*" capture="environment" ${D.fotolar.length ? '' : 'multiple'} hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3V19H4z"/><circle cx="12" cy="13.3" r="3.4"/></svg><span>${D.fotolar.length ? 'Başka açıdan fotoğraf ekle' : 'Fotoğraf çek ya da seç'}</span></label>` : ''}</div>
        ${D.durum === 'hata' ? `<p class="fo-hata" role="alert">${esc(D.hata)}</p>` : ''}
        <p class="not">${esc(VS.t(kaynak === 'claude' ? 'Çözümleme yaklaşık yarım dakika sürebilir. Sonuç yaklaşıktır; her öğeyi onaylamadan önce gözden geçiriniz.' : 'Çözümleme işlemcide çalışan modelde fotoğraf başına bir iki dakika sürebilir. Sonuç yaklaşıktır; her öğeyi onaylamadan önce gözden geçiriniz.'))}</p>`;
      const b = ana(); if (b) { b.textContent = 'Çözümle'; b.disabled = !D.fotolar.length; }
      return;
    }
    if (D.durum === 'cozum') {
      kap.innerHTML = `<div class="fo-serit">${fotoSerit()}</div><div class="fo-bekle" role="status"><span class="fo-donen" aria-hidden="true"></span><div><b>Fotoğraf çözümlenmektedir</b><span id="fo-sure">${D.sure} sn</span></div></div>`;
      const b = ana(); if (b) { b.textContent = 'Çözümle'; b.disabled = true; }
      return;
    }
    const T = D.T;
    const satir = (n, i) => `<div class="fo-satir${n.onay ? '' : ' kapali'}"><label class="secim"><input type="checkbox" data-fn="onay" data-i="${i}"${n.onay ? ' checked' : ''}><span class="gizle">Ekle</span></label>
      <select data-fn="tip" data-i="${i}" aria-label="Nesne türü">${KATALOG_SEC().map(([k, a]) => `<option value="${k}"${k === n.tip ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select>
      <input type="number" data-fn="adet" data-i="${i}" min="1" max="12" value="${n.adet}" aria-label="Adet">
      <select data-fn="duvar" data-i="${i}" aria-label="Konum">${Object.entries(DUVAR_AD).map(([k, a]) => `<option value="${k}"${k === n.duvar ? ' selected' : ''}>${a}</option>`).join('')}</select>
      ${n.not ? `<small>${esc(n.not)}</small>` : ''}</div>`;
    kap.innerHTML = `<div class="fo-izgara">
      <div class="fo-sol"><div class="fo-serit kucuk">${fotoSerit()}</div><canvas id="fo-plan" role="img" aria-label="Ortamın plan önizlemesi"></canvas><p class="not" id="fo-say"></p>
        ${T.aciklama ? `<p class="not">${esc(T.aciklama)}</p>` : ''}</div>
      <div class="fo-sag">
        ${T.insan ? '<p class="fo-uyari" role="alert">Fotoğrafta insan görülmektedir. Kişiler çözümlenmez ve ortama eklenmez. Fotoğrafı başkalarıyla paylaşmadan önce kişilerin iznini alınız.</p>' : ''}
        <div class="fo-oda"><label class="alan"><span>Oda türü</span><select data-fo="tur">${VS.SABLON_GRUP.map(([g, gad]) => `<optgroup label="${esc(gad)}">${VS.ORTAM_SIRA.filter(k => VS.SABLONLAR[k].grup === g).map(k => `<option value="${k}"${k === T.oda.tur ? ' selected' : ''}>${esc(VS.SABLONLAR[k].ad)}</option>`).join('')}</optgroup>`).join('')}</select></label>
          <label class="alan"><span>Genişlik (m)</span><input type="number" data-fo="gen" min="2.5" max="${EN_GEN}" step="0.5" value="${T.oda.gen}"></label>
          <label class="alan"><span>Derinlik (m)</span><input type="number" data-fo="der" min="2.5" max="${EN_DER}" step="0.5" value="${T.oda.der}"></label>
          <label class="alan"><span>Zemin</span><input type="color" data-fo="zemin" value="${T.oda.zemin}"></label>
          <label class="alan"><span>Duvar</span><input type="color" data-fo="duvar" value="${T.oda.duvar}"></label>
          </div><div class="fo-kaplama">${['duvar', 'zemin', 'tavan'].map(a => `<label class="alan"><span>${{duvar: 'Duvar kaplaması', zemin: 'Zemin kaplaması', tavan: 'Tavan'}[a]}</span><select data-fo="${a}Tur">${Object.entries(VS.KAPLAMA[a]).map(([k, x]) => `<option value="${k}"${k === T.oda[a + 'Tur'] ? ' selected' : ''}>${esc(x.ad)}</option>`).join('')}</select></label>`).join('')}
          <label class="alan"><span>Cam bölme</span><select data-fo="camDuvar">${[['', 'Yok']].concat(DUVAR.map(d => [d, DUVAR_AD[d]])).map(([k, a]) => `<option value="${k}"${k === (T.oda.camDuvar || '') ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select></label></div>
        <div class="fo-liste-bas"><b>Bulunan nesneler</b><span>${T.nesneler.length ? 'Eklemek istemediğiniz nesnelerin işaretini kaldırınız; türünü, adedini ve konumunu düzeltebilirsiniz.' : 'Fotoğrafta katalogla eşleşen nesne bulunamadı.'}</span></div>
        <div class="fo-liste">${T.nesneler.map(satir).join('')}</div>
        <button type="button" class="d kucuk" data-fo="nesne-ekle">Nesne ekle</button>
        ${T.disari.length ? `<p class="not">Katalogda karşılığı bulunmayanlar: ${esc(T.disari.join(', '))}. Bu nesneleri 3B nesne atölyesinde oluşturabilirsiniz.</p>` : ''}
        ${hedef === 'mevcut' ? '<p class="not">Oda ve nesneler değiştirilir. Karakterler ve ipucu nesneleri korunur; yeni odadaki en yakın boş yere taşınır.</p>' : ''}
      </div></div>`;
    const b = ana(); if (b) { b.textContent = etiket; b.disabled = false; }
    requestAnimationFrame(onizle);
  }
  async function cozumle() {
    D.durum = 'cozum'; D.sure = 0; ciz();
    D.ic = new AbortController();
    D.saat = setInterval(() => { D.sure++; const s = kap.querySelector('#fo-sure'); if (s) s.textContent = D.sure >= 60 ? Math.floor(D.sure / 60) + ' dk ' + String(D.sure % 60).padStart(2, '0') + ' sn' : D.sure + ' sn'; }, 1000);
    try {
      const j = await VS.hazirla.sor(istem(D.fotolar.length), {gorseller: D.fotolar, kaynak, ic: D.ic, tier: 'default', yeni: true, enCok: 1600});
      D.T = taslakAl(j);
      D.durum = 'onay';
    } catch (e) {
      D.durum = 'hata'; D.hata = hataMetni(e);
    } finally { clearInterval(D.saat); D.ic = null; }
    if (!$('#modal').hidden && $('#modal-govde').contains(kap)) ciz();
  }
  kap.addEventListener('change', async e => {
    const g = e.target;
    if (g.type === 'file') {
      const l = [...(g.files || [])].slice(0, EN_COK_FOTO - D.fotolar.length);
      for (const f of l) { try { D.fotolar.push(await kucult(f)); } catch (x) { VS.tost('Bu dosya görüntü olarak açılamadı.'); } }
      if (D.durum === 'hata') D.durum = 'sec';
      ciz();
      return;
    }
    if (!D.T) return;
    if (g.dataset.fo) {
      const a = g.dataset.fo;
      if (a === 'gen') D.T.oda.gen = metre(g.value, EN_GEN, D.T.oda.gen);
      else if (a === 'der') D.T.oda.der = metre(g.value, EN_DER, D.T.oda.der);
      else if (a === 'zemin' || a === 'duvar') D.T.oda[a] = renk(g.value) || D.T.oda[a];
      else if (a === 'tur') D.T.oda.tur = g.value;
      else if (/^(duvar|zemin|tavan)Tur$/.test(a)) { if (VS.KAPLAMA[a.slice(0, -3)][g.value]) D.T.oda[a] = g.value; }
      else if (a === 'camDuvar') D.T.oda.camDuvar = DUVAR.includes(g.value) ? g.value : '';
      onizle();
      return;
    }
    const n = D.T.nesneler[Number(g.dataset.i)];
    if (!n) return;
    const a = g.dataset.fn;
    if (a === 'onay') { n.onay = g.checked; g.closest('.fo-satir').classList.toggle('kapali', !n.onay); }
    else if (a === 'tip') n.tip = g.value;
    else if (a === 'adet') n.adet = Math.round(sayi(g.value, 1, 12, n.adet));
    else if (a === 'duvar') n.duvar = g.value;
    onizle();
  });
  kap.addEventListener('click', e => {
    const b = e.target.closest('[data-fo]');
    if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT') return;
    if (b.dataset.fo === 'sil') { D.fotolar.splice(Number(b.dataset.i), 1); ciz(); }
    else if (b.dataset.fo === 'nesne-ekle' && D.T) { D.T.nesneler.push({tip: 'sandalye', adet: 1, x: 0.5, y: 0.5, duvar: 'yok', not: '', onay: true}); ciz(); const l = kap.querySelectorAll('.fo-satir select[data-fn="tip"]'); if (l.length) l[l.length - 1].focus(); }
  });
  const acik = VS.modal({baslik: 'Fotoğraftan ortam', govde: kap, genis: true, dugmeler: [{ad: 'Vazgeç'}, {ad: 'Çözümle', tur: 'ana', fn: () => {
    if (D.durum === 'sec' || D.durum === 'hata') { if (D.fotolar.length) cozumle(); return false; }
    if (D.durum === 'cozum') return false;
    return true;
  }}]});
  ciz();
  const sonuc = await acik.finally(() => { if (D.ic) D.ic.abort(); clearInterval(D.saat); });
  if (sonuc !== 1 || !D.T) return;
  const T = JSON.parse(JSON.stringify(D.T));
  if (bitti) { bitti(T); return; }
  if (hedef === 'mevcut') {
    VS.kayitNoktasi();
    F.uygula(T, VS.st.vaka);
    VS.st.sec = null;
    VS.degisti('hepsi'); if (VS.planSigdir) VS.planSigdir();
    VS.tost('Ortam fotoğraftan oluşturuldu. Nesneleri planda düzenleyebilirsiniz.');
    return;
  }
  if (!await VS.onay('Yeni olay açılsın mı?', 'Üzerinde çalıştığınız olayın yerine fotoğraftan oluşturulan ortam açılacaktır. Önceki olayı korumak için önce Dosya menüsünden kaydediniz.', 'Yeni olay')) return;
  const v = F.vakaKur(T);
  v.meta.ad = 'Fotoğraftan oluşturulan ortam';
  v.meta.ortam = T.oda.tur;
  VS.vakaKur(v);
  VS.st.sol = 'nesne'; VS.st.sag = 'vaka';
  VS.modSec('tasarla');
  VS.tost('Ortam fotoğraftan oluşturuldu. Karakterleri ve gizli bilgileri ekleyerek olayı tamamlayınız.', 5000);
};
}
