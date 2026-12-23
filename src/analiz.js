/* ODAK: çözümleme. Öğrenci raporlarından bilimsel temelli göstergeler üretir: klasik test kuramına göre madde
   çözümlemesi ve KR-20 güvenirliği, MITI ölçütlerine dayanan iletişim göstergeleri, Kendall tau ile uygulama sırası,
   süreç ölçüleri, öğrenme eğrisi ve PEARLS çerçevesinde çözümleme soruları. Hesap işlevleri saftır; node ile sınanır. */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
const Z = VS.analiz = {};

/* ---------- Temel istatistik ---------- */
const topla = a => a.reduce((x, y) => x + y, 0);
const ort = a => a.length ? topla(a) / a.length : null;
const varyans = (a, orneklem = true) => { if (a.length < 2) return 0; const m = ort(a); return topla(a.map(x => (x - m) ** 2)) / (a.length - (orneklem ? 1 : 0)); };
const ss = (a, orneklem = true) => Math.sqrt(varyans(a, orneklem));
const sirali = a => a.slice().sort((x, y) => x - y);
const yuzdelik = (a, p) => { const s = sirali(a); if (!s.length) return null; const i = (s.length - 1) * p, l = Math.floor(i), u = Math.ceil(i); return s[l] + (s[u] - s[l]) * (i - l); };
const pearson = (x, y) => {
  if (x.length !== y.length || x.length < 3) return null;
  const mx = ort(x), my = ort(y);
  let a = 0, b = 0, c = 0;
  for (let i = 0; i < x.length; i++) { const dx = x[i] - mx, dy = y[i] - my; a += dx * dy; b += dx * dx; c += dy * dy; }
  return b && c ? a / Math.sqrt(b * c) : null;
};
const sayi = x => typeof x === 'number' && isFinite(x);
Z.ort = ort; Z.ss = ss; Z.yuzdelik = yuzdelik; Z.pearson = pearson;
Z.betimsel = a => {
  const l = a.filter(sayi);
  if (!l.length) return {n: 0};
  return {n: l.length, ort: ort(l), ss: ss(l), medyan: yuzdelik(l, 0.5), q1: yuzdelik(l, 0.25), q3: yuzdelik(l, 0.75), min: Math.min(...l), max: Math.max(...l)};
};
Z.histogram = (a, alt = 0, ust = 100, adim = 10) => {
  const n = Math.ceil((ust - alt) / adim), kutu = Array.from({length: n}, (_, i) => ({alt: alt + i * adim, ust: alt + (i + 1) * adim, n: 0}));
  for (const x of a.filter(sayi)) kutu[Math.min(n - 1, Math.max(0, Math.floor((x - alt) / adim)))].n++;
  return kutu;
};

/* Kendall tau-b: iki sıralamanın uyumu (Kendall, 1938), eşit sıralar için düzeltilmiş biçim (Kendall, 1945). Değerler eşit uzunlukta sayı dizileridir. */
Z.kendall = (x, y) => {
  const n = x.length;
  if (n < 2 || y.length !== n) return null;
  let uy = 0, ters = 0, bx = 0, by = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = Math.sign(x[i] - x[j]), b = Math.sign(y[i] - y[j]);
    if (!a && !b) continue;
    if (!a) { bx++; continue; }
    if (!b) { by++; continue; }
    if (a === b) uy++; else ters++;
  }
  const pay = uy - ters, payda = Math.sqrt((uy + ters + bx) * (uy + ters + by));
  return payda ? pay / payda : null;
};

/* ---------- Rapordan maddeler: her biri iki değerli (1: sağlandı) ---------- */
Z.maddeler = r => {
  const l = [];
  for (const b of r.bilgiler || []) l.push({anahtar: 'b:' + b.kim + ':' + (b.id || b.baslik), ad: b.baslik, tur: 'Bilgi', kim: b.kim, deger: b.acildi ? 1 : 0});
  for (const i of r.ipuclari || []) l.push({anahtar: 'i:' + (i.id || i.ad), ad: i.ad, tur: 'İpucu', deger: i.bulundu ? 1 : 0});
  for (const u of r.uygulama || []) for (const a of u.adimlar || []) {
    if (a.tur === 'beklenen') l.push({anahtar: 'a:' + u.kim + ':' + a.id, ad: a.ad, tur: 'Adım', kim: u.ad, deger: a.yapildi ? 1 : 0});
    else if (a.tur === 'kacinilmali') l.push({anahtar: 'k:' + u.kim + ':' + a.id, ad: 'Kaçınma: ' + a.ad, tur: 'Kaçınma', kim: u.ad, deger: a.yapildi ? 0 : 1});
  }
  for (const g of r.gorevler || []) l.push({anahtar: 'g:' + g.id, ad: g.ad, tur: 'Görev', deger: g.tamam ? 1 : 0});
  const y = r.yaklasim;
  if (y) for (const a of y.adimlar || []) l.push({anahtar: 'y:' + y.id + ':' + a.id, ad: (a.olumsuz ? 'Kaçınma: ' : '') + a.ad, tur: 'Yaklaşım adımı', deger: a.tamam ? 1 : 0});
  return l;
};

/* Madde çözümlemesi: güçlük (p), üst ve alt %27 gruplarına göre ayırt edicilik (D; Kelley, 1939),
   düzeltilmiş madde-toplam korelasyonu ve KR-20 güvenirliği (Kuder ve Richardson, 1937). */
Z.maddeCozumle = raporlar => {
  const satirlar = raporlar.map(r => Object.fromEntries(Z.maddeler(r).map(m => [m.anahtar, m])));
  const tanim = new Map();
  satirlar.forEach(s => Object.values(s).forEach(m => { if (!tanim.has(m.anahtar)) tanim.set(m.anahtar, m); }));
  const anahtarlar = [...tanim.keys()].filter(a => satirlar.every(s => s[a]));
  const n = satirlar.length, k = anahtarlar.length;
  const X = satirlar.map(s => anahtarlar.map(a => s[a].deger));
  const T = X.map(x => topla(x));
  const yontem = n >= 10 ? 'yuzde27' : 'yari';
  const g = Math.max(1, yontem === 'yuzde27' ? Math.round(n * 0.27) : Math.floor(n / 2));
  const sira = T.map((t, i) => [t, i]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const ust = sira.slice(0, g), alt = sira.slice(-g);
  const liste = anahtarlar.map((a, j) => {
    const sutun = X.map(x => x[j]), p = ort(sutun);
    const D = n >= 4 ? ort(ust.map(i => X[i][j])) - ort(alt.map(i => X[i][j])) : null;
    const r = pearson(sutun, T.map((t, i) => t - X[i][j]));
    const m = tanim.get(a);
    return {anahtar: a, ad: m.ad, tur: m.tur, kim: m.kim || '', n, p, D, r, yorum: Z.maddeYorum(p, D)};
  });
  const vT = varyans(T, false), pq = topla(liste.map(m => m.p * (1 - m.p)));
  const kr20 = k > 1 && vT > 0 ? (k / (k - 1)) * (1 - pq / vT) : null;
  return {n, k, liste, kr20, yontem, grup: g, toplamlar: T};
};
/* Ebel ve Frisbie (1991) ölçütleri: D >= 0,40 çok iyi; 0,30-0,39 iyi; 0,20-0,29 gözden geçirilmeli; < 0,20 zayıf */
Z.maddeYorum = (p, D) => {
  if (p === 1) return {ton: 'orta', metin: 'Herkes sağladı; ayırt etmez'};
  if (p === 0) return {ton: 'kotu', metin: 'Kimse sağlayamadı; ipucu ya da eşik gözden geçirilmeli'};
  if (D === null) return {ton: '', metin: 'Ayırt edicilik için en az 4 deneme gerekir'};
  if (D < 0) return {ton: 'kotu', metin: 'Ters işliyor; başarılı öğrenciler daha az sağlamış'};
  if (D < 0.2) return {ton: 'kotu', metin: 'Zayıf ayırt edici'};
  if (D < 0.3) return {ton: 'orta', metin: 'Sınırda; gözden geçirilmeli'};
  if (D < 0.4) return {ton: 'iyi', metin: 'İyi ayırt edici'};
  return {ton: 'iyi', metin: 'Çok iyi ayırt edici'};
};
Z.kr20Yorum = k => k === null ? 'Hesaplanamadı (en az iki madde ve puan farklılığı gerekir)' : k >= 0.9 ? 'Yüksek; yüksek riskli ölçmeler için de yeterli' : k >= 0.8 ? 'İyi' : k >= 0.7 ? 'Kabul edilebilir (biçimlendirici ölçme için)' : k >= 0.5 ? 'Düşük; maddeler farklı yapıları ölçüyor olabilir' : 'Çok düşük';

/* ---------- İletişim: MITI ölçütlerine dayanan göstergeler ----------
   Yansıtma/soru oranı (MITI 4.2.1: 1 yeterli, 2 iyi) ve açık soru yüzdesi (MITI 3.1.1: %50 başlangıç, %70 yetkin).
   Kodlama durum motorunun kural tabanlı davranış kodlarına dayanır; insan kodlayıcının MITI puanlamasının yerini tutmaz. */
Z.iletisim = r => {
  const s = r.davranislar;
  if (!s) return null;
  const soru = (s.acik_soru || 0) + (s.kapali_soru || 0) + (s.suclayici_soru || 0), yans = (s.empati || 0) + (s.ozet || 0);
  const uyumsuz = (s.yargi || 0) + (s.suclayici_soru || 0) + (s.erken_tavsiye || 0);
  const RQ = soru ? yans / soru : null, acik = soru ? (s.acik_soru || 0) / soru : null;
  return {soru, yansitma: yans, RQ, acik, uyumsuz, onay: s.onay || 0, tur: (r.dokum || []).length,
    rqDuzey: RQ === null ? null : RQ >= 2 ? 'iyi' : RQ >= 1 ? 'yeterli' : 'gelistir', acikDuzey: acik === null ? null : acik >= 0.7 ? 'iyi' : acik >= 0.5 ? 'yeterli' : 'gelistir'};
};

/* ---------- Uygulama sırası ---------- */
Z.siraUyumu = r => (r.uygulama || []).map(u => {
  const l = (u.adimlar || []).filter(a => a.tur === 'beklenen' && a.yapildi && Number(a.sira) > 0 && a.kacinci);
  return {kim: u.ad, n: l.length, tau: l.length >= 2 ? Z.kendall(l.map(a => Number(a.sira)), l.map(a => a.kacinci)) : null, kapsama: u.kapsama, hata: (u.hata || []).length};
});

/* ---------- Süreç ölçüleri ---------- */
Z.surec = r => {
  const d = r.dokum || [], sure = Number(r.sureSn) || (d.length ? d[d.length - 1].saniye : 0);
  const acilan = (r.bilgiler || []).filter(b => b.acildi && b.tur);
  const ilk = acilan.length ? Math.min(...acilan.map(b => (d[b.tur - 1] || {}).saniye ?? Infinity)) : null;
  const eslesmeyen = d.filter(x => x.eslesme === 'eslesmedi').length;
  return {sure, tur: d.length, dakikadaTur: sure > 0 && d.length ? d.length / (sure / 60) : null, ilkBilgiSn: isFinite(ilk) ? ilk : null,
    ipucu: topla((r.rehberlik || []).map(x => x.kullanilan || 0)), eslesmeyenOran: d.length ? eslesmeyen / d.length : null};
};

/* ---------- Topluca çözümleme ----------
   denemeler: [{rapor, ogrenci (kimlik ya da ad), zaman, puan, platform}] */
Z.cozumle = denemeler => {
  const l = denemeler.filter(x => x && x.rapor);
  const puan = l.map(x => sayi(x.puan) ? x.puan : ((x.rapor.puan || {}).toplam));
  const raporlar = l.map(x => x.rapor);
  const sonuc = {n: l.length, betimsel: Z.betimsel(puan), histogram: Z.histogram(puan.filter(sayi)), puanVar: puan.some(sayi)};
  sonuc.madde = Z.maddeCozumle(raporlar);
  const il = raporlar.map(Z.iletisim).filter(x => x && x.soru + x.yansitma > 0);
  const dagil = (alan, ad) => ({gelistir: il.filter(x => x[alan] === 'gelistir').length, yeterli: il.filter(x => x[alan] === 'yeterli').length, iyi: il.filter(x => x[alan] === 'iyi').length, ad});
  sonuc.iletisim = il.length ? {n: il.length, RQ: Z.betimsel(il.map(x => x.RQ).filter(sayi)), acik: Z.betimsel(il.map(x => x.acik).filter(sayi)), uyumsuz: Z.betimsel(il.map(x => x.uyumsuz)),
    rq: dagil('rqDuzey'), ac: dagil('acikDuzey')} : null;
  const sira = raporlar.flatMap(Z.siraUyumu).filter(x => sayi(x.tau));
  sonuc.sira = sira.length ? {n: sira.length, tau: Z.betimsel(sira.map(x => x.tau))} : null;
  const su = raporlar.map(Z.surec);
  sonuc.surec = {sure: Z.betimsel(su.map(x => x.sure).filter(x => x > 0)), tur: Z.betimsel(su.map(x => x.tur).filter(x => x > 0)), dakikadaTur: Z.betimsel(su.map(x => x.dakikadaTur).filter(sayi)),
    ilkBilgi: Z.betimsel(su.map(x => x.ilkBilgiSn).filter(sayi)), ipucu: Z.betimsel(su.map(x => x.ipucu)), eslesmeyen: Z.betimsel(su.map(x => x.eslesmeyenOran).filter(sayi))};
  const ipucuPuan = l.map((x, i) => [su[i].ipucu, puan[i]]).filter(([a, b]) => sayi(a) && sayi(b));
  sonuc.surec.ipucuPuanR = ipucuPuan.length >= 5 && ipucuPuan.some(x => x[0]) ? pearson(ipucuPuan.map(x => x[0]), ipucuPuan.map(x => x[1])) : null;
  /* Öğrenme eğrisi: aynı öğrencinin ilk ve son denemesi; eşli fark ve Cohen dz (Cohen, 1988) */
  const ogr = new Map();
  l.forEach((x, i) => { if (!sayi(puan[i]) || x.ogrenci == null) return; const a = ogr.get(x.ogrenci) || []; a.push({z: x.zaman || i, p: puan[i]}); ogr.set(x.ogrenci, a); });
  const fark = [...ogr.values()].filter(a => a.length > 1).map(a => { a.sort((x, y) => x.z - y.z); return [a[0].p, a[a.length - 1].p]; });
  if (fark.length) {
    const df = fark.map(([a, b]) => b - a), s = ss(df);
    sonuc.ogrenme = {n: fark.length, ilk: ort(fark.map(x => x[0])), son: ort(fark.map(x => x[1])), fark: ort(df), ss: s, dz: s > 0 ? ort(df) / s : null, artan: df.filter(x => x > 0).length};
  }
  const cihaz = new Map();
  l.forEach((x, i) => { const k = x.platform || x.rapor.platform || 'belirsiz'; const a = cihaz.get(k) || []; if (sayi(puan[i])) a.push(puan[i]); cihaz.set(k, a); });
  sonuc.cihaz = [...cihaz.entries()].map(([k, a]) => ({cihaz: k, n: a.length, ort: ort(a)})).filter(x => x.n);
  /* Motorun anlamlandıramadığı ifadelerde sık geçen sözcükler: olayın anahtar sözcüklerini geliştirmek için */
  const DUR = new Set('bir bu şu ve ile için gibi daha çok mi mı mu mü ne neden nasıl var yok ama ben sen siz biz onu bunu şunu kadar olan oldu olarak çünkü hiç her şey mısınız misiniz musunuz müsünüz mısın misin musun müsün değil'.split(' '));
  const sik = new Map();
  raporlar.forEach(r => (r.dokum || []).filter(x => x.eslesme === 'eslesmedi').forEach(x => String(x.soylenen || '').toLocaleLowerCase('tr-TR').split(/[^a-zçğıöşüâîû]+/).filter(w => w.length > 3 && !DUR.has(w)).forEach(w => {
    const kok = w.slice(0, 6); sik.set(kok, (sik.get(kok) || 0) + 1);
  })));
  sonuc.kapsam = {sozcuk: [...sik.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)};
  return sonuc;
};

/* ---------- PEARLS çerçevesinde çözümleme soruları (Eppich ve Cheng, 2015) ----------
   Çözümleme aşamasındaki sorular savunma-sorgulama (advocacy-inquiry) kalıbıyla kurulur (Rudolph vd., 2006). */
const virgul = x => { const v = String(Math.round(x * 100) / 100); return VS.ondalikVirgul && !VS.ondalikVirgul() ? v : v.replace('.', ','); };
Z.pearls = r => {
  const il = Z.iletisim(r), sira = Z.siraUyumu(r), su = Z.surec(r), t = (m, p) => (VS.t ? VS.t(m, p) : m);
  const cozum = [];
  if (il && il.soru >= 3 && il.RQ !== null && il.RQ < 1) cozum.push(t('Görüşmede {s} soru sordunuz, {y} kez yansıtma yaptınız (yansıtma/soru oranı {o}). Karşınızdakine anlaşıldığını hissettirmek için o anlarda ne söyleyebilirdiniz?', {s: il.soru, y: il.yansitma, o: virgul(il.RQ)}));
  if (il && il.acik !== null && il.acik < 0.5) cozum.push(t('Sorularınızın %{n} kadarı açık uçluydu. Kapalı sorulara yöneldiğiniz anlarda neyi öğrenmeye çalışıyordunuz?', {n: Math.round(il.acik * 100)}));
  if (il && il.uyumsuz) cozum.push(t('Görüşmede yargılayıcı ya da suçlayıcı algılanabilecek {n} ifade vardı. O anda karşınızdaki kişinin ne hissetmiş olabileceğini nasıl değerlendirirsiniz?', {n: il.uyumsuz}));
  for (const b of (r.bilgiler || []).filter(x => !x.acildi).slice(0, 2)) cozum.push(t('"{ad}" bilgisi açığa çıkmadı. Sizi bu bilgiye hangi ipucu ya da soru götürebilirdi?', {ad: b.baslik}));
  for (const s of sira.filter(x => x.tau !== null && x.tau < 0.8)) cozum.push(t('{ad} için uygulama sıranız beklenen sırayla tam örtüşmedi (Kendall tau {tau}). Adımları hangi önceliğe göre sıraladığınızı anlatır mısınız?', {ad: s.kim, tau: virgul(s.tau)}));
  for (const u of r.uygulama || []) for (const a of (u.adimlar || []).filter(x => x.tur === 'kacinilmali' && x.yapildi)) cozum.push(t('"{ad}" uygulandı. Bu kararı verirken neleri göz önünde bulundurdunuz?', {ad: a.ad}));
  for (const u of r.uygulama || []) { const at = (u.adimlar || []).filter(x => x.tur === 'beklenen' && !x.yapildi); if (at.length) cozum.push(t('{ad} için {l} uygulanmadı. Bu adımları atlamanızın nedeni neydi?', {ad: u.ad, l: at.map(x => '"' + x.ad + '"').slice(0, 3).join(', ')})); }
  if (su.ipucu) cozum.push(t('Rehberden {n} ipucu aldınız. Hangi noktada takıldığınızı fark ettiniz?', {n: su.ipucu}));
  for (const g of (r.gorevler || []).filter(x => !x.tamam).slice(0, 2)) cozum.push(t('"{ad}" görevi tamamlanmadı. Bir dahaki sefere bu görev için ne yapardınız?', {ad: g.ad}));
  /* Pedagojik yaklaşım: atlanan adımlar, sıra ve öğretim elemanının yaklaşım için seçtiği sorular öne alınır */
  const yk = [], Y = r.yaklasim;
  if (Y) {
    for (const a of (Y.adimlar || []).filter(x => !x.olumsuz && !x.hedef && !x.tamam).slice(0, 2)) yk.push(t('"{ad}" adımı uygulanmadı. Bu adımı görüşmenin hangi anında uygulayabilirdiniz?', {ad: a.ad}));
    if ((Y.ters || []).length) yk.push(t('"{a}" adımını "{b}" adımından önce uyguladınız. Bu sıralamanın görüşmeye etkisi ne oldu?', {a: Y.ters[0].once, b: Y.ters[0].sonra}));
    for (const q of (Y.sorular || []).slice(0, 3)) yk.push(q);
  }
  if (!cozum.length && !yk.length) cozum.push(t('Olayda beklenen adımların büyük bölümünü karşıladınız. Sizce sonucu en çok hangi kararınız belirledi?'));
  return {
    tepki: [t('Bu olayı yaşarken neler hissettiniz?'), t('Olayın sizin için en zorlayıcı anı hangisiydi?')],
    betimleme: [t('Olayın ana sorununu kendi sözlerinizle kısaca özetler misiniz?')],
    cozumleme: yk.concat(cozum).slice(0, Math.max(6, yk.length + 2)),
    ozet: [t('Bu olaydan sonraki uygulamanıza taşıyacağınız iki şey nedir?')]
  };
};

/* ---------- Rapor nesnesi: oyunun sonucundan kalıcı rapor verisi ---------- */
VS.raporNesnesi = R => {
  const r = R.r, adlar = Object.fromEntries(R.vaka.karakterler.map(k => [k.id, k.ad]));
  return {
    olay: {ad: R.vaka.meta.ad, alan: R.vaka.meta.alan, ogrenciRolu: R.vaka.meta.ogrenciRolu, kimlik: R.vaka.kimlik, tur: R.vaka.meta.tur || 'ders', altTur: R.vaka.meta.altTur || '', degerlendirme: r.mod || 'puanli'},
    uygulama: r.uygulama || [], rehberlik: r.rehber || [], gorevler: r.gorev || [], konular: r.konular || [], nesneKullanimi: r.nesne || [],
    ogrenci: R.ogrenci || '', tarih: new Date(R.tarih).toISOString(), sureSn: Math.round(R.sure / 1000),
    yaklasim: r.yaklasim ? Object.assign({}, r.yaklasim, {sorular: ((R.vaka.meta && R.vaka.meta.yaklasim) || {}).sorular || []}) : null,
    puan: r.puan, akis: R.akis || null, sonuc: R.sonuc || '', platform: R.platform || '', iletisimParcalari: r.parca, davranislar: r.say, bilgiler: r.bilgiler, ipuclari: r.ipuc, oneriler: r.oneriler,
    cozum: r.cozum ? {ozet: r.cozum.ozet, odaklar: r.cozum.odaklar.map(o => ({ad: o.ad, ulasildi: o.tamam}))} : null,
    oneriDestegi: R.oneri || null,
    yorumDestegi: R.yorum || null,
    olcutler: (r.olcutler || []).map(o => ({olcut: o.id, ad: o.ad, oran: Math.round(o.oran * 100)})),
    gostergeler: (r.gostergeler || []).map(g => ({karakter: g.karAd, ad: g.ad, tur: g.gtur, baslangic: g.bas, son: g.son, iyiYon: g.iyi, hedef: g.hedef, hedefeUlasti: g.oran === null ? null : g.oran === 1})),
    olcekler: (r.olcekler || []).map(o => ({ad: o.ad, cerceve: o.cerceve, baslangic: o.bas, son: o.son, enDusuk: o.enAz, enYuksek: o.enCok, dilim: o.dilim ? o.dilim.ad : '',
      etkiler: o.katki.map(k => ({etiket: k.etiket, deger: k.deger})), seyir: o.gecmis.map(g => ({saniye: Math.round(g.zaman / 1000), tur: g.tur, deger: g.deger}))})),
    gecmis: Object.fromEntries(Object.entries(r.gecmis).map(([id, g]) => [g.ad, g.veri])),
    dokum: r.kayit.map(k => ({tur: k.sira, saniye: Math.round(k.zaman / 1000), kime: adlar[k.kime], soylenen: k.metin, davranislar: k.kod, guvenDegisimi: k.dg, gerginlikDegisimi: k.dr,
      yanit: k.satirlar.map(s => ({kim: adlar[s.kim], tur: s.tur, metin: s.metin})), acilanBilgi: k.acilan, eslesme: k.eslesme || '', eylem: !!k.eylem, ...(k.oneri ? {oneri: true} : {}), ...(k.yorum ? {yorum: k.yorum.kaynak} : {})}))
  };
};

/* ---------- Sentetik sınıf: olay öğrencilere verilmeden önce pilot uygulama ----------
   Her sentetik öğrencinin bir beceri düzeyi (θ ~ N(0,1)) vardır. Açık soru, yansıtma, ipucu inceleme, beklenen
   adımları uygulama ve doğru sıralama olasılıkları θ ile artar; yargılayıcı ifade, kaçınılması gereken eylem ve
   ipucu isteme olasılıkları θ ile azalır. Sonuçlar gerçek öğrenci verisi değildir; maddelerin işleyişini kestirmek içindir. */
const tohumlu = t => () => { t |= 0; t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const lojistik = x => 1 / (1 + Math.exp(-x));
Z.sentetikSinif = (vaka, {n = 30, tohum = 7} = {}) => {
  const rnd = tohumlu(tohum);
  const normal = () => { let u = 0, w = 0; while (!u) u = rnd(); while (!w) w = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); };
  const olas = x => rnd() < lojistik(x);
  const ilk = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean)[0] || 'bu konu';
  const tur = c => VS.etmenTuru(c);
  const out = [];
  for (let i = 0; i < n; i++) {
    const th = normal(), v = JSON.parse(JSON.stringify(vaka)), m = new VS.Motor(v);
    const dil = m.dil || 'tr', rol0 = String(v.meta.ogrenciRolu || VS.varsayilanRol(dil)), rol = dil === 'de' ? rol0 : rol0.toLocaleLowerCase((VS.DILLER[dil] || VS.DILLER.tr).yerel), kendisi = v.meta.konum === 'kendisi';
    const ipuclari = (v.nesneler || []).filter(x => x.ipucu && x.ipucu.acik), bulunan = ipuclari.filter(() => olas(th + 0.4));
    bulunan.forEach(x => m.ipucuBul(x.id));
    for (const c of v.karakterler.filter(k => tur(k) === 'muhatap')) {
      const cu = (kod, k) => VS.sentetikCumle(dil, kod, k, rol, c.uslup === 'genc');
      m.tanis(c.id);
      const soz = [];
      if (olas(th + 0.9)) soz.push(kendisi ? cu('tanisma_kendisi') : cu('tanisma'));
      if (!kendisi && olas(th - 0.2)) soz.push(cu('gizlilik'));
      for (const t of c.konular || []) {
        soz.push(olas(th + 0.2) ? cu('konu_acik2', ilk(t.anahtar)) : cu('konu_kapali', ilk(t.anahtar)));
        if (!kendisi && olas(th - 0.3)) soz.push(cu('empati'));
        if (!kendisi && olas(-th - 1.8)) soz.push(cu('yargi'));
      }
      for (const b of c.bilgiler || []) {
        const ip = (b.ipucu || []).map(id => bulunan.find(x => x.id === id)).find(Boolean);
        if (ip && olas(th + 0.2)) soz.push(cu('ipucu', ilk(ip.ipucu.anahtar)));
        const ornek = String(b.ornek || '').split('\n').map(x => x.trim()).filter(Boolean);
        if (olas(th + 0.4)) soz.push(ornek.length && rnd() < 0.5 ? ornek[Math.floor(rnd() * ornek.length)] : cu('bilgi_acik', ilk(b.anahtar)));
        if (!kendisi && olas(th - 0.6)) soz.push(cu('onay'));
        if (!kendisi && olas(-th - 1.2)) soz.push(cu('suclama', ilk(b.anahtar)));
      }
      for (const b of c.bilgiler || []) if (olas(th - 0.4)) soz.push(cu('geri_don', ilk(b.anahtar)));
      if (olas(th + 0.3)) soz.push(cu('kapanis'));
      for (const s of soz) m.isle(c.id, s);
    }
    for (const c of v.karakterler.filter(k => tur(k) === 'edilgen')) {
      const gurultu = 2.4 * (1 - lojistik(th));
      const secilen = (c.eylemler || []).filter(e => e.tur === 'beklenen' && olas(th + 1.3)).map(e => ({e, k: (Number(e.sira) || 0) + normal() * gurultu})).sort((a, b) => a.k - b.k).map(x => x.e);
      for (const e of (c.eylemler || []).filter(e => e.tur === 'kacinilmali')) if (olas(-th - 1.7)) secilen.splice(Math.floor(rnd() * (secilen.length + 1)), 0, e);
      for (const e of (c.eylemler || []).filter(e => e.tur === 'serbest')) if (rnd() < 0.3) secilen.splice(Math.floor(rnd() * (secilen.length + 1)), 0, e);
      secilen.forEach(e => m.uygula(c.id, e.id));
    }
    for (const n of v.nesneler || []) {
      const t = (v.ozelNesneler || []).find(o => o.id === n.tip), ey = ((t || {}).etkilesim || {}).eylemler || [];
      if (!ey.length) continue;
      const gurultu = 2.4 * (1 - lojistik(th));
      const secilen = ey.filter(e => e.beklenen && olas(th + 1.1)).map(e => ({e, k: (Number(e.sira) || 0) + normal() * gurultu})).sort((a, b) => a.k - b.k).map(x => x.e);
      for (const e of ey.filter(e => !e.beklenen)) if (rnd() < 0.3) secilen.splice(Math.floor(rnd() * (secilen.length + 1)), 0, e);
      secilen.forEach(e => m.nesneEylem(n.id, e.id));
    }
    for (const c of v.karakterler.filter(k => tur(k) === 'rehber')) for (let j = 0; j < ((c.rehber || {}).ipuclari || []).length; j++) if (olas(-th - 0.3)) m.ipucuIste(c.id);
    const elde = (v.nesneler || []).filter(x => x.tasinir && olas(th + 0.6)).map(x => x.id);
    const r = m.rapor({elde});
    let sn = 20 + rnd() * 30;
    const zaman = r.kayit.map(() => (sn += 12 + rnd() * 28));
    const rap = VS.raporNesnesi({r, vaka: v, ogrenci: 'Sentetik öğrenci ' + String(i + 1).padStart(2, '0'), tarih: Date.now(), sure: (sn + 30) * 1000, akis: null, sonuc: '',
      platform: ['masaustu', 'masaustu', 'mobil', 'vr'][Math.floor(rnd() * 4)]});
    rap.dokum.forEach((x, j) => { x.saniye = Math.round(zaman[j]); });
    rap.sentetik = {yetenek: Math.round(th * 100) / 100};
    out.push({rapor: rap, ogrenci: rap.ogrenci, puan: (r.puan || {}).toplam, platform: rap.platform, zaman: i});
  }
  return out;
};

/* ---------- Görünüm ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const v1 = (x, b = 1) => sayi(x) ? (Math.round(x * 10 ** b) / 10 ** b).toLocaleString(VS.yerel ? VS.yerel() : 'tr-TR', {minimumFractionDigits: b, maximumFractionDigits: b}) : '–';
const v2 = x => v1(x, 2);
const tt = (m, p) => (VS.t ? VS.t(m, p) : m);
const sure = sn => sayi(sn) ? (sn >= 60 ? tt('{d} dk {s} sn', {d: Math.floor(sn / 60), s: String(Math.round(sn % 60)).padStart(2, '0')}) : tt('{s} sn', {s: Math.round(sn)})) : '–';
/* Sütun grafiği: puan dağılımı (tek seri, 4px yuvarlak uç, 2px boşluk) */
function histogramSvg(kutu, gen = 560, yuk = 190) {
  const sol = 34, alt = 26, ust = 10, sag = 8, iw = gen - sol - sag, ih = yuk - alt - ust, enCok = Math.max(1, ...kutu.map(k => k.n));
  const adim = enCok <= 5 ? 1 : enCok <= 12 ? 2 : Math.ceil(enCok / 5);
  const bw = iw / kutu.length, cw = Math.min(24, bw - 2);
  let s = `<svg viewBox="0 0 ${gen} ${yuk}" role="img" aria-label="Puan dağılımı" class="az-grafik">`;
  for (let t = 0; t <= enCok; t += adim) { const y = ust + ih - t / enCok * ih; s += `<line x1="${sol}" x2="${gen - sag}" y1="${y}" y2="${y}" class="az-izgara"/><text x="${sol - 6}" y="${y + 4}" text-anchor="end" class="az-eksen">${t}</text>`; }
  kutu.forEach((k, i) => {
    const h = k.n / enCok * ih, x = sol + i * bw + (bw - cw) / 2, y = ust + ih - h, r = Math.min(4, h, cw / 2);
    if (k.n) s += `<path d="M${x},${ust + ih} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + cw - r},${y} Q${x + cw},${y} ${x + cw},${y + r} L${x + cw},${ust + ih} Z" class="az-cubuk"><title>${k.alt}-${k.ust} puan: ${k.n} deneme</title></path>`;
    if (i % 2 === 0) s += `<text x="${sol + i * bw}" y="${yuk - 8}" text-anchor="middle" class="az-eksen">${k.alt}</text>`;
  });
  return s + `<text x="${gen - sag}" y="${yuk - 8}" text-anchor="end" class="az-eksen">100</text></svg>`;
}
/* Madde haritası: yatay eksen güçlük (p), dikey eksen ayırt edicilik (D); Ebel ve Frisbie eşikleri kesikli çizgi */
function maddeSvg(liste, gen = 560, yuk = 280) {
  const sol = 56, alt = 48, ust = 12, sag = 70, iw = gen - sol - sag, ih = yuk - alt - ust, dMin = -0.4, dMax = 1;
  const X = p => sol + p * iw, Y = d => ust + (1 - (d - dMin) / (dMax - dMin)) * ih;
  let s = `<svg viewBox="0 0 ${gen} ${yuk}" role="img" aria-label="Madde haritası: güçlük ve ayırt edicilik" class="az-grafik">`;
  s += `<rect x="${X(0.3)}" y="${ust}" width="${X(0.7) - X(0.3)}" height="${ih}" class="az-bant"/>`;
  for (const d of [-0.4, 0, 0.4, 0.8]) s += `<line x1="${sol}" x2="${sol + iw}" y1="${Y(d)}" y2="${Y(d)}" class="az-izgara"/><text x="${sol - 6}" y="${Y(d) + 4}" text-anchor="end" class="az-eksen">${v1(d)}</text>`;
  for (const p of [0, 0.25, 0.5, 0.75, 1]) s += `<text x="${X(p)}" y="${ust + ih + 17}" text-anchor="middle" class="az-eksen">${v2(p)}</text>`;
  for (const [d, ad] of [[0.2, tt('sınırda')], [0.3, tt('iyi')], [0.4, tt('çok iyi')]]) s += `<line x1="${sol}" x2="${sol + iw}" y1="${Y(d)}" y2="${Y(d)}" class="az-esik"/><text x="${sol + iw + 6}" y="${Y(d) + 4}" class="az-eksen">${ad} ${v1(d)}</text>`;
  for (const m of liste.filter(x => sayi(x.D))) s += `<circle cx="${X(m.p)}" cy="${Y(Math.max(dMin, Math.min(dMax, m.D)))}" r="5" class="az-nokta"><title>${esc(tt('{ad} ({tur}): p {p}, D {d}', {ad: m.ad, tur: tt(m.tur), p: v2(m.p), d: v2(m.D)}))}</title></circle>`;
  s += `<text x="${sol + iw / 2}" y="${yuk - 6}" text-anchor="middle" class="az-eksen az-eksen-ad">Güçlük (p): sağlayan oranı</text>`;
  s += `<text transform="translate(13 ${ust + ih / 2}) rotate(-90)" text-anchor="middle" class="az-eksen az-eksen-ad">Ayırt edicilik (D)</text>`;
  return s + '</svg>';
}
/* Gösterge çubuğu: değer ve iki eşik (yeterli, iyi) */
function gostergeSvg(deger, enCok, esikler, bicim, gen = 520) {
  const sol = 4, sag = 4, iw = gen - sol - sag, X = x => sol + Math.max(0, Math.min(1, x / enCok)) * iw;
  let s = `<svg viewBox="0 0 ${gen} 46" class="az-grafik az-gosterge" role="img" aria-label="Gösterge">`;
  s += `<rect x="${sol}" y="12" width="${iw}" height="10" rx="5" class="az-iz"/>`;
  if (sayi(deger)) s += `<rect x="${sol}" y="12" width="${Math.max(2, X(deger) - sol)}" height="10" rx="5" class="az-cubuk"/>`;
  for (const [x, ad] of esikler) s += `<line x1="${X(x)}" x2="${X(x)}" y1="6" y2="28" class="az-esik"/><text x="${X(x)}" y="42" text-anchor="middle" class="az-eksen">${ad} ${bicim(x)}</text>`;
  return s + '</svg>';
}
const kutucuk = (ad, deger, alt = '') => `<div class="az-tile"><span>${esc(ad)}</span><b>${deger}</b>${alt ? `<small>${alt}</small>` : ''}</div>`;
const DUZEY = {gelistir: 'Geliştirilmeli', yeterli: 'Yeterli', iyi: 'İyi'};
const CIHAZ = {masaustu: 'Masaüstü', mobil: 'Telefon ve tablet', vr: 'Sanal gerçeklik', belirsiz: 'Belirtilmemiş'};
Z.KAYNAKLAR = [
  'Cohen, J. (1988). Statistical power analysis for the behavioral sciences (2nd ed.). Lawrence Erlbaum Associates.',
  'Ebel, R. L., & Frisbie, D. A. (1991). Essentials of educational measurement (5th ed.). Prentice Hall.',
  'Eppich, W., & Cheng, A. (2015). Promoting Excellence and Reflective Learning in Simulation (PEARLS): Development and rationale for a blended approach to health care simulation debriefing. Simulation in Healthcare, 10(2), 106-115.',
  'Kelley, T. L. (1939). The selection of upper and lower groups for the validation of test items. Journal of Educational Psychology, 30(1), 17-24.',
  'Kendall, M. G. (1938). A new measure of rank correlation. Biometrika, 30(1-2), 81-93.',
  'Kendall, M. G. (1945). The treatment of ties in ranking problems. Biometrika, 33(3), 239-251.',
  'Kuder, G. F., & Richardson, M. W. (1937). The theory of the estimation of test reliability. Psychometrika, 2(3), 151-160.',
  'Moyers, T. B., Martin, T., Manuel, J. K., Miller, W. R., & Ernst, D. (2010). Revised global scales: Motivational Interviewing Treatment Integrity 3.1.1 (MITI 3.1.1). Unpublished manuscript, University of New Mexico.',
  'Moyers, T. B., Rowell, L. N., Manuel, J. K., Ernst, D., & Houck, J. M. (2016). The Motivational Interviewing Treatment Integrity Code (MITI 4): Rationale, preliminary reliability and validity. Journal of Substance Abuse Treatment, 65, 36-42.',
  'Nunnally, J. C. (1978). Psychometric theory (2nd ed.). McGraw-Hill.',
  'Rudolph, J. W., Simon, R., Dufresne, R. L., & Raemer, D. B. (2006). There\'s no such thing as "nonjudgmental" debriefing: A theory and method for debriefing with good judgment. Simulation in Healthcare, 1(1), 49-55.'
];
Z.html = (S, o = {}) => {
  const B = S.betimsel || {}, M = S.madde || {};
  let h = '';
  if (o.sentetik) h += `<p class="az-not az-uyari">Bu çözümleme ${S.n} sentetik öğrenciyle yapılan pilot uygulamaya dayanır. Sentetik öğrencilerin davranışı beceri düzeyine bağlı olasılıklarla üretilir; sonuçlar gerçek öğrenci verisi değildir. Amaç, olay öğrencilere verilmeden önce maddelerin ayırt edip etmediğini ve güçlük dağılımını kestirmektir.</p>`;
  h += `<section class="az-bolum"><h3>Genel görünüm</h3><div class="az-tiles">${kutucuk('Deneme', S.n)}${S.puanVar ? kutucuk('Ortalama puan', v1(B.ort), tt('SS {v}', {v: v1(B.ss)})) + kutucuk('Ortanca', v1(B.medyan, 0), tt('Ç1-Ç3: {a}-{b}', {a: v1(B.q1, 0), b: v1(B.q3, 0)})) : ''}${kutucuk('KR-20', v2(M.kr20), esc(Z.kr20Yorum(M.kr20)))}</div>`
    + (S.puanVar ? `<p class="az-alt">Puan dağılımı</p>${histogramSvg(S.histogram)}` : '<p class="az-not">Bu olay puansız (yansıtma özeti) olduğu için puan dağılımı verilmez.</p>')
    + `<p class="az-not">${esc(tt('KR-20, iki değerli maddelerin (açığa çıkan bilgi, incelenen ipucu, uygulanan adım, kaçınılan eylem, tamamlanan görev) iç tutarlığıdır. Biçimlendirici ölçmede 0,70 ve üstü kabul edilebilir sayılır (Nunnally, 1978).') + ' ' + (S.n < 20 ? tt('Güvenilir bir kestirim için en az 20 deneme önerilir; şu anki deneme sayısı bunun altındadır.') : tt('Güvenilir bir kestirim için en az 20 deneme önerilir.')))}</p></section>`;
  if (M.liste && M.liste.length) {
    const sirali_ = M.liste.slice().sort((a, b) => (a.D ?? 9) - (b.D ?? 9));
    h += `<section class="az-bolum"><h3>Madde çözümlemesi</h3>${M.n >= 4 ? maddeSvg(M.liste) : ''}
      <p class="az-not">${esc(M.yontem === 'yuzde27'
        ? tt('Güçlük (p), maddeyi sağlayan denemelerin oranıdır; 0,30-0,70 aralığı (taralı bant) ayırt edicilik için en elverişli bölgedir. Ayırt edicilik (D), toplam puanı en yüksek ve en düşük %27\'lik grupların sağlama oranları farkıdır (Kelley, 1939); eşikler Ebel ve Frisbie (1991) ölçütleridir. r, maddenin kendisi çıkarılmış toplamla korelasyonudur.')
        : tt('Güçlük (p), maddeyi sağlayan denemelerin oranıdır; 0,30-0,70 aralığı (taralı bant) ayırt edicilik için en elverişli bölgedir. Ayırt edicilik (D), toplam puanı en yüksek ve en düşük yarı grupların sağlama oranları farkıdır (Kelley, 1939); eşikler Ebel ve Frisbie (1991) ölçütleridir. r, maddenin kendisi çıkarılmış toplamla korelasyonudur.'))}</p>
      <div class="az-tablo"><table><thead><tr><th>Madde</th><th>Tür</th><th>p</th><th>D</th><th>r</th><th>Değerlendirme</th></tr></thead><tbody>${sirali_.map(m => `<tr><td>${esc(m.ad)}${m.kim ? `<small>${esc(m.kim)}</small>` : ''}</td><td>${esc(m.tur)}</td><td>${v2(m.p)}</td><td>${v2(m.D)}</td><td>${v2(m.r)}</td><td><span class="rozet ${m.yorum.ton}">${esc(m.yorum.metin)}</span></td></tr>`).join('')}</tbody></table></div></section>`;
  }
  if (S.iletisim) {
    const I = S.iletisim;
    h += `<section class="az-bolum"><h3>İletişim profili</h3><div class="az-iki">
      <div><p class="az-alt">Yansıtma/soru oranı: ortalama ${v2(I.RQ.ort)}</p>${gostergeSvg(I.RQ.ort, 3, [[1, tt('yeterli')], [2, tt('iyi')]], v1)}<p class="az-not">${I.rq.gelistir} deneme eşiğin altında, ${I.rq.yeterli} yeterli, ${I.rq.iyi} iyi düzeyde.</p></div>
      <div><p class="az-alt">Açık soru yüzdesi: ortalama %${v1((I.acik.ort || 0) * 100, 0)}</p>${gostergeSvg((I.acik.ort || 0) * 100, 100, [[50, tt('başlangıç')], [70, tt('yetkin')]], x => VS.yuzde(x))}<p class="az-not">${I.ac.gelistir} deneme eşiğin altında, ${I.ac.yeterli} başlangıç, ${I.ac.iyi} yetkin düzeyde.</p></div></div>
      <p class="az-not">Eşikler motivasyonel görüşme bütünlüğü kodlama sisteminden alınmıştır: yansıtma/soru oranı için MITI 4.2.1 (Moyers vd., 2016), açık soru yüzdesi için MITI 3.1.1 (Moyers vd., 2010). Deneme başına ortalama ${v1(I.uyumsuz.ort)} yargılayıcı, suçlayıcı ya da erken tavsiye içeren ifade kodlandı. Kodlama durum motorunun kural tabanlı davranış kodlarına dayanır; insan kodlayıcıyla yapılan MITI puanlamasının yerini tutmaz.</p></section>`;
  }
  if (S.sira) h += `<section class="az-bolum"><h3>Uygulama sırası</h3><div class="az-tiles">${kutucuk('Ortalama Kendall tau', v2(S.sira.tau.ort), 'Ortanca ' + v2(S.sira.tau.medyan))}${kutucuk('En düşük', v2(S.sira.tau.min))}${kutucuk('Değerlendirilen uygulama', S.sira.n)}</div>
    <p class="az-not">Kendall tau-b (Kendall, 1938, 1945), uygulanan beklenen adımların sırasının öğretim elemanının belirlediği sırayla uyumudur; 1 tam uyum, 0 ilişkisizlik, -1 ters sıradır.</p></section>`;
  const P = S.surec || {};
  h += `<section class="az-bolum"><h3>Süreç ölçüleri</h3><div class="az-tiles">${kutucuk('Ortanca süre', sure(P.sure && P.sure.medyan))}${P.tur && P.tur.n ? kutucuk('Ortanca tur', v1(P.tur.medyan, 0), 'Dakikada ' + v1(P.dakikadaTur && P.dakikadaTur.medyan) + ' tur') : ''}${P.ilkBilgi && P.ilkBilgi.n ? kutucuk('İlk bilgiye kadar', sure(P.ilkBilgi.medyan), P.ilkBilgi.n + ' denemede') : ''}${kutucuk('Rehber ipucu', v1(P.ipucu && P.ipucu.ort), 'deneme başına')}</div>
    ${sayi(P.ipucuPuanR) ? `<p class="az-not">İpucu sayısı ile puan arasındaki korelasyon: r = ${v2(P.ipucuPuanR)}. Negatif değer, ipucuna başvuranların daha düşük puan aldığını gösterir; ipucunun öğrenmeye katkısı ayrıca değerlendirilmelidir.</p>` : ''}
    ${P.eslesmeyen && P.eslesmeyen.n ? `<p class="az-not">${esc(tt('Motorun anlamlandıramadığı ifadelerin oranı ortalama {y}.', {y: VS.yuzde(v1((P.eslesmeyen.ort || 0) * 100, 0))}))} ${S.kapsam && S.kapsam.sozcuk.length ? esc(tt('Bu ifadelerde sık geçen sözcük kökleri: {l}. İlgili konuların anahtar sözcüklerine eklenmeleri motorun kapsamını genişletir.', {l: S.kapsam.sozcuk.map(([w, n]) => w + ' (' + n + ')').join(', ')})) : ''}</p>` : ''}</section>`;
  if (S.ogrenme) {
    const L = S.ogrenme;
    h += `<section class="az-bolum"><h3>Öğrenme eğrisi</h3><div class="az-tiles">${kutucuk('İlk deneme', v1(L.ilk))}${kutucuk('Son deneme', v1(L.son))}${kutucuk('Ortalama gelişme', (L.fark > 0 ? '+' : '') + v1(L.fark), 'Cohen dz ' + v2(L.dz))}</div>
      <p class="az-not">Birden çok deneme yapan ${L.n} öğrencinin ilk ve son denemeleri eşleştirildi; ${L.artan} öğrencinin puanı arttı. Cohen dz (Cohen, 1988), eşli farkların ortalamasının standart sapmaya oranıdır; 0,2 küçük, 0,5 orta, 0,8 büyük etki olarak yorumlanır.</p></section>`;
  }
  if (S.cihaz && S.cihaz.length > 1) h += `<section class="az-bolum"><h3>Cihaza göre</h3><div class="az-tablo"><table><thead><tr><th>Cihaz</th><th>Deneme</th><th>Ortalama puan</th></tr></thead><tbody>${S.cihaz.map(c => `<tr><td>${esc(CIHAZ[c.cihaz] || c.cihaz)}</td><td>${c.n}</td><td>${v1(c.ort)}</td></tr>`).join('')}</tbody></table></div><p class="az-not">Cihazlar arası farklar betimseldir; öğrenciler cihazlara rastgele atanmadığı için neden-sonuç yorumu yapılmamalıdır.</p></section>`;
  h += `<details class="az-kaynak"><summary>Yöntem ve kaynaklar</summary><ul>${Z.KAYNAKLAR.map(k => `<li>${esc(k)}</li>`).join('')}</ul></details>`;
  return `<div class="az">${h}</div>`;
};
/* Tek rapor için göstergeler ve çözümleme soruları (öğrenci raporunda) */
Z.bireyselHtml = r => {
  const il = Z.iletisim(r), sira = Z.siraUyumu(r).filter(x => x.tau !== null), su = Z.surec(r), pr = Z.pearls(r);
  const D = k => (DUZEY[k] ? tt(DUZEY[k]) : '');
  let h = '';
  if (il && il.soru + il.yansitma > 0) h += kutucuk(tt('Yansıtma/soru oranı'), il.RQ === null ? '–' : v2(il.RQ), D(il.rqDuzey) ? D(il.rqDuzey) + ' ' + tt('(eşikler 1 ve 2)') : '') + kutucuk(tt('Açık soru yüzdesi'), il.acik === null ? '–' : (VS.yuzde ? VS.yuzde(Math.round(il.acik * 100)) : '%' + Math.round(il.acik * 100)), D(il.acikDuzey) ? D(il.acikDuzey) + ' ' + tt('(eşikler %50 ve %70)') : '');
  for (const s of sira) h += kutucuk(tt('Sıra uyumu: {ad}', {ad: s.kim}), v2(s.tau), 'Kendall tau');
  if (su.ilkBilgiSn !== null) h += kutucuk(tt('İlk bilgiye kadar'), sure(su.ilkBilgiSn));
  const bol = (ad, l) => `<div class="az-pearls-bolum"><b>${esc(ad)}</b><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  return (h ? `<div class="az-tiles">${h}</div><p class="az-not">${esc(tt('Yansıtma/soru oranı ve açık soru yüzdesi motivasyonel görüşme bütünlüğü kodlamasının (MITI) ölçütleridir; burada kural tabanlı otomatik kodlamayla yaklaşık olarak hesaplanır.'))}</p>` : '')
    + `<div class="az-pearls"><p class="az-alt">${esc(tt('Çözümleme soruları (PEARLS çerçevesi)'))}</p>${bol(tt('Tepkiler'), pr.tepki)}${bol(tt('Betimleme'), pr.betimleme)}${bol(tt('Çözümleme'), pr.cozumleme)}${bol(tt('Özet'), pr.ozet)}</div>`;
};
}
if (typeof module !== 'undefined') module.exports = globalThis.VS;
