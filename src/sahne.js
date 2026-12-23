/* ODAK: sahne. Eşyaların plana yerleştirilmesi (olay hazırlama ile ortak) ve Tasarla görünümündeki sahne önerileri.
   Öneriler açık olayın metninden, karakterlerinden ve ortamından çıkar. Sahnedeki eşyalar değiştirilmez; yalnızca onaylanan öneriler
   plana eklenir. */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const acikOlay = () => VS.st.vaka;

/* ---------- Eşya listeleri ---------- */
const BOLGE = [['duvar', 'Duvar önü'], ['kose', 'Köşe'], ['orta', 'Odanın ortası'], ['kapi', 'Kapının yakını'], ['pencere', 'Pencere kenarı']];
/* Kart alt satırındaki yer adları (küçük harfle, ayrı çevrilir) */
const YER = {duvar: 'duvar önü', kose: 'köşe', orta: 'odanın ortası', kapi: 'kapının yakını', pencere: 'pencere kenarı', sablon: 'şablondaki yeri'};
const KAT = new Set(['mobilya', 'dekor', 'ekipman']);
const turler = () => Object.entries(VS.KATALOG).filter(([, x]) => KAT.has(x.kat)).map(([k, x]) => [k, x.ad]);
/* Ortam şablonundaki eşyalar türlerine göre gruplanır: [{tip, konum: [[x, y, yön, genişlik], ...]}] */
function sablonEsyalari(ortam) {
  const l = [];
  for (const n of VS.SABLONLAR[ortam].kur().nesneler) {
    if (VS.aciklikMi(n.tip) || !VS.KATALOG[n.tip]) continue;
    let g = l.find(x => x.tip === n.tip);
    if (!g) l.push(g = {tip: n.tip, konum: []});
    g.konum.push([n.x, n.y, n.rot || 0, n.genislik || 0]);
  }
  return l;
}

/* ---------- Yerleştirme ---------- */
/* Plandaki yönler: 0 kuzey, 1 doğu, 2 güney, 3 batı (eşyanın ön yüzünün baktığı yön) */
const YON = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const YONSUZ = new Set(['hali', 'bitki', 'cop', 'koni', 'lambader']);
/* Sırtı duvara verilen eşyalar odanın ortasına konmaz */
const DUVARA = new Set(['dolap', 'raf', 'eczanerafi', 'buzdolabi', 'lavabo', 'tahta', 'tv', 'konsol', 'komodin', 'aletdolap', 'sebil', 'dezenfektan', 'tekerleklisandalye']);
/* Bölge belirtilmediğinde kapının yakınına konanlar */
const KAPIYA = new Set(['yangintupu', 'dezenfektan']);
const MASALAR = ['masa', 'ogrmasa', 'toplantimasasi', 'yemek', 'banko'], YATAKLAR = ['yatak', 'sedye', 'ameliyatmasasi', 'muayene'];
/* Eşyanın yanına konduğu eşyalar; bosluk: arada bırakılan hücre sayısı */
const YANINDA = {
  sandalye: MASALAR, tabure: ['tezgah', 'muayene', 'yatak', 'ameliyatmasasi', 'sedye', 'masa'], tekerleklisandalye: ['yatak', 'sedye', 'muayene'], bilgisayar: MASALAR,
  serum: YATAKLAR, monitor: YATAKLAR, aletmasasi: ['ameliyatmasasi', 'sedye', 'muayene'], acilarabasi: ['sedye', 'yatak'], paravan: ['muayene', 'yatak', 'sedye'],
  anestezi: ['ameliyatmasasi'], ameliyatlambasi: ['ameliyatmasasi'], komodin: ['yatak', 'evyatak', 'ciftyatak', 'sedye'], sehpa: ['kanepe', 'koltuk'],
  koltuk: ['sehpa', 'kanepe'], lambader: ['koltuk', 'kanepe', 'masa'], cop: ['masa', 'ogrmasa', 'tezgah'], hali: ['sehpa', 'kanepe', 'koltuk', 'toplantimasasi', 'yemek']
};
const BOSLUK = {sehpa: 1, koltuk: 1, paravan: 1};
/* Masa üstüne konan küçük eşyaların tercih edilen yüzeyleri */
const YUZEY = {bilgisayar: ['masa', 'ogrmasa', 'banko', 'tezgah'], abajur: ['komodin', 'sehpa', 'konsol', 'masa', 'ogrmasa'], kitaplar: ['raf', 'masa', 'ogrmasa', 'sehpa', 'konsol', 'komodin'], kaktus: ['konsol', 'masa', 'sehpa', 'raf', 'banko']};
/* Şablondan gelen eşyanın odadaki alışılmış yeri */
const OLAGAN = {hali: 'orta', sehpa: 'orta', masa: 'orta', yemek: 'orta', toplantimasasi: 'orta', sandalye: 'orta', tabure: 'orta', sira: 'orta', torna: 'orta', matkap: 'orta', ameliyatmasasi: 'orta', ameliyatlambasi: 'orta',
  koni: 'orta', bitki: 'kose', lambader: 'kose', yangintupu: 'kapi', dezenfektan: 'kapi', paravan: 'orta'};
/* Yanına konduğu eşya sahnedeyse duvar önü yerine onun yanına yerleşenler */
const YANA = new Set(['sehpa', 'paravan']);
const oturakMi = tip => { const T = VS.tur(tip); return !!T.oturak && !['yatak', 'muayene', 'sedye', 'ameliyatmasasi', 'evyatak', 'ciftyatak', 'hakimkursusu'].includes(tip); };

/* Bir olayın planında boş ve uygun yer arar. Dolu hücreler yükseklikleriyle izlenir: duvardaki bir çerçeve alçak bir konsolun üstüne gelebilir.
   Öğrencinin başlangıç noktası, kapı önleri, karakterlerin önü ve yuva hücreleri boş bırakılır; öğrencinin karakterlere, kapılara ve ipucu
   nesnelerine ulaştığı yol kapatılmaz. yuva: henüz yerleşmemiş karakterlerin hücreleri. */
function yerleyici(V, yuva = []) {
  const W = V.oda.w, Y = V.oda.h, no = (x, y) => y * W + x, icte = (x, y) => x >= 0 && y >= 0 && x < W && y < Y;
  const duvarMi = (x, y) => !icte(x, y) || (V.oda.duvar[y] || '')[x] === '1';
  const hucre = n => { const [fw, fd] = VS.ayak(n), l = []; for (let j = 0; j < fd; j++) for (let i = 0; i < fw; i++) l.push([n.x + i, n.y + j]); return l; };
  const icinde = (n, x, y) => { const [fw, fd] = VS.ayak(n); return x >= n.x && x < n.x + fw && y >= n.y && y < n.y + fd; };
  const engelMi = T => !!T.engel && !T.kucuk && !T.duvarda, kaplama = VS.odaKaplama(V.oda, V.meta).duvar;
  const kat = new Map(), engel = new Uint8Array(W * Y), ayrik = new Set(), esya = [], kucukYeri = new Set(), aciklik = new Map(), onSerit = new Map();
  /* Eşyanın önündeki u. hücre sırası */
  const on = (n, u = 1) => {
    const [fw, fd] = VS.ayak(n), [dx, dy] = YON[n.rot || 0], l = [];
    for (let i = 0; i < (dx ? fd : fw); i++) l.push(dx ? [dx > 0 ? n.x + fw - 1 + u : n.x - u, n.y + i] : [n.x + i, dy > 0 ? n.y + fd - 1 + u : n.y - u]);
    return l;
  };
  for (let y = 0; y < Y; y++) for (let x = 0; x < W; x++) if (duvarMi(x, y)) engel[no(x, y)] = 1;
  const dikey = T => T.duvarda ? [T.duvarda, T.duvarda + (T.h || 1)] : [0, Math.max(0.1, T.h || 1)];
  /* gecici: henüz onaylanmamış öneri; yer tutar ama üstüne eşya konmaz */
  const geciciler = new Set();
  const ekle = (n, gecici = false) => {
    const T = VS.tur(n.tip), hs = hucre(n).filter(([x, y]) => icte(x, y));
    if (gecici) geciciler.add(n);
    if (VS.aciklikMi(n.tip)) { for (const [x, y] of hs) aciklik.set(no(x, y), n.tip); return; }
    if (T.kucuk && hs.some(([x, y]) => esya.some(m => VS.tur(m.tip).yuzey && icinde(m, x, y)))) { for (const [x, y] of hs) kucukYeri.add(no(x, y)); esya.push(n); return; }
    esya.push(n);
    if (n.tip === 'hali') return;
    for (const [x, y] of hs) { const k = no(x, y); if (!kat.has(k)) kat.set(k, []); kat.get(k).push(dikey(T)); if (engelMi(T)) engel[k] = 1; }
    /* Dolabın, tezgâhın, koltuğun önü kullanım alanıdır */
    if (engelMi(T) && !YONSUZ.has(n.tip) && !MASALAR.includes(n.tip)) for (const [x, y] of on(n)) if (icte(x, y)) { const k = no(x, y); if (!onSerit.has(k)) onSerit.set(k, []); onSerit.get(k).push(n); }
  };
  for (const n of V.nesneler.filter(x => !VS.tur(x.tip).kucuk)) ekle(n);
  for (const n of V.nesneler.filter(x => VS.tur(x.tip).kucuk)) ekle(n);
  /* Boş bırakılacak hücreler */
  const ayir = (x, y) => { if (!duvarMi(x, y)) ayrik.add(no(x, y)); };
  for (const s of yuva) ayir(s[0], s[1]);
  const bs = V.baslangic || {x: 1, y: 1};
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) ayir(bs.x + i, bs.y + j);
  const kapilar = V.nesneler.filter(n => VS.kapiMi(n.tip)), kapiOnu = [];
  for (const n of kapilar) for (const [x, y] of hucre(n)) for (const [dx, dy] of YON) if (!duvarMi(x + dx, y + dy)) { ayir(x + dx, y + dy); ayir(x + 2 * dx, y + 2 * dy); kapiOnu.push([x + dx, y + dy]); }
  for (const c of V.karakterler) {
    const [dx, dy] = YON[c.rot || 0];
    ayir(c.x, c.y); ayir(c.x + 2 * dx, c.y + 2 * dy);
    for (let i = -1; i <= 1; i++) ayir(c.x + dx + (dy ? i : 0), c.y + dy + (dx ? i : 0));
  }
  /* Geçiş: başlangıç noktasından yürünebilen hücreler (8 komşu, köşe kesmeden) */
  const tara = ek => {
    const gor = new Uint8Array(W * Y), dolu = (x, y) => !icte(x, y) || engel[no(x, y)] === 1 || (!!ek && ek.has(no(x, y)));
    let bas = null;
    for (let r = 0; r <= 3 && !bas; r++) for (let j = -r; j <= r && !bas; j++) for (let i = -r; i <= r && !bas; i++) if (!dolu(bs.x + i, bs.y + j)) bas = [bs.x + i, bs.y + j];
    if (!bas) return gor;
    const z = [bas]; gor[no(bas[0], bas[1])] = 1;
    while (z.length) {
      const [x, y] = z.pop();
      for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const a = x + p, b = y + q;
        if (dolu(a, b) || gor[no(a, b)] || (p && q && (dolu(a, y) || dolu(x, b)))) continue;
        gor[no(a, b)] = 1; z.push([a, b]);
      }
    }
    return gor;
  };
  const cevre = (x0, y0, x1, y1, r) => { const l = []; for (let y = y0 - r; y <= y1 + r; y++) for (let x = x0 - r; x <= x1 + r; x++) if (icte(x, y) && (x < x0 || x > x1 || y < y0 || y > y1)) l.push(no(x, y)); return l; };
  const onemli = new Set((V.etkilesimler || []).flatMap(k => (VS.akis && VS.akis.varliklar ? VS.akis.varliklar(k) : [])).filter(r => /^n:/.test(r)).map(r => r.slice(2)));
  const ilk = tara(null);
  const hedefler = V.karakterler.map(c => cevre(c.x, c.y, c.x, c.y, 2)).concat(yuva.map(s => cevre(s[0], s[1], s[0], s[1], 2)), kapiOnu.map(([x, y]) => [no(x, y)]),
    V.nesneler.filter(n => !VS.aciklikMi(n.tip) && ((n.ipucu && n.ipucu.acik) || n.tasinir || onemli.has(n.id))).map(n => { const [fw, fd] = VS.ayak(n); return cevre(n.x, n.y, n.x + fw - 1, n.y + fd - 1, 1); }))
    .filter(h => h.some(k => ilk[k]));
  const gecit = n => {
    if (!engelMi(VS.tur(n.tip))) return true;
    const g = tara(new Set(hucre(n).map(([x, y]) => no(x, y))));
    return hedefler.every(h => h.some(k => g[k]));
  };
  const sigar = (n, gevsek = false) => {
    const T = VS.tur(n.tip), hs = hucre(n);
    if (hs.some(([x, y]) => duvarMi(x, y))) return false;
    if (n.tip === 'hali') return true;
    const [a, b] = dikey(T);
    for (const [x, y] of hs) {
      if ((kat.get(no(x, y)) || []).some(([c, d]) => a < d - 0.01 && b > c + 0.01)) return false;
      if (!T.duvarda && !gevsek && ayrik.has(no(x, y))) return false;
    }
    /* Yüksek eşyalar pencerenin, duvara asılanlar pencere, kapı ve cam bölmenin önüne gelmez */
    if (T.duvarda || (T.h || 0) > 1.3) {
      const [bx, by] = YON[((n.rot || 0) + 2) % 4];
      for (const [x, y] of hs) {
        if (!icte(x + bx, y + by)) continue;
        const m = aciklik.get(no(x + bx, y + by));
        if (m && (T.duvarda || m === 'pencere')) return false;
        if (T.duvarda && duvarMi(x + bx, y + by) && VS.duvarKaplama(V.oda, x + bx, y + by, kaplama) === 'cam') return false;
      }
    }
    return true;
  };
  const ara = (n, x0, y0, x1, y1) => { const [fw, fd] = VS.ayak(n); return Math.hypot(Math.max(x0 - (n.x + fw - 1) - 1, n.x - x1 - 1, 0), Math.max(y0 - (n.y + fd - 1) - 1, n.y - y1 - 1, 0)); };
  const araEsya = (n, m) => { const [fw, fd] = VS.ayak(m); return ara(n, m.x, m.y, m.x + fw - 1, m.y + fd - 1); };
  const enAz = (n, l) => (l.length ? Math.min(...l.map(([x, y]) => ara(n, x, y, x, y))) : 0);
  const koseler = [], pencereler = [...aciklik].filter(([, t]) => t === 'pencere').map(([k]) => [k % W, Math.floor(k / W)]), kapiHucre = [...aciklik].filter(([, t]) => t !== 'pencere').map(([k]) => [k % W, Math.floor(k / W)]);
  for (let y = 0; y < Y; y++) for (let x = 0; x < W; x++) if (!duvarMi(x, y) && (duvarMi(x - 1, y) || duvarMi(x + 1, y)) && (duvarMi(x, y - 1) || duvarMi(x, y + 1))) koseler.push([x, y]);
  /* Aday yerler: duvar önlerinde sırtı duvara dönük, ortada her yönde */
  const adaylar = (tip, bolge) => {
    const l = [], yonsuz = YONSUZ.has(tip);
    for (const rot of yonsuz ? [0] : [0, 1, 2, 3]) {
      const [fw, fd] = VS.ayak({tip, rot}), [bx, by] = YON[(rot + 2) % 4];
      for (let y = 0; y + fd <= Y; y++) for (let x = 0; x + fw <= W; x++) {
        if (duvarMi(x, y)) continue;
        if (bolge !== 'orta') {
          let sirt = !yonsuz;
          if (yonsuz) sirt = YON.some(([dx, dy]) => duvarMi(x + dx, y + dy) || duvarMi(x + fw - 1 + dx, y + fd - 1 + dy));
          else for (let i = 0; sirt && i < (bx ? fd : fw); i++) if (!duvarMi(bx ? (bx > 0 ? x + fw : x - 1) : x + i, bx ? y + i : (by > 0 ? y + fd : y - 1))) sirt = false;
          if (!sirt) continue;
        }
        l.push({tip, x, y, rot});
      }
    }
    return l;
  };
  const merkez = n => { const [fw, fd] = VS.ayak(n); return [n.x + fw / 2, n.y + fd / 2]; };
  const pencereOnu = n => { const [bx, by] = YON[((n.rot || 0) + 2) % 4]; return hucre(n).some(([x, y]) => icte(x + bx, y + by) && aciklik.get(no(x + bx, y + by)) === 'pencere'); };
  const bakanlar = () => esya.filter(m => oturakMi(m.tip)).map(m => [merkez(m), m.rot || 0]).concat(V.karakterler.map(c => [[c.x + 0.5, c.y + 0.5], c.rot || 0]));
  /* Adayın puanı: küçük olan yeğlenir */
  const puanla = (tip, bolge) => {
    const T = VS.tur(tip), oturak = oturakMi(tip), yakin = esya.filter(m => (YANINDA[tip] || []).includes(m.tip)), bakan = ['tahta', 'perde', 'tv'].includes(tip) ? bakanlar() : [];
    const kisiler = V.karakterler.map(c => [c.x, c.y]);
    return n => {
      const [mx, my] = merkez(n), orta = Math.hypot(mx - W / 2, my - Y / 2);
      let p = bolge === 'kose' ? enAz(n, koseler) : bolge === 'kapi' ? enAz(n, kapiHucre) : bolge === 'pencere' ? enAz(n, pencereler) : bolge === 'orta' ? orta * 0.25 : orta * -0.03;
      if (yakin.length) {
        p += (bolge === 'orta' ? 1.2 : bolge === 'duvar' ? 0.7 : 0.1) * Math.min(...yakin.map(m => Math.abs(araEsya(n, m) - (BOSLUK[tip] || 0))));
        /* Oturulan eşya masaya dönüktür; masanın ön yüzü görüşmeye gelenlerin tarafıdır */
        if (oturak && bolge === 'orta') {
          const m = yakin.find(x => on(n).some(([a, b]) => icinde(x, a, b)));
          p += m ? (['masa', 'ogrmasa', 'banko'].includes(m.tip) && (m.rot || 0) !== ((n.rot || 0) + 2) % 4 ? 0.8 : 0) : 3;
        } else if (!oturak && bolge === 'orta') p += (yakin.every(m => (m.rot || 0) % 2 !== (n.rot || 0) % 2) ? 0.4 : 0) + (n.rot > 1 ? 0.05 : 0);
      } else if (bolge === 'orta' && kisiler.length) {
        /* Masa yoksa oturulan eşya en yakın karakterin karşısına, iki üç hücre açığına konur */
        const [kx, ky] = kisiler.reduce((a, b) => (Math.hypot(a[0] + 0.5 - mx, a[1] + 0.5 - my) <= Math.hypot(b[0] + 0.5 - mx, b[1] + 0.5 - my) ? a : b)), d = Math.hypot(kx + 0.5 - mx, ky + 0.5 - my), [dx, dy] = YON[n.rot || 0];
        if (oturak) p += Math.abs(d - 3) * 0.6 + (((kx + 0.5 - mx) * dx + (ky + 0.5 - my) * dy) / (d || 1) < 0.8 ? 2 : 0);
        else if (n.rot) p += 0.3;
      } else if (bolge === 'orta' && !oturak && n.rot) p += 0.3;
      /* Tahta, perde ve televizyon oturanların baktığı duvara konur */
      if (bakan.length) p -= 2 * bakan.filter(([[a, b], r]) => (n.rot || 0) === (r + 2) % 4 && (mx - a) * YON[r][0] + (my - b) * YON[r][1] > 0).length / bakan.length;
      /* Başka bir eşyanın önünü kapatan ve başka eşyalara bitişik olan yerler sona kalır */
      if (engelMi(T)) p += 1.4 * new Set(hucre(n).flatMap(([x, y]) => (onSerit.get(no(x, y)) || []).filter(m => !yakin.includes(m)))).size;
      if (engelMi(T) && !oturak && !YONSUZ.has(tip) && !MASALAR.includes(tip) && bolge !== 'pencere' && (T.h || 0) > 0.6 && pencereOnu(n)) p += 0.6;
      if (T.duvarda && hucre(n).some(([x, y]) => (kat.get(no(x, y)) || []).some(a => a[1] > 0.9))) p += 0.5;
      if (engelMi(T)) p += 0.12 * esya.filter(m => engelMi(VS.tur(m.tip)) && !yakin.includes(m) && araEsya(n, m) === 0).length;
      return p;
    };
  };
  const onAcik = n => on(n).every(([x, y]) => icte(x, y) && !engel[no(x, y)]);
  const kur = (tip, x, y, rot, gen) => Object.assign({id: VS.yeniId('n'), tip, x, y, rot, olcek: 1}, gen ? {genislik: gen} : {});
  const yuzeyde = tip => {
    const sira = YUZEY[tip] || [], l = [];
    for (const m of esya) {
      const M = VS.tur(m.tip);
      if (!M.yuzey || M.oturak || M.kucuk || geciciler.has(m)) continue;
      /* Bilgisayarın ekranı masada oturana dönüktür */
      const otur = esya.filter(o => oturakMi(o.tip)).map(o => [araEsya(o, m), o]).sort((a, b) => a[0] - b[0])[0], yon = otur && otur[0] < 1.5 ? ((otur[1].rot || 0) + 2) % 4 : ((m.rot || 0) + 2) % 4;
      const i = sira.indexOf(m.tip);
      for (const [x, y] of hucre(m)) if (!duvarMi(x, y) && !kucukYeri.has(no(x, y))) l.push([(i < 0 ? 10 : i) + (otur ? 0.05 * ara({tip, x, y, rot: 0}, otur[1].x, otur[1].y, otur[1].x, otur[1].y) : 0), kur(tip, x, y, tip === 'bilgisayar' ? yon : 0)]);
    }
    l.sort((a, b) => a[0] - b[0]);
    return l.length ? l[0][1] : null;
  };
  /* tip için bolge içinde en uygun yer; bulunamazsa null. gevsek: ayrılmış hücreler de kullanılabilir (yalnızca olay hazırlanırken) */
  const bul = (tip, bolge = 'duvar', gevsek = false) => {
    const T = VS.tur(tip);
    if (T.kucuk) { const n = yuzeyde(tip); if (n || !gevsek) return n; }
    if (tip === 'hali' || (YANA.has(tip) && esya.some(m => YANINDA[tip].includes(m.tip)))) bolge = 'orta';
    else if (KAPIYA.has(tip) && (bolge === 'orta' || bolge === 'duvar')) bolge = 'kapi';
    /* Yanına konacağı eşya sahnede yoksa araba, serum askısı gibi donanım odanın ortasında tek başına durmaz */
    else if (bolge === 'orta' && (T.duvarda || DUVARA.has(tip) || (YANINDA[tip] && OLAGAN[tip] !== 'orta' && !oturakMi(tip) && !esya.some(m => YANINDA[tip].includes(m.tip))))) bolge = 'duvar';
    const puan = puanla(tip, bolge), l = adaylar(tip, bolge).map(n => [puan(n), n]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const oncelik = tip === 'hali' || T.duvarda || YONSUZ.has(tip) || (oturakMi(tip) && bolge === 'orta') ? () => true : onAcik;
    const n = l.find(c => sigar(c) && oncelik(c) && gecit(c)) || l.find(c => sigar(c) && gecit(c)) || (gevsek ? l.find(c => sigar(c)) || l.find(c => sigar(c, true)) : null);
    return n ? kur(n.tip, n.x, n.y, n.rot) : null;
  };
  return {bul, ekle, kur, uygun: n => (VS.tur(n.tip).kucuk ? !kucukYeri.has(no(n.x, n.y)) && esya.some(m => VS.tur(m.tip).yuzey && !geciciler.has(m) && icinde(m, n.x, n.y)) : sigar(n) && gecit(n))};
}
/* Hazırlanan olayda onaylanan eşyaların yerleştirilmesi: şablondan gelenler şablondaki yerlerine, dil modelinin eklediği eşyalar istenen bölgede
   uygun bir yere konur. Önce büyükler, sonra masa üstüne konabilen küçükler yerleşir. */
function yerlestir(V, sahne, yuva) {
  const sabit = sahne.filter(x => Array.isArray(x.konum) && x.konum.length), kalan = sahne.filter(x => !(Array.isArray(x.konum) && x.konum.length));
  for (const s of sabit) for (const [x, y, rot, gen] of s.konum.slice(0, Math.max(1, Number(s.adet) || 1))) V.nesneler.push(Object.assign({id: VS.yeniId('n'), tip: s.tip, x, y, rot, olcek: 1}, gen ? {genislik: gen} : {}));
  const Y = yerleyici(V, yuva), kucuk = tip => (VS.KATALOG[tip].kucuk ? 1 : 0);
  for (const s of kalan.sort((a, b) => kucuk(a.tip) - kucuk(b.tip))) for (let i = 0; i < Math.max(1, Number(s.adet) || 1); i++) {
    const n = Y.bul(s.tip, s.bolge || 'duvar', true);
    if (n) { V.nesneler.push(n); Y.ekle(n); }
  }
}

/* ---------- Açık olay için öneriler ---------- */
/* Her ortamda bulunmayan eşyalar ve bulunabildikleri ortamlar; burada yer almayan eşyalar her ortamda önerilebilir. Dil modeline yalnızca ortama uyan
   eşyalar sunulur: görüşme odasına torna tezgâhı, ofise ameliyat lambası gelmez. */
const ORTAMA_OZEL = {};
for (const [tipler, ortamlar] of [
  ['ameliyatmasasi ameliyatlambasi anestezi', 'ameliyathane'], ['yatak muayene serum monitor aletmasasi sedye acilarabasi paravan', 'poliklinik hastaodasi acil ameliyathane koridor'],
  ['tekerleklisandalye', 'poliklinik hastaodasi acil koridor bekleme ev'], ['dezenfektan', 'poliklinik hastaodasi acil ameliyathane koridor bekleme eczane laboratuvar'], ['eczanerafi', 'eczane'],
  ['torna matkap aletdolap iskele koni', 'atolye'], ['tezgah', 'atolye laboratuvar eczane'], ['tabure', 'laboratuvar atolye poliklinik acil ameliyathane'],
  ['sira ogrmasa', 'sinif amfi'], ['tahta', 'sinif amfi laboratuvar toplanti ofis atolye'], ['perde', 'sinif amfi toplanti'], ['kursu', 'amfi sinif durusma toplanti'], ['toplantimasasi', 'toplanti'], ['hakimkursusu', 'durusma'],
  ['banko', 'bekleme koridor eczane kutuphane'], ['beklemekoltugu', 'bekleme koridor poliklinik eczane acil'], ['bank', 'durusma koridor bekleme'], ['tv', 'ev bekleme hastaodasi toplanti yurt sinif amfi'],
  ['evyatak ciftyatak', 'ev yurt'], ['yemek', 'ev yurt'], ['buzdolabi', 'ev yurt laboratuvar eczane'], ['komodin', 'ev yurt hastaodasi'], ['lavabo', 'poliklinik hastaodasi acil ameliyathane laboratuvar ev eczane atolye'],
  ['kanepe', 'ev gorusme bekleme ofis'], ['koltuk', 'ev gorusme ofis bekleme hastaodasi yurt kutuphane'], ['sehpa', 'ev gorusme ofis bekleme yurt'], ['hali', 'ev gorusme ofis yurt kutuphane toplanti'],
  ['lambader', 'ev gorusme ofis yurt kutuphane'], ['abajur', 'ev gorusme ofis yurt kutuphane hastaodasi'], ['konsol', 'ev hastaodasi toplanti laboratuvar yurt gorusme ofis'],
  ['kitaplar', 'ev gorusme ofis yurt kutuphane sinif laboratuvar poliklinik'], ['kaktus', 'ev gorusme ofis yurt kutuphane'], ['cerceve duvarrafi', 'ev gorusme ofis yurt kutuphane toplanti sinif poliklinik hastaodasi bekleme'],
  ['bitki', 'ev gorusme ofis yurt kutuphane toplanti sinif amfi poliklinik hastaodasi bekleme koridor eczane durusma'], ['sebil', 'gorusme ofis kutuphane toplanti sinif amfi poliklinik koridor bekleme eczane atolye durusma']
]) for (const x of tipler.split(' ')) ORTAMA_OZEL[x] = ortamlar.split(' ');
/* Sahnede bir örneği varsa aynı takımdaki öteki eşyalar da önerilebilir (evde bakım için hasta yatağı konmuş bir oda gibi) */
const TAKIM = [['yatak', 'muayene', 'serum', 'monitor', 'aletmasasi', 'sedye', 'acilarabasi', 'paravan', 'tekerleklisandalye'], ['torna', 'matkap', 'aletdolap', 'iskele', 'koni'], ['kanepe', 'koltuk', 'sehpa'], ['sira', 'ogrmasa', 'tahta', 'perde']];
/* Sahnedeki eşyaların bir ortam şablonuna benzerliği (0-1) */
const benzerlik = (tipler, ortam) => { const s = new Set(sablonEsyalari(ortam).map(x => x.tip)); return s.size && tipler.size ? [...s].filter(x => tipler.has(x)).length / Math.sqrt(s.size * tipler.size) : 0; };
/* Olayın ortamı: kayıtlı ortam; sahnedeki eşyalar aynı gruptaki başka bir şablona belirgin biçimde daha çok benziyorsa o şablon. Kayıtlı ortam
   yoksa ya da oda boşsa olayın metninden, sonra eşyalardan kestirilir; belirlenemezse '' */
function ortamBul(V) {
  const o = VS.SABLONLAR[V.meta.ortam] && V.meta.ortam !== 'bos' ? V.meta.ortam : '', tipler = new Set(V.nesneler.filter(n => !VS.aciklikMi(n.tip) && VS.KATALOG[n.tip] && KAT.has(VS.KATALOG[n.tip].kat)).map(n => n.tip));
  const enYakin = l => l.map(k => [benzerlik(tipler, k), k]).sort((a, b) => b[0] - a[0])[0] || [0, ''];
  if (o) { const [p, k] = enYakin(VS.ORTAM_SIRA.filter(x => VS.SABLONLAR[x].grup === VS.SABLONLAR[o].grup)); return p > benzerlik(tipler, o) + 0.15 ? k : o; }
  try { const d = VS.sihirbaz.ayristir([V.meta.kaynakMetin || '', V.meta.brifing || '', V.meta.ad || ''].join('. ')); if (d && d.ortam && d.ortam !== 'bos' && VS.SABLONLAR[d.ortam]) return d.ortam; } catch (e) { /* metin ayrıştırılamadı */ }
  const [p, k] = enYakin(VS.ORTAM_SIRA.filter(x => x !== 'bos'));
  return p > 0.5 ? k : '';
}
const uygunMu = (V, ortam, tip) => {
  if (!ortam || !ORTAMA_OZEL[tip] || ORTAMA_OZEL[tip].includes(ortam)) return true;
  const g = TAKIM.find(x => x.includes(tip));
  return !!g && V.nesneler.some(n => g.includes(n.tip));
};
/* Çıkarılan öneriler aynı olayda yeniden önerilmez (sayfa açık kaldığı sürece) */
const cikarilan = new Map();
const cikan = V => { if (!cikarilan.has(V.kimlik)) cikarilan.set(V.kimlik, new Set()); return cikarilan.get(V.kimlik); };
const bekleyen = V => (V && Array.isArray(V.sahneOneri) ? V.sahneOneri : []);
/* Önerilebilecek eşyalar: [kimlik, ad, tip]. Sahnede ya da bekleyen önerilerde bulunan türler yinelenmez; oturacak yer karakterlere ve öğrenciye
   yetmiyorsa oturulan eşyalar yeniden önerilebilir. Atölyede tanımlanan ama sahneye konmamış nesneler de listeye girer. */
function secenekler(V) {
  const ortam = ortamBul(V), sahnede = new Set(V.nesneler.map(n => n.tip)), bek = new Set(bekleyen(V).map(o => o.tip)), red = cikan(V);
  /* Hastanın yattığı bir eşya varken ikinci bir muayene masası, yatak ya da sedye önerilmez */
  const eksikYer = oturakEksik(V) > 0, yatakVar = V.nesneler.some(n => YATAKLAR.includes(n.tip));
  return turler().map(([k, ad]) => [k, ad, k]).filter(([, , tip]) => uygunMu(V, ortam, tip) && !(yatakVar && YATAKLAR.includes(tip)))
    .concat((V.ozelNesneler || []).map((o, i) => ['ozel' + (i + 1), o.ad, o.id]))
    .filter(([, , tip]) => !bek.has(tip) && !red.has(tip) && (!sahnede.has(tip) || (eksikYer && ['sandalye', 'koltuk', 'tabure'].includes(tip))));
}
/* Oturularak yapılan görüşmede eksik oturacak yer sayısı: oturan karakterler ve öğrenci */
const oturakEksik = V => {
  const oturan = V.karakterler.filter(c => c.durus === 'oturuyor').length, kisi = oturan ? oturan + 1 : 0, yer = V.nesneler.reduce((a, n) => a + (oturakMi(n.tip) ? (['kanepe', 'beklemekoltugu', 'bank'].includes(n.tip) ? 3 : n.tip === 'sira' ? 2 : 1) : 0), 0);
  return kisi - yer;
};
/* Şablonda bulunmasa da bu tür ortamlarda alışılmış eşyalar */
const ALISILMIS = {saglik: ['dezenfektan', 'cop', 'paravan', 'tekerleklisandalye', 'sebil', 'yangintupu'], egitim: ['cop', 'yangintupu', 'sebil', 'dolap', 'cerceve', 'bitki'], toplum: ['cop', 'yangintupu', 'sebil', 'dolap', 'cerceve', 'bitki'],
  ev: ['cop', 'komodin', 'abajur', 'cerceve', 'bitki'], yurt: ['cerceve', 'bitki', 'lambader'], ameliyathane: ['dezenfektan', 'cop'], atolye: ['yangintupu', 'cop', 'dolap'], laboratuvar: ['yangintupu', 'cop', 'dezenfektan']};
/* Dil modeli kullanılmadığında öneriler: ortam şablonunda bulunup sahnede olmayan eşyalar, eksik oturacak yerler, sahneye konmamış özel nesneler
   ve öneri azsa bu tür ortamlarda alışılmış eşyalar */
function kuralListe(V) {
  const ortam = ortamBul(V), uygun = new Set(secenekler(V).map(x => x[2])), l = [];
  if (ortam) {
    const S = VS.SABLONLAR[ortam].kur().oda, ayni = S.w === V.oda.w && S.h === V.oda.h;
    for (const g of sablonEsyalari(ortam)) if (uygun.has(g.tip) && !V.nesneler.some(n => n.tip === g.tip)) l.push({tip: g.tip, adet: Math.min(8, g.konum.length), bolge: OLAGAN[g.tip] || 'duvar', konum: ayni ? g.konum : null, kaynak: 'sablon', ortam, gerekce: ''});
  }
  const eksik = oturakEksik(V) - l.reduce((a, x) => a + (oturakMi(x.tip) ? x.adet : 0), 0);
  if (eksik > 0 && uygun.has('sandalye') && !l.some(x => x.tip === 'sandalye')) l.push({tip: 'sandalye', adet: Math.min(4, eksik), bolge: 'orta', kaynak: 'kural', gerekce: 'Sahnedeki oturacak yer sayısı görüşmeye katılanlardan azdır.'});
  for (const o of V.ozelNesneler || []) if (uygun.has(o.id)) l.push({tip: o.id, adet: 1, bolge: 'orta', kaynak: 'kural', gerekce: 'Atölyede tanımlanmış, sahneye konmamıştır.'});
  if (ortam) for (const tip of ALISILMIS[ortam] || ALISILMIS[VS.SABLONLAR[ortam].grup] || []) if (l.length < 5 && uygun.has(tip) && !l.some(x => x.tip === tip)) l.push({tip, adet: 1, bolge: OLAGAN[tip] || 'duvar', kaynak: 'kural', gerekce: 'Bu tür ortamlarda sık bulunan bir eşyadır.'});
  return l;
}
/* Gerekçeler arayüz dilinde istenir; eşya adları da modele bu dilde verilir */
const DIL_ADI = {en: 'İngilizce', es: 'İspanyolca', fr: 'Fransızca', de: 'Almanca', it: 'İtalyanca', zh: 'Çince', ja: 'Japonca', ru: 'Rusça', hi: 'Hintçe'};
/* Sahnedeki eşyaların dökümü: "Sandalye x 3; Masa" */
const dokum = V => {
  const m = new Map();
  for (const n of V.nesneler) if (!VS.aciklikMi(n.tip)) { const ad = (n.ipucu && n.ipucu.acik && n.ipucu.baslik) || VS.t(VS.tur(n.tip).ad); m.set(ad, (m.get(ad) || 0) + 1); }
  return [...m].map(([ad, n]) => ad + (n > 1 ? ' x ' + n : '')).join('; ');
};
function istem(V, sec) {
  const m = V.meta, ortam = ortamBul(V), S = VS.SABLONLAR[ortam || 'bos'];
  const kisa = (x, n) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const durus = {oturuyor: ', oturuyor', yatiyor: ', yatıyor'}, dil = DIL_ADI[VS.arayuzDili()];
  return 'AŞAMA: sahneyi tamamlama\n\nOlay: ' + kisa(m.ad, 120) + '\nAlan: ' + kisa(m.alan, 80) + '\nÖğrencinin rolü: ' + kisa(m.ogrenciRolu, 80) + '\nBrifing: ' + kisa(m.brifing, 900)
    + (m.kaynakMetin ? '\nSenaryo metni: ' + kisa(m.kaynakMetin, 1200) : '') + '\n'
    + 'Karakterler: ' + (V.karakterler.map(k => k.ad + ' (' + k.rol + (durus[k.durus] || '') + ')').join('; ') || '-') + '\n'
    + 'Ortam: ' + (ortam ? S.ad + (S.aciklama ? ' (' + S.aciklama + ')' : '') : 'belirtilmemiş') + ', ' + V.oda.w + ' x ' + V.oda.h + ' hücre; bir hücre ' + String(VS.HUC).replace('.', ',') + ' m.\n'
    + 'Sahnede bulunan eşyalar: ' + (dokum(V) || 'yok') + '\n\n'
    + 'Eklenebilecek eşyalar (kimlik: ad): ' + sec.map(([k, ad]) => k + ': ' + VS.t(ad)).join('; ') + '\n\n'
    + 'Görev: Sahnedeki eşyalar yerinde kalacaktır. Bu olayın geçtiği mekânda bulunması beklenen, sahnede henüz olmayan eşyaları listeden seç. Olayın konusuyla ya da ortamla ilgisi olmayan eşya yazma. '
    + 'En az 3, en fazla 6 eşya yaz ve en gerekli olandan başla. "nesne" alanına listedeki kimliklerden birini yaz; her eşyayı bir kez yaz, birden çok gerekiyorsa "adet" alanını kullan. '
    + 'Her eşya için, öğretim elemanına bu eşyanın olayda ne işe yarayacağını anlatan, en fazla 15 sözcüklük bir gerekçe yaz; gerekçe yalnızca seçtiğin eşyayı anlatmalı, olayın kişilerinden ya da konusundan söz etmelidir. ' + (dil ? 'Gerekçeleri ' + dil + ' yaz. ' : '')
    + '"bolge" eşyanın yeridir: duvar (bir duvarın önü), kose (köşe), orta (odanın ortası, masanın çevresi), kapi (kapının yakını), pencere (pencere kenarı).\n\n'
    + 'JSON biçimi:\n{"ekle": [{"nesne": "kimlik", "adet": 1, "bolge": "duvar|kose|orta|kapi|pencere", "gerekce": "' + (dil ? dil + ' gerekçe' : '...') + '"}]}';
}
const sema = sec => ({type: 'object', additionalProperties: false, required: ['ekle'], properties: {ekle: {type: 'array', minItems: Math.min(3, sec.length), maxItems: Math.min(6, sec.length), items: {type: 'object', additionalProperties: false,
  required: ['nesne', 'adet', 'bolge', 'gerekce'], properties: {nesne: {enum: sec.map(x => x[0])}, adet: {type: 'integer', minimum: 1, maximum: 4}, bolge: {enum: BOLGE.map(x => x[0])}, gerekce: {type: 'string', minLength: 6, maxLength: 140}}}}}});
/* Birden çok konabilen eşyalarda en çok adet; ötekiler birer tane önerilir */
const COGUL = {sandalye: 4, tabure: 4, sira: 4, koltuk: 2, beklemekoltugu: 2, bank: 2, raf: 2, bitki: 2, koni: 2};
/* Modelin yanıtı: listede olmayan ve yinelenen eşyalar elenir */
function yanitAl(j, sec) {
  const l = [], tipler = new Map(sec.map(([k, , tip]) => [k, tip]));
  for (const x of (Array.isArray(j && j.ekle) ? j.ekle : Array.isArray(j) ? j : []).slice(0, 12)) {
    const tip = tipler.get(String((x && (x.nesne || x.tip)) || '').trim());
    if (!tip || l.some(y => y.tip === tip)) continue;
    const adet = Math.round(Math.max(1, Math.min(COGUL[tip] || 1, Number(x.adet) || 1)));
    l.push({tip, adet, bolge: BOLGE.some(b => b[0] === x.bolge) ? x.bolge : OLAGAN[tip] || 'duvar', kaynak: 'yz', gerekce: typeof x.gerekce === 'string' ? x.gerekce.replace(/\s+/g, ' ').trim().slice(0, 200) : ''});
  }
  return l.slice(0, 6);
}
/* Önerilen eşyalara planda yer bulunur ve onaya eklenir; eklenen öneri sayısını döndürür. yer: [[x, y, yön, genişlik], ...]; boş yer bulunamayan
   eşya listede kalır, onaylandığında kullanıcı plana kendisi yerleştirir. */
function oneriEkle(V, l) {
  if (!l.length) return 0;
  const Y = yerleyici(V), eski = bekleyen(V), kucuk = tip => (VS.tur(tip).kucuk ? 1 : 0), yerler = new Map();
  for (const o of eski) for (const y of o.yer) Y.ekle(Y.kur(o.tip, y[0], y[1], y[2], y[3]));
  VS.kayitNoktasi();
  /* Yerler önce büyük, sonra masa üstüne konabilen küçük eşyalar için bulunur; liste önerilen sırayı korur, yeni öneriler başa gelir */
  for (const s of l.slice().sort((a, b) => kucuk(a.tip) - kucuk(b.tip))) {
    const yer = [];
    for (let i = 0; i < s.adet; i++) {
      const k = s.konum && s.konum[i], a = k && Y.kur(s.tip, k[0], k[1], k[2], k[3]), n = a && Y.uygun(a) ? a : Y.bul(s.tip, s.bolge);
      if (!n) break;
      Y.ekle(n); yer.push([n.x, n.y, n.rot, n.genislik || 0]);
    }
    yerler.set(s, yer);
  }
  V.sahneOneri = l.map(s => { const yer = yerler.get(s); return Object.assign({id: VS.yeniId('so'), tip: s.tip, adet: yer.length || 1, bolge: s.bolge, kaynak: s.kaynak, gerekce: s.gerekce, yer}, s.ortam ? {ortam: s.ortam} : {}); }).concat(eski);
  VS.degisti(['ust']);
  return l.length;
}
const temizle = V => { if (!bekleyen(V).length) delete V.sahneOneri; };
/* Onaylanan öneri plana eklenir. Yer bu arada dolduysa yeni bir yer aranır; boş yer yoksa yerleştirme aracı açılır. Eklenen eşyaları döndürür. */
function yerles(V, o) {
  V.sahneOneri = bekleyen(V).filter(x => x !== o);
  const Y = yerleyici(V), l = [];
  for (const x of V.sahneOneri) for (const y of x.yer) Y.ekle(Y.kur(x.tip, y[0], y[1], y[2], y[3]), true);
  for (const y of o.yer) {
    const a = Y.kur(o.tip, y[0], y[1], y[2], y[3]), n = Y.uygun(a) ? a : Y.bul(o.tip, o.bolge);
    if (!n) continue;
    Y.ekle(n); V.nesneler.push(n); l.push(n);
  }
  temizle(V);
  return l;
}
const adi = tip => VS.t(VS.tur(tip).ad);

/* ---------- Öneri alma ---------- */
let vurgu = '';
const modelKaynak = () => (VS.hazirla && VS.hazirla.modelKaynak ? VS.hazirla.modelKaynak() : null);
function goster() {
  VS.st.sol = 'nesne';
  if (VS.st.arac !== 'sec' && VS.aracSec) VS.aracSec('sec');
  if (VS.darSekme && matchMedia('(max-width: 900px)').matches) VS.darSekme('nesne');
  VS.yenile(['plan', 'palet']);
  const k = $('#sol-ic'); if (k) k.scrollTop = 0;
}
const YOK = 'Sahneye eklenecek yeni bir eşya bulunamadı.';
function kuralOner() {
  const V = acikOlay(), n = oneriEkle(V, kuralListe(V));
  if (!n) { VS.tost(YOK, 4600); return 0; }
  goster();
  VS.tost(VS.t('{n} eşya önerildi. Önerileri inceleyip onaylayınız.', {n}), 4600);
  return n;
}
/* Dil modelinden öneri: model çalışırken tasarım ekranının tamamı pasiftir; yanıt alınamazsa ortam şablonundan öneri gelir */
async function yzOner() {
  if (VS.kilit.is) return;
  const kaynak = modelKaynak();
  if (!kaynak) { kuralOner(); return; }
  const V = acikOlay(), sec = secenekler(V);
  if (!sec.length) { VS.tost(YOK, 4600); return; }
  const ic = new AbortController(), t0 = Date.now();
  let uz = 0, sira = 0;
  VS.kilit.ac({ad: 'Dil modeli sahne önerileri hazırlamaktadır', durdur: () => ic.abort()});
  VS.kilit.yaz(VS.t('İstek gönderilmektedir.'));
  const yaz = () => VS.kilit.yaz(VS.ilerlemeYaz(Math.round((Date.now() - t0) / 1000), uz, sira ? VS.t('Sıranız: {n}.', {n: sira}) : ''));
  const saat = setInterval(yaz, 1000);
  let l = null, durduruldu = false;
  try {
    const j = await VS.hazirla.sor(istem(V, sec), {tier: 'default', yeni: true, enCok: 1000, sema: sema(sec), dil: VS.arayuzDili(), ic, kaynak, ilerleme: n => { uz = n; sira = 0; yaz(); }, sira: s => { sira = s; yaz(); }});
    l = yanitAl(j, sec);
  } catch (e) { durduruldu = !!(e && e.name === 'AbortError') || ic.signal.aborted; }
  finally { clearInterval(saat); VS.kilit.kapat(); }
  if (durduruldu) { VS.tost('İşlem durduruldu.'); return; }
  if (acikOlay() !== V) return;
  if (l && l.length) {
    /* Modelin yanıtından çok az eşya çıkarsa kalanı kural tabanlı önerilerle tamamlanır */
    const ek = l.length < 3 ? kuralListe(V).filter(x => !l.some(y => y.tip === x.tip)).slice(0, 3 - l.length) : [], n = oneriEkle(V, l.concat(ek));
    goster();
    VS.tost(VS.t('{n} eşya önerildi. Önerileri inceleyip onaylayınız.', {n}) + (ek.length ? ' ' + VS.t('Bunların {n} tanesi kural tabanlıdır.', {n: ek.length}) : ''), 4600);
    return;
  }
  const n = oneriEkle(V, kuralListe(V));
  if (n) goster();
  VS.tost(n ? VS.t('Dil modelinden sahne önerisi alınamadı; {n} eşya kural tabanlı olarak önerildi.', {n}) : 'Dil modelinden sahne önerisi alınamadı.', 5200);
}

/* ---------- Katalogdaki öneri bölümü ---------- */
const IK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/></svg>';
function kutu() {
  const V = acikOlay(), l = bekleyen(V), model = !!modelKaynak();
  const oner = model ? `<button type="button" class="d kucuk koyu" data-islem="so-yz">${IK}Dil modeliyle sahne öner</button><button type="button" class="d kucuk" data-islem="so-kural">Şablondan öner</button>`
    : `<button type="button" class="d kucuk koyu" data-islem="so-kural">${IK}Sahne için öneri al</button>`;
  if (!l.length) return `<section class="so-kutu"><b>Sahne önerisi</b><p class="not">Olayın metnine, karakterlerine ve ortamına göre sahnede eksik olan eşyalar önerilir. Sahnedeki eşyalar değişmez; yalnızca onayladıklarınız plana eklenir.</p><div class="so-dugme">${oner}</div></section>`;
  const kart = o => {
    const g = o.kaynak === 'sablon' ? VS.t('{ad} şablonunda bulunur.', {ad: VS.t((VS.SABLONLAR[o.ortam] || VS.SABLONLAR.bos).ad)}) : o.kaynak === 'yz' ? o.gerekce : VS.t(o.gerekce);
    return `<li class="so-oge${vurgu === o.id ? ' vurgu' : ''}" data-so="${esc(o.id)}">${VS.ikonHtml(o.tip, 44)}<div><b>${esc(adi(o.tip))}${o.yer.length > 1 ? ' × ' + o.yer.length : ''}</b>${g ? `<p${o.kaynak === 'yz' ? ' translate="no"' : ''}>${esc(g)}</p>` : ''}${o.yer.length ? '' : '<p class="so-yer">Planda uygun boş yer bulunamadı; onayladığınızda eşyayı plana kendiniz yerleştirirsiniz.</p>'}
      <div class="so-dugme"><button type="button" class="d kucuk ana" data-islem="so-onayla" data-id="${esc(o.id)}">Onayla</button><button type="button" class="d kucuk" data-islem="so-cikar" data-id="${esc(o.id)}">Çıkar</button></div></div></li>`;
  };
  return `<section class="so-kutu dolu"><b>${esc(VS.t('Sahne önerileri ({n})', {n: l.length}))}</b><p class="not">Önerilen eşyalar planda kesik çizgiyle görünür. Onayladığınız eşya plana eklenir; yerini planda sürükleyerek değiştirebilirsiniz.</p>
    <div class="so-dugme"><button type="button" class="d kucuk ana" data-islem="so-hepsi">Tümünü onayla</button><button type="button" class="d kucuk" data-islem="so-temizle">Önerileri temizle</button></div>
    <ul>${l.map(kart).join('')}</ul><div class="so-dugme">${oner}</div></section>`;
}
function eylem(i, id) {
  const V = acikOlay(), o = bekleyen(V).find(x => x.id === id);
  if (i === 'yz') yzOner();
  else if (i === 'kural') kuralOner();
  else if (i === 'onayla' && o) {
    VS.kayitNoktasi();
    const l = yerles(V, o);
    if (l.length) VS.st.sec = {tur: 'n', id: l[l.length - 1].id};
    VS.degisti('hepsi');
    if (l.length) VS.tost(VS.t('{ad} plana eklendi.', {ad: adi(o.tip)}), 2400);
    else VS.yerlestirmeBaslat(o.tip);
  }
  else if (i === 'cikar' && o) { VS.kayitNoktasi(); cikan(V).add(o.tip); V.sahneOneri = bekleyen(V).filter(x => x !== o); temizle(V); VS.degisti(['ust', 'plan', 'palet']); }
  else if (i === 'hepsi') {
    /* Boş yer bulunamayan öneriler listede kalır; bunlar tek tek onaylanıp elle yerleştirilir */
    const kucuk = x => (VS.tur(x.tip).kucuk ? 1 : 0), l = bekleyen(V).filter(x => x.yer.length).sort((a, b) => kucuk(a) - kucuk(b));
    if (!l.length) { VS.tost('Kalan eşyalar için planda boş yer bulunamadı. Bu eşyaları tek tek onaylayıp plana yerleştiriniz.', 5200); return; }
    VS.kayitNoktasi();
    let n = 0;
    for (const x of l) n += yerles(V, x).length;
    VS.st.sec = null; VS.degisti('hepsi');
    VS.tost(VS.t('{n} eşya plana eklendi.', {n}), 3200);
  }
  else if (i === 'temizle') { VS.kayitNoktasi(); delete V.sahneOneri; VS.degisti(['ust', 'plan', 'palet']); }
}
/* Kartın üzerine gelindiğinde eşyanın plandaki yeri belirginleşir */
const vurgula = id => { if (vurgu === id) return; vurgu = id; VS.yenile('plan'); };
const solKap = $('#sol');
for (const [tur, ac] of [['pointerover', true], ['focusin', true], ['pointerleave', false], ['focusout', false]])
  solKap.addEventListener(tur, e => { const li = ac && e.target.closest && e.target.closest('.so-oge'); vurgula(li ? li.dataset.so : ''); });
/* Araç çubuğundaki düğme: dil modeli varsa modelden, yoksa ortam şablonundan önerir */
const dugme = $('#b-sahne');
if (dugme) dugme.onclick = () => yzOner();

VS.sahne = {BOLGE, YER, turler, sablonEsyalari, yerleyici, yerlestir, istem, sema, secenekler, yanitAl, kuralListe, oneriEkle, ortamBul, kutu, eylem, oner: () => yzOner(), kuralOner,
  bekleyen: () => bekleyen(acikOlay()), vurgu: () => vurgu,
  /* Plandaki önerilen eşyaya tıklanınca kartı gösterilir */
  isabet(fx, fy) {
    for (const o of bekleyen(acikOlay())) for (const y of o.yer) { const [fw, fd] = VS.ayak({tip: o.tip, rot: y[2], genislik: y[3] || undefined}); if (fx >= y[0] && fx < y[0] + fw && fy >= y[1] && fy < y[1] + fd) return o.id; }
    return '';
  },
  sec(id) {
    vurgu = id; goster();
    const li = document.querySelector(`#sol-ic .so-oge[data-so="${CSS.escape(id)}"]`);
    if (li) li.scrollIntoView({block: 'nearest', behavior: VS.hareketAzalt() ? 'auto' : 'smooth'});
  }};
}
