/* ODAK: karakterin göstergeleri, hazır cümleleri ve karaktere özgü tepkileri için düzenleyiciler; nesneye karakter tepkisi ekleme.
   Tasarla bölümünün özellikler panelinde ve Hazırla bölümünün açık olay görünümünde aynı düzenleyiciler kullanılır. */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const PA = VS.panelArac, {A, dugme, icTd, diger} = PA;
const kisalt = VS.ozellik.kisalt;
const v = () => VS.st.vaka;
const t = (m, p) => VS.t(m, p);
const sayimi = x => x !== null && x !== undefined && x !== '' && Number.isFinite(Number(x));
const hedefYaz = g => (sayimi(g.hedef) ? (g.iyi === 'dusuk' ? '≤ ' : '≥ ') + g.hedef : '');
const kisaKaynak = k => { const m = /^([^,(]+)[^(]*\((\d{4})/.exec((VS.KAYNAKLAR || {})[k] || ''); return m ? m[1].trim() + ' (' + m[2] + ')' : ''; };

/* ---------- Karakter göstergeleri ---------- */
const cip = g => `<span class="gs-cip" translate="no">${esc(g.ad)} <b>${g.bas}</b>${sayimi(g.hedef) ? `<i>${esc(hedefYaz(g))}</i>` : ''}</span>`;
function gostergeCipleri(c) { return (c.gostergeler || []).map(cip).join(''); }
function gostergeIc(c, g, i) {
  const y = `k:${c.id}.gostergeler.${i}`, V = v();
  const etkiler = (g.etkiler || []).map((e, j) => {
    const se = PA.olcekOgeleri(V, e.tur);
    return `<div class="olcek-etki">${A.sec('Tür', `${y}.etkiler.${j}.tur`, e.tur, PA.OLCEK_TUR_AD, 'data-yeniden')}${A.sec('Öğe', `${y}.etkiler.${j}.ref`, e.ref, se.length ? se : [['', 'Uygun öğe yok']])}${A.sayi('Değer', `${y}.etkiler.${j}.deger`, e.deger, -60, 60)}
      <button type="button" class="d kucuk tehlike" data-islem="gs-etki-sil" data-k="${esc(c.id)}" data-i="${i}" data-j="${j}" aria-label="${esc(t('Etkiyi sil'))}" title="${esc(t('Etkiyi sil'))}">×</button></div>`;
  }).join('');
  const kay = (g.kaynak || []).map(k => (VS.KAYNAKLAR || {})[k]).filter(Boolean);
  return `${A.metin('Gösterge adı', y + '.ad', g.ad)}${A.uzun('Açıklama', y + '.aciklama', g.aciklama || '', 2)}
    ${A.kaydir('Başlangıç değeri', y + '.bas', g.bas, 0, 100, 1)}
    ${A.sec('İyi yön', y + '.iyi', g.iyi, [['dusuk', 'Azalması iyidir'], ['yuksek', 'Artması iyidir']], 'data-yeniden')}
    <label class="secim"><input type="checkbox" data-islem="gs-hedef" data-k="${esc(c.id)}" data-i="${i}"${sayimi(g.hedef) ? ' checked' : ''}> Hedef koy ve değerlendirmeye kat</label>
    ${sayimi(g.hedef) ? A.kaydir(g.iyi === 'dusuk' ? 'Hedef: En çok' : 'Hedef: En az', y + '.hedef', g.hedef, 0, 100, 1) : ''}
    ${A.kutu('Görüşme sırasında öğrenciye göster', y + '.goster', g.goster !== false)}
    ${diger('dg-gs-etki', `<p class="not">Davranış kodları yalnızca bu karakterle konuşulurken etki eder. Göstergeyi iyi yöne götüren davranışın etkisi tekrarlandıkça azalır; gizli bilgi, konu, eylem ve ipucu etkisi bir kez uygulanır.</p>
    ${etkiler}<div class="dugme-sira" style="justify-content:flex-start">${dugme('gs-etki-ekle', 'Etki ekle', '', `data-k="${esc(c.id)}" data-i="${i}"`)}</div>
    ${A.sayi('Dakikadaki değişim', y + '.dakika', g.dakika || 0, -20, 20, 0.5)}${A.kutu('İyileşmesi gizli bilgilerin açılmasını kolaylaştırsın', y + '.acilma', !!g.acilma)}`, `Etkiler (${(g.etkiler || []).length})`)}
    ${diger('dg-gs-beden', `${A.metin('Değer bir üst düzeye çıkınca', y + '.beden.artis', (g.beden || {}).artis || '')}${A.metin('Değer bir alt düzeye inince', y + '.beden.azalis', (g.beden || {}).azalis || '')}
    ${A.metin('Olumsuz düzeyde karakterin adı altında görünen durum', y + '.etiket', g.etiket || '')}`, 'Görülen davranış')}
    ${diger('dg-gs-olcut', `<p class="not">Göstergenin hangi yetkinliği görünür kıldığını belirtir; raporda ölçüt sonuçları bu eşlemeyle hesaplanır.</p>
    <div class="gs-olcut">${Object.entries(VS.OLCUT).map(([k, ad]) => `<label class="secim"><input type="checkbox" data-islem="gs-olcut" data-k="${esc(c.id)}" data-i="${i}" data-o="${k}"${(g.olcut || []).includes(k) ? ' checked' : ''}> ${esc(t(ad))}</label>`).join('')}</div>
    ${kay.length ? `<div class="baslik">Kaynaklar</div><ol class="yk-kaynakca">${kay.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '<p class="not">Bu göstergeye kaynak eklenmemiştir.</p>'}`, 'Değerlendirme ölçütleri ve kaynaklar')}
    <div class="dugme-sira" style="justify-content:flex-start">${dugme('gs-sil', 'Göstergeyi sil', 'tehlike', `data-k="${esc(c.id)}" data-i="${i}"`)}</div>`;
}
function gostergeBolumu(c) {
  if (!VS.gostergeli(c)) return null;
  c.gostergeler = VS.gostergeDuzelt(c.gostergeler);
  for (const g of c.gostergeler) g.etkiler = g.etkiler.map(e => Array.isArray(e) ? {tur: e[0], ref: e[1], deger: Number(e[2]) || 0} : e);
  const l = c.gostergeler;
  return {k: 'gostergeler', ad: 'Karakter göstergeleri', ozet: l.length ? VS.ozellik.say(l, g => g.ad + ' ' + g.bas, 4) : t('Yalnızca güven ve gerginlik'), bos: 'Bu karakterde yalnızca güven ve gerginlik izlenir.',
    once: () => `<p class="not">Güven ve gerginliğin yanında bu karaktere özgü durumlardır: kaygı, ağrı, umut, öz yeterlik ya da risk farkındalığı gibi. Öğrencinin tutumuyla değişir, görüşme panelinde ve raporda görünür; akışta tetik, koşul ve etki olarak kullanılabilir.</p>`,
    ogeler: () => l.map((g, i) => ({k: g.id || 'g' + i, ad: g.ad, baslikYol: `k:${c.id}.gostergeler.${i}.ad`, ozet: t('Başlangıç {n}', {n: g.bas}) + (sayimi(g.hedef) ? ', ' + t('hedef {h}', {h: hedefYaz(g)}) : ''), ic: () => gostergeIc(c, g, i)})),
    son: () => `<div class="dugme-sira" style="justify-content:flex-start">${dugme('gs-kitaplik', 'Kitaplıktan seç', 'ana', `data-k="${esc(c.id)}"`)}${dugme('gs-ozel', 'Yeni gösterge tanımla', '', `data-k="${esc(c.id)}"`)}</div>`};
}
/* Olay sekmesindeki özet: hangi karakterde hangi göstergeler var */
function olayOzeti() {
  const kar = v().karakterler.filter(c => VS.gostergeli(c));
  if (!kar.length) return null;
  const m = v().meta, sec = m.olcutler || [];
  return {k: 'olcut', ad: 'Ölçütler ve karakter göstergeleri', ozet: sec.length ? sec.map(k => t(VS.OLCUT[k])).join(', ') : t('Ölçüt seçilmedi'), ic: () => `<div class="baslik">Değerlendirme ölçütleri</div><p class="not" style="margin-top:-2px">Olayda öğrencinin hangi yetkinliklerinin izleneceğini belirler. Gösterge önerileri bu ölçütlere göre sıralanır, raporda ölçüt sonuçları gösterilir.</p>
    <div class="gs-olcut">${Object.entries(VS.OLCUT).map(([k, ad]) => `<label class="secim"><input type="checkbox" data-islem="olay-olcut" data-o="${k}"${sec.includes(k) ? ' checked' : ''}> ${esc(t(ad))}</label>`).join('')}</div>
    <div class="baslik">Karakter göstergeleri</div><p class="not" style="margin-top:-2px">Her karaktere, olayın öğrenme-öğretme yaklaşımına ve değerlendirme ölçütlerine uygun farklı göstergeler eklenebilir. Hedef konan göstergeler puana katılır.</p>
    ${kar.map(c => `<div class="gs-kisi"><div><b translate="no">${esc(c.ad)}</b><div class="gs-cipler">${gostergeCipleri(c) || `<small>${esc(t('Yalnızca güven ve gerginlik'))}</small>`}</div></div>${dugme('gs-kitaplik', 'Seç', '', `data-k="${esc(c.id)}"`)}</div>`).join('')}`};
}

/* ---------- Gösterge kitaplığı ----------
   Süzme: öğrenme-öğretme yaklaşımı ve değerlendirme ölçütü. Olaya uygulanan yaklaşıma ve karakterin metnine uygun olanlar öne alınır. */
const NEDEN = {yaklasim: 'Olayın yaklaşımına uygun', olcut: 'Seçilen ölçütlere uygun', iz: 'Karakterin metninde geçer', olay: 'Olayın metninde geçer', rol: 'Karakterin rolüne uygun', genel: 'Genel öneri'};
function kitaplik(kid) {
  const V = v(), kar = V.karakterler.filter(c => VS.gostergeli(c));
  let c = kar.find(x => x.id === kid) || kar[0];
  if (!c) return;
  const yid = V.meta.yaklasim && V.meta.yaklasim.id, P = VS.pedagoji;
  const D = {yaklasim: '', olcut: '', sec: new Map()};
  const kap = document.createElement('div');
  kap.className = 'gk';
  const yaklasimlar = (P ? P.SIRA : []).filter(k => VS.GOSTERGE_SIRA.some(g => VS.GOSTERGE[g].yaklasim.includes(k))).map(k => [k, t((P.Y[k].ad && P.Y[k].ad.tr) || k)]);
  const onerilen = () => new Map(VS.gostergeOner(V, c, 5).map(x => [x.tur, x.neden]));
  const kart = (k, on) => {
    const G = VS.GOSTERGE[k], var_ = (c.gostergeler || []).some(g => g.tur === k), s = D.sec.get(k);
    const kay = G.kaynak.map(kisaKaynak).filter(Boolean).join('; ');
    return `<div class="gk-kart${s ? ' secili' : ''}${var_ ? ' var' : ''}" data-g="${k}"><label class="gk-bas"><input type="checkbox" data-gk="sec" data-g="${k}"${s || var_ ? ' checked' : ''}${var_ ? ' disabled' : ''}><b>${esc(t(G.ad))}</b><small>${esc(t(G.iyi === 'dusuk' ? 'Azalması iyidir' : 'Artması iyidir'))}</small></label>
      ${on.has(k) && !var_ ? `<span class="gk-oneri">${esc(t(NEDEN[on.get(k)]))}</span>` : var_ ? `<span class="gk-oneri var">${esc(t('Karakterde var'))}</span>` : ''}
      <p>${esc(t(G.aciklama))}</p><p class="gk-etiket">${G.olcut.map(o => `<span>${esc(t(VS.OLCUT[o]))}</span>`).join('')}</p>${kay ? `<p class="gk-kaynak">${esc(kay)}</p>` : ''}
      ${s ? `<div class="gk-deger"><label>${esc(t('Başlangıç'))} <input type="number" min="0" max="100" data-gk="bas" data-g="${k}" value="${s.bas}"></label><label>${esc(t(G.iyi === 'dusuk' ? 'Hedef: En çok' : 'Hedef: En az'))} <input type="number" min="0" max="100" data-gk="hedef" data-g="${k}" value="${s.hedef ?? ''}" placeholder="${esc(t('yok'))}"></label></div>` : ''}</div>`;
  };
  const say = () => { const b = document.querySelector('#modal-dugme button:last-child'); if (b) { b.textContent = D.sec.size ? t('Seçilenleri ekle ({n})', {n: D.sec.size}) : t('Seçilenleri ekle'); b.disabled = !D.sec.size; } };
  function ciz() {
    const on = onerilen(), l = VS.gostergeListe({yaklasim: D.yaklasim, olcut: D.olcut}).sort((a, b) => (on.has(b) ? 1 : 0) - (on.has(a) ? 1 : 0));
    const ust = kap.querySelector('.gk-liste') ? kap.querySelector('.gk-liste').scrollTop : 0;
    kap.innerHTML = `<p class="not" style="margin-top:0">${esc(t('Göstergeler, öğrenme-öğretme yaklaşımına ve değerlendirme ölçütüne göre süzülebilir. Seçilen göstergenin başlangıç değeri ve hedefi burada belirlenir; etkileri eklendikten sonra karakterin özelliklerinden düzenlenebilir.'))}</p>
      <div class="gk-suz">${kar.length > 1 ? `<label class="alan"><span>${esc(t('Karakter'))}</span><select data-gk="kar">${kar.map(x => `<option value="${esc(x.id)}"${x.id === c.id ? ' selected' : ''}>${esc(x.ad)}</option>`).join('')}</select></label>` : ''}
        <label class="alan"><span>${esc(t('Öğrenme-öğretme yaklaşımı'))}</span><select data-gk="yaklasim"><option value="">${esc(t('Bütün yaklaşımlar'))}</option>${yaklasimlar.map(([k, a]) => `<option value="${k}"${D.yaklasim === k ? ' selected' : ''}>${esc(a + (k === yid ? ' (' + t('olayda uygulanan') + ')' : ''))}</option>`).join('')}</select></label>
        <label class="alan"><span>${esc(t('Değerlendirme ölçütü'))}</span><select data-gk="olcut"><option value="">${esc(t('Bütün ölçütler'))}</option>${Object.entries(VS.OLCUT).map(([k, a]) => `<option value="${k}"${D.olcut === k ? ' selected' : ''}>${esc(t(a))}</option>`).join('')}</select></label></div>
      <div class="gk-liste">${l.map(k => kart(k, on)).join('') || `<p class="not">${esc(t('Bu iki ölçütü birlikte karşılayan gösterge yok. Süzgeçlerden birini kaldırınız ya da yeni gösterge tanımlayınız.'))}</p>`}</div>`;
    kap.querySelector('.gk-liste').scrollTop = ust;
    say();
  }
  kap.addEventListener('change', e => {
    const g = e.target, a = g.dataset.gk;
    if (!a) return;
    if (a === 'kar') { c = kar.find(x => x.id === g.value) || c; D.sec.clear(); ciz(); }
    else if (a === 'yaklasim' || a === 'olcut') { D[a] = g.value; ciz(); const o = kap.querySelector(`[data-gk="${a}"]`); if (o) o.focus(); }
    else if (a === 'sec') {
      if (g.checked) { const b = VS.gostergeBas(g.dataset.g, c), G = VS.GOSTERGE[g.dataset.g]; D.sec.set(g.dataset.g, {bas: b, hedef: G.iyi === 'dusuk' ? Math.min(G.hedef, b - 10) : Math.max(G.hedef, b + 10)}); } else D.sec.delete(g.dataset.g);
      ciz(); const o = kap.querySelector(`[data-gk="sec"][data-g="${g.dataset.g}"]`); if (o) o.focus();
    } else if (D.sec.has(g.dataset.g)) {
      const s = D.sec.get(g.dataset.g), n = g.value === '' ? null : Math.max(0, Math.min(100, Math.round(Number(g.value))));
      if (a === 'hedef') s.hedef = n; else if (n !== null) s.bas = n;
    }
  });
  const acik = VS.modal({baslik: t('Gösterge kitaplığı'), govde: kap, genis: true, dugmeler: [{ad: t('Vazgeç')}, {ad: t('Yeni gösterge tanımla')}, {ad: t('Seçilenleri ekle'), tur: 'ana', fn: () => !!D.sec.size}]});
  ciz();
  acik.then(i => {
    if (i === 1) { yeniOzel(c); return; }
    if (i !== 2 || !D.sec.size) return;
    VS.kayitNoktasi();
    const dil = VS.olayDili(V);
    c.gostergeler = (c.gostergeler || []).concat([...D.sec].map(([k, s]) => VS.gostergeKur(k, dil, {bas: s.bas, hedef: s.hedef})));
    VS.degisti('hepsi');
    VS.tost(t(D.sec.size > 1 ? '{ad} karakterine {n} gösterge eklendi.' : '{ad} karakterine gösterge eklendi.', {ad: c.ad, n: D.sec.size}), 3200);
  });
}
function yeniOzel(c) {
  VS.kayitNoktasi();
  const g = VS.gostergeBos(); g.ad = icTd('Yeni gösterge');
  c.gostergeler = (c.gostergeler || []).concat([g]);
  PA.acikBolum.add('oge:gostergeler:' + g.id);
  VS.degisti('hepsi');
  if (VS.st.mod === 'tasarla') VS.ozellik.ac('k:' + c.id, 'gostergeler', g.id);
}

/* ---------- Karaktere özgü tepkiler ----------
   Karakterin iletişim davranışlarına verdiği sözler. Her satır bir söyleyiştir; satır başındaki [b1] koşulu bilginin açılmasını bekler. */
const TG = () => (VS.hazirla && VS.hazirla.tepkiGrup) || [], TA = () => (VS.hazirla && VS.hazirla.tepkiAd) || {};
const taban = a => a.replace(/_\d$/, '');
const tepkiEtiket = a => TA()[a] || String(TA()[a + '_1'] || a).split(',')[0];
const metinOf = x => (Array.isArray(x) ? x.join('\n') : String(x || ''));
function tepkiSira(kt) {
  const l = [];
  for (const [, ad, turler] of TG()) {
    const g = [];
    for (const a of turler) { const tb = taban(a); if (tb !== a && kt[tb] !== undefined && !g.includes(tb)) g.push(tb); if (kt[a] !== undefined) g.push(a); }
    l.push([ad, g]);
  }
  return l;
}
function tepkiBolumu(c) {
  const kt = c.tepkiler || {}, gr = tepkiSira(kt), n = gr.reduce((a, [, g]) => a + g.length, 0);
  const kalan = TG().map(([, ad, turler]) => [ad, turler.filter(a => kt[a] === undefined && kt[taban(a)] === undefined)]).filter(([, l]) => l.length);
  const kosul = (c.bilgiler || []).length ? `<p class="not">Satırın başına bir gizli bilginin kodu yazılırsa satır yalnızca o bilgi anlatıldıktan sonra, eksi işaretli kod yazılırsa anlatılmadan önce söylenir.</p><p class="not"><span>Kodlar:</span> ${(c.bilgiler || []).map(b => `<span class="gs-kod">[${esc(b.id)}]</span> ${esc(b.baslik)}`).join('; ')}</p>` : '';
  return {k: 'tepkiler', ad: 'Tepkiler', ozet: n ? t('{n} tepki yazıldı', {n}) : t('Genel yanıtlar kullanılır'), ic: () => `<p class="not">Karakterin empati, onaylama, yargı ya da erken öğüt gibi davranışlara verdiği kendine özgü sözlerdir. Her satır ayrı bir söyleyiştir; yazılmayan türlerde genel yanıtlar kullanılır.</p>${kosul}
    ${gr.filter(([, g]) => g.length).map(([ad, g]) => `<div class="baslik">${esc(t(ad))}</div>${g.map(a => `<div class="tp-satir">${A.uzun(tepkiEtiket(a), `k:${c.id}.tepkiler.${a}`, metinOf(kt[a]), Math.min(6, Math.max(2, metinOf(kt[a]).split('\n').length)))}<button type="button" class="d kucuk tehlike" data-islem="tepki-sil" data-k="${esc(c.id)}" data-a="${a}" aria-label="${esc(t('Tepkiyi sil'))}" title="${esc(t('Tepkiyi sil'))}">×</button></div>`).join('')}`).join('')}
    ${kalan.length ? `<div class="tp-ekle"><label class="alan"><span>Yazılmamış tepki türü</span><select data-tepki-sec="${esc(c.id)}">${kalan.map(([ad, l]) => `<optgroup label="${esc(t(ad))}">${l.map(a => `<option value="${a}">${esc(t(TA()[a] || a))}</option>`).join('')}</optgroup>`).join('')}</select></label>${dugme('tepki-ekle', 'Tepki ekle', '', `data-k="${esc(c.id)}"`)}</div>` : ''}`};
}

/* ---------- Hazır cümleler ----------
   Öğrenciye önerilen, olaya özgü cümleler: amacı, yöneldiği konu ya da bilgi, görünme koşulu ve isteğe bağlı özel yanıtı */
const CUMLE_TUR = [['selam', 'Selamlaşma'], ['gizlilik', 'Gizlilik ve güvence'], ['konu', 'Bir konuya yönelik soru'], ['bilgi', 'Gizli bilgiye yönelik soru'], ['acik', 'Açık uçlu soru'], ['empati', 'Yansıtma ve empati'], ['onay', 'Onaylama'],
  ['ozet', 'Özetleme'], ['plan', 'Plan ve öneri'], ['aciklama', 'Açıklama'], ['kapanis', 'Kapanış']];
const cumleTur = s => (s.bilgi ? 'bilgi' : s.konu ? 'konu' : s.tur || 'acik');
function cumleBolumu(c) {
  const l = c.cumleler || [], y = `k:${c.id}.cumleler`;
  const ipucu = (v().nesneler || []).filter(n => n.ipucu && n.ipucu.acik);
  const ic = (s, i) => {
    const tur = cumleTur(s), refs = tur === 'konu' ? (c.konular || []).map(k => [k.id, k.ad]) : tur === 'bilgi' ? (c.bilgiler || []).map(b => [b.id, b.baslik]) : [];
    const sonra = [].concat(s.sonra || [])[0] || '';
    return `${A.uzun('Öğrencinin cümlesi', `${y}.${i}.metin`, s.metin, 2)}
      <div class="iki"><label class="alan"><span>Amacı</span><select data-cumle="tur" data-k="${esc(c.id)}" data-i="${i}">${CUMLE_TUR.map(([k, a]) => `<option value="${k}"${k === tur ? ' selected' : ''}>${esc(t(a))}</option>`).join('')}</select></label>
      ${refs.length ? `<label class="alan"><span>${tur === 'konu' ? 'Konu' : 'Gizli bilgi'}</span><select data-cumle="ref" data-k="${esc(c.id)}" data-i="${i}">${refs.map(([k, a]) => `<option value="${esc(k)}"${k === (s.bilgi || s.konu) ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select></label>` : '<span></span>'}</div>
      ${A.uzun('Karakterin bu cümleye özel yanıtı (isteğe bağlı)', `${y}.${i}.yanit`, metinOf(s.yanit), 2)}
      ${diger('dg-cumle', `<div class="iki"><label class="alan"><span>Şu bilgi açıldıktan sonra görünsün</span><select data-cumle="sonra" data-k="${esc(c.id)}" data-i="${i}"><option value="">${esc(t('Koşul yok'))}</option>${(c.bilgiler || []).map(b => `<option value="${esc(b.id)}"${b.id === sonra ? ' selected' : ''}>${esc(b.baslik)}</option>`).join('')}</select></label>
      <label class="alan"><span>Şu ipucu bulununca görünsün</span><select data-cumle="ipucu" data-k="${esc(c.id)}" data-i="${i}"><option value="">${esc(t('Koşul yok'))}</option>${ipucu.map(n => `<option value="${esc(n.id)}"${n.id === s.ipucu ? ' selected' : ''}>${esc(n.ipucu.baslik || VS.akis.nesneAd(n))}</option>`).join('')}</select></label></div>
      ${A.kutu('Kaçınılması gereken bir cümle (öğrenciye yanlış seçenek olarak sunulur)', `${y}.${i}.olumsuz`, !!s.olumsuz)}`)}
      ${dugme('cumle-sil', 'Cümleyi sil', 'tehlike', `data-k="${esc(c.id)}" data-i="${i}"`)}`;
  };
  const turAd = s => { const tur = cumleTur(s), k = tur === 'bilgi' ? (c.bilgiler || []).find(b => b.id === s.bilgi) : tur === 'konu' ? (c.konular || []).find(x => x.id === s.konu) : null; return t((CUMLE_TUR.find(x => x[0] === tur) || [, ''])[1]) + (k ? ': ' + (k.baslik || k.ad) : ''); };
  return {k: 'cumleler', ad: 'Hazır cümleler', ozet: l.length ? t('{n} cümle', {n: l.length}) : t('Kendiliğinden üretilir'), bos: 'Yazılmış hazır cümle yok; öneriler konulardan ve gizli bilgilerden kendiliğinden üretilir.',
    once: () => `<p class="not">Öğrenciye önerilen, bu olaya özgü cümlelerdir. Yazılmış hazır cümle yoksa öneriler konulardan ve gizli bilgilerden kendiliğinden üretilir.</p>`,
    ogeler: () => l.map((s, i) => ({k: 'c' + i, ad: kisalt(s.metin, 90), ozet: s.olumsuz ? t('Kaçınılması gereken cümle') : turAd(s), ic: () => ic(s, i)})),
    son: () => `<div class="dugme-sira" style="justify-content:flex-start">${dugme('cumle-ekle', 'Cümle ekle', '', `data-k="${esc(c.id)}"`)}</div>`};
}

/* ---------- Nesneye karakter tepkisi ----------
   Nesnenin özelliklerinden, akış görünümüne geçmeden kısa yoldan etkileşim eklenir */
const NESNE_TETIK = [['incele', 'İncelendiğinde'], ['al', 'Alındığında'], ['goster', 'Karaktere gösterildiğinde']];
function nesneTepki(n) {
  if (VS.aciklikMi(n.tip)) return '';
  const kar = v().karakterler.filter(c => ['muhatap', 'tanik', 'rehber'].includes(VS.etmenTuru(c)));
  if (!kar.length) return '';
  const ilgili = VS.akis.farkEden(v(), n.id), olc = VS.olcumler(v());
  return `<p class="not">Öğrenci bu nesneyle ilgilendiğinde bir karakterin söyleyeceği söz ve değişecek göstergesi burada tanımlanır; eklenen tepki akışta da görünür.</p>
    ${A.sec('Nesnenin sahibi ya da ilgilisi', `n:${n.id}.sahip`, n.sahip || '', [['', 'Seçilmedi']].concat(kar.filter(c => VS.etmenTuru(c) === 'muhatap').map(c => [c.id, c.ad])))}
    <p class="not" style="margin-top:-6px">${esc(ilgili ? t('{ad}, tepki tanımlanmamış olsa da bu nesnenin incelendiğini ya da alındığını fark eder.', {ad: (v().karakterler.find(c => c.id === ilgili.kid) || {}).ad}) : t('Sahibi seçilen ya da bir gizli bilginin ipucu olan nesne incelendiğinde ilgili karakter bunu fark eder.'))}</p>
    <div class="kart nt-form" data-n="${esc(n.id)}"><div class="iki"><label class="alan"><span>Ne zaman</span><select data-nt="tetik">${NESNE_TETIK.map(([k, a]) => `<option value="${k}">${esc(a)}</option>`).join('')}</select></label>
      <label class="alan"><span>Karakter</span><select data-nt="kar">${kar.map(c => `<option value="${esc(c.id)}"${ilgili && ilgili.kid === c.id ? ' selected' : ''}>${esc(c.ad)}</option>`).join('')}</select></label></div>
      <label class="alan"><span>Söylediği (her satır bir söyleyiş)</span><textarea data-nt="soz" rows="2"></textarea></label>
      <div class="iki"><label class="alan"><span>Değişen gösterge</span><select data-nt="olcum"><option value="">${esc(t('Değişmez'))}</option><option value="guven">${esc(t('Güven'))}</option><option value="gerginlik">${esc(t('Gerginlik'))}</option>${olc.map(o => `<option value="${esc(o.ref)}">${esc((o.sahibi ? o.sahibi + ': ' : '') + o.ad)}</option>`).join('')}</select></label>
      <label class="alan"><span>Değişim</span><input type="number" data-nt="fark" value="5" min="-40" max="40"></label></div>
      ${dugme('nt-ekle', 'Tepki ekle', 'ana', `data-n="${esc(n.id)}"`)}</div>`;
}
function nesneTepkiEkle(b) {
  const f = b.closest('.nt-form'), al = a => f.querySelector(`[data-nt="${a}"]`).value, V = v(), n = V.nesneler.find(x => x.id === b.dataset.n), c = V.karakterler.find(x => x.id === al('kar'));
  const soz = al('soz').trim(), olcum = al('olcum'), fark = Math.max(-40, Math.min(40, Math.round(Number(al('fark')) || 0)));
  if (!n || !c) return;
  if (!soz && !(olcum && fark)) { VS.tost(t('Karakterin söyleyeceği sözü yazınız ya da değişecek göstergeyi seçiniz.')); f.querySelector('[data-nt="soz"]').focus(); return; }
  VS.kayitNoktasi();
  const tetik = {tur: al('tetik'), nesne: n.id};
  if (tetik.tur === 'goster') tetik.karakter = c.id;
  const etkiler = [];
  if (soz) etkiler.push({tur: 'soyle', karakter: c.id, metin: soz});
  if (olcum === 'guven' || olcum === 'gerginlik') { if (fark) etkiler.push({tur: 'duygu', karakter: c.id, guven: olcum === 'guven' ? fark : 0, gerginlik: olcum === 'gerginlik' ? fark : 0}); } else if (olcum && fark) etkiler.push({tur: 'olcek', olcum, fark});
  if (tetik.tur !== 'incele') n.tasinir = true;
  V.etkilesimler = (V.etkilesimler || []).concat([Object.assign(VS.akis.bos(V), {ad: t('{k} tepki verir: {n}', {k: c.ad, n: VS.akis.nesneAd(n)}), tetik, etkiler})]);
  VS.degisti('hepsi');
  VS.tost(t('Tepki eklendi. Akış görünümünde ayrıntılandırabilirsiniz.'), 3200);
}

/* ---------- Tıklama ve değişiklikler ---------- */
const kar = b => v().karakterler.find(x => x.id === b.dataset.k);
function tikla(i, b) {
  const c = b.dataset.k ? kar(b) : null, idx = Number(b.dataset.i);
  if (i === 'gs-kitaplik') { kitaplik(b.dataset.k); return true; }
  if (i === 'nt-ekle') { nesneTepkiEkle(b); return true; }
  if (!c) return false;
  if (i === 'gs-ozel') { yeniOzel(c); return true; }
  if (i === 'gs-sil') { VS.kayitNoktasi(); c.gostergeler.splice(idx, 1); VS.degisti('hepsi'); return true; }
  if (i === 'gs-etki-ekle') { VS.kayitNoktasi(); c.gostergeler[idx].etkiler.push({tur: 'kod', ref: 'empati', deger: c.gostergeler[idx].iyi === 'dusuk' ? -4 : 4}); VS.degisti('hepsi'); return true; }
  if (i === 'gs-etki-sil') { VS.kayitNoktasi(); c.gostergeler[idx].etkiler.splice(Number(b.dataset.j), 1); VS.degisti('hepsi'); return true; }
  if (i === 'tepki-ekle') {
    const s = b.closest('.tp-ekle').querySelector('select');
    if (!s || !s.value) return true;
    VS.kayitNoktasi(); c.tepkiler = c.tepkiler || {}; c.tepkiler[s.value] = ''; VS.degisti('hepsi');
    const kap = b.closest('#sag-ic, #hz-ic') || document, el = kap.querySelector(`[data-yol="k:${CSS.escape(c.id)}.tepkiler.${s.value}"]`) || document.querySelector(`[data-yol$=".tepkiler.${s.value}"]`);
    if (el) el.focus();
    return true;
  }
  if (i === 'tepki-sil') { VS.kayitNoktasi(); delete c.tepkiler[b.dataset.a]; VS.degisti('hepsi'); return true; }
  if (i === 'cumle-ekle') { VS.kayitNoktasi(); (c.cumleler = c.cumleler || []).push({tur: 'acik', metin: ''}); PA.yeniOge(b, 'cumleler', 'c' + (c.cumleler.length - 1)); return true; }
  if (i === 'cumle-sil') { VS.kayitNoktasi(); c.cumleler.splice(idx, 1); VS.degisti('hepsi'); return true; }
  return false;
}
function degis(el) {
  const d = el.dataset || {};
  if (d.islem === 'olay-olcut' || d.islem === 'gs-olcut') {
    const o = d.islem === 'olay-olcut' ? v().meta : kar(el) && kar(el).gostergeler[Number(d.i)], a = d.islem === 'olay-olcut' ? 'olcutler' : 'olcut';
    if (!o) return true;
    VS.kayitNoktasi();
    o[a] = Object.keys(VS.OLCUT).filter(k => (k === d.o ? el.checked : (o[a] || []).includes(k)));
    VS.degisti(['ust']);
    return true;
  }
  if (d.islem === 'gs-hedef') {
    const c = kar(el), g = c && c.gostergeler[Number(d.i)];
    if (!g) return true;
    VS.kayitNoktasi();
    const K = VS.GOSTERGE[g.tur];
    g.hedef = el.checked ? (K ? K.hedef : g.iyi === 'dusuk' ? Math.max(0, g.bas - 20) : Math.min(100, g.bas + 20)) : null;
    VS.degisti('hepsi');
    return true;
  }
  const m = /^k:([^.]+)\.gostergeler\.(\d+)\.etkiler\.(\d+)\.tur$/.exec(d.yol || '');
  if (m) { const c = v().karakterler.find(x => x.id === m[1]), e = c && c.gostergeler[+m[2]].etkiler[+m[3]]; if (e) { e.ref = (PA.olcekOgeleri(v(), e.tur)[0] || [''])[0]; VS.degisti('hepsi'); } return true; }
  if (d.cumle) {
    const c = kar(el), s = c && (c.cumleler || [])[Number(d.i)];
    if (!s) return true;
    VS.kayitNoktasi();
    if (d.cumle === 'tur') {
      delete s.konu; delete s.bilgi; delete s.tur;
      if (el.value === 'konu') { const k = (c.konular || [])[0]; if (k) s.konu = k.id; else s.tur = 'acik'; }
      else if (el.value === 'bilgi') { const b = (c.bilgiler || [])[0]; if (b) s.bilgi = b.id; else s.tur = 'acik'; }
      else s.tur = el.value;
    } else if (d.cumle === 'ref') { if (s.bilgi) s.bilgi = el.value; else s.konu = el.value; }
    else if (d.cumle === 'sonra') { if (el.value) s.sonra = el.value; else delete s.sonra; }
    else if (d.cumle === 'ipucu') { if (el.value) s.ipucu = el.value; else delete s.ipucu; }
    VS.degisti('hepsi');
    return true;
  }
  return false;
}
VS.panelEk = {gostergeBolumu, gostergeCipleri, olayOzeti, tepkiBolumu, cumleBolumu, nesneTepki, tikla, degis, kitaplik, tepkiSira, tepkiEtiket, CUMLE_TUR, cumleTur, hedefYaz};
}
