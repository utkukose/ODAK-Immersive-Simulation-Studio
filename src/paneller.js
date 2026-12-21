/* ODAK: kitaplık ve ayar panelleri */
{
const VS = globalThis.VS, $ = VS.$, $$ = VS.$$, esc = VS.esc;
const v = () => VS.st.vaka;
const icTd = s => VS.td(VS.olayDili ? VS.olayDili(v()) : 'tr', s);
const acikBolum = new Set(['kimlik', 'bilgiler', 'eylemler', 'rehberlik', 'etkilenme']);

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
    let h = `<p class="not">${esc(VS.t(matchMedia('(pointer: coarse)').matches ? 'Nesneyi plana sürükleyip bırakınız ya da önce nesneye, sonra plana dokununuz.' : 'Nesneyi plana sürükleyip bırakınız ya da önce nesneye, sonra plana tıklayınız.'))}</p>`;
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
    VS.degisti('hepsi'); VS.tost('Görsel plan altlığı yapıldı. Saydamlığı Seçili sekmesindeki oda ayarlarından değiştirebilirsiniz.');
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

/* ---------- Sağ panel ---------- */
VS.sagSekme = ad => { VS.st.sag = ad; sag(); if (VS.rehber) VS.rehber.kontrol(); };
const YON = [[0, 'Kuzey (planın üstü)'], [1, 'Doğu (planın sağı)'], [2, 'Güney (planın altı)'], [3, 'Batı (planın solu)']];

function odaPaneli() {
  const o = v().oda, H = VS.HUC;
  const vs = (et, yol, d) => varlikSec(et, yol, d, 'gorsel');
  return `<div class="baslik">Oda</div><p class="not">Plandan bir nesne ya da karakter seçtiğinizde ayarları burada görünür.</p>
    <div class="iki">${A.sayi('Genişlik (m)', '_oda.w', o.w * H, 3, 40, 0.5)}${A.sayi('Derinlik (m)', '_oda.h', o.h * H, 3, 40, 0.5)}</div>
    ${A.kaydir('Duvar yüksekliği', 'oda.yukseklik', o.yukseklik || 2.8, 2.4, 5, 0.1, 'm')}
    ${kaplamaBolumu(o)}
    <div class="baslik">Özel dokular</div>
    ${vs('Zemin dokusu', 'oda.zeminDoku', o.zeminDoku)}${vs('Duvar dokusu', 'oda.duvarDoku', o.duvarDoku)}
    <p class="not" style="margin-top:-4px">Yüklediğiniz bir görsel seçilirse kaplamanın yerine kullanılır.</p>
    ${vs('Plan altlığı', 'oda.altlik', o.altlik)}
    ${o.altlik ? A.kaydir('Altlık saydamlığı', 'oda.altlikSaydam', Math.round((o.altlikSaydam ?? 0.55) * 100) / 100, 0.1, 1, 0.05, 'kat') : ''}
    <p class="not">Plan altlığı, gerçek bir mekânın krokisini ya da fotoğrafını planın altına yerleştirerek ortamı ona göre çizmenizi sağlar. Altlık 3B görünümde kullanılmaz.</p>`;
}
function kaplamaBolumu(o) {
  const ok = VS.odaKaplama(o, v().meta), K = VS.KAPLAMA;
  const hucre = Object.keys(o.duvarKat || {}).filter(k => { const [x, y] = k.split(',').map(Number); return (o.duvar[y] || '')[x] === '1'; }).length;
  return `<div class="baslik">Kaplamalar</div>
    <div class="kp-bolum"><span class="kp-et">Duvarlar</span>${kaplamaSecici('duvar', ok.duvar, 'kaplama', 'Duvar kaplaması')}</div>
    ${K.duvar[ok.duvar].boya ? A.renk('Duvar rengi', 'oda.duvarRenk', o.duvarRenk || K.duvar[ok.duvar].boya) : ''}
    <p class="not">${hucre ? hucre + ' duvar hücresinde farklı kaplama var. ' : ''}Tek tek duvarlara farklı kaplama (cam bölme, tuğla, fayans gibi) uygulamak için plandaki Kaplama aracını kullanınız.</p>
    ${hucre ? `<div class="dugme-sira" style="justify-content:flex-start;margin:-4px 0 12px">${dugme('kaplama-temizle', 'Hücre kaplamalarını kaldır')}</div>` : ''}
    <div class="kp-bolum"><span class="kp-et">Zemin</span>${kaplamaSecici('zemin', ok.zemin, 'kaplama', 'Zemin kaplaması')}</div>
    ${K.zemin[ok.zemin].boya ? A.renk('Zemin rengi', 'oda.zemin', o.zemin || K.zemin[ok.zemin].boya) : ''}
    <div class="kp-bolum"><span class="kp-et">Tavan</span>${kaplamaSecici('tavan', ok.tavan, 'kaplama', 'Tavan kaplaması')}</div>`;
}
function nesnePaneli(n) {
  const k = VS.tur(n.tip), y = `n:${n.id}`;
  const ip = n.ipucu || {};
  const bagli = [];
  for (const c of v().karakterler) for (const b of c.bilgiler) if ((b.ipucu || []).includes(n.id)) bagli.push(c.ad + ': ' + b.baslik);
  let h = `<div class="baslik">Seçili nesne</div><h3 style="font-size:20px;margin-bottom:10px">${esc(n.ad || k.ad)}</h3>
    <div class="dugme-sira" style="justify-content:flex-start;margin:0 0 14px">${dugme('dondur', 'Döndür')}${dugme('cogalt', 'Çoğalt')}${dugme('sil', 'Sil', 'tehlike')}</div>
    ${A.metin('Görünen ad', y + '.ad', n.ad || '', k.ad)}
    ${A.sec('Ön yüzün baktığı yön', y + '.rot', n.rot, YON, 'data-tur="sayi"')}`;
  if (k.ozel) h += `<div class="dugme-sira" style="justify-content:flex-start;margin:-4px 0 14px">${dugme('atolye-duzenle', 'Atölyede düzenle', '', `data-id="${k.ozel.id}"`)}${dugme('ozel-sil', 'Paletten kaldır', 'tehlike', `data-id="${k.ozel.id}"`)}</div>`;
  const nEyl = k.ozel ? ((k.ozel.etkilesim || {}).eylemler || []) : [];
  if (nEyl.length) h += `<div class="kart"><b style="font-weight:600">Nesne eylemleri</b><p class="not" style="margin:4px 0 8px">Öğrenci nesneyle etkileşime geçtiğinde bu eylemlerden birini uygular ve tanımlanan dönütü görür. Eylemler atölyede düzenlenir; etkileşim akışında “Nesneye eylem uygulandığında” tetiğiyle başka olaylara bağlanabilir.</p><ul class="duz">${nEyl.map(e => `<li>${esc(e.ad)}${e.beklenen ? ' <span class="rozet iyi">beklenen' + (e.sira ? ', ' + e.sira + '. sıra' : '') + '</span>' : ''}${e.sonuc ? `<br><small class="not">${esc(e.sonuc)}</small>` : ''}</li>`).join('')}</ul></div>`;
  if (n.tip === 'gorsel' || n.tip === 'poster') {
    h += varlikSec('Görsel', y + '.varlik', n.varlik, 'gorsel') + `<div class="dugme-sira" style="justify-content:flex-start;margin:-4px 0 12px">${dugme('gorsel-yukle', 'Yeni görsel yükle', '', `data-yol="${y}.varlik"`)}</div>`
      + A.kaydir('Genişlik', y + '.genislik', n.genislik || 1, 0.5, 4, 0.1, 'm') + A.kaydir('Yükseklik', y + '.yukseklik', n.yukseklik || 1, 0.3, 2.6, 0.05, 'm');
  }
  h += `<div class="baslik">İpucu</div>${A.kutu('Bu nesne bir ipucu', y + '.ipucu.acik', ip.acik, true)}`;
  if (ip.acik) {
    h += A.metin('İpucu başlığı', y + '.ipucu.baslik', ip.baslik || '', 'Masadaki faturalar')
      + A.uzun('Öğrenci incelediğinde gördüğü', y + '.ipucu.aciklama', ip.aciklama || '', 3, 'Son ödeme tarihi geçmiş elektrik faturaları.')
      + A.metin('Anahtar sözcükler', y + '.ipucu.anahtar', ip.anahtar || '', 'fatura, ödeme, borç')
      + `<p class="not" style="margin-top:-6px">Öğrenci görüşmede bu sözcüklerden birini kullanırsa ipucuna değinmiş sayılır ve bağlı gizli bilgilerin açılması kolaylaşır.</p>`
      + varlikSec('Yakın görünüm görseli (isteğe bağlı)', y + '.ipucu.gorsel', ip.gorsel, 'gorsel')
      + `<p class="not">${bagli.length ? 'Bağlı gizli bilgiler: ' + bagli.map(esc).join('; ') : 'Bu ipucunu bir gizli bilgiye bağlamak için karakterin Gizli bilgiler bölümünü kullanınız.'}</p>`;
  } else h += `<p class="not">İpucu olarak işaretlenen nesneler öğrenci tarafından incelenebilir ve raporda ölçülür. İşaretlenmeyen nesneler de incelenebilir, ancak dikkat çekici bir şey göstermez.</p>`;
  h += `<div class="baslik">Etkileşim</div>${A.kutu('Öğrenci bu nesneyi alabilir (çantaya girer)', y + '.tasinir', n.tasinir, true)}${A.kutu('Başlangıçta gizli (bir etkileşimle görünür olur)', y + '.gizli', n.gizli, true)}`;
  h += ilgiliEtkilesimler('n:' + n.id, `Alınabilir nesneler karakterlere gösterilebilir ya da başka nesnelerde kullanılabilir. Tepkileri Akış ve Matris görünümlerinden tanımlayınız.`);
  const yz = n.yuzey || {};
  if (n.tip !== 'gorsel' && n.tip !== 'poster') h += `<div class="baslik">Yüzey görseli</div>${varlikSec('Görsel', y + '.yuzey.gorsel', yz.gorsel, 'gorsel')}<div class="dugme-sira" style="justify-content:flex-start;margin:-4px 0 10px">${dugme('gorsel-yukle', 'Görsel yükle', '', `data-yol="${y}.yuzey.gorsel"`)}</div>`
    + (yz.gorsel ? A.sec('Yerleşim', y + '.yuzey.yer', yz.yer || 'on', [['on', 'Ön yüz'], ['ust', 'Üst yüz'], ['kapla', 'Bütün yüzeyi kapla']], 'data-yeniden') : '')
    + `<p class="not">Ekrandaki görüntü, pano, belge sayfası, cihaz etiketi ya da kurum logosu gibi görseller nesnenin üzerinde görünür.</p>`;
  return h;
}
function ilgiliEtkilesimler(ref, not) {
  const l = VS.akisDuzen ? VS.akisDuzen.ilgili(ref) : [];
  return (l.length ? `<div class="liste">${l.map(k => `<button class="satir" data-islem="akis-ac" data-id="${esc(k.id)}"><span>${esc(k.ad || VS.akis.tetikCumle(k.tetik, v()))}${k.durum === 'oneri' ? ' (' + esc(VS.t('öneri')) + ')' : ''}</span></button>`).join('')}</div>` : '')
    + `<p class="not">${esc(not)}</p><div class="dugme-sira" style="justify-content:flex-start;margin:-2px 0 12px">${dugme('akis-git', 'Akışı aç')}${dugme('matris-git', 'Matrisi aç')}</div>`;
}
/* Etmen türü: öğrenci etmeni etkiler mi, etmen öğrenciye dönüt verir mi */
function etmenSecici(c) {
  const t = VS.etmenTuru(c), E = VS.ETMEN;
  const hucre = k => `<button type="button" role="radio" aria-checked="${t === k}" data-islem="etmen-sec" data-k="${c.id}" data-t="${k}" class="t-${k}"><b>${E[k].ad}</b><small>${esc({muhatap: 'Konuşur, yönlendirilir', edilgen: 'Eylem uygulanır, yanıt vermez', rehber: 'Yönerge ve ipucu verir', tanik: 'Diğer etmenlerden etkilenir'}[k])}</small></button>`;
  return `<div class="etmen-sec" role="radiogroup" aria-label="Etmen türü">
    <span></span><span class="eksen">Öğrenciye dönüt verir</span><span class="eksen">Dönüt vermez</span>
    <span class="eksen yan">Öğrenci etkiler</span>${hucre('muhatap')}${hucre('edilgen')}
    <span class="eksen yan">Etkilemez</span>${hucre('rehber')}${hucre('tanik')}
  </div><p class="not etmen-not">${esc(E[t].aciklama)}</p>`;
}
function karakterPaneli(c) {
  const y = `k:${c.id}`, ks = c.kisilik, tur = VS.etmenTuru(c);
  const ipuclari = v().nesneler.filter(n => n.ipucu && n.ipucu.acik);
  let h = `<div class="baslik">Seçili karakter</div><h3 style="font-size:20px;margin-bottom:10px">${esc(c.ad)}</h3>
    <div class="dugme-sira" style="justify-content:flex-start;margin:0 0 12px">${dugme('dondur', 'Döndür')}${dugme('cogalt', 'Çoğalt')}${dugme('sil', 'Sil', 'tehlike')}</div>
    ${etmenSecici(c)}
    ${VS.hazirla && VS.hazirla.modelVar() && VS.etmenTuru(c) === 'muhatap' ? `<div class="yz-kayit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/></svg><div><b>Diyalogları dil modeliyle zenginleştiriniz.</b> Yeni konular ve söyleyiş seçenekleri önerilir; yalnızca onayladıklarınız karaktere eklenir.<div style="margin-top:8px">${dugme('zenginlestir', 'Öneri al', 'koyu', `data-k="${c.id}"`)}</div></div></div>` : ''}`;
  h += bolum('kimlik', 'Kimlik', A.metin('Ad', y + '.ad', c.ad) + A.metin('Rolü', y + '.rol', c.rol, 'Hasta, 58 yaşında')
    + `<div class="iki">${A.sayi('Yaş', y + '.yas', c.yas, 3, 100)}${A.sec('Konuşma dili', y + '.uslup', c.uslup, [['yetiskin', 'Yetişkin'], ['genc', 'Genç']])}</div>`
    + `<div class="iki">${A.sec('Duruş', y + '.durus', c.durus, [['ayakta', 'Ayakta'], ['oturuyor', 'Oturur hâlde'], ['yatiyor', 'Yatar hâlde']], 'data-yeniden')}${A.sec('Ses', y + '.ses', c.ses, VS.SESLER)}</div>`
    + (c.durus === 'yatiyor' ? A.kutu('Gözleri kapalı', y + '.gozKapali', c.gozKapali) + `<p class="not" style="margin-top:-4px">Yatar hâldeki etmen, bulunduğu hücredeki yatak, sedye, muayene ya da ameliyat masasının üzerine yerleştirilir; altında bunlardan biri yoksa yerde yatar. Plandaki ok, başın yönünü gösterir.</p>` : '')
    + (tur === 'muhatap' ? A.uzun('Açılış cümlesi', y + '.acilis', c.acilis, 2) : '')
    + A.kutu('Başlangıçta ortamda değil (bir etkileşimle içeri girer)', y + '.disarida', c.disarida, true)
    + ilgiliEtkilesimler('k:' + c.id, 'Bu karakterin yer aldığı etkileşimler. Karakterin içeri girmesi, yürümesi, belge vermesi ya da gösterilen kanıta tepkisi Akış görünümünde tanımlanır.'));
  const g = c.gorunum;
  let gh = A.sec('Görünüm türü', y + '.gorunum.tip', g.tip, [['insan', 'Gerçekçi insan'], ['manken', 'Basit manken'], ['gorsel', 'Yüklenen görsel'], ['glb', '3B model (GLB)']], 'data-yeniden');
  if (g.tip === 'insan' && VS.insan) {
    const I = VS.insan, bd = Object.assign({cinsiyet: 'kadin', kilo: 0, kas: 0, boy: 0}, c.beden || {});
    const giysi = yuva => [['', 'Yok']].concat(Object.entries(I.GIYSI).filter(([, x]) => x.yuva === yuva).map(([k, x]) => [k, x.ad]));
    const ustTek = I.GIYSI[g.ust] && I.GIYSI[g.ust].altDa;
    gh += `<div class="kisi-onizle" id="kisi-onizle">${karakterResmi(c) ? `<img alt="${esc(VS.t('{ad} önizlemesi', {ad: c.ad}))}" src="${karakterResmi(c)}">` : '<span class="not">Önizleme için düğmeye basınız.</span>'}<button type="button" class="d kucuk" data-islem="kisi-onizle" data-k="${c.id}">Önizlemeyi güncelle</button></div>`
      + `<div class="iki">${A.sec('Cinsiyet', y + '.beden.cinsiyet', bd.cinsiyet, [['kadin', 'Kadın'], ['erkek', 'Erkek']], 'data-yeniden')}${A.sec('Ten rengi', y + '.gorunum.ten', g.ten, I.TEN)}</div>`
      + A.kaydir('Kilo', y + '.beden.kilo', bd.kilo, -1, 1, 0.05, 'beden') + A.kaydir('Kas', y + '.beden.kas', bd.kas, -1, 1, 0.05, 'beden') + A.kaydir('Boy', y + '.beden.boy', bd.boy, -1, 1, 0.05, 'beden')
      + `<div class="iki">${A.sec('Saç', y + '.gorunum.sac', g.sac, Object.entries(I.SAC))}${A.sec('Saç rengi', y + '.gorunum.sacRenk', g.sacRenk, VS.SAC_RENK.some(([k]) => k === g.sacRenk) ? VS.SAC_RENK : VS.SAC_RENK.concat([[g.sacRenk, 'Özel']]))}</div>`
      + `<div class="iki">${A.sec('Üst', y + '.gorunum.ust', g.ust, giysi('ust').slice(1), 'data-yeniden')}${A.renk('Üst rengi', y + '.gorunum.ustRenk', g.ustRenk || '#6b7480')}</div>`
      + (ustTek ? '' : `<div class="iki">${A.sec('Alt', y + '.gorunum.alt', g.alt, giysi('alt').slice(1))}${A.renk('Alt rengi', y + '.gorunum.altRenk', g.altRenk || '#3d5f8c')}</div>`)
      + (ustTek || g.ust === 'hoodie' ? '' : `<div class="iki">${A.sec('Dış giysi', y + '.gorunum.dis', g.dis || '', giysi('dis'), 'data-yeniden')}${g.dis ? A.renk('Dış giysi rengi', y + '.gorunum.disRenk', g.disRenk || '#5b4636') : '<span></span>'}</div>`)
      + `<div class="iki">${A.sec('Ayakkabı', y + '.gorunum.ayak', g.ayak, giysi('ayak').slice(1))}${A.renk('Ayakkabı rengi', y + '.gorunum.ayakRenk', g.ayakRenk || '#3b2a1e')}</div>`
      + `<div class="dugme-sira" style="justify-content:flex-start;margin:-2px 0 10px">${dugme('yuz-degistir', 'Başka bir yüz', '', `data-k="${c.id}"`)}${dugme('gorunum-oner', 'Yaşa göre giydir', '', `data-k="${c.id}"`)}</div>`
      + `<div class="baslik">Giydirme</div><div class="iki">${A.sec('Hazır kıyafet', 'k:' + c.id + '.gorunum.kiyafet', g.kiyafet || '', [['', 'Seçiniz']].concat(Object.entries(VS.KIYAFET).map(([k, x]) => [k, x.ad])))}<div class="alan"><span>&nbsp;</span>${dugme('kiyafet-uygula', 'Giydir', '', `data-k="${c.id}"`)}</div></div>`
      + varlikSec('Üst giysi deseni', y + '.gorunum.desen.ust', (g.desen || {}).ust, 'gorsel') + (g.dis ? varlikSec('Dış giysi deseni', y + '.gorunum.desen.dis', (g.desen || {}).dis, 'gorsel') : '') + (ustTek ? '' : varlikSec('Alt giysi deseni', y + '.gorunum.desen.alt', (g.desen || {}).alt, 'gorsel'))
      + ((g.desen && (g.desen.ust || g.desen.dis || g.desen.alt)) ? A.kaydir('Desen sıklığı', y + '.gorunum.desenTekrar', g.desenTekrar || 3, 1, 8, 1, 'yuzde') : '')
      + varlikSec('Yaka kartı görseli', y + '.gorunum.kart', g.kart, 'gorsel')
      + `<div class="dugme-sira" style="justify-content:flex-start;margin:-4px 0 8px">${dugme('gorsel-yukle', 'Görsel yükle', '', `data-yol="${y}.gorunum.desen.ust"`)}${dugme('gorsel-yukle', 'Yaka kartı yükle', '', `data-yol="${y}.gorunum.kart"`)}</div>`
      + `<p class="not">Desen görseli giysinin kumaşı gibi tekrar eder; kurum renkleri, forma deseni ya da logo kullanılabilir. Yaka kartı göğüs hizasında görünür. Gerçek kişilerin yüz fotoğraflarını yüklemeyiniz.</p>`
      + `<p class="not">Karakterler açık lisanslı (CC0) MakeHuman varlıklarından oluşturulur. Yaş, cinsiyet ve beden ayarları yüzü ve vücudu birlikte değiştirir.</p>`;
  }
  if (g.tip === 'manken') gh += A.renk('Kıyafet rengi', y + '.gorunum.renk', g.renk);
  if (g.tip === 'gorsel') gh += varlikSec('Görsel', y + '.gorunum.gorsel', g.gorsel, 'gorsel') + `<div class="dugme-sira" style="justify-content:flex-start;margin:-4px 0 8px">${dugme('gorsel-yukle', 'Görsel yükle', '', `data-yol="${y}.gorunum.gorsel"`)}</div><p class="not">Arka planı saydam, boydan bir kişi görseli kullanınız. Görsel, öğrenciye dönük duran bir pano olarak gösterilir.</p>`;
  if (g.tip === 'glb') gh += varlikSec('3B model', y + '.gorunum.glb', g.glb, 'glb') + `<div class="dugme-sira" style="justify-content:flex-start;margin:-4px 0 8px">${dugme('glb-yukle', 'GLB yükle', '', `data-yol="${y}.gorunum.glb"`)}</div><p class="not">MakeHuman ile oluşturulan model Blender üzerinden GLB olarak dışa aktarılabilir. Model boyu otomatik olarak ölçeklenir. Modelde animasyon varsa ilki oynatılır.</p>`;
  if (g.tip !== 'manken') gh += A.renk('Plandaki işaret rengi', y + '.gorunum.renk', g.renk);
  h += bolum('gorunum', 'Görünüm', gh);
  if (tur === 'tanik') h += etkilenmeBolumu(c);
  if (tur === 'edilgen') h += eylemBolumu(c);
  if (tur === 'rehber') h += rehberBolumu(c);
  if (tur === 'edilgen' || tur === 'rehber') return h;
  if (tur === 'tanik') return h + bolum('kisilik', 'Başlangıç durumu', A.kaydir('Başlangıç güveni', y + '.kisilik.guven', ks.guven, 0, 100, 1)
    + A.kaydir('Başlangıç gerginliği', y + '.kisilik.gerginlik', ks.gerginlik, 0, 100, 1)
    + `<p class="not">Tanığın hâli ortamdaki etiketinde ve raporda görünür. Etkileşim akışında “Güven bir düzeyi geçtiğinde” ya da “Gerginlik bir düzeyi geçtiğinde” tetikleriyle tanığa tepki verdirilebilir.</p>`);
  h += bolum('kisilik', 'Kişilik ve başlangıç durumu', A.kaydir('Başlangıç güveni', y + '.kisilik.guven', ks.guven, 0, 100, 1)
    + A.kaydir('Başlangıç gerginliği', y + '.kisilik.gerginlik', ks.gerginlik, 0, 100, 1)
    + A.kaydir('Yargıya duyarlılık', y + '.kisilik.hassasiyet', ks.hassasiyet, 0.5, 2, 0.1, 'kat')
    + A.kaydir('Savunmacılık', y + '.kisilik.savunma', ks.savunma, 0.5, 2, 0.1, 'kat')
    + `<p class="not">Yargıya duyarlılık, yargılayıcı ve suçlayıcı ifadelerin etkisini; savunmacılık, kapalı ve art arda sorulan soruların etkisini çarpar.</p>`
    + A.kutu('Teknik terimleri anlar (meslektaş)', y + '.meslektas', !!c.meslektas)
    + `<p class="not" style="margin-top:-6px">Hekim, hemşire ya da öğretim üyesi gibi meslektaşlar teknik terimlere olumsuz tepki vermez.</p>`);
  const konular = c.konular.map((t, i) => `<div class="kart">${A.metin('Konu', `${y}.konular.${i}.ad`, t.ad)}${A.metin('Anahtar sözcükler', `${y}.konular.${i}.anahtar`, t.anahtar, 'iş, çalış, vardiya')}
    ${A.uzun('Örnek sorular (isteğe bağlı, her satıra bir)', `${y}.konular.${i}.ornek`, t.ornek || '', 2, 'Ne iş yapıyorsunuz?')}
    ${A.uzun('Güven düşükken yanıtı', `${y}.konular.${i}.temkinli`, t.temkinli, 2)}${A.uzun('Güven yeterliyken yanıtı', `${y}.konular.${i}.acik`, t.acik, 2)}
    ${A.kutu('Her seferinde yanıtlansın (ör. talimatlar ve doğrulamalar)', `${y}.konular.${i}.tekrarli`, !!t.tekrarli)}
    ${dugme('konu-sil', 'Konuyu sil', 'tehlike', `data-k="${c.id}" data-i="${i}"`)}</div>`).join('');
  h += bolum('konular', `Konular (${c.konular.length})`, `<p class="not">Konular, karakterin açıkça konuşabildiği başlıklardır. Güven 40'ın altındayken kısa ve temkinli yanıt verir. Yanıt alanlarındaki her satır ayrı bir söyleyiş seçeneğidir; karakter aynı soruya ikinci kez farklı bir söyleyişle yanıt verir.</p>${konular}${dugme('konu-ekle', 'Konu ekle', '', `data-k="${c.id}"`)}`);
  const bilgiler = c.bilgiler.map((b, i) => {
    const bag = ipuclari.length ? `<div class="alan"><span>Bağlı ipuçları</span><div class="ipucu-bag">${ipuclari.map(n => `<label class="secim"><input type="checkbox" data-islem="ipucu-bag" data-k="${c.id}" data-i="${i}" data-n="${n.id}"${(b.ipucu || []).includes(n.id) ? ' checked' : ''}> ${esc(n.ipucu.baslik || VS.tur(n.tip).ad)}</label>`).join('')}</div></div>` : '<p class="not">Ortamda ipucu olarak işaretlenmiş nesne yok.</p>';
    return `<div class="kart">${A.metin('Başlık', `${y}.bilgiler.${i}.baslik`, b.baslik)}${A.metin('Anahtar sözcükler', `${y}.bilgiler.${i}.anahtar`, b.anahtar, 'ilaç, ağrı kesici, kutu')}
    ${A.uzun('Örnek sorular (isteğe bağlı, her satıra bir)', `${y}.bilgiler.${i}.ornek`, b.ornek || '', 2, 'Ağrınız için neler yapıyorsunuz?')}
    <p class="not" style="margin-top:-6px">Öğrencinin sorusu anahtar sözcüklerle eşleşmezse bu örneklere benzerliğine bakılır. Türkçe karakter kullanılmadan yazılan ve küçük yazım hatası içeren sözcükler de tanınır.</p>
    ${A.kaydir('Açılma eşiği (gereken güven)', `${y}.bilgiler.${i}.esik`, b.esik, 0, 100, 1)}
    ${A.uzun('Açıldığında söyledikleri', `${y}.bilgiler.${i}.acilis`, b.acilis, 3)}${A.uzun('Güven yetersizken kaçamak yanıtı', `${y}.bilgiler.${i}.kacamak`, b.kacamak, 2)}
    ${A.uzun('İma (isteğe bağlı)', `${y}.bilgiler.${i}.ima`, b.ima, 2, 'Güven eşiğe yaklaşınca açık uçlu sorulara verilen ipucu cümlesi')}
    ${A.uzun('Yeniden sorulunca eklediği ayrıntı (isteğe bağlı)', `${y}.bilgiler.${i}.devam`, b.devam || '', 2)}
    ${bag}${A.kutu('Güven yükselince kendiliğinden anlatabilir', `${y}.bilgiler.${i}.kendiliginden`, b.kendiliginden)}
    ${dugme('bilgi-sil', 'Gizli bilgiyi sil', 'tehlike', `data-k="${c.id}" data-i="${i}"`)}</div>`;
  }).join('');
  h += bolum('bilgiler', `Gizli bilgiler (${c.bilgiler.length})`, `<p class="not">Gizli bilgi, öğrencinin görüşmede açığa çıkarması beklenen bilgidir. Güven eşiğe ulaşmadan karakter kaçamak yanıt verir. Bağlı ipucunu bulmak ve görüşmede ona değinmek eşiği 10'ar puan düşürür.</p>${bilgiler}${dugme('bilgi-ekle', 'Gizli bilgi ekle', '', `data-k="${c.id}"`)}`);
  const araya = c.araya.map((a, i) => `<div class="kart">${A.metin('Tetikleyen sözcükler', `${y}.araya.${i}.anahtar`, a.anahtar)}${A.uzun('Araya girerken söylediği', `${y}.araya.${i}.soz`, a.soz, 2)}
    <div class="iki">${A.kaydir('Güvene etkisi', `${y}.araya.${i}.etki.guven`, (a.etki || {}).guven || 0, -20, 20, 1, 'isaret')}${A.kaydir('Gerginliğe etkisi', `${y}.araya.${i}.etki.gerginlik`, (a.etki || {}).gerginlik || 0, -20, 20, 1, 'isaret')}</div>
    ${dugme('araya-sil', 'Kuralı sil', 'tehlike', `data-k="${c.id}" data-i="${i}"`)}</div>`).join('');
  h += bolum('araya', `Araya girme (${c.araya.length})`, `<p class="not">Öğrenci başka bir karakterle konuşurken bu sözcükleri kullanırsa ${esc(c.ad)} araya girer. Etki, öğrencinin o sırada konuştuğu karaktere uygulanır.</p>${araya}${dugme('araya-ekle', 'Kural ekle', '', `data-k="${c.id}"`)}`);
  return h;
}
function etkilenmeBolumu(c) {
  const y = `k:${c.id}`, kaynaklar = v().karakterler.filter(k => k.id !== c.id && ['muhatap', 'tanik'].includes(VS.etmenTuru(k))).map(k => [k.id, k.ad]);
  const l = (c.etkilenme || []).map((e, i) => `<div class="kart">${A.sec('Etkilendiği etmen', `${y}.etkilenme.${i}.kaynak`, e.kaynak, kaynaklar.length ? kaynaklar : [['', 'Uygun etmen yok']])}
    <div class="iki">${A.kaydir('Etkilenme oranı', `${y}.etkilenme.${i}.oran`, e.oran, 0, 100, 5)}${A.sec('Yön', `${y}.etkilenme.${i}.yon`, e.yon, [['ayni', 'Aynı yönde'], ['ters', 'Ters yönde']])}</div>
    ${dugme('etkilenme-sil', 'Bağı sil', 'tehlike', `data-k="${c.id}" data-i="${i}"`)}</div>`).join('');
  return bolum('etkilenme', `Etkilenme bağları (${(c.etkilenme || []).length})`, `<p class="not">Kaynak etmenin güveni ya da gerginliği değiştiğinde değişimin seçilen oranı ${esc(c.ad)} için de uygulanır. Ters yönde bağ, örneğin kaynak sakinleştikçe tanığın gerginleşmesini sağlar. Tanıklar zincir hâlinde birbirini de etkileyebilir.</p>${l}${kaynaklar.length ? dugme('etkilenme-ekle', 'Bağ ekle', '', `data-k="${c.id}"`) : '<p class="not">Bağ kurmak için olaya muhatap ya da başka bir tanık etmen ekleyiniz.</p>'}`);
}
function eylemBolumu(c) {
  const y = `k:${c.id}`;
  const l = (c.eylemler || []).map((e, i) => `<div class="kart eylem-kart t-${esc(e.tur)}">${A.metin('Eylem', `${y}.eylemler.${i}.ad`, e.ad, 'Nabzın değerlendirilmesi')}
    <div class="iki">${A.sec('Türü', `${y}.eylemler.${i}.tur`, e.tur, VS.EYLEM_TUR, 'data-yeniden')}${e.tur === 'beklenen' ? A.sayi('Beklenen sıra', `${y}.eylemler.${i}.sira`, e.sira ?? '', 1, 50) : '<span></span>'}</div>
    ${A.uzun('Raporda görünecek açıklama (isteğe bağlı)', `${y}.eylemler.${i}.aciklama`, e.aciklama || '', 2)}
    ${dugme('eylem-sil', 'Eylemi sil', 'tehlike', `data-k="${c.id}" data-i="${i}"`)}</div>`).join('');
  const hazir = `<div class="iki"><label class="alan"><span>Hazır eylem seti</span><select id="eylem-seti"><option value="">Seçiniz</option>${Object.entries(VS.EYLEM_SETI).map(([k, x]) => `<option value="${k}">${esc(x.ad)}</option>`).join('')}</select></label><div class="alan"><span>&nbsp;</span>${dugme('eylem-seti', 'Ekle', '', `data-k="${c.id}"`)}</div></div>`;
  return bolum('eylemler', `Eylemler (${(c.eylemler || []).length})`, `<p class="not">Öğrenci ${esc(c.ad)} ile etkileşime geçtiğinde bu eylemlerden birini seçer. Beklenen adımlar sıra numarasına göre değerlendirilir; kaçınılması gereken bir eylem uygulanırsa puan düşer. ${esc(c.ad)} dönüt vermez; sonuç raporda görünür.</p>${l}<div class="dugme-sira" style="justify-content:flex-start;margin-bottom:10px">${dugme('eylem-ekle', 'Eylem ekle', '', `data-k="${c.id}"`)}</div>${hazir}`)
    + ilgiliEylemNotu(c);
}
function ilgiliEylemNotu(c) {
  return (c.eylemler || []).length ? `<p class="not">Bir eylemin ortamda sonucu olması isteniyorsa (monitörde değerin görünmesi, bir karakterin tepki vermesi gibi) Akış görünümünde “Edilgen etmene eylem uygulandığında” tetiği kullanılır.</p>` : '';
}
function rehberBolumu(c) {
  const y = `k:${c.id}`, R = c.rehber || {};
  const l = (R.ipuclari || []).map((t, i) => `<div class="kart">${A.uzun((i + 1) + '. ipucu', `${y}.rehber.ipuclari.${i}`, t, 2)}${dugme('rehber-ipucu-sil', 'İpucunu sil', 'tehlike', `data-k="${c.id}" data-i="${i}"`)}</div>`).join('');
  return bolum('rehberlik', 'Rehberlik', A.uzun('Yönerge (olay başlarken söylenir)', y + '.rehber.yonerge', R.yonerge || '', 3, 'Hastayı değerlendiriniz; gerekirse benden ipucu isteyebilirsiniz.')
    + `<div class="baslik">İpuçları (${(R.ipuclari || []).length})</div><p class="not">Öğrenci ipucu istediğinde sıradaki ipucu verilir. İlk ipucunu genel, sonrakileri giderek belirgin yazmanız önerilir.</p>${l}`
    + `<div class="dugme-sira" style="justify-content:flex-start;margin-bottom:10px">${dugme('rehber-ipucu-ekle', 'İpucu ekle', '', `data-k="${c.id}"`)}</div>`
    + A.kaydir('İpucu başına puan kesintisi', y + '.rehber.ceza', Number(R.ceza) || 0, 0, 20, 1));
}
function listeOzeti(c) {
  const t = VS.etmenTuru(c), ad = VS.t(VS.ETMEN[t].ad);
  if (t === 'edilgen') return VS.t('{ad}, {n} eylem', {ad, n: (c.eylemler || []).length});
  if (t === 'rehber') return VS.t('{ad}, {n} ipucu', {ad, n: ((c.rehber || {}).ipuclari || []).length});
  if (t === 'tanik') return VS.t('{ad}, {n} etkilenme bağı', {ad, n: (c.etkilenme || []).length});
  return VS.t('{ad}, {n} gizli bilgi', {ad, n: c.bilgiler.length});
}
function karakterListesi() {
  const sec = VS.st.sec;
  const l = v().karakterler.map(c => `<button class="satir" data-islem="karakter-sec" data-id="${c.id}" aria-current="${!!(sec && sec.tur === 'k' && sec.id === c.id)}"><span class="yuz" style="background:${esc(c.gorunum.renk)}">${esc((c.ad || '?').charAt(0).toLocaleUpperCase('tr-TR'))}</span><span><span translate="no">${esc(c.ad)}</span><small translate="no">${esc(c.rol)}</small><small class="etmen-yazi t-${VS.etmenTuru(c)}">${esc(listeOzeti(c))}</small></span></button>`).join('');
  return `<div class="baslik">Karakterler</div><div class="liste">${l || '<p class="not">Olayda henüz karakter yok.</p>'}</div>
    <div class="dugme-sira" style="justify-content:flex-start">${dugme('karakter-ekle', 'Karakter ekle', 'ana')}</div>
    <p class="not">Karakter eklendikten sonra plan üzerinde sürükleyerek yerleştirilir. Ayarlarını görmek için listeden seçiniz.</p>`;
}
function vakaPaneli() {
  const m = v().meta, yz = m.yz, ys = yz && yz.sayac || {};
  const kayit = yz ? `<div class="yz-kayit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/></svg><div><b>Hazırlama kaydı.</b> Senaryo ve diyaloglar ${esc(VS.kaynakAdi(yz.kaynak, yz.model))} desteğiyle hazırlanmıştır. Onaylanan öğe: ${ys.onay || 0}, düzenlenen: ${ys.duzen || 0}, çıkarılan: ${ys.red || 0}.${yz.tarih ? ' Tarih: ' + esc(new Date(yz.tarih).toLocaleDateString(VS.yerel())) + '.' : ''}</div></div>` : '';
  VS.olayTuruDuzelt(m);
  return `${kayit}${olayTuruAyar(m)}<div class="baslik">Olay bilgileri</div>${A.metin('Olay adı', 'meta.ad', m.ad)}
    <div class="iki">${A.metin('Alan', 'meta.alan', m.alan, 'Tıp, sosyal hizmet, mühendislik')}${m.konum === 'kendisi' ? '<div class="alan"><span>Öğrencinin konumu</span><p class="not" style="margin:0">Kendisi olarak katılır.</p></div>' : A.metin('Öğrencinin rolü', 'meta.ogrenciRolu', m.ogrenciRolu)}</div>
    ${A.uzun('Brifing (öğrenciye başlangıçta gösterilir)', 'meta.brifing', m.brifing, 5)}
    <div class="iki"><label class="alan"><span>Olayın dili</span><select data-yol="meta.dil">${VS.dilSecenekleri(VS.olayDili(v()))}</select></label>${A.sayi('Süre (dakika)', 'meta.sureDk', m.sureDk, 3, 120)}</div>
    <p class="not" style="margin-top:-6px">Öğrenci olayı, hazır cümle önerilerini ve raporunu bu dilde görür; ifadeleri bu dilin kurallarıyla kodlanır. Karakter metinlerini ve anahtar sözcükleri aynı dilde yazınız.</p>
    <p class="not" style="margin-top:-6px">${esc(VS.olayDiliNotu())}</p>
    ${A.uzun('Kaçınılması gereken teknik terimler', 'meta.jargon', m.jargon, 2, 'anamnez, etiyoloji')}
    <p class="not" style="margin-top:-6px">Öğrenci bu terimleri kullanırsa karakter anlamadığını söyler ve iletişim puanı düşer.</p>
    ${m.degerlendirme === 'puanli' ? `<div class="baslik">Puan ağırlıkları</div>
    ${A.kaydir('Açığa çıkan bilgiler', 'meta.agirlik.bilgi', m.agirlik.bilgi, 0, 100, 5)}${A.kaydir('Bulunan ipuçları', 'meta.agirlik.ipucu', m.agirlik.ipucu, 0, 100, 5)}${m.konum === 'kendisi' ? '' : A.kaydir('İletişim becerisi', 'meta.agirlik.iletisim', m.agirlik.iletisim, 0, 100, 5)}${(() => { const et = v().karakterler.some(c => VS.etmenTuru(c) === 'edilgen'), nes = (v().nesneler || []).some(n => { const o = (v().ozelNesneler || []).find(x => x.id === n.tip); return o && ((o.etkilesim || {}).eylemler || []).some(e => e.beklenen); }); return et || nes ? A.kaydir(et && nes ? 'Uygulama (edilgen etmenler ve nesneler)' : et ? 'Uygulama (edilgen etmenler)' : 'Uygulama (nesne eylemleri)', 'meta.agirlik.uygulama', m.agirlik.uygulama ?? 30, 0, 100, 5) : ''; })()}
    <p class="not">Olayda bulunmayan bileşenler toplam puana girmez. Rehberden alınan ipuçlarının kesintisi toplamdan düşülür.</p>` : ''}
    ${platformAyar(m)}
    <div class="baslik">Görüşme sırasında</div>
    ${A.kutu('Güven ve gerginlik göstergelerini göster', 'meta.gostergeler', m.gostergeler)}${A.kutu('Hazır cümle önerilerini göster', 'meta.oneriler', m.oneriler)}
    <p class="not">Göstergeler kapalıyken öğrenci karakterin durumunu yalnızca beden dili satırlarından anlar. Hazır cümle önerileri sanal gerçeklik gözlüğünde her zaman açıktır.</p>
    <details class="kart" data-ac="motor"${acikBolum.has('motor') ? ' open' : ''}><summary>Yapay zekâ motoru nasıl çalışır?</summary>
    <p class="not">Motor dil modeli kullanmaz ve cihazda çalışır. Öğrencinin her ifadesi önce davranış kodlarına ayrılır: açık ya da kapalı soru, empati ve yansıtma, yargı, erken tavsiye, gizlilik güvencesi, teknik terim gibi. Her kodun karakterin güven ve gerginlik düzeyine belirli bir etkisi vardır ve bu etki karakterin kişilik çarpanlarıyla ölçeklenir. Ardından ifade, karakterin konuları ve gizli bilgileriyle anahtar sözcük kökleri üzerinden eşleştirilir. Gizli bilgi, yalnızca güven eşiğe ulaştığında açılır. Aksi durumda karakter kaçamak yanıt verir. Bu yapı her yanıtın gerekçesini açıklanabilir kılar ve raporda tur tur gösterilir.</p></details>`;
}
/* Olay türü, öğrencinin konumu, değerlendirme, erişim ve gizlilik */
function olayTuruAyar(m) {
  const OT = VS.OLAY_TURU, T = OT[m.tur];
  const cip = Object.entries(OT).map(([k, x]) => `<button type="button" role="radio" aria-checked="${m.tur === k}" data-islem="olay-tur" data-t="${k}">${esc(x.ad)}</button>`).join('');
  let h = `<div class="baslik">Olay türü</div><div class="olay-tur" role="radiogroup" aria-label="Olay türü">${cip}</div><p class="not" style="margin:6px 0 12px">${esc(T.aciklama)}</p>`
    + (T.alt.length ? A.sec('Alt tür', 'meta.altTur', m.altTur, T.alt) : '')
    + `<div class="iki">${A.sec('Öğrencinin konumu', 'meta.konum', m.konum, [['uzman', 'Meslek rolünde'], ['kendisi', 'Kendisi olarak']], 'data-yeniden')}${A.sec('Değerlendirme', 'meta.degerlendirme', m.degerlendirme, Object.entries(VS.DEGERLENDIRME), 'data-yeniden')}</div>`
    + `<div class="iki">${A.sec('Erişim', 'meta.erisim', m.erisim, [['ders', 'Derste atanır'], ['acik', 'Açık katalogda']], 'data-yeniden')}${A.sec('Rapor gizliliği', 'meta.gizlilik', m.gizlilik, [['paylasilir', 'Paylaşılır'], ['ozet', 'Yalnızca özet'], ['ogrencide', 'Öğrencide kalır']], 'data-yeniden')}</div>`
    + `<p class="not" style="margin-top:-4px">${esc(VS.GIZLILIK[m.gizlilik])}.${m.erisim === 'acik' ? ' Açık katalogdaki olaylar yönetici onayından sonra bütün öğrencilere görünür; sunucuda Olaylarım bölümünden yayımlama isteği gönderilir.' : ''}</p>`;
  if (m.degerlendirme === 'gorev') {
    const l = (m.gorevler || []).map((g, i) => {
      const k = g.kosul || {}, se = VS.gorevSecenek(v(), k.tur);
      return `<div class="kart gorev-kart">${A.metin((i + 1) + '. görev', `meta.gorevler.${i}.ad`, g.ad)}
        ${A.sec('Tamamlanma koşulu', `meta.gorevler.${i}.kosul.tur`, k.tur, Object.entries(VS.GOREV_KOSUL), 'data-yeniden')}${A.sec('Hedef', `meta.gorevler.${i}.kosul.ref`, k.ref, se.length ? se : [['', 'Uygun öğe yok']])}
        ${dugme('gorev-sil', 'Görevi sil', 'tehlike', `data-i="${i}"`)}</div>`;
    }).join('');
    h += `<div class="baslik">Görev listesi (${(m.gorevler || []).length})</div><p class="not">Görevler oyunda ekranın sol üst köşesinde görünür ve koşulu sağlandığında kendiliğinden işaretlenir. Toplam puan, tamamlanan görevlerin oranıdır.</p>${l}
      <div class="dugme-sira" style="justify-content:flex-start">${dugme('gorev-ekle', 'Görev ekle')}${dugme('gorev-uret', 'Olaydan üret')}</div>`;
  }
  /* Pedagojik yaklaşım: ders ve kurum içi eğitim olaylarında */
  if (VS.pedagoji && VS.pedagoji.uygun(v())) h += VS.pedagoji.panelHtml(v(), A, dugme, acikBolum);
  return h;
}
function platformAyar(m) {
  const p = VS.platformDuzelt(m.platform), y = 'meta.platform';
  const kon = [['yazi', 'Yazarak'], ['oneri', 'Hazır cümlelerle'], ['ikisi', 'İkisi birlikte']];
  const sutun = (id, ad, ic) => `<div class="pl-sutun${p[id] ? '' : ' kapali'}"><label class="secim pl-bas"><input type="checkbox" data-yol="${y}.${id}" data-tur="bool"${p[id] ? ' checked' : ''} data-yeniden> <b>${ad}</b></label>${p[id] ? ic : '<p class="not">Bu olay bu cihazda açılmaz.</p>'}</div>`;
  return `<div class="baslik">Kullanım biçimleri</div>
    <p class="not" style="margin-top:-2px">Olayın hangi cihazlarda deneyimleneceğini ve her cihazda konuşma ile hareketin nasıl olacağını belirleyiniz. Öğrenci başlangıç ekranında kendi cihazına uygun yönergeyi görür.</p>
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
function testPaneli() {
  if (!prova.motor || !v().karakterler.find(k => k.id === prova.kid && VS.etmenTuru(k) === 'muhatap')) provaKur(prova.kid);
  let t = '';
  if (testSonuc) {
    const S = testSonuc.sonuc, ad = {empatik: 'Empatik', notr: 'Nötr', sorgulayici: 'Sorgulayıcı'};
    t = `<table class="tablo"><thead><tr><th>Yaklaşım</th><th>Açılan bilgi</th><th>Puan</th></tr></thead><tbody>${Object.keys(ad).map(k => `<tr><td>${ad[k]}</td><td>${S[k].acilan.length} / ${testSonuc.toplam}</td><td>${S[k].puan}</td></tr>`).join('')}</tbody></table>
      ${testSonuc.toplam ? `<div class="baslik">Bilgi bazında</div><table class="tablo"><thead><tr><th>Gizli bilgi</th><th>Emp.</th><th>Nötr</th><th>Sorg.</th></tr></thead><tbody>${S.empatik.bilgiler.map(b => `<tr><td>${esc(b.baslik)}<br><small class="not">${esc(b.kim)}</small></td>${Object.keys(ad).map(k => `<td>${S[k].acilan.includes(b.id) ? '<span class="rozet iyi">açıldı</span>' : '<span class="rozet">kapalı</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
      <div style="margin-top:10px">${testSonuc.uyari.length ? testSonuc.uyari.map(u => `<div class="uyari">${esc(u)}</div>`).join('') : '<p class="not">Olay dengelidir: Empatik yaklaşım bütün gizli bilgileri açmakta, sorgulayıcı yaklaşım hiçbirini açamamaktadır.</p>'}</div>`;
  }
  const kSec = v().karakterler.filter(k => VS.etmenTuru(k) === 'muhatap').map(k => `<option value="${k.id}"${k.id === prova.kid ? ' selected' : ''}>${esc(k.ad)}</option>`).join('');
  const akis = prova.satir.map(s => s.o
    ? `<div class="bl o" style="background:var(--pn2);color:var(--ink);border:1px solid var(--line)">${s.kim ? `<b style="color:var(--acc-ink)">${esc(s.kim)}</b>` : ''}${s.beden ? `<i>${esc(s.metin)}</i>` : esc(s.metin)}</div>`
    : `<div class="bl ben" style="background:var(--ink);color:var(--bg)">${esc(s.metin)}<div class="kodlar">${s.kod.map(k => `<span>${esc(VS.ETKI[k].ad)}</span>`).join('')}<span class="${s.dg >= 0 ? 'art' : 'eks'}">güven ${s.dg >= 0 ? '+' : ''}${s.dg}</span><span class="${s.dr <= 0 ? 'art' : 'eks'}">gerginlik ${s.dr >= 0 ? '+' : ''}${s.dr}</span></div></div>`).join('');
  const D = prova.motor && prova.kid ? prova.motor.d[prova.kid] : null;
  return `<div class="baslik">Sentetik öğrenci testi</div>
    <p class="not">Motor olayı üç farklı görüşme tarzıyla kendi kendine oynar. İyi kurulmuş bir olayda empatik yaklaşım bütün gizli bilgileri açar, sorgulayıcı yaklaşım açamaz.</p>
    ${dugme('test', testSonuc ? 'Testi yeniden çalıştır' : 'Testi çalıştır', 'ana')}<div style="margin-top:12px">${t}</div>
    <div class="baslik" style="margin-top:22px">Sentetik sınıfla pilot uygulama</div>
    <p class="not">Olay, beceri düzeyleri farklı sentetik öğrencilerle oynatılır; madde güçlüğü, ayırt edicilik, KR-20 güvenirliği, iletişim profili ve uygulama sırası çözümlenir. Olayı öğrencilere vermeden önce hangi bilgi, adım ya da görevin ayırt edici olmadığını görmenizi sağlar.</p>
    <div class="iki"><label class="alan"><span>Sentetik öğrenci sayısı</span><select id="pilot-n"><option value="30">30</option><option value="60">60</option><option value="120">120</option></select></label><div class="alan"><span>&nbsp;</span>${dugme('pilot', 'Pilotu çalıştır', 'koyu')}</div></div>
    <div class="baslik" style="margin-top:22px">Metin provası</div>
    <p class="not">3B ortama girmeden karakterle yazışarak motorun tepkilerini deneyebilirsiniz. İfadelerinizin altında motorun tanıdığı davranışlar ile güven ve gerginlik değişimleri görünür. Olayda değişiklik yaptıktan sonra provayı sıfırlayınız.</p>
    ${kSec ? `<label class="alan"><span>Karakter</span><select id="prova-k">${kSec}</select></label>
    ${D ? `<div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 10px;align-items:center;font-size:13px;color:var(--soft);margin-bottom:8px"><span>Güven</span><div class="cubuk"><i style="width:${D.guven}%"></i></div><b style="color:var(--ink);font-weight:500">${D.guven}</b><span>Gerginlik</span><div class="cubuk r"><i style="width:${D.gerginlik}%"></i></div><b style="color:var(--ink);font-weight:500">${D.gerginlik}</b><span>Durum</span><span></span><span class="rozet ${prova.motor.ruh(prova.kid).ton}">${esc(prova.motor.ruh(prova.kid).etiket)}</span></div>` : ''}
    <div class="prova"><div class="akis" id="prova-akis">${akis}</div><form id="prova-form"><input id="prova-girdi" autocomplete="off" placeholder="Bir şey yazınız" aria-label="Prova mesajı"><button class="d ana">Gönder</button></form>${dugme('prova-sifirla', 'Provayı sıfırla')}</div>` : '<p class="not">Prova için olaya bir muhatap etmen ekleyiniz.</p>'}`;
}
function sag() {
  if (!v()) return;
  $$('#sag .sekmeler button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.sag === VS.st.sag)));
  const kap = $('#sag-ic');
  const ust = kap.parentElement.scrollTop;
  const odak = document.activeElement && kap.contains(document.activeElement) ? document.activeElement.dataset.yol : null;
  const s = VS.st.sec, o = VS.bul(s);
  let h = '';
  if (VS.st.sag === 'secili') {
    if (!o) h = odaPaneli();
    else if (s.tur === 'b') h = `<div class="baslik">Giriş noktası</div><p class="not">Öğrenci ortama bu noktadan girer. Plandaki turuncu oku sürükleyerek taşıyabilirsiniz.</p>${A.sec('Bakış yönü', 'baslangic.rot', o.rot, YON, 'data-tur="sayi"')}`;
    else if (s.tur === 'n') h = nesnePaneli(o);
    else h = karakterPaneli(o);
  } else if (VS.st.sag === 'karakter') h = karakterListesi();
  else if (VS.st.sag === 'vaka') h = vakaPaneli();
  else h = testPaneli();
  kap.innerHTML = h;
  kap.parentElement.scrollTop = ust;
  if (odak) { const el = kap.querySelector(`[data-yol="${CSS.escape(odak)}"]`); if (el) el.focus({preventScroll: true}); }
  const pa = $('#prova-akis'); if (pa) pa.scrollTop = pa.scrollHeight;
}
VS.kanca('panel', sag);
VS.kanca('liste', () => { if (VS.st.sag === 'karakter') sag(); });
VS.kanca('ust', () => { const m = v() && v().meta; $('#ust-vaka').textContent = m ? m.ad : ''; });
baglaAlanlar($('#sag-ic'));

$('#sag').addEventListener('click', async e => {
  const sek = e.target.closest('[data-sag]');
  if (sek) { VS.sagSekme(sek.dataset.sag); return; }
  const b = e.target.closest('[data-islem]');
  if (!b || b.tagName === 'INPUT') return;
  const i = b.dataset.islem;
  const k = b.dataset.k ? v().karakterler.find(x => x.id === b.dataset.k) : null;
  const idx = Number(b.dataset.i);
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
  else if (i === 'konu-ekle' && k) { VS.kayitNoktasi(); k.konular.push({id: VS.yeniId('t'), ad: icTd('Yeni konu'), anahtar: '', temkinli: '', acik: ''}); acikBolum.add('konular'); VS.degisti('hepsi'); }
  else if (i === 'konu-sil' && k) { VS.kayitNoktasi(); k.konular.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'bilgi-ekle' && k) { VS.kayitNoktasi(); k.bilgiler.push({id: VS.yeniId('b'), baslik: icTd('Yeni gizli bilgi'), anahtar: '', esik: 50, acilis: '', kacamak: '', ima: '', devam: '', ipucu: [], kendiliginden: false}); acikBolum.add('bilgiler'); VS.degisti('hepsi'); }
  else if (i === 'bilgi-sil' && k) { VS.kayitNoktasi(); k.bilgiler.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'araya-ekle' && k) { VS.kayitNoktasi(); k.araya.push({id: VS.yeniId('a'), anahtar: '', soz: '', etki: {guven: 0, gerginlik: 0}}); acikBolum.add('araya'); VS.degisti('hepsi'); }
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
    VS.degisti('hepsi');
  }
  else if (i === 'gorev-sil') { VS.kayitNoktasi(); v().meta.gorevler.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'yk-sihirbaz') VS.pedagoji.sihirbaz();
  else if (i === 'yk-kaldir') {
    if (!await VS.onay('Yaklaşım kaldırılsın mı?', 'Adımlar, brifing eki ve onaylanmamış etkileşim önerileri kaldırılacaktır. Yaklaşımla eklenen karakter, nesne ve konuşma konuları olayda kalır; isterseniz bunları ayrıca silebilirsiniz.', 'Kaldır', 'tehlike')) return;
    VS.kayitNoktasi(); VS.pedagoji.kaldir(v()); VS.degisti('hepsi'); VS.tost('Pedagojik yaklaşım kaldırıldı.');
  }
  else if (i === 'yk-adim-ekle' && v().meta.yaklasim) { VS.kayitNoktasi(); v().meta.yaklasim.adimlar.push({id: VS.yeniId('a'), ad: icTd('Yeni adım'), kosul: {tur: 'davranis', ref: 'acik_soru'}}); acikBolum.add('yk-adimlar'); VS.degisti('hepsi'); }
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
    if (t === 'edilgen') acikBolum.add('eylemler');
    if (t === 'rehber') acikBolum.add('rehberlik');
    if (t === 'tanik') acikBolum.add('etkilenme');
    VS.degisti('hepsi');
    VS.tost(k.ad + ': ' + VS.kucukHarf(VS.t(VS.ETMEN[t].uzun)) + '.', 2200);
  }
  else if (i === 'etkilenme-ekle' && k) {
    const m = v().karakterler.find(x => x.id !== k.id && ['muhatap', 'tanik'].includes(VS.etmenTuru(x)) && !(k.etkilenme || []).some(e => e.kaynak === x.id))
      || v().karakterler.find(x => x.id !== k.id && ['muhatap', 'tanik'].includes(VS.etmenTuru(x)));
    if (!m) return;
    VS.kayitNoktasi(); (k.etkilenme = k.etkilenme || []).push({kaynak: m.id, oran: 50, yon: 'ayni'}); VS.degisti('hepsi');
  }
  else if (i === 'etkilenme-sil' && k) { VS.kayitNoktasi(); k.etkilenme.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'eylem-ekle' && k) {
    VS.kayitNoktasi();
    const n = (k.eylemler || []).filter(e => e.tur === 'beklenen').length;
    (k.eylemler = k.eylemler || []).push({id: VS.yeniId('e'), ad: icTd('Yeni eylem'), tur: 'beklenen', sira: n + 1, aciklama: ''});
    acikBolum.add('eylemler'); VS.degisti('hepsi');
  }
  else if (i === 'eylem-sil' && k) { VS.kayitNoktasi(); k.eylemler.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'eylem-seti' && k) {
    const set = VS.EYLEM_SETI[($('#eylem-seti') || {}).value];
    if (!set) { VS.tost('Önce bir eylem seti seçiniz.'); return; }
    VS.kayitNoktasi();
    const ofs = (k.eylemler || []).reduce((m, e) => Math.max(m, Number(e.sira) || 0), 0);
    k.eylemler = (k.eylemler || []).concat(set.l.map(([ad, tur, sira]) => ({id: VS.yeniId('e'), ad, tur, sira: sira ? sira + ofs : null, aciklama: ''})));
    acikBolum.add('eylemler'); VS.degisti('hepsi');
    VS.tost(set.l.length + ' eylem eklendi.');
  }
  else if (i === 'rehber-ipucu-ekle' && k) { VS.kayitNoktasi(); k.rehber = k.rehber || {yonerge: '', ipuclari: [], ceza: 0}; k.rehber.ipuclari.push(''); acikBolum.add('rehberlik'); VS.degisti('hepsi'); }
  else if (i === 'rehber-ipucu-sil' && k) { VS.kayitNoktasi(); k.rehber.ipuclari.splice(idx, 1); VS.degisti('hepsi'); }
  else if (i === 'akis-ac') { if (VS.akisDuzen) VS.akisDuzen.ac(b.dataset.id); }
  else if (i === 'akis-git') { if (VS.akisDuzen) VS.akisDuzen.gorunumSec('akis'); }
  else if (i === 'matris-git') { if (VS.akisDuzen) VS.akisDuzen.gorunumSec('matris'); }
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
    testSonuc = VS.sentetikTest(JSON.parse(JSON.stringify(v())));
    sag();
  } else if (i === 'prova-sifirla') { provaKur(prova.kid); sag(); }
});
$('#sag').addEventListener('change', e => {
  const el = e.target;
  const gm = /^meta\.gorevler\.(\d+)\.kosul\.tur$/.exec(el.dataset && el.dataset.yol || '');
  if (gm) { const g = v().meta.gorevler[+gm[1]]; if (g) { g.kosul.ref = (VS.gorevSecenek(v(), g.kosul.tur)[0] || [''])[0]; VS.degisti('hepsi'); } }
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
});
$('#sag').addEventListener('submit', e => {
  if (e.target.id !== 'prova-form') return;
  e.preventDefault();
  const g = $('#prova-girdi'), t = g.value.trim();
  if (!t || !prova.motor) return;
  const r = prova.motor.isle(prova.kid, t);
  prova.satir.push({o: false, metin: t, kod: r.kod, dg: r.dg, dr: r.dr});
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
