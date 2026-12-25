/* ODAK: nesne atölyesi. Öğretim elemanı, katalogda olmayan nesneyi parçalardan kurar ya da 3B model dosyasıyla tanımlar. */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const A = VS.atolye = {};
const SEKIL = [['kutu', 'Kutu'], ['silindir', 'Silindir'], ['kure', 'Küre'], ['koni', 'Koni'], ['pano', 'İnce levha'], ['kapsul', 'Kapsül'], ['halka', 'Halka'], ['piramit', 'Piramit'], ['kama', 'Kama'], ['yarimkure', 'Yarım küre']];
const MALZ = [['mat', 'Mat boya'], ['ahsap', 'Ahşap'], ['parlak', 'Parlak plastik'], ['metal', 'Metal'], ['cam', 'Cam'], ['isik', 'Işık veren']];
const P = (sekil, x, y, z, w, h, d, renk, malzeme = 'mat', ry = 0) => ({sekil, x, y, z, w, h, d, renk, malzeme, ry});
const r2 = x => Math.round(x * 100) / 100;
/* Parça ölçü alanlarının kısa etiketleri (genişlik, yükseklik, derinlik) arayüz dilinde */
const KISA = {tr: ['G', 'Y', 'D'], en: ['W', 'H', 'D'], es: ['An', 'Al', 'P'], fr: ['L', 'H', 'P'], de: ['B', 'H', 'T'], it: ['L', 'A', 'P'], zh: ['宽', '高', '深'], ja: ['幅', '高', '奥'], ru: ['Ш', 'В', 'Г'], hi: ['चौ', 'ऊँ', 'गह']};
const kisa = i => (KISA[VS.dilEtkin] || KISA.en)[i];

/* Parametrik başlangıç kalıpları: ölçüler metredir, parçaların y değeri parçanın alt yüzüdür */
const KALIP = {
  kutu: {ad: 'Kutu', olcu: [0.6, 0.5, 0.4], yap: (w, h, d, r) => [P('kutu', 0, 0, 0, w, h, d, r)]},
  masa: {ad: 'Masa', olcu: [1.2, 0.75, 0.7], yap: (w, h, d, r) => {
    const l = [P('kutu', 0, h - 0.04, 0, w, 0.04, d, r, 'ahsap')];
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) l.push(P('kutu', sx * (w / 2 - 0.05), 0, sz * (d / 2 - 0.05), 0.05, h - 0.04, 0.05, VS.koyulas(r, 0.7), 'ahsap'));
    return l;
  }},
  dolap: {ad: 'Dolap', olcu: [0.9, 1.8, 0.5], yap: (w, h, d, r) => [
    P('kutu', 0, 0, 0, w, h, d, r, 'ahsap'), P('pano', 0, 0.04, d / 2, 0.012, h - 0.08, 0.01, VS.koyulas(r, 0.6)),
    P('kutu', -0.06, h * 0.5, d / 2 + 0.01, 0.02, 0.16, 0.025, '#9aa3ab', 'metal'), P('kutu', 0.06, h * 0.5, d / 2 + 0.01, 0.02, 0.16, 0.025, '#9aa3ab', 'metal')]},
  raf: {ad: 'Raf', olcu: [1, 1.6, 0.35], yap: (w, h, d, r) => {
    const l = [P('kutu', -w / 2 + 0.015, 0, 0, 0.03, h, d, r, 'ahsap'), P('kutu', w / 2 - 0.015, 0, 0, 0.03, h, d, r, 'ahsap'), P('pano', 0, 0, -d / 2 + 0.005, w, h, 0.01, VS.koyulas(r, 0.8), 'ahsap')];
    const n = Math.max(2, Math.round(h / 0.38));
    for (let i = 0; i <= n; i++) l.push(P('kutu', 0, Math.min(h - 0.025, i * (h - 0.025) / n), 0, w - 0.06, 0.025, d - 0.01, r, 'ahsap'));
    return l;
  }},
  tabela: {ad: 'Tabela ya da pano', olcu: [1, 1.7, 0.1], yap: (w, h, d, r) => [
    P('silindir', -w / 2 + 0.04, 0, 0, 0.04, h, 0.04, '#6b7178', 'metal'), P('silindir', w / 2 - 0.04, 0, 0, 0.04, h, 0.04, '#6b7178', 'metal'),
    P('kutu', 0, h * 0.5, 0, w, h * 0.5, 0.04, r, 'parlak')]},
  cihaz: {ad: 'Cihaz', olcu: [0.5, 0.4, 0.4], yap: (w, h, d, r) => [
    P('kutu', 0, 0, 0, w, h, d, r, 'parlak'), P('pano', -w * 0.12, h * 0.35, d / 2, w * 0.55, h * 0.45, 0.01, '#1d2a33', 'isik'),
    P('silindir', w * 0.32, h * 0.45, d / 2, 0.05, 0.02, 0.05, '#ff4f00', 'parlak')]},
  silindir: {ad: 'Varil ya da kap', olcu: [0.5, 0.9, 0.5], yap: (w, h, d, r) => [
    P('silindir', 0, 0, 0, w, h, d, r, 'parlak'), P('silindir', 0, h * 0.3, 0, w + 0.02, 0.03, d + 0.02, VS.koyulas(r, 0.7), 'metal'), P('silindir', 0, h * 0.7, 0, w + 0.02, 0.03, d + 0.02, VS.koyulas(r, 0.7), 'metal')]},
  lamba: {ad: 'Ayaklı lamba', olcu: [0.4, 1.6, 0.4], yap: (w, h, d, r) => [
    P('silindir', 0, 0, 0, w * 0.7, 0.03, d * 0.7, '#3a3f47', 'metal'), P('silindir', 0, 0.03, 0, 0.025, h - 0.35, 0.025, '#3a3f47', 'metal'),
    P('koni', 0, h - 0.34, 0, w, 0.34, d, r, 'isik')]}
};

const v = () => VS.st.vaka;
let N = null, onizle = null, sec = -1, bekleyen = null;
const gecmis = {geri: [], ileri: []};
const r3 = x => Math.round(x * 1000) / 1000;
const DER = 180 / Math.PI;

function bos() {
  return {id: VS.yeniId('o'), ad: VS.t('Yeni nesne'), renk: '#8a8f96', engel: true, kucuk: false, yuzeyli: false, parcalar: KALIP.kutu.yap(0.6, 0.5, 0.4, '#8a8f96'), glb: null, olcu: {w: 0.6, h: 0.5, d: 0.4}, etkilesim: null};
}
const kopya = o => JSON.parse(JSON.stringify(o, (k, x) => k === '_sahne' ? undefined : x));
/* Nesne türünün etkileşimleri: inceleme metni, taşınabilirlik ve öğrencinin uygulayacağı eylemler */
A.etkilesimDuzelt = o => {
  const e = o.etkilesim && typeof o.etkilesim === 'object' ? o.etkilesim : {};
  const i = e.inceleme && typeof e.inceleme === 'object' ? e.inceleme : {};
  o.etkilesim = {
    inceleme: {acik: !!i.acik, baslik: String(i.baslik || ''), aciklama: String(i.aciklama || '')},
    tasinir: !!e.tasinir,
    eylemler: (Array.isArray(e.eylemler) ? e.eylemler : []).filter(x => x && typeof x === 'object').map(x => ({
      id: String(x.id || VS.yeniId('a')), ad: String(x.ad || ''), sonuc: String(x.sonuc || ''), durum: String(x.durum || ''), beklenen: !!x.beklenen, sira: Number(x.sira) > 0 ? Math.round(Number(x.sira)) : null}))
  };
  return o;
};
const DURUMLAR = () => [['', 'Görünüm değişmez']].concat(Object.entries((VS.akis && VS.akis.DURUM) || {}).filter(([k]) => k !== 'normal').map(([k, a]) => [k, a]), [['normal', 'Olağan görünüme döner'], ['gizle', 'Ortadan kalkar']]);

A.ac = async id => {
  const var_ = id && (v().ozelNesneler || []).find(o => o.id === id);
  N = A.etkilesimDuzelt(var_ ? kopya(var_) : bos());
  N._yeni = !var_;
  sec = -1; gecmis.geri = []; gecmis.ileri = []; bekleyen = null;
  $('#atolye').hidden = false; $('#atolye').scrollTop = 0;
  ciz(); aracGuncelle(); A.kutuphaneDugme();
  $('#at-onizle-durum').textContent = '3B önizleme hazırlanmaktadır.';
  try {
    await VS.dunya.yukle(() => {});
    await onizleKur();
    if (N.glb) await VS.dunya.ozelGlbHazirla(N);
    yenile(true);
    $('#at-onizle-durum').textContent = onizle.tc ? 'Bir parçayı seçmek için üzerine tıklayınız. Seçili parça, tutamaçla taşınır, döndürülür ya da ölçeklenir. Boş alanda sürükleme görünümü döndürür.' : 'Görünümü döndürmek için sürükleyiniz. Parçalar soldaki alanlardan düzenlenir.';
  } catch (e) {
    $('#at-onizle-durum').textContent = '3B önizleme için grafik motoru indirilemedi. Parçalar yine de düzenlenebilir.';
  }
  setTimeout(() => { const g = $('#at-ad'); if (g) g.focus(); }, 40);
};
A.kapat = () => { if (onizle && onizle.tc) onizle.tc.detach(); $('#atolye').hidden = true; N = null; sec = -1; if (onizle) onizle.tur = false; };
A._onizle = () => onizle;
A._parca = i => N && N.parcalar[i] ? Object.assign({}, N.parcalar[i]) : null;
A._durum = () => ({sec, geri: gecmis.geri.length, ileri: gecmis.ileri.length, parca: N ? N.parcalar.length : 0, mod: onizle && onizle.tc ? onizle.tc.mode : null, tc: !!(onizle && onizle.tc), bagli: !!(onizle && onizle.tc && onizle.tc.object)});

/* ---------- Geri alma ---------- */
const anlik = () => JSON.stringify({parcalar: N.parcalar, olcu: N.olcu});
function gecmiseYaz(onceki) {
  const o = onceki || anlik();
  if (gecmis.geri[gecmis.geri.length - 1] === o) return;
  gecmis.geri.push(o); if (gecmis.geri.length > 80) gecmis.geri.shift();
  gecmis.ileri = [];
  aracGuncelle();
}
function durumYukle(x) {
  const o = JSON.parse(x);
  N.parcalar = o.parcalar; N.olcu = o.olcu;
  if (sec >= N.parcalar.length) sec = -1;
  ciz(); yenile(); aracGuncelle();
}
function geriAl() { if (!gecmis.geri.length) return; gecmis.ileri.push(anlik()); durumYukle(gecmis.geri.pop()); }
function ileriAl() { if (!gecmis.ileri.length) return; gecmis.geri.push(anlik()); durumYukle(gecmis.ileri.pop()); }

function secenek(liste, secili) { return liste.map(([k, a]) => `<option value="${k}"${k === secili ? ' selected' : ''}>${esc(a)}</option>`).join(''); }
function sayi(ad, deger, adim = 0.01, min = -5, max = 5) { return `<input type="number" inputmode="decimal" data-alan="${ad}" value="${r2(deger)}" step="${adim}" min="${min}" max="${max}">`; }
function ciz() {
  const glbler = (v().varliklar || []).filter(a => a.tur === 'glb');
  const acik = id => { const d = document.getElementById(id); return d ? d.open : true; };
  $('#at-form').innerHTML = `
    <div class="alan"><label for="at-ad">Nesnenin adı</label><input type="text" id="at-ad" data-n="ad" value="${esc(N.ad)}" maxlength="60"></div>
    <details class="at-bolum" id="at-b-bicim"${acik('at-b-bicim') ? ' open' : ''}><summary>Biçim ve ölçüler</summary>
      <div class="alan"><span>Başlangıç kalıbı</span><div class="at-kaliplar">${Object.entries(KALIP).map(([k, x]) => `<button type="button" class="d kucuk" data-kalip="${k}">${esc(x.ad)}</button>`).join('')}</div>
        <p class="not">Kalıp, aşağıdaki ölçülerle parçaları yeniden oluşturur. Ardından parçalar tek tek değiştirilebilir.</p></div>
      <div class="at-olcu">
        <div class="alan"><label>Genişlik (m)</label>${sayi('kw', N.olcu.w, 0.05, 0.05, 6)}</div>
        <div class="alan"><label>Yükseklik (m)</label>${sayi('kh', N.olcu.h, 0.05, 0.02, 3.5)}</div>
        <div class="alan"><label>Derinlik (m)</label>${sayi('kd', N.olcu.d, 0.05, 0.02, 6)}</div>
        <div class="alan"><label>Ana renk</label><input type="color" data-n="renk" value="${esc(N.renk)}"></div>
      </div>
      <div class="at-secim">
        <label class="secim"><input type="checkbox" data-n="engel"${N.engel ? ' checked' : ''}> İçinden geçilemez</label>
        <label class="secim"><input type="checkbox" data-n="kucuk"${N.kucuk ? ' checked' : ''}> Masa ya da raf üstüne konur</label>
        <label class="secim"><input type="checkbox" data-n="yuzeyli"${N.yuzeyli ? ' checked' : ''}> Üzerine nesne konabilir</label>
      </div>
    </details>
    <details class="at-bolum" id="at-b-parca"${acik('at-b-parca') ? ' open' : ''}><summary>Parçalar <small class="not">(${N.parcalar.length})</small></summary>
      <div id="at-parcalar">${N.parcalar.map((p, i) => parcaHtml(p, i)).join('')}</div>
      <button type="button" class="d kucuk" data-at="parca-ekle">Parça ekle</button>
    </details>
    <details class="at-bolum" id="at-b-model"${N.glb || (document.getElementById('at-b-model') || {}).open ? ' open' : ''}><summary>3B model dosyası</summary>
      <div class="alan"><select data-n="glb" aria-label="3B model dosyası"><option value="">Kullanılmıyor (parçalardan oluşur)</option>${glbler.map(a => `<option value="${a.id}"${a.id === N.glb ? ' selected' : ''}>${esc(a.ad)}</option>`).join('')}</select>
        <button type="button" class="d kucuk" data-at="glb-yukle" style="justify-self:start">GLB dosyası yükle</button>
        <p class="not">Yüklenen model yukarıdaki ölçülere sığdırılır. Parçalar da modelle birlikte görünür. Yalnızca modeli kullanmak için parçaları siliniz.</p></div>
    </details>
    <details class="at-bolum" id="at-b-etk"${acik('at-b-etk') ? ' open' : ''}><summary>Etkileşimler</summary><div id="at-etkilesim">${etkilesimHtml()}</div></details>`;
}
function parcaHtml(p, i) {
  const aci = (a, ad, uzun) => `<label title="${uzun}">${ad} <input type="number" data-p="${a}" value="${Math.round(p[a] || 0)}" step="15" min="-360" max="360" aria-label="${uzun}"></label>`;
  return `<div class="kart at-parca${i === sec ? ' secili' : ''}" data-i="${i}">
    <div class="at-satir"><select data-p="sekil" aria-label="Şekil">${secenek(SEKIL, p.sekil)}</select><select data-p="malzeme" aria-label="Malzeme">${secenek(MALZ, p.malzeme)}</select><input type="color" data-p="renk" value="${esc(p.renk)}" aria-label="Renk">
      <button type="button" class="d kucuk ikon" data-at="parca-kopya" title="Çoğalt (Ctrl+D)" aria-label="Parçayı çoğalt">⧉</button><button type="button" class="d kucuk ikon" data-at="parca-ayna" title="Simetriğini ekle" aria-label="Parçanın simetriğini ekle">⇋</button><button type="button" class="d kucuk ikon tehlike" data-at="parca-sil" title="Sil (Delete)" aria-label="Parçayı sil">✕</button></div>
    <div class="at-izgara">
      <label title="${esc(VS.t('Genişlik (m)'))}" translate="no">${kisa(0)} ${sayiP('w', p.w, 0.005, 6)}</label><label title="${esc(VS.t('Yükseklik (m)'))}" translate="no">${kisa(1)} ${sayiP('h', p.h, 0.005, 3.5)}</label><label title="${esc(VS.t('Derinlik (m)'))}" translate="no">${kisa(2)} ${sayiP('d', p.d, 0.005, 6)}</label>
      <label>x ${sayiP('x', p.x, -3, 3)}</label><label>y ${sayiP('y', p.y, -1, 3.5)}</label><label>z ${sayiP('z', p.z, -3, 3)}</label>
      ${aci('rx', 'x°', 'x ekseni çevresinde açı (derece)')}${aci('ry', 'y°', 'y ekseni çevresinde açı (derece)')}${aci('rz', 'z°', 'z ekseni çevresinde açı (derece)')}
    </div></div>`;
}
function sayiP(ad, deger, min, max) { return `<input type="number" inputmode="decimal" data-p="${ad}" value="${r3(deger || 0)}" step="0.01" min="${min}" max="${max}">`; }
function etkilesimHtml() {
  const e = N.etkilesim, ins = e.inceleme;
  const ey = e.eylemler.map((x, i) => `<div class="kart at-eylem" data-ei="${i}">
      <div class="at-satir"><input type="text" data-ey="ad" value="${esc(x.ad)}" maxlength="60" placeholder="Eylemin adı (örneğin: Cihazı çalıştırma)" aria-label="Eylemin adı"><button type="button" class="d kucuk ikon tehlike" data-at="eylem-sil" title="Sil" aria-label="Eylemi sil">✕</button></div>
      <div class="alan"><label>Öğrenciye verilen dönüt</label><textarea data-ey="sonuc" rows="2" maxlength="400" placeholder="Eylem uygulandığında görünecek metin">${esc(x.sonuc)}</textarea></div>
      <div class="at-satir"><select data-ey="durum" aria-label="Nesnenin görünümü">${secenek(DURUMLAR(), x.durum)}</select></div>
      <div class="at-satir"><label class="secim"><input type="checkbox" data-ey="beklenen"${x.beklenen ? ' checked' : ''}> Beklenen eylem</label>${x.beklenen ? `<label class="at-sira">Sıra <input type="number" data-ey="sira" min="1" max="20" step="1" value="${x.sira || ''}" placeholder="—"></label>` : ''}</div>
    </div>`).join('');
  return `<label class="secim"><input type="checkbox" data-e="tasinir"${e.tasinir ? ' checked' : ''}> Öğrenci alıp taşıyabilir</label>
    <label class="secim"><input type="checkbox" data-e="inceleme.acik"${ins.acik ? ' checked' : ''}> İncelendiğinde bilgi verir</label>
    ${ins.acik ? `<div class="alan"><label>İnceleme başlığı</label><input type="text" data-e="inceleme.baslik" value="${esc(ins.baslik)}" maxlength="80" placeholder="${esc(N.ad)}"></div>
      <div class="alan"><label>İnceleme metni</label><textarea data-e="inceleme.aciklama" rows="2" maxlength="600">${esc(ins.aciklama)}</textarea></div>` : ''}
    <div class="baslik" style="margin-top:10px">Eylemler <small class="not" style="font-weight:400">(${e.eylemler.length})</small></div>
    <p class="not">Öğrenci nesneye yaklaşıp etkileşime geçtiğinde bu eylemlerden birini seçer, tanımlanan dönütü görür ve nesnenin görünümü değişebilir. Beklenen eylemler raporda ve çözümlemede madde olarak değerlendirilir; sıra verilirse uygulama sırası da ölçülür. Bu ayarlar, nesne plana her yerleştirildiğinde varsayılan olarak kullanılır.</p>
    <div id="at-eylemler">${ey}</div>
    <button type="button" class="d kucuk" data-at="eylem-ekle">Eylem ekle</button>`;
}
function etkilesimCiz() { const k = $('#at-etkilesim'); if (k) k.innerHTML = etkilesimHtml(); }
/* Seçili parçanın kartındaki sayıları, odaktaki alanı bozmadan günceller */
function kartGuncelle(i) {
  const k = document.querySelector(`#at-parcalar .at-parca[data-i="${i}"]`), p = N.parcalar[i];
  if (!k || !p) return;
  for (const g of k.querySelectorAll('input[type=number][data-p]')) {
    if (g === document.activeElement) continue;
    const a = g.dataset.p;
    g.value = /^r[xyz]$/.test(a) ? Math.round(p[a] || 0) : r3(p[a] || 0);
  }
}
function secimCiz() {
  for (const k of document.querySelectorAll('#at-parcalar .at-parca')) k.classList.toggle('secili', +k.dataset.i === sec);
}
function secParca(i, kaydir) {
  sec = i >= 0 && i < N.parcalar.length ? i : -1;
  secimCiz(); bagla(); aracGuncelle(); goster();
  if (kaydir && sec >= 0) {
    const b = $('#at-b-parca'); if (b && !b.open) b.open = true;
    const k = document.querySelector(`#at-parcalar .at-parca[data-i="${sec}"]`);
    if (k) k.scrollIntoView({block: 'nearest', behavior: VS.hareketAzalt() ? 'auto' : 'smooth'});
  }
}
A.sec = i => secParca(i, true);
function aracGuncelle() {
  const a = $('#at-arac');
  if (!a) return;
  const tc = onizle && onizle.tc;
  a.querySelectorAll('[data-mod]').forEach(b => { b.setAttribute('aria-checked', String(!!tc && tc.mode === b.dataset.mod)); b.disabled = !tc; });
  a.querySelector('[data-at=geri]').disabled = !gecmis.geri.length;
  a.querySelector('[data-at=ileri]').disabled = !gecmis.ileri.length;
  a.querySelectorAll('[data-secili]').forEach(b => { b.disabled = sec < 0; });
  const iz = $('#at-izgara'); if (iz) iz.disabled = !tc;
}

/* ---------- Önizleme ve 3B düzenleyici ---------- */
async function onizleKur() {
  const T = VS.dunya.T;
  if (onizle) { onizle.tur = true; boyutla(); return; }
  const kap = $('#at-onizle');
  const r = new T.WebGLRenderer({antialias: true, alpha: true});
  r.toneMapping = T.NeutralToneMapping;
  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  r.shadowMap.enabled = true;
  kap.appendChild(r.domElement);
  r.domElement.tabIndex = 0;
  r.domElement.setAttribute('aria-label', 'Nesnenin 3B görünümü');
  const sh = new T.Scene();
  sh.environment = new T.PMREMGenerator(r).fromScene(new T.RoomEnvironment(), 0.04).texture;
  sh.environmentIntensity = 0.7;
  sh.add(new T.HemisphereLight(0xffffff, 0x8a8478, 0.8));
  const isik = new T.DirectionalLight(0xffffff, 2.2); isik.position.set(2, 4, 3); isik.castShadow = true; sh.add(isik);
  const zemin = new T.Mesh(new T.CircleGeometry(3, 48), new T.ShadowMaterial({opacity: 0.18}));
  zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; sh.add(zemin);
  const izg = new T.GridHelper(4, 40, 0x9aa0a8, 0xd3d6db); izg.material.transparent = true; izg.material.opacity = 0.45; sh.add(izg);
  const kam = new T.PerspectiveCamera(32, 1, 0.01, 60);
  const vurgu = new T.BoxHelper(undefined, 0xff6a1a); vurgu.visible = false; vurgu.material.depthTest = false; vurgu.renderOrder = 5; sh.add(vurgu);
  onizle = {T, r, sh, kam, grup: null, yaw: 0.7, pitch: 0.42, uzak: 2.4, hedefY: 0.25, tur: true, tc: null, vurgu};
  /* Dönüştürme tutamacı, görünüm döndürmeden önce olayları alır: tutamaç tutulduğunda görünüm dönmez */
  try {
    const TC = await VS.dunya.donusturucu();
    const tc = new TC(kam, r.domElement);
    tc.setSize(1.1);
    tc.setTranslationSnap(0.05); tc.setRotationSnap(Math.PI / 12); tc.setScaleSnap(0.05);
    sh.add(tc.getHelper());
    tc.addEventListener('change', goster);
    tc.addEventListener('dragging-changed', e => {
      if (e.value) bekleyen = anlik();
      else { if (bekleyen && bekleyen !== anlik()) gecmiseYaz(bekleyen); bekleyen = null; }
    });
    tc.addEventListener('objectChange', tutamacYaz);
    onizle.tc = tc;
  } catch (e) { onizle.tc = null; }
  let surukle = null, bas = null;
  const el = r.domElement;
  el.addEventListener('pointerdown', e => {
    bas = {x: e.clientX, y: e.clientY, tutamac: !!(onizle.tc && onizle.tc.dragging)};
    if (!bas.tutamac) { surukle = {x: e.clientX, y: e.clientY}; try { el.setPointerCapture(e.pointerId); } catch (x) { /* yok */ } }
  });
  el.addEventListener('pointermove', e => {
    if (!surukle || (onizle.tc && onizle.tc.dragging)) return;
    onizle.yaw -= (e.clientX - surukle.x) * 0.01; onizle.pitch = Math.max(0.05, Math.min(1.45, onizle.pitch + (e.clientY - surukle.y) * 0.01));
    surukle = {x: e.clientX, y: e.clientY}; goster();
  });
  const bit = e => {
    if (bas && !bas.tutamac && e.type === 'pointerup' && Math.hypot(e.clientX - bas.x, e.clientY - bas.y) < 5) tikla(e);
    surukle = null; bas = null;
  };
  el.addEventListener('pointerup', bit); el.addEventListener('pointercancel', bit);
  el.addEventListener('wheel', e => { e.preventDefault(); onizle.uzak = Math.max(0.4, Math.min(12, onizle.uzak * (e.deltaY > 0 ? 1.1 : 0.9))); goster(); }, {passive: false});
  new ResizeObserver(boyutla).observe(kap);
  boyutla();
}
function tikla(e) {
  if (!onizle || !onizle.grup) return;
  const {T, kam} = onizle, k = onizle.r.domElement.getBoundingClientRect();
  const ray = new T.Raycaster();
  ray.setFromCamera(new T.Vector2((e.clientX - k.left) / k.width * 2 - 1, -(e.clientY - k.top) / k.height * 2 + 1), kam);
  const h = ray.intersectObjects(onizle.grup.children, true)[0];
  secParca(h && h.object.userData.parca != null ? h.object.userData.parca : -1, true);
}
/* Tutamaçla yapılan değişiklik parçanın ölçü, konum ve açılarına yazılır */
function tutamacYaz() {
  const tc = onizle.tc, m = tc && tc.object, p = N && N.parcalar[sec];
  if (!m || !p) return;
  const s = m.scale, ab = x => Math.max(0.005, Math.abs(x));
  if (p.sekil === 'silindir' || p.sekil === 'koni') { p.w = r3(ab(s.x * 2)); p.h = r3(ab(s.y)); p.d = r3(ab(s.z * 2)); }
  else if (p.sekil === 'kure') { p.w = r3(ab(s.x * 2)); p.h = r3(ab(s.y * 2)); p.d = r3(ab(s.z * 2)); }
  else { p.w = r3(ab(s.x)); p.h = r3(ab(s.y)); p.d = r3(ab(s.z)); }
  p.x = r3(m.position.x); p.y = r3(m.position.y - p.h / 2); p.z = r3(m.position.z);
  p.rx = Math.round(m.rotation.x * DER); p.ry = Math.round(m.rotation.y * DER); p.rz = Math.round(m.rotation.z * DER);
  kartGuncelle(sec);
  onizle.vurgu.setFromObject(m);
}
function bagla() {
  if (!onizle) return;
  const tc = onizle.tc, m = sec >= 0 && onizle.grup ? onizle.grup.children.find(c => c.userData.parca === sec) : null;
  if (tc) { if (m) tc.attach(m); else tc.detach(); }
  onizle.vurgu.visible = !!m;
  if (m) onizle.vurgu.setFromObject(m);
}
function boyutla() {
  if (!onizle) return;
  const k = $('#at-onizle').getBoundingClientRect();
  if (!k.width || !k.height) return;
  onizle.r.setSize(k.width, k.height, false);
  onizle.kam.aspect = k.width / k.height; onizle.kam.updateProjectionMatrix();
  goster();
}
function goster() {
  if (!onizle || !N) return;
  const {r, sh, kam} = onizle;
  const y = onizle.hedefY;
  kam.position.set(Math.sin(onizle.yaw) * Math.cos(onizle.pitch) * onizle.uzak, y + Math.sin(onizle.pitch) * onizle.uzak, Math.cos(onizle.yaw) * Math.cos(onizle.pitch) * onizle.uzak);
  kam.lookAt(0, y, 0);
  r.render(sh, kam);
}
/* Parçalar her değişiklikte yeniden kurulur; görünüm yalnızca istendiğinde nesneye sığdırılır */
function yenile(sigdir) {
  if (onizle && N) {
    const {T, sh} = onizle;
    if (onizle.tc) onizle.tc.detach();
    if (onizle.grup) sh.remove(onizle.grup);
    onizle.grup = VS.dunya.ozelModel(N);
    onizle.grup.traverse(o => { if (o.isMesh) o.castShadow = true; });
    sh.add(onizle.grup);
    if (sigdir) {
      const b = new T.Box3().setFromObject(onizle.grup), s = new T.Vector3();
      b.getSize(s);
      onizle.uzak = Math.max(1.1, s.length() * 1.9);
      onizle.hedefY = b.isEmpty() ? 0.25 : (b.min.y + b.max.y) / 2;
    }
    bagla();
  }
  goster();
}
/* Kalıp ölçüleri değişince parçaları ölçekler */
function olcekle(eksen, yeni) {
  const eski = N.olcu[eksen] || 1;
  const k = yeni / eski;
  if (!isFinite(k) || k <= 0) return;
  for (const p of N.parcalar) {
    if (eksen === 'w') { p.x *= k; p.w *= k; }
    if (eksen === 'h') { p.y *= k; p.h *= k; }
    if (eksen === 'd') { p.z *= k; p.d *= k; }
  }
  N.olcu[eksen] = yeni;
}

/* Kaydetme: parçalar zemine oturtulur ve ortalanır, ölçü kutusu, simge ve plan görünüşü üretilir */
async function hazirla() {
  if (!N.parcalar.length && !N.glb) { VS.tost('En az bir parça ya da bir 3B model dosyası gereklidir.'); return false; }
  const T = VS.dunya.T;
  let olcu = Object.assign({}, N.olcu);
  if (onizle && onizle.tc) onizle.tc.detach();
  if (T && onizle) {
    const g = VS.dunya.ozelModel(N);
    const b = new T.Box3().setFromObject(g);
    if (!b.isEmpty()) {
      const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, my = b.min.y;
      for (const p of N.parcalar) { p.x = r2(p.x - cx); p.z = r2(p.z - cz); p.y = r2(p.y - my); }
      olcu = {w: r2(Math.max(0.05, b.max.x - b.min.x)), h: r2(Math.max(0.02, b.max.y - b.min.y)), d: r2(Math.max(0.05, b.max.z - b.min.z))};
    }
  }
  N.olcu = olcu;
  N.yuzey = N.yuzeyli ? olcu.h : 0;
  A.etkilesimDuzelt(N);
  N.etkilesim.eylemler = N.etkilesim.eylemler.filter(x => x.ad.trim()).map(x => Object.assign(x, {ad: x.ad.trim(), sonuc: x.sonuc.trim(), sira: x.beklenen ? x.sira : null}));
  if (T && onizle) {
    try {
      if (N.glb) await VS.dunya.ozelGlbHazirla(N);
      const s = VS.dunya.tekIkon(N, 96);
      N.ikon = s.ikon; N.plan = s.plan;
    } catch (e) { N.ikon = null; N.plan = null; }
  }
  return true;
}
async function kaydet() {
  if (!await hazirla()) return;
  const temiz = kopya(N); delete temiz._yeni;
  VS.kayitNoktasi();
  const l = v().ozelNesneler || (v().ozelNesneler = []);
  const i = l.findIndex(o => o.id === temiz.id);
  if (i >= 0) l[i] = temiz; else l.push(temiz);
  if (VS.ikon.ozel) VS.ikon.ozel.delete(temiz.id);
  const yeni = N._yeni;
  A.kapat();
  VS.st.sol = 'nesne';
  VS.degisti('hepsi');
  VS.tost(yeni ? '"' + temiz.ad + '" palete eklendi. Plana sürükleyerek yerleştiriniz.' : '"' + temiz.ad + '" güncellendi.');
}
A.sil = async id => {
  const o = (v().ozelNesneler || []).find(x => x.id === id);
  if (!o) return;
  const adet = v().nesneler.filter(n => n.tip === id).length;
  if (!await VS.onay('Özel nesne silinsin mi?', '"' + o.ad + '" paletten kaldırılacak' + (adet ? ' ve plandaki ' + adet + ' örneği de silinecek.' : '.'), 'Sil', 'tehlike')) return;
  VS.kayitNoktasi();
  v().ozelNesneler = v().ozelNesneler.filter(x => x.id !== id);
  v().nesneler = v().nesneler.filter(n => n.tip !== id);
  VS.st.sec = null;
  VS.degisti('hepsi');
};

/* Olaylar */
const kok = $('#atolye');
const yazmaAlani = t => !!(t && t.closest && t.closest('input, textarea, select, [contenteditable=true]'));
function eylemAyarla(t) {
  const kart = t.closest('.at-eylem'), x = kart && N.etkilesim.eylemler[+kart.dataset.ei];
  if (!x) return;
  const a = t.dataset.ey;
  if (a === 'beklenen') { x.beklenen = t.checked; if (!x.beklenen) x.sira = null; etkilesimCiz(); odakla(`.at-eylem[data-ei="${kart.dataset.ei}"] [data-ey=beklenen]`); }
  else if (a === 'sira') { const n = parseInt(t.value, 10); x.sira = n > 0 ? Math.min(20, n) : null; }
  else x[a] = t.value;
}
function odakla(secici) { const g = kok.querySelector(secici); if (g) g.focus({preventScroll: true}); }
kok.addEventListener('focusin', e => {
  if (!N) return;
  const t = e.target;
  if (t.dataset && (t.dataset.p || t.dataset.alan || t.dataset.n === 'renk')) bekleyen = anlik();
  const kart = t.closest && t.closest('.at-parca');
  if (kart && +kart.dataset.i !== sec) secParca(+kart.dataset.i, false);
});
kok.addEventListener('change', e => {
  if (!N) return;
  const t = e.target;
  if (t.dataset && (t.dataset.p || t.dataset.alan || t.dataset.n === 'renk') && bekleyen && bekleyen !== anlik()) { gecmiseYaz(bekleyen); bekleyen = anlik(); }
  if (t.id === 'at-izgara' && onizle && onizle.tc) { const a = t.checked; onizle.tc.setTranslationSnap(a ? 0.05 : null); onizle.tc.setRotationSnap(a ? Math.PI / 12 : null); onizle.tc.setScaleSnap(a ? 0.05 : null); }
});
kok.addEventListener('input', e => {
  if (!N) return;
  const t = e.target;
  if (t.dataset.n) {
    const a = t.dataset.n;
    if (t.type === 'checkbox') N[a] = t.checked;
    else if (a === 'glb') { N.glb = t.value || null; VS.dunya.ozelGlbHazirla(N).then(() => yenile(true)).catch(() => VS.tost('Model okunamadı.')); return; }
    else if (a === 'renk') {
      const eski = N.renk; N.renk = t.value;
      for (const p of N.parcalar) if (p.renk === eski) p.renk = t.value;
      $('#at-parcalar').innerHTML = N.parcalar.map((p, i) => parcaHtml(p, i)).join('');
    } else N[a] = t.value;
    yenile();
    return;
  }
  if (t.dataset.alan) {
    const x = parseFloat(String(t.value).replace(',', '.'));
    if (!isFinite(x) || x <= 0) return;
    olcekle({kw: 'w', kh: 'h', kd: 'd'}[t.dataset.alan], x);
    $('#at-parcalar').innerHTML = N.parcalar.map((p, i) => parcaHtml(p, i)).join('');
    if (N.glb) VS.dunya.ozelGlbHazirla(N).then(() => yenile(true)).catch(() => {}); else yenile(true);
    return;
  }
  if (t.dataset.e) {
    const e2 = N.etkilesim;
    if (t.dataset.e === 'tasinir') e2.tasinir = t.checked;
    else if (t.dataset.e === 'inceleme.acik') { e2.inceleme.acik = t.checked; etkilesimCiz(); odakla('[data-e="inceleme.acik"]'); }
    else if (t.dataset.e === 'inceleme.baslik') e2.inceleme.baslik = t.value;
    else if (t.dataset.e === 'inceleme.aciklama') e2.inceleme.aciklama = t.value;
    return;
  }
  if (t.dataset.ey) { eylemAyarla(t); return; }
  const kart = t.closest('.at-parca');
  if (kart && t.dataset.p) {
    const p = N.parcalar[+kart.dataset.i];
    if (!p) return;
    if (t.dataset.p === 'sekil' || t.dataset.p === 'malzeme' || t.dataset.p === 'renk') p[t.dataset.p] = t.value;
    else { const x = parseFloat(String(t.value).replace(',', '.')); if (isFinite(x)) p[t.dataset.p] = x; }
    yenile();
  }
});
function parcaIslem(islem, i) {
  if (i < 0 || !N.parcalar[i]) return;
  gecmiseYaz();
  if (islem === 'sil') { N.parcalar.splice(i, 1); sec = -1; }
  else if (islem === 'kopya') { const c = Object.assign({}, N.parcalar[i]); c.x = r3(c.x + 0.1); N.parcalar.splice(i + 1, 0, c); sec = i + 1; }
  else if (islem === 'ayna') {
    const c = Object.assign({}, N.parcalar[i]);
    c.x = r3(-c.x || 0.1); c.ry = -(c.ry || 0); c.rz = -(c.rz || 0);
    N.parcalar.splice(i + 1, 0, c); sec = i + 1;
  }
  ciz(); yenile(); aracGuncelle();
}
kok.addEventListener('click', e => {
  if (!N) return;
  if (e.target === kok) { A.kapat(); return; }
  const k = e.target.closest('[data-kalip]');
  if (k) {
    gecmiseYaz();
    const x = KALIP[k.dataset.kalip];
    N.olcu = {w: x.olcu[0], h: x.olcu[1], d: x.olcu[2]};
    N.parcalar = x.yap(x.olcu[0], x.olcu[1], x.olcu[2], N.renk);
    if (N.ad === 'Yeni nesne' || N.ad === VS.t('Yeni nesne') || Object.values(KALIP).some(z => z.ad === N.ad || VS.t(z.ad) === N.ad)) N.ad = VS.t(x.ad);
    sec = -1;
    ciz(); yenile(true); aracGuncelle();
    return;
  }
  const b = e.target.closest('[data-at]');
  if (!b) {
    const kart = e.target.closest('.at-parca');
    if (kart && !yazmaAlani(e.target) && +kart.dataset.i !== sec) secParca(+kart.dataset.i, false);
    return;
  }
  const i = b.closest('.at-parca') ? +b.closest('.at-parca').dataset.i : -1;
  const islem = b.dataset.at;
  if (islem === 'parca-ekle') { gecmiseYaz(); N.parcalar.push(P('kutu', 0, 0, 0, 0.3, 0.3, 0.3, N.renk)); sec = N.parcalar.length - 1; ciz(); yenile(); aracGuncelle(); secParca(sec, true); return; }
  if (islem === 'parca-sil' || islem === 'parca-kopya' || islem === 'parca-ayna') { parcaIslem(islem.slice(6), i); return; }
  if (islem === 'sec-sil' || islem === 'sec-kopya' || islem === 'sec-ayna') { parcaIslem(islem.slice(4), sec); return; }
  if (islem === 'mod') { if (onizle && onizle.tc) { onizle.tc.setMode(b.dataset.mod); aracGuncelle(); goster(); } return; }
  if (islem === 'geri') { geriAl(); return; }
  if (islem === 'ileri') { ileriAl(); return; }
  if (islem === 'eylem-ekle') {
    N.etkilesim.eylemler.push({id: VS.yeniId('a'), ad: '', sonuc: '', durum: '', beklenen: false, sira: null});
    etkilesimCiz(); odakla(`.at-eylem[data-ei="${N.etkilesim.eylemler.length - 1}"] [data-ey=ad]`);
    return;
  }
  if (islem === 'eylem-sil') { const kart = b.closest('.at-eylem'); if (kart) { N.etkilesim.eylemler.splice(+kart.dataset.ei, 1); etkilesimCiz(); } return; }
  if (islem === 'glb-yukle') {
    VS.dosyaSec('.glb', eklenen => { const g = eklenen.find(a => a.tur === 'glb'); if (g && N) { N.glb = g.id; ciz(); VS.dunya.ozelGlbHazirla(N).then(() => yenile(true)).catch(() => VS.tost('Model okunamadı.')); } }, false);
    return;
  }
  if (islem === 'kaydet') { kaydet(); return; }
  if (islem === 'kutuphane') { kutuphaneyeGonder(); return; }
  if (islem === 'kapat') { A.kapat(); }
});
document.addEventListener('keydown', e => {
  if (kok.hidden || !$('#modal').hidden || !N) return;
  if (e.key === 'Escape') { e.stopPropagation(); if (sec >= 0 && !yazmaAlani(e.target)) secParca(-1); else A.kapat(); return; }
  const yazi = yazmaAlani(e.target), ctrl = e.ctrlKey || e.metaKey, tus = (e.key || '').toLowerCase();
  if (yazi || e.altKey) return;
  if (ctrl && tus === 'z') { e.preventDefault(); if (e.shiftKey) ileriAl(); else geriAl(); return; }
  if (ctrl && tus === 'y') { e.preventDefault(); ileriAl(); return; }
  if (ctrl && tus === 'd') { e.preventDefault(); parcaIslem('kopya', sec); return; }
  if (ctrl) return;
  const mod = {w: 'translate', e: 'rotate', r: 'scale'}[tus];
  if (mod && onizle && onizle.tc) { e.preventDefault(); onizle.tc.setMode(mod); aracGuncelle(); goster(); return; }
  if ((e.key === 'Delete' || e.key === 'Backspace') && sec >= 0) { e.preventDefault(); parcaIslem('sil', sec); }
}, true);

/* Ortak nesne kütüphanesine gönderme: nesne hazırlanır, yönetici onayından sonra bütün öğretim elemanlarının paletinde görünür */
async function kutuphaneyeGonder() {
  if (!VS.kutuphane || !VS.kutuphane.var()) { VS.tost('Ortak kütüphane, platforma giriş yapıldığında kullanılabilir.'); return; }
  if (!await hazirla()) return;
  const temiz = kopya(N); delete temiz._yeni;
  const tamam = await VS.kutuphane.gonder(temiz);
  if (tamam) {
    VS.kayitNoktasi();
    const l = v().ozelNesneler || (v().ozelNesneler = []);
    const i = l.findIndex(o => o.id === temiz.id);
    if (i >= 0) l[i] = temiz; else l.push(temiz);
    if (VS.ikon.ozel) VS.ikon.ozel.delete(temiz.id);
    A.kapat();
    VS.st.sol = 'nesne';
    VS.degisti('hepsi');
  }
}
A.kutuphaneDugme = () => { const b = $('#at-kutuphane'); if (b) b.hidden = !(VS.kutuphane && VS.kutuphane.var()); };
}
