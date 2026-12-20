/* ODAK: görünüm geçişleri, dosya işlemleri ve açılış */
{
const VS = globalThis.VS, $ = VS.$, $$ = VS.$$, esc = VS.esc;

const MODLAR = ['ana', 'hazirla', 'tasarla', 'oyna', 'rapor', 'panel'];
VS.modSec = (mod, hareketli = true) => {
  if (!MODLAR.includes(mod)) mod = 'ana';
  if (VS.st.ogrenci && mod !== 'oyna' && mod !== 'rapor') mod = 'oyna';
  const SV = VS.sunucu;
  if (mod === 'panel' && !(SV && SV.ben)) mod = 'ana';
  if (SV && SV.ogrenciMi && SV.ogrenciMi() && !['panel', 'oyna', 'rapor'].includes(mod)) mod = 'panel';
  const onceki = VS.st.mod;
  if (hareketli && onceki && onceki !== mod && !$('#v-' + onceki).hidden) {
    VS.gecis($('#ana'), 'ana', MODLAR.indexOf(mod) > MODLAR.indexOf(onceki) ? 'ileri' : 'geri', () => VS.modSec(mod, false));
    return;
  }
  VS.st.mod = mod;
  VS.dilAyarla(mod === 'oyna' || mod === 'rapor' || VS.st.ogrenci ? VS.olayDili(VS.st.vaka) : VS.arayuzDili());
  $('#uyg').dataset.mod = mod;
  $$('.modlar button, #alt-nav button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.mod === mod)));
  for (const m of MODLAR) $('#v-' + m).hidden = m !== mod;
  $('#b-geri').hidden = !!VS.st.ogrenci || mod !== 'tasarla';
  if (onceki === 'oyna' && mod !== 'oyna') VS.oyun.kapat();
  if (mod === 'ana') { VS.ana.ciz(); $('#v-ana').scrollTop = 0; }
  if (mod === 'hazirla') VS.hazirla.ciz();
  if (mod === 'tasarla') VS.yenile('hepsi');
  if (mod === 'oyna') VS.oyun.ac();
  if (mod === 'rapor') { VS.raporCiz(); $('#v-rapor').scrollTop = 0; }
  if (mod === 'panel' && VS.panel) { VS.panel.ciz(); $('#v-panel').scrollTop = 0; }
  if (SV && SV.ziyaret) SV.ziyaret(mod);
};
const modTik = e => { const b = e.target.closest('button[data-mod]'); if (b && b.dataset.mod !== VS.st.mod) VS.modSec(b.dataset.mod); };
$('.modlar').addEventListener('click', modTik);
$('#alt-nav').addEventListener('click', modTik);
$('#b-oyna2').onclick = () => VS.modSec('oyna');
$('#b-geri').onclick = () => VS.geriAl();
$('#b-geri-oyun').onclick = () => VS.modSec('tasarla');

/* Dar ekranda tasarım bölümleri */
VS.darSekme = ad => {
  $('#v-tasarla').dataset.dar = ad;
  $$('#dar-sekme button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.dar === ad)));
};
$('#dar-sekme').addEventListener('click', e => { const b = e.target.closest('button[data-dar]'); if (b) VS.darSekme(b.dataset.dar); });

/* Dosya menüsü */
const menu = $('#dosya-menu'), mb = $('#b-dosya');
const menuKapat = () => { menu.hidden = true; mb.setAttribute('aria-expanded', 'false'); };
mb.onclick = e => {
  e.stopPropagation();
  if (!menu.hidden) { menuKapat(); return; }
  const r = mb.getBoundingClientRect();
  menu.style.top = (r.bottom + 6) + 'px';
  menu.style.right = Math.max(8, window.innerWidth - r.right) + 'px';
  menu.hidden = false; mb.setAttribute('aria-expanded', 'true');
  menu.querySelector('button').focus();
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
  else if (k === 'ogrenci') VS.disariYap('tek');
  else if (k === 'studyo') VS.disariYap('studyo');
  else if (k === 'senaryo') VS.modSec('hazirla');
  else if (k === 'yeni') {
    if (await VS.onay('Yeni boş olay açılsın mı?', 'Üzerinde çalıştığınız olayı korumak için önce kaydediniz.', 'Yeni olay')) {
      VS.vakaKur(VS.bosVaka('bos'));
      VS.st.sol = 'sablon'; VS.st.sag = 'vaka';
      VS.modSec('tasarla');
    }
  }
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
  if (gomulu && gomulu.vaka) { VS.st.ogrenci = !!gomulu.ogrenci; v = gomulu.vaka; }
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
  if (!v) v = VS.ORNEKLER.laboratuvar.kur();
  VS.vakaKur(v, false);
  /* SCORM paketi: öğrenme yönetim sistemine bağlanılır, öğrencinin adı sistemden alınır */
  if (gomulu && gomulu.paket === 'scorm' && VS.scorm) {
    VS.scorm.gecme = gomulu.gecme ?? null;
    if (VS.scorm.bagla()) { const a = VS.scorm.ad(); if (a) VS.st.ogrenciAdi = a; }
  }
  if (d.sag) VS.st.sag = d.sag;
  if (d.sol) VS.st.sol = d.sol;
  if (VS.st.ogrenci) VS.ogrenciKipi();
  else VS.modSec(d.mod || 'ana');
};
if (window.claude?.hot?.ready) window.claude.hot.ready(basla); else basla(window.claude?.hot?.data ?? {});
if (!(gomulu && gomulu.ogrenci)) VS.ikonYukle();
}
