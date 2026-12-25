/* ODAK: kitaplık ve ayar panelleri */
{
const VS = globalThis.VS, $ = VS.$, $$ = VS.$$, esc = VS.esc;
const v = () => VS.st.vaka;
const icTd = s => VS.td(VS.olayDili ? VS.olayDili(v()) : 'tr', s);
const acikBolum = new Set(['olay:bilgi']);

/* ---------- Alan üreticileri ---------- */
const BICIM = {
  yuzde: x => String(Math.round(x)),
  kat: x => '×' + Number(x).toLocaleString(VS.yerel(), {minimumFractionDigits: 1, maximumFractionDigits: 1}),
  m: x => Number(x).toLocaleString(VS.yerel(), {maximumFractionDigits: 2}) + ' m',
  isaret: x => (x > 0 ? '+' : '') + Math.round(x),
  beden: x => { const n = Number(x); return Math.abs(n) < 0.05 ? 'Ortalama' : (n < 0 ? 'Az ' : 'Fazla ') + Math.round(Math.abs(n) * 100) + '%'; }
};
const kisiResim = new Map();
function karakterResmi(c) { const r = kisiResim.get(c.id); return r && r.anahtar === JSON.stringify([c.yas, c.beden, c.gorunum]) ? r.url : (r ? r.url : null); }
const A = {
  metin: (et, yol, d, ph = '') => `<label class="alan"><span>${esc(et)}</span><input type="text" data-yol="${esc(yol)}" value="${esc(d)}" placeholder="${esc(ph)}"></label>`,
  uzun: (et, yol, d, sat = 3, ph = '') => `<label class="alan"><span>${esc(et)}</span><textarea data-yol="${esc(yol)}" rows="${sat}" placeholder="${esc(ph)}">${esc(d)}</textarea></label>`,
  sayi: (et, yol, d, min, max, adim = 1) => `<label class="alan"><span>${esc(et)}</span><input type="number" inputmode="decimal" data-yol="${esc(yol)}" data-tur="sayi" value="${esc(d)}" min="${min}" max="${max}" step="${adim}"></label>`,
  kaydir: (et, yol, d, min, max, adim, b = 'yuzde') => `<label class="alan"><span>${esc(et)} <b>${esc(BICIM[b](d))}</b></span><input type="range" data-yol="${esc(yol)}" data-tur="sayi" data-bicim="${b}" value="${esc(d)}" min="${min}" max="${max}" step="${adim}"></label>`,
  sec: (et, yol, d, sec, ek = '') => `<label class="alan"><span>${esc(et)}</span><select data-yol="${esc(yol)}" ${ek}>${sec.map(([k, a]) => `<option value="${esc(k)}"${String(k) === String(d) ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select></label>`,
  kutu: (et, yol, d, yeniden = false) => `<label class="secim"><input type="checkbox" data-yol="${esc(yol)}" data-tur="bool"${d ? ' checked' : ''}${yeniden ? ' data-yeniden' : ''}> ${esc(et)}</label>`,
  renk: (et, yol, d) => `<label class="alan"><span>${esc(et)}</span><input type="color" data-yol="${esc(yol)}" value="${esc(d)}"></label>`
};
/* Kaplama seçici: önizleme şeridinden kesilen küçük doku örnekleri */
const kpStil = anahtar => {
  const n = VS.KAPLAMA_SIRA.length, i = Math.max(0, VS.KAPLAMA_SIRA.indexOf(anahtar));
  return `background-image:url(${VS.varlikYolu('assets/doku/onizleme.webp')});background-size:${n * 100}% 100%;background-position:${(i / (n - 1) * 100).toFixed(4)}% 0`;
};
const kaplamaSecici = (alan, secili, islem, etiket) => `<div class="kp-izgara" role="radiogroup" aria-label="${esc(etiket)}">${Object.entries(VS.KAPLAMA[alan]).map(([k, x]) =>
  `<button type="button" role="radio" aria-checked="${k === secili}" data-islem="${islem}" data-alan="${alan}" data-tur="${k}" title="${esc(x.ad)}"><span class="kp-ornek" style="${kpStil(alan + '.' + k)}"></span><span class="kp-ad">${esc(x.ad)}</span></button>`).join('')}</div>`;
const varlikSec = (et, yol, d, tur, ek = '') => A.sec(et, yol, d || '', [['', tur === 'glb' ? 'Model seçilmedi' : 'Görsel seçilmedi']].concat((v().varliklar || []).filter(a => a.tur === tur).map(a => [a.id, a.ad])), 'data-yeniden ' + ek);
const bolum = (anahtar, baslik, ic) => `<details class="kart" data-ac="${anahtar}"${acikBolum.has(anahtar) ? ' open' : ''}><summary>${baslik}</summary>${ic}</details>`;
const dugme = (islem, ad, tur = '', ek = '') => `<button type="button" class="d kucuk ${tur}" data-islem="${islem}" ${ek}>${ad}</button>`;

/* Başka modüllerdeki düzenleyicilerin (diyalogpanel.js, ayrinti.js) kullandığı alan üreticileri */
VS.panelArac = {A, bolum, dugme, acikBolum, icTd, hedef: y => hedef(y), olcekOgeleri: (V, x) => olcekOgeleri(V, x), get OLCEK_TUR_AD() { return OLCEK_TUR_AD; }};
/* ---------- Yol çözümü ---------- */
function hedef(yol) {
  const p = yol.split('.');
  const ilk = p.shift();
  let o;
  if (ilk.startsWith('k:')) o = v().karakterler.find(k => k.id === ilk.slice(2));
  else if (ilk.startsWith('n:')) o = v().nesneler.find(n => n.id === ilk.slice(2));
  else o = v()[ilk];
  while (o && p.length > 1) { const a = p.shift(); if (o[a] == null) o[a] = {}; o = o[a]; }
  return o ? [o, p[0], ilk] : [null];
}
function yaz(el) {
  const [o, a, ilk] = hedef(el.dataset.yol);
  if (!o) return;
  let d = el.value;
  if (el.dataset.tur === 'sayi') { d = parseFloat(String(d).replace(',', '.')); if (!isFinite(d)) return; }
  if (el.dataset.tur === 'bool') d = el.checked;
  if (el.tagName === 'SELECT' && /^-?\d+(\.\d+)?$/.test(d) && (a === 'rot')) d = Number(d);
  o[a] = d;
  if (el.dataset.yol === 'meta.ad' && v().meta.ornek) v().meta.ornek = false;
  if (ilk.startsWith('n:') && (a === 'rot' || a === 'genislik')) {
    const [fw, fd] = VS.ayak(o), od = v().oda;
    o.x = Math.max(0, Math.min(od.w - fw, o.x)); o.y = Math.max(0, Math.min(od.h - fd, o.y));
  }
  if (el.dataset.bicim) { const b = el.closest('.alan').querySelector('span b'); if (b) b.textContent = BICIM[el.dataset.bicim](d); }
}
let geriAlindi = false;
function baglaAlanlar(kap) {
  kap.addEventListener('focusin', e => { if (e.target.dataset && e.target.dataset.yol) geriAlindi = false; });
  kap.addEventListener('input', e => {
    const el = e.target;
    if (!el.dataset || !el.dataset.yol || el.type === 'checkbox' || el.tagName === 'SELECT') return;
    if (!geriAlindi) { VS.kayitNoktasi(); geriAlindi = true; }
    yaz(el);
    VS.degisti(['plan', 'ust', 'liste'], true);
  });
  kap.addEventListener('change', e => {
    const el = e.target;
    if (!el.dataset || !el.dataset.yol) return;
    if (el.type === 'checkbox' || el.tagName === 'SELECT' || el.type === 'color') {
      VS.kayitNoktasi();
      yaz(el);
      VS.degisti(el.dataset.yeniden !== undefined ? 'hepsi' : ['plan', 'ust', 'liste']);
    }
    geriAlindi = false;
  });
  /* Pedagojik yaklaşımın çözümleme soruları: her satır bir soru */
  kap.addEventListener('input', e => {
    const el = e.target;
    if (!el.matches || !el.matches('[data-yk-sorular]') || !v().meta.yaklasim) return;
    if (!geriAlindi) { VS.kayitNoktasi(); geriAlindi = true; }
    v().meta.yaklasim.sorular = el.value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 8);
    VS.degisti(['ust'], true);
  });
  kap.addEventListener('toggle', e => {
    const d = e.target;
    if (d.dataset && d.dataset.ac) { if (d.open) acikBolum.add(d.dataset.ac); else acikBolum.delete(d.dataset.ac); }
  }, true);
}

/* ---------- Dosya seçici ---------- */
const dosyaGirdi = document.createElement('input');
dosyaGirdi.type = 'file'; dosyaGirdi.hidden = true; dosyaGirdi.multiple = true;
document.body.appendChild(dosyaGirdi);
let dosyaCb = null;
VS.dosyaSec = (accept, cb, coklu = true) => { dosyaGirdi.accept = accept; dosyaGirdi.multiple = coklu; dosyaCb = cb; dosyaGirdi.value = ''; dosyaGirdi.click(); };
dosyaGirdi.addEventListener('change', async () => {
  const f = [...dosyaGirdi.files];
  const cb = dosyaCb; dosyaCb = null;
  if (!f.length) return;
  const eklenen = await VS.varlikEkle(f);
  if (cb && eklenen.length) cb(eklenen);
});

/* ---------- Sol panel ---------- */
function sol() {
  const kap = $('#sol-ic');
  if (!v()) return;
  $$('#sol .sekmeler button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.sol === VS.st.sol)));
  const y = VS.yerlesen && VS.yerlesen();
  if (VS.st.sol === 'nesne' && VS.st.arac === 'kaplama') {
    const o = v().oda, ok = VS.odaKaplama(o, v().meta), secili = VS.st.kaplama || 'cam';
    kap.innerHTML = `<div class="baslik">Duvar kaplaması fırçası</div>
      <p class="not">Bir kaplama seçiniz, sonra plandaki duvar hücrelerinin üzerinde sürükleyiniz. Kapı ve pencere hücreleri de kaplanır; cam bölmede kapının üstü cam olur.</p>
      ${kaplamaSecici('duvar', secili, 'firca', 'Fırçanın kaplaması')}
      <div class="kp-izgara" style="margin-top:6px"><button type="button" role="radio" aria-checked="${secili === 'oda'}" data-islem="firca" data-tur="oda" title="Oda kaplamasına döndür"><span class="kp-ornek kp-oda" style="${kpStil('duvar.' + ok.duvar)}"></span><span class="kp-ad">Oda kaplaması (${esc(VS.KAPLAMA.duvar[ok.duvar].ad.toLocaleLowerCase('tr-TR'))})</span></button></div>
      <div class="dugme-sira" style="justify-content:flex-start;margin:12px 0 0">${dugme('kaplama-temizle', 'Hücre kaplamalarını kaldır')}${dugme('arac-sec', 'Seç aracına dön')}</div>
      <p class="not" style="margin-top:14px">Yüzey dokuları: ambientCG (CC0). Ameliyathane paneli uygulamanın kendi dokusudur.</p>`;
    return;
  }
  if (VS.st.sol === 'nesne') {
    const ogeler = tip => {
      const k = VS.tur(tip);
      const bas = y && y.tip === tip && !y.varlik;
      return `<button draggable="true" data-tip="${tip}" aria-pressed="${bas}" title="${esc(k.ad)}">${VS.ikonHtml(tip)}<span>${esc(k.ad)}</span></button>`;
    };
    let h = (VS.sahne ? VS.sahne.kutu() : '') + `<p class="not">${esc(VS.t(matchMedia('(pointer: coarse)').matches ? 'Nesneyi plana sürükleyip bırakınız ya da önce nesneye, sonra plana dokununuz.' : 'Nesneyi plana sürükleyip bırakınız ya da önce nesneye, sonra plana tıklayınız.'))}</p>`;
    h += `<div class="baslik">Kişiler</div><div class="palet"><button draggable="true" data-tip="karakter" aria-pressed="${!!(y && y.tip === 'karakter')}"><span class="ik kisi" style="width:52px;height:52px"><svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><circle cx="12" cy="7" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5" fill="currentColor"/></svg></span><span>Karakter</span></button></div>`;
    for (const [kat, ad] of VS.KATEGORI) {
      const tipler = Object.keys(VS.KATALOG).filter(t => VS.KATALOG[t].kat === kat);
      h += `<div class="baslik">${esc(ad)}</div><div class="palet">${tipler.map(ogeler).join('')}</div>`;
    }
    const ozel = v().ozelNesneler || [];
    h += `<div class="baslik">Özel nesneler</div>${ozel.length ? `<div class="palet">${ozel.map(o => ogeler(o.id)).join('')}</div>` : '<p class="not">Kendi nesnenizi parçalardan oluşturabilir ya da bir 3B model dosyası yükleyerek tanımlayabilirsiniz.</p>'}<div class="dugme-sira" style="justify-content:flex-start;margin:8px 0 0"><button type="button" class="d kucuk" data-islem="atolye-ac">Nesne atölyesini aç</button>${VS.kutuphane && VS.kutuphane.var() ? '<button type="button" class="d kucuk" data-islem="kutuphane-ac">Ortak nesne kütüphanesi</button>' : ''}</div>`;
    h += `<div class="baslik">Yüklenen görseller</div><p class="not">Kendi görsellerinizi Görseller sekmesinden yükleyip pano ya da duvar görseli olarak ekleyebilirsiniz.</p>
      <p class="not" style="margin-top:14px">Mobilya modelleri: KayKit Furniture Bits (CC0). Karakterler: MakeHuman sistem varlıkları (CC0). Yüzey dokuları: ambientCG (CC0). Simgeler bu modellerden üretilmiştir.</p>`;
    kap.innerHTML = h;
  } else if (VS.st.sol === 'sablon') {
    const ornek = Object.entries(VS.ORNEKLER).map(([k, o]) => {
      const t = o.kur();
      return `<button class="satir" data-islem="ornek" data-ad="${k}"><span class="yuz" style="background:${t.karakterler[0] ? t.karakterler[0].gorunum.renk : '#666'}">${esc(o.ad.charAt(0))}</span><span><span translate="no" lang="${VS.olayDili(t)}">${esc(t.meta.ad)}</span><small><span translate="no" lang="${VS.olayDili(t)}">${esc(t.meta.alan)}</span>, ${esc(VS.t('{n} karakter', {n: t.karakterler.length}))}</small></span></button>`;
    }).join('');
    const GRUP_RENK = {saglik: '#4f7f86', egitim: '#7a6a4f', toplum: '#5d6a82', diger: '#7d8790'};
    const sab = VS.SABLON_GRUP.map(([g, gad]) => {
      const l = VS.ORTAM_SIRA.filter(k => VS.SABLONLAR[k].grup === g);
      return l.length ? `<div class="alt-baslik">${esc(gad)}</div>` + l.map(k => { const o = VS.SABLONLAR[k]; return `<button class="satir" data-islem="sablon" data-ad="${k}"><span class="yuz" style="background:${GRUP_RENK[g] || '#7d8790'}">${esc(o.ad.charAt(0))}</span><span>${esc(o.ad)}${o.aciklama.toLocaleLowerCase('tr-TR') !== o.ad.toLocaleLowerCase('tr-TR') ? `<small>${esc(o.aciklama.charAt(0).toLocaleUpperCase('tr-TR') + o.aciklama.slice(1))}</small>` : ''}</span></button>`; }).join('') : '';
    }).join('');
    kap.innerHTML = `<div class="kart" style="padding:12px;margin-bottom:12px"><b>Senaryodan olay hazırlayınız</b><p class="not" style="margin:4px 0 10px">Görüşmeyi birkaç cümleyle anlatınız. Dil modeli ortamı, karakterleri, gizli bilgileri, karakterler arası etkileşimleri ve diyalogları içeren bir taslak çıkarır; her öğe sizin onayınızdan sonra olaya girer.</p><button type="button" class="d koyu kucuk" data-islem="sihirbaz">Hazırla görünümüne geç</button></div>
      <div class="kart" style="padding:12px;margin-bottom:12px"><b>Fotoğraftan ortam</b><p class="not" style="margin:4px 0 10px">Bir mekânın fotoğrafını çekiniz ya da yükleyiniz. Oda, nesneler ve renkler onayınıza bir taslak olarak gelir; karakterler ve ipucu nesneleri korunur.</p><button type="button" class="d kucuk" data-islem="foto-ortam">Fotoğraf seç</button></div>
      <div class="baslik">Örnek olaylar</div><p class="not">Örnek olaylar kurgusaldır. Açılan olay, üzerinde çalıştığınız olayın yerine geçer.</p><div class="liste">${ornek}</div>
      <div class="baslik">Boş ortam şablonları</div><p class="not">Şablon yalnızca odayı ve nesneleri değiştirir. Karakterler ve olay bilgileri korunur.</p><div class="liste">${sab}</div>`;
  } else {
    const liste = (v().varliklar || []).map(a => `<div class="varlik">${a.tur === 'gorsel' ? `<img alt="" src="${esc(a.veri)}">` : '<span class="glb">3B model</span>'}
      <div><b style="font-weight:500;overflow-wrap:anywhere">${esc(a.ad)}</b><small class="not" style="display:block;margin:0">${a.tur === 'gorsel' ? a.en + ' × ' + a.boy + ' piksel' : (a.boyut / 1e6).toLocaleString(VS.yerel(), {maximumFractionDigits: 1}) + ' MB, karakter görünümü olarak atanabilir'}</small></div>
      <div class="dugmeler">${a.tur === 'gorsel' ? dugme('pano', 'Pano olarak ekle', '', `data-id="${a.id}"`) + dugme('poster', 'Duvara as', '', `data-id="${a.id}"`) + dugme('altlik', 'Plan altlığı yap', '', `data-id="${a.id}"`) : ''}${dugme('varlik-sil', 'Sil', 'tehlike', `data-id="${a.id}"`)}</div></div>`).join('');
    kap.innerHTML = `<div class="birak" id="birak">Görsel ya da .glb dosyalarını buraya bırakınız<br><button type="button" class="d kucuk" data-islem="yukle" style="margin-top:8px">Dosya seç</button></div>
      <p class="not">Görseller duvara asılabilir, pano olarak yerleştirilebilir, zemin ya da duvar dokusu, plan altlığı, karakter görünümü ya da ipucu görseli olarak kullanılabilir. Arka planı saydam bir PNG, karakter görünümü için en iyi sonucu verir. MakeHuman modelleri Blender üzerinden GLB olarak dışa aktarılıp karakter görünümü olarak kullanılabilir.</p>
      <div class="liste">${liste || '<p class="not">Henüz dosya yüklenmedi.</p>'}</div>`;
  }
}
VS.kanca('palet', sol);
VS.kanca('sol', sol);

$('#sol').addEventListener('click', async e => {
  const sek = e.target.closest('[data-sol]');
  if (sek) { VS.st.sol = sek.dataset.sol; sol(); return; }
  const p = e.target.closest('.palet button[data-tip]');
  if (p) { VS.yerlestirmeBaslat(p.dataset.tip); return; }
  const b = e.target.closest('[data-islem]');
  if (!b) return;
  const i = b.dataset.islem, id = b.dataset.id;
  if (/^so-/.test(i)) { VS.sahne.eylem(i.slice(3), id); return; }
  if (i === 'firca') { VS.st.kaplama = b.dataset.tur; sol(); VS.yenile('plan'); return; }
  if (i === 'arac-sec') { VS.aracSec('sec'); return; }
  if (i === 'kaplama-temizle') { if (Object.keys(v().oda.duvarKat || {}).length) { VS.kayitNoktasi(); v().oda.duvarKat = {}; VS.degisti('hepsi'); } return; }
  if (i === 'ornek') {
    const o = VS.ORNEKLER[b.dataset.ad];
    if (await VS.onay('Örnek olay açılsın mı?', '"' + o.kur().meta.ad + '" açılacak. Üzerinde çalıştığınız olayı korumak için önce Dosya menüsünden kaydediniz.', 'Aç')) VS.vakaKur(o.kur());
  } else if (i === 'sablon') {
    const t = VS.SABLONLAR[b.dataset.ad].kur();
    if (!await VS.onay('Şablon uygulansın mı?', 'Oda ve nesneler "' + VS.SABLONLAR[b.dataset.ad].ad + '" şablonuyla değiştirilecek. Karakterler korunur.', 'Uygula')) return;
    VS.kayitNoktasi();
    Object.assign(v(), {oda: t.oda, nesneler: t.nesneler, baslangic: t.baslangic});
    for (const k of v().karakterler) { k.x = Math.min(k.x, t.oda.w - 2); k.y = Math.min(k.y, t.oda.h - 2); k.bilgiler.forEach(x => { x.ipucu = []; }); }
    VS.st.sec = null;
    VS.degisti('hepsi'); VS.planSigdir();
  } else if (i === 'foto-ortam') { if (VS.fotoOrtam) VS.fotoOrtam.ac({hedef: 'mevcut'}); }
  else if (i === 'yukle') VS.dosyaSec('image/*,.glb', null);
  else if (i === 'atolye-ac') VS.atolye.ac();
  else if (i === 'kutuphane-ac') VS.kutuphane.ac();
  else if (i === 'sihirbaz') VS.sihirbaz.ac();
  else if (i === 'pano' || i === 'poster') {
    const a = VS.varlik(id);
    VS.nesneEkle(i === 'pano' ? 'gorsel' : 'poster', null, null, {varlik: id, genislik: i === 'pano' ? 1.2 : 1, ad: a ? a.ad.replace(/\.[a-z0-9]+$/i, '') : ''});
    VS.tost('Görsel plana eklendi. Sürükleyerek konumlandırınız.');
  } else if (i === 'altlik') {
    VS.kayitNoktasi(); v().oda.altlik = id; v().oda.altlikSaydam = v().oda.altlikSaydam ?? 0.55;
    VS.degisti('hepsi'); VS.tost('Görsel plan altlığı yapıldı. Saydamlığı Sahne sekmesinin Özel dokular ve plan altlığı bölümünden değiştirilir.');
  } else if (i === 'varlik-sil') {
    if (!await VS.onay('Dosya silinsin mi?', 'Bu dosyayı kullanan nesneler ve karakterler görselsiz kalır.', 'Sil', 'tehlike')) return;
    VS.kayitNoktasi();
    v().varliklar = v().varliklar.filter(a => a.id !== id);
    const o = v().oda;
    ['altlik', 'zeminDoku', 'duvarDoku'].forEach(k => { if (o[k] === id) o[k] = ''; });
    v().nesneler.forEach(n => { if (n.varlik === id) n.varlik = ''; if (n.ipucu && n.ipucu.gorsel === id) n.ipucu.gorsel = ''; });
    v().karakterler.forEach(k => { if (k.gorunum.gorsel === id) k.gorunum.gorsel = ''; if (k.gorunum.glb === id) k.gorunum.glb = ''; });
    VS.degisti('hepsi');
  }
});
$('#sol').addEventListener('dragstart', e => {
  const p = e.target.closest && e.target.closest('.palet button[data-tip]');
  if (!p) return;
  VS.paletSurukle({tip: p.dataset.tip});
  e.dataTransfer.effectAllowed = 'copy';
  try { e.dataTransfer.setData('text/plain', p.dataset.tip); } catch (x) { /* yok */ }
});
const solKap = $('#sol');
solKap.addEventListener('dragover', e => { const b = $('#birak'); if (b && e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); b.classList.add('ustunde'); } });
solKap.addEventListener('dragleave', () => { const b = $('#birak'); if (b) b.classList.remove('ustunde'); });
solKap.addEventListener('drop', e => {
  if (!e.dataTransfer || !e.dataTransfer.files.length) return;
  e.preventDefault();
  const b = $('#birak'); if (b) b.classList.remove('ustunde');
  VS.varlikEkle([...e.dataTransfer.files]);
});

/* ---------- Sağ panel ----------
   Panelin içeriği köklerden oluşur: sahne (oda), nesne, karakter, olay ve test. Her kök bölümlere, bölümler öğelere ayrılır; ozellik.js bunlardan
   yalnızca bulunulan sayfayı gösterir. */
VS.sagSekme = ad => { if (ad !== VS.st.sag) VS.ozellik.yer.kok = ''; VS.st.sag = ad; VS.ozellik.ara = null; sag(); if (VS.rehber) VS.rehber.kontrol(); };
const YON = [[0, 'Kuzey (planın üstü)'], [1, 'Doğu (planın sağı)'], [2, 'Güney (planın altı)'], [3, 'Batı (planın solu)']];
const dizi = (ic, stil = '') => `<div class="dugme-sira" style="justify-content:flex-start${stil}">${ic}</div>`;
const say = (l, ad, n) => VS.ozellik.say(l, ad, n);
/* Seyrek kullanılan alanlar sayfanın altında tek bir açılır bölümde durur */
const diger = (k, ic, ad = 'Diğer ayarlar') => (ic.trim() ? `<details class="oz-diger" data-ac="${esc(k)}"${acikBolum.has(k) ? ' open' : ''}><summary>${ad}</summary><div>${ic}</div></details>` : '');
VS.panelArac.diger = diger;
const basHtml = (ad, alt, icerik, arac = '', resim = '') => `<header class="oz-bas">${resim}<div><h3 class="oz-baslik" tabindex="-1"${icerik ? ' translate="no"' : ''}>${esc(ad)}</h3>${alt ? `<p class="not oz-alt"${icerik ? ' translate="no"' : ''}>${esc(alt)}</p>` : ''}</div></header>${arac ? dizi(arac, ';margin:0 0 14px') : ''}`;
const secArac = () => dugme('dondur', 'Döndür') + dugme('cogalt', 'Çoğalt') + dugme('sil', 'Sil', 'tehlike');

/* ---------- Sahne ---------- */
const girisIc = o => `<p class="not">Öğrenci ortama bu noktadan girer. Plandaki turuncu oku sürükleyerek taşıyabilirsiniz.</p>${A.sec('Bakış yönü', 'baslangic.rot', (o || {}).rot || 0, YON, 'data-tur="sayi"')}`;
function odaKok() {
  const o = v().oda, H = VS.HUC, ok = VS.odaKaplama(o, v().meta), K = VS.KAPLAMA;
  const vs = (et, yol, d) => varlikSec(et, yol, d, 'gorsel');
  const l = v().nesneler.filter(n => !VS.aciklikMi(n.tip)), ip = l.filter(n => n.ipucu && n.ipucu.acik);
  const satirN = n => `<button type="button" class="oz-satir" data-islem="nesne-sec" data-id="${esc(n.id)}"><span class="oz-metin"><b${n.ad ? ' translate="no"' : ''}>${esc(n.ad || VS.tur(n.tip).ad)}</b>${n.ipucu && n.ipucu.acik ? `<small translate="no">${esc(VS.t('İpucu: {ad}', {ad: n.ipucu.baslik || VS.t(VS.tur(n.tip).ad)}))}</small>` : ''}</span></button>`;
  return {k: 'oda', ad: 'Sahne', alt: 'Plandan bir nesne ya da karakter seçtiğinizde ayarları burada görünür.',
    hizli: `<div class="iki">${A.sayi('Genişlik (m)', '_oda.w', o.w * H, 3, 40, 0.5)}${A.sayi('Derinlik (m)', '_oda.h', o.h * H, 3, 40, 0.5)}</div>
    ${A.kaydir('Duvar yüksekliği', 'oda.yukseklik', o.yukseklik || 2.8, 2.4, 5, 0.1, 'm')}`,
    bolumler: [
      {k: 'nesneler', ad: 'Nesneler', ozet: VS.t('{n} nesne, {m} ipucu', {n: l.length, m: ip.length}), ic: () => l.length ? `${ip.length ? `<div class="baslik">İpucu nesneleri</div><div class="oz-liste">${ip.map(satirN).join('')}</div>` : ''}${l.length > ip.length ? `<div class="baslik">${ip.length ? 'Diğer nesneler' : 'Nesneler'}</div><div class="oz-liste">${l.filter(n => !ip.includes(n)).map(satirN).join('')}</div>` : ''}` : '<p class="not">Sahnede henüz nesne yok. Katalogdan bir ortam şablonu seçiniz ya da nesne ekleyiniz.</p>'},
      {k: 'kaplama', ad: 'Kaplamalar', ozet: [K.duvar[ok.duvar], K.zemin[ok.zemin], K.tavan[ok.tavan]].map(x => VS.t(x.ad)).join(', '), ic: () => kaplamaBolumu(o)},
      {k: 'doku', ad: 'Özel dokular ve plan altlığı', ozet: VS.t([o.zeminDoku, o.duvarDoku, o.altlik].some(Boolean) ? 'Görsel seçildi' : 'Görsel seçilmedi'), ic: () => `${vs('Zemin dokusu', 'oda.zeminDoku', o.zeminDoku)}${vs('Duvar dokusu', 'oda.duvarDoku', o.duvarDoku)}
    <p class="not" style="margin-top:-4px">Yüklediğiniz bir görsel seçilirse kaplamanın yerine kullanılır.</p>
    ${vs('Plan altlığı', 'oda.altlik', o.altlik)}
    ${o.altlik ? A.kaydir('Altlık saydamlığı', 'oda.altlikSaydam', Math.round((o.altlikSaydam ?? 0.55) * 100) / 100, 0.1, 1, 0.05, 'kat') : ''}
    <p class="not">Plan altlığı, gerçek bir mekânın krokisini ya da fotoğrafını planın altına yerleştirerek ortamı ona göre çizmenizi sağlar. Altlık 3B görünümde kullanılmaz.</p>`},
      {k: 'giris', ad: 'Giriş noktası', ozet: VS.t(YON[(v().baslangic || {}).rot || 0][1]), ic: () => girisIc(v().baslangic)}]};
}
function kaplamaBolumu(o) {
  const ok = VS.odaKaplama(o, v().meta), K = VS.KAPLAMA;
  const hucre = Object.keys(o.duvarKat || {}).filter(k => { const [x, y] = k.split(',').map(Number); return (o.duvar[y] || '')[x] === '1'; }).length;
  return `<div class="kp-bolum"><span class="kp-et">Duvarlar</span>${kaplamaSecici('duvar', ok.duvar, 'kaplama', 'Duvar kaplaması')}</div>
    ${K.duvar[ok.duvar].boya ? A.renk('Duvar rengi', 'oda.duvarRenk', o.duvarRenk || K.duvar[ok.duvar].boya) : ''}
    <p class="not">${hucre ? hucre + ' duvar hücresinde farklı kaplama var. ' : ''}Tek tek duvarlara farklı kaplama (cam bölme, tuğla, fayans gibi) uygulamak için plandaki Kaplama aracını kullanınız.</p>
    ${hucre ? dizi(dugme('kaplama-temizle', 'Hücre kaplamalarını kaldır'), ';margin:-4px 0 12px') : ''}
    <div class="kp-bolum"><span class="kp-et">Zemin</span>${kaplamaSecici('zemin', ok.zemin, 'kaplama', 'Zemin kaplaması')}</div>
    ${K.zemin[ok.zemin].boya ? A.renk('Zemin rengi', 'oda.zemin', o.zemin || K.zemin[ok.zemin].boya) : ''}
    <div class="kp-bolum"><span class="kp-et">Tavan</span>${kaplamaSecici('tavan', ok.tavan, 'kaplama', 'Tavan kaplaması')}</div>`;
}

/* ---------- Nesne ---------- */
function nesneKok(n) {
  const k = VS.tur(n.tip), y = `n:${n.id}`, ip = n.ipucu || {}, yz = n.yuzey || {}, resimli = n.tip === 'gorsel' || n.tip === 'poster';
  const bagli = [];
  for (const c of v().karakterler) for (const b of c.bilgiler) if ((b.ipucu || []).includes(n.id)) bagli.push(c.ad + ': ' + b.baslik);
  const nEyl = k.ozel ? ((k.ozel.etkilesim || {}).eylemler || []) : [], ilgili = VS.akisDuzen ? VS.akisDuzen.ilgili('n:' + n.id).length : 0;
  const l = [];
  if (nEyl.length) l.push({k: 'eylem', ad: 'Nesne eylemleri', ozet: say(nEyl, e => e.ad), ic: () => `<p class="not">Öğrenci nesneyle etkileşime geçtiğinde bu eylemlerden birini uygular ve tanımlanan dönütü görür. Eylemler atölyede düzenlenir; etkileşim akışında “Nesneye eylem uygulandığında” tetiğiyle başka olaylara bağlanabilir.</p><ul class="duz">${nEyl.map(e => `<li>${esc(e.ad)}${e.beklenen ? ' <span class="rozet iyi">beklenen' + (e.sira ? ', ' + e.sira + '. sıra' : '') + '</span>' : ''}${e.sonuc ? `<br><small class="not">${esc(e.sonuc)}</small>` : ''}</li>`).join('')}</ul>`});
  l.push({k: 'ipucu', ad: 'İpucu', ozet: ip.acik ? ip.baslik || VS.t(k.ad) : VS.t('İpucu olarak işaretlenmedi'), uyari: ip.acik && !String(ip.aciklama || '').trim() ? VS.t('Öğrencinin gördüğü metin yazılmamış') : '', ic: () => {
    let h = A.kutu('Bu nesne bir ipucu', y + '.ipucu.acik', ip.acik, true);
    if (ip.acik) {
      h += A.metin('İpucu başlığı', y + '.ipucu.baslik', ip.baslik || '', 'Masadaki faturalar')
        + A.uzun('Öğrenci incelediğinde gördüğü', y + '.ipucu.aciklama', ip.aciklama || '', 3, 'Son ödeme tarihi geçmiş elektrik faturaları.')
        + A.metin('Anahtar sözcükler', y + '.ipucu.anahtar', ip.anahtar || '', 'fatura, ödeme, borç')
        + `<p class="not" style="margin-top:-6px">Öğrenci görüşmede bu sözcüklerden birini kullanırsa ipucuna değinmiş sayılır ve bağlı gizli bilgilerin açılması kolaylaşır.</p>`
        + varlikSec('Yakın görünüm görseli (isteğe bağlı)', y + '.ipucu.gorsel', ip.gorsel, 'gorsel')
        + `<p class="not">${bagli.length ? 'Bağlı gizli bilgiler: ' + bagli.map(esc).join('; ') : 'Bu ipucunu bir gizli bilgiye bağlamak için karakterin Gizli bilgiler bölümünü kullanınız.'}</p>`;
    } else h += `<p class="not">İpucu olarak işaretlenen nesneler öğrenci tarafından incelenebilir ve raporda ölçülür. İşaretlenmeyen nesneler de incelenebilir, ancak dikkat çekici bir şey göstermez.</p>`;
    return h;
  }});
  l.push({k: 'etkilesim', ad: 'Alma, gizleme ve etkileşimler', ozet: [VS.t(n.tasinir ? 'Öğrenci alabilir' : 'Öğrenci alamaz'), n.gizli ? VS.t('başlangıçta gizli') : '', ilgili ? VS.t('{n} etkileşim', {n: ilgili}) : ''].filter(Boolean).join(', '),
    ic: () => A.kutu('Öğrenci bu nesneyi alabilir (çantaya girer)', y + '.tasinir', n.tasinir, true) + A.kutu('Başlangıçta gizli (bir etkileşimle görünür olur)', y + '.gizli', n.gizli, true)
      + ilgiliEtkilesimler('n:' + n.id, `Alınabilir nesneler karakterlere gösterilebilir ya da başka nesnelerde kullanılabilir. Tepkileri Akış ve Matris görünümlerinden tanımlayınız.`)});
  const tepki = VS.panelEk ? VS.panelEk.nesneTepki(n) : '';
  if (tepki) { const sahip = v().karakterler.find(c => c.id === n.sahip); l.push({k: 'tepki', ad: 'Karakter tepkisi', ozet: sahip ? VS.t('Sahibi: {ad}', {ad: sahip.ad}) : VS.t('Sahibi seçilmedi'), ic: () => tepki}); }
  if (!resimli) l.push({k: 'yuzey', ad: 'Yüzey görseli', ozet: VS.t(yz.gorsel ? 'Görsel seçildi' : 'Görsel seçilmedi'), ic: () => `${varlikSec('Görsel', y + '.yuzey.gorsel', yz.gorsel, 'gorsel')}${dizi(dugme('gorsel-yukle', 'Görsel yükle', '', `data-yol="${y}.yuzey.gorsel"`), ';margin:-4px 0 10px')}`
    + (yz.gorsel ? A.sec('Yerleşim', y + '.yuzey.yer', yz.yer || 'on', [['on', 'Ön yüz'], ['ust', 'Üst yüz'], ['kapla', 'Bütün yüzeyi kapla']], 'data-yeniden') : '')
    + `<p class="not">Ekrandaki görüntü, pano, belge sayfası, cihaz etiketi ya da kurum logosu gibi görseller nesnenin üzerinde görünür.</p>`});
  return {k: 'n:' + n.id, ad: n.ad || k.ad, icerik: !!n.ad, ust: {ad: 'Sahne', git: '@oda'}, bas: basHtml(n.ad || k.ad, n.ad ? VS.t(k.ad) : '', !!n.ad, secArac()),
    hizli: A.metin('Görünen ad', y + '.ad', n.ad || '', k.ad) + A.sec('Ön yüzün baktığı yön', y + '.rot', n.rot, YON, 'data-tur="sayi"')
      + (k.ozel ? dizi(dugme('atolye-duzenle', 'Atölyede düzenle', '', `data-id="${k.ozel.id}"`) + dugme('ozel-sil', 'Paletten kaldır', 'tehlike', `data-id="${k.ozel.id}"`), ';margin:-4px 0 14px') : '')
      + (resimli ? varlikSec('Görsel', y + '.varlik', n.varlik, 'gorsel') + dizi(dugme('gorsel-yukle', 'Yeni görsel yükle', '', `data-yol="${y}.varlik"`), ';margin:-4px 0 12px')
        + A.kaydir('Genişlik', y + '.genislik', n.genislik || 1, 0.5, 4, 0.1, 'm') + A.kaydir('Yükseklik', y + '.yukseklik', n.yukseklik || 1, 0.3, 2.6, 0.05, 'm') : ''),
    bolumler: l};
}
function ilgiliEtkilesimler(ref, not) {
  const l = VS.akisDuzen ? VS.akisDuzen.ilgili(ref) : [];
  return (l.length ? `<div class="liste">${l.map(k => `<button class="satir" data-islem="akis-ac" data-id="${esc(k.id)}"><span>${esc(k.ad || VS.akis.tetikCumle(k.tetik, v()))}${k.durum === 'oneri' ? ' (' + esc(VS.t('öneri')) + ')' : ''}</span></button>`).join('')}</div>` : '')
    + `<p class="not">${esc(not)}</p>${dizi(dugme('akis-git', 'Akışı aç') + dugme('matris-git', 'Matrisi aç'), ';margin:-2px 0 12px')}`;
}

/* ---------- Karakter ---------- */
/* Etmen türü: öğrenci etmeni etkiler mi, etmen öğrenciye dönüt verir mi */
const ETMEN_KISA = {muhatap: 'Konuşur, yönlendirilir', edilgen: 'Eylem uygulanır, yanıt vermez', rehber: 'Yönerge ve ipucu verir', tanik: 'Diğer etmenlerden etkilenir'};
function etmenSecici(c) {
  const t = VS.etmenTuru(c), E = VS.ETMEN;
  const hucre = k => `<button type="button" role="radio" aria-checked="${t === k}" data-islem="etmen-sec" data-k="${c.id}" data-t="${k}" class="t-${k}"><b>${E[k].ad}</b><small>${esc(ETMEN_KISA[k])}</small></button>`;
  return `<div class="etmen-sec" role="radiogroup" aria-label="Etmen türü">
    <span></span><span class="eksen">Öğrenciye dönüt verir</span><span class="eksen">Dönüt vermez</span>
    <span class="eksen yan">Öğrenci etkiler</span>${hucre('muhatap')}${hucre('edilgen')}
    <span class="eksen yan">Etkilemez</span>${hucre('rehber')}${hucre('tanik')}
  </div><p class="not etmen-not">${esc(E[t].aciklama)}</p>`;
}
const GORUNUM_TUR = [['insan', 'Gerçekçi insan'], ['manken', 'Basit manken'], ['gorsel', 'Yüklenen görsel'], ['glb', '3B model (GLB)']];
const DURUS = [['ayakta', 'Ayakta'], ['oturuyor', 'Oturur hâlde'], ['yatiyor', 'Yatar hâlde']];
const secAd = (l, k) => (l.find(x => x[0] === k) || l[0])[1];
function gorunumIc(c) {
  const y = `k:${c.id}`, g = c.gorunum;
  let gh = A.sec('Görünüm türü', y + '.gorunum.tip', g.tip, GORUNUM_TUR, 'data-yeniden');
  if (g.tip === 'insan' && VS.insan) {
    const I = VS.insan, bd = Object.assign({cinsiyet: 'kadin', kilo: 0, kas: 0, boy: 0}, c.beden || {});
    const giysi = yuva => [['', 'Yok']].concat(Object.entries(I.GIYSI).filter(([, x]) => x.yuva === yuva).map(([k, x]) => [k, x.ad]));
    const ustTek = I.GIYSI[g.ust] && I.GIYSI[g.ust].altDa;
    gh += `<div class="kisi-onizle" id="kisi-onizle">${karakterResmi(c) ? `<img alt="${esc(VS.t('{ad} önizlemesi', {ad: c.ad}))}" src="${karakterResmi(c)}">` : '<span class="not">Önizleme için düğmeye basınız.</span>'}<button type="button" class="d kucuk" data-islem="kisi-onizle" data-k="${c.id}">Önizlemeyi güncelle</button></div>`
      + `<div class="iki">${A.sec('Hazır kıyafet', 'k:' + c.id + '.gorunum.kiyafet', g.kiyafet || '', [['', 'Seçiniz']].concat(Object.entries(VS.KIYAFET).map(([k, x]) => [k, x.ad])))}<div class="alan"><span>&nbsp;</span>${dugme('kiyafet-uygula', 'Giydir', '', `data-k="${c.id}"`)}</div></div>`
      + `<div class="iki">${A.sec('Cinsiyet', y + '.beden.cinsiyet', bd.cinsiyet, [['kadin', 'Kadın'], ['erkek', 'Erkek']], 'data-yeniden')}${A.sec('Ten rengi', y + '.gorunum.ten', g.ten, I.TEN)}</div>`
      + `<div class="iki">${A.sec('Saç', y + '.gorunum.sac', g.sac, Object.entries(I.SAC))}${A.sec('Saç rengi', y + '.gorunum.sacRenk', g.sacRenk, VS.SAC_RENK.some(([k]) => k === g.sacRenk) ? VS.SAC_RENK : VS.SAC_RENK.concat([[g.sacRenk, 'Özel']]))}</div>`
      + dizi(dugme('yuz-degistir', 'Başka bir yüz', '', `data-k="${c.id}"`) + dugme('gorunum-oner', 'Yaşa göre giydir', '', `data-k="${c.id}"`), ';margin:-2px 0 10px')
      + diger('dg-beden', A.kaydir('Kilo', y + '.beden.kilo', bd.kilo, -1, 1, 0.05, 'beden') + A.kaydir('Kas', y + '.beden.kas', bd.kas, -1, 1, 0.05, 'beden') + A.kaydir('Boy', y + '.beden.boy', bd.boy, -1, 1, 0.05, 'beden'), 'Beden ölçüleri')
      + diger('dg-giysi', `<div class="iki">${A.sec('Üst', y + '.gorunum.ust', g.ust, giysi('ust').slice(1), 'data-yeniden')}${A.renk('Üst rengi', y + '.gorunum.ustRenk', g.ustRenk || '#6b7480')}</div>`
        + (ustTek ? '' : `<div class="iki">${A.sec('Alt', y + '.gorunum.alt', g.alt, giysi('alt').slice(1))}${A.renk('Alt rengi', y + '.gorunum.altRenk', g.altRenk || '#3d5f8c')}</div>`)
        + (ustTek || g.ust === 'hoodie' ? '' : `<div class="iki">${A.sec('Dış giysi', y + '.gorunum.dis', g.dis || '', giysi('dis'), 'data-yeniden')}${g.dis ? A.renk('Dış giysi rengi', y + '.gorunum.disRenk', g.disRenk || '#5b4636') : '<span></span>'}</div>`)
        + `<div class="iki">${A.sec('Ayakkabı', y + '.gorunum.ayak', g.ayak, giysi('ayak').slice(1))}${A.renk('Ayakkabı rengi', y + '.gorunum.ayakRenk', g.ayakRenk || '#3b2a1e')}</div>`, 'Giysiler ve renkleri')
      + diger('dg-desen', varlikSec('Üst giysi deseni', y + '.gorunum.desen.ust', (g.desen || {}).ust, 'gorsel') + (g.dis ? varlikSec('Dış giysi deseni', y + '.gorunum.desen.dis', (g.desen || {}).dis, 'gorsel') : '') + (ustTek ? '' : varlikSec('Alt giysi deseni', y + '.gorunum.desen.alt', (g.desen || {}).alt, 'gorsel'))
        + ((g.desen && (g.desen.ust || g.desen.dis || g.desen.alt)) ? A.kaydir('Desen sıklığı', y + '.gorunum.desenTekrar', g.desenTekrar || 3, 1, 8, 1, 'yuzde') : '')
        + varlikSec('Yaka kartı görseli', y + '.gorunum.kart', g.kart, 'gorsel')
        + dizi(dugme('gorsel-yukle', 'Görsel yükle', '', `data-yol="${y}.gorunum.desen.ust"`) + dugme('gorsel-yukle', 'Yaka kartı yükle', '', `data-yol="${y}.gorunum.kart"`), ';margin:-4px 0 8px')
        + `<p class="not">Desen görseli giysinin kumaşı gibi tekrar eder; kurum renkleri, forma deseni ya da logo kullanılabilir. Yaka kartı göğüs hizasında görünür. Gerçek kişilerin yüz fotoğraflarını yüklemeyiniz.</p>`, 'Giysi deseni ve yaka kartı')
      + `<p class="not">Karakterler açık lisanslı (CC0) MakeHuman varlıklarından oluşturulur. Yaş, cinsiyet ve beden ayarları yüzü ve vücudu birlikte değiştirir.</p>`;
  }
  if (g.tip === 'manken') gh += A.renk('Kıyafet rengi', y + '.gorunum.renk', g.renk);
  if (g.tip === 'gorsel') gh += varlikSec('Görsel', y + '.gorunum.gorsel', g.gorsel, 'gorsel') + `${dizi(dugme('gorsel-yukle', 'Görsel yükle', '', `data-yol="${y}.gorunum.gorsel"`), ';margin:-4px 0 8px')}<p class="not">Arka planı saydam, boydan bir kişi görseli kullanınız. Görsel, öğrenciye dönük duran bir pano olarak gösterilir.</p>`;
  if (g.tip === 'glb') gh += varlikSec('3B model', y + '.gorunum.glb', g.glb, 'glb') + `${dizi(dugme('glb-yukle', 'GLB yükle', '', `data-yol="${y}.gorunum.glb"`), ';margin:-4px 0 8px')}<p class="not">MakeHuman ile oluşturulan model Blender üzerinden GLB olarak dışa aktarılabilir. Model boyu otomatik olarak ölçeklenir. Modelde animasyon varsa ilki oynatılır.</p>`;
  if (g.tip !== 'manken') gh += A.renk('Plandaki işaret rengi', y + '.gorunum.renk', g.renk);
  return gh;
}
const satirSay = s => String(s || '').split('\n').filter(x => x.trim()).length;
const ornekSay = x => { const n = satirSay(x.ornek); return n ? VS.t('{n} örnek soru', {n}) : VS.t('Örnek soru yazılmamış'); };
/* Yalnızca tanımada kullanılan cümleler: soru denetiminde bağlanan ve dil modelinin yazdığı, öğrenciye önerilmeyen sorular */
const tanimaAlani = (yol, d) => A.uzun('Yalnızca tanımada kullanılan cümleler (öğrenciye önerilmez)', yol, d || '', 2, 'Kitabı geç getirirsem ne olur?');
const ornekNot = `<p class="not" style="margin-top:-6px">Öğrencinin bunu hangi cümlelerle sorabileceğini yazınız. Ne kadar farklı söyleyiş yazılırsa yazılan soru o kadar doğru algılanır.</p>`;
function karakterKok(c) {
  const y = `k:${c.id}`, ks = c.kisilik, tur = VS.etmenTuru(c), kd = `data-k="${c.id}"`;
  const KIM = 'Kimlik ve görünüm', KON = 'Görüşme', DAV = 'Davranış';
  const l = [];
  l.push({k: 'kimlik', grup: KIM, ad: 'Kimlik', ozet: [VS.t('{n} yaşında', {n: c.yas}), VS.kucukHarf(VS.t(secAd(DURUS, c.durus))), c.disarida ? VS.t('başlangıçta ortamda değil') : ''].filter(Boolean).join(', '),
    ic: () => A.metin('Ad', y + '.ad', c.ad) + A.metin('Rolü', y + '.rol', c.rol, 'Hasta, 58 yaşında')
      + `<div class="iki">${A.sayi('Yaş', y + '.yas', c.yas, 3, 100)}${A.sec('Konuşma dili', y + '.uslup', c.uslup, [['yetiskin', 'Yetişkin'], ['genc', 'Genç']])}</div>`
      + `<div class="iki">${A.sec('Duruş', y + '.durus', c.durus, DURUS, 'data-yeniden')}${A.sec('Ses', y + '.ses', c.ses, VS.SESLER)}</div>`
      + (c.durus === 'yatiyor' ? A.kutu('Gözleri kapalı', y + '.gozKapali', c.gozKapali) + `<p class="not" style="margin-top:-4px">Yatar hâldeki etmen, bulunduğu hücredeki yatak, sedye, muayene ya da ameliyat masasının üzerine yerleştirilir; altında bunlardan biri yoksa yerde yatar. Plandaki ok, başın yönünü gösterir.</p>` : '')
      + (tur === 'muhatap' ? A.uzun('Açılış cümlesi', y + '.acilis', c.acilis, 2) : '')
      + A.kutu('Başlangıçta ortamda değil (bir etkileşimle içeri girer)', y + '.disarida', c.disarida, true)});
  l.push({k: 'gorunum', grup: KIM, ad: 'Görünüm', ozet: VS.t(secAd(GORUNUM_TUR, c.gorunum.tip)), ic: () => gorunumIc(c)});
  l.push({k: 'tur', grup: KIM, ad: 'Etmen türü', ozet: VS.t(VS.ETMEN[tur].ad) + ': ' + VS.kucukHarf(VS.t(ETMEN_KISA[tur])), ic: () => etmenSecici(c)});
  if (tur === 'muhatap') {
    l.push({k: 'konular', grup: KON, ad: 'Konular', ozet: c.konular.length ? VS.t('{n} konu: {l}', {n: c.konular.length, l: say(c.konular, x => x.ad)}) : VS.t('Konu yazılmamış'), bos: 'Bu karakter için henüz konu yazılmamış.',
      once: () => `<p class="not">Konular, karakterin açıkça konuşabildiği başlıklardır. Güven 40'ın altındayken kısa ve temkinli yanıt verir. Yanıt alanlarındaki her satır ayrı bir söyleyiş seçeneğidir; karakter aynı soruya ikinci kez farklı bir söyleyişle yanıt verir.</p><p class="not">Listedeki ilk konu, öğrencinin görüşmeyi açan genel sorusuna ("Bugün sizi buraya getiren nedir?") verilen yanıttır.</p>`,
      ogeler: () => c.konular.map((t, i) => ({k: t.id || 'k' + i, ad: t.ad, baslikYol: `${y}.konular.${i}.ad`, ozet: ornekSay(t) + ', ' + VS.t('{m} yanıt', {m: satirSay(t.acik) + satirSay(t.temkinli)}), uyari: satirSay(t.acik) ? '' : VS.t('Yanıt yazılmamış'),
        ic: () => `${A.metin('Konu', `${y}.konular.${i}.ad`, t.ad)}${A.uzun('Örnek sorular (isteğe bağlı, her satıra bir)', `${y}.konular.${i}.ornek`, t.ornek || '', 3, 'Ne iş yapıyorsunuz?')}${ornekNot}
    ${A.uzun('Güven yeterliyken yanıtı', `${y}.konular.${i}.acik`, t.acik, 3)}${A.uzun('Güven düşükken yanıtı', `${y}.konular.${i}.temkinli`, t.temkinli, 2)}
    ${diger('dg-konu', A.metin('Anahtar sözcükler', `${y}.konular.${i}.anahtar`, t.anahtar, 'iş, çalış, vardiya') + tanimaAlani(`${y}.konular.${i}.tanima`, t.tanima) + A.kutu('Her seferinde yanıtlansın (ör. talimatlar ve doğrulamalar)', `${y}.konular.${i}.tekrarli`, !!t.tekrarli))}
    ${dugme('konu-sil', 'Konuyu sil', 'tehlike', `${kd} data-i="${i}"`)}`})),
      son: () => dizi(dugme('konu-ekle', 'Konu ekle', '', kd))});
    const ipuclari = v().nesneler.filter(n => n.ipucu && n.ipucu.acik);
    /* Danışmanlık ve oryantasyonda bilgiler sır değildir; öğrenci doğru soruyu sorarak öğrenir */
    const kend = v().meta.konum === 'kendisi';
    l.push({k: 'bilgiler', grup: KON, ad: kend ? 'Öğrenilecek bilgiler' : 'Gizli bilgiler', ozet: c.bilgiler.length ? VS.t(kend ? '{n} bilgi: {l}' : '{n} gizli bilgi: {l}', {n: c.bilgiler.length, l: say(c.bilgiler, x => x.baslik)}) : VS.t(kend ? 'Bilgi yok' : 'Gizli bilgi yok'), bos: kend ? 'Bu karakterden öğrenilecek bir bilgi tanımlanmamış.' : 'Bu karakterin sakladığı bir bilgi tanımlanmamış.',
      once: () => kend ? `<p class="not">Öğrenilecek bilgi, öğrencinin doğru soruyu sorarak karakterden öğreneceği bilgidir. Güven eşiğe ulaşmadan karakter kısa ve kaçamak bir yanıt verir; bu yüzden sır olmayan bilgilerin eşiğini karakterin başlangıç güveninin altında tutunuz.</p>` : `<p class="not">Gizli bilgi, öğrencinin görüşmede açığa çıkarması beklenen bilgidir. Güven eşiğe ulaşmadan karakter kaçamak yanıt verir. Bağlı ipucunu bulmak ve görüşmede ona değinmek eşiği 10'ar puan düşürür.</p>`,
      ogeler: () => c.bilgiler.map((b, i) => ({k: b.id || 'b' + i, ad: b.baslik, baslikYol: `${y}.bilgiler.${i}.baslik`, ozet: ornekSay(b) + ', ' + VS.kucukHarf(VS.t('Açılma eşiği {e}', {e: b.esik})), uyari: !satirSay(b.acilis) ? VS.t('Açıldığında söyleyeceği söz yazılmamış') : kend && Number(b.esik) > Number((c.kisilik || {}).guven) ? VS.t('Açılma eşiği başlangıç güveninden yüksek') : '',
        ic: () => {
          const bag = ipuclari.length ? `<div class="alan"><span>Bağlı ipuçları</span><div class="ipucu-bag">${ipuclari.map(n => `<label class="secim"><input type="checkbox" data-islem="ipucu-bag" ${kd} data-i="${i}" data-n="${n.id}"${(b.ipucu || []).includes(n.id) ? ' checked' : ''}> ${esc(n.ipucu.baslik || VS.tur(n.tip).ad)}</label>`).join('')}</div></div>` : '<p class="not">Ortamda ipucu olarak işaretlenmiş nesne yok.</p>';
          return `${A.metin('Başlık', `${y}.bilgiler.${i}.baslik`, b.baslik)}${A.uzun('Örnek sorular (isteğe bağlı, her satıra bir)', `${y}.bilgiler.${i}.ornek`, b.ornek || '', 3, 'Ağrınız için neler yapıyorsunuz?')}${ornekNot}
    ${A.uzun('Açıldığında söyledikleri', `${y}.bilgiler.${i}.acilis`, b.acilis, 3)}${A.uzun('Güven yetersizken kaçamak yanıtı', `${y}.bilgiler.${i}.kacamak`, b.kacamak, 2)}
    ${A.kaydir('Açılma eşiği (gereken güven)', `${y}.bilgiler.${i}.esik`, b.esik, 0, 100, 1)}${kend && Number(b.esik) > Number((c.kisilik || {}).guven) ? `<p class="uyari">${esc(VS.t('Eşik, karakterin başlangıç güveninden ({g}) yüksektir. Öğrenci doğru soruyu ilk sorduğunda bu bilgiyi öğrenemez.', {g: c.kisilik.guven}))}</p>` : ''}
    ${diger('dg-bilgi', A.metin('Anahtar sözcükler', `${y}.bilgiler.${i}.anahtar`, b.anahtar, 'ilaç, ağrı kesici, kutu') + tanimaAlani(`${y}.bilgiler.${i}.tanima`, b.tanima)
      + A.uzun('İma (isteğe bağlı)', `${y}.bilgiler.${i}.ima`, b.ima, 2, 'Güven eşiğe yaklaşınca açık uçlu sorulara verilen ipucu cümlesi')
      + A.uzun('Yeniden sorulunca eklediği ayrıntı (isteğe bağlı)', `${y}.bilgiler.${i}.devam`, b.devam || '', 2)
      + bag + A.kutu('Güven yükselince kendiliğinden anlatabilir', `${y}.bilgiler.${i}.kendiliginden`, b.kendiliginden))}
    ${dugme('bilgi-sil', kend ? 'Bilgiyi sil' : 'Gizli bilgiyi sil', 'tehlike', `${kd} data-i="${i}"`)}`;
        }})),
      son: () => dizi(dugme('bilgi-ekle', kend ? 'Bilgi ekle' : 'Gizli bilgi ekle', '', kd))});
    if (VS.panelEk) l.push(Object.assign({grup: KON}, VS.panelEk.cumleBolumu(c)), Object.assign({grup: KON}, VS.panelEk.tepkiBolumu(c)));
    l.push({k: 'araya', grup: KON, ad: 'Araya girme', ozet: c.araya.length ? VS.t('{n} kural', {n: c.araya.length}) : VS.t('Kural yok'), bos: 'Araya girme kuralı yazılmamış.',
      once: () => `<p class="not">Öğrenci başka bir karakterle konuşurken bu sözcükleri kullanırsa ${esc(c.ad)} araya girer. Etki, öğrencinin o sırada konuştuğu karaktere uygulanır.</p>`,
      ogeler: () => c.araya.map((a, i) => ({k: a.id || 'a' + i, ad: a.anahtar || VS.t('{n}. kural', {n: i + 1}), ozet: a.soz, baslikYol: `${y}.araya.${i}.anahtar`, ic: () => `${A.metin('Tetikleyen sözcükler', `${y}.araya.${i}.anahtar`, a.anahtar)}${A.uzun('Araya girerken söylediği', `${y}.araya.${i}.soz`, a.soz, 2)}
    <div class="iki">${A.kaydir('Güvene etkisi', `${y}.araya.${i}.etki.guven`, (a.etki || {}).guven || 0, -20, 20, 1, 'isaret')}${A.kaydir('Gerginliğe etkisi', `${y}.araya.${i}.etki.gerginlik`, (a.etki || {}).gerginlik || 0, -20, 20, 1, 'isaret')}</div>
    ${dugme('araya-sil', 'Kuralı sil', 'tehlike', `${kd} data-i="${i}"`)}`})),
      son: () => dizi(dugme('araya-ekle', 'Kural ekle', '', kd))});
    if (VS.hazirla && VS.hazirla.modelVar()) l.push({k: '_yz', grup: KON, ham: () => `<button type="button" class="oz-satir oz-yz" data-islem="zenginlestir" ${kd}>${YZ_IM}<span class="oz-metin"><b>Dil modelinden öneri al</b><small>Yeni konular ve söyleyiş seçenekleri önerilir; yalnızca onayladıklarınız karaktere eklenir.</small></span></button>`});
  }
  if (tur === 'edilgen') l.push(Object.assign({grup: DAV}, eylemBolumu(c)));
  if (tur === 'rehber') l.push(Object.assign({grup: DAV}, rehberBolumu(c)));
  if (tur === 'tanik') l.push(Object.assign({grup: DAV}, etkilenmeBolumu(c)));
  const durum = VS.t('Güven {g}, gerginlik {r}', {g: ks.guven, r: ks.gerginlik});
  if (tur === 'tanik') l.push({k: 'kisilik', grup: DAV, ad: 'Başlangıç durumu', ozet: durum, ic: () => A.kaydir('Başlangıç güveni', y + '.kisilik.guven', ks.guven, 0, 100, 1)
    + A.kaydir('Başlangıç gerginliği', y + '.kisilik.gerginlik', ks.gerginlik, 0, 100, 1)
    + `<p class="not">Tanığın hâli ortamdaki etiketinde ve raporda görünür. Etkileşim akışında “Güven bir düzeyi geçtiğinde” ya da “Gerginlik bir düzeyi geçtiğinde” tetikleriyle tanığa tepki verdirilebilir.</p>`});
  if (tur === 'muhatap') l.push({k: 'kisilik', grup: DAV, ad: 'Kişilik ve başlangıç durumu', ozet: durum, ic: () => A.kaydir('Başlangıç güveni', y + '.kisilik.guven', ks.guven, 0, 100, 1)
    + A.kaydir('Başlangıç gerginliği', y + '.kisilik.gerginlik', ks.gerginlik, 0, 100, 1)
    + A.kaydir('Yargıya duyarlılık', y + '.kisilik.hassasiyet', ks.hassasiyet, 0.5, 2, 0.1, 'kat')
    + A.kaydir('Savunmacılık', y + '.kisilik.savunma', ks.savunma, 0.5, 2, 0.1, 'kat')
    + `<p class="not">Yargıya duyarlılık, yargılayıcı ve suçlayıcı ifadelerin etkisini; savunmacılık, kapalı ve art arda sorulan soruların etkisini çarpar.</p>`
    + A.kutu('Teknik terimleri anlar (meslektaş)', y + '.meslektas', !!c.meslektas)
    + `<p class="not" style="margin-top:-6px">Hekim, hemşire ya da öğretim üyesi gibi meslektaşlar teknik terimlere olumsuz tepki vermez.</p>`});
  const gosterge = VS.panelEk ? VS.panelEk.gostergeBolumu(c) : null;
  if (gosterge) l.push(Object.assign({grup: DAV}, gosterge));
  const ilgili = VS.akisDuzen ? VS.akisDuzen.ilgili('k:' + c.id).length : 0;
  l.push({k: 'etkilesim', grup: DAV, ad: 'Etkileşimler', ozet: ilgili ? VS.t('{n} etkileşim', {n: ilgili}) : VS.t('Etkileşim yok'), ic: () => ilgiliEtkilesimler('k:' + c.id, 'Bu karakterin yer aldığı etkileşimler. Karakterin içeri girmesi, yürümesi, belge vermesi ya da gösterilen kanıta tepkisi Akış görünümünde tanımlanır.')});
  return {k: 'k:' + c.id, ad: c.ad, icerik: true, ust: {ad: 'Karakterler', git: '@kisiler'},
    bas: basHtml(c.ad, c.rol, true, secArac(), `<span class="yuz" style="background:${esc(c.gorunum.renk)}" aria-hidden="true">${esc((c.ad || '?').charAt(0).toLocaleUpperCase('tr-TR'))}</span>`), bolumler: l};
}
function etkilenmeBolumu(c) {
  const y = `k:${c.id}`, kaynaklar = v().karakterler.filter(k => k.id !== c.id && ['muhatap', 'tanik'].includes(VS.etmenTuru(k))).map(k => [k.id, k.ad]);
  const adi = id => (kaynaklar.find(k => k[0] === id) || [, ''])[1], l = c.etkilenme || [];
  return {k: 'etkilenme', ad: 'Etkilenme bağları', ozet: l.length ? VS.t('{n} bağ: {l}', {n: l.length, l: say(l, e => adi(e.kaynak))}) : VS.t('Bağ yok'), bos: 'Etkilenme bağı tanımlanmamış.',
    once: () => `<p class="not">Kaynak etmenin güveni ya da gerginliği değiştiğinde değişimin seçilen oranı ${esc(c.ad)} için de uygulanır. Ters yönde bağ, örneğin kaynak sakinleştikçe tanığın gerginleşmesini sağlar. Tanıklar zincir hâlinde birbirini de etkileyebilir.</p>`,
    ogeler: () => l.map((e, i) => ({k: 'e' + i, ad: adi(e.kaynak) || VS.t('{n}. bağ', {n: i + 1}), ozet: VS.yuzde(e.oran) + ', ' + VS.kucukHarf(VS.t(e.yon === 'ters' ? 'Ters yönde' : 'Aynı yönde')), ic: () => `${A.sec('Etkilendiği etmen', `${y}.etkilenme.${i}.kaynak`, e.kaynak, kaynaklar.length ? kaynaklar : [['', 'Uygun etmen yok']])}
    <div class="iki">${A.kaydir('Etkilenme oranı', `${y}.etkilenme.${i}.oran`, e.oran, 0, 100, 5)}${A.sec('Yön', `${y}.etkilenme.${i}.yon`, e.yon, [['ayni', 'Aynı yönde'], ['ters', 'Ters yönde']])}</div>
    ${dugme('etkilenme-sil', 'Bağı sil', 'tehlike', `data-k="${c.id}" data-i="${i}"`)}`})),
    son: () => kaynaklar.length ? dizi(dugme('etkilenme-ekle', 'Bağ ekle', '', `data-k="${c.id}"`)) : '<p class="not">Bağ kurmak için olaya muhatap ya da başka bir tanık etmen ekleyiniz.</p>'};
}
function eylemBolumu(c) {
  const y = `k:${c.id}`, l = c.eylemler || [];
  const hazir = () => `<div class="iki"><label class="alan"><span>Hazır eylem seti</span><select id="eylem-seti"><option value="">Seçiniz</option>${Object.entries(VS.EYLEM_SETI).map(([k, x]) => `<option value="${k}">${esc(x.ad)}</option>`).join('')}</select></label><div class="alan"><span>&nbsp;</span>${dugme('eylem-seti', 'Ekle', '', `data-k="${c.id}"`)}</div></div>`;
  return {k: 'eylemler', ad: 'Eylemler', ozet: l.length ? VS.t('{n} eylem: {l}', {n: l.length, l: say(l, e => e.ad)}) : VS.t('Eylem yok'), bos: 'Eylem tanımlanmamış.',
    once: () => `<p class="not">Öğrenci ${esc(c.ad)} ile etkileşime geçtiğinde bu eylemlerden birini seçer. Beklenen adımlar sıra numarasına göre değerlendirilir; kaçınılması gereken bir eylem uygulanırsa puan düşer. ${esc(c.ad)} dönüt vermez; sonuç raporda görünür.</p>`,
    ogeler: () => l.map((e, i) => ({k: e.id || 'y' + i, ad: e.ad, baslikYol: `${y}.eylemler.${i}.ad`, ozet: VS.t(secAd(VS.EYLEM_TUR, e.tur)) + (e.tur === 'beklenen' && e.sira ? ', ' + VS.t('{n}. sıra', {n: e.sira}) : ''), ic: () => `${A.metin('Eylem', `${y}.eylemler.${i}.ad`, e.ad, 'Nabzın değerlendirilmesi')}
    <div class="iki">${A.sec('Türü', `${y}.eylemler.${i}.tur`, e.tur, VS.EYLEM_TUR, 'data-yeniden')}${e.tur === 'beklenen' ? A.sayi('Beklenen sıra', `${y}.eylemler.${i}.sira`, e.sira ?? '', 1, 50) : '<span></span>'}</div>
    ${A.uzun('Raporda görünecek açıklama (isteğe bağlı)', `${y}.eylemler.${i}.aciklama`, e.aciklama || '', 2)}
    ${dugme('eylem-sil', 'Eylemi sil', 'tehlike', `data-k="${c.id}" data-i="${i}"`)}`})),
    son: () => dizi(dugme('eylem-ekle', 'Eylem ekle', '', `data-k="${c.id}"`), ';margin-bottom:10px') + hazir() + (l.length ? `<p class="not">Bir eylemin ortamda sonucu olması isteniyorsa (monitörde değerin görünmesi, bir karakterin tepki vermesi gibi) Akış görünümünde “Edilgen etmene eylem uygulandığında” tetiği kullanılır.</p>` : '')};
}
function rehberBolumu(c) {
  const y = `k:${c.id}`, R = c.rehber || {}, l = R.ipuclari || [];
  return {k: 'rehberlik', ad: 'Rehberlik', ozet: VS.t('{n} ipucu', {n: l.length}),
    once: () => A.uzun('Yönerge (olay başlarken söylenir)', y + '.rehber.yonerge', R.yonerge || '', 3, 'Hastayı değerlendiriniz; gerekirse benden ipucu isteyebilirsiniz.')
      + A.kaydir('İpucu başına puan kesintisi', y + '.rehber.ceza', Number(R.ceza) || 0, 0, 20, 1)
      + `<div class="baslik">${esc(VS.t('İpuçları ({n})', {n: l.length}))}</div><p class="not">Öğrenci ipucu istediğinde sıradaki ipucu verilir. İlk ipucunu genel, sonrakileri giderek belirgin yazmanız önerilir.</p>`,
    ogeler: () => l.map((t, i) => ({k: 'i' + i, ad: VS.t('{n}. ipucu', {n: i + 1}), ozet: t, ic: () => A.uzun((i + 1) + '. ipucu', `${y}.rehber.ipuclari.${i}`, t, 3) + dugme('rehber-ipucu-sil', 'İpucunu sil', 'tehlike', `data-k="${c.id}" data-i="${i}"`)})),
    son: () => dizi(dugme('rehber-ipucu-ekle', 'İpucu ekle', '', `data-k="${c.id}"`), ';margin-bottom:10px')};
}
function listeOzeti(c) {
  const t = VS.etmenTuru(c), ad = VS.t(VS.ETMEN[t].ad);
  if (t === 'edilgen') return VS.t('{ad}, {n} eylem', {ad, n: (c.eylemler || []).length});
  if (t === 'rehber') return VS.t('{ad}, {n} ipucu', {ad, n: ((c.rehber || {}).ipuclari || []).length});
  if (t === 'tanik') return VS.t('{ad}, {n} etkilenme bağı', {ad, n: (c.etkilenme || []).length});
  return VS.t('{ad}, {n} gizli bilgi', {ad, n: c.bilgiler.length});
}
function kisilerKok() {
  const sec = VS.st.sec;
  const l = v().karakterler.map(c => `<button class="satir" data-islem="karakter-sec" data-id="${c.id}" aria-current="${!!(sec && sec.tur === 'k' && sec.id === c.id)}"><span class="yuz" style="background:${esc(c.gorunum.renk)}">${esc((c.ad || '?').charAt(0).toLocaleUpperCase('tr-TR'))}</span><span><span translate="no">${esc(c.ad)}</span><small translate="no">${esc(c.rol)}</small><small class="etmen-yazi t-${VS.etmenTuru(c)}">${esc(listeOzeti(c))}</small></span></button>`).join('');
  return {k: 'kisiler', ad: 'Karakterler', bolumler: [], hizli: `<div class="liste">${l || '<p class="not">Olayda henüz karakter yok.</p>'}</div>
    ${dizi(dugme('karakter-ekle', 'Karakter ekle', 'ana'))}
    <p class="not">Karakter eklendikten sonra plan üzerinde sürükleyerek yerleştirilir. Ayarlarını görmek için listeden seçiniz.</p>`};
}

/* ---------- Olay ---------- */
const YZ_IM = '<svg class="oz-yz-im" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/></svg>';
/* Olayın kurulma adımları: tamamlananlar işaretlenir, eksik olan adım ilgili sayfayı açar */
function hazirlik() {
  const V = v(), m = V.meta, muh = V.karakterler.filter(k => VS.etmenTuru(k) === 'muhatap'), n = V.nesneler.filter(x => !VS.aciklikMi(x.tip)).length;
  const yanlis = VS.soru && VS.soru.yanlis ? VS.soru.yanlis().length : 0;
  const eksik = muh.find(k => !(k.konular || []).some(x => satirSay(x.acik))), hedefli = V.karakterler.find(k => (k.bilgiler || []).length || (k.eylemler || []).length), ilk = muh[0] || V.karakterler[0];
  return [
    ['ortam', 'Ortam', n > 0, n ? VS.t('{n} nesne yerleştirildi.', {n}) : VS.t('Katalogdan bir ortam şablonu seçiniz ya da nesne ekleyiniz.'), 'katalog'],
    ['kisi', 'Karakterler', V.karakterler.length > 0, V.karakterler.length ? VS.t('{n} karakter eklendi.', {n: V.karakterler.length}) : VS.t('Öğrencinin karşılaşacağı en az bir kişi ekleyiniz.'), 'kisiler'],
    ['konusma', 'Görüşme', V.karakterler.length > 0 && !eksik, eksik ? VS.t('{ad} için konu ve yanıt yazınız.', {ad: eksik.ad}) : V.karakterler.length ? VS.t('Karakterlerin konuları ve yanıtları yazıldı.') : VS.t('Karakterlerin konuşacağı konuları ve yanıtlarını yazınız.'), eksik ? 'k:' + eksik.id + '/konular' : ilk ? 'k:' + ilk.id + (muh[0] ? '/konular' : '') : 'kisiler'],
    ['hedef', 'Hedefler', !!hedefli || (m.gorevler || []).length > 0, hedefli || (m.gorevler || []).length ? VS.t('Öğrencinin ulaşacağı bilgi, görev ya da eylemler tanımlandı.') : VS.t('Öğrencinin ortaya çıkaracağı bir gizli bilgi, görev ya da eylem ekleyiniz.'), m.degerlendirme === 'gorev' ? 'olay/gorevler' : ilk ? 'k:' + ilk.id + (muh[0] ? '/bilgiler' : '') : 'kisiler'],
    ['brifing', 'Brifing', !!String(m.brifing || '').trim(), String(m.brifing || '').trim() ? VS.t('Öğrencinin başlangıçta göreceği metin yazıldı.') : VS.t('Öğrencinin başlangıçta göreceği metni ve olayın adını yazınız.'), 'olay/bilgi'],
    ['deneme', 'Deneme', VS.st.denendi === V.kimlik && !yanlis, yanlis ? VS.t('{n} soru yanlış yere ulaştı. Test sekmesinde doğru yere bağlayınız.', {n: yanlis}) : VS.st.denendi === V.kimlik ? VS.t('Olay denendi.') : VS.t('Soruların doğru algılandığını denetleyiniz, sonra olayı oynayınız.'), yanlis ? 'test/soru' : 'test']
  ];
}
function hazirlikKarti() {
  const l = hazirlik(), n = l.filter(x => x[2]).length, sira = l.findIndex(x => !x[2]);
  if (n === l.length) return `<p class="oz-tamam">${VS.t('Olay oynatılmaya hazırdır.')}</p>`;
  return `<section class="oz-adimlar" aria-label="Olayın hazırlık adımları"><h4>Hazırlık adımları <span translate="no">${n} / ${l.length}</span></h4><ol>${l.map(([k, ad, tamam, not, git], i) => `<li class="${tamam ? 'tamam' : i === sira ? 'sira' : ''}"><button type="button" data-islem="hazirlik-git" data-git-yer="${esc(git)}"><i aria-hidden="true">${tamam ? '✓' : i + 1}</i><span><b>${ad}</b><small translate="no">${esc(not)}</small></span></button></li>`).join('')}</ol></section>`;
}
function olayKok() {
  const m = v().meta, yz = m.yz, ys = yz && yz.sayac || {};
  VS.olayTuruDuzelt(m); olcekDuzelt(m);
  const kayit = yz ? `<div class="yz-kayit">${YZ_IM}<div><b>Hazırlama kaydı.</b> ${esc(VS.t('Senaryo ve diyaloglar {k} desteğiyle hazırlanmıştır. Onaylanan öğe: {a}, düzenlenen: {b}, çıkarılan: {c}.', {k: VS.kaynakAdi(yz.kaynak, yz.model), a: ys.onay || 0, b: ys.duzen || 0, c: ys.red || 0}))}${yz.tarih ? ' ' + esc(VS.t('Tarih: {t}.', {t: new Date(yz.tarih).toLocaleDateString(VS.yerel())})) : ''}</div></div>` : '';
  const TAN = 'Tanım', OGR = 'Öğrenme ve değerlendirme', OYN = 'Oynatma', T = VS.OLAY_TURU[m.tur], p = VS.platformDuzelt(m.platform);
  const l = [];
  l.push({k: 'bilgi', grup: TAN, ad: 'Olay bilgileri', ozet: [m.alan, VS.t('{n} dakika', {n: m.sureDk}), (VS.DILLER[VS.olayDili(v())] || {}).ad].filter(Boolean).join(', '), uyari: String(m.brifing || '').trim() ? '' : VS.t('Brifing yazılmamış'),
    ic: () => `${A.metin('Olay adı', 'meta.ad', m.ad)}
    <div class="iki">${A.metin('Alan', 'meta.alan', m.alan, 'Tıp, sosyal hizmet, mühendislik')}${m.konum === 'kendisi' ? '<div class="alan"><span>Öğrencinin konumu</span><p class="not" style="margin:0">Kendisi olarak katılır.</p></div>' : A.metin('Öğrencinin rolü', 'meta.ogrenciRolu', m.ogrenciRolu)}</div>
    ${A.uzun('Brifing (öğrenciye başlangıçta gösterilir)', 'meta.brifing', m.brifing, 5)}
    <div class="iki"><label class="alan"><span>Olayın dili</span><select data-yol="meta.dil">${VS.dilSecenekleri(VS.olayDili(v()))}</select></label>${A.sayi('Süre (dakika)', 'meta.sureDk', m.sureDk, 3, 120)}</div>
    <p class="not" style="margin-top:-6px">Öğrenci olayı, hazır cümle önerilerini ve raporunu bu dilde görür; ifadeleri bu dilin kurallarıyla kodlanır. Karakter metinlerini ve anahtar sözcükleri aynı dilde yazınız.</p>
    <p class="not" style="margin-top:-6px">${esc(VS.olayDiliNotu())}</p>
    ${A.uzun('Kaçınılması gereken teknik terimler', 'meta.jargon', m.jargon, 2, 'anamnez, etiyoloji')}
    <p class="not" style="margin-top:-6px">Öğrenci bu terimleri kullanırsa karakter anlamadığını söyler ve iletişim puanı düşer.</p>`});
  l.push({k: 'tur', grup: TAN, ad: 'Olay türü ve erişim', ozet: [VS.t(T.ad), VS.kucukHarf(VS.t(VS.DEGERLENDIRME[m.degerlendirme] || '')), VS.kucukHarf(VS.t(m.erisim === 'acik' ? 'Açık katalogda' : 'Derste atanır'))].join(', '), ic: () => olayTuruIc(m)});
  if (m.degerlendirme === 'gorev') l.push(Object.assign({grup: OGR}, gorevBolumu(m)));
  if (VS.pedagoji && VS.pedagoji.uygun(v())) l.push(Object.assign({grup: OGR}, VS.pedagoji.panelBolum(v(), A, dugme, diger)));
  if (VS.panelEk) { const o = VS.panelEk.olayOzeti(); if (o) l.push(Object.assign({grup: OGR}, o)); }
  l.push(Object.assign({grup: OGR}, olcekBolumu(m)));
  if (m.degerlendirme === 'puanli') l.push({k: 'agirlik', grup: OGR, ad: 'Puan ağırlıkları', ozet: VS.t('Bilgi {b}, ipucu {i}', {b: m.agirlik.bilgi, i: m.agirlik.ipucu}), ic: () => AGIRLIK_IC(m)});
  l.push({k: 'cihaz', grup: OYN, ad: 'Kullanım biçimleri', ozet: [['masaustu', 'Masaüstü'], ['mobil', 'Telefon ve tablet'], ['vr', 'Sanal gerçeklik']].filter(([k]) => p[k]).map(([, a]) => VS.t(a)).join(', '), ic: () => platformAyar(m)});
  l.push({k: 'gorusme', grup: OYN, ad: 'Görüşme sırasında', ozet: VS.t(m.gostergeler ? 'Göstergeler açık' : 'Göstergeler kapalı') + ', ' + VS.kucukHarf(VS.t(m.oneriKademe === 'acik' ? 'Hazır cümleler görüşme boyunca açık' : 'Hazır cümleler kademeli')), ic: () => gorusmeIc(m)});
  l.push({k: 'motor', grup: OYN, ad: 'Yapay zekâ motoru nasıl çalışır?', ic: () => MOTOR_NOT});
  return {k: 'olay', ad: m.ad, icerik: true, alt: '', bas: basHtml(m.ad || VS.t('Adsız olay'), VS.t(T.ad), true), hizli: m.ornek ? '' : hazirlikKarti(), bolumler: l, son: kayit};
}
const AGIRLIK_IC = m => `${A.kaydir('Açığa çıkan bilgiler', 'meta.agirlik.bilgi', m.agirlik.bilgi, 0, 100, 5)}${A.kaydir('Bulunan ipuçları', 'meta.agirlik.ipucu', m.agirlik.ipucu, 0, 100, 5)}${m.konum === 'kendisi' ? '' : A.kaydir('İletişim becerisi', 'meta.agirlik.iletisim', m.agirlik.iletisim, 0, 100, 5)}${(() => { const et = v().karakterler.some(c => VS.etmenTuru(c) === 'edilgen'), nes = (v().nesneler || []).some(n => { const o = (v().ozelNesneler || []).find(x => x.id === n.tip); return o && ((o.etkilesim || {}).eylemler || []).some(e => e.beklenen); }); return et || nes ? A.kaydir(et && nes ? 'Uygulama (edilgen etmenler ve nesneler)' : et ? 'Uygulama (edilgen etmenler)' : 'Uygulama (nesne eylemleri)', 'meta.agirlik.uygulama', m.agirlik.uygulama ?? 30, 0, 100, 5) : ''; })()}${v().karakterler.some(c => (c.gostergeler || []).some(g => Number.isFinite(Number(g.hedef ?? NaN)))) ? A.kaydir('Gösterge hedefleri', 'meta.agirlik.gosterge', m.agirlik.gosterge ?? 20, 0, 100, 5) : ''}
    <p class="not">Olayda bulunmayan bileşenler toplam puana girmez. Rehberden alınan ipuçlarının kesintisi toplamdan düşülür.</p>`;
const gorusmeIc = m => `${A.kutu('Karakterin durum göstergelerini göster (güven, gerginlik ve karaktere özgü göstergeler)', 'meta.gostergeler', m.gostergeler)}
    <p class="not">Göstergeler kapalıyken öğrenci karakterin durumunu yalnızca beden dili satırlarından anlar.</p>
    ${A.kutu('Karakterler, kendileriyle ilgili nesnelerle ilgilenildiğini fark etsin', 'meta.farkEt', m.farkEt !== false)}
    ${A.sec('Hazır cümle desteği', 'meta.oneriKademe', m.oneriKademe === 'acik' ? 'acik' : 'kademeli', [['kademeli', 'Öğrenci zorlandıkça kademeli olarak'], ['acik', 'Görüşme boyunca bütünüyle']])}
    <p class="not">Kademeli destekte öğrenci önce kendi cümlesini kurar. Zorlandığında sırasıyla bir strateji ipucu, iki örnek cümle ve bütün öneriler görünür. Öğrenci kendi cümleleriyle ilerledikçe destek geri çekilir. Yalnızca hazır cümlelerle konuşulan cihazlarda (ör. sanal gerçeklik gözlüğü) öğrenci önce biri kaçınılması gereken bir söz olan üç seçenek görür; zorlandıkça strateji ipucu ve daha fazla seçenek açılır.</p>
    ${A.sec('Dil modeli desteği', 'meta.llmYorum', ['kapali', 'her'].includes(m.llmYorum) ? m.llmYorum : 'belirsiz', [['belirsiz', 'Motor cümleyi tanıyamadığında'], ['her', 'Yazılan her cümlede'], ['kapali', 'Kapalı (yalnızca motor)']])}
    <p class="not">Öğrencinin yazdığı cümleyi kural tabanlı motor açıkça tanıyamadığında, dil modeli cümlenin karakterin hangi konusuna, gizli bilgisine ya da hazır cümlesine yöneldiğini ve iletişim türünü seçer. Karakterin yanıtını, güven ve gerginlik değerlerini yine motor belirler. Model birkaç saniye içinde yanıt vermezse görüşme motorla sürer. Yazılan her cümlede kullanılan destek daha isabetlidir, ancak yanıtları yavaşlatır ve sunucuyu daha çok yükler. Öğrenci desteği görüşme panelinden kapatabilir.</p>`;
const MOTOR_NOT = `<p class="not">Motor cihazda çalışır. Öğrencinin her ifadesi önce davranış kodlarına ayrılır: açık ya da kapalı soru, empati ve yansıtma, yargı, erken tavsiye, gizlilik güvencesi, teknik terim gibi. Her kodun karakterin güven ve gerginlik düzeyine belirli bir etkisi vardır ve bu etki karakterin kişilik çarpanlarıyla ölçeklenir. Gizli bilgi, yalnızca güven eşiğe ulaştığında açılır. Aksi durumda karakter kaçamak yanıt verir. Bu yapı her yanıtın gerekçesini açıklanabilir kılar ve raporda tur tur gösterilir.</p>
    <p class="not">Yazılan ifade, karakterin konuları ve gizli bilgileriyle anahtar sözcük kökleri, örnek sorular, hazır cümleler ve başlıklar üzerinden karşılaştırılır. Yalnızca bir başlıkta geçen sözcükler, birçok başlıkta geçen sözcüklerden daha çok ağırlık taşır. Dil modeli desteği açıksa model, motorun emin olmadığı cümlenin hangi konuya ya da bilgiye yöneldiğini ve iletişim türünü seçer; karakterin yanıtını ve puanları yine motor belirler.</p>`;
/* Olay türü, öğrencinin konumu, değerlendirme, erişim ve gizlilik */
function olayTuruIc(m) {
  const OT = VS.OLAY_TURU, T = OT[m.tur];
  const cip = Object.entries(OT).map(([k, x]) => `<button type="button" role="radio" aria-checked="${m.tur === k}" data-islem="olay-tur" data-t="${k}">${esc(x.ad)}</button>`).join('');
  return `<div class="olay-tur" role="radiogroup" aria-label="Olay türü">${cip}</div><p class="not" style="margin:6px 0 12px">${esc(T.aciklama)}</p>`
    + (T.alt.length ? A.sec('Alt tür', 'meta.altTur', m.altTur, T.alt) : '')
    + `<div class="iki">${A.sec('Öğrencinin konumu', 'meta.konum', m.konum, [['uzman', 'Meslek rolünde'], ['kendisi', 'Kendisi olarak']], 'data-yeniden')}${A.sec('Değerlendirme', 'meta.degerlendirme', m.degerlendirme, Object.entries(VS.DEGERLENDIRME), 'data-yeniden')}</div>`
    + `<div class="iki">${A.sec('Erişim', 'meta.erisim', m.erisim, [['ders', 'Derste atanır'], ['acik', 'Açık katalogda']], 'data-yeniden')}${A.sec('Rapor gizliliği', 'meta.gizlilik', m.gizlilik, [['paylasilir', 'Paylaşılır'], ['ozet', 'Yalnızca özet'], ['ogrencide', 'Öğrencide kalır']], 'data-yeniden')}</div>`
    + `<p class="not" style="margin-top:-4px">${esc(VS.GIZLILIK[m.gizlilik])}.${m.erisim === 'acik' ? ' Açık katalogdaki olaylar yönetici onayından sonra bütün öğrencilere görünür; sunucuda Olaylarım bölümünden yayımlama isteği gönderilir.' : ''}</p>`;
}
function gorevBolumu(m) {
  const l = m.gorevler || [];
  const hedefAdi = g => { const k = g.kosul || {}; return (VS.gorevSecenek(v(), k.tur).find(x => x[0] === k.ref) || [, ''])[1]; };
  return {k: 'gorevler', ad: 'Görev listesi', ozet: l.length ? VS.t('{n} görev: {l}', {n: l.length, l: say(l, g => g.ad)}) : VS.t('Görev yok'), bos: 'Görev tanımlanmamış.',
    once: () => `<p class="not">Görevler oyunda ekranın sol üst köşesinde görünür ve koşulu sağlandığında kendiliğinden işaretlenir. Toplam puan, tamamlanan görevlerin oranıdır.</p>`,
    ogeler: () => l.map((g, i) => { const k = g.kosul || {}, se = VS.gorevSecenek(v(), k.tur); return {k: g.id || 'g' + i, ad: g.ad, baslikYol: `meta.gorevler.${i}.ad`, ozet: VS.t(VS.GOREV_KOSUL[k.tur] || '') + (hedefAdi(g) ? ': ' + hedefAdi(g) : ''), uyari: hedefAdi(g) ? '' : VS.t('Hedefi seçilmemiş'),
      ic: () => `${A.metin((i + 1) + '. görev', `meta.gorevler.${i}.ad`, g.ad)}
        ${A.sec('Tamamlanma koşulu', `meta.gorevler.${i}.kosul.tur`, k.tur, Object.entries(VS.GOREV_KOSUL), 'data-yeniden')}${A.sec('Hedef', `meta.gorevler.${i}.kosul.ref`, k.ref, se.length ? se : [['', 'Uygun öğe yok']])}
        ${dugme('gorev-sil', 'Görevi sil', 'tehlike', `data-i="${i}"`)}`}; }),
    son: () => dizi(dugme('gorev-ekle', 'Görev ekle') + dugme('gorev-uret', 'Olaydan üret'))};
}

/* ---------- Olaya özgü ölçekler ----------
   Güven ve gerginliğin yanında olayın kendi hedefini izleyen ölçekler. Şablonlar literatüre dayanır; öğe etkileri olaydaki
   gizli bilgi, konu, eylem ve ipuçlarına göre dağıtılır, davranış kodlarının etkisi şablonda tanımlıdır. */
const OLCEK_DILIM = {
  hedef: [[70, 'Yüksek', 'Olayın bu ölçekle izlenen hedefine büyük ölçüde ulaşılmıştır.'], [40, 'Orta', 'Hedefe kısmen ulaşılmıştır; bazı önemli adımlar eksik kalmıştır.'], [0, 'Düşük', 'Hedefe ulaşılamamıştır.']],
  risk: [[70, 'Yüksek risk', 'Ciddi tehlikeler belirlenmemiştir; çalışma bu biçimde sürerse kaza olasılığı yüksektir.'], [40, 'Önemli risk', 'Tehlikelerin bir bölümü belirlenmiştir; diğerleri için önlem alınması gerekmektedir.'], [0, 'Kontrol altında', 'Başlıca tehlikeler belirlenmiş ve önlemler üzerinde anlaşılmıştır.']],
  durum: [[70, 'İyileşme eğiliminde', 'Doğru girişimler zamanında yapılmış ve durum düzelmeye başlamıştır.'], [40, 'Dikkat gerektiren', 'Durum stabil değildir; temel girişimler geciktirilmemelidir.'], [0, 'Kritik', 'Temel girişimler geç kalmış ya da zararlı bir girişim yapılmıştır.']]
};
/* kod: davranış kodlarının etkisi; olay: olaydaki öğelere dağıtılan toplam etki (beklenen ve kaçınılacak eylemler ayrı) */
const OLCEK_SABLON = [
  {id: 'mg', yaklasim: 'mg', ad: 'Değişim konuşmasını besleme', cerceve: 'Motivasyonel görüşme (MITI 4)', aciklama: 'Görüşmenin, kişinin değişim için kendi gerekçelerini dile getirmesine ne ölçüde yardım ettiğini gösterir. Açık sorular, yansıtmalar, takdir ve özetler değeri artırır; yüzleştirme, suçlama ve istenmeden verilen öneriler düşürür.',
    bas: 20, kod: {acik_soru: 3, empati: 5, onay: 5, ozet: 5, izin: 3, tavsiye: 6, yargi: -12, suclayici_soru: -10, erken_tavsiye: -10, coklu_soru: -2}, olay: {bilgi: 30, ipucu: 6}, kaynak: ['miller2013', 'moyers2016']},
  {id: 'calgary', yaklasim: 'calgary', ad: 'Klinik tablonun bütünlüğü', cerceve: 'Calgary-Cambridge rehberi', aciklama: 'Sorunu değerlendirmek için gereken bilgilerin ne kadarının toplandığını gösterir. Konuşulan konular ve ortaya çıkan gizli bilgiler değeri artırır; açık sorular ve özetler bilgi toplamayı kolaylaştırır, art arda sorular ve teknik terimler zorlaştırır.',
    bas: 10, kod: {acik_soru: 2, ozet: 5, empati: 2, coklu_soru: -3, jargon: -4, yargi: -5}, olay: {bilgi: 50, konu: 30, ipucu: 8}, kaynak: ['kurtz2003']},
  {id: 'spikes', yaklasim: 'spikes', ad: 'Haberi almaya hazırlık', cerceve: 'SPIKES protokolü', aciklama: 'Kişinin haberi duymaya ve içselleştirmeye ne kadar hazırlandığını gösterir. Kişinin ne bildiğinin ve ne kadar bilgi istediğinin öğrenilmesi, mahremiyete özen, empati ve özetler değeri artırır; teknik terimler, yargılar ve erken tavsiye düşürür.',
    bas: 25, kod: {gizlilik: 6, empati: 6, ozet: 4, onay: 3, acik_soru: 2, jargon: -10, yargi: -15, erken_tavsiye: -8, suclayici_soru: -10}, olay: {bilgi: 35, konu: 20, ipucu: 4}, kaynak: ['baile2000']},
  {id: 'teachback', yaklasim: 'teachback', ad: 'Anlaşılırlığın doğrulanması', cerceve: 'Geri anlattırma (teach-back)', aciklama: 'Verilen bilgilerin kişi tarafından ne kadar anlaşıldığını ve uygulanabilir hâle geldiğini gösterir. Sade dille yapılan açıklamalar, özetler ve üzerinde anlaşılan değişiklikler değeri artırır; teknik terimler ve yargılayıcı ifadeler düşürür.',
    bas: 20, kod: {ozet: 6, tavsiye: 6, onay: 3, acik_soru: 2, jargon: -8, yargi: -10, coklu_soru: -3}, olay: {bilgi: 45, konu: 15, ipucu: 9}, kaynak: ['schillinger2003']},
  {id: 'abcde', ad: 'Hastanın durumu', cerceve: 'ABCDE yaklaşımı', aciklama: 'Hastanın klinik durumunu gösterir. Değer, durduran öğe gerçekleşene kadar dakikadaki değişim kadar, ardından ikinci hız kadar değişir. Beklenen girişimler durumu destekler, kaçınılması gereken girişimler kötüleştirir.',
    bas: 45, goster: true, dakika: -2, sonra: 2, dilim: 'durum', kod: {}, olay: {eylem: 30, kacin: -20, bilgi: 6}, kaynak: ['thim2012']},
  {id: 'cerrahi', yaklasim: 'cerrahi', ad: 'Ameliyat güvenliği', cerceve: 'DSÖ Güvenli Cerrahi Kontrol Listesi', aciklama: 'Ameliyat öncesi kontrolde güvenlik açıklarının ne kadarının yakalandığını gösterir. Ortaya çıkan her risk bilgisi ve doğrulanan konu değeri artırır; teknik terimler ve yargılayıcı ifadeler düşürür.',
    bas: 20, kod: {ozet: 4, tavsiye: 5, jargon: -4, yargi: -8}, olay: {bilgi: 55, konu: 12, ipucu: 8}, kaynak: ['haynes2009']},
  {id: 'risk', yaklasim: 'risk', ad: 'Risk düzeyi', cerceve: 'Fine-Kinney risk değerlendirmesi', aciklama: 'Ortamdaki tehlikelerden geriye kalan riski gösterir. Tehlikelerin ortaya çıkarılması ve önlemler üzerinde anlaşılması riski düşürür; suçlayıcı tutum, çalışanların sorunları bildirmekten vazgeçmesine yol açtığı için riski artırır.',
    bas: 85, iyi: 'dusuk', dilim: 'risk', kod: {tavsiye: -8, yargi: 8, suclayici_soru: 6}, olay: {bilgi: -50, ipucu: -12, konu: -5}, kaynak: ['fine1971', 'kinney1976']},
  {id: 'kok_neden', yaklasim: 'kok_neden', ad: 'Kök nedenin aydınlanması', cerceve: 'Kök neden analizi (5 Neden, balık kılçığı diyagramı)', aciklama: 'Sorunun kök nedenine ne kadar yaklaşıldığını gösterir. Ortaya çıkan bilgiler ve incelenen kanıtlar değeri artırır; suçlayıcı tutum, ekibin bilgi paylaşmasını zorlaştırdığı için düşürür.',
    bas: 0, kod: {acik_soru: 2, ozet: 3, yargi: -10, suclayici_soru: -10}, olay: {bilgi: 70, ipucu: 12, konu: 8}, kaynak: ['ohno1988', 'ishikawa1986']},
  {id: 'gereksinim', yaklasim: 'gereksinim', ad: 'Gereksinimlerin açıklığa kavuşması', cerceve: 'Gereksinim belirleme görüşmesi', aciklama: 'Paydaşın gereksinimlerinin ne kadarının ortaya çıkarılıp doğrulandığını gösterir. Açık sorular, özetler ve ortaya çıkan örtük gereksinimler değeri artırır; erken çözüm önerileri ve teknik terimler düşürür.',
    bas: 10, kod: {acik_soru: 3, ozet: 5, onay: 2, erken_tavsiye: -6, jargon: -4, coklu_soru: -3}, olay: {bilgi: 55, konu: 20, ipucu: 4}, kaynak: ['ferrari2016']},
  {id: 'tinto', ad: 'Öğrenimi sürdürme olasılığı', cerceve: 'Tinto’nun okul bırakma modeli', aciklama: 'Öğrencinin öğrenimini sürdürme olasılığını gösterir. Akademik ve sosyal bütünleşmeyi ve okul dışındaki yükümlülükleri ortaya çıkaran konuşmalar ve sunulan destek değeri artırır; yargılayıcı ve suçlayıcı ifadeler düşürür.',
    bas: 35, kod: {empati: 4, onay: 5, acik_soru: 2, tavsiye: 6, yargi: -12, suclayici_soru: -10, erken_tavsiye: -8}, olay: {bilgi: 40, konu: 6, ipucu: 6}, kaynak: ['tinto1975']},
  {id: 'yas', ad: 'Yaşama yeniden yönelme', cerceve: 'Yasla başa çıkmada ikili süreç modeli', aciklama: 'Görüşmenin, kişinin yas ile gündelik yaşamı yeniden kurma arasında gidip gelmesine ne kadar yardım ettiğini gösterir. Empatiyle dinleme ve küçük adımların konuşulması değeri artırır; yargılar ve acele ettirme düşürür.',
    bas: 15, kod: {empati: 5, onay: 4, ozet: 3, acik_soru: 2, tavsiye: 8, yargi: -12, erken_tavsiye: -10, suclayici_soru: -10}, olay: {bilgi: 33, konu: 5, ipucu: 6}, kaynak: ['stroebe1999']},
  {id: 'muzakere', ad: 'Anlaşma olasılığı', cerceve: 'İlkeli müzakere', aciklama: 'Tarafların iki tarafa da yarayan bir anlaşmaya varma olasılığını gösterir. Karşı tarafın çıkarlarının ve seçeneklerinin anlaşılması ve bunlara dayalı bir çözüm önerisi değeri artırır; katı tutumlar ve suçlamalar düşürür.',
    bas: 30, kod: {ozet: 5, acik_soru: 2, empati: 3, tavsiye: 8, erken_tavsiye: -6, yargi: -15, suclayici_soru: -10}, olay: {bilgi: 47, konu: 9, ipucu: 4}, kaynak: ['fisher2011']},
  {id: 'psikolojik', ad: 'Psikolojik güvenlik', cerceve: 'Ekiplerde psikolojik güvenlik', aciklama: 'Kişinin hatalarını ve zorlandığı konuları güvenle dile getirebilme düzeyini gösterir. Gizliliğe özen, empati ve takdir değeri artırır; yargılayıcı ve suçlayıcı ifadeler, hatanın gizlenmesine yol açtığı için belirgin biçimde düşürür.',
    bas: 30, kod: {gizlilik: 5, empati: 5, onay: 6, acik_soru: 2, tavsiye: 5, yargi: -15, suclayici_soru: -12, erken_tavsiye: -6}, olay: {bilgi: 45, ipucu: 9}, kaynak: ['edmondson1999']},
  {id: 'ittifak', ad: 'Çalışma ittifakı', cerceve: 'Çalışma ittifakı: bağ, amaçlar ve görevler', aciklama: 'Görüşmede kurulan ittifakın gücünü gösterir. Empati, takdir ve özetler bağı; sorunun anlaşılması amaçlar üzerinde uzlaşmayı; ortak bir plan görevler üzerinde uzlaşmayı güçlendirir. Yargılar, suçlayıcı sorular ve erken tavsiye ittifakı zayıflatır.',
    bas: 25, kod: {empati: 5, onay: 5, ozet: 5, acik_soru: 2, izin: 3, tavsiye: 8, yargi: -12, suclayici_soru: -10, erken_tavsiye: -8, coklu_soru: -2}, olay: {bilgi: 36, konu: 9, ipucu: 4}, kaynak: ['bordin1979']},
  {id: 'durustluk', ad: 'Raporlama dürüstlüğü', cerceve: 'Araştırma ve raporlama dürüstlüğü', aciklama: 'Sonuçların dürüst ve eksiksiz raporlanmasına ne kadar yaklaşıldığını gösterir. Baskının ve sorunların ortaya çıkarılması, gizliliğe özen ve doğru raporlama için yol önerilmesi değeri artırır; yargılayıcı ve suçlayıcı ifadeler düşürür.',
    bas: 30, kod: {gizlilik: 4, empati: 3, onay: 4, tavsiye: 8, yargi: -12, suclayici_soru: -10}, olay: {bilgi: 45, ipucu: 8}, kaynak: ['steneck2006']},
  {id: 'dusme', ad: 'Evde güvenli yaşam', cerceve: 'Yaşlılarda düşmelerin önlenmesi', aciklama: 'Kişinin evde güvenle yaşamasını tehdit eden risklerin ne kadarının ortaya çıkarılıp ele alındığını gösterir. Ortaya çıkan riskler ve önerilen önlemler değeri artırır; yargılayıcı ve suçlayıcı ifadeler düşürür.',
    bas: 25, kod: {empati: 3, onay: 4, tavsiye: 6, yargi: -12, suclayici_soru: -8}, olay: {bilgi: 50, ipucu: 12, konu: 3}, kaynak: ['gillespie2012']}
];
const OLCEK_TUR_AD = [['kod', 'Davranış kodu'], ['bilgi', 'Gizli bilgi'], ['konu', 'Konuşma konusu'], ['eylem', 'Eylem'], ['ipucu', 'İpucu']];
/* Ölçeğin etkileyebileceği öğeler: [kimlik, görünen ad] (bilgi, konu ve eylem kimlikleri olay içinde benzersizdir) */
function olcekOgeleri(V, tur) {
  const kar = V.karakterler || [], t = c => VS.etmenTuru(c);
  switch (tur) {
    case 'kod': return (VS.KOD_SIRA || []).map(k => [k, VS.t((VS.ETKI[k] || {}).ad || k)]);
    case 'bilgi': return kar.filter(c => t(c) === 'muhatap').flatMap(c => (c.bilgiler || []).map(b => [b.id, c.ad + ': ' + b.baslik]));
    case 'konu': return kar.filter(c => t(c) === 'muhatap').flatMap(c => (c.konular || []).map(k => [k.id, c.ad + ': ' + k.ad]));
    case 'eylem': return kar.filter(c => t(c) === 'edilgen').flatMap(c => (c.eylemler || []).map(e => [e.id, c.ad + ': ' + e.ad]));
    case 'ipucu': return (V.nesneler || []).filter(n => n.ipucu && n.ipucu.acik).map(n => [n.id, n.ipucu.baslik || n.ad || (VS.tur(n.tip) || {}).ad || n.id]);
    default: return [];
  }
}
/* Örnek olaylardaki dizi biçimi ([tür, öğe, değer], [alt, ad, metin]) düzenleme için nesne biçimine çevrilir; motor iki biçimi de okur */
function olcekDuzelt(m) {
  if (!Array.isArray(m.olcekler)) { m.olcekler = []; return; }
  for (const o of m.olcekler) {
    if (!o.id) o.id = VS.yeniId('o');
    o.etkiler = (Array.isArray(o.etkiler) ? o.etkiler : []).map(e => Array.isArray(e) ? {tur: e[0], ref: e[1], deger: Number(e[2]) || 0} : e);
    o.dilimler = (Array.isArray(o.dilimler) ? o.dilimler : []).map(d => Array.isArray(d) ? {alt: Number(d[0]) || 0, ad: d[1] || '', metin: d[2] || ''} : d);
    if (Array.isArray(o.dur)) o.dur = o.dur.join(',');
    if (!Array.isArray(o.kaynak)) o.kaynak = String(o.kaynak || '').split(',').map(x => x.trim()).filter(Boolean);
    for (const e of o.etkiler) { const l = olcekOgeleri(v(), e.tur); if (l.length && !l.some(([k]) => k === e.ref)) e.ref = l[0][0]; }
  }
}
/* Şablondan ölçek: metinler olayın dilinde, öğe etkileri olaydaki öğelere bölünerek */
function olcekSablondan(S) {
  const V = v(), et = [];
  for (const [k, d] of Object.entries(S.kod || {})) et.push({tur: 'kod', ref: k, deger: d});
  const dagit = (tur, toplam, l) => { if (!toplam || !l.length) return; const d = Math.sign(toplam) * Math.max(1, Math.round(Math.abs(toplam) / l.length)); l.forEach(([id]) => et.push({tur, ref: id, deger: d})); };
  const O = S.olay || {};
  dagit('bilgi', O.bilgi, olcekOgeleri(V, 'bilgi'));
  dagit('konu', O.konu, olcekOgeleri(V, 'konu'));
  dagit('ipucu', O.ipucu, olcekOgeleri(V, 'ipucu'));
  if (O.eylem || O.kacin) {
    const ey = V.karakterler.filter(c => VS.etmenTuru(c) === 'edilgen').flatMap(c => c.eylemler || []);
    dagit('eylem', O.eylem, ey.filter(e => (e.tur || 'beklenen') === 'beklenen').map(e => [e.id]));
    if (O.kacin) ey.filter(e => e.tur === 'kacinilmali').forEach(e => et.push({tur: 'eylem', ref: e.id, deger: O.kacin}));
  }
  return {id: VS.yeniId('o'), ad: icTd(S.ad), cerceve: icTd(S.cerceve), aciklama: icTd(S.aciklama), bas: S.bas, iyi: S.iyi || 'yuksek', goster: !!S.goster,
    dakika: S.dakika || 0, dur: '', sonra: S.sonra || 0, etkiler: et, dilimler: OLCEK_DILIM[S.dilim || 'hedef'].map(([alt, ad, metin]) => ({alt, ad: icTd(ad), metin: icTd(metin)})), kaynak: S.kaynak.slice()};
}
const kaynakKisa = k => { const m = /^([^,(]+)[^(]*\((\d{4})/.exec((VS.KAYNAKLAR || {})[k] || ''); return m ? m[1].trim() + ' (' + m[2] + ')' : k; };
/* Olaya özgü ölçekler: her ölçek kendi sayfasında düzenlenir */
function olcekBolumu(m) {
  olcekDuzelt(m);
  const V = v(), l = m.olcekler;
  const ic = (o, i) => {
    const y = `meta.olcekler.${i}`;
    const durSec = [['', 'Durduran öğe yok']].concat(['eylem', 'bilgi', 'konu', 'ipucu'].flatMap(t => olcekOgeleri(V, t).map(([k, a]) => [k, VS.t((OLCEK_TUR_AD.find(x => x[0] === t) || [, t])[1]) + ': ' + a])));
    const etkiler = o.etkiler.map((e, j) => {
      const se = olcekOgeleri(V, e.tur);
      return `<div class="olcek-etki">${A.sec('Tür', `${y}.etkiler.${j}.tur`, e.tur, OLCEK_TUR_AD, 'data-yeniden')}${A.sec('Öğe', `${y}.etkiler.${j}.ref`, e.ref, se.length ? se : [['', 'Uygun öğe yok']])}${A.sayi('Değer', `${y}.etkiler.${j}.deger`, e.deger, -100, 100)}
        <button type="button" class="d kucuk tehlike" data-islem="olcek-etki-sil" data-i="${i}" data-j="${j}" aria-label="${esc(VS.t('Etkiyi sil'))}" title="${esc(VS.t('Etkiyi sil'))}">×</button></div>`;
    }).join('');
    const dilimler = o.dilimler.map((d, j) => `<div class="kart olcek-dilim"><div class="iki">${A.sayi('Alt sınır', `${y}.dilimler.${j}.alt`, d.alt, 0, 100)}${A.metin('Dilim adı', `${y}.dilimler.${j}.ad`, d.ad)}</div>
      ${A.uzun('Dilim açıklaması', `${y}.dilimler.${j}.metin`, d.metin, 2)}${dugme('olcek-dilim-sil', 'Dilimi sil', 'tehlike', `data-i="${i}" data-j="${j}"`)}</div>`).join('');
    const kaynak = o.kaynak.map((k, j) => `<li><span>${esc((VS.KAYNAKLAR || {})[k] || k)}</span> ${dugme('olcek-kaynak-sil', 'Kaldır', '', `data-i="${i}" data-j="${j}"`)}</li>`).join('');
    const kalan = Object.keys(VS.KAYNAKLAR || {}).filter(k => !o.kaynak.includes(k)).map(k => [k, kaynakKisa(k)]).sort((a, b) => a[1].localeCompare(b[1]));
    const zamanli = Number(o.dakika) || Number(o.sonra), uyar = zamanli && !o.dur;
    return `${A.metin('Ölçek adı', `${y}.ad`, o.ad)}${A.uzun('Açıklama', `${y}.aciklama`, o.aciklama || '', 3)}
      <div class="iki">${A.sayi('Başlangıç değeri', `${y}.bas`, o.bas ?? 50, 0, 100)}${A.sec('İyi yön', `${y}.iyi`, o.iyi === 'dusuk' ? 'dusuk' : 'yuksek', [['yuksek', 'Yüksek değer iyidir'], ['dusuk', 'Düşük değer iyidir']])}</div>
      ${A.kutu('Oyunda ekranın üst kısmında göster', `${y}.goster`, !!o.goster)}
      ${diger('dg-ol-etki', `<p class="not">Davranış kodunun ölçeği iyi yöne götüren etkisi tekrarlandıkça azalır; gizli bilgi, konu, eylem ve ipucu etkisi bir kez uygulanır.</p>
      ${etkiler}${dizi(dugme('olcek-etki-ekle', 'Etki ekle', '', `data-i="${i}"`))}`, `Etkiler (${o.etkiler.length})`)}
      ${diger('dg-ol-sure', `<div class="iki">${A.sayi('Dakikadaki değişim', `${y}.dakika`, o.dakika || 0, -20, 20, 0.5)}${A.sayi('Durduktan sonra dakikadaki değişim', `${y}.sonra`, o.sonra || 0, -20, 20, 0.5)}</div>
      ${A.sec('Durduran öğe', `${y}.dur`, String(o.dur || '').split(',')[0] || '', durSec, 'data-yeniden')}
      <p class="not">Süre, öğrenci brifingi kapatıp olayı başlattığında işlemeye başlar. Durduran öğe gerçekleştiğinde ikinci hız geçerli olur.</p>`, 'Süre etkisi')}
      ${uyar ? '<p class="not olcek-uyari">Durduran öğe seçilmediği için değer oyun boyunca aynı hızla değişir.</p>' : ''}
      ${diger('olcek-dilim-' + o.id, `<p class="not">Değer, alt sınırı geçtiği en yüksek dilimde değerlendirilir. Dilimin adı ve açıklaması raporda gösterilir.</p>${dilimler}
        ${dizi(dugme('olcek-dilim-ekle', 'Dilim ekle', '', `data-i="${i}"`))}`, `Dilimler (${o.dilimler.length})`)}
      ${diger('dg-ol-kaynak', `${A.metin('Kuramsal çerçeve', `${y}.cerceve`, o.cerceve || '')}${kaynak ? `<ol class="yk-kaynakca olcek-kaynak">${kaynak}</ol>` : '<p class="not">Bu ölçeğe kaynak eklenmemiştir.</p>'}
      ${kalan.length ? `<div class="olcek-kaynak-ekle">${A.sec('Kaynak', '', '', kalan).replace(' data-yol=""', ` id="olcek-kaynak-${i}"`)}${dugme('olcek-kaynak-ekle', 'Kaynak ekle', '', `data-i="${i}"`)}</div>` : ''}`, 'Kaynaklar')}
      ${dizi(dugme('olcek-sil', 'Ölçeği sil', 'tehlike', `data-i="${i}"`))}`;
  };
  const yk = m.yaklasim && OLCEK_SABLON.find(S => S.yaklasim === m.yaklasim.id);
  const sablonlar = OLCEK_SABLON.map(S => [S.id, VS.t(S.ad) + ' (' + VS.t(S.cerceve) + ')']);
  return {k: 'olcekler', ad: 'Olaya özgü ölçekler', ozet: l.length ? VS.t('{n} ölçek: {l}', {n: l.length, l: say(l, o => o.ad)}) : VS.t('Ölçek yok'), bos: 'Olaya özgü ölçek eklenmemiş.',
    once: () => `<p class="not">Güven ve gerginliğin yanında olayın kendi hedefini izleyen ölçeklerdir: hastanın durumu, değişim konuşması, risk düzeyi ya da anlaşma olasılığı gibi. Ölçekler öğrencinin davranış kodlarından, açılan bilgilerden, konuşulan konulardan, uygulanan eylemlerden, incelenen ipuçlarından ve geçen süreden etkilenir; raporda seyirleri ve kaynaklarıyla gösterilir.</p>`,
    ogeler: () => l.map((o, i) => ({k: o.id || 'o' + i, ad: o.ad, baslikYol: `meta.olcekler.${i}.ad`, ozet: VS.t('Başlangıç {n}', {n: o.bas ?? 50}) + ', ' + VS.t('{n} etki', {n: o.etkiler.length}), ic: () => ic(o, i)})),
    son: () => `<div class="olcek-ekle">${A.sec('Literatüre dayalı şablon', '', yk ? yk.id : OLCEK_SABLON[0].id, sablonlar).replace(' data-yol=""', ' id="olcek-sablon"')}
      ${dizi(dugme('olcek-sablon', 'Şablondan ekle') + dugme('olcek-ekle', 'Boş ölçek ekle'))}</div>
    ${yk ? `<p class="not">${esc(VS.t('Seçili pedagojik yaklaşıma uygun şablon: {0}.', [VS.t(yk.ad)]))}</p>` : ''}`};
}
function platformAyar(m) {
  const p = VS.platformDuzelt(m.platform), y = 'meta.platform';
  const kon = [['yazi', 'Yazarak'], ['oneri', 'Hazır cümlelerle'], ['ikisi', 'İkisi birlikte']];
  const sutun = (id, ad, ic) => `<div class="pl-sutun${p[id] ? '' : ' kapali'}"><label class="secim pl-bas"><input type="checkbox" data-yol="${y}.${id}" data-tur="bool"${p[id] ? ' checked' : ''} data-yeniden> <b>${ad}</b></label>${p[id] ? ic : '<p class="not">Bu olay bu cihazda açılmaz.</p>'}</div>`;
  return `<p class="not">Olayın hangi cihazlarda deneyimleneceğini ve her cihazda konuşma ile hareketin nasıl olacağını belirleyiniz. Öğrenci başlangıç ekranında kendi cihazına uygun yönergeyi görür.</p>
    <div class="pl-izgara">
      ${sutun('masaustu', 'Masaüstü', A.sec('Konuşma', y + '.konusma.masaustu', p.konusma.masaustu, kon))}
      ${sutun('mobil', 'Telefon ve tablet', A.sec('Konuşma', y + '.konusma.mobil', p.konusma.mobil, kon) + A.kutu('Yatay ekran öner', y + '.yatay', p.yatay))}
      ${sutun('vr', 'Sanal gerçeklik', A.sec('Konuşma', y + '.konusma.vr', p.konusma.vr, kon.filter(k => k[0] !== 'yazi')) + A.sec('Hareket', y + '.vrHareket', p.vrHareket, [['kayma', 'Kol çubuğuyla yürüme'], ['isinlanma', 'Işınlanma (bulantıyı azaltır)']])
        + A.sec('Dönüş', y + '.vrDonus', p.vrDonus, [['adimli', 'Adımlı dönüş'], ['yumusak', 'Yumuşak dönüş']]) + A.sec('Duruş', y + '.vrDurus', p.vrDurus, [['ayakta', 'Ayakta'], ['oturarak', 'Oturarak']]) + A.kutu('Hareket ederken görüş alanını daralt', y + '.vrKarartma', p.vrKarartma))}
    </div>
    ${A.sec('Önerilen cihaz', y + '.onerilen', p.onerilen, [['masaustu', 'Masaüstü'], ['mobil', 'Telefon ve tablet'], ['vr', 'Sanal gerçeklik']].filter(([k]) => p[k]))}
    ${A.kutu('Karakter yanıtlarını başlangıçta sesli oku', y + '.seslendirme', p.seslendirme)}${A.kutu('Büyük yazı', y + '.buyukYazi', p.buyukYazi)}`;
}
let testSonuc = null;
const prova = {motor: null, kid: null, satir: []};
function provaKur(kid) {
  const muh = v().karakterler.filter(k => VS.etmenTuru(k) === 'muhatap');
  prova.kid = (kid && muh.some(k => k.id === kid) ? kid : null) || (muh[0] && muh[0].id) || null;
  prova.motor = prova.kid ? new VS.Motor(JSON.parse(JSON.stringify(v()))) : null;
  prova.satir = [];
  if (prova.motor) prova.motor.tanis(prova.kid).forEach(s => prova.satir.push({o: true, metin: s.metin}));
}
function sentetikIc() {
  let t = '';
  if (testSonuc) {
    const S = testSonuc.sonuc, ad = {empatik: 'Empatik', notr: 'Nötr', sorgulayici: 'Sorgulayıcı'};
    t = `<table class="tablo"><thead><tr><th>Yaklaşım</th><th>Açılan bilgi</th><th>Puan</th></tr></thead><tbody>${Object.keys(ad).map(k => `<tr><td>${ad[k]}</td><td>${S[k].acilan.length} / ${testSonuc.toplam}</td><td>${S[k].puan}</td></tr>`).join('')}</tbody></table>
      ${testSonuc.toplam ? `<div class="baslik">Bilgi bazında</div><table class="tablo dar bilgi-t"><thead><tr><th>Gizli bilgi</th><th>Empatik</th><th>Nötr</th><th>Sorgulayıcı</th></tr></thead><tbody>${S.empatik.bilgiler.map(b => `<tr><td>${esc(b.baslik)}<br><small class="not">${esc(b.kim)}</small></td>${Object.keys(ad).map(k => `<td>${S[k].acilan.includes(b.id) ? '<b class="iyi">açıldı</b>' : '<b class="kapali">kapalı</b>'}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
      <div style="margin-top:10px">${testSonuc.uyari.length ? testSonuc.uyari.map(u => `<div class="uyari">${esc(u)}</div>`).join('') : '<p class="not">Olay dengelidir: Empatik yaklaşım bütün gizli bilgileri açmakta, sorgulayıcı yaklaşım hiçbirini açamamaktadır.</p>'}</div>
      ${(testSonuc.akis || []).length ? `<div class="baslik test-akis">Konuşma akışı</div>
      <p class="not">Motor her karakterle takip soruları, görüş, duygu ve destek soruları içeren bir görüşme daha oynar; kısa aralıkla yinelenen yanıtları ve anlaşılmayan ifadeleri sayar.</p>
      <div style="overflow-x:auto"><table class="tablo dar"><thead><tr><th>Karakter</th><th>Yineleme</th><th>Anlaşılmayan</th><th>Özel tepki</th></tr></thead><tbody>${testSonuc.akis.map(a => `<tr><td>${esc(a.ad)}</td><td><b class="${a.yineleme ? 'kotu' : 'iyi'}">${a.yineleme}</b></td><td><b class="${a.yanitsiz ? 'kotu' : 'iyi'}">${a.yanitsiz}</b></td><td>${a.eksik.length ? '<b class="orta">eksik</b>' : '<b class="iyi">var</b>'}</td></tr>`).join('')}</tbody></table></div>
      <div style="margin-top:10px">${testSonuc.akisUyari.length ? testSonuc.akisUyari.map(u => `<div class="uyari">${esc(u)}</div>`).join('') : '<p class="not">Karakterler takip sorularına, görüş, duygu ve destek sorularına yinelemeden yanıt verdi.</p>'}</div>` : ''}`;
  }
  return `<p class="not">Motor olayı üç farklı görüşme tarzıyla kendi kendine oynar. İyi kurulmuş bir olayda empatik yaklaşım bütün gizli bilgileri açar, sorgulayıcı yaklaşım açamaz.</p>
    ${dugme('test', testSonuc ? 'Testi yeniden çalıştır' : 'Testi çalıştır', 'ana')}<div style="margin-top:12px">${t}</div>`;
}
const pilotIc = () => `<p class="not">Olay, beceri düzeyleri farklı sentetik öğrencilerle oynatılır; madde güçlüğü, ayırt edicilik, KR-20 güvenirliği, iletişim profili ve uygulama sırası çözümlenir. Olayı öğrencilere vermeden önce hangi bilgi, adım ya da görevin ayırt edici olmadığını görmenizi sağlar.</p>
    <div class="iki"><label class="alan"><span>Sentetik öğrenci sayısı</span><select id="pilot-n"><option value="30">30</option><option value="60">60</option><option value="120">120</option></select></label><div class="alan"><span>&nbsp;</span>${dugme('pilot', 'Pilotu çalıştır', 'koyu')}</div></div>`;
function provaIc() {
  if (!prova.motor || !v().karakterler.find(k => k.id === prova.kid && VS.etmenTuru(k) === 'muhatap')) provaKur(prova.kid);
  const kSec = v().karakterler.filter(k => VS.etmenTuru(k) === 'muhatap').map(k => `<option value="${k.id}"${k.id === prova.kid ? ' selected' : ''}>${esc(k.ad)}</option>`).join('');
  const akis = prova.satir.map(s => s.o
    ? `<div class="bl o" translate="no" style="background:var(--pn2);color:var(--ink);border:1px solid var(--line)">${s.kim ? `<b style="color:var(--acc-ink)">${esc(s.kim)}</b>` : ''}${s.beden ? `<i>${esc(s.metin)}</i>` : esc(s.metin)}</div>`
    : `<div class="bl ben" style="background:var(--ink);color:var(--bg)"><span translate="no">${esc(s.metin)}</span><div class="kodlar">${s.kod.map(k => `<span>${esc(VS.ETKI[k].ad)}</span>`).join('')}<span class="${s.dg >= 0 ? 'art' : 'eks'}">güven ${s.dg >= 0 ? '+' : ''}${s.dg}</span><span class="${s.dr <= 0 ? 'art' : 'eks'}">gerginlik ${s.dr >= 0 ? '+' : ''}${s.dr}</span>${(s.dgos || []).map(g => `<span class="${g.iyi ? 'art' : 'eks'}" translate="no">${esc(g.ad)} ${g.f > 0 ? '+' : '−'}${Math.abs(g.f)}</span>`).join('')}</div></div>`).join('');
  const D = prova.motor && prova.kid ? prova.motor.d[prova.kid] : null;
  return `<p class="not">3B ortama girmeden karakterle yazışarak motorun tepkilerini deneyebilirsiniz. İfadelerinizin altında motorun tanıdığı davranışlar ile güven, gerginlik ve gösterge değişimleri görünür. Olayda değişiklik yaptıktan sonra provayı sıfırlayınız.</p>
    ${kSec ? `<label class="alan"><span>Karakter</span><select id="prova-k">${kSec}</select></label>
    ${D ? `<div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 10px;align-items:center;font-size:13px;color:var(--soft);margin-bottom:8px"><span>Güven</span><div class="cubuk"><i style="width:${D.guven}%"></i></div><b style="color:var(--ink);font-weight:500">${D.guven}</b><span>Gerginlik</span><div class="cubuk r"><i style="width:${D.gerginlik}%"></i></div><b style="color:var(--ink);font-weight:500">${D.gerginlik}</b>${prova.motor.gostergeDurum(prova.kid).map(g => `<span translate="no">${esc(g.ad)}</span><div class="cubuk${g.iyi === 'dusuk' ? ' r' : ''}"><i style="width:${Math.round(g.deger)}%"></i></div><b style="color:var(--ink);font-weight:500">${Math.round(g.deger)}</b>`).join('')}<span>Durum</span><span></span><span class="rozet ${prova.motor.ruh(prova.kid).ton}">${esc(prova.motor.ruh(prova.kid).etiket)}</span></div>` : ''}
    <div class="prova"><div class="akis" id="prova-akis">${akis}</div><form id="prova-form"><input id="prova-girdi" autocomplete="off" placeholder="Bir şey yazınız" aria-label="Prova mesajı"><button class="d ana">Gönder</button></form>${dugme('prova-sifirla', 'Provayı sıfırla')}</div>` : '<p class="not">Prova için olaya bir muhatap etmen ekleyiniz.</p>'}`;
}
/* Test sekmesi: her araç kendi sayfasında çalışır */
function testKok() {
  const l = [];
  if (VS.soru) l.push(Object.assign({}, VS.soru.bolum()));
  l.push({k: 'prova', ad: 'Metin provası', ozet: VS.t('Karakterle yazışarak yanıtları deneyiniz'), ic: provaIc});
  l.push({k: 'sentetik', ad: 'Sentetik öğrenci testi', ozet: testSonuc ? VS.t('Empatik yaklaşımda {a} / {n} bilgi açıldı', {a: testSonuc.sonuc.empatik.acilan.length, n: testSonuc.toplam}) : VS.t('Üç görüşme tarzı karşılaştırılır'), ic: sentetikIc});
  l.push({k: 'pilot', ad: 'Sentetik sınıfla pilot uygulama', ozet: VS.t('Güçlük, ayırt edicilik ve güvenirlik çözümlenir'), ic: pilotIc});
  return {k: 'test', ad: 'Test', alt: 'Olayı öğrencilere vermeden önce buradaki araçlarla deneyiniz.', bolumler: l};
}
/* Bulunulan sekmeye ve seçime göre gösterilecek kök */
function kokBul() {
  const s = VS.st.sec, o = VS.bul(s);
  if (VS.st.sag === 'karakter') return kisilerKok();
  if (VS.st.sag === 'vaka') return olayKok();
  if (VS.st.sag === 'test') return testKok();
  if (!o) return odaKok();
  if (s.tur === 'b') return {k: 'b', ad: 'Giriş noktası', ust: {ad: 'Sahne', git: '@oda'}, bolumler: [], hizli: girisIc(o)};
  return s.tur === 'n' ? nesneKok(o) : karakterKok(o);
}
/* Aramada taranan bütün kökler */
VS.panelKokleri = () => [olayKok()].concat(v().karakterler.map(karakterKok), [odaKok()], v().nesneler.filter(n => !VS.aciklikMi(n.tip)).map(nesneKok));
function sag() {
  if (!v()) return;
  const s = VS.st.sec, kisi = VS.st.sag === 'secili' && s && s.tur === 'k' && VS.bul(s), etkin = kisi ? 'karakter' : VS.st.sag, O = VS.ozellik;
  $$('#sag .sekmeler button[data-sag]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.sag === etkin)));
  const kap = $('#sag-ic');
  const ust = kap.parentElement.scrollTop;
  const odak = document.activeElement && kap.contains(document.activeElement) ? document.activeElement.dataset.yol : null;
  kap.innerHTML = O.ara !== null ? O.araHtml() : O.ciz(kokBul());
  kap.parentElement.scrollTop = ust;
  if (odak) { const el = kap.querySelector(`[data-yol="${CSS.escape(odak)}"]`); if (el) el.focus({preventScroll: true}); }
  const pa = $('#prova-akis'); if (pa) pa.scrollTop = pa.scrollHeight;
  O.sonra(kap);
}
VS.panelCiz = sag;
VS.kanca('panel', sag);
VS.kanca('liste', () => { if (VS.st.sag === 'karakter' && VS.ozellik.ara === null) sag(); });
VS.kanca('ust', () => { const m = v() && v().meta; $('#ust-vaka').textContent = m ? m.ad : ''; });
baglaAlanlar($('#sag-ic'));

/* Özellikler panelindeki ve Hazırla bölümünün açık olay görünümündeki düğmeler aynı işlevle çalışır */
/* Yeni eklenen öğenin sayfası açılır; Hazırla bölümündeki açık olay görünümünde ise kartı açık gelir */
function yeniOge(b, bol, oge) { const yanda = !!b.closest('#sag'); acikBolum.add('oge:' + bol + ':' + oge); VS.degisti('hepsi'); if (yanda) VS.ozellik.git(bol + '/' + oge); }
VS.panelArac.yeniOge = yeniOge;
async function panelTikla(e) {
  const sek = e.target.closest('[data-sag]');
  if (sek) {
    /* Sekmeye dokunulunca o bölümün ilk sayfası açılır; Sahne sekmesi seçili karakteri bırakır */
    if (sek.dataset.sag === 'secili' && VS.st.sec && VS.st.sec.tur === 'k') { VS.st.sec = null; VS.yenile('plan'); }
    VS.ozellik.yer.kok = ''; VS.sagSekme(sek.dataset.sag); $('#sag').scrollTop = 0; return;
  }
  const b = e.target.closest('[data-islem]');
  if (!b || b.tagName === 'INPUT') return;
  const i = b.dataset.islem;
  if (VS.panelEk && VS.panelEk.tikla(i, b)) return;
  if (VS.soru && VS.soru.tikla(i, b)) return;
  const k = b.dataset.k ? v().karakterler.find(x => x.id === b.dataset.k) : null;
  const idx = Number(b.dataset.i);
  const yeni = (bol, oge) => yeniOge(b, bol, oge);
  if (i === 'nesne-sec') { VS.ozellik.ac('n:' + b.dataset.id); return; }
  if (i === 'hazirlik-git') {
    const y = b.dataset.gitYer;
    if (y === 'katalog') { VS.st.sol = 'sablon'; VS.yenile('sol'); if (VS.akisDuzen && VS.st.orta && VS.st.orta !== 'plan') VS.akisDuzen.gorunumSec('plan', false); if (VS.darSekme && VS.ekran.tek()) VS.darSekme('nesne'); else { const s = $('#sol .sekmeler'); s.classList.remove('oz-isaret'); void s.offsetWidth; s.classList.add('oz-isaret'); } }
    else if (y === 'kisiler') VS.ozellik.git('@kisiler');
    else { const [kok, bol] = y.split('/'); VS.ozellik.ac(kok, bol || ''); }
    return;
  }
  if (i === 'kaplama') {
    const o = v().oda, alan = b.dataset.alan, t = b.dataset.tur, K = (VS.KAPLAMA[alan] || {})[t];
    if (!K) return;
    VS.kayitNoktasi();
    if (alan === 'duvar') { o.duvarTur = t; if (K.boya) o.duvarRenk = K.boya; }
    else if (alan === 'zemin') { o.zeminTur = t; delete o.zeminDesen; o.zemin = K.boya || K.plan || o.zemin; }
    else o.tavanTur = t;
    VS.degisti('hepsi');
    return;
  }
  if (i === 'kaplama-temizle') { VS.kayitNoktasi(); v().oda.duvarKat = {}; VS.degisti('hepsi'); return; }
  if (i === 'dondur') VS.secileniDondur(1);
  else if (i === 'cogalt') VS.secileniCogalt();
  else if (i === 'sil') VS.secileniSil();
  else if (i === 'karakter-ekle') {
    const o = v().oda;
    VS.nesneEkle('karakter', o.w / 2, o.h / 2);
    VS.sagSekme('secili');
  } else if (i === 'karakter-sec') { VS.st.sec = {tur: 'k', id: b.dataset.id}; VS.sagSekme('secili'); VS.yenile('plan'); }
  else if (i === 'zenginlestir' && k) VS.hazirla.karakterden(k.id);
  else if (i === 'konu-ekle' && k) { VS.kayitNoktasi(); k.konular.push({id: VS.yeniId('t'), ad: icTd('Yeni konu'), anahtar: '', temkinli: '', acik: ''}); yeni('konular', k.konular[k.konular.length - 1].id); }
  else if (i === 'konu-sil' && k) { VS.kayitNoktasi(); k.konular.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'bilgi-ekle' && k) { VS.kayitNoktasi(); /* Öğrencinin kendisi olarak katıldığı olayda bilgi sır değildir; eşik karakterin başlangıç güveninin altında başlar */ const kend = v().meta.konum === 'kendisi', gb = Math.round(Number((k.kisilik || {}).guven ?? 40)); k.bilgiler.push({id: VS.yeniId('b'), baslik: icTd(kend ? 'Yeni bilgi' : 'Yeni gizli bilgi'), anahtar: '', esik: kend ? Math.max(0, Math.min(50, gb - 10)) : 50, acilis: '', kacamak: '', ima: '', devam: '', ipucu: [], kendiliginden: false}); yeni('bilgiler', k.bilgiler[k.bilgiler.length - 1].id); }
  else if (i === 'bilgi-sil' && k) { VS.kayitNoktasi(); k.bilgiler.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'araya-ekle' && k) { VS.kayitNoktasi(); k.araya.push({id: VS.yeniId('a'), anahtar: '', soz: '', etki: {guven: 0, gerginlik: 0}}); yeni('araya', k.araya[k.araya.length - 1].id); }
  else if (i === 'araya-sil' && k) { VS.kayitNoktasi(); k.araya.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'olay-tur') {
    const t = b.dataset.t, m = v().meta;
    if (!VS.OLAY_TURU[t] || m.tur === t) return;
    VS.kayitNoktasi();
    Object.assign(m, {tur: t, altTur: '', konum: null, degerlendirme: null, erisim: null, gizlilik: null});
    VS.olayTuruDuzelt(m);
    if (m.konum === 'kendisi') m.ogrenciRolu = 'Öğrenci';
    if (m.degerlendirme === 'gorev' && !m.gorevler.length) m.gorevler = VS.gorevUret(v());
    VS.degisti('hepsi');
    VS.tost(VS.OLAY_TURU[t].ad + ' türü seçildi. Konum, değerlendirme ve gizlilik bu türün varsayılanlarına göre ayarlandı.', 3600);
  }
  else if (i === 'gorev-ekle') {
    VS.kayitNoktasi();
    const m = v().meta, tur = ['konus', 'ipucu', 'bilgi', 'al', 'eylem', 'konu', 'yardim'].find(x => VS.gorevSecenek(v(), x).length) || 'konus';
    const ilk = (VS.gorevSecenek(v(), tur)[0] || [''])[0];
    m.gorevler.push({id: VS.yeniId('g'), ad: icTd('Yeni görev'), kosul: {tur, ref: ilk}});
    yeni('gorevler', m.gorevler[m.gorevler.length - 1].id);
  }
  else if (i === 'gorev-sil') { VS.kayitNoktasi(); v().meta.gorevler.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'olcek-sablon' || i === 'olcek-ekle') {
    const m = v().meta, S = OLCEK_SABLON.find(x => x.id === ($('#olcek-sablon') || {}).value);
    if (i === 'olcek-sablon' && !S) { VS.tost('Önce bir şablon seçiniz.'); return; }
    VS.kayitNoktasi(); olcekDuzelt(m);
    const o = i === 'olcek-sablon' ? olcekSablondan(S) : {id: VS.yeniId('o'), ad: icTd('Yeni ölçek'), cerceve: '', aciklama: '', bas: 50, iyi: 'yuksek', goster: false, dakika: 0, dur: '', sonra: 0, etkiler: [],
      dilimler: OLCEK_DILIM.hedef.map(([alt, ad, metin]) => ({alt, ad: icTd(ad), metin: icTd(metin)})), kaynak: []};
    m.olcekler.push(o); yeni('olcekler', o.id);
    VS.tost(i === 'olcek-sablon' ? VS.t('Ölçek eklendi: {0} etki olaydaki öğelere göre hazırlandı.', [o.etkiler.length]) : VS.t('Ölçek eklendi.'), 3400);
  }
  else if (i.startsWith('olcek-')) {
    const m = v().meta, o = (m.olcekler || [])[idx], j = Number(b.dataset.j);
    if (!o) return;
    VS.kayitNoktasi(); olcekDuzelt(m);
    if (i === 'olcek-sil') m.olcekler.splice(idx, 1);
    else if (i === 'olcek-etki-ekle') { const l = olcekOgeleri(v(), 'kod'); o.etkiler.push({tur: 'kod', ref: (l[0] || [''])[0], deger: 3}); }
    else if (i === 'olcek-etki-sil') o.etkiler.splice(j, 1);
    else if (i === 'olcek-dilim-ekle') { o.dilimler.push({alt: 50, ad: icTd('Yeni dilim'), metin: ''}); acikBolum.add('olcek-dilim-' + o.id); }
    else if (i === 'olcek-dilim-sil') o.dilimler.splice(j, 1);
    else if (i === 'olcek-kaynak-sil') o.kaynak.splice(j, 1);
    else if (i === 'olcek-kaynak-ekle') { const k = ($('#olcek-kaynak-' + idx) || {}).value; if (k && !o.kaynak.includes(k)) o.kaynak.push(k); }
    VS.degisti('hepsi');
  }
  else if (i === 'yk-sihirbaz') VS.pedagoji.sihirbaz();
  else if (i === 'yk-kaldir') {
    if (!await VS.onay('Yaklaşım kaldırılsın mı?', 'Adımlar, brifing eki ve onaylanmamış etkileşim önerileri kaldırılacaktır. Yaklaşımla eklenen karakter, nesne ve konuşma konuları olayda kalır; isterseniz bunları ayrıca silebilirsiniz.', 'Kaldır', 'tehlike')) return;
    VS.kayitNoktasi(); VS.pedagoji.kaldir(v()); VS.degisti('hepsi'); VS.tost('Pedagojik yaklaşım kaldırıldı.');
  }
  else if (i === 'yk-adim-ekle' && v().meta.yaklasim) { VS.kayitNoktasi(); v().meta.yaklasim.adimlar.push({id: VS.yeniId('a'), ad: icTd('Yeni adım'), kosul: {tur: 'davranis', ref: 'acik_soru'}}); const l = v().meta.yaklasim.adimlar; yeni('yaklasim', l[l.length - 1].id); }
  else if (i === 'yk-adim-sil' && v().meta.yaklasim) { VS.kayitNoktasi(); v().meta.yaklasim.adimlar.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'gorev-uret') {
    const l = VS.gorevUret(v());
    if (!l.length) { VS.tost('Görev üretmek için olaya muhatap etmen, ipucu nesnesi ya da eylem ekleyiniz.'); return; }
    if (v().meta.gorevler.length && !await VS.onay('Görevler yeniden üretilsin mi?', 'Mevcut görev listesi olaydaki kişi, bilgi, ipucu ve eylemlerden oluşturulan listeyle değiştirilecektir.', 'Üret')) return;
    VS.kayitNoktasi(); v().meta.gorevler = l; VS.degisti('hepsi'); VS.tost(l.length + ' görev oluşturuldu.');
  }
  else if (i === 'etmen-sec' && k) {
    const t = b.dataset.t;
    if (VS.etmenTuru(k) === t) return;
    VS.kayitNoktasi();
    k.etmen = t;
    if (t === 'tanik' && !(k.etkilenme || []).length) {
      const m = v().karakterler.find(x => x.id !== k.id && VS.etmenTuru(x) === 'muhatap');
      k.etkilenme = m ? [{kaynak: m.id, oran: 50, yon: 'ayni'}] : [];
    }
    VS.degisti('hepsi');
    VS.tost(k.ad + ': ' + VS.kucukHarf(VS.t(VS.ETMEN[t].uzun)) + '.', 2200);
  }
  else if (i === 'etkilenme-ekle' && k) {
    const m = v().karakterler.find(x => x.id !== k.id && ['muhatap', 'tanik'].includes(VS.etmenTuru(x)) && !(k.etkilenme || []).some(e => e.kaynak === x.id))
      || v().karakterler.find(x => x.id !== k.id && ['muhatap', 'tanik'].includes(VS.etmenTuru(x)));
    if (!m) return;
    VS.kayitNoktasi(); (k.etkilenme = k.etkilenme || []).push({kaynak: m.id, oran: 50, yon: 'ayni'}); yeni('etkilenme', 'e' + (k.etkilenme.length - 1));
  }
  else if (i === 'etkilenme-sil' && k) { VS.kayitNoktasi(); k.etkilenme.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'eylem-ekle' && k) {
    VS.kayitNoktasi();
    const n = (k.eylemler || []).filter(e => e.tur === 'beklenen').length;
    (k.eylemler = k.eylemler || []).push({id: VS.yeniId('e'), ad: icTd('Yeni eylem'), tur: 'beklenen', sira: n + 1, aciklama: ''});
    yeni('eylemler', k.eylemler[k.eylemler.length - 1].id);
  }
  else if (i === 'eylem-sil' && k) { VS.kayitNoktasi(); k.eylemler.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'eylem-seti' && k) {
    const set = VS.EYLEM_SETI[($('#eylem-seti') || {}).value];
    if (!set) { VS.tost('Önce bir eylem seti seçiniz.'); return; }
    VS.kayitNoktasi();
    const ofs = (k.eylemler || []).reduce((m, e) => Math.max(m, Number(e.sira) || 0), 0);
    k.eylemler = (k.eylemler || []).concat(set.l.map(([ad, tur, sira]) => ({id: VS.yeniId('e'), ad, tur, sira: sira ? sira + ofs : null, aciklama: ''})));
    VS.degisti('hepsi');
    VS.tost(set.l.length + ' eylem eklendi.');
  }
  else if (i === 'rehber-ipucu-ekle' && k) { VS.kayitNoktasi(); k.rehber = k.rehber || {yonerge: '', ipuclari: [], ceza: 0}; k.rehber.ipuclari.push(''); yeni('rehberlik', 'i' + (k.rehber.ipuclari.length - 1)); }
  else if (i === 'rehber-ipucu-sil' && k) { VS.kayitNoktasi(); k.rehber.ipuclari.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'akis-ac') { if (VS.st.mod !== 'tasarla') VS.modSec('tasarla'); if (VS.akisDuzen) VS.akisDuzen.ac(b.dataset.id); }
  else if (i === 'akis-git') { if (VS.st.mod !== 'tasarla') VS.modSec('tasarla'); if (VS.akisDuzen) VS.akisDuzen.gorunumSec('akis'); }
  else if (i === 'matris-git') { if (VS.st.mod !== 'tasarla') VS.modSec('tasarla'); if (VS.akisDuzen) VS.akisDuzen.gorunumSec('matris'); }
  else if (i === 'kiyafet-uygula') {
    const c = v().karakterler.find(x => x.id === b.dataset.k), k = c && VS.KIYAFET[c.gorunum.kiyafet];
    if (!k) { VS.tost('Önce bir hazır kıyafet seçiniz.'); return; }
    VS.kayitNoktasi(); Object.assign(c.gorunum, k.ayar); VS.degisti('hepsi'); VS.tost(c.ad + ': ' + k.ad.toLocaleLowerCase('tr-TR') + ' giydirildi.');
  }
  else if (i === 'gorsel-yukle' || i === 'glb-yukle') {
    const yol = b.dataset.yol;
    VS.dosyaSec(i === 'glb-yukle' ? '.glb' : 'image/*', eklenen => {
      const [o, a] = hedef(yol);
      const ilk = eklenen.find(x => x.tur === (i === 'glb-yukle' ? 'glb' : 'gorsel'));
      if (o && ilk) { o[a] = ilk.id; VS.degisti('hepsi'); }
    }, false);
  } else if (i === 'kisi-onizle' && k) {
    b.disabled = true; b.textContent = 'Hazırlanmaktadır…';
    try {
      await VS.dunya.yukle(() => {});
      const url = await VS.dunya.karakterResmi(k);
      kisiResim.set(k.id, {anahtar: JSON.stringify([k.yas, k.beden, k.gorunum]), url});
    } catch (e) { VS.tost('Önizleme hazırlanamadı. İnternet bağlantınızı denetleyiniz.'); }
    sag();
  } else if (i === 'yuz-degistir' && k) {
    VS.kayitNoktasi(); k.gorunum.yuz = Math.floor(Math.random() * 1e6); VS.degisti('hepsi');
    VS.tost('Yeni yüz biçimi seçildi. Görmek için önizlemeyi güncelleyiniz.');
  } else if (i === 'gorunum-oner' && k) {
    VS.kayitNoktasi();
    const yeni = VS.insanGorunum(k.yas, (k.beden || {}).cinsiyet, Math.random());
    k.gorunum = Object.assign({}, k.gorunum, yeni, {renk: k.gorunum.renk, yuz: k.gorunum.yuz});
    VS.degisti('hepsi');
  } else if (i === 'atolye-duzenle') VS.atolye.ac(b.dataset.id);
  else if (i === 'ozel-sil') VS.atolye.sil(b.dataset.id);
  else if (i === 'pilot') {
    const n = Number(($('#pilot-n') || {}).value) || 30;
    b.disabled = true; b.textContent = 'Çalışıyor…';
    await new Promise(r => setTimeout(r, 30));
    try {
      const S = VS.analiz.cozumle(VS.analiz.sentetikSinif(JSON.parse(JSON.stringify(v())), {n}));
      VS.modal({baslik: 'Sentetik sınıfla pilot uygulama', govde: VS.analiz.html(S, {sentetik: true}), dugmeler: [{ad: 'Kapat', tur: 'ana'}], genis: true});
    } catch (e) { console.warn(e); VS.tost('Pilot uygulama çalıştırılamadı: ' + e.message, 5200); }
    b.disabled = false; b.textContent = 'Pilotu çalıştır';
  }
  else if (i === 'test') {
    testSonuc = VS.sentetikTest(JSON.parse(JSON.stringify(v()))); VS.st.denendi = v().kimlik;
    sag();
  } else if (i === 'prova-sifirla') { provaKur(prova.kid); sag(); }
}
$('#sag').addEventListener('click', panelTikla);
function panelDegis(e) {
  const el = e.target;
  if (VS.panelEk && VS.panelEk.degis(el)) return;
  const gm = /^meta\.gorevler\.(\d+)\.kosul\.tur$/.exec(el.dataset && el.dataset.yol || '');
  if (gm) { const g = v().meta.gorevler[+gm[1]]; if (g) { g.kosul.ref = (VS.gorevSecenek(v(), g.kosul.tur)[0] || [''])[0]; VS.degisti('hepsi'); } }
  const om = /^meta\.olcekler\.(\d+)\.etkiler\.(\d+)\.tur$/.exec(el.dataset && el.dataset.yol || '');
  if (om) { const e = ((v().meta.olcekler || [])[+om[1]] || {etkiler: []}).etkiler[+om[2]]; if (e) { e.ref = (olcekOgeleri(v(), e.tur)[0] || [''])[0]; VS.degisti('hepsi'); } }
  const ym = /^meta\.yaklasim\.adimlar\.(\d+)\.kosul\.tur$/.exec(el.dataset && el.dataset.yol || '');
  if (ym && VS.pedagoji) { VS.pedagoji.adimTurDegisti(v(), +ym[1]); VS.degisti('hepsi'); }
  if (el.dataset && el.dataset.yol === 'meta.altTur' && v().meta.tur === 'danismanlik' && el.value === 'psikolojik' && v().meta.gizlilik !== 'ogrencide') {
    v().meta.gizlilik = 'ogrencide'; VS.degisti('hepsi');
    VS.tost('Psikolojik danışmada rapor öğrencide kalır; öğretim elemanına yalnızca kullanım bilgisi gider. Bu ayar değiştirilebilir.', 4200);
  }
  if (el.dataset && el.dataset.yol === 'meta.konum' && el.value === 'kendisi') v().meta.ogrenciRolu = 'Öğrenci';
  if (el.id === 'prova-k') { provaKur(el.value); sag(); return; }
  if (el.dataset && el.dataset.islem === 'ipucu-bag') {
    const k = v().karakterler.find(x => x.id === el.dataset.k);
    const b = k && k.bilgiler[Number(el.dataset.i)];
    if (!b) return;
    VS.kayitNoktasi();
    b.ipucu = b.ipucu || [];
    if (el.checked) { if (!b.ipucu.includes(el.dataset.n)) b.ipucu.push(el.dataset.n); } else b.ipucu = b.ipucu.filter(x => x !== el.dataset.n);
    VS.degisti(['plan'], true);
  }
}
$('#sag').addEventListener('change', panelDegis);
/* Başka bir görünümde aynı düzenleyiciler: karakterin tek bir bölümü, nesnenin ve olayın bütün ayarları */
VS.paneller = {
  bagla: kap => { baglaAlanlar(kap); kap.addEventListener('click', panelTikla); kap.addEventListener('change', panelDegis); },
  /* anahtar: kimlik, kisilik, gostergeler, konular, bilgiler, tepkiler, cumleler, araya, etkilenme, eylemler, rehberlik */
  karakterBolum: (c, anahtar) => { const b = karakterKok(c).bolumler.find(x => x.k === anahtar); return b ? VS.ozellik.duz(b, acikBolum) : ''; },
  /* Az sayıdaki öğenin kartları düzenleme başlarken açık gelir */
  ogeAc: (c, anahtar) => { const b = karakterKok(c).bolumler.find(x => x.k === anahtar), l = b && b.ogeler ? b.ogeler() : []; if (l.length < 4) l.forEach(x => acikBolum.add('oge:' + b.k + ':' + x.k)); },
  nesne: n => { const k = nesneKok(n); return k.hizli + k.bolumler.map(b => `<div class="baslik">${b.ad}</div>${VS.ozellik.duz(b, acikBolum)}`).join(''); },
  olay: () => { const k = olayKok(); return k.bolumler.map(b => `<details class="kart" data-ac="olay:${b.k}"${acikBolum.has('olay:' + b.k) ? ' open' : ''}><summary>${b.ad}</summary>${VS.ozellik.duz(b, acikBolum)}</details>`).join('') + (k.son || ''); }
};
$('#sag').addEventListener('submit', e => {
  if (e.target.id !== 'prova-form') return;
  e.preventDefault();
  const g = $('#prova-girdi'), t = g.value.trim();
  if (!t || !prova.motor) return;
  const once = Object.fromEntries(prova.motor.gostergeDurum(prova.kid).map(g => [g.ref, g.deger]));
  const r = prova.motor.isle(prova.kid, t);
  /* Bu cümleyle değişen göstergeler; değişimin iyi yönde olup olmadığı rengiyle belirtilir */
  const dgos = prova.motor.gostergeDurum(prova.kid).map(g => ({ad: g.ad, f: Math.round(g.deger) - Math.round(once[g.ref] ?? g.deger), y: g.iyi})).filter(g => g.f).map(g => ({ad: g.ad, f: g.f, iyi: (g.f > 0) === (g.y === 'yuksek')}));
  prova.satir.push({o: false, metin: t, kod: r.kod, dg: r.dg, dr: r.dr, dgos});
  const ad = id => (v().karakterler.find(x => x.id === id) || {}).ad || '';
  for (const s of r.satirlar) prova.satir.push({o: true, metin: s.metin, beden: s.tur === 'beden', kim: s.kim !== prova.kid ? ad(s.kim) : ''});
  sag();
  const g2 = $('#prova-girdi'); if (g2) g2.focus();
});

/* Oda boyutu değişimi: _oda.w ve _oda.h alanları ayrı işlenir */
$('#sag-ic').addEventListener('change', e => {
  const el = e.target;
  if (!el.dataset || !/^_oda\.[wh]$/.test(el.dataset.yol || '')) return;
  const m = parseFloat(String(el.value).replace(',', '.'));
  if (!isFinite(m)) return;
  const hucre = Math.max(6, Math.min(80, Math.round(m / VS.HUC)));
  const o = v().oda, yw = el.dataset.yol.endsWith('w') ? hucre : o.w, yh = el.dataset.yol.endsWith('h') ? hucre : o.h;
  if (yw === o.w && yh === o.h) return;
  VS.kayitNoktasi();
  const eski = o.duvar, yeni = [];
  for (let y = 0; y < yh; y++) {
    let s = '';
    for (let x = 0; x < yw; x++) {
      const kenar = x === 0 || y === 0 || x === yw - 1 || y === yh - 1;
      const eskiIc = y > 0 && x > 0 && y < o.h - 1 && x < o.w - 1 && eski[y] && eski[y][x] === '1';
      s += kenar || eskiIc ? '1' : '0';
    }
    yeni.push(s);
  }
  if (o.duvarKat) {
    const yk = {};
    for (const [k, t] of Object.entries(o.duvarKat)) {
      let [x, y] = k.split(',').map(Number);
      if (x === o.w - 1) x = yw - 1;
      if (y === o.h - 1) y = yh - 1;
      if (x < yw && y < yh) yk[x + ',' + y] = t;
    }
    o.duvarKat = yk;
  }
  o.w = yw; o.h = yh; o.duvar = yeni;
  for (const n of v().nesneler) { const [fw, fd] = VS.ayak(n); n.x = Math.max(0, Math.min(yw - fw, n.x)); n.y = Math.max(0, Math.min(yh - fd, n.y)); }
  for (const c of v().karakterler.concat([v().baslangic])) { c.x = Math.max(1, Math.min(yw - 2, c.x)); c.y = Math.max(1, Math.min(yh - 2, c.y)); }
  VS.degisti('hepsi'); VS.planSigdir();
});
}
