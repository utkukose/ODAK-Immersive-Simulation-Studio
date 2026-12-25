/* ODAK: ekran ölçüsü. Telefonda ekranın çevrilmesi, adres çubuğu ve ekran klavyesi görünen alanı değiştirir. Uygulama her değişimde
   görünen alana yeniden sığdırılır; açık kalan menüler kapatılır, tarayıcının kaydırdığı sayfa yerine alınır. */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
const kok = document.documentElement, vv = window.visualViewport || null;
const dokunmatik = matchMedia('(pointer: coarse)').matches;
/* Yatay telefon: kısa ve geniş ekran. Sayfadaki @media kurallarıyla aynı sınırlar kullanılır. */
const KISA = matchMedia('(max-height: 500px) and (min-width: 560px)'), DAR = matchMedia('(max-width: 760px)');
const E = VS.ekran = {klavye: false, kisa: () => KISA.matches, dar: () => DAR.matches, telefon: () => KISA.matches || DAR.matches,
  /* Tasarla görünümünde bölümlerin tek tek gösterildiği genişlik */
  tek: () => KISA.matches || matchMedia('(max-width: 900px)').matches};
const yaziAlani = e => !!e && (e.tagName === 'TEXTAREA' || e.isContentEditable || (e.tagName === 'INPUT' && !/^(checkbox|radio|range|button|submit|color|file)$/.test(e.type)));
let en = innerWidth, dikey = innerHeight > innerWidth, bekleyen = 0;

function uygula() {
  bekleyen = 0;
  /* Kullanıcı sayfayı parmaklarıyla yakınlaştırdıysa ölçü değişmez */
  if (vv && vv.scale > 1.05) return;
  const H = innerHeight, gorunen = vv ? Math.round(vv.height * vv.scale) : H;
  const klavye = dokunmatik && yaziAlani(document.activeElement) && H - gorunen > 110;
  /* Yükseklik yalnızca klavye açıkken sabitlenir; klavye kapalıyken sayfa kendi yüksekliğine döner */
  if (klavye) kok.style.setProperty('--gy', gorunen + 'px'); else kok.style.removeProperty('--gy');
  kok.toggleAttribute('data-klavye', klavye);
  if (scrollX || scrollY) scrollTo(0, 0);
  if (kok.scrollTop) kok.scrollTop = 0;
  if (document.body && document.body.scrollTop) document.body.scrollTop = 0;
  if (klavye && !E.klavye) requestAnimationFrame(() => { const o = document.activeElement; if (yaziAlani(o)) o.scrollIntoView({block: 'nearest'}); });
  E.klavye = klavye;
  const d = innerHeight > innerWidth, donus = !klavye && innerWidth !== en && d !== dikey;
  if (innerWidth !== en) for (const s of ['dosya', 'dil', 'hesap']) {
    const m = document.getElementById(s + '-menu'), b = document.getElementById('b-' + s);
    if (m && !m.hidden) { m.hidden = true; if (b) b.setAttribute('aria-expanded', 'false'); }
  }
  en = innerWidth; if (!klavye) dikey = d;
  dispatchEvent(new CustomEvent('odak-ekran', {detail: {donus, klavye}}));
}
const iste = () => { if (!bekleyen) bekleyen = requestAnimationFrame(uygula); };
/* Ekran çevrilirken tarayıcılar ara ölçüler bildirir; son ölçü için denetim kısa aralıklarla yinelenir */
let ardil = [];
const degisti = () => { iste(); ardil.forEach(clearTimeout); ardil = [120, 360, 800].map(ms => setTimeout(iste, ms)); };
addEventListener('resize', degisti);
addEventListener('orientationchange', degisti);
if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', degisti);
if (vv) { vv.addEventListener('resize', degisti); vv.addEventListener('scroll', iste); }
addEventListener('pageshow', degisti);
document.addEventListener('focusout', () => setTimeout(iste, 80));
E.olc = uygula;

/* Yerine sığmayan yönetim tabloları kart düzenine geçer: Her satır bir kart, her hücre de başlığıyla birlikte bir satır olur. Ölçüm, sütun
   genişliklerinin dile göre değişmesini de kapsar. */
let tabloIs = 0;
function tablolar() {
  tabloIs = 0;
  for (const t of document.querySelectorAll('.pn-tablo')) {
    const tb = t.querySelector('table');
    if (!tb || !t.clientWidth) continue;
    const bas = [...tb.querySelectorAll('thead th')].map(h => h.textContent.trim());
    for (const g of tb.tBodies) for (const r of g.rows) [...r.cells].forEach((c, i) => { if (i && bas[i] && c.dataset.l !== bas[i]) c.dataset.l = bas[i]; });
    t.classList.remove('pn-kartli');
    if (tb.offsetWidth > t.clientWidth + 1) t.classList.add('pn-kartli');
  }
}
E.tablolar = () => { if (!tabloIs) tabloIs = requestAnimationFrame(tablolar); };
addEventListener('odak-ekran', E.tablolar);
for (const id of ['panel-ic', 'modal-govde']) { const k = document.getElementById(id); if (k) new MutationObserver(E.tablolar).observe(k, {childList: true, subtree: true}); }
}
