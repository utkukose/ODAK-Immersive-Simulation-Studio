/* ODAK: MakeHuman tabanlı gerçekçi karakterler
   Varlıklar: MakeHuman CC0 sistem varlıklarından üretilmiş gövde, giysi ve saç GLB dosyaları (CC0) */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
const I = VS.insan = {};

/* gizle: giysinin örttüğü deri bölgesinin bit değeri (gövde ve alt katmandaki giysilerde _CCZONE) */
I.GIYSI = {
  tshirt: {ad: 'Tişört', yuva: 'ust', gizle: 8, renk: '#2f5f9e'},
  shirt: {ad: 'Gömlek', yuva: 'ust', gizle: 512, renk: '#9fb7d4'},
  hoodie: {ad: 'Kapüşonlu üst', yuva: 'ust', gizle: 1024, renk: '#6b7480'},
  dress: {ad: 'Elbise', yuva: 'ust', altDa: true, gizle: 2048, renk: '#7a2434'},
  jeans: {ad: 'Kot pantolon', yuva: 'alt', gizle: 2, renk: '#3d5f8c'},
  skirt: {ad: 'Etek', yuva: 'alt', gizle: 4, renk: '#4b4b52'},
  jacket: {ad: 'Ceket', yuva: 'dis', gizle: 4096, renk: '#8a7350'},
  shoes: {ad: 'Ayakkabı', yuva: 'ayak', gizle: 1, renk: '#6b3f24'},
  boots: {ad: 'Bot', yuva: 'ayak', gizle: 8192, renk: '#3b2a1e'}
};
I.SAC = {short02: 'Kısa', short04: 'Kısa, yana taranmış', bob02: 'Küt kesim', long01: 'Uzun', ponytail01: 'At kuyruğu'};
I.TEN = [['#f1c9a5', 'Açık'], ['#e0b08c', 'Buğday'], ['#c99a80', 'Orta'], ['#a8735a', 'Esmer'], ['#7a4f3a', 'Koyu']];
I.GOZ = ['#4a2f19', '#5b3a1f', '#6b5530', '#4f6040', '#4d6a80'];
const GOZ_MORF = ['blink_left', 'blink_right', 'look_left', 'look_right', 'look_up', 'look_down'];
const YUZ = ['nose_width', 'nose_length', 'nose_height', 'jaw_width', 'chin', 'cheekbones', 'eye_size', 'eye_spacing', 'eye_tilt', 'lips', 'mouth_width', 'ear_size', 'forehead'];

let T = null;
I.bagla = three => { T = three; };

/* Ad ya da sayıdan tekrarlanabilir sözde rastgele sayılar */
I.uretec = tohum => {
  let h = 2166136261 >>> 0;
  for (const ch of String(tohum)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

/* Yaş, cinsiyet, beden ve yüz ayarlarından MakeHuman biçim ağırlıkları */
I.agirlik = c => {
  const b = Object.assign({cinsiyet: 'erkek', kilo: 0, kas: 0, boy: 0}, c.beden || {});
  const w = {};
  const cift = (neg, pos, x) => { w[neg] = Math.max(0, -x); w[pos] = Math.max(0, x); };
  const sinir = x => Math.max(-1, Math.min(1, Number(x) || 0));
  w[b.cinsiyet === 'kadin' ? 'gender_female' : 'gender_male'] = 1;
  const yas = Number(c.yas) || 30;
  const y = yas < 25 ? -Math.min(1, (25 - yas) / 14) : Math.min(1, (yas - 25) / 65);
  cift('age_child', 'age_old', y);
  cift('weight_min', 'weight_max', sinir(b.kilo));
  cift('muscle_min', 'muscle_max', sinir(b.kas));
  const boy = sinir(b.boy);
  cift('height_short', 'height_tall', boy < 0 ? boy : boy * 0.45);
  if (b.cinsiyet === 'kadin') {
    const yetiskin = Math.max(0, 1 - w.age_child * 1.4);
    w.breast_cup_max = 0.35 * yetiskin; w.breast_firm_max = 0.45 * yetiskin;
  }
  const temel = Object.assign({}, w);
  for (const a in temel) for (const b2 in temel) {
    if (a >= b2 || !temel[a] || !temel[b2]) continue;
    w['corr_' + a + '__' + b2] = temel[a] * temel[b2];
    w['corr_' + b2 + '__' + a] = temel[a] * temel[b2];
  }
  const g = c.gorunum || {};
  const r = I.uretec('yuz' + (g.yuz !== undefined ? g.yuz : (c.id || '') + (c.ad || '')));
  for (const ad of YUZ) {
    const x = ((r() + r() + r()) / 3 - 0.5) * 1.6;
    w['face_' + ad + '_decr'] = Math.max(0, -x); w['face_' + ad + '_incr'] = Math.max(0, x);
  }
  return w;
};

/* Biçim hedeflerini geometriye işler; yalnızca göz kırpma ve bakış hedefleri kalır.
   Normaller, biçimden önceki ve sonraki kaynaklanmış yüzey normallerinin farkıyla güncellenir. */
function okuyucu(attr) {
  const a = attr.array, ara = attr.isInterleavedBufferAttribute;
  const adim = ara ? attr.data.stride : attr.itemSize, kay = ara ? attr.offset : 0;
  const k = !attr.normalized ? 1 : a instanceof Int16Array ? 32767 : a instanceof Int8Array ? 127 : a instanceof Uint16Array ? 65535 : a instanceof Uint8Array ? 255 : 1;
  return {a, adim, kay, k};
}
function kaynakNormal(P, ix) {
  const n = P.length / 3, grup = new Int32Array(n), harita = new Map();
  for (let i = 0; i < n; i++) {
    const k = Math.round(P[i * 3] * 2e4) + '|' + Math.round(P[i * 3 + 1] * 2e4) + '|' + Math.round(P[i * 3 + 2] * 2e4);
    let g = harita.get(k); if (g === undefined) { g = harita.size; harita.set(k, g); } grup[i] = g;
  }
  const G = new Float32Array(harita.size * 3);
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
    const vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const v of [ix[t], ix[t + 1], ix[t + 2]]) { const g = grup[v] * 3; G[g] += nx; G[g + 1] += ny; G[g + 2] += nz; }
  }
  const N = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const g = grup[i] * 3, l = Math.hypot(G[g], G[g + 1], G[g + 2]) || 1; N[i * 3] = G[g] / l; N[i * 3 + 1] = G[g + 1] / l; N[i * 3 + 2] = G[g + 2] / l; }
  return N;
}
function pisir(m, w, eslem, zon, maske) {
  const geo = m.geometry, dict = m.morphTargetDictionary || {}, ma = geo.morphAttributes || {};
  const pos = geo.attributes.position, nor = geo.attributes.normal, n = pos.count;
  const P0 = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { P0[i * 3] = pos.getX(i); P0[i * 3 + 1] = pos.getY(i); P0[i * 3 + 2] = pos.getZ(i); }
  const P = P0.slice();
  for (const ad in w) {
    const d = w[ad], j = dict[ad];
    if (!d || j === undefined || !ma.position || !ma.position[j]) continue;
    const {a, adim, kay, k} = okuyucu(ma.position[j]);
    for (let i = 0; i < n; i++) {
      const b = i * adim + kay;
      P[i * 3] += d * Math.max(a[b] / k, -1); P[i * 3 + 1] += d * Math.max(a[b + 1] / k, -1); P[i * 3 + 2] += d * Math.max(a[b + 2] / k, -1);
    }
  }
  let ix = geo.index ? Array.from(geo.index.array) : Array.from({length: n}, (_, i) => i);
  const g2 = new T.BufferGeometry();
  g2.setAttribute('position', new T.BufferAttribute(P, 3));
  if (nor) {
    const N0 = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { N0[i * 3] = nor.getX(i); N0[i * 3 + 1] = nor.getY(i); N0[i * 3 + 2] = nor.getZ(i); }
    const A = kaynakNormal(P0, ix), B = kaynakNormal(P, ix);
    for (let i = 0; i < n; i++) {
      const x = N0[i * 3] + B[i * 3] - A[i * 3], y = N0[i * 3 + 1] + B[i * 3 + 1] - A[i * 3 + 1], z = N0[i * 3 + 2] + B[i * 3 + 2] - A[i * 3 + 2];
      const l = Math.hypot(x, y, z) || 1; N0[i * 3] = x / l; N0[i * 3 + 1] = y / l; N0[i * 3 + 2] = z / l;
    }
    g2.setAttribute('normal', new T.BufferAttribute(N0, 3));
  }
  const duz = x => x.isInterleavedBufferAttribute ? x.clone() : x;
  for (const k of ['uv', 'skinWeight']) if (geo.attributes[k]) g2.setAttribute(k, duz(geo.attributes[k]));
  const si = geo.attributes.skinIndex;
  if (si) {
    const s = new Uint16Array(si.count * 4);
    for (let i = 0; i < si.count; i++) { s[i * 4] = eslem[si.getX(i)] || 0; s[i * 4 + 1] = eslem[si.getY(i)] || 0; s[i * 4 + 2] = eslem[si.getZ(i)] || 0; s[i * 4 + 3] = eslem[si.getW(i)] || 0; }
    g2.setAttribute('skinIndex', new T.Uint16BufferAttribute(s, 4));
  }
  const z = zon && geo.attributes[zon];
  if (z && maske) {
    const za = new Int32Array(z.count), kalan = [];
    for (let i = 0; i < z.count; i++) za[i] = Math.round(z.getX(i));
    for (let t = 0; t < ix.length; t += 3) { if (za[ix[t]] & za[ix[t + 1]] & za[ix[t + 2]] & maske) continue; kalan.push(ix[t], ix[t + 1], ix[t + 2]); }
    ix = kalan;
  }
  g2.setIndex(ix);
  const kalanM = GOZ_MORF.filter(a => dict[a] !== undefined && ma.position && ma.position[dict[a]]);
  if (kalanM.length) {
    g2.morphAttributes.position = kalanM.map(a => ma.position[dict[a]]);
    g2.morphTargetsRelative = true;
    m.morphTargetDictionary = Object.fromEntries(kalanM.map((a, i) => [a, i]));
    m.morphTargetInfluences = kalanM.map(() => 0);
  } else { m.morphTargetDictionary = {}; m.morphTargetInfluences = []; }
  g2.computeBoundingBox(); g2.computeBoundingSphere();
  m.geometry = g2;
}

/* Biçimlere göre eklem konumlarını kaydırır: canlandırma dönüşleri doğru eklem merkezinde olur */
function iskeletAyarla(kok, kemik, ek, w) {
  const hedef = {};
  for (const ad in ek.kemik) {
    const p = ek.kemik[ad].slice();
    for (const m in w) { const o = w[m] && ek.kaydirma[m] && ek.kaydirma[m][ad]; if (o) { p[0] += w[m] * o[0]; p[1] += w[m] * o[1]; p[2] += w[m] * o[2]; } }
    hedef[ad] = p;
  }
  kok.updateMatrixWorld(true);
  const sira = [];
  const gez = b => { sira.push(b); b.children.forEach(ch => { if (ch.isBone) gez(ch); }); };
  Object.values(kemik).filter(b => !b.parent || !b.parent.isBone).forEach(gez);
  const v = new T.Vector3(), m4 = new T.Matrix4();
  const kokTers = new T.Matrix4().copy(kok.matrixWorld).invert();
  for (const b of sira) {
    const h = hedef[b.name];
    if (!h) continue;
    b.parent.updateWorldMatrix(true, false);
    v.set(h[0], h[1], h[2]);
    const ebeveyn = m4.copy(kokTers).multiply(b.parent.matrixWorld).invert();
    v.applyMatrix4(ebeveyn);
    b.position.copy(v);
    b.updateMatrixWorld(true);
  }
}

function boya(mat, hex) {
  const t = mat.userData && mat.userData.tint;
  mat.color.set(hex || (t && t.default) || '#ffffff');
  if (t && t.gain) mat.color.multiplyScalar(t.gain);
}
/* Yüklenen görselden kumaş deseni: giysinin kendi dokusundaki kıvrım gölgeleri korunur */
const desenler = new Map();
async function desenDokusu(id, resim) {
  if (!id || !resim) return null;
  if (desenler.has(id)) return desenler.get(id);
  const is = resim(id).then(im => {
    if (!im) return null;
    const t = new T.Texture(im);
    t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true;
    return t;
  }).catch(() => null);
  desenler.set(id, is);
  return is;
}
function desenUygula(mat, doku, tekrar) {
  const onceki = mat.onBeforeCompile, anahtar = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  const kazanc = (mat.userData.tint && mat.userData.tint.gain) || 1;
  mat.onBeforeCompile = (sh, r) => {
    if (onceki) onceki.call(mat, sh, r);
    sh.uniforms.uDesen = {value: doku}; sh.uniforms.uTekrar = {value: tekrar}; sh.uniforms.uKazanc = {value: kazanc};
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uDesen;\nuniform float uTekrar;\nuniform float uKazanc;')
      .replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_MAP\n{ float isik = dot(texture2D(map, vMapUv).rgb, vec3(0.299, 0.587, 0.114)); diffuseColor.rgb = texture2D(uDesen, vMapUv * uTekrar).rgb * clamp(isik * uKazanc, 0.25, 1.25); }\n#endif');
  };
  mat.customProgramCacheKey = () => anahtar + 'desen';
  mat.color.set('#ffffff');
  mat.needsUpdate = true;
}
/* Yaka kartı: kurum görseli, ad ve rol; göğüs kemiğine bağlanır, karakterle birlikte hareket eder */
async function kartDokusu(c, im) {
  const cv = document.createElement('canvas'); cv.width = 240; cv.height = 336;
  const x = cv.getContext('2d');
  const yuvar = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  x.fillStyle = '#ffffff'; yuvar(2, 2, 236, 332, 18); x.fill();
  x.fillStyle = '#24324a'; x.save(); yuvar(2, 2, 236, 332, 18); x.clip(); x.fillRect(0, 0, 240, 46); x.restore();
  x.fillStyle = '#ffffff'; yuvar(96, 16, 48, 12, 6); x.fill();
  if (im) {
    const o = Math.min(200 / im.width, 150 / im.height), w = im.width * o, h = im.height * o;
    x.drawImage(im, 120 - w / 2, 62 + (150 - h) / 2, w, h);
  }
  x.fillStyle = '#1c232e'; x.textAlign = 'center'; x.font = '600 25px system-ui, sans-serif';
  const sozcuk = String(c.ad || '').split(/\s+/); let satir = '', y = 250;
  const satirlar = [];
  for (const s of sozcuk) { const d = satir ? satir + ' ' + s : s; if (x.measureText(d).width > 216 && satir) { satirlar.push(satir); satir = s; } else satir = d; }
  if (satir) satirlar.push(satir);
  satirlar.slice(0, 2).forEach((s, i) => x.fillText(s, 120, y + i * 28 - (satirlar.length > 1 ? 14 : 0)));
  x.fillStyle = '#5a6472'; x.font = '18px system-ui, sans-serif';
  x.fillText(String(c.rol || '').slice(0, 26), 120, 306);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function gogusOnu(mesler, x, y) {
  let z = -Infinity;
  for (const m of mesler) {
    const p = m.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - y) < 0.03 && Math.abs(p.getX(i) - x) < 0.03) z = Math.max(z, p.getZ(i));
  }
  return z;
}
/* İkincil renk (düğme, taban, astar): maske dokusunun kırmızı kanalıyla karıştırılır */
function ikincil(mat, maske) {
  const t = mat.userData.tint || {};
  const k = new T.Color(t.secondaryDefault || '#d9d9d9').multiplyScalar(t.gain || 1), a = mat.color;
  const oran = new T.Vector3(k.r / Math.max(a.r, 1e-4), k.g / Math.max(a.g, 1e-4), k.b / Math.max(a.b, 1e-4));
  mat.onBeforeCompile = sh => {
    sh.uniforms.uMaske = {value: maske}; sh.uniforms.uOran = {value: oran};
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uMaske;\nuniform vec3 uOran;')
      .replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_MAP\ndiffuseColor.rgb *= mix(vec3(1.0), uOran, texture2D(uMaske, vMapUv).r);\n#endif');
  };
  mat.customProgramCacheKey = () => 'ikincil';
  mat.needsUpdate = true;
}

I.giysiler = c => {
  const g = Object.assign({ust: 'shirt', alt: 'jeans', dis: '', ayak: 'shoes'}, c.gorunum || {});
  /* Yatan karakter etek ya da elbise giymez: etek pantolona, elbise aynı renkte gömlek ve pantolona dönüşür */
  if (c.durus === 'yatiyor') {
    if (g.ust === 'dress') { g.ust = 'shirt'; g.alt = 'jeans'; g.altRenk = '#3a3f47'; }
    if (g.alt === 'skirt') g.alt = 'jeans';
  }
  const l = [];
  if (I.GIYSI[g.ust]) l.push({id: g.ust, renk: g.ustRenk});
  if (I.GIYSI[g.alt] && !(I.GIYSI[g.ust] && I.GIYSI[g.ust].altDa)) l.push({id: g.alt, renk: g.altRenk});
  if (I.GIYSI[g.dis] && g.ust !== 'hoodie' && g.ust !== 'dress') l.push({id: g.dis, renk: g.disRenk});
  if (I.GIYSI[g.ayak]) l.push({id: g.ayak, renk: g.ayakRenk});
  return l;
};
I.dosyalar = c => ['assets/insan/govde.glb', 'assets/insan/eklem.json', 'assets/insan/sac_' + ((c.gorunum && I.SAC[c.gorunum.sac]) ? c.gorunum.sac : 'short02') + '.glb']
  .concat(I.giysiler(c).map(x => 'assets/insan/giysi_' + x.id + '.glb'));

/* Bir karakter oluşturur. gltfAl ve jsonAl dünya modülünden gelir */
I.olustur = async (c, gltfAl, jsonAl, ara = {}) => {
  const [govde, ek] = await Promise.all([gltfAl('assets/insan/govde.glb'), jsonAl('assets/insan/eklem.json')]);
  const g = Object.assign({}, c.gorunum || {});
  const kadin = c.beden && c.beden.cinsiyet === 'kadin';
  const kok = T.SkeletonUtils.clone(govde.scene);
  const kemik = {}, govdeMesler = [];
  kok.traverse(o => { if (o.isBone) kemik[o.name] = o; if (o.isSkinnedMesh) govdeMesler.push(o); });
  const anaMesh = govdeMesler.find(m => m.name === 'Body') || govdeMesler[0];
  const kemikler = anaMesh.skeleton.bones.slice();
  const sira = new Map(kemikler.map((b, i) => [b.name, i]));
  const isk = new T.Skeleton(kemikler, kemikler.map(() => new T.Matrix4()));
  const ebeveyn = anaMesh.parent;
  const giyilen = I.giysiler(c);
  const ekler = [{dosya: 'assets/insan/sac_' + (I.SAC[g.sac] ? g.sac : 'short02') + '.glb', renk: g.sacRenk || '#3b2a1e', id: 'sac'}]
    .concat(giyilen.map(x => ({dosya: 'assets/insan/giysi_' + x.id + '.glb', renk: x.renk || I.GIYSI[x.id].renk, id: x.id, desen: (g.desen || {})[I.GIYSI[x.id].yuva]})));
  const desenHazir = new Map(await Promise.all(ekler.filter(e => e.desen).map(async e => [e.id, await desenDokusu(e.desen, ara.resim)])));
  const tumMaske = giyilen.reduce((a, x) => a | I.GIYSI[x.id].gizle, 0);
  const parcalar = await Promise.all(ekler.map(e => gltfAl(e.dosya).then(gg => ({e, gg})).catch(() => null)));
  const isler = govdeMesler.map(m => ({m, kaynak: m, maske: m === anaMesh ? tumMaske | (kadin ? 64 | 128 : 32) : 0}));
  govdeMesler.forEach(m => { m.material = Array.isArray(m.material) ? m.material.map(x => x.clone()) : m.material.clone(); });
  for (const p of parcalar) {
    if (!p) continue;
    const kaynaklar = [];
    p.gg.scene.traverse(o => { if (o.isSkinnedMesh) kaynaklar.push(o); });
    for (const k of kaynaklar) {
      const yeni = new T.SkinnedMesh(k.geometry, k.material.clone());
      yeni.name = k.name;
      yeni.morphTargetDictionary = Object.assign({}, k.morphTargetDictionary);
      yeni.morphTargetInfluences = (k.morphTargetInfluences || []).slice();
      boya(yeni.material, p.e.renk);
      const mi = yeni.material.userData && yeni.material.userData.ccMask;
      if (mi && mi.index !== undefined) {
        try { ikincil(yeni.material, await p.gg.parser.getDependency('texture', mi.index)); } catch (e) { /* maske yoksa tek renk */ }
      }
      if (desenHazir.get(p.e.id) && yeni.material.map) desenUygula(yeni.material, desenHazir.get(p.e.id), Math.max(1, Math.min(8, +g.desenTekrar || 3)));
      ebeveyn.add(yeni);
      isler.push({m: yeni, kaynak: k, maske: tumMaske & ~(I.GIYSI[p.e.id] ? I.GIYSI[p.e.id].gizle : 0)});
    }
  }
  const w = I.agirlik(c);
  for (const is of isler) {
    const eslem = is.kaynak.skeleton.bones.map(b => sira.has(b.name) ? sira.get(b.name) : 0);
    const zon = Object.keys(is.m.geometry.attributes).find(k => /cczone/i.test(k));
    pisir(is.m, w, eslem, zon, is.maske);
    is.m.bind(isk, new T.Matrix4());
  }
  iskeletAyarla(kok, kemik, ek, w);
  kok.updateMatrixWorld(true);
  isk.calculateInverses();
  const mesler = isler.map(x => x.m);
  const gozRenk = g.gozRenk || I.GOZ[Math.floor(I.uretec('goz' + (c.id || '') + (c.ad || ''))() * I.GOZ.length)];
  for (const m of mesler) {
    m.castShadow = true;
    m.receiveShadow = false;
    m.frustumCulled = false;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    mats.forEach(mt => {
      if (mt.name === 'Skin') boya(mt, g.ten || '#c99a80');
      if (mt.name === 'Iris') boya(mt, gozRenk);
      if (mt.name === 'Eyebrow') boya(mt, g.sacRenk || null);
    });
  }
  /* Yaka kartı: görsel yüklendiyse sol göğüste */
  if (g.kart && kemik.spine_03 && ara.resim) {
    const im = await ara.resim(g.kart).catch(() => null);
    if (im) {
      const kp = new T.Vector3().setFromMatrixPosition(kemik.spine_03.matrixWorld);
      const om = kemik.upperarm_l ? new T.Vector3().setFromMatrixPosition(kemik.upperarm_l.matrixWorld) : kp.clone().setY(kp.y + 0.12);
      const kx = Math.max(0.07, Math.abs(om.x) * 0.48), ky = om.y - 0.085;
      const kz = gogusOnu(mesler, kx, ky);
      if (isFinite(kz)) {
        const kart = new T.Mesh(new T.PlaneGeometry(0.06, 0.084), new T.MeshStandardMaterial({map: await kartDokusu(c, im), roughness: 0.55, metalness: 0}));
        kart.position.set(kx, ky - 0.01, kz + 0.007); kart.rotation.x = -0.12; kart.castShadow = false;
        kok.add(kart); kok.updateMatrixWorld(true); kemik.spine_03.attach(kart);
      }
    }
  }
  const karisim = new T.AnimationMixer(kok);
  const klip = ad => govde.animations.find(a => a.name === ad);
  const eylemler = {};
  for (const ad of ['idle', 'idle_breathe', 'idle_fidget', 'idle_look']) { const k = klip(ad); if (k) { eylemler[ad] = karisim.clipAction(k); eylemler[ad].setEffectiveWeight(0); eylemler[ad].play(); } }
  const varsayilan = eylemler.idle_breathe ? 'idle_breathe' : 'idle';
  if (eylemler[varsayilan]) eylemler[varsayilan].setEffectiveWeight(1);
  const kalcaY = kemik.thigh_l ? new T.Vector3().setFromMatrixPosition(kemik.thigh_l.matrixWorld).y : 0.87;
  const basY = kemik.head ? new T.Vector3().setFromMatrixPosition(kemik.head.matrixWorld).y : 1.5;
  const morfMesler = mesler.filter(m => m.morphTargetDictionary && Object.keys(m.morphTargetDictionary).length);
  return {kok, kemik, mesler, iskelet: isk, karisim, eylemler, etkin: varsayilan, kalcaY, boy: basY + 0.2, morfMesler, kirp: 2 + Math.random() * 3, kirpT: 0};
};

/* Her karede: canlandırma, oturma ve kol duruşu, baş ve göz yönü, göz kırpma */
const tmp = {};
function v() { return new T.Vector3(); }
I.guncelle = (H, dt, d) => {
  if (!tmp.a) Object.assign(tmp, {a: v(), b: v(), c: v(), q1: new T.Quaternion(), q2: new T.Quaternion(), q3: new T.Quaternion(), q4: new T.Quaternion(), yukari: new T.Vector3(0, 1, 0)});
  const istenen = d.gergin ? 'idle_fidget' : 'idle_breathe';
  if (H.eylemler[istenen] && istenen !== H.etkin) {
    const eski = H.eylemler[H.etkin], yeni = H.eylemler[istenen];
    if (eski) eski.fadeOut(0.8);
    yeni.reset().setEffectiveWeight(1).fadeIn(0.8).play();
    H.etkin = istenen;
  }
  H.karisim.update(dt);
  const kok = H.kok, K = H.kemik;
  kok.updateMatrixWorld(true);
  const kq = kok.getWorldQuaternion(tmp.q4);
  const yon = (x, y, z) => tmp.c.set(x, y, z).normalize().applyQuaternion(kq).normalize().clone();
  const yonlendir = (b, uc, hedef, t) => {
    if (!b || !uc || t <= 0) return;
    b.updateWorldMatrix(true, false); uc.updateWorldMatrix(false, false);
    const p = tmp.a.setFromMatrixPosition(b.matrixWorld), q = tmp.b.setFromMatrixPosition(uc.matrixWorld);
    const simdi = q.sub(p).normalize();
    const don = tmp.q1.setFromUnitVectors(simdi, hedef);
    const bw = b.getWorldQuaternion(tmp.q2), pw = b.parent.getWorldQuaternion(tmp.q3).invert();
    const yeni = pw.multiply(don.multiply(bw));
    b.quaternion.slerp(yeni, t);
    b.updateMatrixWorld(true);
  };
  const yer = (b, v = new T.Vector3()) => v.setFromMatrixPosition(b.matrixWorld);
  const elUyluga = (s, isaret, t) => {
    const ust = K['upperarm_' + s], alt = K['lowerarm_' + s], el = K['hand_' + s], kalca = K['thigh_' + s], diz = K['calf_' + s];
    if (!ust || !alt || !el || !kalca || !diz) return;
    ust.updateWorldMatrix(true, true); kalca.updateWorldMatrix(true, true);
    const A = yer(ust), B = yer(alt), C = yer(el), H = yer(kalca), D = yer(diz);
    const l1 = A.distanceTo(B), l2 = B.distanceTo(C), uyluk = D.clone().sub(H);
    /* Bilek hedefi: uyluk kemiğinin yüzde 42'si, kemik çizgisinin 11 cm üstü, biraz içeride */
    const hedef = H.clone().addScaledVector(uyluk, 0.42).add(tmp.yukari.clone().multiplyScalar(0.11)).addScaledVector(yon(-isaret, 0, 0), 0.015);
    const uz = Math.min(l1 + l2 - 1e-4, Math.max(Math.abs(l1 - l2) + 1e-4, A.distanceTo(hedef)));
    const yonAT = hedef.clone().sub(A).normalize(), kutup = yon(isaret * 0.55, -0.15, -0.8);
    const dik = kutup.sub(yonAT.clone().multiplyScalar(kutup.dot(yonAT))).normalize();
    const cosA = (l1 * l1 + uz * uz - l2 * l2) / (2 * l1 * uz), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const E = A.clone().addScaledVector(yonAT, l1 * cosA).addScaledVector(dik, l1 * sinA);
    yonlendir(ust, alt, E.sub(A).normalize(), t);
    yonlendir(alt, el, hedef.clone().sub(yer(alt)).normalize(), t);
    /* Avuç uyluğa paralel, parmaklar dize doğru hafifçe aşağı bakar */
    const uc = K['middle_01_' + s] || K['index_01_' + s];
    if (uc) yonlendir(el, uc, uyluk.normalize().multiplyScalar(0.93).add(tmp.yukari.clone().multiplyScalar(-0.36)).normalize(), t);
  };
  const oturur = d.oturur ? 1 : 0;
  if (oturur) {
    for (const s of ['l', 'r']) {
      const x = s === 'l' ? 0.06 : -0.06;
      yonlendir(K['thigh_' + s], K['calf_' + s], yon(x, -0.12, 1), 1);
      yonlendir(K['calf_' + s], K['foot_' + s], yon(0, -1, 0.12), 1);
    }
  }
  /* Sırtüstü yatış: kollar gövdenin yanında, bacaklar düz */
  if (d.yatar) {
    for (const s of ['l', 'r']) {
      const isaret = s === 'l' ? 1 : -1;
      yonlendir(K['upperarm_' + s], K['lowerarm_' + s], yon(isaret * 0.16, -1, -0.05), 1);
      yonlendir(K['lowerarm_' + s], K['hand_' + s], yon(isaret * 0.07, -1, 0.04), 1);
      yonlendir(K['thigh_' + s], K['calf_' + s], yon(isaret * 0.04, -1, 0), 1);
      yonlendir(K['calf_' + s], K['foot_' + s], yon(0, -1, 0), 1);
    }
  }
  /* Yürüyüş: bacaklar ve kollar karşılıklı salınır */
  if (d.yuru && !oturur) {
    for (const s of ['l', 'r']) {
      const ph = d.yuru + (s === 'l' ? 0 : Math.PI), sw = Math.sin(ph), x = s === 'l' ? 0.05 : -0.05, isaret = s === 'l' ? 1 : -1;
      const diz = Math.max(0, -Math.cos(ph)) * 0.6;
      yonlendir(K['thigh_' + s], K['calf_' + s], yon(x, -1, sw * 0.42), 1);
      yonlendir(K['calf_' + s], K['foot_' + s], yon(0, -1, sw * 0.42 - diz), 1);
      yonlendir(K['upperarm_' + s], K['lowerarm_' + s], yon(isaret * 0.16, -1, -sw * 0.3), 0.85);
    }
  }
  H.capraz = (H.capraz || 0) + ((d.capraz || 0) - (H.capraz || 0)) * (1 - Math.exp(-3 * dt));
  const cp = H.capraz;
  for (const s of ['l', 'r']) {
    const isaret = s === 'l' ? 1 : -1;
    /* Oturuşta eller uylukların üstünde durur: kol iki eklemli ters kinematikle bileği uyluğun orta bölümünün üstüne götürür, dirsek geriye ve yana bakar */
    if (oturur && cp < 0.99) elUyluga(s, isaret, 1 - cp);
    if (cp > 0.01) {
      yonlendir(K['upperarm_' + s], K['lowerarm_' + s], yon(isaret * 0.2, -0.93, 0.3), cp);
      yonlendir(K['lowerarm_' + s], K['hand_' + s], yon(-isaret * 0.92, 0.12, 0.38), cp);
    }
  }
  const bas = K.head, boyun = K.neck_01;
  if (bas) {
    H.basYaw = (H.basYaw || 0) + ((d.basYaw || 0) - (H.basYaw || 0)) * (1 - Math.exp(-4 * dt));
    H.basPitch = (H.basPitch || 0) + ((d.basPitch || 0) - (H.basPitch || 0)) * (1 - Math.exp(-4 * dt));
    const sag = tmp.a.set(1, 0, 0).applyQuaternion(kq);
    const dondur = (b, yaw, pitch) => {
      if (!b) return;
      const qy = tmp.q1.setFromAxisAngle(tmp.yukari, yaw);
      const qp = new T.Quaternion().setFromAxisAngle(sag, pitch);
      const bw = b.getWorldQuaternion(tmp.q2), pw = b.parent.getWorldQuaternion(tmp.q3).invert();
      b.quaternion.copy(pw.multiply(qy.multiply(qp).multiply(bw)));
      b.updateMatrixWorld(true);
    };
    dondur(boyun, H.basYaw * 0.4, H.basPitch * 0.3);
    dondur(bas, H.basYaw * 0.6, H.basPitch * 0.7 + (d.konus ? Math.sin(d.t * 9) * 0.035 : 0));
  }
  H.kirpT += dt;
  let kirp = 0;
  if (H.kirpT > H.kirp) { const f = (H.kirpT - H.kirp) / 0.16; kirp = f < 1 ? Math.sin(f * Math.PI) : 0; if (f >= 1) { H.kirpT = 0; H.kirp = (d.gergin ? 1.2 : 2.2) + Math.random() * 3; } }
  const gozYaw = Math.max(-1, Math.min(1, (d.gozYaw || 0) * 1.4));
  for (const m of H.morfMesler) {
    const dc = m.morphTargetDictionary, inf = m.morphTargetInfluences;
    if (dc.blink_left !== undefined) inf[dc.blink_left] = d.uyku ? 1 : kirp;
    if (dc.blink_right !== undefined) inf[dc.blink_right] = d.uyku ? 1 : kirp;
    if (dc.look_left !== undefined) inf[dc.look_left] = Math.max(0, gozYaw) * 0.8;
    if (dc.look_right !== undefined) inf[dc.look_right] = Math.max(0, -gozYaw) * 0.8;
    if (dc.look_down !== undefined) inf[dc.look_down] = d.asagi ? 0.6 : 0;
  }
};
}
