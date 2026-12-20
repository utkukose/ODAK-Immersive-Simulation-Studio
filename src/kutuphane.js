/* ODAK: ortak nesne kütüphanesi. Öğretim elemanları atölyede hazırladıkları nesneleri yönetici onayına gönderir;
   onaylanan nesneler bütün öğretim elemanlarının paletine eklenebilir. Eklenen nesne olayın içine kopyalanır, kütüphanedeki değişiklikler olayı etkilemez. */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const K = VS.kutuphane = {};
const S = () => VS.sunucu;
const PNG = /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/;
const ALANLAR = ['Sağlık bilimleri', 'Mühendislik', 'Fen bilimleri', 'Sosyal bilimler', 'Eğitim bilimleri', 'Güzel sanatlar', 'İdari süreçler', 'Genel'];
const GLB_SINIR = 9 * 1048576;

K.var = () => { const s = S(); return !!(s && s.ben && s.ogretimMi && s.ogretimMi()); };
K.ikon = (ikon, boy = 64) => `<span class="nk-ikon${ikon && PNG.test(ikon) ? '' : ' bos'}" style="width:${boy}px;height:${boy}px${ikon && PNG.test(ikon) ? `;background-image:url('${ikon}')` : ''}" aria-hidden="true"></span>`;
const olcuYaz = o => o ? [o.w, o.h, o.d].map(x => (Math.round(x * 100) / 100).toLocaleString(VS.yerel())).join(' × ') + ' m' : '';
const durumRozet = n => n.durum === 'istek' ? '<span class="rozet orta">incelemede</span>' : n.durum === 'red' ? '<span class="rozet kotu">yayımlanmadı</span>' : n.durum === 'kaldirildi' ? '<span class="rozet kotu">kaldırıldı</span>' : n.yayinda ? '<span class="rozet iyi">yayında</span>' : '';
K.ozetSatiri = n => [VS.t('{n} parça', {n: n.parca}), n.glb && VS.t('3B model dosyası'), n.eylemler.length && VS.t('{n} eylem', {n: n.eylemler.length}), n.tasinir && VS.t('taşınabilir'), olcuYaz(n.olcu)].filter(Boolean).join(', ');
/* Eylem listesi: sıralı beklenen eylemler numarayla, sırasız beklenenler işaretle, serbest eylemler boş halkayla gösterilir */
const eylemListe = (l, ayrinti) => {
  const s = l.slice().sort((a, b) => (a.beklenen ? 0 : 1) - (b.beklenen ? 0 : 1) || (a.sira || 99) - (b.sira || 99));
  return `<ul class="nk-eylem">${s.map(e => `<li><i class="nk-im${e.beklenen ? (e.sira ? ' sira' : ' bek') : ''}" title="${esc(e.beklenen ? (e.sira ? VS.t('Beklenen eylem, {n}. sırada', {n: e.sira}) : VS.t('Beklenen eylem')) : VS.t('Serbest eylem'))}">${e.beklenen && e.sira ? e.sira : ''}</i><span translate="no">${esc(e.ad)}${ayrinti && e.sonuc ? `<small>${esc(e.sonuc)}</small>` : ''}</span></li>`).join('')}</ul>`;
};
K.kart = (n, {dugmeler = '', yazar = true, durum = false, ayrinti = false, eposta = false, ek = ''} = {}) => {
  const kim = yazar ? [[n.unvan, n.yazar].filter(Boolean).join(' '), n.birim].filter(Boolean).join(', ') + (eposta && n.eposta ? ' (' + n.eposta + ')' : '') : '';
  const bek = n.eylemler.filter(e => e.beklenen).length;
  return `<article class="pn-kart nk-kart" data-nk-id="${n.id}"><header>${K.ikon(n.ikon, 72)}<div><h3 translate="no">${esc(n.ad)}</h3>${n.alan ? `<p class="not" translate="no">${esc(n.alan)}</p>` : ''}</div>${durum ? durumRozet(n) : ''}</header>
    ${n.aciklama ? `<p class="nk-aciklama" translate="no">${esc(n.aciklama)}</p>` : ''}
    ${n.eylemler.length ? `<p class="nk-baslik">Eylemler${bek ? ` <span class="not">${esc(VS.t('({n} beklenen)', {n: bek}))}</span>` : ''}</p>${eylemListe(n.eylemler, ayrinti)}` : '<p class="not">Eylem tanımlanmamış; nesne yalnızca görünüm için kullanılır.</p>'}
    ${ayrinti && n.inceleme ? `<p class="not"><b>İnceleme metni:</b> <span translate="no">${esc(n.inceleme)}</span></p>` : ''}
    <p class="not nk-alt">${kim ? `<span translate="no">${esc(kim)}</span>. ` : ''}${esc(K.ozetSatiri(n))}${n.kullanim ? '. ' + esc(VS.t('{n} kez kullanıldı', {n: n.kullanim})) : ''}.</p>
    ${durum && n.karar ? `<blockquote translate="no">${esc(n.karar)}</blockquote>` : ''}${ek}
    ${dugmeler ? `<div class="dugme-sira">${dugmeler}</div>` : ''}</article>`;
};

/* ---------- Gönderme ---------- */
K.gonder = async nesne => {
  const a = nesne.glb && VS.varlik(nesne.glb);
  if (a && a.veri && a.veri.length > GLB_SINIR * 4 / 3 + 200) { VS.tost('3B model dosyası ortak kütüphane için çok büyük. 9 MB altındaki GLB dosyalarını kullanınız.', 5600); return false; }
  const e = nesne.etkilesim || {eylemler: []};
  let deger = null;
  const govde = `<p class="not" style="margin-top:0">Nesne yönetici incelemesinden sonra ortak kütüphanede yayımlanır ve bütün öğretim elemanları kendi olaylarına ekleyebilir. Yayımlanan sürüm onay anındaki hâlidir; aynı nesneyi yeniden gönderdiğinizde yeni sürüm yeniden incelenir, önceki sürüm bu sırada yayında kalır.</p>
    <div class="nk-onizle">${K.ikon(nesne.ikon, 84)}<div><b>${esc(nesne.ad)}</b><p class="not">${esc(K.ozetSatiri({parca: (nesne.parcalar || []).length, glb: !!a, eylemler: e.eylemler || [], tasinir: e.tasinir, olcu: nesne.olcu}))}</p></div></div>
    <label class="alan"><span>Kütüphanedeki adı</span><input type="text" id="nk-ad" maxlength="60" value="${esc(nesne.ad)}"></label>
    <label class="alan"><span>Alan</span><input type="text" id="nk-alan" list="nk-alanlar" maxlength="80" placeholder="Örneğin: Sağlık bilimleri"><datalist id="nk-alanlar">${ALANLAR.map(x => `<option value="${esc(x)}">`).join('')}</datalist></label>
    <label class="alan"><span>Açıklama</span><textarea id="nk-aciklama" rows="3" maxlength="800" placeholder="Nesnenin ne olduğu, hangi olaylarda ve nasıl kullanılabileceği"></textarea></label>
    <label class="secim"><input type="checkbox" id="nk-onay"> Nesnede gerçek kişisel veri ya da kullanım hakkı bulunmayan görsel veya model yoktur.</label>
    <p class="not" id="nk-uyari" role="alert" hidden></p>`;
  const i = await VS.modal({baslik: 'Ortak kütüphaneye gönder', govde, dugmeler: [{ad: 'Vazgeç'}, {ad: 'Gönder', tur: 'ana', fn: () => {
    const ad = $('#nk-ad').value.trim(), uyari = $('#nk-uyari');
    if (!ad) { uyari.textContent = 'Nesnenin adını yazınız.'; uyari.hidden = false; return false; }
    if (!$('#nk-onay').checked) { uyari.textContent = 'Göndermeden önce nesnenin kişisel veri ve kullanım hakkı açısından uygun olduğunu onaylayınız.'; uyari.hidden = false; return false; }
    deger = {ad, alan: $('#nk-alan').value.trim(), aciklama: $('#nk-aciklama').value.trim()};
  }}]});
  if (i !== 1 || !deger) return false;
  try {
    VS.tost('Nesne gönderiliyor…', 2000);
    const d = await S().api('POST', 'api/nesneler', Object.assign({}, deger, {onay: true, veri: Object.assign({}, nesne, {ad: deger.ad}), glb: a ? a.veri : null}));
    VS.tost(d.guncelleme ? 'Yeni sürüm yönetici incelemesine gönderildi.' : 'Nesne yönetici incelemesine gönderildi. Karar e-posta ile bildirilecektir.', 5200);
    return true;
  } catch (x) { VS.tost(x.message, 5600); return false; }
};

/* ---------- Olaya ekleme: tanım olayın içine kopyalanır ---------- */
K.ekle = async id => {
  const v = VS.st.vaka;
  if (!v) { VS.tost('Önce bir olay açınız.'); return false; }
  let d;
  try { d = await S().api('GET', 'api/nesneler/' + id + '?kullan=1'); } catch (x) { VS.tost(x.message, 5200); return false; }
  const o = d.veri || {};
  const var_ = (v.ozelNesneler || []).find(x => x.kaynak && x.kaynak.kutuphane === d.id);
  if (var_ && !await VS.onay('Nesne paletinizde var', '"' + var_.ad + '" bu olayın paletinde zaten bulunuyor. Kütüphanedeki sürümle değiştirilsin mi? Plana yerleştirdiğiniz örnekler yeni sürüme geçer.', 'Değiştir')) return false;
  VS.kayitNoktasi();
  o.id = var_ ? var_.id : VS.yeniId('o');
  o.kaynak = {kutuphane: d.id, ad: o.ad};
  if (o.ikon && !PNG.test(o.ikon)) o.ikon = null;
  if (o.plan && !PNG.test(o.plan)) o.plan = null;
  o.parcalar = Array.isArray(o.parcalar) ? o.parcalar : [];
  o.olcu = o.olcu || {w: 0.5, h: 0.5, d: 0.5};
  if (d.glb && /^data:[a-z]+\/[a-z0-9.+\-]+;base64,/.test(d.glb)) {
    const a = {id: VS.yeniId('v'), ad: o.ad + '.glb', tur: 'glb', veri: d.glb};
    v.varliklar = (v.varliklar || []).concat([a]);
    o.glb = a.id;
  } else o.glb = null;
  VS.atolye.etkilesimDuzelt(o);
  const l = v.ozelNesneler || (v.ozelNesneler = []);
  const i = l.findIndex(x => x.id === o.id);
  if (i >= 0) l[i] = o; else l.push(o);
  if (VS.ikon.ozel) VS.ikon.ozel.delete(o.id);
  if (o.glb && VS.dunya && VS.dunya.T) { try { await VS.dunya.ozelGlbHazirla(o); } catch (x) { /* model okunamazsa parçalar kullanılır */ } }
  VS.st.sol = 'nesne';
  VS.degisti('hepsi');
  VS.tost('"' + o.ad + '" paletinize eklendi. Plana sürükleyerek yerleştiriniz.', 4200);
  return true;
};

/* ---------- Tasarım görünümünden açılan katalog ---------- */
K.ac = async () => {
  if (!K.var()) { VS.tost('Ortak nesne kütüphanesi, platforma öğretim elemanı olarak giriş yapıldığında kullanılabilir.', 5200); return; }
  let d;
  try { d = await S().api('GET', 'api/nesneler'); } catch (x) { VS.tost(x.message, 5200); return; }
  const kap = document.createElement('div');
  kap.className = 'nk';
  let sekme = 'katalog', ara = '';
  const ciz = () => {
    const q = ara.toLocaleLowerCase('tr-TR');
    const uy = n => !q || [n.ad, n.alan, n.aciklama, n.yazar].concat(n.eylemler.map(e => e.ad)).some(x => String(x || '').toLocaleLowerCase('tr-TR').includes(q));
    const l = (sekme === 'katalog' ? d.nesneler : d.benim).filter(uy);
    const eklendi = new Set(((VS.st.vaka || {}).ozelNesneler || []).map(o => o.kaynak && o.kaynak.kutuphane).filter(Boolean));
    kap.innerHTML = `<div class="nk-ust"><div class="olay-tur" role="tablist">${[['katalog', 'Kütüphane', d.nesneler.length], ['benim', 'Gönderdiklerim', d.benim.length]].map(([k, a, n]) => `<button type="button" role="tab" data-nk="sekme" data-k="${k}" aria-checked="${sekme === k}" aria-selected="${sekme === k}">${esc(VS.t(a))} (${n})</button>`).join('')}</div>
      <input type="search" class="nk-ara" placeholder="Ad, alan ya da eylem arayınız" value="${esc(ara)}" aria-label="Kütüphanede ara"></div>
      ${l.length ? `<div class="nk-izgara">${l.map(n => K.kart(n, {durum: sekme === 'benim', yazar: sekme === 'katalog',
        dugmeler: sekme === 'katalog' ? `<button type="button" class="d ${eklendi.has(n.id) ? '' : 'ana'}" data-nk="ekle" data-id="${n.id}">${eklendi.has(n.id) ? 'Paletimdeki sürümü yenile' : 'Olaya ekle'}</button>`
          : `<button type="button" class="d tehlike" data-nk="sil" data-id="${n.id}">${n.yayinda ? 'Kütüphaneden kaldır' : 'Gönderimi geri çek'}</button>`})).join('')}</div>`
        : `<p class="not nk-bos">${sekme === 'katalog' ? (ara ? 'Aramanızla eşleşen nesne bulunamadı.' : 'Kütüphanede henüz yayımlanan nesne yok. Nesne atölyesinde hazırladığınız bir nesneyi “Ortak kütüphaneye gönder” düğmesiyle incelemeye gönderebilirsiniz.') : 'Henüz nesne göndermediniz. Nesne atölyesinde hazırladığınız bir nesneyi “Ortak kütüphaneye gönder” düğmesiyle incelemeye gönderebilirsiniz.'}</p>`}`;
  };
  kap.addEventListener('input', e => { if (e.target.classList.contains('nk-ara')) { ara = e.target.value; const s = e.target.selectionStart; ciz(); const g = kap.querySelector('.nk-ara'); g.focus(); g.setSelectionRange(s, s); } });
  kap.addEventListener('click', async e => {
    const b = e.target.closest('[data-nk]');
    if (!b) return;
    if (b.dataset.nk === 'sekme') { sekme = b.dataset.k; ciz(); return; }
    if (b.dataset.nk === 'ekle') { b.disabled = true; if (await K.ekle(Number(b.dataset.id))) { const m = $('#modal-dugme button'); if (m) m.click(); } else b.disabled = false; return; }
    if (b.dataset.nk === 'sil') {
      const n = d.benim.find(x => x.id === Number(b.dataset.id));
      if (!n || !confirmSil(b)) return;
      try { await S().api('DELETE', 'api/nesneler/' + n.id); d.benim = d.benim.filter(x => x.id !== n.id); d.nesneler = d.nesneler.filter(x => x.id !== n.id); VS.tost('"' + n.ad + '" kütüphaneden kaldırıldı.'); ciz(); }
      catch (x) { VS.tost(x.message, 5200); }
    }
  });
  /* Silme iki adımda onaylanır; ikinci tıklama kaldırır */
  const confirmSil = b => { if (b.dataset.emin) return true; b.dataset.emin = '1'; b.textContent = 'Kaldırmak için yeniden tıklayınız'; return false; };
  ciz();
  await VS.modal({baslik: 'Ortak nesne kütüphanesi', govde: kap, dugmeler: [{ad: 'Kapat', tur: 'ana'}], genis: true});
};
}
