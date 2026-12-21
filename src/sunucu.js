/* ODAK: sunucu bağlantısı, oturum, başvuru, giriş ve derse katılım akışları, sunucuya kayıt ve ödev sonuçları */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const S = VS.sunucu = {var: false, tanitim: false, ben: null, durum: null, hazir: false};
const ROL_AD = {yonetici: 'Yönetici', ogretim: 'Öğretim elemanı', ogrenci: 'Öğrenci'};
S.ROL_AD = ROL_AD;

/* ---------- İstekler ---------- */
S.api = async (yontem, yol, govde) => {
  if (S.tanitim) return VS.tanitimApi(yontem, yol, govde);
  let r;
  try {
    r = await fetch(yol, {method: yontem, credentials: 'same-origin', cache: 'no-store',
      headers: Object.assign({'X-Odak': '1'}, govde !== undefined ? {'Content-Type': 'application/json'} : {}),
      body: govde !== undefined ? JSON.stringify(govde) : undefined});
  } catch (e) { throw Object.assign(new Error('Sunucuya ulaşılamadı. Bağlantınızı denetleyiniz.'), {kod: 0}); }
  let d = {};
  try { d = await r.json(); } catch (e) { d = {}; }
  if (r.status === 401 && S.ben) { S.ben = null; guncelle(); }
  if (!r.ok) throw Object.assign(new Error(d.hata || 'İstek tamamlanamadı.'), {kod: r.status});
  return d;
};
S.indirAdres = yol => S.tanitim ? null : yol;

/* ---------- Ziyaret kaydı: sayfa açılışları hesaplarla ilişkilendirilmeden sayılır ---------- */
const gidilen = new Set();
S.ziyaret = sayfa => {
  if (!S.var || S.tanitim || !sayfa || gidilen.has(sayfa)) return;
  gidilen.add(sayfa);
  try {
    S.ziyaretSoz = fetch('api/ziyaret', {method: 'POST', credentials: 'same-origin', keepalive: true, headers: {'X-Odak': '1', 'Content-Type': 'application/json'}, body: JSON.stringify({sayfa})}).catch(() => {});
  } catch (e) { /* kayıt gönderilemedi */ }
};

/* ---------- Kurumlar: ODAK'ı kullanan ve iş birliği yapılan kurumlar ---------- */
let kurumSoz = null;
S.kurumVar = () => !!(S.durum && S.durum.kurumlar);
S.kurumlar = () => {
  if (!kurumSoz) kurumSoz = S.kurumVar() ? S.api('GET', 'api/kurumlar').catch(() => ({gorunur: false, kurumlar: []})) : Promise.resolve({gorunur: false, kurumlar: []});
  return kurumSoz;
};
S.kurumlarSifirla = () => { kurumSoz = null; };
const kurumHarf = ad => String(ad || '?').split(/\s+/).filter(w => w && !/^(ve|and|of|the|de|da|la|el)$/i.test(w)).slice(0, 3).map(w => w.charAt(0)).join('').toLocaleUpperCase('tr-TR') || '?';
S.kurumLogo = k => k.gorsel ? `<img src="${esc(k.gorsel)}" alt="" loading="lazy" decoding="async">` : `<span class="kr-harf" aria-hidden="true">${esc(kurumHarf(k.ad))}</span>`;
const KURUM_GRUP = {tr: {isbirligi: 'İş birliği yapılan kurumlar', kullanan: 'Kullanan kurumlar', destek: 'Destekleyen kurumlar'},
  en: {isbirligi: 'Collaborating institutions', kullanan: 'Institutions using ODAK', destek: 'Supporting institutions'}};
S.kurumIzgara = (l, dil = 'tr') => {
  const gruplar = ['isbirligi', 'kullanan', 'destek'].map(t => [t, l.filter(k => k.tur === t)]).filter(([, x]) => x.length);
  const kart = k => {
    const ic = `<span class="kurum-logo">${S.kurumLogo(k)}</span><span class="kurum-ad">${esc(k.ad)}</span>${k.sehir || k.ulke ? `<span class="kurum-yer">${esc([k.sehir, k.ulke].filter(Boolean).join(', '))}</span>` : ''}${k.aciklama && dil === 'tr' ? `<span class="kurum-not">${esc(k.aciklama)}</span>` : ''}`;
    return k.baglanti ? `<a class="kurum" href="${esc(k.baglanti)}" target="_blank" rel="noopener noreferrer">${ic}</a>` : `<div class="kurum">${ic}</div>`;
  };
  return gruplar.map(([t, x]) => `${gruplar.length > 1 ? `<h3 class="kurum-grup">${esc((KURUM_GRUP[dil] || {})[t] || VS.td(dil, KURUM_GRUP.tr[t]))}</h3>` : ''}<div class="kurum-izgara">${x.map(kart).join('')}</div>`).join('');
};

/* ---------- Duyuru e-postalarını bırakma bağlantısı ---------- */
async function duyuruBirak(k, j) {
  const evet = await VS.onay('Duyuru e-postaları kapatılsın mı?', 'Merkezin duyuru e-postaları bu adrese artık gönderilmeyecektir. Giriş kodları ve hesabınızla ilgili zorunlu iletiler bu tercihten etkilenmez. Tercihinizi daha sonra Hesabım bölümünden değiştirebilirsiniz.', 'Duyuruları kapat');
  if (!evet) return;
  try { const d = await S.api('POST', 'api/duyuru/birak', {k: Number(k), j}); VS.tost(d.eposta + ' adresine duyuru e-postası gönderilmeyecektir.', 6000); }
  catch (e) { VS.tost(e.message, 6000); }
}
S.ogretimMi = () => !!S.ben && (S.ben.rol === 'ogretim' || S.ben.rol === 'yonetici');
S.yoneticiMi = () => !!S.ben && S.ben.rol === 'yonetici';
S.ogrenciMi = () => !!S.ben && S.ben.rol === 'ogrenci';

S.basla = async () => {
  const gomulu = (() => { try { const g = document.getElementById('gomulu-vaka'); return g && JSON.parse(g.textContent || '{}').ogrenci; } catch (e) { return false; } })();
  if (!VS.icerde && location.protocol !== 'file:' && !gomulu) {
    try {
      const r = await fetch('api/durum', {credentials: 'same-origin', cache: 'no-store'});
      const d = r.ok && /json/.test(r.headers.get('Content-Type') || '') ? await r.json() : null;
      if (d && d.surum) { S.var = true; S.durum = d; S.ben = d.kullanici || null; }
    } catch (e) { /* sunucu yok */ }
  }
  S.hazir = true;
  guncelle();
  const dy = /^#duyuru\/(\d+)\/([0-9a-f]{32})$/.exec(location.hash || '');
  if (dy && S.var) {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* adres temizlenemedi */ }
    S.ziyaret('duyuru');
    duyuruBirak(dy[1], dy[2]);
  }
  if (VS.paylasimBaglantisi && /[#&]o=/.test(location.hash || '')) { S.ziyaret('paylasim'); VS.paylasimBaglantisi(); return; }
  S.ziyaret(VS.st.mod || 'ana');
  if (S.ben && S.ogrenciMi() && VS.st.mod !== 'panel') VS.modSec('panel', false);
};

/* ---------- Üst çubuk ---------- */
function basHarf(k) {
  const a = String(k.ad || k.eposta || k.kullanici_adi || '?').replace(/^(Prof\.|Doç\.|Dr\.|Öğr\.|Üyesi|Gör\.|Arş\.)\s*/g, '').trim();
  return a.split(/\s+/).slice(0, 2).map(x => x.charAt(0)).join('').toLocaleUpperCase('tr-TR') || '?';
}
function guncelle() {
  const b = $('#b-hesap');
  if (!b) return;
  const uyg = $('#uyg');
  uyg.dataset.rol = S.ben ? S.ben.rol : '';
  if (S.ben && VS.calismaGetir) VS.calismaGetir();
  if (VS.misafirUygula) VS.misafirUygula();
  b.hidden = !S.hazir || !!VS.st.ogrenci;
  if (S.ben) {
    b.innerHTML = `<span class="hesap-harf">${esc(basHarf(S.ben))}</span><span class="hesap-ad">${esc(S.ben.ad || S.ben.eposta || S.ben.kullanici_adi)}</span>`;
    b.setAttribute('aria-label', VS.t('Hesap: {ad}', {ad: S.ben.ad || S.ben.eposta || S.ben.kullanici_adi}));
  } else {
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg><span class="hesap-ad">Giriş</span>';
    b.setAttribute('aria-label', S.var ? 'Giriş yap' : 'Hesap ve yönetim');
  }
  const panelGor = !!S.ben;
  document.querySelectorAll('button[data-mod=panel]').forEach(x => { x.hidden = !panelGor; });
  const etiket = S.ogrenciMi() ? 'Olaylarım' : S.yoneticiMi() ? 'Yönetim' : 'Derslerim';
  const pa = $('#m-panel span');
  if (pa) pa.textContent = etiket;
  const alt = document.querySelector('#alt-nav [data-mod=panel]');
  if (alt && alt.lastChild && alt.lastChild.nodeType === 3) alt.lastChild.textContent = etiket;
  const du = $('#duyuru'), dm = S.durum && S.durum.duyuru;
  if (du) { du.hidden = !dm || du.dataset.kapali === dm; if (dm) du.querySelector('span').textContent = dm; }
  document.querySelectorAll('[data-dosya^="sunucu"]').forEach(x => { x.hidden = !S.ogretimMi(); });
  if (VS.hazirla && VS.hazirla.yeniden) VS.hazirla.yeniden();
  if (VS.st.mod === 'panel' && VS.panel) { if (!S.ben) VS.modSec('ana'); else VS.panel.ciz(); }
  if (VS.ana && VS.st.mod === 'ana') VS.ana.ciz();
  /* Giriş gerektiren paylaşım bağlantısı: oturum açılınca kaldığı yerden açılır */
  if (S.ben && VS.st.bekleyenPaylasim && VS.paylasimBaglantisi) {
    const j = VS.st.bekleyenPaylasim; VS.st.bekleyenPaylasim = null;
    kutu.hidden = true;
    setTimeout(() => VS.paylasimBaglantisi(j), 0);
  }
}
S.guncelle = guncelle;

const hesapMenu = $('#hesap-menu');
function menuKapat() { hesapMenu.hidden = true; $('#b-hesap').setAttribute('aria-expanded', 'false'); }
$('#b-hesap').addEventListener('click', e => {
  e.stopPropagation();
  if (!S.ben) { ac(S.var ? 'giris' : 'tanitim'); return; }
  if (!hesapMenu.hidden) { menuKapat(); return; }
  const r = $('#b-hesap').getBoundingClientRect();
  hesapMenu.style.top = (r.bottom + 6) + 'px';
  hesapMenu.style.right = Math.max(8, innerWidth - r.right) + 'px';
  hesapMenu.querySelector('.hm-ust').innerHTML = `<b>${esc(S.ben.ad || 'Adı yazılmamış')}</b><span>${esc(S.ben.eposta || S.ben.kullanici_adi || '')}</span><span class="rozet duz" style="margin-top:6px;align-self:flex-start">${esc(ROL_AD[S.ben.rol] || S.ben.rol)}${S.tanitim ? ', tanıtım kipi' : ''}</span>`;
  hesapMenu.hidden = false;
  $('#b-hesap').setAttribute('aria-expanded', 'true');
});
document.addEventListener('click', e => { if (!hesapMenu.hidden && !hesapMenu.contains(e.target)) menuKapat(); });
hesapMenu.addEventListener('click', async e => {
  const b = e.target.closest('[data-hm]');
  if (!b) return;
  menuKapat();
  if (b.dataset.hm === 'panel') VS.modSec('panel');
  else if (b.dataset.hm === 'hesabim' && VS.panel) VS.panel.ac('hesabim');
  else if (b.dataset.hm === 'cikis') {
    try { await S.api('POST', 'api/cikis', {}); } catch (er) { /* oturum zaten kapanmış olabilir */ }
    S.ben = null; S.tanitim = false; VS.st.odev = null; VS.st.acikOlay = null; VS.st.sunucuKayit = null;
    S.kurumlarSifirla();
    if (S.var) { try { S.durum = await S.api('GET', 'api/durum'); } catch (er) { /* durum alınamadı */ } } else S.durum = null;
    guncelle(); VS.tost('Oturum kapatıldı.');
    if (VS.st.mod === 'panel') VS.modSec('ana');
  }
});
const du = $('#duyuru');
if (du) du.querySelector('button').onclick = () => { du.dataset.kapali = S.durum && S.durum.duyuru || ''; du.hidden = true; };

/* ---------- Hesap penceresi: giriş, başvuru, derse katılım, tanıtım ---------- */
const kutu = $('#hesap'), ic = $('#hesap-ic');
let akis = {gorunum: 'giris', eposta: '', amac: 'giris', ders: ''};
function ac(g, ek) {
  akis = Object.assign({gorunum: g, eposta: akis.eposta || '', amac: 'giris', ders: ''}, ek || {});
  kutu.hidden = false;
  ciz();
}
S.ac = ac;
function kapat() { kutu.hidden = true; }
kutu.addEventListener('click', e => { if (e.target === kutu) kapat(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !kutu.hidden) kapat(); });
const sekme = (g, ad) => `<button type="button" class="hs-sekme" data-hs="${g}" aria-pressed="${akis.gorunum === g || (g === 'giris' && (akis.gorunum === 'kod' || akis.gorunum === 'parola'))}">${ad}</button>`;
function ciz() {
  const g = akis.gorunum, d = S.durum || {};
  let h = `<button type="button" class="hs-kapat" data-hs="kapat" aria-label="Kapat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <div class="hs-marka">${VS.logo('tam', 'hs-logo')}${d.kurum ? `<span class="hs-kurum">${esc(d.kurum)}</span>` : ''}</div>`;
  if (g !== 'tanitim') h += `<div class="hs-sekmeler" role="group">${sekme('giris', 'Giriş')}${d.basvuru_acik === false ? '' : sekme('basvuru', 'Başvuru')}${sekme('katil', 'Derse katıl')}</div>`;
  if (g === 'giris') h += `<h2>Giriş</h2><p class="not">Hesabınıza kayıtlı e-posta adresini ya da size verilen kullanıcı adını yazınız. E-posta adresiyle girişte adresinize tek kullanımlık bir kod gönderilir; kullanıcı adıyla girişte parola istenir.</p>
    <form data-form="kod-iste"><label class="alan"><span>E-posta adresi ya da kullanıcı adı</span><input type="text" name="eposta" autocomplete="username" autocapitalize="none" spellcheck="false" required value="${esc(akis.eposta)}" placeholder="ad.soyad@sdu.edu.tr"></label>
    <div class="dugme-sira"><button class="d ana" type="submit">Devam et</button></div></form>
    <p class="not hs-alt">Hesabınız yoksa öğretim elemanı başvurusu yapabilirsiniz. Başvurular merkez yöneticisi tarafından incelendikten sonra ilk giriş kodu e-postanıza gönderilir.</p>`;
  else if (g === 'kod') h += `<h2>${akis.amac === 'katil' ? 'Katılımı doğrulayın' : 'Kodu giriniz'}</h2><p class="not">${VS.t('{e} adresine altı haneli bir kod gönderildi. Kod {n} dakika geçerlidir.', {e: '<b>' + esc(akis.eposta) + '</b>', n: (S.durum && S.durum.kod_dakika) || 10})}</p>
    <form data-form="kod-dogrula"><div class="kod-kutular" role="group" aria-label="Altı haneli kod">${[0, 1, 2, 3, 4, 5].map(i => `<input inputmode="numeric" autocomplete="${i ? 'off' : 'one-time-code'}" aria-label="${i + 1}. hane" data-kh="${i}">`).join('')}</div>
    <div class="dugme-sira"><button class="d" type="button" data-hs="${akis.amac === 'katil' ? 'katil' : 'giris'}">Geri</button><button class="d ana" type="submit">${akis.amac === 'katil' ? 'Derse katıl' : 'Giriş yap'}</button></div></form>
    <p class="not hs-alt">Kod gelmediyse istenmeyen e-posta klasörünü denetleyiniz ya da birkaç dakika sonra yeniden isteyiniz.</p>`;
  else if (g === 'parola') h += `<h2>Parola</h2><p class="not">${VS.t('{k} kullanıcı adının parolasını yazınız.', {k: '<b translate="no">' + esc(akis.eposta) + '</b>'})}</p>
    <form data-form="parola-gir"><input type="text" name="kullanici" autocomplete="username" value="${esc(akis.eposta)}" hidden>
    <label class="alan"><span>Parola</span><input type="password" name="parola" autocomplete="current-password" required></label>
    <div class="dugme-sira"><button class="d" type="button" data-hs="giris">Geri</button><button class="d ana" type="submit">Giriş yap</button></div></form>
    <p class="not hs-alt">Parolanızı unuttuysanız ODAK yöneticisine başvurunuz.</p>`;
  else if (g === 'basvuru') h += `<h2>Öğretim elemanı başvurusu</h2><p class="not">ODAK'ı derslerinde kullanmak isteyen öğretim elemanları başvurabilir. Başvurunuz yönetici tarafından incelenir; onaylanırsa ilk giriş kodu e-postanıza gönderilir.</p>
    <form data-form="basvuru" class="hs-form">
      <div class="iki"><label class="alan"><span>Unvan</span><select name="unvan">${['Prof. Dr.', 'Doç. Dr.', 'Dr. Öğr. Üyesi', 'Öğr. Gör. Dr.', 'Öğr. Gör.', 'Arş. Gör. Dr.', 'Arş. Gör.', 'Uzman'].map(u => `<option>${u}</option>`).join('')}</select></label>
      <label class="alan"><span>Ad soyad</span><input name="ad" required autocomplete="name"></label></div>
      <label class="alan"><span>Üniversite e-posta adresi</span><input type="email" name="eposta" required autocomplete="email" placeholder="ad.soyad@sdu.edu.tr"></label>
      <div class="iki"><label class="alan"><span>Kurum</span><input name="kurum" value="Süleyman Demirel Üniversitesi"></label><label class="alan"><span>Fakülte ya da birim</span><input name="birim" required></label></div>
      <div class="iki"><label class="alan"><span>Akademik profil sayfası</span><input name="profil" placeholder="https://avesis.sdu.edu.tr/..."></label><label class="alan"><span>ORCID (isteğe bağlı)</span><input name="orcid" placeholder="0000-0000-0000-0000"></label></div>
      <label class="alan"><span>Kullanmayı planladığınız ders</span><input name="ders" placeholder="Ör. TIP 402 Hekimlik Uygulamaları"></label>
      <label class="alan"><span>Kullanım amacı</span><textarea name="gerekce" rows="3" placeholder="Hangi becerileri, hangi olaylarla çalıştırmayı planladığınızı kısaca yazınız."></textarea></label>
      <label class="secim"><input type="checkbox" name="aydinlatma" required> Kişisel verilerimin başvurunun değerlendirilmesi ve hesabın yönetimi amacıyla işlenmesine ilişkin aydınlatma metnini okudum.</label>
      <div class="dugme-sira"><button class="d ana" type="submit">Başvuruyu gönder</button></div></form>`;
  else if (g === 'katil') h += `<h2>Derse katıl</h2><p class="not">Öğretim elemanınızın paylaştığı altı karakterli katılım kodunu ve üniversite e-posta adresinizi yazınız. Adresinize gönderilen kodla katılımınız tamamlanır.</p>
    <form data-form="katil"><label class="alan"><span>Katılım kodu</span><input name="kod" required maxlength="8" autocapitalize="characters" class="ders-kodu" value="${esc(akis.ders || '')}" placeholder="K7M2QX"></label>
      ${S.ben ? '' : `<label class="alan"><span>Ad soyad</span><input name="ad" required autocomplete="name"></label><label class="alan"><span>Üniversite e-posta adresi</span><input type="email" name="eposta" required autocomplete="email" placeholder="ogrencino@ogr.sdu.edu.tr"></label>`}
      <div class="dugme-sira"><button class="d ana" type="submit">${S.ben ? 'Derse katıl' : 'Kod gönder'}</button></div></form>`;
  else if (g === 'tanitim') h += `<h2>Hesaplar ve yönetim</h2><p class="not">Bu kopyada ODAK sunucusu bulunmadığından giriş yapılamaz. Kurum sunucusuna kurulduğunda öğretim elemanları başvuruyla, öğrenciler ders koduyla katılır ve giriş e-postayla gönderilen tek kullanımlık kodla yapılır.</p>
    <p class="not">Ekranları örnek verilerle inceleyebilirsiniz. Tanıtım kipinde e-posta gönderilmez ve değişiklikler saklanmaz.</p>
    <div class="tanitim-rol">${[['yonetici', 'Yönetici', 'Başvurular, kullanıcılar, kütüphane, dil modeli, e-posta, ayarlar ve denetim kaydı'], ['ogretim', 'Öğretim elemanı', 'Olaylarım, kütüphane, dersler, ödevler, sonuçlar ve iyileştirme önerileri'], ['ogrenci', 'Öğrenci', 'Ödevler, deneme hakkı ve sonuçların öğretim elemanına iletilmesi']]
      .map(([r, a, t]) => `<button type="button" class="tr-d" data-hs="tanitim-gir" data-rol="${r}"><b>${a}</b><span>${t}</span></button>`).join('')}</div>`;
  ic.innerHTML = h;
  const ilk = ic.querySelector('input:not([type=checkbox]), select');
  if (ilk && !matchMedia('(pointer:coarse)').matches) setTimeout(() => (ic.querySelector('[data-kh="0"]') || ilk).focus(), 40);
}
function bekle(form, evet) {
  const b = form.querySelector('button[type=submit]');
  if (!b) return;
  if (evet) { b.dataset.ad = b.textContent; b.disabled = true; b.textContent = 'Gönderilmektedir…'; } else { b.disabled = false; if (b.dataset.ad) b.textContent = b.dataset.ad; }
}
ic.addEventListener('click', async e => {
  const b = e.target.closest('[data-hs]');
  if (!b) return;
  const h = b.dataset.hs;
  if (h === 'kapat') kapat();
  else if (h === 'tanitim-gir') { await tanitimGir(b.dataset.rol); kapat(); }
  else { akis.gorunum = h; akis.amac = h === 'katil' ? 'katil' : 'giris'; ciz(); }
});
ic.addEventListener('input', e => {
  const k = e.target.closest('[data-kh]');
  if (!k) return;
  const deger = k.value.replace(/\D/g, '');
  if (deger.length > 1) {
    const kutular = [...ic.querySelectorAll('[data-kh]')];
    deger.slice(0, 6).split('').forEach((c, i) => { if (kutular[i]) kutular[i].value = c; });
    (kutular[Math.min(5, deger.length)] || k).focus();
    if (deger.length >= 6) ic.querySelector('form').requestSubmit();
    return;
  }
  k.value = deger;
  if (deger && k.nextElementSibling) k.nextElementSibling.focus();
  if ([...ic.querySelectorAll('[data-kh]')].every(x => x.value)) ic.querySelector('form').requestSubmit();
});
ic.addEventListener('paste', e => {
  const k = e.target.closest('[data-kh]');
  if (!k) return;
  const deger = (e.clipboardData && e.clipboardData.getData('text') || '').replace(/\D/g, '');
  if (!deger) return;
  e.preventDefault();
  const kutular = [...ic.querySelectorAll('[data-kh]')];
  deger.slice(0, 6).split('').forEach((c, i) => { if (kutular[i]) kutular[i].value = c; });
  if (deger.length >= 6) ic.querySelector('form').requestSubmit(); else (kutular[deger.length] || k).focus();
});
ic.addEventListener('keydown', e => {
  const k = e.target.closest('[data-kh]');
  if (k && e.key === 'Backspace' && !k.value && k.previousElementSibling) k.previousElementSibling.focus();
});
ic.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f).entries()), tur = f.dataset.form;
  bekle(f, true);
  try {
    if (tur === 'kod-iste' && !String(v.eposta).includes('@')) {
      akis = Object.assign(akis, {gorunum: 'parola', eposta: String(v.eposta).trim().toLowerCase(), amac: 'giris'});
      ciz(); return;
    } else if (tur === 'parola-gir') {
      const d = await S.api('POST', 'api/giris/parola', {kullanici: akis.eposta, parola: v.parola});
      girisTamam(d);
    } else if (tur === 'kod-iste') {
      const d = await S.api('POST', 'api/giris/kod', {eposta: v.eposta});
      akis = Object.assign(akis, {gorunum: 'kod', eposta: v.eposta.trim().toLowerCase(), amac: 'giris'});
      ciz(); VS.tost(d.mesaj, 5200);
    } else if (tur === 'kod-dogrula') {
      const kod = [...f.querySelectorAll('[data-kh]')].map(x => x.value).join('');
      if (kod.length < 6) { bekle(f, false); return; }
      const d = await S.api('POST', 'api/giris/dogrula', {eposta: akis.eposta, kod});
      girisTamam(d);
    } else if (tur === 'basvuru') {
      const d = await S.api('POST', 'api/basvuru', Object.assign(v, {aydinlatma: !!v.aydinlatma}));
      ic.innerHTML = `<button type="button" class="hs-kapat" data-hs="kapat" aria-label="Kapat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
        <div class="hs-tamam"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="20"/><path d="M15 24.5l6 6 12-13"/></svg><h2>Başvurunuz alındı</h2><p class="not">${esc(d.mesaj)}</p><div class="dugme-sira" style="justify-content:center"><button class="d" data-hs="kapat">Kapat</button></div></div>`;
    } else if (tur === 'katil') {
      const d = await S.api('POST', 'api/ders/katil', v);
      if (d.katildi) { kapat(); VS.tost(d.mesaj); guncelle(); VS.modSec('panel'); return; }
      akis = Object.assign(akis, {gorunum: 'kod', eposta: String(v.eposta).trim().toLowerCase(), amac: 'katil', ders: v.kod});
      ciz(); VS.tost(d.mesaj, 5200);
    }
  } catch (er) { bekle(f, false); VS.tost(er.message, 5200); }
});

async function girisTamam(d) {
  S.ben = d.kullanici; kapat();
  S.kurumlarSifirla();
  try { S.durum = await S.api('GET', 'api/durum'); } catch (er) { /* durum alınamadı */ }
  guncelle();
  VS.tost(S.ben.ad ? VS.t('Hoş geldiniz, {ad}.', {ad: S.ben.ad}) : VS.t('Hoş geldiniz.'));
  if (S.ogrenciMi() || akis.amac === 'katil') VS.modSec('panel');
  document.dispatchEvent(new CustomEvent('odak:oturum'));
}

/* Tanıtım kipi: sunucusuz kopyada örnek verilerle oturum */
async function tanitimGir(rol) {
  S.tanitim = true;
  VS.tanitimKur && VS.tanitimKur();
  const d = await VS.tanitimApi('POST', 'api/tanitim/giris', {rol});
  S.ben = d.kullanici; S.durum = await VS.tanitimApi('GET', 'api/durum');
  S.kurumlarSifirla();
  guncelle();
  VS.modSec('panel');
}

/* ---------- Sunucuya kayıt ---------- */
const KAYIT_ANAHTAR = 'vs-sunucu-kayit';
VS.st.sunucuKayit = (() => { try { return JSON.parse(VS.depo.oku(KAYIT_ANAHTAR) || 'null'); } catch (e) { return null; } })();
const kayitYaz = k => { VS.st.sunucuKayit = k; VS.depo.yaz(KAYIT_ANAHTAR, k ? JSON.stringify(k) : ''); };
S.kayitBagla = (id, surum) => kayitYaz(id ? {id, surum, kimlik: VS.st.vaka && VS.st.vaka.kimlik} : null);
S.kaydet = async (sessiz) => {
  if (!S.ogretimMi() || !VS.st.vaka) return null;
  const k = VS.st.sunucuKayit && VS.st.sunucuKayit.kimlik === VS.st.vaka.kimlik ? VS.st.sunucuKayit : null;
  try {
    const d = k ? await S.api('PUT', 'api/olaylar/' + k.id, {veri: VS.st.vaka, surum: k.surum}) : await S.api('POST', 'api/olaylar', {veri: VS.st.vaka});
    kayitYaz({id: d.id, surum: d.surum, kimlik: VS.st.vaka.kimlik, zaman: Date.now()});
    if (!sessiz) VS.tost('Olay sunucuya kaydedildi.');
    sunucuDurum('kayitli');
    return d;
  } catch (e) {
    sunucuDurum('hata');
    if (!sessiz || e.kod === 409 || e.kod === 413) VS.tost(e.message, 5200);
    return null;
  }
};
function sunucuDurum(d) { const n = $('#kayit-durum'); if (n) { n.dataset.d = d; n.title = d === 'kayitli' ? 'Sunucuya kaydedildi' : d === 'hata' ? 'Sunucuya kaydedilemedi' : 'Kaydedilmektedir'; } }
let otoZaman = null;
const yerelSakla = VS.sakla;
VS.sakla = (...a) => {
  const r = yerelSakla(...a);
  const k = VS.st.sunucuKayit;
  if (S.ogretimMi() && !S.tanitim && k && VS.st.vaka && k.kimlik === VS.st.vaka.kimlik && !VS.st.ogrenci) {
    sunucuDurum('bekliyor');
    clearTimeout(otoZaman);
    otoZaman = setTimeout(() => S.kaydet(true), 3000);
  }
  return r;
};
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-dosya="sunucu-kaydet"]');
  if (b) { await S.kaydet(false); }
  const p = e.target.closest('[data-dosya="sunucu-olaylar"]');
  if (p) VS.modSec('panel');
});

/* ---------- Ödevler ---------- */
S.odevAc = async aid => {
  try {
    const d = await S.api('GET', 'api/odevlerim/' + aid);
    if (!d.kalan) { VS.tost('Bu ödev için deneme hakkınız kalmamıştır.'); return; }
    VS.st.odev = {id: d.id, baslik: d.baslik, kalan: d.kalan};
    VS.st.ogrenciAdi = S.ben ? S.ben.ad : VS.st.ogrenciAdi;
    VS.vakaKur(d.veri, false);
    VS.modSec('oyna');
  } catch (e) { VS.tost(e.message, 5200); }
};
/* Açık katalogdaki olay: derse kayıt gerekmeden oynanır */
S.acikAc = async oid => {
  try {
    const d = await S.api('GET', 'api/acik/' + oid);
    VS.st.odev = null;
    VS.st.acikOlay = {id: d.id, baslik: d.baslik};
    VS.st.ogrenciAdi = S.ben ? S.ben.ad : VS.st.ogrenciAdi;
    VS.vakaKur(d.veri, false);
    VS.modSec('oyna');
  } catch (e) { VS.tost(e.message, 5200); }
};
const GIZLI_NOT = {paylasilir: 'Sonucunuz öğretim elemanıyla paylaşıldı.', ozet: 'Sonucunuzun özeti paylaşıldı; görüşme dökümü paylaşılmadı.', ogrencide: 'Raporunuz yalnızca sizde kaldı; yalnızca olayın tamamlandığı kaydedildi.'};
S.sonucGonder = async R => {
  const od = VS.st.odev, ac = VS.st.acikOlay, pb = VS.st.paylasim;
  if ((!od && !ac && !pb) || !R) return;
  const giz = (R.vaka && R.vaka.meta && R.vaka.meta.gizlilik) || 'paylasilir';
  const govde = {rapor: VS.raporSuz(VS.raporVeri(R), giz), sure: Math.round((R.sure || 0) / 1000), platform: R.platform || ''};
  try {
    if (od) {
      const d = await S.api('POST', 'api/odevlerim/' + od.id + '/sonuc', govde);
      VS.st.odev = null;
      VS.tost(VS.t(giz === 'paylasilir' ? 'Sonucunuz öğretim elemanınıza iletildi.' : GIZLI_NOT[giz]) + (d.kalan ? ' ' + VS.t('Kalan deneme hakkı: {n}.', {n: d.kalan}) : ''), 5200);
    } else if (ac) {
      await S.api('POST', 'api/acik/' + ac.id + '/sonuc', govde);
      VS.st.acikOlay = null;
      VS.tost(VS.t(GIZLI_NOT[giz] || GIZLI_NOT.paylasilir), 5200);
    } else {
      /* Bağlantıyla paylaşılan olay: oturum açıksa sonuç adıyla, değilse ad olmadan sayılır; aynı bağlantı yeniden oynanabilir */
      const d = await S.api('POST', 'api/p/' + pb.jeton + '/sonuc', govde);
      VS.tost(d.kayitli ? VS.t(giz === 'ogrencide' ? 'Raporunuz yalnızca sizde kaldı; yalnızca olayın tamamlandığı kaydedildi.' : giz === 'ozet' ? 'Sonucunuzun özeti paylaşan öğretim elemanına iletildi.' : 'Sonucunuz paylaşan öğretim elemanına iletildi.')
        : VS.t('Sonucunuz adınız olmadan sayıldı. Raporunuz yalnızca sizde.'), 5200);
    }
  } catch (e) { VS.tost(VS.t('Sonuç gönderilemedi:') + ' ' + e.message, 6000); }
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => S.basla(), {once: true}); else setTimeout(S.basla, 0);
}
