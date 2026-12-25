/* ODAK: Hakkında sayfasının resimli kısa turu ve Bilimsel temeller bölümündeki gösterimler.
   Her gösterim ODAK'ın gerçekte kullandığı hesaplarla çalışır: durum motorunun güven ve gerginlik kuralları (engine.js),
   MITI göstergeleri ve iletişim puanı, madde çözümlemesi, Kendall tau ve sentetik öğrenci olasılıkları (analiz.js).
   Metinler Türkçe yazılır ve sayfanın dilinde gösterilir. */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const td = (dil, s, p) => (VS.td ? VS.td(dil, s, p) : s);
/* T() yalnızca çeviri anahtarını işaretler; metin gösterilirken sayfanın diline çevrilir */
const T = s => s;
const yerel = dil => (VS.DILLER && VS.DILLER[dil] && VS.DILLER[dil].yerel) || 'tr-TR';
const ondalik = (dil, x, k = 2) => new Intl.NumberFormat(yerel(dil), {minimumFractionDigits: k, maximumFractionDigits: k}).format(x).replace(/^-/, '−');
const yuzde = (dil, x) => new Intl.NumberFormat(yerel(dil), {style: 'percent', maximumFractionDigits: 0}).format(x);
const tam = (dil, x) => new Intl.NumberFormat(yerel(dil), {maximumFractionDigits: 0}).format(x);
const isaretli = (dil, x) => (x > 0 ? '+' : x < 0 ? '−' : '') + tam(dil, Math.abs(x));
const sinirla = x => Math.max(0, Math.min(100, x));
const sigma = x => 1 / (1 + Math.exp(-x));

/* ---------- Resimli kısa tur ---------- */
const TUR = [
  ['ana', T('Başlangıç ekranı'), T('Başlangıç ekranında ODAK kısaca tanıtılır. Oturum açmadan örnek olayların temel tanımlarına bakabilir ve onları oynayabilirsiniz. Olay hazırlama ve tasarım araçları oturum açıldıktan sonra kullanılır.')],
  ['yeni', T('Yeni olaya başlama'), T('Oturum açtığınızda Başlangıç ekranı yeni bir olay için iki yol sunar: Yapay zekâ desteğiyle senaryodan hazırlama ve yapay zekâ kullanmadan boş olaydan başlama. İki yolda da olayı Tasarla görünümünde düzenlemeyi sürdürürsünüz.')],
  ['hazirla', T('Senaryodan olay'), T('Hazırla görünümünde olayı birkaç cümleyle anlatırsınız. Dil modeli ortamı, karakterleri, karakter göstergelerini, gizli bilgileri ve diyalogları içeren bir taslak çıkarır; olaya yalnızca onayladığınız öğeler girer.')],
  ['acik', T('Açık olayın ayrıntıları'), T('Bir olay açıkken Hazırla görünümü, örnek olaylar dâhil, olaya tanımlanmış bütün ayrıntıları gösterir. Diyaloglar, göstergeler, gizli bilgiler ve etkileşimler bölüm bölüm yerinde düzenlenir.')],
  ['tasarla', T('Ortamın tasarlanması'), T('Tasarla görünümünde nesneleri katalogdan plana sürükler, karakterleri yerleştirir ve sağdaki panelden ayarlarını düzenlersiniz.')],
  ['akis', T('Etkileşim akışı'), T('Akış görünümünde bir olay gerçekleştiğinde neler olacağı kurallarla tanımlanır: Bir karakterin söze girmesi, öğrencinin incelediği nesneye tepki vermesi, bir bildirimin çıkması ya da sürenin daralması gibi.')],
  ['oyna', T('Görüşme'), T('Oyna görünümünde ortamda dolaşır, ipuçlarını inceler ve karakterlerle görüşürsünüz. Güven, gerginlik ve karaktere özgü göstergeler, tutumunuzun karakteri nasıl etkilediğini gösterir.')],
  ['rapor', T('Rapor'), T('Görüşmenin sonunda rapor açılır. Raporda puan, değerlendirme ölçütlerinin sonuçları, açığa çıkan bilgiler, iletişim davranışları, güven ve gerginlik grafiği, karakter göstergelerinin seyri ve çözümleme soruları yer alır.')],
  ['panel', T('Dersler ve ödevler'), T('Panelde dersler oluşturulur, olaylar ödev olarak verilir ve öğrencilerin sonuçları çözümlenir. Yönetici aynı panelden başvuruları, kullanıcıları ve ayarları yönetir.')],
  ['disa', T('Dışa aktarma ve paylaşım'), T('Olayı tek dosyalık öğrenci sürümü, SCORM paketi ya da web paketi olarak dışa aktarabilir, ODAK sunucusunda bağlantıyla paylaşabilirsiniz.')]
];
const turBasliklari = dil => ({
  baslik: td(dil, 'Kısa tur'),
  giris: td(dil, 'Aşağıdaki görüntüler ODAK\'ın temel ekranlarını kullanım sırasıyla gösterir. Oturum açtıktan sonra her ekranda adım adım bir rehber açılır; rehberi üst çubuktaki soru işareti düğmesiyle yeniden açabilirsiniz.')
});
const gorselYolu = (dil, ad) => {
  const y = 'assets/rehber/' + dil + '/' + ad + '.webp';
  const g = VS.gomuluUrl && VS.gomuluUrl(y);
  if (g) return g;
  const u = VS.varlikAdresi ? VS.varlikAdresi(y) : y;
  /* Sunucudaki görseller tarayıcıda bir hafta saklanır; adresteki sürüm, güncellemeden sonra yeni görsellerin gelmesini sağlar */
  return u === y && VS.sunucu && VS.sunucu.var ? u + '?s=' + encodeURIComponent(VS.SURUM) : u;
};
function kisaTur(dil) {
  const B = turBasliklari(dil);
  return `<section class="bm-tur"><h2 class="bl-ara">${esc(B.baslik)}</h2><p>${esc(B.giris)}</p>
    <ol class="bm-tur-l">${TUR.map(([ad, b, m], i) => `<li><figure>
      <div class="bm-tur-yazi"><h3><span class="bm-no">${tam(dil, i + 1)}</span>${esc(td(dil, b))}</h3><p>${esc(td(dil, m))}</p></div>
      <img src="${esc(gorselYolu(dil, ad))}" alt="${esc(td(dil, b))}" width="1280" height="800" loading="lazy" decoding="async">
    </figure></li>`).join('')}</ol></section>`;
}

/* ---------- Formül ayrıntıları ---------- */
const ayrinti = (dil, satirlar) => `<details class="bm-formul"><summary>${esc(td(dil, 'Formüller ve açıklamalar'))}</summary><div class="bm-formul-ic">
  ${satirlar.map(([f, m]) => `<div class="bm-fsatir"><code translate="no">${esc(f)}</code><p>${VS.bilimAtif ? VS.bilimAtif(td(dil, m)) : esc(td(dil, m))}</p></div>`).join('')}</div></details>`;

/* ---------- Şekil 1: deneyimsel öğrenme döngüsü ---------- */
function dongu(dil) {
  const ist = [
    [td(dil, 'Somut deneyim'), td(dil, 'Görüşme ve uygulama')],
    [td(dil, 'Yansıtıcı gözlem'), td(dil, 'Rapor ve PEARLS soruları')],
    [td(dil, 'Kavramsallaştırma'), td(dil, 'Öneriler ve göstergeler')],
    [td(dil, 'Etkin deneme'), td(dil, 'Olayın yeniden oynanması')]
  ];
  const cx = 230, cy = 130, rx = 150, ry = 86, kw = 150, kh = 46;
  const yer = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
  const at = d => [cx + rx * Math.cos(d * Math.PI / 180), cy + ry * Math.sin(d * Math.PI / 180)];
  const yaylar = [[-62, -24], [24, 62], [118, 156], [204, 242]].map(([a, b]) => { const [x1, y1] = at(a), [x2, y2] = at(b); return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${rx} ${ry} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`; });
  return `<figure class="bm-sekil"><svg viewBox="0 0 460 260" role="img" aria-label="${esc(td(dil, 'Deneyimsel öğrenme döngüsü ve ODAK\'taki karşılıkları'))}">
    <defs><marker id="bm-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="bm-dolgu-acc"/></marker></defs>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" class="bm-halka"/>
    ${yaylar.map(d => `<path d="${d}" class="bm-yay" marker-end="url(#bm-ok)"/>`).join('')}
    ${ist.map(([a, b], i) => { const [x, y] = yer[i]; return `<g><rect x="${x - kw / 2}" y="${y - kh / 2}" width="${kw}" height="${kh}" rx="8" class="bm-kutu${i === 0 ? ' bm-kutu-acc' : ''}"/>
      <text x="${x}" y="${y - 3}" text-anchor="middle" class="bm-y1">${esc(a)}</text><text x="${x}" y="${y + 14}" text-anchor="middle" class="bm-y2">${esc(b)}</text></g>`; }).join('')}
    <text x="${cx}" y="${cy + 4}" text-anchor="middle" class="bm-y2">${esc(td(dil, 'Kolb döngüsü'))}</text>
  </svg><figcaption>${esc(td(dil, 'ODAK\'ta her olay deneyim, yansıtma, kavramsallaştırma ve yeniden deneme döngüsünün bir turudur.'))}</figcaption></figure>`;
}

/* ---------- Gösterim 2: karakter, göstergeler ve gizli bilgi ---------- */
const KODLAR = ['selam', 'gizlilik', 'acik_soru', 'kapali_soru', 'empati', 'ozet', 'yargi', 'suclayici_soru', 'tavsiye'];
const BANT = (G, R) => R >= 65 ? 'Gergin' : G < 35 ? 'Kapalı' : G < 55 ? 'Temkinli' : G < 75 ? 'Açılmaya başladı' : 'Rahat';
const BANT_AD = {Gergin: T('Gergin'), Kapalı: T('Kapalı'), Temkinli: T('Temkinli'), 'Açılmaya başladı': T('Açılmaya başladı'), Rahat: T('Rahat')};
/* Durumu yüz ifadesiyle gösteren yalın bir büst */
function bust(cx, cy, r, b, govde = true) {
  const egri = {Rahat: 0.5, 'Açılmaya başladı': 0.3, Temkinli: 0.06, Kapalı: -0.04, Gergin: -0.34}[b] || 0;
  const ex = r * 0.36, ey = cy - r * 0.1, mw = r * 0.42, my = cy + r * 0.38;
  const goz = b === 'Kapalı' ? `<path d="M${cx - ex - r * 0.12} ${ey} h${r * 0.24} M${cx + ex - r * 0.12} ${ey} h${r * 0.24}" class="bm-yuz-c"/>`
    : `<circle cx="${cx - ex}" cy="${ey}" r="${r * 0.075}" class="bm-yuz-d"/><circle cx="${cx + ex}" cy="${ey}" r="${r * 0.075}" class="bm-yuz-d"/>`;
  const kas = b === 'Gergin' ? `<path d="M${cx - ex - r * 0.2} ${ey - r * 0.32} L${cx - ex + r * 0.16} ${ey - r * 0.2} M${cx + ex + r * 0.2} ${ey - r * 0.32} L${cx + ex - r * 0.16} ${ey - r * 0.2}" class="bm-yuz-c"/>` : '';
  return `${govde ? `<path d="M${cx - r * 1.7} ${cy + r * 3.1} Q${cx - r * 1.65} ${cy + r * 1.45} ${cx} ${cy + r * 1.35} Q${cx + r * 1.65} ${cy + r * 1.45} ${cx + r * 1.7} ${cy + r * 3.1} Z" class="bm-govde"/>` : ''}
    <circle cx="${cx}" cy="${cy}" r="${r}" class="bm-bas"/>${goz}${kas}<path d="M${cx - mw} ${my} Q${cx} ${my + egri * r * 1.2} ${cx + mw} ${my}" class="bm-yuz-c"/>`;
}
/* Metin genişliği tuvalde ölçülür; sığmayan etiket iki satıra bölünür */
let olcTuval;
const olc = (t, px, kalin = 620) => { olcTuval = olcTuval || document.createElement('canvas').getContext('2d'); olcTuval.font = `${kalin} ${px}px ${getComputedStyle(document.body).fontFamily}`; return olcTuval.measureText(t).width; };
function satirla(t, en, px) {
  if (olc(t, px) <= en) return [t];
  const bosluk = [...t.matchAll(/\s/g)].map(m => m.index), h = [...t];
  if (!bosluk.length) { const o = Math.ceil(h.length / 2); return [h.slice(0, o).join(''), h.slice(o).join('')]; }
  const i = bosluk.reduce((a, x) => Math.abs(x - t.length / 2) < Math.abs(a - t.length / 2) ? x : a);
  return [t.slice(0, i), t.slice(i + 1)];
}
const kilit = (x, y, acik) => `<rect x="${x - 13}" y="${y}" width="26" height="20" rx="4" class="${acik ? 'bm-kilit-a' : 'bm-kilit'}"/>
  <path d="M${x - 7.5} ${y} v-6 a7.5 7.5 0 0 1 15 0${acik ? ' v-5' : ' v6'}" class="${acik ? 'bm-kilit-ac' : 'bm-kilit-c'}" ${acik ? `transform="translate(9 -4)"` : ''}/>`;
function etmen(dil) {
  const kod = k => td(dil, (VS.ETKI[k] || {}).ad || k);
  return `<div class="bm-arac" data-bm="etmen"><p class="bm-arac-b">${esc(td(dil, 'Bir muhatap etmenle konuşunuz'))}</p>
    <p class="bm-not">${esc(td(dil, 'Düğmeler öğrencinin sözlerinde bulunan davranış kodlarıdır. Her söz, karakterin güvenini ve gerginliğini durum motorundaki etkiler kadar değiştirir. Gizli bilgiyi sor düğmesi, bilgiye açık uçlu bir soruyla değinir. Yandaki tanık etmen değişimlerin yarısını alır.'))}</p>
    <div class="bm-kodlar">${KODLAR.map(k => `<button type="button" class="d kucuk" data-kod="${k}">${esc(kod(k))}</button>`).join('')}
      <button type="button" class="d kucuk koyu" data-kod="bilgi">${esc(td(dil, 'Gizli bilgiyi sor'))}</button><button type="button" class="d kucuk hayalet" data-kod="sifirla">${esc(td(dil, 'Baştan başla'))}</button></div>
    <div class="bm-kaydir"><label><span>${esc(td(dil, 'Başlangıç güveni'))} <b data-o="g0"></b></span><input type="range" min="0" max="90" step="5" value="40" data-p="g0"></label>
      <label><span>${esc(td(dil, 'Açılma eşiği (e)'))} <b data-o="e"></b></span><input type="range" min="20" max="90" step="5" value="50" data-p="e"></label></div>
    <div class="bm-sahne-kap"><div class="bm-sahne" data-o="sahne"></div><ol class="bm-sohbet" data-o="sohbet" aria-live="polite"></ol></div></div>`;
}
function etmenBagla(k, dil) {
  const E = VS.ETKI, st = {g0: 40, e: 50};
  const bas = () => Object.assign(st, {G: st.g0, R: 30, tG: 40, tR: 30, acik: 0, seri: 0, selam: false, l: []});
  bas();
  const uygula = kod => {
    const G0 = st.G, R0 = st.R, kodlar = new Set([kod === 'bilgi' ? 'acik_soru' : kod]);
    if (kodlar.has('tavsiye') && st.G < 50) { kodlar.delete('tavsiye'); kodlar.add('erken_tavsiye'); }
    if (kodlar.has('selam') && st.selam) kodlar.delete('selam');
    if (kodlar.has('kapali_soru')) { st.seri++; if (st.seri >= 3) kodlar.add('seri_kapali'); }
    else if (kodlar.has('acik_soru') || kodlar.has('suclayici_soru') || kodlar.has('empati')) st.seri = 0;
    for (const x of VS.KOD_SIRA) if (kodlar.has(x)) { if (x === 'selam') st.selam = true; st.G = sinirla(st.G + E[x].g); st.R = sinirla(st.R + E[x].r); }
    let yanit = '';
    if (kod === 'bilgi') {
      if (st.acik) yanit = T('Bilgiyi daha önce anlatmıştı.');
      else if (st.G >= st.e && st.R < 70) { st.G = sinirla(st.G + 3); st.R = sinirla(st.R - 3); st.acik = st.l.length + 1; yanit = T('Gizli bilgiyi anlattı.'); }
      else { st.R = sinirla(st.R + 2); yanit = T('Kaçamak yanıt verdi.'); }
    }
    /* Tanık etmen: değişimin yarısı aynı yönde yansır */
    st.tG = sinirla(st.tG + (st.G - G0) * 0.5); st.tR = sinirla(st.tR + (st.R - R0) * 0.5);
    const ad = kod === 'bilgi' ? td(dil, 'Gizli bilgiyi sor') : [...kodlar].map(x => td(dil, E[x].ad)).join(', ');
    st.l.push({ad, yanit, dg: st.G - G0, dr: st.R - R0});
  };
  const ciz = () => {
    k.querySelector('[data-o="g0"]').textContent = tam(dil, st.g0);
    k.querySelector('[data-o="e"]').textContent = tam(dil, st.e);
    const b = BANT(st.G, st.R), tb = BANT(st.tG, st.tR), W = 300, H = 186, gy = 30, gh = 132, hazir = !st.acik && st.G >= st.e && st.R < 70, bs = satirla(td(dil, BANT_AD[b]), 118, 12.5);
    const olcek = (x, v, sinif, ad, esik, esikAd) => {
      const y = gy + gh * (1 - v / 100), ey = gy + gh * (1 - esik / 100);
      return `<rect x="${x}" y="${gy}" width="20" height="${gh}" rx="4" class="bm-iz"/><rect x="${x}" y="${y.toFixed(1)}" width="20" height="${(gy + gh - y).toFixed(1)}" rx="4" class="${sinif}"/>
        <line x1="${x - 5}" x2="${x + 25}" y1="${ey}" y2="${ey}" class="bm-esik"/><text x="${x + 29}" y="${ey + 4}" class="bm-eksen">${esc(esikAd)}</text>
        <text x="${x + 10}" y="${gy - 9}" text-anchor="middle" class="bm-deger">${tam(dil, v)}</text><text x="${x + 10}" y="${gy + gh + 17}" text-anchor="middle" class="bm-eksen">${esc(ad)}</text>`;
    };
    k.querySelector('[data-o="sahne"]').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(td(dil, 'Muhatap etmen, güven ve gerginlik göstergeleri, gizli bilgi ve tanık etmen'))}">
      ${bust(62, 62, 28, b)}<text x="62" y="${bs.length > 1 ? 166 : 174}" text-anchor="middle" class="bm-y1">${bs.map((x, i) => `<tspan x="62" dy="${i ? 14 : 0}"${olc(x, 12.5) > 118 ? ' textLength="118" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(x)}</tspan>`).join('')}</text>
      ${olcek(142, st.G, 'bm-dolgu1', td(dil, 'Güven'), st.e, 'e')}${olcek(214, st.R, 'bm-dolgu2', td(dil, 'Gerginlik'), 70, tam(dil, 70))}
      </svg>
      <div class="bm-kutular"><div class="bm-kasa-k${st.acik ? ' bm-acik' : ''}"><svg class="bm-ikon" viewBox="0 0 34 40" aria-hidden="true">${kilit(15, 19, !!st.acik)}</svg>
        <b>${esc(td(dil, 'Gizli bilgi'))}</b><span>${esc(st.acik ? td(dil, 'Açıldı') : td(dil, 'G ≥ {e} ve R < 70 gerekir', {e: tam(dil, st.e)}))}</span></div>
      <div class="bm-tanik-k"><svg class="bm-ikon" viewBox="0 0 30 30" aria-hidden="true">${bust(15, 15, 11, tb, false)}</svg>
        <b>${esc(td(dil, 'Tanık etmen'))}</b><span>${esc(td(dil, '%50 aynı yönde'))}</span>
        <i class="bm-cubuk"><i class="bm-c1" style="width:${st.tG.toFixed(1)}%"></i></i><i class="bm-cubuk"><i class="bm-c2" style="width:${st.tR.toFixed(1)}%"></i></i>
        <small>${esc(td(dil, 'Güven {g}, gerginlik {r}.', {g: tam(dil, st.tG), r: tam(dil, st.tR)}))}</small></div></div>
      <p class="bm-okuma"><b>${esc(td(dil, BANT_AD[b]))}</b> ${esc(td(dil, 'Güven {g}, gerginlik {r}.', {g: tam(dil, st.G), r: tam(dil, st.R)}))} ${esc(st.acik ? td(dil, 'Gizli bilgi {n}. sözde açıldı.', {n: tam(dil, st.acik)}) : hazir ? td(dil, 'Açılma koşulları sağlanmıştır. Karakter, bu bilgiye açık uçlu bir soruyla değinildiğinde gizli bilgiyi anlatır.') : td(dil, 'Gizli bilgi kapalı. Açılması için güvenin {e} ya da üzerinde, gerginliğin 70\'in altında olması gerekir.', {e: tam(dil, st.e)}))}</p>`;
    const l = st.l.slice(-4), bas0 = st.l.length - l.length;
    k.querySelector('[data-o="sohbet"]').innerHTML = l.length ? l.map((x, i) => `<li><span class="bm-balon bm-ogrenci"><i>${tam(dil, bas0 + i + 1)}</i>${esc(x.ad)}</span>
      <span class="bm-balon bm-karakter">${x.yanit ? esc(td(dil, x.yanit)) + ' ' : ''}<b>${esc(td(dil, 'Güven {g}, gerginlik {r}.', {g: isaretli(dil, x.dg), r: isaretli(dil, x.dr)}))}</b></span></li>`).join('')
      : `<li class="bm-bos">${esc(td(dil, 'Henüz konuşulmadı. Bir davranış kodu seçiniz.'))}</li>`;
  };
  k.addEventListener('click', e => {
    const b = e.target.closest('[data-kod]');
    if (!b) return;
    if (b.dataset.kod === 'sifirla') bas(); else if (st.l.length < 60) uygula(b.dataset.kod);
    ciz();
  });
  k.addEventListener('input', e => { const p = e.target.dataset.p; if (!p) return; st[p] = Number(e.target.value); if (p === 'g0') bas(); ciz(); });
  ciz();
}

/* ---------- Gösterim 3: konuşma şeridi, terazi ve iletişim puanı ---------- */
const SOZ = {acik_soru: ['?', 'soru-a'], kapali_soru: ['?', 'soru-k'], empati: ['≈', 'yans'], ozet: ['≈', 'yans'], onay: ['+', 'dest'], yargi: ['!', 'olum'], erken_tavsiye: ['!', 'olum'],
  selam: ['•', 'temel'], gizlilik: ['•', 'temel'], kapanis: ['•', 'temel'], jargon: ['×', 'olum']};
const SOZ_SIRA = ['acik_soru', 'kapali_soru', 'empati', 'ozet', 'onay', 'yargi', 'erken_tavsiye', 'selam', 'gizlilik', 'kapanis', 'jargon'];
function iletisim(dil) {
  return `<div class="bm-arac" data-bm="iletisim"><p class="bm-arac-b">${esc(td(dil, 'Bir görüşmeyi sözlerinden kurunuz'))}</p>
    <p class="bm-not">${esc(td(dil, 'Her düğme görüşmeye bir söz ekler. Terazi yansıtmaları sorularla karşılaştırır, soru dizisi açık soruların payını, bloklar ise raporun iletişim puanını gösterir.'))}</p>
    <div class="bm-kodlar">${SOZ_SIRA.map(x => `<button type="button" class="d kucuk" data-soz="${x}"><i class="bm-imi bm-${SOZ[x][1]}" aria-hidden="true">${SOZ[x][0]}</i>${esc(td(dil, VS.ETKI[x].ad))}</button>`).join('')}
      <button type="button" class="d kucuk hayalet" data-soz="geri">${esc(td(dil, 'Son sözü sil'))}</button><button type="button" class="d kucuk hayalet" data-soz="sifirla">${esc(td(dil, 'Baştan başla'))}</button></div>
    <ol class="bm-serit" data-o="serit" aria-label="${esc(td(dil, 'Görüşmedeki sözler'))}"></ol>
    <div class="bm-iki"><div data-o="terazi"></div><div data-o="sorular"></div></div>
    <div class="bm-bloklar" data-o="puan"></div></div>`;
}
function iletisimBagla(k, dil) {
  const ilk = ['selam', 'acik_soru', 'kapali_soru', 'empati', 'kapali_soru', 'acik_soru', 'ozet', 'kapali_soru', 'erken_tavsiye', 'kapanis'];
  let l = ilk.slice();
  const ciz = () => {
    const say = x => l.filter(y => y === x).length;
    const ac = say('acik_soru'), ka = say('kapali_soru'), nR = say('empati') + say('ozet'), nS = nR + say('onay'), nN = say('yargi') + say('erken_tavsiye');
    const nQ = ac + ka, RQ = nQ ? nR / nQ : null, OQ = nQ ? ac / nQ : null;
    const duzey = (x, iyi, yet) => x === null ? '' : x >= iyi ? T('İyi') : x >= yet ? T('Yeterli') : T('Geliştirilmeli');
    const ton = d => d === 'İyi' ? 'iyi' : d === 'Yeterli' ? 'orta' : 'kotu';
    k.querySelector('[data-o="serit"]').innerHTML = l.map((x, i) => `<li title="${esc(td(dil, VS.ETKI[x].ad))}"><i class="bm-imi bm-${SOZ[x][1]}">${SOZ[x][0]}</i><span>${tam(dil, i + 1)}</span></li>`).join('') || `<li class="bm-bos">${esc(td(dil, 'Görüşmede henüz söz yok.'))}</li>`;
    /* Terazi: yansıtma ağır basarsa sol kefe iner */
    const aci = Math.max(-16, Math.min(16, (nR - nQ) / Math.max(1, nR + nQ) * 22)), W = 230, H = 150, cx = 115, cy = 52, kol = 82;
    const rad = aci * Math.PI / 180, sx = cx - kol * Math.cos(rad), sy = cy + kol * Math.sin(rad), gx = cx + kol * Math.cos(rad), gy2 = cy - kol * Math.sin(rad);
    const kefe = (x, y, n, sinif, ad) => `<line x1="${x}" y1="${y}" x2="${x - 22}" y2="${y + 40}" class="bm-ip"/><line x1="${x}" y1="${y}" x2="${x + 22}" y2="${y + 40}" class="bm-ip"/>
      <path d="M${x - 30} ${y + 40} h60 a30 12 0 0 1 -60 0z" class="bm-kefe"/>${Array.from({length: Math.min(n, 12)}, (_, i) => `<circle cx="${x - 22 + (i % 6) * 8.8}" cy="${y + 36 - Math.floor(i / 6) * 8}" r="3.6" class="${sinif}"/>`).join('')}
      <text x="${x}" y="${y + 66}" text-anchor="middle" class="bm-eksen">${esc(ad)}</text>`;
    const rqD = duzey(RQ, 2, 1);
    k.querySelector('[data-o="terazi"]').innerHTML = `<p class="bm-alt-b">${esc(td(dil, 'Yansıtma/soru oranı'))}</p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(td(dil, 'Yansıtma/soru oranı'))}">
      <path d="M${cx} ${cy} L${cx - 16} ${H - 22} h32 z" class="bm-ayak"/><line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${gx.toFixed(1)}" y2="${gy2.toFixed(1)}" class="bm-kol"/><circle cx="${cx}" cy="${cy}" r="4" class="bm-mil"/>
      ${kefe(sx, sy, nR, 'bm-n3', td(dil, 'Yansıtma {n}', {n: tam(dil, nR)}))}${kefe(gx, gy2, nQ, 'bm-n1', td(dil, 'Soru {n}', {n: tam(dil, nQ)}))}</svg>
      <p class="bm-sonuc"><b>${RQ === null ? '–' : ondalik(dil, RQ)}</b>${rqD ? `<i class="bm-rozet bm-${ton(rqD)}">${esc(td(dil, rqD))}</i>` : ''}</p>`;
    const n = Math.max(nQ, 1), oqD = duzey(OQ, 0.7, 0.5), gen = 210;
    k.querySelector('[data-o="sorular"]').innerHTML = `<p class="bm-alt-b">${esc(td(dil, 'Açık soru yüzdesi'))}</p><svg viewBox="0 0 230 150" role="img" aria-label="${esc(td(dil, 'Açık soru yüzdesi'))}">
      ${Array.from({length: nQ}, (_, i) => { const x = 10 + (i + 0.5) * gen / n, r = Math.min(9, gen / n / 2 - 1.5); return `<circle cx="${x.toFixed(1)}" cy="62" r="${r.toFixed(1)}" class="${i < ac ? 'bm-soru-a' : 'bm-soru-k'}"/>`; }).join('')}
      ${[[0.5, '%50'], [0.7, '%70']].map(([o, a]) => `<line x1="${10 + o * gen}" x2="${10 + o * gen}" y1="38" y2="88" class="bm-esik"/><text x="${10 + o * gen}" y="104" text-anchor="middle" class="bm-eksen">${esc(yuzde(dil, o))}</text>`).join('')}
      <circle cx="16" cy="128" r="5" class="bm-soru-a"/><text x="26" y="132" class="bm-eksen">${esc(td(dil, 'Açık uçlu soru'))}</text><circle cx="126" cy="128" r="5" class="bm-soru-k"/><text x="136" y="132" class="bm-eksen">${esc(td(dil, 'Kapalı soru'))}</text></svg>
      <p class="bm-sonuc"><b>${OQ === null ? '–' : yuzde(dil, OQ)}</b>${oqD ? `<i class="bm-rozet bm-${ton(oqD)}">${esc(td(dil, oqD))}</i>` : ''}</p>`;
    const a = nQ ? 30 * OQ : 0, b = 30 * Math.min(1, nS / Math.max(1, nQ * 0.5)), c = 20 * Math.max(0, 1 - nN / 3);
    const d = (say('selam') ? 5 : 0) + (say('gizlilik') ? 5 : 0) + (say('kapanis') ? 5 : 0) + (say('jargon') ? 0 : 5), I = Math.round(a + b + c + d);
    const blok = (h, ad, x, m) => `<div class="bm-blok"><span>${h}. ${esc(td(dil, ad))}</span><div class="bm-hucreler" style="--s:${m / 10}">${Array.from({length: m}, (_, i) => `<i class="${i < Math.round(x) ? 'bm-dolu' : ''}"></i>`).join('')}</div><b>${tam(dil, Math.round(x))} / ${tam(dil, m)}</b></div>`;
    k.querySelector('[data-o="puan"]').innerHTML = `<p class="bm-alt-b">${esc(td(dil, 'İletişim puanı'))} <b class="bm-toplam">${tam(dil, I)} / ${tam(dil, 100)}</b></p>
      ${blok('a', T('Açık soru payı'), a, 30)}${blok('b', T('Yansıtma ve destek'), b, 30)}${blok('c', T('Olumsuz ifadelerden kaçınma'), c, 20)}${blok('d', T('Temel davranışlar'), d, 20)}`;
  };
  k.addEventListener('click', e => {
    const b = e.target.closest('[data-soz]');
    if (!b) return;
    const x = b.dataset.soz;
    if (x === 'sifirla') l = []; else if (x === 'geri') l.pop(); else if (l.length < 40) l.push(x);
    ciz();
  });
  ciz();
}

/* ---------- Gösterim 4: rehber etmenin ipucu merdiveni ---------- */
const IPUCU = [T('Görüşmeye başlamadan önce ortamı dikkatle inceleyiniz.'), T('Masanın üzerindeki belge görüşmeyle ilgili olabilir.'), T('Belgedeki tarihi karakterle konuşurken sorunuz.')];
const IPUCU_DUZEY = [T('Genel yönerge'), T('Odak'), T('Özel ipucu')];
function ipucu(dil) {
  return `<div class="bm-arac" data-bm="ipucu"><p class="bm-arac-b">${esc(td(dil, 'Rehber etmenin ipuçları'))}</p>
    <p class="bm-not">${esc(td(dil, 'İpuçları genelden özele doğru verilir. Öğrenci ipucu istedikçe bir basamak yükselir; her ipucu, öğretim elemanının belirlediği değer kadar puandan düşer. Bu örnekte ipucu başına 5 puan düşülmektedir.'))}</p>
    <div class="bm-merdiven" data-o="merdiven"></div>
    <div class="dugme-sira" style="justify-content:flex-start"><button type="button" class="d kucuk koyu" data-ip="al">${esc(td(dil, 'Rehberden ipucu al'))}</button><button type="button" class="d kucuk hayalet" data-ip="sifirla">${esc(td(dil, 'Baştan başla'))}</button></div></div>`;
}
function ipucuBagla(k, dil) {
  let n = 0;
  const ciz = () => {
    const puan = 100 - n * 5;
    k.querySelector('[data-o="merdiven"]').innerHTML = IPUCU.map((x, i) => `<div class="bm-basamak${i < n ? ' bm-acik' : ''}" style="--i:${i}">
      <span class="bm-basamak-d">${esc(td(dil, IPUCU_DUZEY[i]))}</span><p>${i < n ? esc(td(dil, x)) : `<span class="bm-gizli">${esc(td(dil, 'Henüz alınmadı'))}</span>`}</p><b>${i < n ? '−' + tam(dil, 5) : ''}</b></div>`).join('')
      + `<div class="bm-puan-kap"><span>${esc(td(dil, 'Puan'))}</span><div class="bm-puan"><i style="width:${puan}%"></i></div><b>${tam(dil, puan)}</b></div>`;
    k.querySelector('[data-ip="al"]').disabled = n >= IPUCU.length;
  };
  k.addEventListener('click', e => { const b = e.target.closest('[data-ip]'); if (!b) return; if (b.dataset.ip === 'al') n = Math.min(IPUCU.length, n + 1); else n = 0; ciz(); });
  ciz();
}

/* ---------- Gösterim 5: sınıf matrisi ve madde çözümlemesi ---------- */
const X0 = [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [1, 1, 1, 0, 0], [1, 1, 1, 0, 1], [1, 1, 1, 0, 0], [0, 1, 0, 1, 0], [1, 0, 0, 0, 0], [1, 1, 0, 0, 0], [1, 0, 0, 0, 0], [1, 0, 0, 0, 0]];
const kisi = sinif => `<svg viewBox="0 0 24 28" class="bm-kisi ${sinif}" aria-hidden="true"><circle cx="12" cy="8" r="5.5"/><path d="M2.5 27c0-6.5 4.2-10.5 9.5-10.5s9.5 4 9.5 10.5z"/></svg>`;
function madde(dil) {
  return `<div class="bm-arac" data-bm="madde"><p class="bm-arac-b">${esc(td(dil, 'On denemelik bir sınıfın sonuçlarını değiştiriniz'))}</p>
    <p class="bm-not">${esc(td(dil, 'Her sütun bir denemedir, her satır bir maddedir. Bir noktaya tıklayarak maddenin sağlanıp sağlanmadığını değiştiriniz. Toplam puana göre üst ve alt gruplar renkli halkayla gösterilir.'))}</p>
    <div class="bm-matris-kap" data-o="matris"></div><p class="bm-okuma" data-o="kr" aria-live="polite"></p></div>`;
}
function maddeBagla(k, dil) {
  const X = X0.map(r => r.slice()), n = X.length, kk = X[0].length;
  const ciz = () => {
    const Tp = X.map(r => r.reduce((a, b) => a + b, 0)), g = Math.max(1, Math.round(n * 0.27));
    const sira = Tp.map((t, i) => [t, i]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    const ust = new Set(sira.slice(0, g)), alt = new Set(sira.slice(-g));
    const ort = a => a.reduce((x, y) => x + y, 0) / a.length;
    const p = Array.from({length: kk}, (_, j) => ort(X.map(r => r[j])));
    const D = Array.from({length: kk}, (_, j) => ort([...ust].map(i => X[i][j])) - ort([...alt].map(i => X[i][j])));
    const mT = ort(Tp), vT = ort(Tp.map(t => (t - mT) ** 2)), pq = p.reduce((a, x) => a + x * (1 - x), 0);
    const kr = kk > 1 && vT > 0 ? (kk / (kk - 1)) * (1 - pq / vT) : null;
    const sinif = (pp, d) => pp === 1 || pp === 0 ? [T('Ayırt etmez'), 'orta'] : d < 0 ? [T('Ters yönlü'), 'kotu'] : d < 0.2 ? [T('Zayıf'), 'kotu'] : d < 0.3 ? [T('Sınırda'), 'orta'] : d < 0.4 ? [T('İyi'), 'iyi'] : [T('Çok iyi'), 'iyi'];
    const grup = i => ust.has(i) ? 'bm-ustg' : alt.has(i) ? 'bm-altg' : '';
    k.querySelector('[data-o="matris"]').innerHTML = `<div class="bm-matris" style="--n:${n}">
      <span></span>${X.map((_, i) => `<span class="bm-sutun ${grup(i)}">${kisi(grup(i))}<small>${tam(dil, Tp[i])}</small></span>`).join('')}<span class="bm-bas-p">p</span><span class="bm-bas-p">D</span>
      ${p.map((pp, j) => `<span class="bm-satir-ad">${esc(td(dil, 'M{n}', {n: tam(dil, j + 1)}))}</span>${X.map((r, i) => `<button type="button" class="bm-nokta-d" data-h="${i},${j}" aria-pressed="${r[j] === 1}" aria-label="${esc(td(dil, '{d}. deneme, M{m}', {d: tam(dil, i + 1), m: tam(dil, j + 1)}))}"></button>`).join('')}
        <span class="bm-p"><i style="width:${(pp * 100).toFixed(0)}%"></i><b>${ondalik(dil, pp)}</b></span><span class="bm-d"><b>${ondalik(dil, D[j])}</b><i class="bm-rozet bm-${sinif(pp, D[j])[1]}">${esc(td(dil, sinif(pp, D[j])[0]))}</i></span>`).join('')}
    </div><div class="bm-lejant"><span>${kisi('bm-ustg')}${esc(td(dil, 'Üst grup (%27)'))}</span><span>${kisi('bm-altg')}${esc(td(dil, 'Alt grup (%27)'))}</span><span><i class="bm-lj-nokta" aria-hidden="true"></i>${esc(td(dil, 'Madde sağlandı'))}</span></div>`;
    const yorum = VS.analiz && VS.analiz.kr20Yorum ? td(dil, VS.analiz.kr20Yorum(kr)) : '';
    k.querySelector('[data-o="kr"]').innerHTML = `<b>KR-20 = ${kr === null ? '–' : ondalik(dil, kr)}</b> ${esc(yorum)}`;
  };
  k.addEventListener('click', e => {
    const b = e.target.closest('[data-h]');
    if (!b) return;
    const [i, j] = b.dataset.h.split(',').map(Number);
    X[i][j] = 1 - X[i][j];
    ciz();
    const y = k.querySelector(`[data-h="${i},${j}"]`); if (y) y.focus();
  });
  ciz();
}

/* ---------- Gösterim 6: sıra çizgileri ve Kendall tau ---------- */
function sira(dil) {
  return `<div class="bm-arac" data-bm="sira"><p class="bm-arac-b">${esc(td(dil, 'Edilgen etmende uygulama sırası'))}</p>
    <p class="bm-not">${esc(td(dil, 'Üst sırada beklenen adımlar, alt sırada öğrencinin uyguladığı sıra yer alır. Alttaki iki adıma art arda tıklayarak yerlerini değiştiriniz; kesişen her çizgi ters sıralanmış bir adım çiftidir. Bir adımı uygulanmamış saymak için altındaki kutuyu kullanınız.'))}</p>
    <div class="bm-cizgiler" data-o="cizgi"></div><div class="bm-gosterge" data-o="olcu" aria-live="polite"></div></div>`;
}
function siraBagla(k, dil) {
  const st = {l: ['A', 'C', 'B', 'D', 'E'], atla: new Set(), sec: null};
  const lisDizi = d => { /* en uzun artan alt dizinin öğeleri */ const n = d.length, uz = Array(n).fill(1), on = Array(n).fill(-1); let en = -1;
    for (let i = 0; i < n; i++) { for (let j = 0; j < i; j++) if (d[j] < d[i] && uz[j] + 1 > uz[i]) { uz[i] = uz[j] + 1; on[i] = j; } if (en < 0 || uz[i] > uz[en]) en = i; }
    const s = new Set(); for (let i = en; i >= 0; i = on[i]) s.add(i); return s; };
  const ciz = () => {
    const yap = st.l.filter(a => !st.atla.has(a)), beklenen = yap.map(a => 'ABCDE'.indexOf(a) + 1), kacinci = yap.map((_, i) => i + 1);
    const lis = lisDizi(beklenen), so = beklenen.length > 1 ? lis.size / beklenen.length : 1, kapsama = yap.length / 5;
    const P = Math.max(0, Math.round(kapsama * 70 + (yap.length ? so * 30 : 0)));
    let nc = 0, nd = 0;
    for (let i = 0; i < beklenen.length; i++) for (let j = i + 1; j < beklenen.length; j++) { const s = Math.sign(beklenen[i] - beklenen[j]) * Math.sign(kacinci[i] - kacinci[j]); if (s > 0) nc++; else if (s < 0) nd++; }
    const tau = beklenen.length >= 2 && VS.analiz ? VS.analiz.kendall(beklenen, kacinci) : null;
    const W = 460, H = 190, x = i => 50 + i * 90, yu = 40, ya = 128;
    const cizgi = yap.map((a, i) => { const xu = x('ABCDE'.indexOf(a)), xa = x(st.l.indexOf(a)); return `<path d="M${xu} ${yu + 16} C${xu} ${(yu + ya) / 2} ${xa} ${(yu + ya) / 2} ${xa} ${ya - 16}" class="bm-bag ${lis.has(i) ? 'bm-bag-u' : 'bm-bag-t'}"/>`; }).join('');
    k.querySelector('[data-o="cizgi"]').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(td(dil, 'Beklenen sıra ile öğrencinin sırası arasındaki bağlantılar'))}">
      <text x="4" y="${yu - 22}" class="bm-y2">${esc(td(dil, 'Beklenen sıra'))}</text><text x="4" y="${ya + 36}" class="bm-y2">${esc(td(dil, 'Öğrencinin sırası'))}</text>
      ${cizgi}${'ABCDE'.split('').map((a, i) => `<circle cx="${x(i)}" cy="${yu}" r="16" class="bm-dugum"/><text x="${x(i)}" y="${yu + 5}" text-anchor="middle" class="bm-dugum-y">${a}</text>`).join('')}
      ${st.l.map((a, i) => `<g class="bm-alt-d${st.atla.has(a) ? ' bm-atla' : ''}${st.sec === i ? ' bm-secili' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="${esc(td(dil, '{a} adımı, {n}. sırada', {a, n: tam(dil, i + 1)}))}"><circle cx="${x(i)}" cy="${ya}" r="16"/><text x="${x(i)}" y="${ya + 5}" text-anchor="middle">${a}</text></g>`).join('')}</svg>
      <div class="bm-atla-l">${st.l.map(a => `<label class="secim"><input type="checkbox" data-a="${a}"${st.atla.has(a) ? '' : ' checked'}> ${esc(td(dil, '{a} uygulandı', {a}))}</label>`).join('')}</div>
      <div class="bm-lejant"><span><i class="bm-s1"></i>${esc(td(dil, 'Sırayı koruyan adımlar'))}</span><span><i class="bm-s2 bm-kesik"></i>${esc(td(dil, 'Sırası bozulan adımlar'))}</span></div>`;
    const kutu = (ad, deger) => `<div><span>${esc(td(dil, ad))}</span><b>${deger}</b></div>`;
    k.querySelector('[data-o="olcu"]').innerHTML = kutu(T('Kapsama'), yuzde(dil, kapsama)) + kutu(T('Sıra oranı'), ondalik(dil, so)) + kutu(T('Uygulama puanı'), `${tam(dil, P)} / ${tam(dil, 100)}`)
      + kutu(T('Uyumlu ve ters çiftler'), `${tam(dil, nc)} / ${tam(dil, nd)}`) + kutu('Kendall τ_b', tau === null ? '–' : ondalik(dil, tau));
  };
  const sec = i => {
    if (st.sec === null) st.sec = i;
    else { const j = st.sec; [st.l[i], st.l[j]] = [st.l[j], st.l[i]]; st.sec = null; }
    ciz();
    const g = k.querySelector(`.bm-alt-d[data-i="${i}"]`); if (g) g.focus();
  };
  k.addEventListener('click', e => { const g = e.target.closest('.bm-alt-d'); if (g) sec(Number(g.dataset.i)); });
  k.addEventListener('keydown', e => { const g = e.target.closest('.bm-alt-d'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); sec(Number(g.dataset.i)); } });
  k.addEventListener('change', e => { const a = e.target.dataset.a; if (!a) return; if (e.target.checked) st.atla.delete(a); else st.atla.add(a); ciz(); });
  ciz();
}

/* ---------- Gösterim 7: sentetik sınıf ---------- */
const DAVRANIS = [[T('Selamlaşma'), 0.9, 1], [T('Yansıtma ve empati'), -0.3, 1], [T('Yargılayıcı ifade'), -1.8, -1]];
/* analiz.js ile aynı tohumlu üreteç ve Box-Muller dönüşümü */
const SINIF = (() => { let t = 7; const rnd = () => { t |= 0; t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  return Array.from({length: 30}, () => { let u = 0, w = 0; while (!u) u = rnd(); while (!w) w = rnd(); return Math.max(-2.95, Math.min(2.95, Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w))); }); })();
function sentetik(dil) {
  return `<div class="bm-arac" data-bm="sentetik"><p class="bm-arac-b">${esc(td(dil, 'Sentetik bir sınıf'))}</p>
    <p class="bm-not">${esc(td(dil, 'Otuz sentetik öğrenci beceri düzeylerine (θ) göre dizilmiştir. Bir öğrenciye tıklayınız ya da kaydırıcıyı kullanınız; aşağıdaki simgeler o düzeydeki on öğrenciden kaçının ilgili davranışı göstereceğini gösterir.'))}</p>
    <div class="bm-kaydir"><label><span>${esc(td(dil, 'Beceri düzeyi'))} θ <b data-o="th"></b></span><input type="range" min="-3" max="3" step="0.1" value="0" data-p="th"></label></div>
    <div data-o="sinif"></div><div class="bm-simgeler" data-o="simge" aria-live="polite"></div></div>`;
}
function sentetikBagla(k, dil) {
  /* Öğrenciler 0,25 genişliğindeki aralıklarda üst üste dizilir */
  const yer = (() => { const say = {}; return SINIF.map(th => { const b = Math.round(th * 4) / 4, n = say[b] = (say[b] || 0) + 1; return {th, b, n}; }); })();
  const ciz = (secili = null) => {
    const th = Number(k.querySelector('[data-p="th"]').value);
    k.querySelector('[data-o="th"]').textContent = ondalik(dil, th, 1);
    const W = 460, H = 150, x = v => 30 + (v + 3) / 6 * (W - 60), taban = 112;
    k.querySelector('[data-o="sinif"]').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(td(dil, 'Sentetik sınıftaki öğrencilerin beceri düzeyleri'))}">
      <line x1="30" x2="${W - 30}" y1="${taban + 4}" y2="${taban + 4}" class="bm-izgara"/>
      ${[-3, -2, -1, 0, 1, 2, 3].map(v => `<text x="${x(v)}" y="${taban + 22}" text-anchor="middle" class="bm-eksen">${v > 0 ? '+' + v : String(v).replace('-', '−')}</text>`).join('')}
      <text x="${W - 30}" y="${taban + 38}" text-anchor="end" class="bm-eksen">θ</text>
      ${yer.map((p, i) => `<g class="bm-ogr${secili === i ? ' bm-secili' : ''}" data-i="${i}" transform="translate(${(x(p.b) - 7).toFixed(1)} ${taban - p.n * 17})"><title>θ = ${ondalik(dil, p.th, 2)}</title><circle cx="7" cy="5" r="4.2"/><path d="M0 16c0-4.6 3-7.4 7-7.4s7 2.8 7 7.4z"/></g>`).join('')}
      <line x1="${x(th)}" x2="${x(th)}" y1="6" y2="${taban + 4}" class="bm-imlec2"/></svg>`;
    k.querySelector('[data-o="simge"]').innerHTML = DAVRANIS.map(([ad, c, s]) => { const P = sigma(s * th + c), n = Math.round(P * 10);
      return `<div class="bm-simge-s"><span>${esc(td(dil, ad))}</span><span class="bm-balonlar" aria-hidden="true">${Array.from({length: 10}, (_, i) => `<svg viewBox="0 0 20 18" class="${i < n ? 'bm-b-dolu' : 'bm-b-bos'}"><path d="M3 2h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-4 3.5V13H3a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/></svg>`).join('')}</span><b>${esc(td(dil, '{n} / 10', {n: tam(dil, n)}))}</b><small>${yuzde(dil, P)}</small></div>`; }).join('');
  };
  k.addEventListener('input', () => ciz());
  k.addEventListener('click', e => { const g = e.target.closest('.bm-ogr'); if (!g) return; const i = Number(g.dataset.i); k.querySelector('[data-p="th"]').value = Math.round(SINIF[i] * 10) / 10; ciz(i); });
  ciz();
}

const etmenFormul = dil => ayrinti(dil, [
  ['G ← min(100, max(0, G + m·gₖ))\nR ← min(100, max(0, R + m·rₖ))', T('Öğrencinin bir sözünde bulunan her k kodu için güven (G) ve gerginlik (R), kodun etkisi (gₖ, rₖ) kadar değişir. Kişilik ayarlarındaki hassasiyet yargılayıcı ifadenin ve suçlayıcı sorunun, savunma düzeyi ise kapalı ve çoklu soruların etkisini çarpar (m); diğer kodlarda m = 1\'dir. Başlangıç değerleri karakterin ayarlarından gelir; varsayılan olarak G = 40 ve R = 30\'dur.')],
  [KODLAR.concat(['erken_tavsiye', 'seri_kapali']).map(k => `${td(dil, VS.ETKI[k].ad)}: ${isaretli(dil, VS.ETKI[k].g)} / ${isaretli(dil, VS.ETKI[k].r)}`).join('\n'), T('Kodların güven ve gerginlik etkileri (gₖ / rₖ). Güven 50\'nin altındayken verilen tavsiye erken tavsiye sayılır. Art arda üçüncü kapalı soru, kapalı soru etkisine ek olarak arka arkaya kapalı soru kodunu alır.')],
  ['e′ = e − 10·b₁ − 10·b₂', T('Gizli bilginin açılma eşiği e (varsayılan 50), bilgiye bağlı bir ipucu ortamda bulunmuşsa (b₁ = 1) 10, öğrenci o ipucuna sözünde değinmişse (b₂ = 1) 10 puan daha düşer.')],
  ['G ≥ e′  ∧  R < 70', T('Bilgiye değinen sözde bu koşul sağlanır ve söz suçlayıcı bir soru değilse bilgi açılır; güven 3 artar, gerginlik 3 azalır. Koşul sağlanmazsa karakter kaçamak yanıt verir ve gerginlik 2 artar.')],
  ['ΔG_w = f·ΔG_s ,  ΔR_w = f·ΔR_s ,  f = ±w/100', T('Tanık etmen, bağlı olduğu karakterdeki değişimin seçilen oranını (w) alır; ters yönlü bağda işaret değişir. Etki en çok üç basamak yayılır.')],
  ['R ≥ 65 | G < 35 | G < 55 | G < 75', T('Karakterin durumu sırasıyla gergin, kapalı, temkinli ve açılmaya başladı olarak belirlenir; bu koşulların hiçbiri sağlanmazsa karakter rahattır. Yanıtlar bu duruma göre seçilir; güven 40\'ın altında ya da gerginlik 65 ve üzerindeyse konular temkinli söyleyişle anlatılır.')]
]);
const iletisimFormul = dil => ayrinti(dil, [
  ['R/Q = n_R / n_Q', T('n_R yansıtma ve özetleme ifadelerinin, n_Q soruların sayısıdır; açık, kapalı ve suçlayıcı sorular soru sayısına girer. MITI 4 ölçütlerinde oranın 1 olması yeterli, 2 olması iyi düzey kabul edilir [8].')],
  ['%OQ = n_OQ / n_Q', T('Açık uçlu soruların bütün sorulara oranıdır. MITI 3.1.1\'de %50 başlangıç, %70 yetkin düzey olarak tanımlanır [7].')],
  ['I = a + b + c + d', T('Raporun iletişim puanı dört parçadan oluşur ve en çok 100 puandır.')],
  ['a = 30 · n_OQ / n_Q', T('Açık soru payı. Görüşmede soru yoksa a = 0\'dır.')],
  ['b = 30 · min(1, n_S / max(1, n_Q / 2))', T('n_S empati, onaylama ve özetleme ifadelerinin sayısıdır. Destek ifadeleri soruların yarısına ulaştığında bu parça tam puan alır.')],
  ['c = 20 · max(0, 1 − n_N / 3)', T('n_N yargılayıcı ifade, suçlayıcı soru ve erken tavsiye sayısıdır. Üç olumsuz ifadede bu parça sıfırlanır.')],
  ['d = 5 · (b₁ + b₂ + b₃ + b₄)', T('Selamlaşma, gizlilik ya da izin, kapanış ve teknik terim kullanmama için 5\'er puan verilir.')]
]);
const olcmeFormul = dil => ayrinti(dil, [
  ['p = Σᵢ xᵢ / n', T('Madde güçlüğü, maddeyi sağlayan denemelerin oranıdır. Madde; bir bilginin açılması, bir ipucunun bulunması, beklenen bir adımın uygulanması, kaçınılması gereken bir eylemden kaçınılması ya da bir görevin tamamlanmasıdır.')],
  ['D = p_U − p_L', T('Denemeler toplam puana göre sıralanır; en üstteki ve en alttaki %27\'lik grupların madde güçlükleri karşılaştırılır [12]. Deneme sayısı 10\'dan azsa gruplar yarıya bölünür. D ≥ 0,40 çok iyi, 0,30-0,39 iyi, 0,20-0,29 sınırda, 0,20\'nin altı zayıf ayırt edicilik kabul edilir [13].')],
  ['KR-20 = k/(k − 1) · (1 − Σⱼ pⱼqⱼ / σ²_T)', T('k madde sayısı, qⱼ = 1 − pⱼ ve σ²_T toplam puanların varyansıdır [14]. 0,70 ve üzeri biçimlendirici ölçme için kabul edilebilir, 0,80 ve üzeri iyi düzey sayılır [15].')],
  ['τ_b = (N_c − N_d) / √((N_c + N_d + T_x)(N_c + N_d + T_y))', T('Beklenen sıra ile öğrencinin uygulama sırası karşılaştırılır. N_c aynı sırada, N_d ters sırada uygulanan adım çiftlerinin sayısıdır; T_x ve T_y eşit sıralı çiftleri gösterir [16, 17].')],
  ['P = 70·c + 30·o − 15·v', T('Edilgen etmenin uygulama puanıdır. c beklenen adımlardan uygulananların oranı, o uygulanan adımlar içinde beklenen sırayı koruyan en uzun dizinin uzunluğunun uygulanan adım sayısına oranı, v kaçınılması gereken eylemlerin sayısıdır.')],
  ['S = 100 · Σⱼ wⱼoⱼ / Σⱼ wⱼ − Σᵣ uᵣhᵣ', T('Toplam puan bilgi, ipucu, iletişim ve uygulama bileşenlerinin ağırlıklı ortalamasıdır. oⱼ açılan bilgi oranı, bulunan ipucu oranı, I/100 ve P/100 değerleridir; olayda bulunmayan bileşen hesaba girmez. Varsayılan ağırlıklar 40, 20, 40 ve 30\'dur. uᵣ rehberden alınan ipucu sayısını, hᵣ ipucu başına düşülen puanı gösterir.')],
  ['d_z = mean(Δ) / sd(Δ)', T('Aynı öğrencinin ilk ve son denemesi arasındaki puan farklarının (Δ) ortalamasının standart sapmasına oranıdır [18].')]
]);
const sentetikFormul = dil => ayrinti(dil, [
  ['θ ~ N(0, 1)', T('Her sentetik öğrencinin beceri düzeyi standart normal dağılımdan çekilir.')],
  ['σ(x) = 1 / (1 + e^−x)', T('Davranış olasılıkları lojistik işlevle hesaplanır. Davranışa özgü sabit, madde tepki kuramındaki tek parametreli modelde güçlük parametresinin ters işaretlisine karşılık gelir [21].')],
  ['Pₖ = σ(θ + cₖ)', T('Davranışa özgü cₖ sabitleri şöyledir: Selamlaşma +0,9; ipucu bulma ve bilgiye yönelik soru +0,4; kapanış +0,3; konuya açık soruyla girme ve bulunan ipucuna değinme +0,2; gizlilik güvencesi −0,2; empati −0,3; açılan bilgiye geri dönme −0,4; onaylama −0,6.')],
  ['P = σ(−θ − c′)', T('Yargılayıcı ifadenin ve suçlayıcı sorunun olasılıkları beceri arttıkça azalır; yargılayıcı ifade için c′ = 1,8, suçlayıcı soru için c′ = 1,2\'dir.')]
]);

/* ---------- Şekil 8: dil modelinin yeri ---------- */
function akis(dil) {
  const k = [td(dil, 'Senaryo'), td(dil, 'Dil modelinin taslağı'), td(dil, 'Öğretim elemanının onayı'), td(dil, 'Olay'), td(dil, 'Öğrencinin görüşmesi')];
  const w = 84, ara = 7, y = 52, h = 46;
  const kx = i => 4 + i * (w + ara);
  const sar = s => { const l = String(s).split(' '); if (l.length < 2 || s.length < 12) return [s]; const y2 = Math.ceil(l.length / 2); return [l.slice(0, y2).join(' '), l.slice(y2).join(' ')]; };
  return `<figure class="bm-sekil"><svg viewBox="0 0 460 150" role="img" aria-label="${esc(td(dil, 'Dil modelinin olay hazırlamadaki yeri'))}">
    <defs><marker id="bm-ok2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="bm-dolgu-soft"/></marker></defs>
    <rect x="${kx(0) - 2}" y="18" width="${kx(3) - kx(0) - ara + 4}" height="114" rx="10" class="bm-bolge"/>
    <text x="${kx(0) + 6}" y="33" class="bm-y2">${esc(td(dil, 'Dil modeli öneri getirir'))}</text>
    <rect x="${kx(3) - 2}" y="18" width="${kx(4) + w - kx(3) + 4}" height="114" rx="10" class="bm-bolge bm-bolge2"/>
    <text x="${kx(3) + 6}" y="33" class="bm-y2">${esc(td(dil, 'Yanıtları motor belirler'))}</text>
    ${k.map((s, i) => { const l = sar(s); return `<rect x="${kx(i)}" y="${y}" width="${w}" height="${h}" rx="7" class="bm-kutu${i === 2 ? ' bm-kutu-acc' : ''}"/>${l.map((t, j) => `<text x="${kx(i) + w / 2}" y="${y + h / 2 + 4 + (j - (l.length - 1) / 2) * 13}" text-anchor="middle" class="bm-y3">${esc(t)}</text>`).join('')}${i < 4 ? `<line x1="${kx(i) + w + 1}" x2="${kx(i + 1) - 2}" y1="${y + h / 2}" y2="${y + h / 2}" class="bm-okcizgi" marker-end="url(#bm-ok2)"/>` : ''}`; }).join('')}
    <text x="${kx(0) + 6}" y="122" class="bm-y2">${esc(td(dil, 'Her öğe onaydan geçer'))}</text><text x="${kx(3) + 6}" y="122" class="bm-y2">${esc(td(dil, 'Kural tabanlı durum motoru'))}</text>
  </svg><figcaption>${esc(td(dil, 'Dil modeli olay hazırlanırken öneri getirir. Öğrencinin görüşmesinde karakterin yanıtlarını onaylanmış metinler ve durum motoru belirler; öğretim elemanı izin verirse dil modeli yalnızca motorun tanıyamadığı cümleleri yorumlar.'))}</figcaption></figure>`;
}

/* ---------- Karakter göstergeleri ve kılavuzun 1.9 bölümleri ----------
   Bu metinler sözlük yoluyla her dile çevrilir. [@anahtar] biçimindeki atıflar kaynakçadaki numaraya dönüşür. */
const GOSTERGE_METIN = [T('Güven ve gerginlik her karakterde bulunur. Olayın amacına göre karaktere kaygı, ağrı, utanç, umut, öz yeterlik, sorumluluk alma ya da risk farkındalığı gibi göstergeler eklenir. Her gösterge alanyazında tanımlanmış bir yapıyı 0 ile 100 arasında bir değerle temsil eder: Örneğin kaygı hastane anksiyete ve depresyon ölçeğinin [@zigmond1983], ağrı sayısal derecelendirme ölçeğinin [@hjermstad2011], öz yeterlik ise öz yeterlik kuramının [@bandura1977] tanımladığı yapıya karşılık gelir. Kaynaklar yapının tanımı içindir; ODAK bu ölçekleri uygulamaz ve göstergeler klinik ya da psikolojik ölçüm yerine geçmez.'),
  T('Göstergenin değeri öğrencinin iletişim davranışlarından, açılan bilgilerden, konuşulan konulardan, incelenen nesnelerden, geçen süreden ve etkileşim akışından etkilenir. İyi yöndeki aynı davranış yinelendikçe etkisi azalır. Etkilerin büyüklükleri tasarım değerleridir ve olay içinde değiştirilebilir. Göstergesi başlangıcına göre iyileşen karakterin gizli bilgilerinin açılma eşiği en çok 8 puan düşer; böylece karakterin durumuna gösterilen özen görüşmenin gidişine yansır.'),
  T('Göstergeler öğretim yaklaşımına ve değerlendirme ölçütüne göre seçilir. Hedef konan göstergelerde hedefe ulaşma oranı puana katılır. Raporda her ölçütün sonucu, ölçüte bağlı göstergelerin hedefe ulaşma oranı ile ilgili puan bileşenlerinin ortalamasıdır ve dayandığı değerlerle birlikte verilir. Kitaplıktaki göstergeler aşağıda listelenmiştir.')];
const KILAVUZ = [
  [T('Sahne ve açık olay'), [
    T('Hazırla görünümünde sahne duvar, kapı ve pencerelerle başlar. Dil modeli seçiliyse model, ortam şablonundaki eşyalardan senaryoya uyanları seçer ve katalogdaki eksik eşyaları gerekçeleriyle önerir; model kullanılmadığında şablonun eşyaları önerilir. Öneriler Taslak onayı adımının Sahne bölümünde onayınıza gelir ve yalnızca onayladığınız eşyalar plana yerleşir. Etkileşim önerileri olay oluşturulduktan sonra onaylanmış sahne üzerinden hazırlanır.'),
    T('Bir olay açıkken Hazırla görünümüne geçildiğinde Açık olay görünümü gelir. Örnek olaylar dâhil, açılan her olayın bütün ayrıntıları burada gösterilir: Olay bilgileri ve çözüm odakları, karakterlerin kişiliği, göstergeleri, konuları, gizli bilgileri, araya girmeleri, karaktere özgü tepkileri ve hazır cümleleri, sahnedeki nesneler ve etkileşimler. Her bölüm yanındaki Düzenle düğmesiyle yerinde değiştirilir; Geri al düğmesi son değişikliği geri alır. Burada yapılan değişiklikler Tasarla ve Oyna görünümlerinde de geçerlidir. Senaryodan yeni olay hazırlamaya üstteki Yeni olay hazırla seçeneğiyle geçilir.'),
    T('Dil modeli taslak, sahne, diyalog ya da etkileşim önerisi hazırlarken olayı değiştirebilecek bütün araçlar ve klavye kısayolları kapanır. İşlemin adını ve geçen süreyi gösteren kartta yalnızca Durdur düğmesi çalışır. Başka bir bölüme geçmek istendiğinde işlemin durdurulup durdurulmayacağı sorulur. Onay bekleyen etkileşim önerileri varken oynatmaya geçildiğinde, onaylanmayan önerilerin oynatmada çalışmayacağı hatırlatılır.')]],
  [T('Karakter göstergeleri ve değerlendirme ölçütleri'), [
    T('Güven ve gerginlik her karakterde bulunur. Bunların yanına karakterin olaydaki durumuna göre kaygı, ağrı, utanç, umut, öz yeterlik, iş birliği isteği, sorumluluk alma ya da risk farkındalığı gibi göstergeler eklenebilir. Karakter ayarlarındaki Karakter göstergeleri bölümünde Kitaplıktan seç düğmesi yirmi beş hazır göstergeyi açar. Göstergeler öğretim yaklaşımına ve değerlendirme ölçütüne göre süzülür; her göstergenin açıklaması ve kaynakları kartında yer alır. Kitaplıkta bulunmayan bir durum için Yeni gösterge tanımla düğmesi kullanılır.'),
    T('Her göstergenin başlangıç değeri, hedefi, öğrenciye gösterilip gösterilmeyeceği ve hangi davranışlardan, bilgilerden, konulardan, nesnelerden ya da eylemlerden ne kadar etkileneceği belirlenir. Göstergeler karakterden karaktere farklı seçildiğinde aynı ortamdaki kişiler öğrenciye farklı tepkiler verir. Göstergesi iyileşen karakterin gizli bilgilerini açması kolaylaşır; göstergenin düzeyi karakterin beden diline ve durum etiketine yansır.'),
    T('Olay sekmesinde olayın değerlendirme ölçütleri işaretlenir. Hedef konan göstergeler puanın Gösterge hedefleri bileşenini oluşturur; bu bileşenin ağırlığı Olay sekmesinden ayarlanır. Raporda her göstergenin seyri, hedefe ulaşıp ulaşmadığı, değeri en çok etkileyen davranışlar ve her ölçütün sonucu gösterilir. Öğretim yaklaşımı seçildiğinde sihirbaz yaklaşıma uygun göstergeleri karakter karakter önerir; Hazırla görünümünde dil modeli de her karakter için gösterge önerir ve nedenini yazar.')]],
  [T('Etkileşimler ve nesnelere verilen tepkiler'), [
    T('Etkileşimi bulunmayan bir olay Akış görünümünde açıldığında kural tabanlı öneriler kendiliğinden gelir ve onayınızı bekler. Dil modeliyle öner düğmesi karakterlerin nesnelere, beklenmedik gelişmelere ve kendi göstergelerindeki değişime vereceği sözleri olaya özgü biçimde yazar; aynı tetiği kullanan kural tabanlı önerilerin yerini bu öneriler alır. Akış listesinin altında karakterlerin tanımından gelen davranışlar da görülür: Araya girmeler, gizli bilgi eşikleri ve göstergelerin etkileri gibi.'),
    T('Öğrenci bir nesneyi incelediğinde, aldığında ya da bir karaktere gösterdiğinde karakterler tepki verebilir. Seçili nesnenin ayarlarındaki Karakter tepkisi bölümünde kimin ne söyleyeceği ve hangi göstergesinin değişeceği tek adımda tanımlanır. Tepki tanımlanmamış olsa da gizli bilgisi o nesneyle ilgili olan ya da nesnenin sahibi seçilen karakter, yakındaysa ya da görüşme devam etmekteyse nesneyle ilgilenildiğini fark eder. Bu davranış Olay sekmesinden kapatılabilir.')]]
];
const KILAVUZ_OGRENCI = T('Görüşme panelinde güven ve gerginliğin yanında karaktere özgü göstergeler de bulunabilir: Kaygı, ağrı, umut ya da risk farkındalığı gibi. Bunların değişimi söylediklerinizin karakteri nasıl etkilediğini gösterir. Karakterler ortamda neyle ilgilendiğinizi de fark eder; bir nesneyi incelediğinizde söze girebilir ya da davranışlarını değiştirebilirler.');
/* Göstergelerin listesi: açıklama, beklenen yön, ölçütler, yaklaşımlar ve kaynak numaraları */
function gostergeBolumu(dil, no, atif, yaklasimAd) {
  if (!VS.GOSTERGE) return '';
  const n = k => VS.KAYNAKLAR[k] ? no(VS.KAYNAKLAR[k]) : 0, m = s => atif(td(dil, s).replace(/\[@(\w+)\]/g, (x, k) => '[' + n(k) + ']'));
  return `<section class="bl-bolum"><h3>${esc(td(dil, 'Karakter göstergeleri ve değerlendirme ölçütleri'))}</h3>${GOSTERGE_METIN.map(p => `<p>${m(p)}</p>`).join('')}
    <ul class="bl-yk">${VS.GOSTERGE_SIRA.map(k => { const G = VS.GOSTERGE[k], nl = G.kaynak.map(n).filter(Boolean); return `<li><b>${esc(td(dil, G.ad))}</b> <span>${esc(td(dil, G.iyi === 'dusuk' ? 'Azalması beklenir' : 'Artması beklenir'))}</span><br>${atif(td(dil, G.aciklama) + (nl.length ? ' [' + nl.join(', ') + ']' : ''))}
      <small>${esc(td(dil, 'Ölçütler: {l}', {l: G.olcut.map(x => td(dil, VS.OLCUT[x])).join(', ')}))}${G.yaklasim.length ? '. ' + esc(td(dil, 'Yaklaşımlar: {l}', {l: G.yaklasim.map(yaklasimAd).filter(Boolean).join(', ')})) : ''}</small></li>`; }).join('')}</ul></section>`;
}
/* Gösterge kaynakları kaynakçaya yaklaşım kaynaklarından sonra eklenir */
const gostergeKaynaklari = no => { for (const p of GOSTERGE_METIN) for (const [, k] of p.matchAll(/\[@(\w+)\]/g)) if (VS.KAYNAKLAR[k]) no(VS.KAYNAKLAR[k]); for (const k of VS.GOSTERGE_SIRA || []) for (const x of VS.GOSTERGE[k].kaynak) if (VS.KAYNAKLAR[x]) no(VS.KAYNAKLAR[x]); };

/* ---------- Bölümlere eklenenler ---------- */
/* Bilimsel temeller bölümlerinin sırası: 0 deneyimsel öğrenme, 1 etmenler, 2 iletişim, 3 bulunuşluk, 4 ölçme, 5 sentetik öğrenciler, 6 dil modeli */
const EK = {0: dongu, 1: d => etmen(d) + etmenFormul(d), 2: d => iletisim(d) + iletisimFormul(d), 3: ipucu, 4: d => madde(d) + sira(d) + olcmeFormul(d), 5: d => sentetik(d) + sentetikFormul(d), 6: akis};
const BAGLA = {etmen: etmenBagla, iletisim: iletisimBagla, ipucu: ipucuBagla, madde: maddeBagla, sira: siraBagla, sentetik: sentetikBagla};
VS.bilim = {
  kisaTur,
  ek: (dil, i) => (EK[i] && VS.ETKI ? EK[i](dil) : ''),
  bagla(kok, dil) {
    for (const k of kok.querySelectorAll('[data-bm]')) { const f = BAGLA[k.dataset.bm]; if (f) try { f(k, dil); } catch (e) { k.hidden = true; } }
    /* Görseli bulunmayan adımda yalnızca metin kalır */
    for (const g of kok.querySelectorAll('.bm-tur img')) {
      const yok = () => { const f = g.closest('figure'); if (f) f.classList.add('bm-gorselsiz'); g.remove(); };
      if (g.complete && !g.naturalWidth && g.getAttribute('src')) yok(); else g.addEventListener('error', yok, {once: true});
    }
  },
  turListesi: () => TUR.map(x => x[0]),
  gostergeBolumu, gostergeKaynaklari,
  /* Kılavuzun sözlükten çevrilen bölümleri: [başlık, [paragraflar]] */
  kilavuz: dil => KILAVUZ.map(([b, p]) => [td(dil, b), p.map(x => td(dil, x))]),
  kilavuzOgrenci: dil => td(dil, KILAVUZ_OGRENCI)
};
}
