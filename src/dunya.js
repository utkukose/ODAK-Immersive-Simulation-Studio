/* ODAK: 3B dünya (three.js r187), fiziksel tabanlı ışık, birinci şahıs denetim ve sanal gerçeklik */
{
const VS = globalThis.VS, $ = VS.$;
const W = VS.dunya = {};
const KAYNAK = 'https://cdn.jsdelivr.net/npm/three@0.187.0/';
/* Tek modülde birleştirilmiş grafik motoru: dışa aktarılan dosyaya gömülür, sunucuda yerel kopyadan okunur */
W.PAKET = 'assets/three/odak-three.js';
const HUC = VS.HUC;
let T = null, renderer = null, sahne, kamera, rig, saat, isin, kok = null, duvarMesh = null, gunes = null;
let hedefler = [], engeller = [], izgara = null, odaW = 0, odaH = 0, odaY = 2.8;
let tanitim = null, ucus = null;
const karakterler = new Map(), dokular = new Map();
const nesneG = new Map(), durumlar = new Map();
let giris = null;
const oyuncu = {x: 1, z: 1, yaw: 0, pitch: 0, hiz: 1.7, goz: 1.6, r: 0.22};
const tus = {};
const joy = {x: 0, y: 0, id: null};
let bak = null, kare = 0, hedef = null, calisiyor = false, vrDonus = 0;
const G = {}, MC = new Map();

/* ---------- Yükleme: grafik motoru ve varlıklar ---------- */
/* Önce dosyaya gömülü modül, sonra sunucudaki yerel kopya denenir; ikisi de yoksa içerik dağıtım ağından indirilir */
async function paketAl() {
  const g = document.getElementById('gomulu-three');
  if (g && g.textContent.length > 1000) {
    const u = URL.createObjectURL(new Blob([g.textContent], {type: 'text/javascript'}));
    try { return Object.assign({}, await import(u), {__kaynak: 'gomulu'}); } catch (e) { console.warn('Gömülü grafik motoru açılamadı.', e); }
  }
  if (!VS.VARLIK_URL && /^https?:$/.test(location.protocol)) {
    try { return Object.assign({}, await import(new URL(W.PAKET, location.href).href), {__kaynak: 'yerel'}); } catch (e) { /* yerel kopya bulunmazsa ağdan indirilir */ }
  }
  return null;
}
W.yukle = ilerleme => {
  if (W._yuk) return W._yuk;
  W._yuk = (async () => {
    ilerleme(0.1, VS.t('Grafik motoru indirilmektedir.'));
    const P = await paketAl();
    if (P) T = Object.assign({}, P);
    else {
      const T0 = await import(KAYNAK + 'build/three.module.js');
      ilerleme(0.5, VS.t('3B model okuyucusu indirilmektedir.'));
      const [a, b, c, d] = await Promise.all([
        import(KAYNAK + 'examples/jsm/loaders/GLTFLoader.js'),
        import(KAYNAK + 'examples/jsm/environments/RoomEnvironment.js'),
        import(KAYNAK + 'examples/jsm/utils/SkeletonUtils.js'),
        import(KAYNAK + 'examples/jsm/geometries/RoundedBoxGeometry.js')
      ]);
      T = Object.assign({}, T0, {GLTFLoader: a.GLTFLoader, RoomEnvironment: b.RoomEnvironment, SkeletonUtils: c, RoundedBoxGeometry: d.RoundedBoxGeometry});
    }
    W.motorKaynak = P ? P.__kaynak : 'ag';
    W.T = T;
    if (VS.insan) VS.insan.bagla(T);
    ilerleme(1, 'Hazır.');
  })().catch(e => { W._yuk = null; throw e; });
  return W._yuk;
};

/* Varlık dosyaları: yayımlanan sayfada göreli yoldan, dışa aktarılan dosyada gömülü veriden okunur */
const gltfOnbellek = new Map(), jsonOnbellek = new Map();
W.varlikIlerleme = null;
const indirilen = new Map();
function ilerlemeBildir() { if (W.varlikIlerleme) { let a = 0, b = 0; indirilen.forEach(v => { a += v[0]; b += v[1]; }); W.varlikIlerleme(a, b); } }
async function baytAl(yol) {
  const gomulu = VS.gomuluVarlik && VS.gomuluVarlik(yol);
  if (gomulu) return gomulu;
  const r = await fetch(VS.varlikAdresi ? VS.varlikAdresi(yol) : yol);
  if (!r.ok) throw new Error(yol + ' ' + r.status);
  const top = Number(r.headers.get('content-length')) || 0;
  if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); indirilen.set(yol, [b.byteLength, b.byteLength]); ilerlemeBildir(); return b; }
  const okur = r.body.getReader(), parca = [];
  let n = 0;
  for (;;) {
    const {done, value} = await okur.read();
    if (done) break;
    parca.push(value); n += value.length;
    indirilen.set(yol, [n, Math.max(top, n)]); ilerlemeBildir();
  }
  const b = new Uint8Array(n); let o = 0; for (const p of parca) { b.set(p, o); o += p.length; }
  return b.buffer;
}
W.gltfAl = yol => {
  if (!gltfOnbellek.has(yol)) gltfOnbellek.set(yol, baytAl(yol).then(b => new T.GLTFLoader().parseAsync(b, '')).catch(e => { gltfOnbellek.delete(yol); throw e; }));
  return gltfOnbellek.get(yol);
};
W.jsonAl = yol => {
  if (!jsonOnbellek.has(yol)) jsonOnbellek.set(yol, baytAl(yol).then(b => JSON.parse(new TextDecoder().decode(b))).catch(e => { jsonOnbellek.delete(yol); throw e; }));
  return jsonOnbellek.get(yol);
};
W.varlikDosyalari = v => {
  const l = new Set();
  if (v.nesneler.some(n => VS.KATALOG[n.tip] && VS.KATALOG[n.tip].m)) l.add('assets/mobilya.glb');
  for (const c of v.karakterler) if ((c.gorunum || {}).tip === 'insan' && VS.insan) VS.insan.dosyalar(c).forEach(x => l.add(x));
  if (W.kaplamaDosyalari) W.kaplamaDosyalari(v).forEach(x => l.add(x));
  return [...l];
};

/* ---------- Yardımcılar ---------- */
const koyu = (h, k) => VS.koyulas(h, k);
const METAL = new Set(['#5a6169', '#b0b8bf', '#c9ccd0', '#8f979e', '#6b7178', '#9aa3ab']);
function mat(renk, ek) {
  const a = renk + (ek ? JSON.stringify(ek) : '');
  let m = MC.get(a);
  if (!m) {
    const metal = METAL.has(String(renk).toLowerCase());
    m = new T.MeshStandardMaterial(Object.assign({color: new T.Color(renk), roughness: metal ? 0.42 : 0.78, metalness: metal ? 0.55 : 0}, ek || {}));
    MC.set(a, m);
  }
  return m;
}
function olcekUV(geo, su, sv) { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * su, u.getY(i) * sv); u.needsUpdate = true; return geo; }
function golge(o) { o.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; }
function K(g, w, h, d, x, y, z, renk, ek) {
  const m = new T.Mesh(G.kutu, renk && renk.isMaterial ? renk : mat(renk, ek));
  m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function S(g, r, h, x, y, z, renk, ek, geo) {
  const m = new T.Mesh(geo || G.sil, renk && renk.isMaterial ? renk : mat(renk, ek));
  m.scale.set(r, h, r); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function Y(g, r, x, y, z, renk, sx = 1, sy = 1, sz = 1, geo) {
  const m = new T.Mesh(geo || G.kure, renk && renk.isMaterial ? renk : mat(renk));
  m.scale.set(r * sx, r * sy, r * sz); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
let tohum = 1;
const rast = () => { tohum = (tohum * 16807) % 2147483647; return (tohum - 1) / 2147483646; };
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return h || 1; };
function tuval(w, h, ciz) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  ciz(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace; return t;
}
/* Basit yönlendirme işaretleri (yazısız piktogramlar); her işaret bir kez çizilir */
const PIKTO = new Map();
function piktogram(ad) {
  if (PIKTO.has(ad)) return PIKTO.get(ad);
  const t = tuval(128, 128, (c, w, h) => {
    c.fillStyle = ad === 'yangin' ? '#c8302b' : '#2f7fb5'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffffff'; c.strokeStyle = '#ffffff'; c.lineCap = 'round';
    if (ad === 'yangin') {
      c.fillRect(52, 44, 30, 66); c.beginPath(); c.arc(67, 44, 15, Math.PI, 0); c.fill();
      c.fillRect(60, 20, 14, 12); c.fillRect(70, 20, 30, 6);
      c.lineWidth = 6; c.beginPath(); c.moveTo(56, 34); c.quadraticCurveTo(30, 40, 30, 92); c.stroke();
    } else {
      c.beginPath(); c.moveTo(64, 16); c.bezierCurveTo(70, 34, 98, 58, 98, 82); c.arc(64, 82, 34, 0, Math.PI, false); c.bezierCurveTo(30, 58, 58, 34, 64, 16); c.fill();
    }
  });
  PIKTO.set(ad, t);
  return t;
}
const resimler = new Map();
W.resimAl = id => {
  const a = VS.varlik(id);
  if (!a || a.tur !== 'gorsel') return Promise.resolve(null);
  if (!resimler.has(id)) { const im = new Image(); im.src = a.veri; resimler.set(id, im.decode().then(() => im, () => null)); }
  return resimler.get(id);
};
function doku(id, tekrarX, tekrarY) {
  const a = VS.varlik(id);
  if (!a || a.tur !== 'gorsel') return null;
  const k = id + ':' + (tekrarX || 1) + ':' + (tekrarY || 1);
  if (dokular.has(k)) return dokular.get(k);
  const t = new T.TextureLoader().load(a.veri);
  t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace;
  if (tekrarX) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(tekrarX, tekrarY); }
  dokular.set(k, t);
  return t;
}
/* Yordamsal zemin dokuları: parke, karo, beton, döşeme */
function gurultu(x, w, h, guc, adet) {
  for (let i = 0; i < adet; i++) { x.fillStyle = `rgba(${rast() < 0.5 ? '0,0,0' : '255,255,255'},${rast() * guc})`; x.fillRect(rast() * w, rast() * h, 1 + rast() * 2, 1 + rast() * 2); }
}
function zeminDokusu(desen, renk) {
  const k = 'z:' + desen + renk;
  if (dokular.has(k)) return dokular.get(k);
  tohum = hash(k);
  const ana = new T.Color(renk), hex = d => '#' + ana.clone().offsetHSL(0, 0, d).getHexString();
  const t = tuval(512, 512, (x, w, h) => {
    x.fillStyle = renk; x.fillRect(0, 0, w, h);
    if (desen === 'parke') {
      const sh = 64;
      for (let r = 0; r < h / sh; r++) {
        let ofs = -rast() * 400;
        while (ofs < w) {
          const uz = 220 + rast() * 200;
          x.fillStyle = hex((rast() - 0.5) * 0.08); x.fillRect(ofs, r * sh, uz, sh);
          for (let l = 0; l < 9; l++) { x.strokeStyle = `rgba(60,35,15,${0.05 + rast() * 0.07})`; x.lineWidth = 1 + rast() * 1.5; x.beginPath(); const yy = r * sh + rast() * sh; x.moveTo(ofs, yy); x.bezierCurveTo(ofs + uz * 0.3, yy + (rast() - 0.5) * 8, ofs + uz * 0.6, yy + (rast() - 0.5) * 8, ofs + uz, yy + (rast() - 0.5) * 6); x.stroke(); }
          x.fillStyle = 'rgba(40,25,10,.35)'; x.fillRect(ofs, r * sh, 2, sh);
          ofs += uz;
        }
        x.fillStyle = 'rgba(40,25,10,.3)'; x.fillRect(0, r * sh, w, 2);
      }
    } else if (desen === 'karo' || desen === 'doseme') {
      const n = desen === 'karo' ? 4 : 2, a = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = hex((rast() - 0.5) * 0.04); x.fillRect(i * a, j * a, a, a); }
      gurultu(x, w, h, 0.06, 6000);
      x.strokeStyle = desen === 'karo' ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.12)'; x.lineWidth = desen === 'karo' ? 4 : 2;
      for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * a, 0); x.lineTo(i * a, h); x.stroke(); x.beginPath(); x.moveTo(0, i * a); x.lineTo(w, i * a); x.stroke(); }
    } else if (desen === 'beton') {
      for (let i = 0; i < 60; i++) { const g = x.createRadialGradient(rast() * w, rast() * h, 0, rast() * w, rast() * h, 40 + rast() * 120); g.addColorStop(0, `rgba(${rast() < 0.5 ? '0,0,0' : '255,255,255'},.06)`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      gurultu(x, w, h, 0.12, 14000);
      x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, h - 1); x.lineTo(w, h - 1); x.moveTo(w - 1, 0); x.lineTo(w - 1, h); x.stroke();
    } else {
      gurultu(x, w, h, 0.05, 5000);
    }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  dokular.set(k, t);
  return t;
}
function duvarDokusu(renk) {
  const k = 'd:' + renk;
  if (dokular.has(k)) return dokular.get(k);
  tohum = hash(k);
  const t = tuval(256, 256, (x, w, h) => { x.fillStyle = renk; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${rast() < 0.5 ? '0,0,0' : '255,255,255'},${rast() * 0.018})`; x.fillRect(rast() * w, rast() * h, 1, 1); } });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  dokular.set(k, t);
  return t;
}

/* ---------- Yüzey kaplamaları: fotoğraf tabanlı dokular (ambientCG, CC0) ---------- */
const DOKU = 'assets/doku/';
const dokuResim = new Map(), dokuNesne = new Map(), kaplamaOnbellek = new Map();
W.dokuAl = yol => {
  if (!dokuResim.has(yol)) dokuResim.set(yol, baytAl(yol).then(b => new Promise((coz, red) => {
    const u = URL.createObjectURL(new Blob([b], {type: 'image/webp'}));
    const im = new Image();
    im.onload = () => { URL.revokeObjectURL(u); coz(im); };
    im.onerror = () => { URL.revokeObjectURL(u); red(new Error(yol)); };
    im.src = u;
  })).catch(e => { dokuResim.delete(yol); throw e; }));
  return dokuResim.get(yol);
};
function dokuT(yol, renkli) {
  const k = yol + (renkli ? ':s' : '');
  let t = dokuNesne.get(k);
  if (!t) {
    t = new T.Texture();
    t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
    if (renkli) t.colorSpace = T.SRGBColorSpace;
    W.dokuAl(yol).then(im => { t.image = im; t.needsUpdate = true; }).catch(() => { /* doku yoksa düz renk kalır */ });
    dokuNesne.set(k, t);
  }
  return t;
}
/* Olayın kullandığı kaplama dokuları: odanın, hücrelere özel kaplamaların, zeminin ve tavanın */
function kaplamaKodlari(v) {
  const o = v.oda, ok = VS.odaKaplama(o, v.meta), K = VS.KAPLAMA, l = new Set();
  const ekle = (alan, tur) => { const x = K[alan][tur]; if (x && x.d) l.add(x.d); };
  if (!o.duvarDoku) {
    ekle('duvar', ok.duvar);
    for (const [k, t] of Object.entries(o.duvarKat || {})) { const [x, y] = k.split(',').map(Number); if ((o.duvar[y] || '')[x] === '1') ekle('duvar', t); }
  }
  if (!o.zeminDoku) ekle('zemin', ok.zemin);
  ekle('tavan', ok.tavan);
  return l;
}
W.kaplamaDosyalari = v => {
  const l = [];
  for (const d of kaplamaKodlari(v)) l.push(DOKU + d + '_r.webp', DOKU + d + '_n.webp', DOKU + d + '_p.webp');
  if (v.nesneler.length) l.push(DOKU + 'ayrinti.webp');
  return l;
};
/* Kaplama malzemesi: boyanır dokuların parlaklık ortalaması 0,8'dir, seçilen renk 1/0,8 katıyla çarpılır */
function kaplamaMat(alan, tur, renk) {
  const K = VS.KAPLAMA[alan][tur] || {};
  const anahtar = alan + ':' + tur + ':' + (K.boya || !K.d ? (renk || K.boya || '') : '');
  let m = kaplamaOnbellek.get(anahtar);
  if (m) return m;
  m = new T.MeshStandardMaterial({roughness: K.p ?? 1, metalness: K.metal || 0});
  if (K.d) {
    m.map = dokuT(DOKU + K.d + '_r.webp', true);
    m.normalMap = dokuT(DOKU + K.d + '_n.webp');
    m.roughnessMap = dokuT(DOKU + K.d + '_p.webp');
    if (K.d === 'siva') m.normalScale.set(0.35, 0.35);
    else if (alan === 'duvar' && K.boya) m.normalScale.set(0.7, 0.7);
  }
  if (K.boya) m.color.set(renk || K.boya).multiplyScalar(K.d ? 1.25 : 1);
  else if (!K.d) m.color.set(renk || '#cfc8bd');
  if (!K.d) { m.map = zeminDokusu('duz', '#ffffff'); m.roughness = 0.85; }
  kaplamaOnbellek.set(anahtar, m);
  return m;
}
const kaplamaOlcu = x => (Array.isArray(x.m) ? x.m : [x.m || 1, x.m || 1]);

/* ---------- Mobilya ayrıntısı: nesne uzayında üç yönlü (triplanar) ahşap damarı, kumaş örgüsü, deri ve boya dokusu ---------- */
const AYRINTI_SINIF = {oto: 0, ahsap: 1, kumas: 2, deri: 3, metal: 4, boya: 5};
const AYRINTI_YUMUSAK = new Set(['kanepe', 'koltuk', 'evyatak', 'ciftyatak', 'hali', 'yatak']);
const AYRINTI_DERI = new Set(['muayene', 'ameliyatmasasi']);
let ayrintiDoku = null;
const ayrintiOnbellek = new Map();
function ayrintiYama(m, ay) {
  m.userData.odakAyrinti = ay;
  if (!ayrintiDoku) ayrintiDoku = dokuT(DOKU + 'ayrinti.webp', false);
  m.onBeforeCompile = s => {
    s.uniforms.uOdakDoku = {value: ayrintiDoku};
    s.uniforms.uOdakSinif = {value: AYRINTI_SINIF[ay.sinif] || 0};
    s.uniforms.uOdakYumusak = {value: ay.yumusak ? 1 : ay.deri ? 2 : 0};
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOdakP;\nvarying vec3 vOdakN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 odakS = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
        vOdakP = transformed * odakS;
        vOdakN = objectNormal / max(odakS, vec3(1e-4));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vOdakP;
        varying vec3 vOdakN;
        uniform sampler2D uOdakDoku;
        uniform float uOdakSinif;
        uniform float uOdakYumusak;
        vec3 odakEgim(vec3 sp, vec3 sn, vec2 dh, float yon) {
          vec3 sx = normalize(dFdx(sp)), sy = normalize(dFdy(sp));
          vec3 r1 = cross(sy, sn), r2 = cross(sn, sx);
          float det = dot(sx, r1) * yon;
          vec3 g = sign(det) * (dh.x * r1 + dh.y * r2);
          return normalize(abs(det) * sn - g);
        }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float odakSinif = uOdakSinif;
        if (odakSinif < 0.5) {
          vec3 os = pow(max(diffuseColor.rgb, vec3(0.0)), vec3(0.4545));
          float omx = max(os.r, max(os.g, os.b)), omn = min(os.r, min(os.g, os.b));
          float osat = omx > 0.001 ? (omx - omn) / omx : 0.0;
          float ohue = 0.0;
          if (omx - omn > 0.0001) {
            if (omx == os.r) ohue = mod((os.g - os.b) / (omx - omn), 6.0);
            else if (omx == os.g) ohue = (os.b - os.r) / (omx - omn) + 2.0;
            else ohue = (os.r - os.g) / (omx - omn) + 4.0;
            ohue *= 60.0;
          }
          bool oahsap = ohue > 8.0 && ohue < 45.0 && osat > 0.2 && osat < 0.68 && omx > 0.18;
          odakSinif = oahsap ? 1.0 : (uOdakYumusak > 1.5 ? 3.0 : uOdakYumusak > 0.5 ? 2.0 : 5.0);
        }
        float odakOlc = odakSinif < 1.5 ? 0.7 : odakSinif < 2.5 ? 0.16 : odakSinif < 3.5 ? 0.3 : odakSinif < 4.5 ? 0.14 : 0.09;
        vec3 odakP = vOdakP / odakOlc;
        vec3 odakW = pow(abs(normalize(vOdakN)), vec3(4.0));
        odakW /= max(odakW.x + odakW.y + odakW.z, 1e-4);
        vec4 odakT = texture2D(uOdakDoku, odakP.zy) * odakW.x + texture2D(uOdakDoku, odakP.zx) * odakW.y + texture2D(uOdakDoku, odakP.xy) * odakW.z;
        float odakD = odakSinif < 1.5 ? odakT.r : odakSinif < 2.5 ? odakT.g : odakSinif < 3.5 ? odakT.b : odakSinif < 4.5 ? odakT.r : odakT.b;
        float odakK = odakSinif < 1.5 ? 0.5 : odakSinif < 2.5 ? 0.34 : odakSinif < 3.5 ? 0.22 : odakSinif < 4.5 ? 0.1 : 0.035;
        float odakR = odakSinif < 1.5 ? 0.22 : odakSinif < 2.5 ? 0.08 : odakSinif < 3.5 ? 0.25 : odakSinif < 4.5 ? 0.18 : 0.08;
        float odakB = odakSinif < 1.5 ? 0.5 : odakSinif < 2.5 ? 1.1 : odakSinif < 3.5 ? 0.9 : odakSinif < 4.5 ? 0.25 : 0.22;
        diffuseColor.rgb *= clamp(1.0 + (odakD - 0.5) * 2.0 * odakK, 0.3, 1.8);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (odakD - 0.5) * odakR, 0.04, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = odakEgim(-vViewPosition, normal, vec2(dFdx(odakD), dFdy(odakD)) * odakB, faceDirection);`);
  };
  m.customProgramCacheKey = () => 'odak-ayrinti';
  m.needsUpdate = true;
  return m;
}
/* Mobilyanın malzemesine sınıfı belirlenmiş ayrıntılı kopyası bağlanır; aynı malzeme ve sınıf için tek kopya kullanılır */
function ayrintiSinifi(m, tip) {
  if (m.map) return 'oto';
  if (m.metalness > 0.3) return 'metal';
  const c = m.color.clone().convertLinearToSRGB(), hsl = {};
  c.getHSL(hsl);
  const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b), sat = mx > 0 ? (mx - mn) / mx : 0, h = hsl.h * 360;
  if (h > 8 && h < 45 && sat > 0.2 && sat < 0.68 && mx > 0.18) return 'ahsap';
  if (AYRINTI_YUMUSAK.has(tip)) return 'kumas';
  if (AYRINTI_DERI.has(tip)) return 'deri';
  return 'boya';
}
function ayrintiEkle(g, tip) {
  g.traverse(o => {
    if (!o.isMesh || !o.material || Array.isArray(o.material) || o.userData.ekran || o.material === G.gorunmez) return;
    const m = o.material;
    if (!m.isMeshStandardMaterial || m.transparent || m.userData.odakAyrinti || (m.emissiveIntensity > 0.3 && m.emissive && m.emissive.getHex())) return;
    const sinif = ayrintiSinifi(m, tip), yumusak = AYRINTI_YUMUSAK.has(tip), deri = AYRINTI_DERI.has(tip);
    const k = m.uuid + ':' + sinif + ':' + (yumusak ? 1 : deri ? 2 : 0);
    let a = ayrintiOnbellek.get(k);
    if (!a) { a = ayrintiYama(m.clone(), {sinif, yumusak, deri}); ayrintiOnbellek.set(k, a); }
    o.material = a;
  });
  return g;
}
/* Ayrıntılı malzemenin kopyası da aynı yamayı taşır (vurgulama ve durum gösterimleri için) */
function malzemeKopya(a) {
  const b = a.clone();
  if (a.userData && a.userData.odakAyrinti) ayrintiYama(b, a.userData.odakAyrinti);
  return b;
}

function geometriler() {
  if (G.kutu) return;
  G.kutu = new T.RoundedBoxGeometry(1, 1, 1, 2, 0.035);
  G.duz = new T.BoxGeometry(1, 1, 1);
  G.sil = new T.CylinderGeometry(1, 1, 1, 24);
  G.saksi = new T.CylinderGeometry(1, 0.74, 1, 24);
  G.govde = new T.CylinderGeometry(1, 0.84, 1, 20);
  G.kure = new T.SphereGeometry(1, 24, 16);
  G.kep = new T.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);
  G.yarim = new T.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  G.koni = new T.ConeGeometry(1, 1, 24);
  G.daire = new T.CircleGeometry(1, 28);
  G.duzlem = new T.PlaneGeometry(1, 1);
  G.gorunmez = new T.MeshBasicMaterial({visible: false});
  G.teker = new T.TorusGeometry(1, 0.07, 8, 32);
  /* Nesne atölyesinin ek şekilleri: sınır kutusu 1 x 1 x 1 ve merkezi başlangıçta */
  G.kapsul = new T.CapsuleGeometry(0.5, 1, 6, 18).scale(1, 0.5, 1);
  G.halka = new T.TorusGeometry(0.35, 0.15, 14, 36).rotateX(Math.PI / 2).scale(1, 1 / 0.3, 1);
  G.piramit = new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4);
  const kama = new T.Shape(); kama.moveTo(-0.5, -0.5); kama.lineTo(0.5, -0.5); kama.lineTo(-0.5, 0.5); kama.closePath();
  G.kama = new T.ExtrudeGeometry(kama, {depth: 1, bevelEnabled: false}).translate(0, 0, -0.5);
  G.yarimkure = new T.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2, 1).translate(0, -0.5, 0);
}
function hazirla() {
  if (renderer) return;
  geometriler();
  const mobil = matchMedia('(pointer: coarse)').matches;
  renderer = new T.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobil ? 1.5 : 1.75));
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.xr.enabled = true;
  renderer.domElement.tabIndex = 0;
  $('#sahne').appendChild(renderer.domElement);
  sahne = new T.Scene();
  sahne.background = new T.Color('#cfd6dc');
  const pm = new T.PMREMGenerator(renderer);
  sahne.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
  sahne.environmentIntensity = 0.55;
  sahne.add(new T.HemisphereLight(0xf4f6ff, 0x8a8070, 0.55));
  gunes = new T.DirectionalLight(0xfff1de, 2.1);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(mobil ? 1024 : 2048, mobil ? 1024 : 2048);
  gunes.shadow.bias = -0.0004; gunes.shadow.normalBias = 0.025; gunes.shadow.radius = 3;
  sahne.add(gunes); sahne.add(gunes.target);
  kamera = new T.PerspectiveCamera(68, 1, 0.05, 80);
  rig = new T.Group(); rig.add(kamera); sahne.add(rig);
  imzaKur();
  saat = new T.Timer();
  isin = new T.Raycaster();
  const sahneGozcu = new ResizeObserver(boyut);
  sahneGozcu.observe($('#sahne'));
  olaylar();
  vrKur();
}
function boyut() {
  if (!renderer || renderer.xr.isPresenting) return;
  const r = $('#sahne').getBoundingClientRect();
  if (!r.width || !r.height) return;
  renderer.setSize(r.width, r.height, false);
  kamera.aspect = r.width / r.height;
  /* Dikey telefonda görüş açısı büyür; aksi hâlde yanlar görünmez ve sahne aşırı yakın durur */
  kamera.fov = kamera.aspect >= 1.15 ? 68 : Math.min(84, Math.max(68, 2 * Math.atan(Math.tan(28 * Math.PI / 180) / kamera.aspect) * 180 / Math.PI));
  kamera.updateProjectionMatrix();
  imzaYerlestir();
}
/* Filigran: kameraya bağlı, her zaman en üstte çizilen silik işaret; ekran görüntüsünde ve sanal gerçeklikte de görünür */
let imza = null, imzaVr = null;
function imzaKur() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 64;
  const x = c.getContext('2d');
  if (VS.filigran && VS.filigran.ciz) VS.filigran.ciz(x, 10, 32, 30, 'rgba(255,255,255,.95)', 'rgba(0,0,0,.65)');
  else { x.font = '600 30px sans-serif'; x.fillStyle = '#fff'; x.fillText('ODAK | AIARC', 10, 42); }
  const doku = new T.CanvasTexture(c);
  doku.colorSpace = T.SRGBColorSpace;
  const m = new T.MeshBasicMaterial({map: doku, transparent: true, opacity: 0.5, depthTest: false, depthWrite: false, toneMapped: false, fog: false});
  imza = new T.Mesh(new T.PlaneGeometry(1, 0.125), m);
  imza.renderOrder = 10000; imza.frustumCulled = false; imza.name = 'odak-imza';
  kamera.add(imza);
  imzaYerlestir();
}
function imzaYerlestir() {
  if (!imza || !renderer) return;
  const vr = renderer.xr.isPresenting;
  const r = vr ? null : renderer.domElement.getBoundingClientRect(), d = 0.3;
  if (vr === imzaVr && !vr && imza.userData.a === kamera.aspect && imza.userData.w === r.width) return;
  imzaVr = vr;
  if (vr) { imza.scale.setScalar(0.15); imza.position.set(-0.17, -0.21, -0.72); return; }
  imza.userData.w = r.width;
  const yy = Math.tan(T.MathUtils.degToRad(kamera.fov / 2)) * d, xx = yy * kamera.aspect;
  const birim = 2 * xx / Math.max(1, r.width), gen = 150 * birim;
  imza.scale.setScalar(gen);
  imza.position.set(-xx + gen / 2 + 12 * birim, -yy + gen * 0.0625 + 10 * birim, -d);
  imza.userData.a = kamera.aspect;
}
W.imzaVar = () => !!(imza && imza.parent === kamera && imza.visible && imza.material.opacity >= 0.45);

/* ---------- Nesne modelleri: ön yüz yerel +Z yönündedir ---------- */
let mobilya = null;
const kutuOnbellek = new Map();
/* Açık lisanslı (CC0) mobilya modelini katalog ölçüsüne oturtur */
function hazirModel(n, k) {
  const kaynak = mobilya && mobilya.scene.getObjectByName(k.m);
  if (!kaynak) return null;
  const m = kaynak.clone(true);
  m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);
  m.updateMatrixWorld(true);
  let b = kutuOnbellek.get(k.m);
  if (!b) { b = new T.Box3().setFromObject(m); kutuOnbellek.set(k.m, b); }
  const bw = b.max.x - b.min.x || 1, bh = b.max.y - b.min.y || 1, bd = b.max.z - b.min.z || 1;
  const w = n.genislik || k.w;
  let sx = w / bw, sy = k.h / bh, sz = k.d / bd;
  if (k.oran) sx = sy = sz = Math.min(sx, sy, sz);
  m.scale.set(sx, sy, sz);
  const g = new T.Group();
  const [fw, fd] = VS.ayak({tip: n.tip, rot: 0, genislik: n.genislik});
  if (k.duvarda) m.position.set(-(b.min.x + b.max.x) / 2 * sx, k.duvarda - b.min.y * sy, -fd * HUC / 2 - b.min.z * sz + 0.006);
  else m.position.set(-(b.min.x + b.max.x) / 2 * sx, -b.min.y * sy, -(b.min.z + b.max.z) / 2 * sz);
  golge(m);
  g.add(m);
  return g;
}
/* Nesne atölyesinde tanımlanan nesne: parçalardan ya da yüklenen modelden */
const MALZEME = {mat: {roughness: 0.85, metalness: 0}, parlak: {roughness: 0.28, metalness: 0}, metal: {roughness: 0.32, metalness: 0.85}, ahsap: {roughness: 0.68, metalness: 0}, cam: {roughness: 0.05, metalness: 0, transparent: true, opacity: 0.38}, isik: {roughness: 0.5, metalness: 0, emissiveIntensity: 1.2}};
function ozelModel(o) {
  const g = new T.Group();
  const geo = {kutu: G.kutu, silindir: G.sil, kure: G.kure, koni: G.koni, pano: G.duz, kapsul: G.kapsul, halka: G.halka, piramit: G.piramit, kama: G.kama, yarimkure: G.yarimkure};
  (o.parcalar || []).forEach((p, i) => {
    const ek = Object.assign({}, MALZEME[p.malzeme] || MALZEME.mat);
    if (p.malzeme === 'isik') ek.emissive = new T.Color(p.renk);
    const m = new T.Mesh(geo[p.sekil] || G.kutu, mat(p.renk || '#8a8f96', ek));
    const w = Math.max(0.005, p.w), h = Math.max(0.005, p.h), d = Math.max(0.005, p.d);
    if (p.sekil === 'silindir' || p.sekil === 'koni') m.scale.set(w / 2, h, d / 2);
    else if (p.sekil === 'kure') m.scale.set(w / 2, h / 2, d / 2);
    else m.scale.set(w, h, d);
    m.position.set(p.x || 0, (p.y || 0) + h / 2, p.z || 0);
    m.rotation.set((p.rx || 0) * Math.PI / 180, (p.ry || 0) * Math.PI / 180, (p.rz || 0) * Math.PI / 180);
    m.castShadow = true; m.receiveShadow = true;
    m.userData.parca = i;
    g.add(m);
  });
  if (o.glb && VS.varlik(o.glb) && o._sahne) { const c = o._sahne.clone(true); g.add(golge(c)); }
  return g;
}
W.ozelModel = o => { geometriler(); return ozelModel(o); };
/* Atölyedeki dönüştürme tutamacı (taşıma, döndürme, ölçekleme) yalnızca gerektiğinde indirilir */
W.donusturucu = async () => {
  if (!T.TransformControls) { const m = await import(KAYNAK + 'examples/jsm/controls/TransformControls.js'); T.TransformControls = m.TransformControls; }
  return T.TransformControls;
};
W.ozelGlbHazirla = async o => {
  const a = o.glb && VS.varlik(o.glb);
  if (!a) { o._sahne = null; return; }
  const gltf = await new T.GLTFLoader().parseAsync(veriTampon(a.veri), '');
  const s = gltf.scene;
  const kutu = new T.Box3().setFromObject(s), b = new T.Vector3(); kutu.getSize(b);
  const olc = o.olcu || {w: 1, h: 1, d: 1};
  const k = Math.min(olc.w / (b.x || 1), olc.h / (b.y || 1), olc.d / (b.z || 1));
  s.scale.setScalar(k);
  const k2 = new T.Box3().setFromObject(s), m = new T.Vector3(); k2.getCenter(m);
  s.position.set(-m.x, -k2.min.y, -m.z);
  const sar = new T.Group(); sar.add(s);
  Object.defineProperty(o, '_sahne', {value: sar, enumerable: false, writable: true, configurable: true});
};
function model(n) {
  const k = VS.tur(n.tip);
  if (k.ozel) return ozelModel(k.ozel);
  if (k.m && mobilya) { const hm = hazirModel(n, k); if (hm) return hm; }
  const g = new T.Group(), r = k.renk, w = k.w, d = k.d, h = k.h;
  tohum = hash(n.id);
  const metal = '#5a6169', ay = koyu(r, 0.72);
  const bacak4 = (gw, gd, gh, kal = 0.05, renk = ay, ic = 0.05) => {
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K(g, kal, gh, kal, x * (gw / 2 - ic), 0, z * (gd / 2 - ic), renk);
  };
  switch (n.tip) {
    case 'masa': case 'ogrmasa': case 'yemek':
      K(g, w, 0.04, d, 0, h - 0.04, 0, r); bacak4(w, d, h - 0.04);
      if (n.tip === 'ogrmasa') { K(g, w - 0.12, 0.5, 0.02, 0, 0.22, d / 2 - 0.05, ay); K(g, 0.42, 0.55, d - 0.12, -(w / 2 - 0.27), 0.16, 0, r); K(g, 0.12, 0.02, 0.01, -(w / 2 - 0.27), 0.6, d / 2 - 0.05, '#444'); }
      break;
    case 'sira':
      K(g, w, 0.035, 0.44, 0, 0.7, 0.22, r); K(g, w - 0.08, 0.02, 0.36, 0, 0.56, 0.22, metal);
      K(g, w, 0.04, 0.3, 0, 0.42, -0.27, r); K(g, w, 0.28, 0.03, 0, 0.5, -0.41, r);
      for (const x of [-1, 1]) { K(g, 0.04, 0.7, 0.04, x * (w / 2 - 0.05), 0, 0.35, metal); K(g, 0.04, 0.7, 0.04, x * (w / 2 - 0.05), 0, 0.06, metal); K(g, 0.04, 0.42, 0.04, x * (w / 2 - 0.05), 0, -0.38, metal); K(g, 0.04, 0.04, 0.82, x * (w / 2 - 0.05), 0.12, -0.02, metal); }
      break;
    case 'sandalye':
      K(g, 0.44, 0.045, 0.42, 0, 0.42, 0, r);
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K(g, 0.035, 0.42, 0.035, x * 0.19, 0, z * 0.18, '#3d4248');
      K(g, 0.44, 0.34, 0.035, 0, 0.56, -0.2, r); K(g, 0.035, 0.5, 0.035, -0.19, 0.42, -0.2, '#3d4248'); K(g, 0.035, 0.5, 0.035, 0.19, 0.42, -0.2, '#3d4248');
      break;
    case 'koltuk': case 'kanepe': {
      const ac = koyu(r, 1.12);
      K(g, w, 0.22, d - 0.04, 0, 0.1, 0.02, r);
      K(g, w - 0.32, 0.12, d - 0.3, 0, 0.32, 0.1, ac);
      K(g, w, 0.46, 0.2, 0, 0.32, -(d / 2 - 0.12), r);
      K(g, 0.16, 0.26, d - 0.04, -(w / 2 - 0.08), 0.32, 0.02, r); K(g, 0.16, 0.26, d - 0.04, w / 2 - 0.08, 0.32, 0.02, r);
      bacak4(w, d, 0.1, 0.05, '#3b3027', 0.08);
      break;
    }
    case 'sehpa':
      K(g, w, 0.04, d, 0, 0.41, 0, r); bacak4(w, d, 0.41); K(g, w - 0.1, 0.02, d - 0.1, 0, 0.12, 0, ay);
      break;
    case 'yatak':
      K(g, 1.95, 0.08, 0.9, 0, 0.42, 0, '#9aa3ab'); K(g, 1.9, 0.14, 0.86, 0, 0.5, 0, '#f4f6f7');
      K(g, 0.34, 0.1, 0.6, -0.72, 0.64, 0, '#ffffff'); K(g, 1.0, 0.03, 0.88, 0.36, 0.64, 0, '#8fb3c9');
      K(g, 0.05, 0.55, 0.9, -0.97, 0.42, 0, '#c4ccd2'); K(g, 0.05, 0.35, 0.9, 0.97, 0.42, 0, '#c4ccd2');
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { K(g, 0.05, 0.42, 0.05, x * 0.9, 0, z * 0.4, '#8a939b'); S(g, 0.04, 0.03, x * 0.9, 0, z * 0.4, '#2d3238'); }
      break;
    case 'muayene': {
      K(g, 1.2, 0.6, 0.6, 0.12, 0, 0, '#d7dde1'); K(g, 1.9, 0.1, 0.68, 0, 0.6, 0, '#5d7f8f');
      const b = K(g, 0.55, 0.08, 0.66, -0.66, 0.72, 0, '#5d7f8f'); b.rotation.z = -0.28;
      K(g, 1.5, 0.004, 0.5, 0.15, 0.7, 0, '#f6f7f8'); K(g, 0.5, 0.2, 0.34, 0.55, 0, 0.5, '#c7ced3');
      break;
    }
    case 'dolap':
      K(g, w, h, d, 0, 0, 0, r); K(g, 0.012, h - 0.12, 0.006, 0, 0.06, d / 2 + 0.002, koyu(r, 0.6));
      K(g, 0.02, 0.2, 0.025, -0.07, 1.0, d / 2 + 0.012, '#6b6f75'); K(g, 0.02, 0.2, 0.025, 0.07, 1.0, d / 2 + 0.012, '#6b6f75');
      K(g, w + 0.03, 0.04, d + 0.03, 0, h - 0.04, 0, koyu(r, 0.85));
      break;
    case 'raf': {
      K(g, 0.03, h, d, -(w / 2 - 0.015), 0, 0, r); K(g, 0.03, h, d, w / 2 - 0.015, 0, 0, r); K(g, w, h, 0.02, 0, 0, -d / 2 + 0.01, koyu(r, 0.75));
      const kitap = ['#8c2f39', '#2f5f8a', '#3f6f4a', '#c79a2c', '#5a4a7a', '#7a5230', '#2d3238'];
      for (const y of [0.02, 0.42, 0.82, 1.22, 1.62]) {
        K(g, w - 0.06, 0.025, d - 0.02, 0, y, 0.01, r);
        if (y > 1.6) continue;
        let x = -w / 2 + 0.06;
        while (x < w / 2 - 0.12 && rast() > 0.04) {
          const bw = 0.025 + rast() * 0.035, bh = 0.2 + rast() * 0.12;
          if (rast() < 0.82) K(g, bw, bh, d * 0.72, x + bw / 2, y + 0.025, 0.02, kitap[Math.floor(rast() * kitap.length)]);
          x += bw + 0.004;
        }
      }
      break;
    }
    case 'komodin':
      K(g, w, h, d, 0, 0, 0, r); K(g, w - 0.06, 0.01, 0.006, 0, h * 0.55, d / 2 + 0.002, koyu(r, 0.6)); Y(g, 0.015, 0, h * 0.75, d / 2 + 0.012, '#6b6f75');
      break;
    case 'buzdolabi':
      K(g, w, h, d, 0, 0, 0, '#e8ebee'); K(g, w - 0.02, 0.01, 0.006, 0, 1.2, d / 2 + 0.002, '#9aa3ab');
      K(g, 0.03, 0.34, 0.03, w / 2 - 0.09, 1.3, d / 2 + 0.02, '#9aa3ab'); K(g, 0.03, 0.5, 0.03, w / 2 - 0.09, 0.62, d / 2 + 0.02, '#9aa3ab');
      break;
    case 'lavabo':
      K(g, 0.6, 0.78, 0.46, 0, 0, 0, '#c9cdd1'); K(g, 0.62, 0.07, 0.5, 0, 0.78, 0, '#f5f6f7'); K(g, 0.42, 0.012, 0.3, 0, 0.845, 0.04, '#d3dbe0');
      S(g, 0.016, 0.18, 0, 0.85, -0.17, '#a9b0b8'); K(g, 0.022, 0.022, 0.12, 0, 1.0, -0.12, '#a9b0b8');
      K(g, 0.5, 0.62, 0.02, 0, 1.2, -0.24, new T.MeshBasicMaterial({color: 0xcfe2ea}));
      break;
    case 'hali':
      K(g, w, 0.008, d, 0, 0, 0, r); K(g, w - 0.18, 0.01, d - 0.18, 0, 0, 0, koyu(r, 1.18)); K(g, w - 0.5, 0.012, d - 0.5, 0, 0, 0, r);
      break;
    case 'bitki':
      S(g, 0.17, 0.32, 0, 0, 0, '#b5653c', null, G.saksi); S(g, 0.15, 0.01, 0, 0.32, 0, '#4a3628');
      Y(g, 0.27, 0, 0.62, 0, '#4f7d4a'); Y(g, 0.2, 0.13, 0.86, 0.05, '#5d8f57'); Y(g, 0.18, -0.12, 0.8, -0.08, '#46723f'); Y(g, 0.15, 0, 1.03, -0.02, '#5d8f57');
      break;
    case 'cop':
      S(g, 0.16, 0.42, 0, 0, 0, '#6b7178'); S(g, 0.17, 0.025, 0, 0.42, 0, '#4f545a');
      break;
    case 'tahta': {
      K(g, 2.4, 1.24, 0.03, 0, 0.9, -0.21, '#9aa1a8');
      const t = tuval(1024, 512, (c, cw, ch) => {
        c.fillStyle = '#f8f9fa'; c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#2f5f9a'; c.lineWidth = 4; c.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const y = 70 + i * 62, uz = 220 + rast() * 420;
          c.beginPath(); c.moveTo(70, y);
          for (let x = 70; x < 70 + uz; x += 14) c.lineTo(x, y + Math.sin(x * 0.09 + i) * 6 + (rast() - 0.5) * 4);
          c.stroke();
        }
        c.strokeStyle = '#b8452f'; c.beginPath(); c.arc(820, 200, 70, 0, 6.28); c.stroke();
      });
      K(g, 2.34, 1.18, 0.012, 0, 0.93, -0.19, new T.MeshLambertMaterial({map: t})).userData.ekran = true;
      K(g, 2.0, 0.03, 0.08, 0, 0.88, -0.15, '#9aa1a8');
      K(g, 0.12, 0.02, 0.02, -0.5, 0.91, -0.14, '#2f5f9a'); K(g, 0.12, 0.02, 0.02, -0.3, 0.91, -0.14, '#b8452f');
      break;
    }
    case 'bilgisayar': {
      K(g, 0.2, 0.015, 0.15, 0, 0, -0.05, '#2d3238'); K(g, 0.04, 0.17, 0.03, 0, 0.015, -0.07, '#2d3238');
      K(g, 0.54, 0.33, 0.025, 0, 0.16, -0.05, '#1d2126');
      K(g, 0.5, 0.29, 0.004, 0, 0.18, -0.036, new T.MeshBasicMaterial({color: 0x3f6f9a})).userData.ekran = true;
      K(g, 0.42, 0.018, 0.14, 0, 0, 0.16, '#e3e5e8');
      break;
    }
    case 'tv':
      K(g, 1.2, 0.45, 0.4, 0, 0, 0, '#3b3f45'); K(g, 1.1, 0.64, 0.05, 0, 0.5, -0.05, '#15171a');
      K(g, 1.05, 0.59, 0.004, 0, 0.525, -0.023, new T.MeshBasicMaterial({color: 0x26313d})).userData.ekran = true;
      break;
    case 'tezgah':
      K(g, w, 0.06, d, 0, 0.84, 0, '#8b6b4c'); bacak4(w, d, 0.84, 0.06, '#5f6b75');
      K(g, w - 0.12, 0.03, d - 0.12, 0, 0.2, 0, '#5f6b75'); K(g, w, 0.8, 0.03, 0, 0.92, -d / 2 + 0.02, '#c9b28f');
      for (let i = 0; i < 7; i++) K(g, 0.03 + rast() * 0.05, 0.14 + rast() * 0.16, 0.03, -w / 2 + 0.2 + i * 0.25, 1.25, -d / 2 + 0.05, ['#3a3f45', '#b4453a', '#3f6f8f'][i % 3]);
      K(g, 0.18, 0.12, 0.2, w / 2 - 0.25, 0.9, d / 2 - 0.15, '#3f6f8f');
      break;
    case 'torna': {
      K(g, 0.45, 0.85, 0.6, -0.6, 0, 0, '#3d6680'); K(g, 0.45, 0.85, 0.6, 0.6, 0, 0, '#3d6680');
      K(g, 1.8, 0.22, 0.45, 0, 0.85, 0, r); K(g, 0.45, 0.42, 0.5, -0.66, 1.07, 0, r);
      const ay2 = S(g, 0.11, 0.12, -0.38, 1.22, 0, '#9aa3ab'); ay2.rotation.z = Math.PI / 2; ay2.position.y = 1.28;
      K(g, 0.14, 0.14, 0.14, 0.05, 1.07, 0.08, '#2f3b44'); K(g, 0.25, 0.25, 0.3, 0.72, 1.07, 0, r);
      K(g, 1.7, 0.04, 0.55, 0, 0.8, 0.05, '#7a8a96'); K(g, 1.8, 0.03, 0.02, 0, 0.86, 0.235, '#f2c200');
      K(g, 0.22, 0.16, 0.02, -0.66, 1.18, 0.26, '#2d3238'); Y(g, 0.022, -0.7, 1.24, 0.275, '#d33'); Y(g, 0.022, -0.62, 1.24, 0.275, '#2a8a4a');
      break;
    }
    case 'matkap':
      K(g, 0.45, 0.06, 0.5, 0, 0, 0, '#3e5f4f'); S(g, 0.04, 1.5, 0, 0.06, -0.15, '#9aa3ab');
      K(g, 0.32, 0.03, 0.32, 0, 0.85, 0.03, r); K(g, 0.28, 0.3, 0.46, 0, 1.35, 0, r); K(g, 0.2, 0.22, 0.2, 0, 1.6, -0.16, koyu(r, 0.82));
      S(g, 0.022, 0.2, 0, 1.15, 0.12, '#b0b8bf');
      break;
    case 'aletdolap':
      K(g, w, h, d, 0, 0, 0, r);
      for (let i = 0; i < 6; i++) { K(g, w - 0.06, 0.012, 0.006, 0, 0.2 + i * 0.23, d / 2 + 0.002, koyu(r, 0.6)); K(g, 0.26, 0.02, 0.02, 0, 0.3 + i * 0.23, d / 2 + 0.012, '#c8cdd2'); }
      break;
    case 'iskele':
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) S(g, 0.025, 2.4, x * (w / 2 - 0.05), 0, z * (d / 2 - 0.05), r);
      for (const y of [1.0, 1.95]) { K(g, w - 0.1, 0.04, 0.04, 0, y, d / 2 - 0.05, r); K(g, w - 0.1, 0.04, 0.04, 0, y, -(d / 2 - 0.05), r); K(g, 0.04, 0.04, d - 0.1, w / 2 - 0.05, y, 0, r); K(g, 0.04, 0.04, d - 0.1, -(w / 2 - 0.05), y, 0, r); }
      K(g, w - 0.08, 0.04, d - 0.08, 0, 1.92, 0, '#9b7b4f');
      break;
    case 'koni': {
      K(g, 0.38, 0.03, 0.38, 0, 0, 0, '#e85d12');
      const c = new T.Mesh(G.koni, mat('#ff6a1a')); c.scale.set(0.15, 0.56, 0.15); c.position.y = 0.31; g.add(c);
      S(g, 0.088, 0.07, 0, 0.27, 0, '#ffffff');
      break;
    }
    case 'serum':
      S(g, 0.26, 0.02, 0, 0.04, 0, '#9aa3ab'); S(g, 0.013, 1.8, 0, 0.05, 0, '#b0b8bf'); K(g, 0.32, 0.012, 0.012, 0, 1.82, 0, '#b0b8bf');
      K(g, 0.12, 0.2, 0.04, 0.13, 1.58, 0, '#d7e8f2', {transparent: true, opacity: 0.82}); S(g, 0.004, 0.78, 0.13, 0.8, 0, '#d7e8f2');
      break;
    case 'monitor': {
      S(g, 0.24, 0.03, 0, 0.04, 0, '#3a4047'); S(g, 0.02, 1.02, 0, 0.06, 0, '#9aa3ab');
      K(g, 0.42, 0.32, 0.12, 0, 1.06, 0, '#3a4047');
      const t = tuval(512, 384, (c, cw, ch) => {
        c.fillStyle = '#05080a'; c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#38e07b'; c.lineWidth = 4; c.beginPath();
        for (let x = 0; x < cw; x++) { const f = (x % 128) / 128; let y = 150; if (f > 0.4 && f < 0.44) y = 150 - (f - 0.4) * 2500; else if (f >= 0.44 && f < 0.48) y = 50 + (f - 0.44) * 4000; else if (f >= 0.48 && f < 0.5) y = 210 - (f - 0.48) * 3000; x ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.stroke();
        c.fillStyle = '#38e07b'; c.font = '600 64px sans-serif'; c.fillText('78', 30, 330);
        c.fillStyle = '#6fc7ff'; c.fillText('97', 220, 330);
      });
      K(g, 0.37, 0.26, 0.004, 0, 1.09, 0.062, new T.MeshBasicMaterial({map: t})).userData.ekran = true;
      break;
    }
    case 'ilac':
      K(g, 0.1, 0.06, 0.05, -0.06, 0, 0, '#ffffff'); K(g, 0.09, 0.05, 0.045, 0.06, 0, 0.03, '#e94f37'); K(g, 0.08, 0.05, 0.04, -0.02, 0.06, -0.01, '#3d6fb6'); K(g, 0.1, 0.005, 0.06, 0.04, 0, 0.11, '#cfd4d8');
      break;
    case 'fatura': {
      const a = K(g, 0.21, 0.004, 0.297, 0, 0, 0, '#f8f6ef'); a.rotation.y = 0.12;
      const b = K(g, 0.21, 0.004, 0.297, 0.03, 0.004, 0.02, '#fdfcf7'); b.rotation.y = -0.16;
      K(g, 0.07, 0.002, 0.03, 0.06, 0.009, -0.08, '#c43c2b');
      for (let i = 0; i < 5; i++) K(g, 0.13, 0.001, 0.006, 0.02, 0.009, -0.03 + i * 0.03, '#9aa1a8');
      break;
    }
    case 'defter':
      K(g, 0.21, 0.016, 0.29, 0, 0, 0, '#3d6fb6'); K(g, 0.2, 0.012, 0.284, 0.006, 0.002, 0, '#f4f1e8');
      break;
    case 'oyuncak':
      Y(g, 0.07, -0.1, 0.07, 0, '#e94f37'); K(g, 0.07, 0.07, 0.07, 0.08, 0, 0.03, '#f4b400'); K(g, 0.06, 0.06, 0.06, 0.08, 0.07, 0.03, '#3d6fb6');
      Y(g, 0.06, 0.0, 0.06, -0.12, '#a47b55'); Y(g, 0.045, 0.0, 0.15, -0.12, '#a47b55'); K(g, 0.12, 0.08, 0.08, 0.13, 0, -0.12, '#f2efe6');
      break;
    case 'sise':
      S(g, 0.042, 0.2, 0, 0, 0, '#6aa36f', {transparent: true, opacity: 0.85}); S(g, 0.016, 0.09, 0, 0.2, 0, '#6aa36f', {transparent: true, opacity: 0.85}); S(g, 0.018, 0.02, 0, 0.29, 0, '#d8d8d8');
      break;
    case 'gozluk':
      K(g, 0.16, 0.045, 0.065, 0, 0, 0, '#3b3b3b'); K(g, 0.16, 0.004, 0.066, 0, 0.03, 0, '#555');
      break;
    case 'canta': {
      K(g, 0.42, 0.28, 0.16, 0, 0, 0, '#7a4b2e'); K(g, 0.42, 0.12, 0.006, 0, 0.16, 0.083, '#6a3f26');
      K(g, 0.08, 0.06, 0.04, 0.1, 0.27, 0.02, '#ffffff'); K(g, 0.07, 0.05, 0.035, -0.02, 0.27, 0.02, '#e94f37');
      const sap = new T.Mesh(new T.TorusGeometry(0.1, 0.012, 6, 16, Math.PI), mat('#5a3420')); sap.position.y = 0.28; g.add(sap);
      break;
    }
    case 'belge':
      K(g, 0.21, 0.003, 0.297, 0, 0, 0, '#ffffff');
      for (let i = 0; i < 7; i++) K(g, i ? 0.15 : 0.09, 0.001, 0.006, i ? 0 : -0.03, 0.0035, -0.11 + i * 0.03, i ? '#9aa1a8' : '#c43c2b');
      break;
    case 'bakimdefter':
      K(g, 0.24, 0.04, 0.31, 0, 0, 0, '#2f5f3a'); K(g, 0.22, 0.032, 0.29, 0.012, 0.004, 0, '#f2efe6');
      break;
    case 'kapak': {
      const p = new T.Group(); p.rotation.x = -0.24; p.position.z = -0.16; g.add(p);
      K(p, 0.82, 0.56, 0.025, 0, 0, 0, '#f2c200'); K(p, 0.025, 0.52, 0.24, 0.4, 0, 0.11, '#d4a900'); K(p, 0.2, 0.1, 0.004, 0, 0.3, 0.014, '#1d1d1d');
      break;
    }
    case 'ilkyardim':
      K(g, 0.34, 0.2, 0.24, 0, 0, 0, '#d93a2b'); K(g, 0.13, 0.004, 0.036, 0, 0.2, 0, '#ffffff'); K(g, 0.036, 0.004, 0.13, 0, 0.2, 0, '#ffffff');
      K(g, 0.1, 0.03, 0.06, 0.25, 0, 0.05, '#f4f1e8');
      break;
    case 'kask':
      Y(g, 0.13, 0, 0.02, 0, '#f5d000', 1, 0.85, 1.1, G.yarim); S(g, 0.165, 0.012, 0, 0.015, 0.02, '#f5d000');
      break;
    case 'gorsel': case 'poster': {
      const pw = n.genislik || 1, ph = n.yukseklik || 1;
      const t = n.varlik ? doku(n.varlik) : null;
      const yuz = t ? new T.MeshBasicMaterial({map: t, color: 0xf2f2f2}) : mat('#f4f4f4');
      if (n.tip === 'gorsel') {
        const alt = 0.32;
        K(g, pw + 0.06, ph + 0.06, 0.035, 0, alt - 0.03, 0, '#2d3238');
        const p = new T.Mesh(G.duzlem, yuz); p.scale.set(pw, ph, 1); p.position.set(0, alt + ph / 2, 0.019); g.add(p);
        K(g, 0.05, alt, 0.36, -pw * 0.34, 0, 0, '#2d3238'); K(g, 0.05, alt, 0.36, pw * 0.34, 0, 0, '#2d3238');
      } else {
        const z = -d / 2 + 0.03, cy = Math.max(ph / 2 + 0.5, 1.5);
        K(g, pw + 0.05, ph + 0.05, 0.02, 0, cy - ph / 2 - 0.025, z - 0.005, '#3a3d42');
        const p = new T.Mesh(G.duzlem, yuz); p.scale.set(pw, ph, 1); p.position.set(0, cy, z + 0.007); g.add(p);
      }
      break;
    }
    case 'ameliyatmasasi': {
      /* baş yerel -x yönündedir (yatan etmenin başı) */
      const krm = '#b0b8bf';
      K(g, 0.78, 0.05, 0.56, 0.1, 0, 0, '#9aa3ab'); K(g, 0.3, 0.7, 0.26, 0.1, 0.05, 0, '#c9cfd4'); K(g, 0.42, 0.08, 0.34, 0.1, 0.72, 0, krm);
      K(g, 2.0, 0.05, 0.5, 0, 0.8, 0, krm);
      let x = -1.0;
      for (const [uz, ek] of [[0.34, 0.04], [0.66, 0], [0.46, 0], [0.48, 0]]) { K(g, uz - 0.012, 0.09 + ek, 0.52, x + uz / 2, 0.85, 0, '#33414c'); x += uz; }
      for (const z of [-0.27, 0.27]) K(g, 1.94, 0.03, 0.02, 0, 0.84, z, krm);
      for (const [dx, dz] of [[-0.25, -0.22], [-0.25, 0.22], [0.45, -0.22], [0.45, 0.22]]) S(g, 0.035, 0.05, dx, 0, dz, '#2d3238');
      break;
    }
    case 'ameliyatlambasi': {
      const krm = '#c9ccd0';
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, kol = new T.Group(); kol.rotation.y = a; g.add(kol); K(kol, 0.04, 0.04, 0.34, 0, 0.06, 0.17, '#5a6169'); S(kol, 0.03, 0.04, 0, 0, 0.33, '#2d3238'); }
      S(g, 0.05, 0.08, 0, 0.08, 0, '#5a6169'); S(g, 0.032, 1.85, 0, 0.16, 0, krm);
      K(g, 0.05, 0.05, 0.74, 0, 1.98, 0.36, krm); S(g, 0.025, 0.2, 0, 1.8, 0.72, krm);
      const bas = Y(g, 0.34, 0, 1.78, 0.72, '#eef1f3', 1, 0.3, 1, G.yarim); bas.rotation.x = Math.PI;
      const led = new T.Mesh(G.sil, mat('#fffaf0', {emissive: new T.Color(0xfff6e6), emissiveIntensity: 1.4})); led.scale.set(0.29, 0.012, 0.29); led.position.set(0, 1.676, 0.72); g.add(led);
      S(g, 0.03, 0.12, 0, 1.56, 0.72, '#9aa3ab');
      break;
    }
    case 'anestezi': {
      K(g, 0.74, 0.86, 0.6, 0, 0.08, 0, '#dfe5e8');
      for (let i = 0; i < 3; i++) { K(g, 0.68, 0.008, 0.006, 0, 0.32 + i * 0.22, 0.301, '#b4bcc2'); K(g, 0.16, 0.025, 0.025, 0, 0.42 + i * 0.22, 0.31, '#9aa3ab'); }
      for (const [dx, dz] of [[-0.3, -0.24], [-0.3, 0.24], [0.3, -0.24], [0.3, 0.24]]) S(g, 0.04, 0.08, dx, 0, dz, '#2d3238');
      K(g, 0.8, 0.035, 0.64, 0, 0.94, 0.01, '#3a4047');
      K(g, 0.62, 0.52, 0.3, 0, 0.975, -0.15, '#e6ebee');
      K(g, 0.46, 0.32, 0.04, 0, 1.14, 0.0, '#1d2126');
      const t = tuval(256, 180, (c, cw, ch) => { c.fillStyle = '#05080a'; c.fillRect(0, 0, cw, ch); c.lineWidth = 3; for (const [y0, rk] of [[40, '#38e07b'], [90, '#f2c200'], [140, '#6fc7ff']]) { c.strokeStyle = rk; c.beginPath(); for (let x = 0; x < cw; x += 4) c.lineTo(x, y0 + Math.sin(x * 0.12 + y0) * 10); c.stroke(); } });
      K(g, 0.42, 0.28, 0.004, 0, 1.16, 0.022, new T.MeshBasicMaterial({map: t})).userData.ekran = true;
      S(g, 0.07, 0.3, -0.42, 0.96, 0.12, '#cfe2ea', {transparent: true, opacity: 0.6});
      K(g, 0.08, 0.12, 0.08, 0.2, 0.975, 0.18, '#f2c200'); K(g, 0.08, 0.12, 0.08, 0.31, 0.975, 0.18, '#7a4ba0');
      break;
    }
    case 'aletmasasi': {
      const krm = '#b0b8bf';
      K(g, w, 0.025, d, 0, 0.86, 0, krm); K(g, w - 0.06, 0.02, d - 0.06, 0, 0.26, 0, krm);
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { S(g, 0.016, 0.82, dx * (w / 2 - 0.04), 0.05, dz * (d / 2 - 0.04), krm); S(g, 0.03, 0.04, dx * (w / 2 - 0.04), 0, dz * (d / 2 - 0.04), '#2d3238'); }
      K(g, w - 0.04, 0.004, d - 0.04, 0, 0.885, 0, '#3f7f6a');
      for (let i = 0; i < 6; i++) K(g, 0.012, 0.006, 0.16 + (i % 3) * 0.03, -0.3 + i * 0.06, 0.889, -0.05, '#c9ccd0');
      const kase = Y(g, 0.09, 0.3, 0.889, 0.08, '#c9ccd0', 1.3, 0.35, 0.8, G.yarim); kase.rotation.x = Math.PI; kase.position.y = 0.92;
      break;
    }
    case 'sedye': {
      /* baş yerel -x yönündedir; yatan etmen şiltenin üstüne yerleşir */
      const krm = '#b0b8bf', siyah = '#23272b';
      K(g, 1.6, 0.06, 0.46, 0, 0.16, 0, '#5a6169');
      for (const [dx, dz] of [[-0.74, -0.22], [-0.74, 0.22], [0.74, -0.22], [0.74, 0.22]]) {
        const t = new T.Mesh(G.teker, mat(siyah)); t.scale.setScalar(0.065); t.position.set(dx, 0.065, dz); g.add(t);
        K(g, 0.03, 0.12, 0.03, dx, 0.07, dz, krm);
      }
      K(g, 0.12, 0.36, 0.12, -0.45, 0.22, 0, krm); K(g, 0.12, 0.36, 0.12, 0.45, 0.22, 0, krm);
      K(g, 1.96, 0.04, 0.62, 0, 0.54, 0, '#c9cfd4');
      K(g, 1.9, 0.08, 0.58, 0, 0.58, 0, r);
      K(g, 1.66, 0.006, 0.46, 0.08, 0.66, 0, '#f4f6f7');
      K(g, 0.3, 0.07, 0.44, -0.76, 0.66, 0, '#ffffff');
      for (const z of [-0.33, 0.33]) { K(g, 1.15, 0.03, 0.025, 0.12, 0.8, z, krm); K(g, 0.025, 0.16, 0.025, -0.44, 0.66, z, krm); K(g, 0.025, 0.16, 0.025, 0.68, 0.66, z, krm); }
      for (const z of [-0.22, 0.22]) K(g, 0.03, 0.3, 0.03, 0.97, 0.58, z, krm);
      K(g, 0.03, 0.03, 0.47, 0.97, 0.88, 0, krm);
      S(g, 0.012, 1.1, -0.96, 0.58, 0.29, krm); K(g, 0.18, 0.012, 0.012, -0.96, 1.68, 0.29, krm);
      break;
    }
    case 'tekerleklisandalye': {
      const krm = '#b0b8bf', siyah = '#23272b';
      for (const sx of [-1, 1]) {
        const t = new T.Mesh(G.teker, mat(siyah)); t.scale.setScalar(0.3); t.rotation.y = Math.PI / 2; t.position.set(sx * 0.31, 0.3, -0.1); g.add(t);
        const c = new T.Mesh(G.teker, mat(krm)); c.scale.setScalar(0.26); c.rotation.y = Math.PI / 2; c.position.set(sx * 0.345, 0.3, -0.1); g.add(c);
        for (let i = 0; i < 3; i++) { const t2 = K(g, 0.006, 0.56, 0.006, sx * 0.31, 0.02, -0.1, krm); t2.rotation.x = i * Math.PI / 3; }
        const f = new T.Mesh(G.teker, mat(siyah)); f.scale.setScalar(0.065); f.rotation.y = Math.PI / 2; f.position.set(sx * 0.22, 0.065, 0.27); g.add(f);
        K(g, 0.02, 0.14, 0.02, sx * 0.22, 0.07, 0.27, krm);
        K(g, 0.025, 0.025, 0.56, sx * 0.25, 0.46, 0.0, krm);
        K(g, 0.025, 0.47, 0.025, sx * 0.25, 0.46, -0.25, krm);
        K(g, 0.025, 0.025, 0.12, sx * 0.25, 0.92, -0.3, siyah);
        K(g, 0.025, 0.3, 0.025, sx * 0.24, 0.17, 0.23, krm);
        K(g, 0.05, 0.03, 0.3, sx * 0.25, 0.68, -0.06, siyah); K(g, 0.02, 0.2, 0.02, sx * 0.25, 0.48, 0.07, krm);
        K(g, 0.15, 0.015, 0.12, sx * 0.11, 0.12, 0.34, siyah);
      }
      K(g, 0.47, 0.035, 0.44, 0, 0.465, -0.01, r);
      K(g, 0.47, 0.38, 0.025, 0, 0.52, -0.25, r);
      break;
    }
    case 'acilarabasi': {
      K(g, 0.76, 0.88, 0.48, 0, 0.12, 0, r);
      for (let i = 0; i < 5; i++) { const y = 0.16 + i * 0.165; K(g, 0.72, 0.006, 0.006, 0, y, 0.242, koyu(r, 0.6)); K(g, 0.28, 0.02, 0.022, 0, y + 0.085, 0.25, '#e3e5e8'); }
      K(g, 0.8, 0.03, 0.52, 0, 1.0, 0, '#e3e5e8');
      for (const [dx, dz] of [[-0.32, -0.19], [-0.32, 0.19], [0.32, -0.19], [0.32, 0.19]]) { S(g, 0.04, 0.05, dx, 0.02, dz, '#2d3238'); K(g, 0.03, 0.05, 0.03, dx, 0.07, dz, '#9aa3ab'); }
      K(g, 0.03, 0.03, 0.4, -0.42, 0.8, 0, '#c9ccd0');
      K(g, 0.34, 0.2, 0.26, -0.12, 1.03, -0.02, '#e2a72e');
      const t = tuval(128, 80, (c, cw, ch) => { c.fillStyle = '#05080a'; c.fillRect(0, 0, cw, ch); c.strokeStyle = '#38e07b'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x < cw; x += 3) { const f = (x % 48) / 48; c.lineTo(x, f > 0.4 && f < 0.48 ? 12 : f >= 0.48 && f < 0.55 ? 66 : 40); } c.stroke(); });
      K(g, 0.16, 0.1, 0.004, -0.17, 1.11, 0.112, new T.MeshBasicMaterial({map: t})).userData.ekran = true;
      K(g, 0.07, 0.05, 0.1, 0.0, 1.23, -0.06, '#2d3238'); K(g, 0.07, 0.05, 0.1, 0.0, 1.23, 0.06, '#2d3238');
      S(g, 0.05, 0.58, 0.44, 0.2, -0.14, '#2a8a4a'); S(g, 0.02, 0.06, 0.44, 0.78, -0.14, '#c9ccd0');
      K(g, 0.12, 0.14, 0.1, 0.25, 1.03, 0.12, '#f2c200');
      break;
    }
    case 'paravan': {
      const krm = '#c9ccd0';
      for (let i = 0; i < 3; i++) {
        const p = new T.Group(); p.position.set((i - 1) * 0.47, 0, 0); p.rotation.y = i === 1 ? 0.3 : -0.3; g.add(p);
        for (const sx of [-1, 1]) { S(p, 0.012, 1.68, sx * 0.24, 0.07, 0, krm); S(p, 0.025, 0.03, sx * 0.24, 0.02, 0, '#2d3238'); }
        K(p, 0.5, 0.02, 0.02, 0, 1.74, 0, krm); K(p, 0.5, 0.02, 0.02, 0, 0.22, 0, krm);
        K(p, 0.46, 1.5, 0.008, 0, 0.24, 0, r);
      }
      break;
    }
    case 'dezenfektan':
      S(g, 0.16, 0.025, 0, 0, 0, '#5a6169'); S(g, 0.022, 1.05, 0, 0.025, 0, '#c9ccd0');
      K(g, 0.14, 0.24, 0.1, 0, 0.98, 0.03, '#f4f6f7'); K(g, 0.11, 0.07, 0.006, 0, 1.1, 0.082, '#3f8fbf');
      K(g, 0.07, 0.02, 0.05, 0, 0.96, 0.07, '#9aa3ab'); K(g, 0.12, 0.012, 0.09, 0, 0.86, 0.04, '#c9ccd0');
      K(g, 0.2, 0.2, 0.012, 0, 1.24, 0.0, new T.MeshStandardMaterial({map: piktogram('el'), roughness: 0.6}));
      break;
    case 'sebil':
      K(g, 0.32, 1.0, 0.32, 0, 0, 0, r); K(g, 0.26, 0.24, 0.02, 0, 0.6, 0.155, '#3a4047');
      K(g, 0.04, 0.035, 0.035, -0.06, 0.76, 0.165, '#d33'); K(g, 0.04, 0.035, 0.035, 0.06, 0.76, 0.165, '#2f7fb5');
      K(g, 0.22, 0.015, 0.1, 0, 0.6, 0.13, '#9aa3ab'); S(g, 0.035, 0.26, 0.19, 0.5, 0, '#f4f4f2');
      S(g, 0.04, 0.05, 0, 0.98, 0, '#9fd0ea', {transparent: true, opacity: 0.6, roughness: 0.1});
      S(g, 0.135, 0.38, 0, 1.03, 0, '#9fd0ea', {transparent: true, opacity: 0.5, roughness: 0.1});
      break;
    case 'yangintupu': {
      const y0 = k.duvarda || 0.75, z = -0.25 + 0.1;
      K(g, 0.14, 0.12, 0.05, 0, y0 + 0.3, -0.225, '#2d3238');
      S(g, 0.075, 0.48, 0, y0, z, r); Y(g, 0.075, 0, y0 + 0.48, z, r, 1, 0.55, 1, G.yarim);
      S(g, 0.077, 0.14, 0, y0 + 0.16, z, '#f4f4f2');
      S(g, 0.02, 0.07, 0, y0 + 0.5, z, '#2d3238'); K(g, 0.13, 0.022, 0.03, 0.03, y0 + 0.58, z, '#2d3238');
      Y(g, 0.022, 0.035, y0 + 0.54, z + 0.03, '#e3e5e8'); S(g, 0.012, 0.36, 0.085, y0 + 0.12, z + 0.02, '#1d1d1d');
      K(g, 0.2, 0.2, 0.008, 0, y0 + 0.7, -0.245, new T.MeshStandardMaterial({map: piktogram('yangin'), roughness: 0.6}));
      break;
    }
    case 'perde': {
      const y0 = k.duvarda || 0.85, gw = Math.min(n.genislik || w, 4), zb = -0.25;
      K(g, gw + 0.14, 0.1, 0.1, 0, y0 + 1.63, zb + 0.06, '#e8eaec');
      K(g, gw + 0.04, 1.64, 0.004, 0, y0 - 0.02, zb + 0.066, '#1d1f22');
      const t = tuval(640, 400, (c, cw, ch) => {
        c.fillStyle = '#fbfbfa'; c.fillRect(0, 0, cw, ch); c.fillStyle = '#2f5f9a'; c.fillRect(0, 0, cw, 74);
        c.fillStyle = '#e8eef6'; c.fillRect(40, 26, 300, 22);
        c.fillStyle = '#9aa3ab';
        for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(52, 126 + i * 54, 6, 0, 6.29); c.fill(); c.fillRect(70, 120 + i * 54, 160 + rast() * 120, 12); }
        ['#2f5f9a', '#4f7f86', '#c9a25a', '#b8452f'].forEach((rk, i) => { const bh = 60 + rast() * 170; c.fillStyle = rk; c.fillRect(420 + i * 48, 344 - bh, 34, bh); });
        c.fillStyle = '#c9ccd0'; c.fillRect(410, 344, 200, 3);
      });
      K(g, gw, 1.6, 0.006, 0, y0, zb + 0.07, new T.MeshBasicMaterial({map: t, color: 0xe6e6e6})).userData.ekran = true;
      K(g, gw * 0.98, 0.03, 0.03, 0, y0 - 0.03, zb + 0.07, '#2d3238');
      break;
    }
    case 'beklemekoltugu': {
      const ay2 = '#5a6169';
      K(g, 1.46, 0.05, 0.06, 0, 0.3, -0.04, ay2);
      for (const sx of [-1, 1]) { K(g, 0.06, 0.3, 0.06, sx * 0.6, 0, -0.04, ay2); K(g, 0.08, 0.03, 0.46, sx * 0.6, 0, -0.04, ay2); }
      for (const x of [-0.5, 0, 0.5]) {
        K(g, 0.44, 0.06, 0.42, x, 0.39, 0.02, r); K(g, 0.04, 0.05, 0.04, x, 0.35, -0.04, ay2);
        const s2 = K(g, 0.44, 0.36, 0.04, x, 0.47, -0.2, r); s2.rotation.x = -0.12;
      }
      for (const x of [-0.74, -0.25, 0.25, 0.74]) { K(g, 0.045, 0.025, 0.34, x, 0.62, 0.0, '#3d4248'); K(g, 0.025, 0.2, 0.025, x, 0.42, 0.1, ay2); }
      break;
    }
    case 'bank': {
      const ak = koyu(r, 0.8);
      for (const sx of [-1, 1]) K(g, 0.06, 0.82, 0.46, sx * 0.97, 0, -0.02, ak);
      K(g, 1.9, 0.05, 0.42, 0, 0.4, 0.02, r);
      const s2 = K(g, 1.9, 0.4, 0.04, 0, 0.47, -0.2, r); s2.rotation.x = -0.1;
      K(g, 1.9, 0.14, 0.025, 0, 0.14, 0.18, ak);
      break;
    }
    case 'banko': {
      const gw = n.genislik || w, ust = '#8b6b4c', z0 = 0.05;
      K(g, gw, 1.05, 0.06, 0, 0, z0 + 0.36, r);
      K(g, gw + 0.04, 0.04, 0.3, 0, 1.05, z0 + 0.3, ust);
      K(g, gw, 0.06, 0.006, 0, 0.82, z0 + 0.393, '#3f6f8f');
      K(g, gw - 0.04, 0.1, 0.02, 0, 0, z0 + 0.32, koyu(r, 0.7));
      for (const sx of [-1, 1]) K(g, 0.05, 1.05, 0.8, sx * (gw / 2 - 0.025), 0, z0 - 0.03, r);
      K(g, gw - 0.1, 0.035, 0.66, 0, 0.72, z0 - 0.06, '#e8e4dc');
      const mx = gw / 2 - 0.45;
      K(g, 0.18, 0.012, 0.14, mx, 0.755, z0 + 0.12, '#2d3238'); K(g, 0.04, 0.14, 0.03, mx, 0.765, z0 + 0.13, '#2d3238');
      K(g, 0.5, 0.3, 0.025, mx, 0.86, z0 + 0.1, '#1d2126');
      K(g, 0.46, 0.26, 0.004, mx, 0.88, z0 + 0.086, new T.MeshBasicMaterial({color: 0x3f6f9a})).userData.ekran = true;
      K(g, 0.42, 0.018, 0.14, mx, 0.755, z0 - 0.18, '#e3e5e8');
      K(g, 0.22, 0.06, 0.18, -gw / 2 + 0.35, 0.755, z0 - 0.1, '#2d3238');
      break;
    }
    case 'kursu': {
      K(g, 0.62, 0.06, 0.44, 0, 0, 0, koyu(r, 0.8));
      K(g, 0.56, 0.98, 0.36, 0, 0.06, 0, r);
      K(g, 0.46, 0.56, 0.006, 0, 0.3, 0.181, koyu(r, 1.15));
      const ust = K(g, 0.66, 0.03, 0.46, 0, 1.06, -0.02, koyu(r, 1.1)); ust.rotation.x = -0.22;
      K(g, 0.6, 0.03, 0.03, 0, 1.0, -0.245, koyu(r, 0.8));
      const kol = S(g, 0.007, 0.3, 0.2, 1.08, 0.08, '#2d3238'); kol.rotation.x = -0.35;
      Y(g, 0.02, 0.2, 1.36, 0.0, '#1d1d1d', 1, 1.6, 1);
      break;
    }
    case 'toplantimasasi': {
      const tw = (n.genislik || w) - 0.08, td = d - 0.06;
      K(g, tw, 0.045, td, 0, 0.705, 0, r);
      K(g, tw - 0.12, 0.02, td - 0.12, 0, 0.685, 0, koyu(r, 0.7));
      for (const sx of [-1, 1]) { K(g, 0.07, 0.685, td * 0.62, sx * (tw / 2 - 0.45), 0, 0, '#5a6169'); K(g, 0.12, 0.03, td * 0.8, sx * (tw / 2 - 0.45), 0, 0, '#5a6169'); }
      K(g, tw - 0.98, 0.3, 0.03, 0, 0.3, 0, '#5a6169');
      K(g, 0.36, 0.006, 0.12, 0, 0.75, 0, '#3a3f45');
      break;
    }
    case 'hakimkursusu': {
      /* Kürsü platformu; hâkim koltukları arka sıradaki hücrelerin ortasındadır (oturan etmenin yeri) */
      const gw = n.genislik || w, ak = koyu(r, 1.15), dk = koyu(r, 0.72), deri = '#3a2a22';
      K(g, gw, 0.25, 1.0, 0, 0, 0, koyu(r, 0.85));
      K(g, gw, 0.95, 0.06, 0, 0.25, 0.47, r);
      for (const sx of [-1, 1]) K(g, 0.05, 0.95, 0.5, sx * (gw / 2 - 0.025), 0.25, 0.24, r);
      K(g, gw - 0.02, 0.04, 0.5, 0, 0.96, 0.24, ak);
      K(g, gw + 0.04, 0.05, 0.1, 0, 1.2, 0.46, dk);
      K(g, gw - 0.1, 0.04, 0.012, 0, 0.36, 0.505, dk);
      const hc = Math.max(1, Math.ceil(gw / HUC - 0.01)), adet = Math.max(1, Math.round((gw - 0.5) / 1.0));
      for (let j = 0; j < adet; j++) {
        const x = (Math.round((j + 0.5) * hc / adet - 0.5) - (hc - 1) / 2) * HUC;
        S(g, 0.22, 0.03, x, 0.25, -0.27, '#2d3238'); S(g, 0.03, 0.34, x, 0.28, -0.27, '#5a6169');
        K(g, 0.5, 0.09, 0.48, x, 0.62, -0.25, deri);
        K(g, 0.52, 0.82, 0.1, x, 0.68, -0.46, deri);
        for (const sx of [-1, 1]) { K(g, 0.05, 0.035, 0.36, x + sx * 0.27, 0.86, -0.27, deri); K(g, 0.03, 0.15, 0.03, x + sx * 0.27, 0.71, -0.2, '#5a6169'); }
        K(g, 0.24, 0.03, 0.32, x, 1.0, 0.18, '#f2efe6');
      }
      break;
    }
    case 'eczanerafi': {
      K(g, 0.03, h, d, -(w / 2 - 0.015), 0, 0, r); K(g, 0.03, h, d, w / 2 - 0.015, 0, 0, r); K(g, w, h, 0.02, 0, 0, -d / 2 + 0.01, koyu(r, 0.92));
      K(g, w, 0.1, d, 0, 0, 0, koyu(r, 0.85)); K(g, w, 0.03, d, 0, h - 0.03, 0, r);
      const kutu = ['#ffffff', '#f4f6f7', '#e94f37', '#3d6fb6', '#2a8a4a', '#f2c200', '#7a4ba0', '#ffffff', '#ff8c42', '#dfe9f2'];
      for (const y of [0.1, 0.5, 0.9, 1.3, 1.62]) {
        K(g, w - 0.06, 0.02, d - 0.02, 0, y, 0.01, r);
        let x = -w / 2 + 0.05;
        while (x < w / 2 - 0.14) {
          const bw = 0.08 + rast() * 0.1, bh = 0.08 + rast() * (y > 1.6 ? 0.1 : 0.16), bd = 0.1 + rast() * 0.1;
          if (rast() < 0.88) K(g, bw, bh, bd, x + bw / 2, y + 0.02, d / 2 - bd / 2 - 0.03, kutu[Math.floor(rast() * kutu.length)]);
          x += bw + 0.01;
        }
      }
      break;
    }
    default:
      K(g, w, Math.max(0.05, h), d, 0, 0, 0, r);
  }
  return g;
}

/* ---------- Duvarlar, kapılar, pencereler ---------- */
/* Duvar hücreleri kaplamalarına göre gruplanır; her grup tek ağdır ve doku koordinatları metre cinsinden dünya
   konumundan hesaplanır (tuğla sırası, fayans derzi ve panel çizgisi hücreden hücreye kesintisiz sürer). */
function duvarGeo(g) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(g.p, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(g.u, 2));
  geo.computeBoundingSphere(); geo.computeBoundingBox();
  return geo;
}
function dortgen(g, a, b, c, d, nr, ua, ub, uc, ud) {
  for (const [q, u] of [[a, ua], [b, ub], [c, uc], [a, ua], [c, uc], [d, ud]]) { g.p.push(q[0], q[1], q[2]); g.n.push(nr[0], nr[1], nr[2]); g.u.push(u[0], u[1]); }
}
/* Kutunun istenen yüzleri: y.px +x, y.nx -x, y.pz +z, y.nz -z, y.py üst, y.ny alt */
function kutuYuz(g, x0, x1, y0, y1, z0, z1, y) {
  const [mx, my] = g.m, U = (u, v) => [u / mx, v / my];
  if (y.px) dortgen(g, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], U(-z1, y0), U(-z0, y0), U(-z0, y1), U(-z1, y1));
  if (y.nx) dortgen(g, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], U(z0, y0), U(z1, y0), U(z1, y1), U(z0, y1));
  if (y.pz) dortgen(g, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], U(x0, y0), U(x1, y0), U(x1, y1), U(x0, y1));
  if (y.nz) dortgen(g, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], U(-x1, y0), U(-x0, y0), U(-x0, y1), U(-x1, y1));
  if (y.py) dortgen(g, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], U(x0, -z1), U(x1, -z1), U(x1, -z0), U(x0, -z0));
  if (y.ny) dortgen(g, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], U(x0, z0), U(x1, z0), U(x1, z1), U(x0, z1));
}
let camMat = null, buzluMat = null, profilMat = null;
function camMalzemeleri() {
  if (camMat) return;
  camMat = new T.MeshStandardMaterial({color: 0xd6e9f0, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.17, depthWrite: false, envMapIntensity: 1.6, side: T.DoubleSide});
  buzluMat = new T.MeshStandardMaterial({color: 0xf4f7f8, roughness: 0.55, metalness: 0, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide});
  profilMat = new T.MeshStandardMaterial({color: 0xaeb5bb, roughness: 0.32, metalness: 0.85});
}
function duvarlar(v, H) {
  const o = v.oda, ok = VS.odaKaplama(o, v.meta), KD = VS.KAPLAMA.duvar;
  camMalzemeleri();
  const acik = new Map();
  for (const n of v.nesneler) if (VS.aciklikMi(n.tip)) {
    const [fw, fd] = VS.ayak(n);
    for (let i = 0; i < fw; i++) for (let j = 0; j < fd; j++) acik.set((n.x + i) + ',' + (n.y + j), n);
  }
  const duvarMi = (x, y) => x >= 0 && y >= 0 && x < o.w && y < o.h && (o.duvar[y] || '')[x] === '1';
  const tur = (x, y) => (o.duvarDoku ? 'ozel' : VS.duvarKaplama(o, x, y, ok.duvar));
  const camMi = (x, y) => duvarMi(x, y) && tur(x, y) === 'cam';
  const opak = (x, y) => duvarMi(x, y) && !acik.has(x + ',' + y) && !camMi(x, y);
  const gruplar = new Map();
  const grup = t => {
    if (!gruplar.has(t)) gruplar.set(t, {p: [], n: [], u: [], m: t === 'ozel' ? [0.5, 0.5] : kaplamaOlcu(KD[t] || {m: 1})});
    return gruplar.get(t);
  };
  const camlar = [];
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
    if (!duvarMi(x, y)) continue;
    const t = tur(x, y), n = acik.get(x + ',' + y);
    const x0 = x * HUC, x1 = x0 + HUC, z0 = y * HUC, z1 = z0 + HUC;
    const parca = !n ? [[0, H]] : VS.kapiMi(n.tip) ? [[2.1, H]] : [[0, 0.9], [2.1, H]];
    if (t === 'cam') { camlar.push({x, y, parca, n}); continue; }
    const g = grup(t);
    for (const [a, b] of parca) {
      const tamBoy = a === 0 && b === H;
      kutuYuz(g, x0, x1, a, b, z0, z1, {px: !opak(x + 1, y) || !tamBoy, nx: !opak(x - 1, y) || !tamBoy, pz: !opak(x, y + 1) || !tamBoy, nz: !opak(x, y - 1) || !tamBoy, py: b < H, ny: a > 0});
    }
  }
  engeller = [];
  duvarMesh = null;
  const ozelMat = o.duvarDoku ? new T.MeshStandardMaterial({map: doku(o.duvarDoku, 1, 1), roughness: 0.9}) : null;
  for (const [t, g] of gruplar) {
    if (!g.p.length) continue;
    const m = new T.Mesh(duvarGeo(g), t === 'ozel' ? ozelMat : kaplamaMat('duvar', t, o.duvarRenk));
    m.receiveShadow = true; m.castShadow = true; m.userData.kaplama = t;
    kok.add(m); engeller.push(m);
    if (!duvarMesh) duvarMesh = m;
  }
  /* Cam bölmeler: alüminyum alt ve üst profil, dikmeler, cam ve göz hizasında buzlu bant */
  if (camlar.length) {
    const cg = new T.Group(); kok.add(cg);
    const ekle = (mat, w, h, d, x, y, z, golgeli) => { const m = new T.Mesh(G.duz, mat); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); m.castShadow = !!golgeli; m.receiveShadow = !!golgeli; cg.add(m); return m; };
    for (const c of camlar) {
      const cx = (c.x + 0.5) * HUC, cz = (c.y + 0.5) * HUC, x0 = c.x * HUC, x1 = x0 + HUC, z0 = c.y * HUC, z1 = z0 + HUC;
      const L = duvarMi(c.x - 1, c.y), R = duvarMi(c.x + 1, c.y), U = duvarMi(c.x, c.y - 1), D = duvarMi(c.x, c.y + 1);
      const yatay = L || R, dikey = U || D, kose = yatay && dikey;
      const pano = (yon, a, b, w, d, px, pz) => {
        const alt = a === 0 ? 0.06 : a, ust = b - 0.05;
        const cm = ekle(camMat, w, ust - alt, d, px, alt, pz); cm.renderOrder = 2; engeller.push(cm);
        if (a === 0 && b === H) { const bz = ekle(buzluMat, w, 0.42, d * 1.4, px, 1.15, pz); bz.renderOrder = 3; }
        ekle(profilMat, yon === 'x' ? w : 0.07, 0.06, yon === 'x' ? 0.07 : d, px, a, pz, true);
        ekle(profilMat, yon === 'x' ? w : 0.07, 0.05, yon === 'x' ? 0.07 : d, px, ust, pz, true);
      };
      const kapiH = (x, y) => { const n = acik.get(x + ',' + y); return !!(n && VS.kapiMi(n.tip)); };
      const dikme = (px, pz) => { if (!(c.n && VS.kapiMi(c.n.tip))) ekle(profilMat, 0.06, H, 0.075, px, 0, pz, true); };
      if (yatay || !dikey) {
        const sol = kose && !L ? cx : x0, sag = kose && !R ? cx : x1;
        for (const [a, b] of c.parca) pano('x', a, b, sag - sol, 0.012, (sol + sag) / 2, cz);
        if ((!kose || L) && (!camMi(c.x - 1, c.y) || kapiH(c.x - 1, c.y) || c.x % 2 === 0)) dikme(x0, cz);
        if ((!kose || R) && (!camMi(c.x + 1, c.y) || kapiH(c.x + 1, c.y))) dikme(x1, cz);
      }
      if (dikey) {
        const ust = kose && !U ? cz : z0, alt = kose && !D ? cz : z1;
        for (const [a, b] of c.parca) pano('z', a, b, 0.012, alt - ust, cx, (ust + alt) / 2);
        if ((!kose || U) && (!camMi(c.x, c.y - 1) || kapiH(c.x, c.y - 1) || c.y % 2 === 0)) dikme(cx, z0);
        if ((!kose || D) && (!camMi(c.x, c.y + 1) || kapiH(c.x, c.y + 1))) dikme(cx, z1);
      }
      if (kose) ekle(profilMat, 0.075, H, 0.075, cx, 0, cz, true);
    }
  }
  /* Süpürgelik: boyalı sıvada açık renk, lambride koyu ahşap; fayans, panel, cam ve yapı malzemelerinde yoktur */
  const supur = [];
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
    if (!duvarMi(x, y)) continue;
    const n = acik.get(x + ',' + y);
    if (n && VS.kapiMi(n.tip)) continue;
    const t = tur(x, y), K = KD[t];
    if (t !== 'ozel' && !(K && K.supur)) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= o.w || ny >= o.h || duvarMi(nx, ny)) continue;
      supur.push([(x + 0.5) * HUC + dx * (HUC / 2 + 0.006), (y + 0.5) * HUC + dy * (HUC / 2 + 0.006), dx !== 0, t === 'lambri']);
    }
  }
  for (const ahsap of [false, true]) {
    const l = supur.filter(s => s[3] === ahsap);
    if (!l.length) continue;
    const sm = ahsap ? mat('#6e5440', {roughness: 0.6}) : mat('#e3e0da', {roughness: 0.5});
    const sb = new T.InstancedMesh(G.duz, sm, l.length), m4 = new T.Matrix4();
    l.forEach(([x, z, dikey], i) => { m4.makeScale(dikey ? 0.014 : HUC, 0.1, dikey ? HUC : 0.014); m4.setPosition(x, 0.05, z); sb.setMatrixAt(i, m4); });
    sb.instanceMatrix.needsUpdate = true; sb.receiveShadow = true;
    kok.add(sb);
  }
  /* Kapılar ve pencereler */
  for (const n of v.nesneler) if (VS.aciklikMi(n.tip)) {
    const [fw, fd] = VS.ayak(n);
    const cx = (n.x + fw / 2) * HUC, cz = (n.y + fd / 2) * HUC, uzun = Math.max(fw, fd) * HUC, yatay = fw >= fd;
    const g = new T.Group(); g.position.set(cx, 0, cz); if (!yatay) g.rotation.y = Math.PI / 2; kok.add(g);
    /* İç yüz: odanın içine bakan taraf (grup yerel +z ya da -z) */
    let ic = 1;
    if (yatay) { const a = !duvarMi(n.x, n.y + fd) && n.y + fd < o.h, b = !duvarMi(n.x, n.y - 1) && n.y - 1 >= 0; ic = a || !b ? 1 : -1; }
    else { const a = !duvarMi(n.x + fw, n.y) && n.x + fw < o.w, b = !duvarMi(n.x - 1, n.y) && n.x - 1 >= 0; ic = a || !b ? 1 : -1; }
    if (VS.kapiMi(n.tip)) kapiModeli(g, n.tip, uzun, ic);
    else {
      const cam = new T.Mesh(G.duzlem, new T.MeshStandardMaterial({color: 0xbcd6e6, emissive: 0xe6f2fa, emissiveIntensity: 0.85, roughness: 0.08, side: T.DoubleSide}));
      cam.scale.set(uzun - 0.06, 1.14, 1); cam.position.y = 1.5; g.add(cam);
      K(g, uzun + 0.08, 0.04, 0.2, 0, 0.86, 0.08 * ic, '#f4f4f2');
      K(g, uzun, 0.05, 0.14, 0, 0.88, 0, '#f2f3f4'); K(g, uzun, 0.05, 0.14, 0, 2.07, 0, '#f2f3f4');
      K(g, 0.04, 1.2, 0.1, 0, 0.9, 0, '#f2f3f4'); K(g, 0.04, 1.2, 0.1, -uzun / 2 + 0.02, 0.9, 0, '#f2f3f4'); K(g, 0.04, 1.2, 0.1, uzun / 2 - 0.02, 0.9, 0, '#f2f3f4');
      ayrintiEkle(g, 'pencere');
    }
  }
}
/* Kapı modelleri: açıklık yerel x ekseni boyunca, duvar kalınlığı z boyuncadır; ic odaya bakan yüzün işaretidir */
function kapiModeli(g, tip, uzun, ic) {
  const T2 = HUC, yz = ic * (T2 / 2 - 0.07);
  const kasa = {kapi: '#6e5440', kapi_camli: '#6e5440', kapi_cam: '#aeb4ba', kapi_metal: '#5d656d', kapi_cift: '#9aa3ab', kapi_ameliyat: '#b0b8bf'}[tip] || '#6e5440';
  const krom = '#c9ccd0', camm = new T.MeshStandardMaterial({color: 0xcfe2ea, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.32, envMapIntensity: 1.5, side: T.DoubleSide});
  /* kasa ve pervaz */
  if (tip !== 'kapi_ameliyat') {
    K(g, 0.035, 2.1, T2, -uzun / 2 + 0.0175, 0, 0, kasa); K(g, 0.035, 2.1, T2, uzun / 2 - 0.0175, 0, 0, kasa);
    K(g, uzun, 0.035, T2, 0, 2.065, 0, kasa);
    if (tip !== 'kapi_cam') for (const s of [-1, 1]) {
      const z = s * (T2 / 2 + 0.008);
      K(g, 0.07, 2.17, 0.016, -uzun / 2 - 0.02, 0, z, kasa); K(g, 0.07, 2.17, 0.016, uzun / 2 + 0.02, 0, z, kasa);
      K(g, uzun + 0.11, 0.07, 0.016, 0, 2.1, z, kasa);
    }
  }
  const kanat = (w, x, renk, camli) => {
    const k = new T.Group(); k.position.set(x, 0.01, yz); g.add(k);
    if (camli) {
      const [cw, ch, cx0, cy0] = camli;
      K(k, (w / 2 + cx0 - cw / 2), 2.05, 0.042, -w / 2 + (w / 2 + cx0 - cw / 2) / 2, 0, 0, renk);
      K(k, (w / 2 - cx0 - cw / 2), 2.05, 0.042, w / 2 - (w / 2 - cx0 - cw / 2) / 2, 0, 0, renk);
      K(k, cw, cy0 - ch / 2, 0.042, cx0, 0, 0, renk); K(k, cw, 2.05 - cy0 - ch / 2, 0.042, cx0, cy0 + ch / 2, 0, renk);
      const c = new T.Mesh(G.duz, camm); c.scale.set(cw, ch, 0.01); c.position.set(cx0, cy0, 0); c.renderOrder = 2; k.add(c);
      for (const s of [-1, 1]) { K(k, cw + 0.03, 0.015, 0.01, cx0, cy0 - ch / 2 - 0.015, s * 0.024, krom); K(k, cw + 0.03, 0.015, 0.01, cx0, cy0 + ch / 2, s * 0.024, krom); K(k, 0.015, ch, 0.01, cx0 - cw / 2 - 0.0075, cy0 - ch / 2, s * 0.024, krom); K(k, 0.015, ch, 0.01, cx0 + cw / 2 + 0.0075, cy0 - ch / 2, s * 0.024, krom); }
    } else K(k, w, 2.05, 0.042, 0, 0, 0, renk);
    return k;
  };
  const kol = (k, x, s) => {
    for (const z of [-1, 1]) {
      S(k, 0.026, 0.012, x, 1.0, z * 0.027, s || krom).rotation.x = Math.PI / 2;
      K(k, 0.13, 0.018, 0.02, x - z * 0 - 0.055 * Math.sign(x || 1), 1.005, z * 0.045, s || krom);
    }
  };
  const mentese = (k, x) => { for (const y of [0.22, 1.02, 1.82]) K(k, 0.014, 0.1, 0.05, x, y, 0, '#8f979e'); };
  if (tip === 'kapi' || tip === 'kapi_camli') {
    const w = uzun - 0.075, renk = tip === 'kapi' ? '#8a6a4f' : '#9b7a58';
    const k = kanat(w, 0, renk, tip === 'kapi_camli' ? [0.2, 0.72, -w / 2 + 0.26, 1.42] : null);
    if (tip === 'kapi') for (const y of [0.62, 1.42]) for (const z of [-1, 1]) K(k, w - 0.22, 0.006, 0.004, 0, y, z * 0.0215, '#6b5038');
    if (tip === 'kapi_camli') for (const z of [-1, 1]) K(k, w - 0.04, 0.24, 0.004, 0, 0.02, z * 0.023, '#b0b8bf');
    kol(k, w / 2 - 0.07); mentese(k, -w / 2 - 0.004);
  } else if (tip === 'kapi_cam') {
    const w = uzun - 0.075, k = new T.Group(); k.position.set(0, 0.01, yz); g.add(k);
    const c = new T.Mesh(G.duz, camm); c.scale.set(w - 0.02, 1.9, 0.012); c.position.set(0, 1.04, 0); c.renderOrder = 2; k.add(c);
    K(k, w, 0.09, 0.05, 0, 0, 0, '#aeb4ba'); K(k, w, 0.09, 0.05, 0, 1.96, 0, '#aeb4ba');
    K(k, 0.04, 2.05, 0.05, -w / 2 + 0.02, 0, 0, '#aeb4ba'); K(k, 0.04, 2.05, 0.05, w / 2 - 0.02, 0, 0, '#aeb4ba');
    for (const z of [-1, 1]) { S(k, 0.016, 0.95, w / 2 - 0.12, 0.6, z * 0.06, krom); K(k, 0.02, 0.02, 0.06, w / 2 - 0.12, 0.72, z * 0.03, krom); K(k, 0.02, 0.02, 0.06, w / 2 - 0.12, 1.42, z * 0.03, krom); }
    const bz = new T.Mesh(G.duz, new T.MeshStandardMaterial({color: 0xf4f7f8, roughness: 0.5, transparent: true, opacity: 0.6, depthWrite: false})); bz.scale.set(w - 0.06, 0.1, 0.014); bz.position.set(0, 1.25, 0); bz.renderOrder = 3; k.add(bz);
    mentese(k, -w / 2 - 0.004);
  } else if (tip === 'kapi_metal') {
    const w = uzun - 0.075, k = kanat(w, 0, '#7d8790');
    for (const z of [-1, 1]) K(k, w - 0.16, 1.7, 0.004, 0, 0.2, z * 0.023, '#76808a');
    kol(k, w / 2 - 0.07, '#2d3238'); mentese(k, -w / 2 - 0.004);
    K(k, w - 0.2, 0.05, 0.05, 0, 0.98, ic * 0.055, '#c9ccd0');
  } else if (tip === 'kapi_cift') {
    const w = (uzun - 0.075) / 2 - 0.004;
    for (const s of [-1, 1]) {
      const k = kanat(w, s * (w / 2 + 0.004), '#c9b28f', [0.28, 0.5, 0, 1.45]);
      for (const z of [-1, 1]) { K(k, w - 0.04, 0.3, 0.004, 0, 0.02, z * 0.023, '#b0b8bf'); K(k, 0.1, 0.32, 0.004, -s * (w / 2 - 0.1), 0.95, z * 0.023, '#b0b8bf'); }
      mentese(k, s * (w / 2 + 0.004));
    }
  } else if (tip === 'kapi_ameliyat') {
    /* hermetik sürgülü kapı: kanat iç yüzde, motor kutusu üstte, dirsek düğmesi yanda */
    for (const x of [-1, 1]) K(g, 0.04, 2.1, T2, x * (uzun / 2 - 0.02), 0, 0, '#b0b8bf');
    K(g, uzun, 0.04, T2, 0, 2.06, 0, '#b0b8bf');
    const z = ic * (T2 / 2 + 0.035), w = uzun + 0.14;
    const k = new T.Group(); k.position.set(0, 0.01, z); g.add(k);
    K(k, w, 2.16, 0.05, 0, 0, 0, '#d3dcdf');
    for (const s of [-1, 1]) K(k, w - 0.06, 2.1, 0.004, 0, 0.03, s * 0.026, '#dbe3e5');
    const pen = new T.Mesh(G.sil, camm); pen.scale.set(0.17, 0.056, 0.17); pen.rotation.x = Math.PI / 2; pen.position.set(0, 1.5, 0); pen.renderOrder = 2; k.add(pen);
    const hl = new T.Mesh(new T.TorusGeometry(0.18, 0.016, 8, 32), mat('#b0b8bf')); hl.position.set(0, 1.5, ic * 0.03); k.add(hl);
    K(k, 0.024, 0.7, 0.03, w / 2 - 0.07, 0.75, ic * 0.04, '#b0b8bf');
    K(g, 2 * uzun + 0.2, 0.2, 0.13, uzun / 2, 2.2, ic * (T2 / 2 + 0.07), '#b0b8bf');
    K(g, 0.13, 0.13, 0.03, -uzun / 2 - 0.3, 0.95, ic * (T2 / 2 + 0.015), '#b0b8bf');
    const dg = new T.Mesh(G.sil, new T.MeshStandardMaterial({color: 0x2f8f5a, emissive: 0x1f7a44, emissiveIntensity: 0.6, roughness: 0.4})); dg.scale.set(0.035, 0.01, 0.035); dg.rotation.x = Math.PI / 2; dg.position.set(-uzun / 2 - 0.3, 1.015, ic * (T2 / 2 + 0.032)); g.add(dg);
  }
  ayrintiEkle(g, tip);
  g.traverse(x => { if (x.isMesh && x.material && x.material.transparent) x.castShadow = false; });
}

/* ---------- Karakterler ---------- */
const TEN = ['#e3bc9c', '#d6a685', '#c48f6c', '#a8755a', '#efcfb3'];
const SAC = ['#2b211c', '#4a3426', '#6b4a2f', '#1c1c1c', '#8a6a4a'];
function manken(c) {
  tohum = hash(c.id + c.ad);
  const o = c.yas < 12 ? 0.8 : c.yas < 15 ? 0.9 : c.yas < 18 ? 0.95 : 1;
  const giysi = c.gorunum.renk || '#5a6f8a', ten = TEN[Math.floor(rast() * TEN.length)];
  const sac = c.yas > 55 ? '#a9a39c' : SAC[Math.floor(rast() * SAC.length)];
  const alt = c.yas < 18 ? '#2f4a6b' : '#3a3f47', ayak = '#26282b';
  const kok2 = new T.Group(); kok2.scale.setScalar(o);
  const kalca = new T.Group(); kalca.position.y = 0.92; kok2.add(kalca);
  K(kalca, 0.33, 0.16, 0.2, 0, -0.1, 0, alt);
  const gov = new T.Group(); kalca.add(gov);
  const tor = S(gov, 0.18, 0.5, 0, 0, 0, giysi, null, G.govde); tor.scale.z = 0.11; tor.scale.x = 0.18;
  tor.scale.set(0.18, 0.5, 0.115);
  Y(gov, 0.2, 0, 0.46, 0, giysi, 1, 0.42, 0.6);
  S(gov, 0.045, 0.1, 0, 0.5, 0, ten);
  const bas = new T.Group(); bas.position.y = 0.67; gov.add(bas);
  Y(bas, 0.105, 0, 0, 0, ten, 0.93, 1.1, 1);
  const kep = Y(bas, 0.113, 0, 0.012, -0.008, sac, 1, 1, 1.02, G.kep); kep.rotation.x = -0.42;
  if (c.yas >= 18 && rast() < 0.35 && c.yas < 60) { /* kısa saç: kep yeterli */ }
  Y(bas, 0.013, -0.036, 0.018, 0.094, '#2a2a2a'); Y(bas, 0.013, 0.036, 0.018, 0.094, '#2a2a2a');
  K(bas, 0.034, 0.006, 0.01, 0, -0.05, 0.097, '#8a5a4a');
  const kollar = [], bacaklar = [];
  for (const s of [-1, 1]) {
    const omuz = new T.Group(); omuz.position.set(s * 0.215, 0.43, 0); gov.add(omuz);
    S(omuz, 0.047, 0.3, 0, -0.3, 0, giysi);
    const dirsek = new T.Group(); dirsek.position.y = -0.3; omuz.add(dirsek);
    S(dirsek, 0.041, 0.26, 0, -0.26, 0, giysi);
    Y(dirsek, 0.045, 0, -0.29, 0, ten, 0.9, 1.1, 0.8);
    kollar.push({omuz, dirsek, s});
    const kb = new T.Group(); kb.position.set(s * 0.093, -0.06, 0); kalca.add(kb);
    S(kb, 0.07, 0.42, 0, -0.42, 0, alt);
    const diz = new T.Group(); diz.position.y = -0.42; kb.add(diz);
    S(diz, 0.056, 0.4, 0, -0.4, 0, alt);
    K(diz, 0.1, 0.07, 0.24, 0, -0.44, 0.05, ayak);
    bacaklar.push({kb, diz});
  }
  const oturur = c.durus === 'oturuyor';
  if (oturur) {
    kok2.position.y = (0.47 - 0.86) * o;
    bacaklar.forEach(b => { b.kb.rotation.x = -Math.PI / 2; b.diz.rotation.x = Math.PI / 2; });
  }
  return {kok: kok2, gov, bas, kollar, oturur, o};
}
function mankenYatir(K2, Y) {
  const k = K2.p.kok;
  k.rotation.x = -Math.PI / 2;
  k.position.set(0, Y.y + 0.12, 0.84 * K2.p.o);
  K2.boy = Y.y + 0.3;
}
const POZ = {
  rahat: {ox: 0, oz: 0.06, dx: -0.15, dz: 0},
  oturRahat: {ox: -0.32, oz: 0.08, dx: -1.0, dz: 0},
  capraz: {ox: -0.25, oz: 0.14, dx: -1.6, dz: 0.93}
};
function kolAyarla(p, capraz, dt) {
  const a = p.oturur ? POZ.oturRahat : POZ.rahat, b = POZ.capraz;
  const f = x => 1 - Math.exp(-x * dt);
  p.capraz = (p.capraz ?? capraz) + (capraz - (p.capraz ?? capraz)) * f(4);
  const t = p.capraz;
  for (const k of p.kollar) {
    k.omuz.rotation.x = a.ox + (b.ox - a.ox) * t;
    k.omuz.rotation.z = k.s * (a.oz + (b.oz - a.oz) * t);
    k.dirsek.rotation.x = a.dx + (b.dx - a.dx) * t;
    k.dirsek.rotation.z = -k.s * (a.dz + (b.dz - a.dz) * t);
  }
}
function etiketCiz(K2) {
  const c = K2.etiketTuval, x = c.getContext('2d'), w = c.width, h = c.height;
  x.clearRect(0, 0, w, h);
  x.fillStyle = 'rgba(16,17,19,.78)';
  const r = 34; x.beginPath(); x.moveTo(r, 0); x.arcTo(w, 0, w, h, r); x.arcTo(w, h, 0, h, r); x.arcTo(0, h, 0, 0, r); x.arcTo(0, 0, w, 0, r); x.fill();
  x.textAlign = 'center'; x.fillStyle = '#f2f2f3'; x.font = '600 46px ' + VS.TUVAL_YAZI;
  x.fillText(K2.c.ad, w / 2, 62);
  x.font = '500 34px ' + VS.TUVAL_YAZI;
  const tur = VS.etmenTuru(K2.c), ruhlu = W.gostergeler && K2.ruh && (tur === 'muhatap' || tur === 'tanik');
  const alt = ruhlu ? K2.ruh.etiket : K2.c.rol;
  const renk = ruhlu ? ({iyi: '#6fd6a0', kotu: '#ff8a80', orta: '#ffb38f'}[K2.ruh.ton] || '#c8cbd0') : tur === 'rehber' ? '#9cc7ff' : '#c8cbd0';
  x.fillStyle = renk; x.fillText(String(alt || '').slice(0, 30), w / 2, 112);
  K2.etiket.material.map.needsUpdate = true;
}
/* Yatar hâldeki etmen: altındaki yatak, sedye ya da muayene masası bulunur; yoksa yerde yatar */
const YATAK_BAS = {yatak: [-1, 0], muayene: [-1, 0], ameliyatmasasi: [-1, 0], sedye: [-1, 0], evyatak: [0, -1], ciftyatak: [0, -1]};
function yatakBul(c, v) {
  for (const n of v.nesneler) {
    const k = VS.tur(n.tip);
    if (!k || !(k.oturak || k.yuzey) || !/yatak|muayene|sedye|ameliyatmasasi/.test(n.tip)) continue;
    const [fw, fd] = VS.ayak(n);
    if (c.x >= n.x && c.x < n.x + fw && c.y >= n.y && c.y < n.y + fd) {
      const a = Math.PI - (n.rot || 0) * Math.PI / 2, [bx, bz] = YATAK_BAS[n.tip] || (fw >= fd ? [-1, 0] : [0, -1]);
      const hx = bx * Math.cos(a) + bz * Math.sin(a), hz = -bx * Math.sin(a) + bz * Math.cos(a);
      return {x: (n.x + fw / 2) * HUC, z: (n.y + fd / 2) * HUC, y: (k.oturak || k.yuzey) + 0.02, yaw: Math.atan2(-hx, -hz)};
    }
  }
  return {x: (c.x + 0.5) * HUC, z: (c.y + 0.5) * HUC, y: 0, yaw: Math.PI - (c.rot || 0) * Math.PI / 2 + Math.PI};
}
function oturakYuksek(c, v) {
  let y = 0.46;
  for (const n of v.nesneler) {
    const k = VS.tur(n.tip);
    if (!k.oturak) continue;
    const [fw, fd] = VS.ayak(n);
    if (c.x >= n.x && c.x < n.x + fw && c.y >= n.y && c.y < n.y + fd) y = k.oturak;
  }
  return y;
}
async function karakterKur(c, v) {
  const g = new T.Group();
  g.position.set((c.x + 0.5) * HUC, 0, (c.y + 0.5) * HUC);
  const yaw0 = Math.PI - (c.rot || 0) * Math.PI / 2;
  g.rotation.y = yaw0;
  kok.add(g);
  const oturur = c.durus === 'oturuyor', yatar = c.durus === 'yatiyor';
  const K2 = {c, g, yaw0, hedefYaw: yaw0, konus: 0, ruh: null, p: null, H: null, pano: null, karisim: null, boy: 1.7, oturur, yatar};
  const Y = yatar ? yatakBul(c, v) : null;
  if (Y) { g.position.set(Y.x, 0, Y.z); g.rotation.y = K2.yaw0 = K2.hedefYaw = Y.yaw; }
  const gor = c.gorunum || {};
  const ap = gor.tip === 'gorsel' && VS.varlik(gor.gorsel);
  if (ap) {
    const boy = (c.yas < 15 ? 1.45 : 1.68) * (oturur ? 0.78 : 1), en = boy * (ap.en || 1) / (ap.boy || 1);
    const pano = new T.Mesh(G.duzlem, new T.MeshBasicMaterial({map: doku(ap.id), transparent: true, alphaTest: 0.04, side: T.DoubleSide}));
    pano.scale.set(en, boy, 1); pano.position.set(g.position.x, boy / 2, g.position.z);
    if (Y) { pano.position.y = Y.y + 0.03; pano.rotation.set(-Math.PI / 2, 0, Y.yaw + Math.PI, 'YXZ'); K2.boy = Y.y + 0.1; }
    kok.add(pano); K2.pano = pano; if (!Y) K2.boy = boy;
  } else if (gor.tip === 'insan' && VS.insan) {
    try {
      const H = await VS.insan.olustur(c, W.gltfAl, W.jsonAl, {resim: W.resimAl});
      const ic = new T.Group(); ic.add(H.kok); g.add(ic);
      K2.H = H; K2.ic = ic; K2.boy = H.boy;
      if (oturur) { ic.position.y = oturakYuksek(c, v) + 0.085 - H.kalcaY; ic.position.z = -0.07; K2.boy = H.boy + ic.position.y; }
      if (Y) { ic.rotation.x = -Math.PI / 2; ic.position.set(0, Y.y + 0.12, (H.boy - 0.12) / 2); K2.boy = Y.y + 0.32; }
    } catch (e) {
      console.warn('Karakter modeli kurulamadı', e);
      K2.p = manken(c); g.add(K2.p.kok); K2.boy = (oturur ? 1.32 : 1.72) * K2.p.o;
      if (Y) mankenYatir(K2, Y);
    }
  } else {
    K2.p = manken(c);
    g.add(K2.p.kok);
    K2.boy = (oturur ? 1.32 : 1.72) * K2.p.o;
    if (Y) mankenYatir(K2, Y);
    if (gor.tip === 'glb' && VS.varlik(gor.glb)) glbYukle(K2, VS.varlik(gor.glb));
  }
  golge(g);
  const gol = new T.Mesh(G.daire, new T.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: 0.16, depthWrite: false}));
  gol.rotation.x = -Math.PI / 2; gol.scale.setScalar(0.3); gol.position.y = 0.004; gol.castShadow = false; gol.receiveShadow = false; g.add(gol);
  if (Y) gol.visible = false;
  const hb = new T.Mesh(G.sil, G.gorunmez);
  hb.scale.set(0.34, K2.boy + 0.1, 0.34); hb.position.y = (K2.boy + 0.1) / 2; hb.userData = {tur: 'k', id: c.id};
  if (Y) { hb.scale.set(0.62, 0.5, 1.7); hb.position.y = Y.y + 0.2; }
  hb.castShadow = false;
  g.add(hb); hedefler.push(hb);
  K2.etiketTuval = document.createElement('canvas'); K2.etiketTuval.width = 512; K2.etiketTuval.height = 140;
  const t = new T.CanvasTexture(K2.etiketTuval); t.colorSpace = T.SRGBColorSpace;
  K2.etiket = new T.Sprite(new T.SpriteMaterial({map: t, depthWrite: false, transparent: true, toneMapped: false}));
  K2.etiket.scale.set(0.82, 0.224, 1); K2.etiket.position.set(g.position.x, K2.boy + 0.3, g.position.z);
  kok.add(K2.etiket);
  etiketCiz(K2);
  karakterler.set(c.id, K2);
}
function veriTampon(u) {
  const b = atob(u.slice(u.indexOf(',') + 1));
  const a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return a.buffer;
}
function glbYukle(K2, a) {
  try {
    new T.GLTFLoader().parse(veriTampon(a.veri), '', gltf => {
      if (!K2.g.parent) return;
      const s = gltf.scene;
      const kutu = new T.Box3().setFromObject(s), boyut = new T.Vector3();
      kutu.getSize(boyut);
      const hedefBoy = (K2.c.yas < 15 ? 1.45 : 1.7);
      const k = boyut.y > 0 ? hedefBoy / boyut.y : 1;
      s.scale.setScalar(k);
      const k2 = new T.Box3().setFromObject(s), m = new T.Vector3(); k2.getCenter(m);
      s.position.set(-m.x, -k2.min.y, -m.z);
      const sar = new T.Group(); sar.add(s);
      K2.g.remove(K2.p.kok);
      K2.g.add(sar);
      K2.p = null;
      if (gltf.animations && gltf.animations.length) {
        K2.karisim = new T.AnimationMixer(s);
        const kl = gltf.animations.find(x => /idle|bekle|stand|breath/i.test(x.name)) || gltf.animations[0];
        K2.karisim.clipAction(kl).play();
      }
    }, () => VS.tost(K2.c.ad + ' için 3B model okunamadı. Yerine hazır manken kullanılmaktadır.'));
  } catch (e) { VS.tost(K2.c.ad + ' için 3B model okunamadı.'); }
}

/* ---------- Çarpışma ızgarası ---------- */
function izgaraKur(v) {
  const o = v.oda;
  odaW = o.w; odaH = o.h;
  izgara = new Uint8Array(o.w * o.h);
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) if ((o.duvar[y] || '')[x] === '1') izgara[y * o.w + x] = 1;
  for (const n of v.nesneler) {
    const k = VS.tur(n.tip);
    if (!k || !k.engel || k.kucuk || k.duvarda) continue;
    const [fw, fd] = VS.ayak(n);
    for (let i = 0; i < fw; i++) for (let j = 0; j < fd; j++) { const x = n.x + i, y = n.y + j; if (x >= 0 && y >= 0 && x < o.w && y < o.h) izgara[y * o.w + x] = 1; }
  }
}
const dolu = (x, z) => {
  const cx = Math.floor(x / HUC), cy = Math.floor(z / HUC);
  if (cx < 0 || cy < 0 || cx >= odaW || cy >= odaH) return true;
  return izgara[cy * odaW + cx] === 1;
};
function carpar(x, z) {
  const r = oyuncu.r;
  if (dolu(x - r, z - r) || dolu(x + r, z - r) || dolu(x - r, z + r) || dolu(x + r, z + r)) return true;
  for (const K2 of karakterler.values()) if (K2.g.visible && Math.hypot(K2.g.position.x - x, K2.g.position.z - z) < 0.5) return true;
  return false;
}
function hareket(dx, dz) {
  if (carpar(oyuncu.x, oyuncu.z)) { oyuncu.x += dx; oyuncu.z += dz; return; }
  if (!carpar(oyuncu.x + dx, oyuncu.z)) oyuncu.x += dx;
  if (!carpar(oyuncu.x, oyuncu.z + dz)) oyuncu.z += dz;
}
function serbestBul(cx, cy) {
  const z = [[cx, cy]], gor = new Set([cx + ',' + cy]);
  while (z.length) {
    const [x, y] = z.shift();
    const px = (x + 0.5) * HUC, pz = (y + 0.5) * HUC;
    if (x >= 0 && y >= 0 && x < odaW && y < odaH && !carpar(px, pz)) return [px, pz];
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = (x + a) + ',' + (y + b);
      if (!gor.has(k) && x + a >= -1 && y + b >= -1 && x + a <= odaW && y + b <= odaH) { gor.add(k); z.push([x + a, y + b]); }
    }
  }
  return [(cx + 0.5) * HUC, (cy + 0.5) * HUC];
}

/* ---------- Kurulum ---------- */
function yuzey(n, nesneler) {
  const [fw, fd] = VS.ayak(n);
  const cx = n.x + fw / 2, cy = n.y + fd / 2;
  let y = 0;
  for (const m of nesneler) {
    const k = VS.tur(m.tip);
    if (m === n || !k.yuzey || k.kucuk) continue;
    const [mw, md] = VS.ayak(m);
    if (cx > m.x && cx < m.x + mw && cy > m.y && cy < m.y + md) y = Math.max(y, k.yuzey);
  }
  return y;
}
W.kur = async (v, ilerleme) => {
  hazirla();
  try { await Promise.race([Promise.all(['500 34px', '600 46px'].map(f => document.fonts.load(f + ' "Instrument Sans"'))), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* sistem yazı tipi kullanılır */ }
  const bildir = ilerleme || (() => {});
  const dosyalar = W.varlikDosyalari(v);
  if (dosyalar.length) {
    W.varlikIlerleme = (a, b) => { if (b) bildir(Math.min(0.98, a / Math.max(b, 1)), 'Modeller indirilmektedir (' + (a / 1048576).toFixed(1) + ' / ' + (b / 1048576).toFixed(1) + ' MB).'); };
    bildir(0.02, 'Modeller indirilmektedir.');
    await Promise.all(dosyalar.map(d => d.endsWith('.json') ? W.jsonAl(d).catch(() => null) : d.endsWith('.webp') ? W.dokuAl(d).catch(e => { console.warn(d, e); return null; }) : W.gltfAl(d).catch(e => { console.warn(d, e); return null; })));
    W.varlikIlerleme = null;
  }
  if (dosyalar.includes('assets/mobilya.glb')) { try { mobilya = await W.gltfAl('assets/mobilya.glb'); } catch (e) { mobilya = null; } }
  for (const o of v.ozelNesneler || []) if (o.glb && !o._sahne) { try { await W.ozelGlbHazirla(o); } catch (e) { /* model okunamazsa parçalar kullanılır */ } }
  bildir(1, 'Ortam kurulmaktadır.');
  if (kok) sahne.remove(kok);
  kok = new T.Group(); sahne.add(kok);
  hedefler = []; karakterler.clear(); nesneG.clear(); durumlar.clear(); uyariIsik = null;
  W.gostergeler = !!v.meta.gostergeler;
  const o = v.oda, H = o.yukseklik || 2.8, gw = o.w * HUC, gd = o.h * HUC;
  odaY = H; tanitim = null; ucus = null;
  const ok = VS.odaKaplama(o, v.meta), KZ = VS.KAPLAMA.zemin[ok.zemin], KT = VS.KAPLAMA.tavan[ok.tavan];
  /* Zemin: kaplama dokusu metre ölçüsünde döşenir; yüklenen özel doku 1,5 metrede bir tekrarlanır */
  const zm = o.zeminDoku ? new T.MeshStandardMaterial({map: doku(o.zeminDoku, 1, 1), roughness: 0.8}) : kaplamaMat('zemin', ok.zemin, o.zemin);
  const zu = o.zeminDoku ? [1.5, 1.5] : KZ.d ? kaplamaOlcu(KZ) : [3, 3];
  const zemin = new T.Mesh(olcekUV(new T.PlaneGeometry(gw, gd), gw / zu[0], gd / zu[1]), zm);
  zemin.rotation.x = -Math.PI / 2; zemin.position.set(gw / 2, 0, gd / 2); zemin.receiveShadow = true; zemin.userData.kaplama = ok.zemin; kok.add(zemin);
  /* Tavan: dolaylı ışığın yerini tutan hafif öz ışıma; asma tavanda 60 cm ızgaraya oturan ışık panelleri */
  const tm = kaplamaMat('tavan', ok.tavan, KT.boya);
  if (!tm.userData.isima) { tm.userData.isima = true; tm.emissive.set(0xffffff); tm.emissiveIntensity = ok.tavan === 'beton' ? 0.3 : 0.4; tm.emissiveMap = tm.map; tm.needsUpdate = true; }
  const tu = kaplamaOlcu(KT);
  const tavan = new T.Mesh(olcekUV(new T.PlaneGeometry(gw, gd), gw / tu[0], gd / tu[1]), tm);
  tavan.rotation.x = Math.PI / 2; tavan.position.set(gw / 2, H, gd / 2); tavan.userData.kaplama = ok.tavan; kok.add(tavan);
  const lamba = mat('#ffffff', {emissive: new T.Color(0xfffbf0), emissiveIntensity: 1.6});
  if (ok.tavan === 'asma') {
    for (let x = 0.9; x < gw - 0.55; x += 2.4) for (let z = 0.9; z < gd - 0.55; z += 2.4) { const l = new T.Mesh(G.duz, lamba); l.scale.set(0.58, 0.014, 0.58); l.position.set(x, H - 0.007, z); kok.add(l); }
  } else if (ok.tavan === 'beton') {
    const govde = mat('#3a4047', {roughness: 0.5, metalness: 0.6}), tel = mat('#5a6169');
    for (let x = 1.5; x < gw - 0.5; x += 3) for (let z = 1.5; z < gd - 0.5; z += 3) {
      const yy = H - 0.75;
      const g2 = new T.Group(); g2.position.set(x, yy, z); kok.add(g2);
      const k = new T.Mesh(G.duz, govde); k.scale.set(1.4, 0.07, 0.18); k.position.y = 0.035; g2.add(k);
      const l = new T.Mesh(G.duz, lamba); l.scale.set(1.32, 0.012, 0.13); l.position.y = -0.002; g2.add(l);
      for (const s of [-0.55, 0.55]) { const t2 = new T.Mesh(G.sil, tel); t2.scale.set(0.004, H - yy, 0.004); t2.position.set(s, (H - yy) / 2 + 0.07, 0); g2.add(t2); }
    }
  } else {
    for (let x = 1.5; x < gw - 0.5; x += 3) for (let z = 1.5; z < gd - 0.5; z += 3) { const l = new T.Mesh(G.duz, lamba); l.scale.set(1.2, 0.03, 0.3); l.position.set(x, H - 0.015, z); kok.add(l); }
  }
  gunes.position.set(gw * 0.5 + gw * 0.35, H * 3.2, gd * 0.5 + gd * 0.55);
  gunes.target.position.set(gw / 2, 0, gd / 2);
  const yar = Math.max(gw, gd) * 0.75 + 1;
  Object.assign(gunes.shadow.camera, {left: -yar, right: yar, top: yar, bottom: -yar, near: 0.5, far: H * 3.2 + yar * 3});
  gunes.shadow.camera.updateProjectionMatrix();
  duvarlar(v, H);
  for (const n of v.nesneler) {
    if (VS.aciklikMi(n.tip)) continue;
    const k = VS.tur(n.tip);
    const g = ayrintiEkle(model(n), n.tip);
    const [fw, fd] = VS.ayak(n);
    g.position.set((n.x + fw / 2) * HUC, k.kucuk ? yuzey(n, v.nesneler) : 0, (n.y + fd / 2) * HUC);
    g.rotation.y = Math.PI - (n.rot || 0) * Math.PI / 2;
    const hw = n.tip === 'gorsel' || n.tip === 'poster' ? (n.genislik || 1) : (n.genislik || k.w);
    const hh = n.tip === 'gorsel' ? (n.yukseklik || 1) + 0.35 : n.tip === 'poster' ? 2 : Math.max(k.h, 0.3);
    const hb = new T.Mesh(G.duz, G.gorunmez);
    hb.scale.set(Math.max(hw, 0.3), hh, Math.max(k.d, 0.3));
    hb.position.y = (k.duvarda ? k.duvarda : 0) + hh / 2 - (k.kucuk ? 0.05 : 0);
    if (k.duvarda) hb.position.z = -fd * HUC / 2 + Math.max(k.d, 0.3) / 2;
    hb.userData = {tur: 'n', id: n.id};
    g.add(hb); hedefler.push(hb);
    kok.add(g);
    nesneG.set(n.id, {g, hb, n, ox: g.position.x, oy: g.position.y, oz: g.position.z});
    if (n.gizli) { g.visible = false; hb.userData.kapali = true; }
    if (n.yuzey && VS.varlik(n.yuzey.gorsel)) yuzeyGorseli(g, hb, n);
  }
  izgaraKur(v);
  for (const c of v.karakterler) { await karakterKur(c, v); if (c.disarida) karakterSakla(c.id); }
  const b = v.baslangic;
  const kapi = v.nesneler.find(n => VS.kapiMi(n.tip));
  giris = kapi ? serbestBul(kapi.x, kapi.y) : serbestBul(b.x, b.y);
  [oyuncu.x, oyuncu.z] = serbestBul(b.x, b.y);
  oyuncu.yaw = -(b.rot || 0) * Math.PI / 2;
  oyuncu.pitch = -0.05;
  hedef = null;
  W.hazir = true;
};
W.ruhAyarla = (id, ruh) => {
  const K2 = karakterler.get(id);
  if (!K2) return;
  K2.ruh = ruh;
  etiketCiz(K2);
};
W.konusuyor = (id, sn) => { const K2 = karakterler.get(id); if (K2) K2.konus = performance.now() + sn * 1000; };
/* Telefonda görüşme başlayınca bakış, konuşulan kişiye yumuşakça döner; kullanıcı ekranı sürüklerse dönüş bırakılır */
let bakisHedef = null;
W.yuzuneBak = id => { if (karakterler.has(id)) bakisHedef = {id, bas: performance.now()}; };
function bakisDondur(simdi, dt) {
  const K2 = karakterler.get(bakisHedef.id);
  if (!K2 || simdi - bakisHedef.bas > 1800) { bakisHedef = null; return; }
  const dx = K2.g.position.x - oyuncu.x, dz = K2.g.position.z - oyuncu.z, uz = Math.hypot(dx, dz);
  if (uz < 0.2) { bakisHedef = null; return; }
  let f = Math.atan2(-dx, -dz) - oyuncu.yaw; while (f > Math.PI) f -= 2 * Math.PI; while (f < -Math.PI) f += 2 * Math.PI;
  const k = 1 - Math.exp(-5 * dt), p = Math.max(-0.5, Math.min(0.4, Math.atan2(K2.boy - 0.2 - oyuncu.goz, uz)));
  oyuncu.yaw += f * k; oyuncu.pitch += (p - oyuncu.pitch) * k;
}
W.yuzunuDon = id => { const K2 = karakterler.get(id); if (K2) K2.dinliyor = performance.now() + 60000; };
W.birak = id => { const K2 = karakterler.get(id); if (K2) K2.dinliyor = 0; };

/* ---------- Denetim ---------- */
const yaziyor = () => { const a = document.activeElement; return a && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT' || a.isContentEditable); };
function olaylar() {
  const cv = renderer.domElement;
  window.addEventListener('keydown', e => {
    if (!calisiyor || yaziyor() || !$('#modal').hidden || (VS.bilgiAcikMi && VS.bilgiAcikMi())) return;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { tus[e.code] = true; e.preventDefault(); }
    if (e.code === 'KeyE' || (e.code === 'Enter' && document.activeElement === cv)) { e.preventDefault(); if (hedef && W.etkilesim) W.etkilesim(hedef); }
  });
  window.addEventListener('keyup', e => { tus[e.code] = false; });
  window.addEventListener('blur', () => { for (const k in tus) tus[k] = false; });
  cv.addEventListener('pointerdown', e => {
    if (!calisiyor) return;
    cv.focus({preventScroll: true});
    if (bak) return;
    bak = {id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, tasindi: false};
    try { cv.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
  });
  cv.addEventListener('pointermove', e => {
    if (!bak || bak.id !== e.pointerId) return;
    const dx = e.clientX - bak.x, dy = e.clientY - bak.y;
    bak.x = e.clientX; bak.y = e.clientY;
    if (Math.hypot(e.clientX - bak.sx, e.clientY - bak.sy) > 6) bak.tasindi = true;
    const k = e.pointerType === 'touch' ? 0.0058 : 0.0042;
    oyuncu.yaw -= dx * k; bakisHedef = null;
    oyuncu.pitch = Math.max(-1.2, Math.min(1.2, oyuncu.pitch - dy * k));
  });
  const birak = e => {
    if (!bak || bak.id !== e.pointerId) return;
    const b = bak; bak = null;
    if (!b.tasindi && e.type === 'pointerup') {
      const r = cv.getBoundingClientRect();
      const h = isabet(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      if (h && W.etkilesim) {
        if (h.uzak) VS.tost('Daha yakına gidiniz.', 1800);
        else W.etkilesim(h);
      }
    }
  };
  cv.addEventListener('pointerup', birak);
  cv.addEventListener('pointercancel', birak);
  const j = $('#joy'), ji = j.querySelector('i');
  const joyHesap = e => {
    const r = j.getBoundingClientRect(), R = r.width / 2;
    let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R;
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    joy.x = x; joy.y = y;
    ji.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`;
  };
  j.addEventListener('pointerdown', e => { joy.id = e.pointerId; try { j.setPointerCapture(e.pointerId); } catch (x) { /* yok */ } joyHesap(e); e.preventDefault(); });
  j.addEventListener('pointermove', e => { if (joy.id === e.pointerId) joyHesap(e); });
  const jb = e => { if (joy.id !== e.pointerId) return; joy.id = null; joy.x = joy.y = 0; ji.style.transform = ''; };
  j.addEventListener('pointerup', jb); j.addEventListener('pointercancel', jb);
  /* Parmak çubuktayken ekran çevrilirse yürüme sürmez */
  addEventListener('odak-ekran', e => { if (!e.detail.donus) return; joy.id = null; joy.x = joy.y = 0; ji.style.transform = ''; });
}
function isabet(nx, ny, kaynak) {
  if (kaynak) isin.ray.copy(kaynak); else isin.setFromCamera({x: nx, y: ny}, kamera);
  isin.far = 12;
  const s = isin.intersectObjects(hedefler.concat(engeller), false);
  for (const x of s) {
    if (!x.object.userData || !x.object.userData.tur) return null;
    const u = x.object.userData;
    if (u.kapali) continue;
    const sinir = u.tur === 'k' ? 3.4 : 2.6;
    return {tur: u.tur, id: u.id, mesafe: x.distance, uzak: x.distance > sinir};
  }
  return null;
}
W.hedef = () => hedef;
W.oyuncu = oyuncu;

/* ---------- Döngü ---------- */
const v3 = () => new T.Vector3();
let gecici = null;
/* Brifing sırasında odanın çevresinde yavaş tur, başlarken oyuncunun gözüne uçuş */
function sinemaKamera(simdi) {
  const gw = odaW * HUC, gd = odaH * HUC;
  rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0);
  if (tanitim) {
    const a = tanitim.a0 + (simdi - tanitim.t0) / 1000 * 0.09;
    const rx = Math.max(gw * 0.36, 1.2), rz = Math.max(gd * 0.36, 1.2);
    kamera.position.set(gw / 2 + Math.cos(a) * rx, Math.min(odaY - 0.35, 2.25), gd / 2 + Math.sin(a) * rz);
    kamera.lookAt(gw / 2, 0.85, gd / 2);
    return;
  }
  const f = Math.min(1, (simdi - ucus.t0) / ucus.sure), e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
  const hp = gecici.a.set(oyuncu.x, oyuncu.goz, oyuncu.z), hq = ucus.hq.setFromEuler(ucus.eu.set(oyuncu.pitch, oyuncu.yaw, 0, 'YXZ'));
  kamera.position.lerpVectors(ucus.p0, hp, e);
  kamera.quaternion.slerpQuaternions(ucus.q0, hq, e);
  if (f >= 1) {
    ucus = null;
    rig.position.set(oyuncu.x, 0, oyuncu.z); rig.rotation.set(0, oyuncu.yaw, 0);
    kamera.position.set(0, oyuncu.goz, 0); kamera.rotation.set(oyuncu.pitch, 0, 0);
  }
}
W.tanitim = acik => {
  if (!acik || VS.hareketAzalt() || !renderer) { tanitim = null; return; }
  const gw = odaW * HUC, gd = odaH * HUC;
  tanitim = {t0: performance.now(), a0: Math.atan2(oyuncu.z - gd / 2, oyuncu.x - gw / 2) + 0.6};
};
W.girisUcus = (sure = 1500) => {
  if (!tanitim || !renderer) { tanitim = null; return; }
  kamera.updateMatrixWorld(true);
  const p0 = new T.Vector3(), q0 = new T.Quaternion();
  kamera.getWorldPosition(p0); kamera.getWorldQuaternion(q0);
  tanitim = null;
  ucus = {t0: performance.now(), sure, p0, q0, hq: new T.Quaternion(), eu: new T.Euler()};
};
W.sinemada = () => !!(tanitim || ucus);
function dongu(zaman) {
  saat.update(zaman);
  const dt = Math.min(0.05, saat.getDelta()), t = saat.getElapsed(), simdi = performance.now();
  if (!gecici) gecici = {a: v3(), b: v3(), m: new T.Matrix4()};
  const vr = renderer.xr.isPresenting;
  if (vr) vrGuncelle(dt);
  else {
    let ileri = 0, yan = 0, don = 0;
    if (!yaziyor()) {
      if (tus.KeyW || tus.ArrowUp) ileri += 1;
      if (tus.KeyS || tus.ArrowDown) ileri -= 1;
      if (tus.KeyD) yan += 1;
      if (tus.KeyA) yan -= 1;
      if (tus.ArrowLeft) don += 1;
      if (tus.ArrowRight) don -= 1;
    }
    ileri -= joy.y; yan += joy.x;
    oyuncu.yaw += don * 1.9 * dt;
    if (bakisHedef) bakisDondur(simdi, dt);
    const l = Math.hypot(ileri, yan); if (l > 1) { ileri /= l; yan /= l; }
    const sy = Math.sin(oyuncu.yaw), cy = Math.cos(oyuncu.yaw), h = oyuncu.hiz * dt;
    if (l > 0.02) hareket((-sy * ileri + cy * yan) * h, (-cy * ileri - sy * yan) * h);
    rig.position.set(oyuncu.x, 0, oyuncu.z);
    rig.rotation.set(0, oyuncu.yaw, 0);
    kamera.position.set(0, oyuncu.goz, 0);
    kamera.rotation.set(oyuncu.pitch, 0, 0);
    if (tanitim || ucus) sinemaKamera(simdi);
    else if (++kare % 4 === 0) {
      const y = isabet(0, 0);
      const yeni = y && !y.uzak ? y : null;
      if ((yeni && (!hedef || hedef.id !== yeni.id)) || (!yeni && hedef)) { hedef = yeni; if (W.hedefDegisti) W.hedefDegisti(hedef); }
    }
  }
  kamera.getWorldPosition(gecici.a);
  for (const K2 of karakterler.values()) {
    const g = K2.g;
    if (!g.visible) continue;
    const dx = gecici.a.x - g.position.x, dz = gecici.a.z - g.position.z, mesafe = Math.hypot(dx, dz);
    const bakis = Math.atan2(dx, dz);
    const dinler = K2.dinliyor > simdi;
    if (K2.yatar) K2.hedefYaw = K2.yaw0;
    else if (K2.yol) yuruGuncelle(K2, dt);
    else if (dinler && !K2.oturur && (!K2.H || mesafe > 0.8)) K2.hedefYaw = bakis; else if (!dinler) K2.hedefYaw = K2.yaw0;
    let fark = K2.hedefYaw - g.rotation.y; while (fark > Math.PI) fark -= 2 * Math.PI; while (fark < -Math.PI) fark += 2 * Math.PI;
    g.rotation.y += fark * (1 - Math.exp(-3 * dt));
    if (K2.p && !K2.yatar) {
      const p = K2.p;
      let gor = bakis - g.rotation.y; while (gor > Math.PI) gor -= 2 * Math.PI; while (gor < -Math.PI) gor += 2 * Math.PI;
      const bas = mesafe < 5 ? Math.max(-1.0, Math.min(1.0, gor)) : 0;
      p.bas.rotation.y += (bas - p.bas.rotation.y) * (1 - Math.exp(-4 * dt));
      const kotu = K2.ruh && K2.ruh.ton === 'kotu';
      const egik = kotu && K2.ruh.kod === 'kapali' ? 0.22 : 0;
      const konus = K2.konus > simdi;
      p.bas.rotation.x = egik + (konus ? Math.sin(t * 11) * 0.05 + 0.02 : 0);
      p.gov.scale.y = 1 + Math.sin(t * 1.7 + K2.yaw0) * 0.008;
      kolAyarla(p, kotu ? 1 : 0, dt);
    }
    if (K2.etiket) {
      const o = W.odak === K2.c.id ? 0 : Math.max(0, Math.min(1, (mesafe - 0.9) / 0.8)), k = Math.max(0.42, Math.min(1, mesafe / 3.2));
      K2.etiket.material.opacity = o; K2.etiket.visible = o > 0.02 && !W.etiketsiz; K2.etiket.scale.set(0.82 * k, 0.224 * k, 1);
      K2.etiket.position.set(g.position.x, K2.boy + 0.12 + 0.18 * k, g.position.z);
      if (!g.visible) K2.etiket.visible = false;
    }
    if (K2.H) {
      let gor = bakis - g.rotation.y; while (gor > Math.PI) gor -= 2 * Math.PI; while (gor < -Math.PI) gor += 2 * Math.PI;
      const yakin = !K2.yatar && mesafe < 6 && Math.abs(gor) < 1.9;
      const kotu = K2.ruh && K2.ruh.ton === 'kotu', kapali = kotu && K2.ruh.kod === 'kapali', gergin = kotu && K2.ruh.kod === 'gergin';
      const dy = gecici.a.y - (K2.boy - 0.12);
      const basYaw = yakin ? Math.max(-1.05, Math.min(1.05, gor)) : 0;
      const basPitch = yakin ? Math.max(-0.45, Math.min(0.45, -Math.atan2(dy, Math.max(mesafe, 0.3)))) : 0;
      VS.insan.guncelle(K2.H, dt, {oturur: K2.oturur, capraz: kotu ? 1 : 0, gergin,
        basYaw: kapali ? basYaw * 0.25 : basYaw, basPitch: kapali ? 0.32 : basPitch,
        gozYaw: kapali || !yakin ? 0 : Math.max(-1, Math.min(1, (gor - basYaw) * 2)), konus: K2.konus > simdi, t, asagi: kapali, yuru: K2.yol ? K2.adim : 0,
        uyku: !!K2.c.gozKapali, yatar: !!K2.yatar});
    }
    if (K2.pano && !K2.yatar) { const pd = Math.atan2(gecici.a.x - K2.pano.position.x, gecici.a.z - K2.pano.position.z); K2.pano.rotation.y = pd; if (K2.konus > simdi) K2.pano.position.y = K2.boy / 2 + Math.abs(Math.sin(t * 9)) * 0.012; }
    if (K2.karisim) K2.karisim.update(dt);
  }
  durumGuncelle(simdi, dt);
  if (imza) { if (imza.parent !== kamera || !imza.visible || imza.material.opacity < 0.45) { imza.visible = true; imza.material.opacity = 0.5; kamera.add(imza); } if (vr !== imzaVr) imzaYerlestir(); }
  if (!cizmeden) renderer.render(sahne, kamera);
}
W.baslat = () => { if (!renderer) return; calisiyor = true; boyut(); saat.update(); saat.update(); renderer.setAnimationLoop(dongu); };
W.durdur = () => { calisiyor = false; tanitim = null; ucus = null; for (const k in tus) tus[k] = false; if (renderer) renderer.setAnimationLoop(null); };
W.bakisYenile = () => { kare = 3; };
let cizmeden = false;
W.kareCiz = n => { let z = performance.now(); cizmeden = true; for (let i = 0; i < n; i++) { z += 33; if (i === n - 1) cizmeden = false; dongu(z); } cizmeden = false; };

/* ---------- Simgeler: paletteki 3B simgeler ve plandaki üstten görünüşler ---------- */
function ikonNesnesi(tip) {
  const n = {id: 'ikon-' + tip, tip, x: 0, y: 0, rot: 0};
  if (VS.aciklikMi(tip)) {
    const g = new T.Group();
    if (VS.kapiMi(tip)) kapiModeli(g, tip, VS.ayak({tip, rot: 0})[0] * HUC, 1);
    else {
      const cam = new T.Mesh(G.duzlem, new T.MeshStandardMaterial({color: 0xbcd6e6, emissive: 0xcfe6f4, emissiveIntensity: 0.6, roughness: 0.08, side: T.DoubleSide}));
      cam.scale.set(1.44, 1.14, 1); cam.position.y = 0.6; g.add(cam);
      K(g, 1.5, 0.05, 0.14, 0, -0.02, 0, '#f2f3f4'); K(g, 1.5, 0.05, 0.14, 0, 1.17, 0, '#f2f3f4');
      for (const x of [-0.73, 0, 0.73]) K(g, 0.04, 1.2, 0.1, x, 0, 0, '#f2f3f4');
    }
    return g;
  }
  const k = VS.tur(tip);
  const g = ayrintiEkle(model(n), tip);
  if (k.duvarda) g.position.y = -k.duvarda;
  return g;
}
W.ikonUret = async (ayar = {}) => {
  if (!mobilya) { try { mobilya = await W.gltfAl('assets/mobilya.glb'); } catch (e) { mobilya = null; } }
  try { await W.dokuAl(DOKU + 'ayrinti.webp'); } catch (e) { /* ayrıntı dokusu olmadan da çizilir */ }
  geometriler();
  const tipler = ayar.tipler || Object.keys(VS.KATALOG);
  const B = ayar.boyut || 96, PM = ayar.pikselMetre || 96, sutun = ayar.sutun || 10;
  const r = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
  r.toneMapping = T.NeutralToneMapping; r.setPixelRatio(1);
  const sh = new T.Scene();
  sh.environment = new T.PMREMGenerator(r).fromScene(new T.RoomEnvironment(), 0.04).texture;
  sh.environmentIntensity = 0.75;
  sh.add(new T.HemisphereLight(0xffffff, 0x8a8478, 0.9));
  const isik = new T.DirectionalLight(0xffffff, 2.2); isik.position.set(2, 5, 3); sh.add(isik);
  const ikonTuval = document.createElement('canvas');
  ikonTuval.width = sutun * B; ikonTuval.height = Math.ceil(tipler.length / sutun) * B;
  const ix = ikonTuval.getContext('2d');
  const planParca = [];
  const ikonDizin = {}, planDizin = {};
  const kutu = new T.Box3(), mrk = new T.Vector3(), olc = new T.Vector3();
  tipler.forEach((tip, i) => {
    const g = ikonNesnesi(tip);
    g.rotation.y = Math.PI;
    sh.add(g);
    g.updateMatrixWorld(true);
    kutu.setFromObject(g); kutu.getCenter(mrk); kutu.getSize(olc);
    const yaricap = Math.max(0.08, olc.length() / 2);
    const kam = new T.PerspectiveCamera(26, 1, 0.01, 60);
    const yon = new T.Vector3(-0.85, 0.72, -1.15).normalize();
    kam.position.copy(mrk).add(yon.multiplyScalar(yaricap / Math.sin(13 * Math.PI / 180) * 1.02));
    kam.lookAt(mrk);
    r.setSize(B, B, false);
    r.setClearColor(0x000000, 0);
    r.render(sh, kam);
    ix.drawImage(r.domElement, (i % sutun) * B, Math.floor(i / sutun) * B);
    ikonDizin[tip] = i;
    const k = VS.tur(tip);
    const [fw, fd] = VS.ayak({tip, rot: 0});
    const gw = fw * HUC, gd = fd * HUC;
    const ust = new T.OrthographicCamera(-gw / 2, gw / 2, gd / 2, -gd / 2, 0.01, 20);
    const merkez = tip === 'kapi' || tip === 'pencere' ? new T.Vector3(0, 0, 0) : new T.Vector3(0, 0, 0);
    ust.position.set(merkez.x, 10, merkez.z); ust.up.set(0, 0, -1); ust.lookAt(merkez.x, 0, merkez.z);
    const pw = Math.max(8, Math.round(gw * PM)), ph = Math.max(8, Math.round(gd * PM));
    r.setSize(pw, ph, false);
    r.render(sh, ust);
    const c = document.createElement('canvas'); c.width = pw; c.height = ph; c.getContext('2d').drawImage(r.domElement, 0, 0);
    planParca.push({tip, c});
    sh.remove(g);
  });
  const PG = ayar.planGenislik || 1024;
  let x = 0, y = 0, satir = 0;
  for (const p of planParca) { if (x + p.c.width > PG) { x = 0; y += satir + 2; satir = 0; } p.x = x; p.y = y; x += p.c.width + 2; satir = Math.max(satir, p.c.height); }
  const planTuval = document.createElement('canvas'); planTuval.width = PG; planTuval.height = y + satir;
  const px = planTuval.getContext('2d');
  for (const p of planParca) { px.drawImage(p.c, p.x, p.y); planDizin[p.tip] = [p.x, p.y, p.c.width, p.c.height]; }
  r.dispose();
  return {ikon: ikonTuval.toDataURL('image/png'), plan: planTuval.toDataURL('image/png'), dizin: {boyut: B, sutun, ikon: ikonDizin, plan: planDizin}};
};
/* Karakter önizlemesi: tasarım panelinde gösterilen portre */
W.karakterResmi = async c => {
  geometriler();
  const r = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
  r.toneMapping = T.NeutralToneMapping; r.setPixelRatio(1); r.setSize(300, 380, false); r.setClearColor(0, 0);
  try {
    const sh = new T.Scene();
    sh.environment = new T.PMREMGenerator(r).fromScene(new T.RoomEnvironment(), 0.04).texture;
    sh.environmentIntensity = 0.6;
    sh.add(new T.HemisphereLight(0xffffff, 0x8a8478, 0.7));
    const isik = new T.DirectionalLight(0xfff1de, 2.2); isik.position.set(1.5, 3, 3); sh.add(isik);
    const H = await VS.insan.olustur(c, W.gltfAl, W.jsonAl, {resim: W.resimAl});
    H.kok.rotation.y = -0.35;
    sh.add(H.kok);
    VS.insan.guncelle(H, 0.016, {t: 0});
    const kam = new T.PerspectiveCamera(24, 300 / 380, 0.05, 20);
    const boy = H.boy;
    kam.position.set(0, boy * 0.56, boy * 2.15); kam.lookAt(0, boy * 0.5, 0);
    r.render(sh, kam);
    return r.domElement.toDataURL('image/png');
  } finally { r.dispose(); }
};
/* Tek nesnenin simgesi (nesne atölyesi için) */
W.tekIkon = (o, B = 96) => {
  geometriler();
  const r = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
  r.toneMapping = T.NeutralToneMapping; r.setPixelRatio(1); r.setSize(B, B, false); r.setClearColor(0, 0);
  const sh = new T.Scene();
  sh.environment = new T.PMREMGenerator(r).fromScene(new T.RoomEnvironment(), 0.04).texture;
  sh.environmentIntensity = 0.75;
  sh.add(new T.HemisphereLight(0xffffff, 0x8a8478, 0.9));
  const isik = new T.DirectionalLight(0xffffff, 2.2); isik.position.set(2, 5, 3); sh.add(isik);
  const g = ozelModel(o); g.rotation.y = Math.PI; sh.add(g); g.updateMatrixWorld(true);
  const kutu = new T.Box3().setFromObject(g), mrk = new T.Vector3(), olc = new T.Vector3(); kutu.getCenter(mrk); kutu.getSize(olc);
  const yaricap = Math.max(0.08, olc.length() / 2);
  const kam = new T.PerspectiveCamera(26, 1, 0.01, 60);
  kam.position.copy(mrk).add(new T.Vector3(-0.85, 0.72, -1.15).normalize().multiplyScalar(yaricap / Math.sin(13 * Math.PI / 180) * 1.02));
  kam.lookAt(mrk);
  r.render(sh, kam);
  const ikon = r.domElement.toDataURL('image/png');
  const [fw, fd] = [Math.max(1, Math.ceil((o.olcu.w || 0.5) / HUC - 0.01)), Math.max(1, Math.ceil((o.olcu.d || 0.5) / HUC - 0.01))];
  const gw = fw * HUC, gd = fd * HUC;
  const ust = new T.OrthographicCamera(-gw / 2, gw / 2, gd / 2, -gd / 2, 0.01, 20);
  ust.position.set(0, 10, 0); ust.up.set(0, 0, -1); ust.lookAt(0, 0, 0);
  r.setSize(Math.round(gw * 96), Math.round(gd * 96), false);
  r.render(sh, ust);
  const plan = r.domElement.toDataURL('image/png');
  r.dispose();
  return {ikon, plan};
};


/* ---------- Etkileşim akışı: nesne durumları, görünürlük, karakter giriş, çıkış ve yürüyüşü ---------- */
let uyariIsik = null;
function nesneMeshleri(x) { const l = []; x.g.traverse(o => { if (o.isMesh && o !== x.hb && !o.userData.yuzey && o.material !== G.gorunmez) l.push(o); }); return l; }
function malzemeAyir(x) {
  if (x.ayrik) return;
  x.ayrik = true;
  for (const m of nesneMeshleri(x)) {
    m.material = Array.isArray(m.material) ? m.material.map(a => malzemeKopya(a)) : malzemeKopya(m.material);
    m.userData.asil = (Array.isArray(m.material) ? m.material : [m.material]).map(a => ({e: a.emissive ? a.emissive.clone() : null, ei: a.emissiveIntensity || 0, c: a.color ? a.color.clone() : null}));
  }
}
W.nesneGorunur = (id, acik) => {
  const x = nesneG.get(id);
  if (!x) return;
  x.hb.userData.kapali = !acik;
  if (acik) { if (!x.g.visible) { x.g.visible = true; x.g.scale.setScalar(0.01); } x.anim = {t: 0, s0: x.g.scale.x, s1: 1}; }
  else if (x.g.visible) x.anim = {t: 0, s0: x.g.scale.x || 1, s1: 0.01, gizle: true};
};
W.nesneDurum = (id, durum) => {
  const x = nesneG.get(id);
  if (!x) return;
  malzemeAyir(x);
  durumlar.set(id, {durum: durum || 'normal', t0: performance.now()});
  if (durum === 'uyari') {
    if (!uyariIsik) { uyariIsik = new T.PointLight(0xff2a10, 0, 4.5, 1.6); kok.add(uyariIsik); }
    uyariIsik.position.set(x.g.position.x, (x.g.position.y || 0) + 1.6, x.g.position.z);
    uyariIsik.userData.id = id;
  } else if (uyariIsik && uyariIsik.userData.id === id) uyariIsik.intensity = 0;
};
function durumGuncelle(simdi, dt) {
  for (const [id, d] of durumlar) {
    const x = nesneG.get(id);
    if (!x) { durumlar.delete(id); continue; }
    const t = (simdi - d.t0) / 1000;
    x.g.position.set(x.ox, x.oy, x.oz);
    if (d.durum === 'titresir') { x.g.position.x += Math.sin(t * 61) * 0.012; x.g.position.z += Math.cos(t * 53) * 0.012; }
    const hz = d.durum === 'devrik' ? Math.PI / 2 : 0;
    x.g.rotation.z += (hz - x.g.rotation.z) * (1 - Math.exp(-6 * dt));
    const yanik = Math.sin(t * 7.5) > 0;
    for (const m of nesneMeshleri(x)) (Array.isArray(m.material) ? m.material : [m.material]).forEach((a, i) => {
      const asil = (m.userData.asil || [])[i];
      if (!asil) return;
      if (a.emissive && asil.e) {
        if (d.durum === 'uyari') { a.emissive.setRGB(1, 0.07, 0.03); a.emissiveIntensity = yanik ? 0.85 : 0.08; }
        else if (d.durum === 'vurgulu') { a.emissive.setRGB(1, 0.33, 0); a.emissiveIntensity = 0.22 + 0.16 * Math.sin(t * 3.2); }
        else { a.emissive.copy(asil.e); a.emissiveIntensity = asil.ei; }
      }
      if (a.color && asil.c) { if (d.durum === 'kapali') a.color.copy(asil.c).multiplyScalar(0.35); else a.color.copy(asil.c); }
    });
    if (uyariIsik && uyariIsik.userData.id === id) uyariIsik.intensity = d.durum === 'uyari' ? (yanik ? 2.4 : 0.15) : 0;
    if (d.durum === 'normal' && t > 0.6 && Math.abs(x.g.rotation.z) < 0.002) { x.g.rotation.z = 0; durumlar.delete(id); }
  }
  for (const x of nesneG.values()) if (x.anim) {
    x.anim.t += dt / 0.35;
    const k = Math.min(1, x.anim.t), e = 1 - Math.pow(1 - k, 3);
    x.g.scale.setScalar(Math.max(0.001, x.anim.s0 + (x.anim.s1 - x.anim.s0) * e));
    if (k >= 1) { if (x.anim.gizle) x.g.visible = false; x.anim = null; }
  }
}
/* Nesne yüzeyine yüklenen görsel: ön ya da üst yüze yapışık ince bir levha, ya da bütün yüzeyi kaplayan doku */
function yuzeyGorseli(g, hb, n) {
  const a = VS.varlik(n.yuzey.gorsel);
  if (!a) return;
  const tx = doku(a.id);
  const yer = n.yuzey.yer || 'on';
  if (yer === 'kapla') {
    g.traverse(o => { if (o.isMesh && o !== hb && o.material !== G.gorunmez) { o.material = (Array.isArray(o.material) ? o.material[0] : o.material).clone(); o.material.map = tx; o.material.color = new T.Color(0xffffff); o.material.needsUpdate = true; } });
    return;
  }
  let ekran = null;
  g.traverse(o => { if (o.userData && o.userData.ekran) ekran = o; });
  if (ekran && yer === 'on') {
    const ea = (ekran.scale.x || 1) / (ekran.scale.y || 1);
    const yuz = new T.Mesh(G.duzlem, new T.MeshBasicMaterial({color: 0xffffff, toneMapped: false}));
    yuz.scale.set(ekran.scale.x, ekran.scale.y, 1);
    yuz.position.set(ekran.position.x, ekran.position.y, ekran.position.z + ekran.scale.z / 2 + 0.0015);
    yuz.userData.yuzey = true; yuz.visible = false;
    g.add(yuz);
    W.resimAl(a.id).then(im => {
      if (!im) return;
      const t2 = new T.Texture(im), ia = im.width / im.height;
      t2.colorSpace = T.SRGBColorSpace; t2.anisotropy = 8;
      /* görsel ekranı doldurur, taşan kısım kırpılır */
      if (ia > ea) { t2.repeat.set(ea / ia, 1); t2.offset.set((1 - ea / ia) / 2, 0); } else { t2.repeat.set(1, ia / ea); t2.offset.set(0, (1 - ia / ea) / 2); }
      t2.needsUpdate = true;
      yuz.material.map = t2; yuz.material.needsUpdate = true; yuz.visible = true;
    });
    return;
  }
  hb.visible = false; g.updateMatrixWorld(true);
  const kutu = new T.Box3();
  g.traverse(o => { if (o.isMesh && o !== hb && o.geometry) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); kutu.union(b); } });
  hb.visible = true;
  if (kutu.isEmpty()) return;
  const ters = new T.Matrix4().copy(g.matrixWorld).invert();
  kutu.applyMatrix4(ters);
  const b = new T.Vector3(), m = new T.Vector3(); kutu.getSize(b); kutu.getCenter(m);
  const oran = (a.en || 1) / (a.boy || 1);
  const lv = new T.Mesh(G.duzlem, new T.MeshStandardMaterial({map: tx, roughness: 0.6, transparent: true, alphaTest: 0.03}));
  lv.userData.yuzey = true;
  if (yer === 'ust') {
    let w = b.x * 0.8, d = w / oran; if (d > b.z * 0.8) { d = b.z * 0.8; w = d * oran; }
    lv.scale.set(w, d, 1); lv.rotation.x = -Math.PI / 2; lv.position.set(m.x, kutu.max.y + 0.004, m.z);
  } else {
    let w = b.x * 0.78, h = w / oran; if (h > b.y * 0.78) { h = b.y * 0.78; w = h * oran; }
    lv.scale.set(w, h, 1); lv.position.set(m.x, m.y, kutu.max.z + 0.004);
  }
  g.add(lv);
}
function hbBul(K2) { let h = null; K2.g.traverse(o => { if (o.userData && o.userData.tur === 'k') h = o; }); return h; }
function karakterSakla(id) {
  const K2 = karakterler.get(id);
  if (!K2) return;
  K2.g.visible = false; if (K2.etiket) K2.etiket.visible = false; if (K2.pano) K2.pano.visible = false;
  const hb = hbBul(K2); if (hb) hb.userData.kapali = true;
}
function karakterAc(K2) {
  K2.g.visible = true; if (K2.pano) K2.pano.visible = true;
  const hb = hbBul(K2); if (hb) hb.userData.kapali = false;
}
function ayagaKalk(K2) {
  if (!K2.oturur) return;
  K2.oturur = false;
  if (K2.ic) { K2.oturOfs = K2.oturOfs || K2.ic.position.clone(); K2.ic.position.set(0, 0, 0); }
  if (K2.H) K2.boy = K2.H.boy;
}
function otur(K2) {
  if (K2.c.durus !== 'oturuyor' || K2.oturur) return;
  const evX = (K2.c.x + 0.5) * HUC, evZ = (K2.c.y + 0.5) * HUC;
  if (Math.hypot(K2.g.position.x - evX, K2.g.position.z - evZ) > 0.25) return;
  K2.oturur = true;
  if (K2.ic && K2.oturOfs) { K2.ic.position.copy(K2.oturOfs); if (K2.H) K2.boy = K2.H.boy + K2.oturOfs.y; }
}
/* Izgara üzerinde en kısa yol (8 komşu, köşe kesmeden); hedef dolu ise en yakın boş hücre */
function yolBul(sx, sz, tx, tz) {
  const hc = (x, z) => [Math.max(0, Math.min(odaW - 1, Math.floor(x / HUC))), Math.max(0, Math.min(odaH - 1, Math.floor(z / HUC)))];
  const bos = (x, y) => x >= 0 && y >= 0 && x < odaW && y < odaH && izgara[y * odaW + x] !== 1;
  const [a, b] = hc(sx, sz);
  let [c, d] = hc(tx, tz);
  if (!bos(c, d)) {
    const z = [[c, d]], gor = new Set([c + ',' + d]);
    let bul = null;
    while (z.length && !bul) { const [x, y] = z.shift(); for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + p) + ',' + (y + q); if (gor.has(k)) continue; gor.add(k); if (bos(x + p, y + q)) { bul = [x + p, y + q]; break; } if (x + p >= 0 && y + q >= 0 && x + p < odaW && y + q < odaH) z.push([x + p, y + q]); } }
    if (!bul) return [[tx, tz]];
    [c, d] = bul; tx = (c + 0.5) * HUC; tz = (d + 0.5) * HUC;
  }
  const ge = new Int32Array(odaW * odaH).fill(-1), k0 = b * odaW + a;
  ge[k0] = k0;
  const z = [[a, b]];
  let bulundu = false;
  while (z.length) {
    const [x, y] = z.shift();
    if (x === c && y === d) { bulundu = true; break; }
    for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = x + p, ny = y + q;
      if (!bos(nx, ny) || ge[ny * odaW + nx] >= 0) continue;
      if (p && q && (!bos(x + p, y) || !bos(x, y + q))) continue;
      ge[ny * odaW + nx] = y * odaW + x;
      z.push([nx, ny]);
    }
  }
  if (!bulundu) return [[tx, tz]];
  const hucre = [];
  for (let k = d * odaW + c; k !== k0; k = ge[k]) hucre.push([k % odaW, Math.floor(k / odaW)]);
  hucre.reverse();
  /* Görüş hattı açık olan ara noktalar atlanır */
  const gorur = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 3); for (let i = 1; i < n; i++) { const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n; if (!bos(Math.round(x), Math.round(y))) return false; } return true; };
  const sade = []; let son = [a, b];
  for (let i = 0; i < hucre.length; i++) { const sonraki = hucre[i + 1]; if (!sonraki || !gorur(son, sonraki)) { sade.push(hucre[i]); son = hucre[i]; } }
  const yol = sade.map(([x, y]) => [(x + 0.5) * HUC, (y + 0.5) * HUC]);
  if (yol.length) yol[yol.length - 1] = [tx, tz]; else yol.push([tx, tz]);
  return yol;
}
function yuruGuncelle(K2, dt) {
  const y = K2.yol, p = y.n[y.i], g = K2.g;
  const dx = p[0] - g.position.x, dz = p[1] - g.position.z, m = Math.hypot(dx, dz);
  if (m < 0.05) {
    y.i++;
    if (y.i >= y.n.length) { K2.yol = null; K2.adim = 0; if (y.bitti) y.bitti(); }
    return;
  }
  const s = Math.min(m, 1.05 * dt);
  g.position.x += dx / m * s; g.position.z += dz / m * s;
  K2.hedefYaw = Math.atan2(dx, dz);
  K2.adim = (K2.adim || 0) + dt * 6.6;
  if (K2.p) K2.p.kok.position.y = Math.abs(Math.sin(K2.adim)) * 0.03;
}
function yuruBaslat(K2, hedef, bitti) {
  ayagaKalk(K2);
  const yol = yolBul(K2.g.position.x, K2.g.position.z, hedef[0], hedef[1]);
  K2.yol = {n: yol, i: 0, bitti};
}
const oyuncuOnu = K2 => {
  const dx = K2.g.position.x - oyuncu.x, dz = K2.g.position.z - oyuncu.z, m = Math.hypot(dx, dz) || 1;
  return [oyuncu.x + dx / m * 1.15, oyuncu.z + dz / m * 1.15];
};
W.karakterGir = id => new Promise(res => {
  const K2 = karakterler.get(id);
  if (!K2) return res();
  const [gx, gz] = giris || [K2.g.position.x, K2.g.position.z];
  K2.g.position.set(gx, 0, gz);
  karakterAc(K2);
  K2.g.scale.setScalar(1);
  yuruBaslat(K2, [(K2.c.x + 0.5) * HUC, (K2.c.y + 0.5) * HUC], () => { otur(K2); K2.hedefYaw = K2.yaw0; res(); });
});
W.karakterCik = id => new Promise(res => {
  const K2 = karakterler.get(id);
  if (!K2 || !K2.g.visible) return res();
  W.birak(id);
  yuruBaslat(K2, giris || [K2.g.position.x, K2.g.position.z], () => { karakterSakla(id); res(); });
});
W.karakterYuru = (id, hedef) => new Promise(res => {
  const K2 = karakterler.get(id);
  if (!K2 || !K2.g.visible || K2.yatar) return res();
  let t = null;
  const s = String(hedef || 'oyuncu');
  if (s === 'oyuncu') t = oyuncuOnu(K2);
  else if (s.startsWith('k:')) { const B = karakterler.get(s.slice(2)); if (B) t = [B.g.position.x + 0.7, B.g.position.z + 0.4]; }
  else { const x = nesneG.get(s.replace(/^n:/, '')); if (x) t = [x.g.position.x, x.g.position.z]; }
  if (!t) return res();
  yuruBaslat(K2, t, () => {
    if (s === 'oyuncu') { K2.yaw0 = Math.atan2(oyuncu.x - K2.g.position.x, oyuncu.z - K2.g.position.z); K2.hedefYaw = K2.yaw0; }
    otur(K2);
    res();
  });
});
W.uzaklik = h => {
  if (!kamera || !W.hazir) return null;
  const s = String(h || '');
  const px = oyuncu.x, pz = oyuncu.z;
  if (s.startsWith('k:')) { const K2 = karakterler.get(s.slice(2)); return K2 && K2.g.visible ? Math.hypot(K2.g.position.x - px, K2.g.position.z - pz) : null; }
  const x = nesneG.get(s.replace(/^n:/, ''));
  return x && x.g.visible ? Math.hypot(x.g.position.x - px, x.g.position.z - pz) : null;
};

/* ---------- Sanal gerçeklik ---------- */
const vr = {panel: null, tuval: null, doku: null, satir: [], baslik: '', metin: '', ipucu: '', ust: -1, kontrol: [], hedefPanel: false, isaret: null, perde: null, perdeO: 0, isinHedef: null};
let vrAy = {hareket: 'kayma', donus: 'adimli', durus: 'ayakta', karartma: true};
W.vrAyar = a => { vrAy = Object.assign({}, vrAy, a || {}); };
W.vrDestek = async () => { try { return !!(window.isSecureContext && navigator.xr && await navigator.xr.isSessionSupported('immersive-vr')); } catch (e) { return false; } };
function vrKur() {
  const cizgiG = new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(0, 0, -1)]);
  for (let i = 0; i < 2; i++) {
    const c = renderer.xr.getController(i);
    const l = new T.Line(cizgiG, new T.LineBasicMaterial({color: 0xff4f00})); l.scale.z = 4; c.add(l);
    c.addEventListener('selectstart', () => vrTetik(c));
    rig.add(c); vr.kontrol.push(c);
  }
  vr.tuval = document.createElement('canvas'); vr.tuval.width = 1024; vr.tuval.height = 900;
  vr.doku = new T.CanvasTexture(vr.tuval);
  vr.panel = new T.Mesh(new T.PlaneGeometry(1.1, 1.1 * 900 / 1024), new T.MeshBasicMaterial({map: vr.doku, transparent: true}));
  vr.panel.visible = false;
  rig.add(vr.panel);
  /* Işınlanma hedefi: zeminde halka */
  vr.isaret = new T.Mesh(new T.RingGeometry(0.16, 0.22, 40), new T.MeshBasicMaterial({color: 0xff4f00, transparent: true, opacity: 0.9, depthTest: false}));
  vr.isaret.rotation.x = -Math.PI / 2; vr.isaret.visible = false; vr.isaret.renderOrder = 10;
  sahne.add(vr.isaret);
  /* Görüş alanını daraltan perde: hareket sırasında baş döndürmeyi azaltır */
  vr.perde = new T.Mesh(new T.RingGeometry(0.3, 2.4, 48), new T.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: 0, depthTest: false, side: T.DoubleSide}));
  vr.perde.position.z = -0.32; vr.perde.renderOrder = 20; vr.perde.visible = false;
  kamera.add(vr.perde);
}
function zeminNoktasi(r) {
  if (r.direction.y > -0.05) return null;
  const t = -r.origin.y / r.direction.y;
  if (t <= 0 || t > 8) return null;
  const x = r.origin.x + r.direction.x * t, z = r.origin.z + r.direction.z * t;
  return carpar(x, z) ? null : [x, z];
}
function sarmala(x, metin, gen) {
  const s = String(metin || '').split(/\s+/), satir = [];
  let a = '';
  for (const k of s) { const d = a ? a + ' ' + k : k; if (x.measureText(d).width > gen && a) { satir.push(a); a = k; } else a = d; }
  if (a) satir.push(a);
  return satir;
}
function vrCiz() {
  const x = vr.tuval.getContext('2d'), w = vr.tuval.width, h = vr.tuval.height;
  x.clearRect(0, 0, w, h);
  x.fillStyle = 'rgba(20,21,23,.93)'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#ff4f00'; x.fillRect(0, 0, w, 8);
  x.fillStyle = '#f2f2f3'; x.font = '600 44px ' + VS.TUVAL_YAZI; x.fillText(vr.baslik, 40, 70);
  /* Strateji ipucu karakterin sözünün altında, turuncu tonla ve en çok iki satır olarak gösterilir; seçenekler panele sığsın diye
     karakterin sözü kalan yükseklik kadar satıra kısaltılır */
  x.font = '400 29px ' + VS.TUVAL_YAZI;
  const is = vr.ipucu ? sarmala(x, vr.ipucu, w - 120).slice(0, vr.notSoz ? 3 : 2) : [];
  const ipH = is.length ? is.length * 38 + 18 : 0;
  /* Karakterin durumu: başlığın altında ad ve değer, altında tonuyla dolan çubuk */
  const gl = vr.gosterge || [], gH = gl.length ? 58 : 0;
  if (gl.length) {
    const en = (w - 80 + 16) / gl.length;
    gl.forEach((g, i) => {
      const gx = 40 + i * en, gen = en - 16;
      x.font = '400 ' + (gl.length > 4 ? 20 : 23) + 'px ' + VS.TUVAL_YAZI; x.fillStyle = '#b5bac2';
      const deg = String(g.deger), dg = x.measureText(deg).width + 8;
      let ad = g.ad; while (ad.length > 2 && x.measureText(ad).width > gen - dg) ad = ad.slice(0, -1);
      x.fillText(ad.length < g.ad.length ? ad.slice(0, -1) + '…' : ad, gx, 108);
      x.fillStyle = '#f2f2f3'; x.fillText(deg, gx + gen - dg + 8, 108);
      x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(gx, 118, gen, 7);
      x.fillStyle = {iyi: '#6fd6a0', orta: '#ffb38f', kotu: '#ff8a80'}[g.ton] || (i === 1 ? '#ffb38f' : '#7fb4ff'); x.fillRect(gx, 118, gen * Math.max(0, Math.min(100, g.deger)) / 100, 7);
    });
  }
  x.font = '400 34px ' + VS.TUVAL_YAZI; x.fillStyle = '#d8dadf';
  const enCok = Math.max(1, Math.min(5, Math.floor((h - 148 - gH - ipH - vr.satir.length * 74) / 44)));
  const ss0 = sarmala(x, vr.metin, w - 80), ss = ss0.slice(0, enCok);
  if (ss0.length > ss.length && ss.length) ss[ss.length - 1] += ' …';
  x.font = '400 34px ' + VS.TUVAL_YAZI; x.fillStyle = '#d8dadf';
  ss.forEach((s, i) => x.fillText(s, 40, 128 + gH + i * 44));
  let bas = 128 + gH + Math.max(1, ss.length) * 44 + 20;
  if (is.length) {
    x.fillStyle = vr.notSoz ? '#f2f2f3' : '#ffb36b';
    if (vr.notSoz) x.fillRect(46, bas - 14, 5, is.length * 38 - 4); else { x.beginPath(); x.arc(52, bas + 2, 9, 0, Math.PI * 2); x.fill(); }
    x.font = '400 29px ' + VS.TUVAL_YAZI;
    is.forEach((s, i) => x.fillText(s, 76, bas + 12 + i * 38));
    bas += ipH;
  }
  const yuk = 66;
  vr.satirY = bas;
  vr.satir.forEach((s, i) => {
    const y = bas + i * (yuk + 8);
    x.fillStyle = i === vr.ust ? '#ff4f00' : 'rgba(255,255,255,.09)';
    x.fillRect(30, y, w - 60, yuk);
    x.fillStyle = i === vr.ust ? '#111' : '#f2f2f3'; x.font = '500 31px ' + VS.TUVAL_YAZI;
    const t = sarmala(x, s, w - 110)[0] || '';
    x.fillText(t + (t.length < s.length ? '…' : ''), 50, y + 43);
  });
  vr.doku.needsUpdate = true;
}
W.vrGoster = ({baslik, metin, ipucu, gostergeler, secenekler}) => {
  if (!renderer || !renderer.xr.isPresenting) return;
  vr.baslik = baslik || ''; vr.metin = metin || ''; vr.ipucu = ipucu || ''; vr.gosterge = (gostergeler || []).slice(0, 6); vr.satir = (secenekler || []).slice(0, 7); vr.ust = -1; vr.notSoz = false; vr.yalnizSoz = false;
  vrCiz();
  if (!vr.panel.visible) {
    const kp = new T.Vector3(), yon = new T.Vector3();
    kamera.getWorldPosition(kp); kamera.getWorldDirection(yon); yon.y = 0; yon.normalize();
    const yerel = rig.worldToLocal(kp.clone().add(yon.multiplyScalar(1.15)));
    vr.panel.position.set(yerel.x, Math.max(1.0, kamera.position.y - 0.1), yerel.z);
    const kl = rig.worldToLocal(kp.clone()); vr.panel.lookAt(rig.localToWorld(new T.Vector3(kl.x, vr.panel.position.y, kl.z)));
  }
  vr.panel.visible = true;
};
W.vrGizle = () => { if (vr.panel) vr.panel.visible = false; };
/* Görüşme dışında söylenen söz (nesneye ya da olaya verilen tepki): açık panel varsa altına yazılır, yoksa kısa süreli ayrı bir panelde gösterilir */
W.vrSoz = (kim, metin, sure) => {
  if (!renderer || !renderer.xr.isPresenting || !vr.panel) return;
  if (vr.panel.visible && !vr.yalnizSoz) { vr.ipucu = kim + ': ' + metin; vr.notSoz = true; vrCiz(); return; }
  W.vrGoster({baslik: kim, metin, secenekler: []}); vr.yalnizSoz = true;
  clearTimeout(vr.sozSaat); vr.sozSaat = setTimeout(() => { if (vr.yalnizSoz) W.vrGizle(); }, sure);
};
W.vrAcik = () => !!(renderer && renderer.xr.isPresenting);
function kontrolIsini(c) {
  gecici.m.identity().extractRotation(c.matrixWorld);
  const r = new T.Ray();
  r.origin.setFromMatrixPosition(c.matrixWorld);
  r.direction.set(0, 0, -1).applyMatrix4(gecici.m);
  return r;
}
function panelSatiri(r) {
  if (!vr.panel.visible) return -2;
  isin.ray.copy(r);
  const s = isin.intersectObject(vr.panel, false)[0];
  if (!s || !s.uv) return -2;
  const py = (1 - s.uv.y) * vr.tuval.height, i = Math.floor((py - vr.satirY) / 74);
  return i >= 0 && i < vr.satir.length && (py - vr.satirY) % 74 <= 66 ? i : -1;
}
function vrTetik(c) {
  if (!gecici) return;
  const r = kontrolIsini(c);
  const i = panelSatiri(r);
  if (i >= 0) { if (W.vrSecim) W.vrSecim(i, vr.satir[i]); return; }
  if (i === -1) return;
  const h = isabet(0, 0, r);
  if (h && !h.uzak && W.etkilesim) W.etkilesim(h);
  else if (vr.panel.visible) W.vrGizle();
  else if (vrAy.hareket === 'isinlanma') { const z = zeminNoktasi(r); if (z) { oyuncu.x = z[0]; oyuncu.z = z[1]; vr.perdeO = 1; } }
}
function vrGuncelle(dt) {
  const s = renderer.xr.getSession();
  if (!s) return;
  let hareketli = false;
  for (const src of s.inputSources) {
    const gp = src.gamepad;
    if (!gp || gp.axes.length < 4) continue;
    const ax = gp.axes[2], ay = gp.axes[3];
    if (src.handedness === 'left' || (src.handedness !== 'right' && s.inputSources.length === 1)) {
      if (Math.hypot(ax, ay) > 0.15 && vrAy.hareket !== 'isinlanma') {
        const yon = new T.Vector3(); kamera.getWorldDirection(yon); yon.y = 0; yon.normalize();
        const sag = new T.Vector3(-yon.z, 0, yon.x);
        const h = oyuncu.hiz * dt;
        hareket((yon.x * -ay + sag.x * ax) * h, (yon.z * -ay + sag.z * ax) * h);
        hareketli = true;
      }
    } else if (src.handedness === 'right') {
      if (vrAy.donus === 'yumusak') { if (Math.abs(ax) > 0.2) { oyuncu.yaw -= ax * 1.7 * dt; hareketli = true; } }
      else {
        vrDonus -= dt;
        if (Math.abs(ax) > 0.7 && vrDonus <= 0) { oyuncu.yaw -= Math.sign(ax) * Math.PI / 6; vrDonus = 0.35; vr.perdeO = Math.max(vr.perdeO, 0.6); }
        if (Math.abs(ax) < 0.3) vrDonus = 0;
      }
    }
  }
  /* Işınlanma halkası ve görüş daraltma */
  const kk = vr.kontrol[1] || vr.kontrol[0];
  const zn = vrAy.hareket === 'isinlanma' && kk && !vr.panel.visible ? zeminNoktasi(kontrolIsini(kk)) : null;
  vr.isaret.visible = !!zn; if (zn) vr.isaret.position.set(zn[0], 0.02, zn[1]);
  const hedefO = vrAy.karartma && hareketli ? 0.82 : 0;
  vr.perdeO += (hedefO - vr.perdeO) * (1 - Math.exp(-(hedefO > vr.perdeO ? 10 : 4) * dt));
  vr.perde.visible = vrAy.karartma && vr.perdeO > 0.02; vr.perde.material.opacity = vr.perdeO;
  rig.position.set(oyuncu.x, vrAy.durus === 'oturarak' ? 0.45 : 0, oyuncu.z);
  rig.rotation.set(0, oyuncu.yaw, 0);
  const c = vr.kontrol[1] || vr.kontrol[0];
  if (c && vr.panel.visible) {
    const i = panelSatiri(kontrolIsini(c));
    const u = i >= 0 ? i : -1;
    if (u !== vr.ust) { vr.ust = u; vrCiz(); }
  }
}
W.vrBaslat = async () => {
  try {
    const s = await navigator.xr.requestSession('immersive-vr', {optionalFeatures: ['local-floor', 'bounded-floor']});
    renderer.xr.setReferenceSpaceType('local-floor');
    await renderer.xr.setSession(s);
    kamera.position.set(0, 0, 0); kamera.rotation.set(0, 0, 0);
    s.addEventListener('end', () => { W.vrGizle(); boyut(); if (W.vrBitti) W.vrBitti(); });
    return true;
  } catch (e) { VS.tost('Sanal gerçeklik oturumu başlatılamadı.'); return false; }
};
}
