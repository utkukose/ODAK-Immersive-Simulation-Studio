/* ODAK: arayüz dili seçici. Türkçe ve İngilizce "Varsayılan" sekmesinde, diğer diller "Diğer diller" sekmesindedir.
   Seçim bu tarayıcıda saklanır; tasarım, yönetim ve kılavuz ekranları seçilen dilde açılır.
   Oynatma ve rapor ekranları öğrencinin gördüğü biçimiyle olayın dilinde kalır. */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
/* Dillerin arayüzde görünen adları (çeviri sözlüğünde karşılıkları vardır) */
const DIL_AD = {tr: 'Türkçe', en: 'İngilizce', es: 'İspanyolca', fr: 'Fransızca', de: 'Almanca', it: 'İtalyanca', zh: 'Çince', ja: 'Japonca', ru: 'Rusça', hi: 'Hintçe'};
VS.dilAdi = (d, dil) => (dil ? VS.td(dil, DIL_AD[d] || d) : VS.t(DIL_AD[d] || d));
const dugme = $('#b-dil'), menu = $('#dil-menu');
if (dugme && menu) {
  let grup = 'ana';
  const liste = () => {
    const secili = VS.arayuzDili(), cd = VS.cerceveDili ? VS.cerceveDili() : secili;
    const diller = VS.DIL_SIRA.filter(d => VS.DILLER[d].grup === grup);
    menu.querySelector('.dm-liste').innerHTML = diller.map(d => `<button type="button" role="menuitemradio" aria-checked="${d === secili}" data-dil="${d}">`
      + `<span class="dm-ad" lang="${d}" translate="no">${esc(VS.DILLER[d].ad)}</span><span class="dm-yan">${d === cd ? '' : esc(VS.dilAdi(d, cd))}</span></button>`).join('');
    for (const b of menu.querySelectorAll('[data-dm]')) b.setAttribute('aria-selected', String(b.dataset.dm === grup));
  };
  const kapat = (odak = false) => { menu.hidden = true; dugme.setAttribute('aria-expanded', 'false'); if (odak) dugme.focus(); };
  const ac = () => {
    grup = VS.DILLER[VS.arayuzDili()].grup;
    liste();
    /* Dar ekranda dil düğmesi Dosya menüsündedir; menü o düğmenin altında açılır */
    const r = (dugme.offsetParent ? dugme : $('#b-dosya')).getBoundingClientRect();
    menu.style.top = (r.bottom + 6) + 'px';
    menu.style.right = Math.max(8, innerWidth - r.right) + 'px';
    menu.hidden = false; dugme.setAttribute('aria-expanded', 'true');
    const b = menu.querySelector('.dm-liste [aria-checked="true"]') || menu.querySelector('.dm-liste button');
    if (b) b.focus();
  };
  dugme.addEventListener('click', e => { e.stopPropagation(); if (menu.hidden) ac(); else kapat(); });
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) kapat(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) kapat(true); });
  menu.addEventListener('click', e => {
    const s = e.target.closest('[data-dm]');
    if (s) { grup = s.dataset.dm; liste(); const b = menu.querySelector('.dm-liste button'); if (b) b.focus(); return; }
    const b = e.target.closest('[data-dil]');
    if (!b) return;
    kapat(true);
    VS.arayuzDiliDegistir(b.dataset.dil);
  });
  /* Sekmeler arasında ok tuşlarıyla geçilir */
  menu.querySelector('.dm-sekmeler').addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    grup = grup === 'ana' ? 'diger' : 'ana'; liste();
    menu.querySelector(`[data-dm="${grup}"]`).focus();
  });
}
/* Arayüz dilinin değiştirilmesi: o an açık görünüm yeniden çizilir; oynatma sürüyorsa kesilmez */
VS.arayuzDiliDegistir = d => {
  if (!VS.DILLER[d]) return;
  VS.arayuzDiliSec(d);
  const mod = VS.st.mod;
  /* Kullanıcının açmadığı ilk örnek, seçilen dildeki örnekle değişir */
  if (['ana', 'hazirla', 'panel'].includes(mod) && VS.ilkOrnek && VS.st.vaka && !VS.st.acildi && !VS.st.calisma && !VS.st.ogrenci && !VS.st.studyo && !VS.st.misafirOrnek && !(VS.hazirla && VS.hazirla.calisma && VS.hazirla.calisma())) {
    VS.vakaKur(VS.ilkOrnek(), false); VS.st.acildi = false;
  }
  VS.dilAyarla(mod === 'oyna' || mod === 'rapor' || VS.st.ogrenci ? VS.olayDili(VS.st.vaka) : d);
  if (VS.ana && VS.ana.dilSifirla) VS.ana.dilSifirla();
  if (mod === 'ana' && VS.ana) VS.ana.ciz();
  else if (mod === 'hazirla' && VS.hazirla) VS.hazirla.ciz();
  else if (mod === 'tasarla' && VS.yenile) VS.yenile('hepsi');
  else if (mod === 'panel' && VS.panel) VS.panel.ciz();
  if (VS.sunucu && VS.sunucu.guncelle) VS.sunucu.guncelle();
  VS.tost(VS.td(d, 'Arayüz dili: {ad}', {ad: VS.DILLER[d].ad}), 2600);
};
}
