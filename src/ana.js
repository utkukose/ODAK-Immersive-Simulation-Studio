/* ODAK: görünüm geçişleri, dosya işlemleri ve açılış */
{
const VS = globalThis.VS, $ = VS.$, $$ = VS.$$, esc = VS.esc;

const MODLAR = ['ana', 'hazirla', 'tasarla', 'oyna', 'rapor', 'panel'];
/* Giriş yapılmamışken yalnızca örnek olaylar incelenir ve oynanır; hazırlama ve tasarım araçları girişten sonra açılır.
   Öğrenci dosyasında ve öğretim elemanına gönderilen düzenlenebilir stüdyo dosyasında giriş gerekmez. */
VS.misafir = () => !VS.st.ogrenci && !VS.st.studyo && !(VS.sunucu && VS.sunucu.ben);
/* Üst çubuktaki olay adı başlangıç sayfasında gösterilmez; misafir yalnızca açtığı örneğin adını görür */
const ustVaka = () => { const uv = $('#ust-vaka'); if (uv) uv.hidden = VS.st.mod === 'ana' || (VS.misafir() && !VS.st.misafirOrnek); };
VS.misafirUygula = () => {
  const m = VS.misafir(), ornekte = m && !!VS.st.misafirOrnek;
  $('#uyg').toggleAttribute('data-misafir', m);
  if (VS.st.ogrenci) return;
  for (const k of ['hazirla', 'tasarla']) { $('#m-' + k).hidden = m; const b = $('#alt-nav [data-mod="' + k + '"]'); if (b) b.hidden = m; }
  for (const k of ['oyna', 'rapor']) { $('#m-' + k).hidden = m && !ornekte; const b = $('#alt-nav [data-mod="' + k + '"]'); if (b) b.hidden = m && !ornekte; }
  $('#b-dosya').hidden = m;
  ustVaka();
  if (m && ['hazirla', 'tasarla'].includes(VS.st.mod)) VS.modSec('ana', false);
  if (m && ['oyna', 'rapor'].includes(VS.st.mod) && !ornekte) VS.modSec('ana', false);
};
/* Giriş yapılınca, misafirken açılan örneğin yerine tarayıcıda saklanan çalışma geri gelir */
VS.calismaGetir = () => {
  if (!VS.st.misafirOrnek) return;
  VS.st.misafirOrnek = null;
  let v = null;
  const isaret = VS.depo.oku('vs-calisma') === '1';
  try { v = JSON.parse(VS.depo.oku('vs-vaka') || 'null'); } catch (e) { v = null; }
  if (v && v.meta && v.oda) { VS.vakaKur(v, false); if (isaret) { VS.st.calisma = true; VS.depo.yaz('vs-calisma', '1'); } }
};
VS.modSec = (mod, hareketli = true) => {
  if (!MODLAR.includes(mod)) mod = 'ana';
  if (VS.st.ogrenci && mod !== 'oyna' && mod !== 'rapor') mod = 'oyna';
  if (VS.misafir() && (['hazirla', 'tasarla'].includes(mod) || (['oyna', 'rapor'].includes(mod) && !VS.st.misafirOrnek))) {
    if (mod !== 'ana' && VS.sunucu && VS.sunucu.hazir) VS.tost('Olay hazırlama ve tasarım araçları giriş yapıldıktan sonra açılır. Örnek olayları giriş yapmadan inceleyip oynayabilirsiniz.', 5200);
    mod = 'ana';
  }
  const SV = VS.sunucu;
  if (mod === 'panel' && !(SV && SV.ben)) mod = 'ana';
  if (SV && SV.ogrenciMi && SV.ogrenciMi() && !['panel', 'oyna', 'rapor'].includes(mod)) mod = 'panel';
  const onceki = VS.st.mod;
  /* Tasarla her zaman sahneyle (Plan) açılır; Akış ve Matris sekmelerine kullanıcı kendisi geçer. Belirli bir etkileşime götüren düğmeler
     görünümü bundan sonra kendileri seçer. */
  if (hareketli && mod === 'tasarla' && onceki !== 'tasarla' && VS.akisDuzen && VS.st.orta && VS.st.orta !== 'plan') VS.akisDuzen.gorunumSec('plan', false);
  if (hareketli && onceki && onceki !== mod && !$('#v-' + onceki).hidden) {
    VS.gecis($('#ana'), 'ana', MODLAR.indexOf(mod) > MODLAR.indexOf(onceki) ? 'ileri' : 'geri', () => VS.modSec(mod, false));
    return;
  }
  VS.st.mod = mod;
  VS.dilAyarla(mod === 'oyna' || mod === 'rapor' || VS.st.ogrenci ? VS.olayDili(VS.st.vaka) : VS.arayuzDili());
  $('#uyg').dataset.mod = mod;
  ustVaka();
  $$('.modlar button, #alt-nav button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.mod === mod)));
  for (const m of MODLAR) $('#v-' + m).hidden = m !== mod;
  $('#b-geri').hidden = !!VS.st.ogrenci || mod !== 'tasarla' || VS.misafir();
  $('#b-geri-oyun').hidden = !!VS.st.ogrenci || (VS.misafir() && !VS.ekran.kisa());
  { const g = $('#b-geri-oyun'), ad = VS.t(VS.misafir() ? 'Başlangıca dön' : 'Tasarıma dön'); g.title = ad; g.setAttribute('aria-label', ad); }
  if (onceki === 'oyna' && mod !== 'oyna') VS.oyun.kapat();
  if (mod === 'ana') { VS.ana.ciz(); $('#v-ana').scrollTop = 0; }
  if (mod === 'hazirla') { if (VS.hazirla.giris) VS.hazirla.giris(onceki); else VS.hazirla.ciz(); }
  if (mod === 'tasarla') VS.yenile('hepsi');
  if (mod === 'oyna') VS.oyun.ac();
  if (mod === 'rapor') { VS.raporCiz(); $('#v-rapor').scrollTop = 0; }
  if (mod === 'panel' && VS.panel) { VS.panel.ciz(); $('#v-panel').scrollTop = 0; }
  if (SV && SV.ziyaret) SV.ziyaret(mod);
  if (VS.rehber) VS.rehber.kontrol();
};
/* ---------- Dil modeli çalışırken ekran kilidi ----------
   Dil modeli açık olay ya da taslak üzerinde çalışırken olayı değiştirebilecek her şey pasif olur: görünüm alanı (plan, katalog, özellikler,
   akış, hazırlama kartları), üst çubuktaki araçlar ve klavye kısayolları. Yalnızca Durdur düğmesi çalışır; görünüm sekmeleri işlemin
   durdurulup durdurulmayacağını sorar. Kilit işlem bittiğinde, durdurulduğunda ya da hata verdiğinde kalkar. */
VS.kilit = (() => {
  const kutu = $('#mesgul'), uyg = $('#uyg');
  const alanlar = () => ['#ana', '.ust-arac', '#dosya-menu', '#hesap-menu', '#dil-menu'].map(s => $(s)).filter(Boolean);
  let is = null, odak = null;
  const vurgula = () => { kutu.classList.remove('vurgu'); void kutu.offsetWidth; kutu.classList.add('vurgu'); };
  const K = {
    get is() { return is; },
    /* y: {ad: işlemin adı, durdur: işlevi} */
    ac(y) {
      if (!is) {
        odak = document.activeElement;
        if (VS.rehber && VS.rehber.kapat) VS.rehber.kapat();
        for (const m of ['#dosya-menu', '#hesap-menu', '#dil-menu']) { const e = $(m); if (e) e.hidden = true; }
        for (const e of alanlar()) e.inert = true;
        uyg.setAttribute('data-mesgul', ''); uyg.setAttribute('aria-busy', 'true');
      }
      is = y;
      $('#mesgul-ad').textContent = VS.t(y.ad); $('#mesgul-ilerleme').textContent = '';
      $('#mesgul-durdur').disabled = false; $('#mesgul-durdur').textContent = VS.t('Durdur');
      kutu.hidden = false;
      kutu.focus({preventScroll: true});
    },
    yaz(m) { if (is) $('#mesgul-ilerleme').textContent = m || ''; },
    kapat() {
      if (!is) return;
      is = null;
      kutu.hidden = true; kutu.classList.remove('vurgu');
      for (const e of alanlar()) e.inert = false;
      uyg.removeAttribute('data-mesgul'); uyg.removeAttribute('aria-busy');
      if (odak && odak.isConnected && odak !== document.body) try { odak.focus({preventScroll: true}); } catch (e) { /* odak alınamaz */ }
      odak = null;
      if (VS.rehber) VS.rehber.kontrol();
    }
  };
  $('#mesgul-durdur').onclick = () => { if (!is) return; $('#mesgul-durdur').disabled = true; is.durdur(); };
  /* Pasif alana tıklanınca olay üst öğeye düşer; durum kutusu nedenini gösterir */
  uyg.addEventListener('click', e => { if (is && !e.target.closest('#mesgul, .modlar, #alt-nav, .marka, #modal')) vurgula(); });
  /* Geri alma, silme, döndürme gibi kısayollar belge düzeyinde dinlenir; kilit sürerken hiçbirine ulaşmaz */
  addEventListener('keydown', e => {
    if (!is || !$('#modal').hidden || e.key === 'Tab') return;
    if (e.target && e.target.closest && e.target.closest('#mesgul, .modlar, #alt-nav, .marka') && ['Enter', ' '].includes(e.key)) return;
    e.stopPropagation();
    if ((e.ctrlKey || e.metaKey) && /^[zyd]$/i.test(e.key)) e.preventDefault();
  }, true);
  return K;
})();
/* Dil modeliyle süren işlem: olay hazırlama (taslak, sahne, diyalog, deneme) ya da etkileşim önerileri */
VS.surenIs = () => VS.kilit.is;
/* Süren bir işlem varken başka bölüme geçilmek istenirse işlemin durdurulması sorulur; onaylanmazsa bölüm değişmez */
VS.modGec = async mod => {
  if (mod === VS.st.mod) return;
  const is = VS.surenIs();
  if (is) {
    const ok = await VS.onay(VS.t('Süren işlem durdurulsun mu?'), VS.t('{ad}. Bu bölümden ayrılırsanız işlem durdurulur; tamamlanmamış öneriler eklenmez.', {ad: VS.t(is.ad)}), VS.t('Durdur ve geç'), 'tehlike');
    if (!ok) return;
    is.durdur();
  }
  /* Tasarımda onay bekleyen etkileşim önerileri oynatmada çalışmaz; oynatmaya geçmeden önce bildirilir */
  else if (mod === 'oyna' && VS.st.mod === 'tasarla' && VS.st.vaka) {
    const n = (VS.st.vaka.etkilesimler || []).filter(k => k.durum === 'oneri').length;
    if (n && !await VS.onay(VS.t('Onay bekleyen öneriler var'), VS.t('{n} etkileşim önerisi onayınızı beklemektedir. Onaylanmayan öneriler oynatmada çalışmaz. Yine de oynatılsın mı?', {n}), VS.t('Oynat'))) return;
  }
  VS.modSec(mod);
};
/* Üst çubukta ODAK logosu; tıklanınca başlangıca dönülür */
$('#marka-logo').innerHTML = VS.logo('imza') + VS.logo('simge');
$('#marka-logo').onclick = () => { if (!VS.st.ogrenci && VS.st.mod !== 'ana') VS.modGec('ana'); };
const modTik = e => { const b = e.target.closest('button[data-mod]'); if (b && b.dataset.mod !== VS.st.mod) VS.modGec(b.dataset.mod); };
$('.modlar').addEventListener('click', modTik);
$('#alt-nav').addEventListener('click', modTik);
$('#b-oyna2').onclick = () => VS.modGec('oyna');
$('#b-geri').onclick = () => VS.geriAl();
$('#b-geri-oyun').onclick = () => VS.modGec(VS.misafir() ? 'ana' : 'tasarla');
/* Telefon çevrildiğinde: misafirin oynatmadan çıkış düğmesi yalnızca üst çubuğun bulunmadığı yatay ekranda gereklidir */
addEventListener('odak-ekran', () => { if (VS.st.mod === 'oyna' && VS.misafir()) $('#b-geri-oyun').hidden = !VS.ekran.kisa(); });

/* Dar ekranda tasarım bölümleri */
VS.darSekme = ad => {
  $('#v-tasarla').dataset.dar = ad;
  $$('#dar-sekme button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.dar === ad)));
};
$('#dar-sekme').addEventListener('click', e => { const b = e.target.closest('button[data-dar]'); if (b) VS.darSekme(b.dataset.dar); });
/* Yatay telefonda plan araçları, bölüm düğmelerinin solunda kalan alanı kullanır; düğmelerin genişliği arayüz diline göre değişir */
if (window.ResizeObserver) new ResizeObserver(() => { const k = $('#dar-sekme'); if (k.offsetWidth) $('#v-tasarla').style.setProperty('--dar-en', k.offsetWidth + 14 + 'px'); }).observe($('#dar-sekme'));

/* Dosya menüsü */
const menu = $('#dosya-menu'), mb = $('#b-dosya');
const menuKapat = () => { menu.hidden = true; mb.setAttribute('aria-expanded', 'false'); };
mb.onclick = e => {
  e.stopPropagation();
  if (!menu.hidden) { menuKapat(); return; }
  const r = mb.getBoundingClientRect();
  menu.style.top = (r.bottom + 6) + 'px';
  menu.style.right = Math.max(8, window.innerWidth - r.right) + 'px';
  menu.querySelector('[data-dosya=ac-rehber]').hidden = $('#b-rehber').hidden;
  menu.hidden = false; mb.setAttribute('aria-expanded', 'true');
  const ilk = [...menu.querySelectorAll('button')].find(b => b.offsetParent); if (ilk) ilk.focus();
};
document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) menuKapat(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { menuKapat(); mb.focus(); } });
menu.addEventListener('click', async e => {
  const b = e.target.closest('[data-dosya]');
  if (!b) return;
  menuKapat();
  const v = VS.st.vaka, ad = VS.dosyaAdi(v.meta.ad);
  const k = b.dataset.dosya;
  if (k === 'kaydet') VS.indir(ad + '.json', JSON.stringify(v));
  else if (k === 'ac') { $('#vaka-dosya').value = ''; $('#vaka-dosya').click(); }
  else if (k === 'disari') VS.disariAc();
  else if (k === 'sunucu-baglanti') { if (VS.paylasimAc) VS.paylasimAc(); }
  else if (k === 'ac-dil') setTimeout(() => $('#b-dil').click(), 0);
  else if (k === 'ac-rehber') $('#b-rehber').click();
  else if (k === 'ac-bilgi') $('#b-bilgi').click();
  else if (k === 'ogrenci') VS.disariYap('tek');
  else if (k === 'studyo') VS.disariYap('studyo');
  else if (k === 'senaryo') VS.hazirla.yeniAc();
  else if (k === 'yeni') VS.bosOlayAc();
});
$('#vaka-dosya').addEventListener('change', async () => {
  const f = $('#vaka-dosya').files[0];
  if (!f) return;
  try {
    const d = JSON.parse(await VS.dosyaOku(f));
    const v = d && d.vaka && d.vaka.meta ? d.vaka : d;
    if (!v || !v.meta || !v.oda) throw new Error('biçim');
    VS.vakaKur(v);
    VS.modSec('tasarla');
  } catch (e) { VS.modal({baslik: 'Dosya açılamadı', govde: '<p>Seçilen dosya bir ODAK olay dosyası değil.</p>'}); }
});

/* Öğrenci kipi: yalnızca oynatma ve rapor görünümleri; arayüz olayın dilindedir */
VS.ogrenciKipi = () => {
  VS.st.ogrenci = true;
  for (const m of ['ana', 'hazirla', 'tasarla']) { $('#m-' + m).hidden = true; const b = $('#alt-nav [data-mod="' + m + '"]'); if (b) b.hidden = true; }
  $('#b-dosya').hidden = true; $('#b-geri').hidden = true; $('#b-geri-oyun').hidden = true; if ($('#b-dil')) $('#b-dil').hidden = true;
  if (VS.sunucu && VS.sunucu.guncelle) VS.sunucu.guncelle();
  VS.dilAyarla(VS.olayDili(VS.st.vaka));
  for (const [m, ad] of [['oyna', 'Oyna'], ['rapor', 'Rapor']]) {
    $('#m-' + m).hidden = false; const a = $('#alt-nav [data-mod="' + m + '"]'); if (a) a.hidden = false;
    const s = $('#m-' + m + ' span'); if (s) s.textContent = VS.t(ad);
    const b = $('#alt-nav [data-mod="' + m + '"]'); if (b && b.lastChild && b.lastChild.nodeType === 3) b.lastChild.textContent = VS.t(ad);
  }
  VS.modSec('oyna');
};

/* Açılış */
let gomulu = null;
try { const g = document.getElementById('gomulu-vaka'); if (g && g.textContent.trim()) gomulu = JSON.parse(g.textContent); } catch (e) { gomulu = null; }
const basla = d => {
  d = d || {};
  let v = null;
  if (gomulu && gomulu.vaka) { VS.st.ogrenci = !!gomulu.ogrenci; VS.st.studyo = !gomulu.ogrenci; v = gomulu.vaka; }
  if (!VS.st.ogrenci) {
    if (d.vaka) v = d.vaka;
    else {
      const k = VS.depo.oku('vs-vaka');
      if (k) {
        try {
          const kv = JSON.parse(k);
          if (!v || (kv.kimlik && kv.kimlik === v.kimlik && (kv.zaman || 0) > (v.zaman || 0))) v = kv;
        } catch (e) { /* bozuk kayıt yok sayılır */ }
      }
    }
  }
  /* Eski sürümlerdeki okul düzeyi örnek olaylar yeni üniversite örnekleriyle değiştirilir */
  if (v && v.meta && v.meta.ornek && ['Ev ziyareti: okula devamsızlık', 'Derse katılmayan öğrenci'].includes(v.meta.ad)) v = null;
  if (!v) v = VS.ilkOrnek ? VS.ilkOrnek() : VS.ORNEKLER.laboratuvar.kur();
  const calismaIsareti = VS.depo.oku('vs-calisma') === '1';
  VS.vakaKur(v, false);
  if (calismaIsareti && !gomulu) { VS.st.calisma = true; VS.depo.yaz('vs-calisma', '1'); }
  /* Sayfa açılırken yüklenen olay kullanıcı tarafından açılmış sayılmaz; üzerinde çalışılan olay sayılır */
  VS.st.acildi = !!VS.st.calisma;
  /* SCORM paketi: öğrenme yönetim sistemine bağlanılır, öğrencinin adı sistemden alınır */
  if (gomulu && gomulu.paket === 'scorm' && VS.scorm) {
    VS.scorm.gecme = gomulu.gecme ?? null;
    if (VS.scorm.bagla()) { const a = VS.scorm.ad(); if (a) VS.st.ogrenciAdi = a; }
  }
  if (d.sag) VS.st.sag = d.sag;
  if (d.sol) VS.st.sol = d.sol;
  if (VS.st.ogrenci) VS.ogrenciKipi();
  else { VS.misafirUygula(); VS.modSec(d.mod || 'ana'); }
};
/* Üst çubuk sığmadığında sırasıyla Hakkında düğmesinin yazısı ve görünüm sekmelerinin yazıları gizlenir, ODAK imi simgeye döner; çok daralan olay adı kaldırılır */
{
  const ust = $('#ust');
  let bekliyor = false;
  const tasiyor = () => ust.scrollWidth > ust.clientWidth + 1;
  const sigdir = () => {
    bekliyor = false;
    if (!ust || !ust.offsetParent) return;
    ust.classList.remove('sik0', 'sik1', 'sik2', 'sik3');
    for (const k of ['sik1', 'sik2', 'sik3']) { if (!tasiyor()) break; ust.classList.add(k); }
    const sik = ust.classList.contains('sik2');
    for (const b of ust.querySelectorAll('.modlar button')) {
      const y = b.querySelector('span');
      if (!y) continue;
      if (sik) { b.dataset.sikBaslik = '1'; b.title = y.textContent.trim(); } else if (b.dataset.sikBaslik) { delete b.dataset.sikBaslik; b.removeAttribute('title'); }
    }
    const v = $('#ust-vaka');
    if (v && !v.hidden && v.textContent.trim() && v.getBoundingClientRect().width < 56) ust.classList.add('sik0');
  };
  VS.ustSigdir = () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(sigdir); } };
  if (ust) {
    new MutationObserver(VS.ustSigdir).observe(ust, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden']});
    addEventListener('resize', VS.ustSigdir);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(VS.ustSigdir);
  }
}
if (window.claude?.hot?.ready) window.claude.hot.ready(basla); else basla(window.claude?.hot?.data ?? {});
if (!(gomulu && gomulu.ogrenci)) VS.ikonYukle();
}
