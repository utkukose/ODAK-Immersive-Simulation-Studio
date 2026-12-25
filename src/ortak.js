/* ODAK: ortak yardımcılar, durum, geri alma, kayıt, yetenekler */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
VS.ilkUyg = document.getElementById('uyg').outerHTML;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
VS.$ = $; VS.$$ = $$; VS.esc = esc;

VS.st = {vaka: null, sec: null, arac: 'sec', mod: 'tasarla', sol: 'nesne', sag: 'secili', ogrenci: false, sonRapor: null, ogrenciAdi: ''};

VS.IKON = {
  dondur: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg>',
  sil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  arti: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 12h12M12 6v12"/></svg>'
};

/* Bildirim */
VS.tost = (m, sure = 3400) => {
  const d = document.createElement('div');
  d.textContent = m;
  $('#tost').appendChild(d);
  setTimeout(() => d.remove(), sure);
};

/* Sayfa içi pencere: alert/confirm yerine */
let modalCoz = null;
VS.modal = ({baslik, govde, dugmeler = [{ad: VS.t ? VS.t('Tamam') : 'Tamam', tur: 'ana'}], genis = false}) => new Promise(coz => {
  if (modalCoz) modalCoz(null);
  modalCoz = coz;
  $('#modal .kutu').classList.toggle('genis', !!genis);
  $('#modal-baslik').textContent = baslik || '';
  const g = $('#modal-govde');
  g.innerHTML = '';
  if (typeof govde === 'string') g.innerHTML = govde; else if (govde) g.appendChild(govde);
  const k = $('#modal-dugme');
  k.innerHTML = '';
  dugmeler.forEach((d, i) => {
    const b = document.createElement('button');
    b.className = 'd' + (d.tur ? ' ' + d.tur : '');
    b.textContent = d.ad;
    b.onclick = () => { if (d.fn && d.fn() === false) return; kapat(i); };
    k.appendChild(b);
  });
  $('#modal').hidden = false;
  /* Yeni pencere önceki pencerenin kaydırıldığı yerden değil, baştan açılır */
  $('#modal').scrollTop = 0; g.scrollTop = 0;
  const son = k.lastElementChild;
  if (son) setTimeout(() => son.focus({preventScroll: true}), 30);
});
function kapat(v) {
  $('#modal').hidden = true;
  const c = modalCoz; modalCoz = null;
  if (c) c(v);
}
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') kapat(null); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) { e.stopPropagation(); kapat(null); } }, true);
/* Logolar: açık zeminde özgün renkleri, koyu zeminde (koyu tema ve koyu alanlar) açık yazılı biçimleri görünür */
VS.logo = (tur = 'tam', sinif = '') => {
  const a = VS.gorselAdresi, alt = esc(VS.t ? VS.t('ODAK: Olay Deneyimleme ve Akıllı Kurgu Sistemi') : 'ODAK');
  if (tur === 'simge') return `<img class="logo-simge ${sinif}" src="${a('assets/marka/odak-simge-64.png')}" alt="ODAK" width="64" height="64" decoding="async">`;
  if (tur === 'imza') return `<img class="logo-imza ${sinif}" src="${a('assets/marka/odak-imza-koyu.webp')}" alt="ODAK" width="161" height="40" decoding="async">`;
  return `<img class="logo lg-acik ${sinif}" src="${a('assets/marka/odak-logo.webp')}" alt="${alt}" width="1100" height="366" decoding="async"><img class="logo lg-koyu ${sinif}" src="${a('assets/marka/odak-logo-koyu.webp')}" alt="${alt}" width="1100" height="366" decoding="async">`;
};
VS.kurumLogolari = () => {
  const a = VS.gorselAdresi, sdu = esc(VS.t ? VS.t('Süleyman Demirel Üniversitesi') : 'Süleyman Demirel Üniversitesi');
  return `<span class="kurum-logolar"><img class="lg-acik" src="${a('assets/marka/aiarc.png')}" alt="SDÜ AIARC" width="420" height="157" decoding="async"><img class="lg-koyu" src="${a('assets/marka/aiarc-koyu.png')}" alt="SDÜ AIARC" width="420" height="157" decoding="async"><img class="sdu" src="${a('assets/marka/sdu.png')}" alt="${sdu}" width="120" height="120" decoding="async"></span>`;
};

/* Rastgele parola: karışabilecek karakterler (0, O, 1, l, I) kullanılmaz */
VS.parolaUret = (n = 14) => {
  const k = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = new Uint32Array(n);
  crypto.getRandomValues(r);
  return [...r].map(x => k[x % k.length]).join('');
};
VS.onay = async (baslik, metin, evet = 'Evet', tur = 'ana') => (await VS.modal({baslik, govde: '<p>' + esc(metin) + '</p>', dugmeler: [{ad: VS.t ? VS.t('Vazgeç') : 'Vazgeç'}, {ad: evet, tur}]})) === 1;

/* Tarayıcı belleği: erişilemezse sessizce geçilir */
VS.depo = {
  oku(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  yaz(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
};

/* Platform yetenekleri */
VS.icerde = !!(window.claude && typeof window.claude.use === 'function');
const kullan = ad => VS.icerde ? Promise.resolve().then(() => window.claude.use(ad)).catch(() => null) : Promise.resolve(null);
VS.cap = {downloads: kullan('downloads'), tts: kullan('tts'), dictation: kullan('dictation')};

VS.indir = async (ad, veri) => {
  const dl = await VS.cap.downloads;
  if (dl) {
    try { await dl.save({filename: ad, data: veri}); return true; }
    catch (e) {
      const c = e && e.code;
      if (c === 'declined') return false;
      if (c === 'rate_limited') { VS.tost(VS.t('Bir indirme onayı zaten açık. Biraz sonra yeniden deneyiniz.')); return false; }
      if (c === 'host_unavailable') { VS.tost(VS.t('Bu uygulamada dosya kaydedilemez. Sayfayı bir tarayıcıda ya da bilgisayarda açınız.')); return false; }
    }
  }
  if (!VS.icerde) {
    try {
      const tur = /\.html$/.test(ad) ? 'text/html;charset=utf-8' : /\.zip$/.test(ad) ? 'application/zip' : 'application/json;charset=utf-8';
      const u = URL.createObjectURL(veri instanceof Blob ? veri : new Blob([veri], {type: tur}));
      const a = document.createElement('a');
      a.href = u; a.download = ad; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 4000);
      return true;
    } catch (e) { /* aşağıdaki kopyalama penceresine geçilir */ }
  }
  const ta = document.createElement('textarea');
  ta.readOnly = true; ta.value = typeof veri === 'string' ? veri : '';
  const kap = document.createElement('div');
  if (veri instanceof Blob) { VS.tost(VS.t('Bu görünümde dosya indirilemez. Sayfayı bir tarayıcıda açınız.'), 5200); return false; }
  kap.innerHTML = '<p>' + esc(VS.t('Bu görünümde dosya indirilemez. İçeriği kopyalayıp {ad} adıyla kaydedebilirsiniz.', {ad: ad})) + '</p>';
  kap.appendChild(ta);
  await VS.modal({baslik: VS.t('Dosya içeriği'), govde: kap, dugmeler: [{ad: VS.t('Kapat')}, {ad: VS.t('Kopyala'), tur: 'ana', fn: () => {
    navigator.clipboard.writeText(ta.value).then(() => VS.tost(VS.t('Kopyalandı.')), () => { ta.select(); VS.tost(VS.t('Metni seçip kopyalayınız.')); });
    return false;
  }}]});
  return false;
};

/* Tema renklerini gerçek değerlere çevirir (plan çizimi için) */
VS.tema = {};
VS.temaOku = () => {
  for (const i of $$('#prob i')) VS.tema[i.dataset.r] = getComputedStyle(i).color;
  VS.tema.koyu = document.documentElement.dataset.theme === 'dark' || (document.documentElement.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
};
VS.temaOku();
try { document.fonts.ready.then(() => VS.yenile(['plan'])); } catch (e) { /* yazı tipi olayı desteklenmez */ }
const temaGozcu = new MutationObserver(() => { VS.temaOku(); VS.yenile('plan'); });
temaGozcu.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { VS.temaOku(); VS.yenile('plan'); }); } catch (e) { /* eski tarayıcı */ }

/* Yenileme kancaları */
VS.kancalar = {};
VS.kanca = (ad, fn) => { (VS.kancalar[ad] = VS.kancalar[ad] || []).push(fn); };
VS.yenile = (ne = 'hepsi') => {
  const adlar = ne === 'hepsi' ? Object.keys(VS.kancalar) : [].concat(ne);
  for (const a of adlar) (VS.kancalar[a] || []).forEach(f => { try { f(); } catch (e) { console.error(e); } });
};

/* Geri alma: görseller (varliklar) anlık görüntüye girmez */
VS.geri = []; VS.ileri = [];
const anlik = () => JSON.stringify(Object.assign({}, VS.st.vaka, {varliklar: undefined}));
VS.kayitNoktasi = () => {
  VS.geri.push(anlik());
  if (VS.geri.length > 80) VS.geri.shift();
  VS.ileri.length = 0;
};
const geriYukle = j => {
  const v = JSON.parse(j);
  v.varliklar = VS.st.vaka.varliklar || [];
  VS.st.vaka = v;
  if (VS.st.sec && !VS.bul(VS.st.sec)) VS.st.sec = null;
  VS.degisti('hepsi');
};
VS.geriAl = () => {
  if (!VS.geri.length) { VS.tost('Geri alınacak bir adım yok.'); return; }
  VS.ileri.push(anlik());
  geriYukle(VS.geri.pop());
};
VS.yinele = () => {
  if (!VS.ileri.length) return;
  VS.geri.push(anlik());
  geriYukle(VS.ileri.pop());
};

/* Seçim yardımcıları */
VS.bul = s => {
  if (!s || !VS.st.vaka) return null;
  if (s.tur === 'k') return VS.st.vaka.karakterler.find(k => k.id === s.id) || null;
  if (s.tur === 'n') return VS.st.vaka.nesneler.find(n => n.id === s.id) || null;
  if (s.tur === 'b') return VS.st.vaka.baslangic;
  return null;
};
VS.varlik = id => (VS.st.vaka && VS.st.vaka.varliklar || []).find(a => a.id === id) || null;
const resimler = new Map();
VS.resim = id => {
  const a = VS.varlik(id);
  if (!a || a.tur !== 'gorsel') return null;
  let r = resimler.get(id);
  if (!r || r._veri !== a.veri) {
    r = new Image();
    r._veri = a.veri;
    r.onload = () => VS.yenile('plan');
    r.src = a.veri;
    resimler.set(id, r);
  }
  return r.complete && r.naturalWidth ? r : null;
};

/* Gömülü varlıklar: dışa aktarılan tek dosyada varlıklar veri adresi olarak saklanır */
let gomulu = null;
const gomuluAl = () => {
  if (gomulu) return gomulu;
  gomulu = {};
  const e = document.getElementById('gomulu-varliklar');
  if (e) { try { gomulu = JSON.parse(e.textContent) || {}; } catch (x) { gomulu = {}; } }
  return gomulu;
};
VS.gomuluUrl = yol => gomuluAl()[yol] || null;
VS.gomuluVarlik = yol => {
  const u = VS.gomuluUrl(yol);
  if (!u) return null;
  const b = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return a.buffer;
};
VS.varlikYolu = yol => VS.gomuluUrl(yol) || yol;
/* Yayımlanan sayfada 3B model dosyaları platformun varlık deposundan okunur */
VS.varlikAdresi = yol => (VS.VARLIK_URL && VS.VARLIK_URL[yol]) || yol;
/* Görseller: dışa aktarılan dosyada gömülü kopya, yayımlanan sayfada varlık deposu, sunucuda dosya yolu */
VS.gorselAdresi = yol => (VS.gomuluUrl && VS.gomuluUrl(yol)) || VS.varlikAdresi(yol);

/* Paletteki 3B simgeler ve plandaki üstten görünüşler */
VS.ikon = {hazir: false, ozel: new Map()};
VS.ikonYukle = async () => {
  try {
    const dz = await (await fetch(VS.varlikYolu('assets/ikonlar.json'))).json();
    const yukle = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
    const [ik, pl] = await Promise.all([yukle(VS.varlikYolu('assets/ikonlar.png')), yukle(VS.varlikYolu('assets/plan.png'))]);
    Object.assign(VS.ikon, {hazir: true, dizin: dz, resim: ik, plan: pl});
    document.documentElement.style.setProperty('--ikon-url', 'url("' + ik.src + '")');
    VS.yenile(['plan', 'sol', 'ana']);
  } catch (e) { /* simgeler okunamazsa renkli kareler kullanılır */ }
};
/* Özel nesnenin plan görünüşü */
VS.ozelPlan = o => {
  if (!o || !o.plan) return null;
  let r = VS.ikon.ozel.get(o.id);
  if (!r || r._veri !== o.plan) { r = new Image(); r._veri = o.plan; r.onload = () => VS.yenile('plan'); r.src = o.plan; VS.ikon.ozel.set(o.id, r); }
  return r.complete && r.naturalWidth ? r : null;
};
/* Dışarıdan gelen olay dosyalarındaki simgeler yalnızca PNG verisi olarak kabul edilir */
const PNG_VERI = /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/;
VS.ikonHtml = (tip, boy = 52) => {
  const k = VS.tur(tip);
  if (k.ozel) return k.ozel.ikon && PNG_VERI.test(k.ozel.ikon) ? `<span class="ik" style="width:${boy}px;height:${boy}px;background:url('${k.ozel.ikon}') center/contain no-repeat"></span>` : `<span class="ik" style="width:${boy}px;height:${boy}px"><i style="display:block;margin:auto;width:60%;height:60%;margin-top:20%;border-radius:4px;background:${k.renk}"></i></span>`;
  const d = VS.ikon.hazir && VS.ikon.dizin.ikon[tip];
  if (d === undefined || d === false) return `<span class="ik" style="width:${boy}px;height:${boy}px"><i style="display:block;margin:auto;width:60%;height:60%;margin-top:20%;border-radius:4px;background:${k.renk}"></i></span>`;
  const sut = VS.ikon.dizin.sutun, satir = Math.ceil(Object.keys(VS.ikon.dizin.ikon).length / sut);
  return `<span class="ik" style="width:${boy}px;height:${boy}px;background-image:var(--ikon-url);background-size:${sut * boy}px ${satir * boy}px;background-position:-${(d % sut) * boy}px -${Math.floor(d / sut) * boy}px"></span>`;
};

/* Kayıt: tarayıcı belleği ve platform anlık görüntüsü */
let zam = null, uyarildi = false;
/* Görünüm geçişleri: View Transitions ile küp dönüşü; hareket azaltıldığında doğrudan geçer */
VS.hareketAzalt = () => !!VS.st.hareketYok || matchMedia('(prefers-reduced-motion: reduce)').matches;
let gecisSuruyor = null;
VS.gecis = (el, ad, yon, fn) => {
  if (!document.startViewTransition || VS.hareketAzalt() || !el || document.hidden || gecisSuruyor) { fn(); return Promise.resolve(); }
  const kok = document.documentElement;
  el.style.viewTransitionName = ad;
  kok.dataset.gecis = yon; kok.dataset.gecisAd = ad;
  let t;
  try { t = document.startViewTransition(() => { fn(); }); } catch (e) { el.style.viewTransitionName = ''; fn(); return Promise.resolve(); }
  gecisSuruyor = t;
  const bitir = () => { el.style.viewTransitionName = ''; delete kok.dataset.gecis; delete kok.dataset.gecisAd; gecisSuruyor = null; };
  t.finished.then(bitir, bitir);
  return t.updateCallbackDone.catch(() => {});
};
VS.degisti = (ne = 'hepsi', yenileme = true) => {
  if (VS.st.vaka) VS.st.vaka.zaman = Date.now();
  /* Kullanıcının yaptığı ilk değişiklikle olay "üzerinde çalışılan olay" sayılır; işaret tarayıcıda olayla birlikte saklanır */
  if (VS.st.vaka && !VS.st.yukleniyor && !VS.st.calisma && !(VS.misafir && VS.misafir())) { VS.st.calisma = true; VS.depo.yaz('vs-calisma', '1'); }
  if (yenileme) VS.yenile(ne);
  clearTimeout(zam);
  zam = setTimeout(VS.sakla, 700);
};
VS.sakla = () => {
  if (!VS.st.vaka || VS.st.ogrenci || (VS.misafir && VS.misafir())) return;
  if (VS.depo.yaz('vs-vaka', JSON.stringify(VS.st.vaka))) return;
  VS.depo.yaz('vs-vaka', anlik());
  if (!uyarildi && (VS.st.vaka.varliklar || []).length) {
    uyarildi = true;
    VS.tost('Yüklenen görseller tarayıcı belleğine sığmadı. Olayı Dosya menüsünden kaydediniz.', 6000);
  }
};
try { window.claude?.hot?.snapshot?.(() => ({vaka: VS.st.vaka, mod: VS.st.mod === 'tasarla' ? 'tasarla' : 'tasarla', sag: VS.st.sag, sol: VS.st.sol})); } catch (e) { /* platform dışı */ }

/* Dosya ve görsel işleme */
VS.dosyaOku = (f, tur) => new Promise((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(r.result);
  r.onerror = () => no(r.error);
  if (tur === 'url') r.readAsDataURL(f); else r.readAsText(f);
});
VS.gorselKucult = (url, max = 1024, png = false) => new Promise(ok => {
  const im = new Image();
  im.onload = () => {
    const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k));
    c.height = Math.max(1, Math.round(im.naturalHeight * k));
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    ok({veri: c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.86), en: c.width, boy: c.height});
  };
  im.onerror = () => ok(null);
  im.src = url;
});
VS.varlikEkle = async dosyalar => {
  const eklenen = [];
  for (const f of dosyalar) {
    try {
      if (/\.glb$/i.test(f.name)) {
        if (f.size > 25e6) { VS.tost(f.name + ' çok büyük. 25 MB altındaki GLB dosyalarını kullanınız.'); continue; }
        const veri = await VS.dosyaOku(f, 'url');
        eklenen.push({id: VS.yeniId('v'), ad: f.name, tur: 'glb', veri, boyut: f.size});
      } else if (/^image\//.test(f.type)) {
        const url = await VS.dosyaOku(f, 'url');
        const png = /png|gif|webp|svg/.test(f.type);
        const r = await VS.gorselKucult(url, 1280, png);
        if (!r) { VS.tost(f.name + ' okunamadı.'); continue; }
        eklenen.push({id: VS.yeniId('v'), ad: f.name, tur: 'gorsel', veri: r.veri, en: r.en, boy: r.boy});
      } else VS.tost(f.name + ' desteklenmez. Görsel ya da .glb dosyası seçiniz.');
    } catch (e) { VS.tost(f.name + ' okunamadı.'); }
  }
  if (eklenen.length) {
    VS.st.vaka.varliklar = (VS.st.vaka.varliklar || []).concat(eklenen);
    VS.degisti('hepsi');
    VS.tost(eklenen.length + ' dosya eklendi.');
  }
  return eklenen;
};

/* Olayı güvenli biçimde tamamlar (eski ya da eksik dosyalar için) */
VS.duzelt = v => {
  const b = VS.bosVaka('bos');
  /* 1.5 öncesi olaylarda dil alanı yoktur; bu olaylar Türkçedir ve boş olayın arayüz dilinden etkilenmez */
  const eskiDil = v && v.meta && !v.meta.dil ? 'tr' : null;
  v = Object.assign({}, b, v || {});
  v.meta = Object.assign({}, b.meta, v.meta || {});
  if (eskiDil) v.meta.dil = eskiDil;
  v.meta.agirlik = Object.assign({bilgi: 40, ipucu: 20, iletisim: 40}, v.meta.agirlik || {});
  /* Kaplama türleri boş şablondan devralınmaz: 1.2 öncesi olaylarda ortama göre tahmin edilir */
  const bo = Object.assign({}, b.oda);
  ['duvarTur', 'zeminTur', 'tavanTur', 'duvarKat'].forEach(k => delete bo[k]);
  v.oda = Object.assign({}, bo, v.oda || {});
  if (!Array.isArray(v.oda.duvar) || v.oda.duvar.length !== v.oda.h) v.oda.duvar = VS.cerceve(v.oda.w, v.oda.h);
  if (v.oda.duvarKat && typeof v.oda.duvarKat === 'object' && !Array.isArray(v.oda.duvarKat)) {
    const dk = {};
    for (const [k, t] of Object.entries(v.oda.duvarKat)) if (/^\d+,\d+$/.test(k) && VS.KAPLAMA.duvar[t]) dk[k] = t;
    v.oda.duvarKat = dk;
  } else delete v.oda.duvarKat;
  ['duvarTur', 'zeminTur', 'tavanTur'].forEach((k, i) => { if (v.oda[k] && !VS.KAPLAMA[['duvar', 'zemin', 'tavan'][i]][v.oda[k]]) delete v.oda[k]; });
  v.ozelNesneler = (Array.isArray(v.ozelNesneler) ? v.ozelNesneler : []).filter(o => o && o.id);
  for (const o of v.ozelNesneler) {
    if (VS.atolye && VS.atolye.etkilesimDuzelt) VS.atolye.etkilesimDuzelt(o);
    if (!Array.isArray(o.parcalar)) o.parcalar = [];
    if (o.ikon && !PNG_VERI.test(o.ikon)) o.ikon = null;
    if (o.plan && !PNG_VERI.test(o.plan)) o.plan = null;
    if (!/^#[0-9a-fA-F]{6}$/.test(String(o.renk || ''))) o.renk = '#8a8f96';
  }
  v.nesneler = (v.nesneler || []).filter(n => VS.KATALOG[n.tip] || v.ozelNesneler.some(o => o.id === n.tip)).map(n => Object.assign({rot: 0, olcek: 1}, n, {id: n.id || VS.yeniId('n')}));
  v.karakterler = (v.karakterler || []).map(k => {
    const t = VS.yeniKarakter();
    const s = Object.assign({}, t, k);
    s.gorunum = Object.assign({}, t.gorunum, k.gorunum || {});
    s.kisilik = Object.assign({}, t.kisilik, k.kisilik || {});
    ['konular', 'bilgiler', 'araya', 'etkilenme', 'eylemler'].forEach(a => { s[a] = Array.isArray(s[a]) ? s[a] : []; });
    s.bilgiler.forEach(x => { x.ipucu = Array.isArray(x.ipucu) ? x.ipucu : []; });
    s.etmen = VS.etmenTuru(s);
    s.eylemler = s.eylemler.filter(e => e && e.id).map(e => Object.assign({ad: 'Eylem', tur: 'beklenen', sira: null, aciklama: ''}, e));
    s.etkilenme = s.etkilenme.filter(e => e && e.kaynak).map(e => Object.assign({oran: 50, yon: 'ayni'}, e));
    s.rehber = Object.assign({yonerge: '', ipuclari: [], ceza: 0}, s.rehber || {});
    s.rehber.ipuclari = Array.isArray(s.rehber.ipuclari) ? s.rehber.ipuclari.filter(Boolean) : [];
    s.gostergeler = VS.gostergeDuzelt(s.gostergeler);
    return s;
  });
  v.baslangic = Object.assign({x: 1, y: 1, rot: 1}, v.baslangic || {});
  v.varliklar = Array.isArray(v.varliklar) ? v.varliklar : [];
  v.etkilesimler = Array.isArray(v.etkilesimler) ? v.etkilesimler.filter(k => k && k.id && k.tetik) : [];
  v.degiskenler = Array.isArray(v.degiskenler) ? v.degiskenler.filter(d => d && d.id) : [];
  /* Tasarla'da onay bekleyen sahne önerileri (sahne.js); öneri yoksa alan tutulmaz */
  const so = (Array.isArray(v.sahneOneri) ? v.sahneOneri : []).filter(o => o && o.id && Array.isArray(o.yer) && (VS.KATALOG[o.tip] || v.ozelNesneler.some(x => x.id === o.tip)));
  if (so.length) v.sahneOneri = so; else delete v.sahneOneri;
  v.meta.platform = VS.platformDuzelt ? VS.platformDuzelt(v.meta.platform) : (v.meta.platform || null);
  VS.olayTuruDuzelt(v.meta);
  v.meta.agirlik.uygulama = Number(v.meta.agirlik.uygulama ?? 30);
  v.meta.agirlik.gosterge = Number(v.meta.agirlik.gosterge ?? 20);
  v.meta.olcutler = (Array.isArray(v.meta.olcutler) ? v.meta.olcutler : []).filter(x => VS.OLCUT[x]);
  const kimler = new Set(v.karakterler.map(k => k.id));
  v.karakterler.forEach(k => { k.etkilenme = k.etkilenme.filter(e => kimler.has(e.kaynak) && e.kaynak !== k.id); });
  v.kimlik = v.kimlik || VS.yeniId('vaka');
  return v;
};
VS.vakaKur = (v, ses = true) => {
  VS.st.vaka = VS.duzelt(v);
  VS.st.sec = null;
  VS.geri.length = 0; VS.ileri.length = 0;
  VS.st.sonRapor = null;
  /* Değiştirilmeden açılan örnek olay çalışma sayılmaz; dosyadan ya da sunucudan açılan olay sayılır */
  VS.st.calisma = !VS.st.vaka.meta.ornek;
  VS.st.acildi = true;
  if (!(VS.misafir && VS.misafir())) VS.depo.yaz('vs-calisma', VS.st.calisma ? '1' : '');
  VS.st.yukleniyor = true;
  VS.degisti('hepsi');
  VS.st.yukleniyor = false;
  /* Açılan olayın önce sahnesi görünür */
  if (VS.akisDuzen && VS.st.orta && VS.st.orta !== 'plan') VS.akisDuzen.gorunumSec('plan', false);
  if (VS.planSigdir) VS.planSigdir();
  if (ses) VS.tost('"' + VS.st.vaka.meta.ad + '" açıldı.');
};
}
