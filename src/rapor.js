/* ODAK: ölçme raporu, grafik ve dışa aktarma */
{
const VS = globalThis.VS, $ = VS.$, $$ = VS.$$, esc = VS.esc;
const yuzde = x => Math.round(x * 100);
const sureYaz = ms => { const s = Math.round(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const tarihYaz = t => VS.tarihYaz ? VS.tarihYaz(t) : new Date(t).toLocaleString(VS.yerel(), {day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'});
const gunAdi = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dosyaAdi = s => String(s || 'olay').replace(/[^\p{L}\p{N} .\-_]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 60) || 'olay';

/* Güven ve gerginlik çizgi grafiği: SVG metni üretir */
function grafik(seri, toplamTur, genislik, renk) {
  const g = Math.max(260, genislik), y = 190, sol = 34, sag = 104, ust = 12, alt = 28;
  const iw = g - sol - sag, ih = y - ust - alt;
  const X = t => sol + (toplamTur ? t / toplamTur : 0) * iw, Y = v => ust + (1 - v / 100) * ih;
  let s = `<svg viewBox="0 0 ${g} ${y}" width="${g}" height="${y}" role="img" aria-label="${esc(VS.t('{ad} için güven ve gerginlik değişimi', {ad: seri.ad}))}">`;
  for (const v of [0, 50, 100]) s += `<line x1="${sol}" x2="${sol + iw}" y1="${Y(v)}" y2="${Y(v)}" stroke="${renk.cizgi}" stroke-width="1"/><text x="${sol - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="${renk.yazi2}">${v}</text>`;
  const adim = Math.max(1, Math.ceil(toplamTur / 8));
  for (let t = 0; t <= toplamTur; t += adim) s += `<text x="${X(t)}" y="${y - 8}" text-anchor="middle" font-size="12" fill="${renk.yazi2}">${t}</text>`;
  const yol = k => seri.veri.map((p, i) => (i ? 'L' : 'M') + X(p.tur).toFixed(1) + ' ' + Y(p[k]).toFixed(1)).join(' ');
  s += `<path d="${yol('guven')}" fill="none" stroke="${renk.s1}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += `<path d="${yol('gerginlik')}" fill="none" stroke="${renk.s2}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="6 4"/>`;
  for (const p of seri.veri) { s += `<circle cx="${X(p.tur)}" cy="${Y(p.guven)}" r="4" fill="${renk.s1}" stroke="${renk.zemin}" stroke-width="2"/><circle cx="${X(p.tur)}" cy="${Y(p.gerginlik)}" r="4" fill="${renk.s2}" stroke="${renk.zemin}" stroke-width="2"/>`; }
  const son = seri.veri[seri.veri.length - 1];
  if (son) {
    let a = Y(son.guven), b = Y(son.gerginlik);
    if (Math.abs(a - b) < 16) { if (a <= b) { a -= (16 - (b - a)) / 2; b = a + 16; } else { b -= (16 - (a - b)) / 2; a = b + 16; } }
    const lx = X(son.tur) + 10;
    s += `<text x="${lx}" y="${a + 4}" font-size="12.5" fill="${renk.yazi}">${esc(VS.t('Güven'))} ${son.guven}</text><text x="${lx}" y="${b + 4}" font-size="12.5" fill="${renk.yazi}">${esc(VS.t('Gerginlik'))} ${son.gerginlik}</text>`;
  }
  s += `<line class="imlec" x1="0" x2="0" y1="${ust}" y2="${ust + ih}" stroke="${renk.yazi2}" stroke-width="1" visibility="hidden"/></svg>`;
  return {s, X, sol, iw};
}
const RENK_ACIK = {s1: '#257de0', s2: '#f47230', yazi: '#111214', yazi2: '#585c63', cizgi: '#e3e5e8', zemin: '#ffffff'};
/* Olaya özgü ölçeğin seyri: zamanlı ölçeklerde dakika, diğerlerinde tur ekseni; dilim sınırları kesikli çizgiyle gösterilir */
function olcekGrafik(o, renk) {
  const g = 560, y = 176, sol = 34, sag = 16, ust = 12, alt = 30, iw = g - sol - sag, ih = y - ust - alt;
  const zamanli = o.zamanli, xm = zamanli ? Math.max(1, o.sure / 60000) : Math.max(1, ...o.gecmis.map(p => p.tur));
  const X = p => sol + Math.min(1, (zamanli ? p.zaman / 60000 : p.tur) / xm) * iw, Y = v => ust + (1 - v / 100) * ih;
  let s = `<svg viewBox="0 0 ${g} ${y}" width="${g}" height="${y}" role="img" aria-label="${esc(VS.t('{ad} ölçeğinin seyri', {ad: o.ad}))}">`;
  for (const v of [0, 50, 100]) s += `<line x1="${sol}" x2="${sol + iw}" y1="${Y(v)}" y2="${Y(v)}" stroke="${renk.cizgi}" stroke-width="1"/><text x="${sol - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="${renk.yazi2}">${v}</text>`;
  for (const d of o.dilimler || []) if (d.alt > 0 && d.alt < 100 && d.alt !== 50) s += `<line x1="${sol}" x2="${sol + iw}" y1="${Y(d.alt)}" y2="${Y(d.alt)}" stroke="${renk.yazi2}" stroke-width="1" stroke-dasharray="3 4" opacity=".6"/>`;
  const adim = zamanli ? Math.max(1, Math.ceil(xm / 6)) : Math.max(1, Math.ceil(xm / 8));
  for (let t = 0; t <= xm + 1e-9; t += adim) s += `<text x="${sol + (t / xm) * iw}" y="${y - 10}" text-anchor="middle" font-size="12" fill="${renk.yazi2}">${zamanli ? esc(VS.t('{n}. dk', {n: Math.round(t)})) : t}</text>`;
  const yol = o.gecmis.map((p, i) => (i ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(p.deger).toFixed(1)).join(' ');
  s += `<path d="${yol}" fill="none" stroke="${renk.s1}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
  const son = o.gecmis[o.gecmis.length - 1];
  s += `<circle cx="${X(son)}" cy="${Y(son.deger)}" r="4.5" fill="${renk.s1}" stroke="${renk.zemin}" stroke-width="2"/></svg>`;
  return s;
}
/* Karakter göstergesinin küçük seyri: tur ekseni, hedef kesikli çizgi */
function gostergeSeyri(g, renk) {
  const w = 168, h = 46, p = 5, xm = Math.max(1, ...g.gecmis.map(x => x.tur)), X = x => p + x / xm * (w - 2 * p), Y = v => p + (1 - v / 100) * (h - 2 * p), son = g.gecmis[g.gecmis.length - 1];
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(VS.t('{ad} göstergesinin seyri: {a} değerinden {b} değerine', {ad: g.ad, a: g.bas, b: g.son}))}"><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="6" fill="none" stroke="${renk.cizgi}"/>`
    + (g.hedef !== null && g.hedef !== undefined ? `<line x1="${p}" x2="${w - p}" y1="${Y(g.hedef)}" y2="${Y(g.hedef)}" stroke="${renk.yazi2}" stroke-width="1" stroke-dasharray="3 4"/>` : '')
    + `<path d="${g.gecmis.map((x, i) => (i ? 'L' : 'M') + X(x.tur).toFixed(1) + ' ' + Y(x.deger).toFixed(1)).join(' ')}" fill="none" stroke="${renk.s1}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(son.tur)}" cy="${Y(son.deger)}" r="3.5" fill="${renk.s1}" stroke="${renk.zemin}" stroke-width="1.5"/></svg>`;
}
function renkler() {
  const T = VS.tema;
  return {s1: T.s1, s2: T.s2, yazi: T.ink, yazi2: T.soft, cizgi: T.line, zemin: T.pn};
}

function icerik(R, canli) {
  const r = R.r, v = R.vaka, m = v.meta, t = VS.t;
  const adlar = Object.fromEntries(v.karakterler.map(k => [k.id, k.ad]));
  const tur = r.kayit.length;
  const kodSatir = VS.KOD_SIRA.filter(k => r.say[k]).map(k => {
    const e = VS.ETKI[k];
    const yon = e.g > 0 ? 'olumlu' : e.g < 0 ? 'olumsuz' : 'nötr';
    return `<tr><td>${esc(t(e.ad))}</td><td>${r.say[k]}</td><td><span class="rozet ${yon === 'olumlu' ? 'iyi' : yon === 'olumsuz' ? 'kotu' : ''}">${esc(t(yon))}</span></td><td>${esc(t(e.ac))}</td></tr>`;
  }).join('');
  const bilgi = r.bilgiler.map(b => `<div class="durum"><div><b style="font-weight:500">${esc(b.baslik)}</b><br><small style="color:var(--soft)">${esc(b.kim)}</small></div><span class="rozet ${b.acildi ? 'iyi' : 'kotu'}">${esc(b.acildi ? t('{n}. turda açıldı', {n: b.tur}) : t('açılmadı'))}</span></div>`).join('') || `<p class="not">${esc(t('Olayda gizli bilgi tanımlanmamış.'))}</p>`;
  const ipucu = r.ipuc.map(i => `<div class="durum"><div><b style="font-weight:500">${esc(i.ad)}</b><br><small style="color:var(--soft)">${esc(t(i.bulundu ? (i.atif ? 'Görüşmede değinildi' : 'Görüşmede değinilmedi') : 'İncelenmedi'))}</small></div><span class="rozet ${i.bulundu ? 'iyi' : 'kotu'}">${esc(t(i.bulundu ? 'bulundu' : 'bulunmadı'))}</span></div>`).join('') || `<p class="not">${esc(t('Olayda ipucu tanımlanmamış.'))}</p>`;
  const oneri = r.oneriler.length ? '<ul>' + r.oneriler.map(o => `<li>${esc(o)}</li>`).join('') + '</ul>' : `<p>${esc(t('Görüşme, motorun izlediği iletişim ölçütlerinin tamamını karşıladı.'))}</p>`;
  const dokum = r.kayit.map(k => `<tr><td data-l="${esc(t('Tur'))}">${k.sira}</td><td data-l="${esc(t('Kime'))}">${esc(adlar[k.kime] || '')}</td><td data-l="${esc(t('Söylenen'))}">${esc(k.metin)}${k.oneri ? ` <small style="color:var(--soft)">(${esc(t('önerilen cümle'))})</small>` : ''}${k.yorum ? ` <small style="color:var(--soft)">(${esc(t('dil modeliyle yorumlandı'))})</small>` : ''}</td><td data-l="${esc(t('Davranışlar'))}">${k.kod.map(c => esc(t(VS.ETKI[c].ad))).join(', ') || esc(t('yok'))}</td><td data-l="${esc(t('Güven'))}">${k.dg > 0 ? '+' : ''}${k.dg}</td><td data-l="${esc(t('Gerginlik'))}">${k.dr > 0 ? '+' : ''}${k.dr}</td><td data-l="${esc(t('Yanıt'))}">${k.satirlar.map(s => (s.kim !== k.kime || s.tur === 'araya' ? esc(adlar[s.kim] || '') + ': ' : '') + (s.tur === 'beden' ? '<i>' + esc(s.metin) + '</i>' : esc(s.metin))).join('<br>')}</td></tr>`).join('');
  const seriler = Object.entries(r.gecmis).filter(([, g]) => g.veri.length > 1);
  const mod = r.mod || 'puanli', muhatapVar = r.muhatapVar !== false, uzman = r.uzman !== false;
  const grafikler = seriler.map(([id, g]) => {
    const gr = grafik({ad: g.ad, veri: g.veri}, tur, canli ? 520 : 600, canli ? renkler() : RENK_ACIK);
    const tablo = `<details style="margin-top:6px"><summary style="cursor:pointer;color:var(--soft);font-size:13px">${esc(t('Tablo olarak göster'))}</summary><table class="tablo"><thead><tr><th>${esc(t('Tur'))}</th><th>${esc(t('Güven'))}</th><th>${esc(t('Gerginlik'))}</th></tr></thead><tbody>${g.veri.map(p => `<tr><td>${p.tur}</td><td>${p.guven}</td><td>${p.gerginlik}</td></tr>`).join('')}</tbody></table></details>`;
    return `<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-weight:500">${esc(g.ad)}${g.tur === 'tanik' ? ` <small style="color:var(--soft);font-weight:400">(${esc(t('tanık'))})</small>` : ''}</b><span class="rozet ${g.ruh.ton}">${esc(g.ruh.etiket)}</span></div><div class="grafik" data-id="${esc(id)}">${gr.s}</div>${tablo}</div>`;
  }).join('') || `<p class="not">${esc(t('Grafik için en az bir karakterle konuşulmuş olması gerekir.'))}</p>`;
  const P = r.puan;
  /* Etkileşim akışı: gerçekleşen etkileşimler ve kritik adımlar */
  const A = R.akis;
  const dk = sn => String(Math.floor(sn / 60)).padStart(2, '0') + ':' + String(sn % 60).padStart(2, '0');
  const akisKart = A && A.kayit && A.kayit.length ? `<section class="r-kart"><h2>${esc(t('Olay akışı'))}</h2><ol class="akis-zaman">${A.kayit.map(k => `<li><time>${dk(k.sn)}</time><span>${esc(k.ad)}</span></li>`).join('')}</ol></section>` : '';
  const adimToplam = A && A.adimlar ? A.adimlar.reduce((a, x) => a + x.puan, 0) : 0;
  const adimKart = A && A.adimlar && A.adimlar.length ? `<section class="r-kart"><h2>${esc(t('Kritik adımlar'))}</h2>${A.adimlar.map(x => `<div class="durum"><div><b style="font-weight:500">${esc(x.ad)}</b><br><small style="color:var(--soft)">${dk(x.sn)}</small></div><span class="rozet ${x.puan >= 0 ? 'iyi' : 'kotu'}">${esc(t('{n} puan', {n: (x.puan > 0 ? '+' : '') + x.puan}))}</span></div>`).join('')}<p class="not" style="margin:8px 0 0">${esc(t('Kritik adımların toplamı: {n} puan. Bu puan toplam puana eklenmez; öğretim elemanının değerlendirmesine bilgi olarak sunulur.', {n: (adimToplam > 0 ? '+' : '') + adimToplam}))}</p></section>` : '';
  /* Çözüm odakları: olaya özgü ulaşılması gereken noktalar ve iyi bir çözümün tarifi */
  const CZ = r.cozum;
  const cozumKart = CZ && CZ.odaklar && CZ.odaklar.length ? `<section class="r-kart r-cozum" style="margin-bottom:12px"><h2>${esc(t('Çözüm odakları'))}</h2>${CZ.ozet ? `<p style="margin-top:0">${esc(CZ.ozet)}</p>` : ''}${CZ.odaklar.map(o => `<div class="durum"><div><b style="font-weight:500">${esc(o.ad)}</b>${o.tamam === false && o.yol ? `<br><small style="color:var(--soft)">${esc(o.yol)}</small>` : ''}</div>${o.tamam === null ? '' : `<span class="rozet ${o.tamam ? 'iyi' : 'kotu'}">${esc(t(o.tamam ? 'ulaşıldı' : 'ulaşılmadı'))}</span>`}</div>`).join('')}${CZ.iyi ? `<p class="not" style="margin:10px 0 0"><b style="font-weight:500;color:var(--ink)">${esc(t('İyi bir çözüm'))}:</b> ${esc(CZ.iyi)}</p>` : ''}</section>` : '';
  /* Olaya özgü ölçekler: olayın kendi sonucunu izleyen, alanyazına dayanan göstergeler */
  const olcekKart = (r.olcekler || []).map(o => {
    const ton = o.ton || '';
    const katki = (o.katki || []).slice(0, 6).map(k => {
      const olumlu = o.iyi === 'dusuk' ? k.deger < 0 : k.deger > 0;
      return `<div class="durum"><div>${esc(k.etiket)}${k.tur === 'kod' && k.n > 1 ? ` <small style="color:var(--soft)">(${esc(t('{n} kez', {n: k.n}))})</small>` : ''}</div><span class="rozet ${olumlu ? 'iyi' : 'kotu'}">${k.deger > 0 ? '+' : '−'}${Math.abs(Math.round(k.deger))}</span></div>`;
    }).join('');
    const kaynak = (o.kaynak || []).map(k => (VS.KAYNAKLAR || {})[k]).filter(Boolean);
    return `<section class="r-kart r-olcek" style="margin-bottom:12px"><h2>${esc(o.ad)}</h2>${o.cerceve ? `<p class="not" style="margin-top:-6px">${esc(o.cerceve)}</p>` : ''}${o.aciklama ? `<p style="margin-top:0">${esc(o.aciklama)}</p>` : ''}
      <div class="durum"><div><b style="font-weight:500">${esc(t('Başlangıç {a}, son {b}', {a: o.bas, b: o.son}))}</b><br><small style="color:var(--soft)">${esc(t('En düşük {a}, en yüksek {b}', {a: o.enAz, b: o.enCok}))}</small></div>${o.dilim ? `<span class="rozet ${ton}">${esc(o.dilim.ad)}</span>` : ''}</div>
      ${o.dilim && o.dilim.metin ? `<p>${esc(o.dilim.metin)}</p>` : ''}
      <div class="olcek-grafik" style="margin:8px 0">${olcekGrafik(o, canli ? renkler() : RENK_ACIK)}</div>
      ${katki ? `<h3 style="font-size:15px;font-weight:600;margin:12px 0 4px">${esc(t('Değeri en çok etkileyenler'))}</h3>${katki}` : ''}
      ${kaynak.length ? `<p class="not" style="margin:10px 0 0">${esc(t(kaynak.length > 1 ? 'Kaynaklar' : 'Kaynak'))}: ${kaynak.map(esc).join(' ')}</p>` : ''}</section>`;
  }).join('');
  /* Karakter göstergeleri: her karakterin kendi durumunun seyri, hedefe ulaşma ve değeri en çok etkileyenler */
  const GL = r.gostergeler || [];
  const gostergeKart = GL.length ? (() => {
    const kisiler = [...new Set(GL.map(g => g.kar))];
    const satir = g => {
      const f = g.son - g.bas, iyi = (f > 0) === (g.iyi === 'yuksek'), ulasti = g.oran === 1;
      const et = (g.katki || []).slice(0, 3).map(k => esc(k.etiket) + ' (' + (k.deger > 0 ? '+' : '−') + Math.abs(Math.round(k.deger)) + ')').join(', ');
      return `<div class="gs-satir"><div class="gs-ad"><b>${esc(g.ad)}</b>${g.aciklama ? `<small>${esc(g.aciklama)}</small>` : ''}${et ? `<small>${esc(t('En çok etkileyenler'))}: ${et}</small>` : ''}</div>
        <div class="gs-seyir">${gostergeSeyri(g, canli ? renkler() : RENK_ACIK)}</div>
        <div class="gs-deger"><span>${g.bas} → <b>${g.son}</b> <small class="${f ? (iyi ? 'iyi' : 'kotu') : ''}">${f > 0 ? '+' : f < 0 ? '−' : ''}${Math.abs(f)}</small></span>${g.oran === null || g.oran === undefined ? `<span class="rozet">${esc(g.duzey)}</span>` : `<span class="rozet ${ulasti ? 'iyi' : 'kotu'}">${esc(t(ulasti ? 'Hedefe ulaşıldı ({h})' : 'Hedefe ulaşılmadı ({h})', {h: (g.iyi === 'dusuk' ? '≤ ' : '≥ ') + g.hedef}))}</span>`}</div></div>`;
    };
    const kay = [...new Set(GL.flatMap(g => g.kaynak || []))].map(k => (VS.KAYNAKLAR || {})[k]).filter(Boolean);
    return `<section class="r-kart r-gosterge" style="margin-bottom:12px"><h2>${esc(t('Karakter göstergeleri'))}</h2><p class="not" style="margin-top:-6px">${esc(t('Göstergeler, karakterin görüşme boyunca değişen durumlarını 0-100 arasında gösterir. Kesikli çizgi hedefi belirtir.'))}</p>
      ${kisiler.map(k => { const l = GL.filter(g => g.kar === k); return `<h3>${esc(l[0].karAd)}</h3>${l.map(satir).join('')}`; }).join('')}
      ${!kay.length ? '' : canli ? `<details style="margin-top:10px"><summary style="cursor:pointer;color:var(--soft);font-size:13px">${esc(t('Göstergelerin dayandığı kaynaklar'))}</summary><p class="not" style="margin:8px 0 0">${kay.map(esc).join('<br>')}</p></details>` : `<p class="not" style="margin:12px 0 0">${esc(t('Göstergelerin dayandığı kaynaklar'))}:<br>${kay.map(esc).join('<br>')}</p>`}</section>`;
  })() : '';
  /* Değerlendirme ölçütleri: göstergeler ve puan bileşenleriyle hesaplanan ölçüt sonuçları */
  const OC = mod === 'yansitma' ? [] : r.olcutler || [];
  const olcutKart = OC.length ? `<section class="r-kart r-olcut" style="margin-bottom:12px"><h2>${esc(t('Değerlendirme ölçütleri'))}</h2>${OC.map(o => `<div class="olc-satir"><div><b>${esc(o.ad)}</b><small>${o.kanit.map(k => esc(k.ad) + ' ' + VS.yuzde(Math.round(k.oran * 100))).join(', ')}</small></div><div class="cubuk"><i style="width:${Math.round(o.oran * 100)}%"></i></div><span>${VS.yuzde(Math.round(o.oran * 100))}</span></div>`).join('')}
    <p class="not" style="margin:10px 0 0">${esc(t('Ölçüt sonucu, ölçüte bağlı göstergelerin hedefe ulaşma oranı ile ilgili puan bileşenlerinin ortalamasıdır.'))}</p></section>` : '';
  const sonucKart = R.sonuc ? `<section class="r-kart" style="margin-bottom:12px"><h2>${esc(t('Olayın sonucu'))}</h2><p>${esc(R.sonuc)}</p></section>` : '';
  const tile = (ad, d, alt, ana) => `<div class="puan${ana ? ' ana' : ''}"><span>${esc(ad)}</span><b>${d}</b>${alt}</div>`;
  const cub = x => `<div class="cubuk"><i style="width:${x}%"></i></div>`;
  /* Edilgen etmenler: beklenen adımlar, uygulanma sırası, kaçınılması gerekenler */
  const uyg = r.uygulama || [], gorev = r.gorev || [], reh = (r.rehber || []).filter(x => x.toplam);
  const TUR_AD = {beklenen: t('Beklenen adım'), serbest: t('Serbest (puanı etkilemez)'), kacinilmali: t('Kaçınılması gereken')};
  const uygKart = uyg.map(u => {
    const sirali = u.adimlar.slice().sort((a, b) => (a.tur === 'beklenen' ? 0 : 1) - (b.tur === 'beklenen' ? 0 : 1) || (a.sira || 99) - (b.sira || 99));
    const satir = sirali.map(x => {
      const d = x.tur === 'kacinilmali' ? (x.yapildi ? ['kotu', t('Uygulandı')] : ['iyi', t('Kaçınıldı')]) : x.yapildi ? ['iyi', t('{n}. sırada uygulandı', {n: x.kacinci})] : [x.tur === 'serbest' ? '' : 'kotu', t('Uygulanmadı')];
      return `<tr><td>${x.tur === 'beklenen' && x.sira ? x.sira : ''}</td><td>${esc(x.ad)}${x.aciklama ? `<br><small style="color:var(--soft)">${esc(x.aciklama)}</small>` : ''}</td><td>${esc(TUR_AD[x.tur] || x.tur)}</td><td><span class="rozet ${d[0]}">${esc(d[1])}</span></td></tr>`;
    }).join('');
    const ozet = t('Beklenen adımların %{k} kadarı uygulandı; sıra uyumu %{s}', {k: Math.round(u.kapsama * 100), s: Math.round(u.siraOran * 100)}) + (u.hata.length ? '; ' + t('kaçınılması gereken {n} eylem uygulandı', {n: u.hata.length}) : '') + '. ' + t('Uygulama puanı: {n}.', {n: u.puan});
    return `<section class="r-kart"><h2>${esc(t(u.nesne ? 'Nesne kullanımı: {ad}' : 'Uygulama: {ad}', {ad: u.ad}))}</h2><p class="not" style="margin-top:0">${esc(ozet)}</p>
      <div class="scroll"><table class="tablo"><thead><tr><th>${esc(t('Sıra'))}</th><th>${esc(t('Eylem'))}</th><th>${esc(t('Tür'))}</th><th>${esc(t('Durum'))}</th></tr></thead><tbody>${satir}</tbody></table></div>
      ${u.dizi.length ? `<p class="not" style="margin:8px 0 0">${esc(t('Uygulama sırası: {l}.', {l: u.dizi.map((d, i) => (i + 1) + '. ' + d).join(', ')}))}</p>` : ''}</section>`;
  }).join('');
  const gorevKart = gorev.length ? `<section class="r-kart"><h2>${esc(t('Görevler'))}</h2>${gorev.map(g => `<div class="durum"><div><b style="font-weight:500">${esc(g.ad)}</b></div><span class="rozet ${g.tamam ? 'iyi' : 'kotu'}">${esc(t(g.tamam ? 'tamamlandı' : 'tamamlanmadı'))}</span></div>`).join('')}</section>` : '';
  /* Pedagojik yaklaşım: adımlar, uygulanma sırası ve beceri hedefi */
  const Y = r.yaklasim, yMeta = m.yaklasim || {};
  const yaklasimKart = Y && Y.adimlar && Y.adimlar.length ? (() => {
    const hedefSatir = h => {
      const bic = n => (h.birim === '%' ? VS.yuzde(n) : String(n)), deg = bic(h.deger), es = bic(h.esik);
      const once = (h.gecmis || []).map(x => bic(x.d));
      return `<p class="not" style="margin:8px 0 0">${esc(t('Beceri hedefi: {d} (hedef {e}).', {d: deg, e: es}))}${once.length ? ' ' + esc(t('Bu cihazdaki önceki denemeler: {l}.', {l: once.join(', ')})) : ''}</p>`;
    };
    const satir = Y.adimlar.map(x => {
      const d = x.hedef ? (x.tamam ? ['iyi', t('ulaşıldı')] : ['kotu', t('ulaşılmadı')]) : x.olumsuz ? (x.tamam ? ['iyi', t('Kaçınıldı')] : ['kotu', t('Kaçınılmadı')]) : x.tamam ? ['iyi', t('Uygulandı')] : ['kotu', t('Uygulanmadı')];
      const ek = !x.hedef && !x.olumsuz && x.tamam && x.sira ? t('{n}. turda', {n: x.sira}) : x.olumsuz && !x.tamam && x.sayi ? t('{n} kez görüldü', {n: x.sayi}) : '';
      return `<div class="durum"><div><b style="font-weight:500">${esc(x.ad)}</b>${ek ? `<br><small style="color:var(--soft)">${esc(ek)}</small>` : ''}</div><span class="rozet ${d[0]}">${esc(d[1])}</span></div>`;
    }).join('');
    const sira = Y.sirali && Y.uyum !== null && Y.uyum !== undefined ? `<p class="not" style="margin:8px 0 0">${esc(Y.ters.length ? t('Adımların uygulanma sırası önerilen sırayla %{n} oranında örtüştü.', {n: Y.uyum}) : t('Uygulanan adımlar önerilen sırayla geldi.'))}</p>` : '';
    const ozet = Y.oran !== null && Y.oran !== undefined ? `<p class="not" style="margin-top:0">${esc(t('Adımların %{n} kadarı uygulandı.', {n: Y.oran}))}</p>` : '';
    return `<section class="r-kart"><h2>${esc(t('Pedagojik yaklaşım: {ad}', {ad: Y.ad}))}</h2>${ozet}${satir}${sira}${Y.hedef ? hedefSatir(Y.hedef) : ''}${Y.solma && Y.deneme > 1 ? `<p class="not" style="margin:8px 0 0">${esc(t('Bu {n}. denemenizdi; rehberin verebileceği ipucu sayısı her denemede azalır.', {n: Y.deneme}))}</p>` : ''}</section>`;
  })() : '';
  const rehberKart = reh.length ? `<section class="r-kart"><h2>${esc(t('Rehberlik'))}</h2>${reh.map(x => `<div class="durum"><div><b style="font-weight:500">${esc(x.ad)}</b><br><small style="color:var(--soft)">${esc(t('{k} / {n} ipucu kullanıldı', {k: x.kullanilan, n: x.toplam}))}</small></div><span class="rozet ${x.kullanilan ? '' : 'iyi'}">${esc(x.kullanilan && x.ceza ? t('−{n} puan', {n: x.kullanilan * x.ceza}) : t(x.kullanilan ? 'kesintisiz' : 'ipucu alınmadı'))}</span></div>`).join('')}</section>` : '';
  /* Hazır cümle desteği: kademeli gösterimde ulaşılan en yüksek kademe, öneri isteği ve önerilerden seçilen cümle sayısı */
  const OD = R.oneri, secmeliKip = OD && OD.kip === 'kademeli_secmeli';
  const KADEME_AD = secmeliKip ? [t('Üç seçenek'), t('Strateji ipucu ve üç seçenek'), t('Beş seçenek'), t('Bütün öneriler')] : [t('Öneri gösterilmedi'), t('Strateji ipucu'), t('İki örnek cümle'), t('Bütün öneriler')];
  const dSatir = (ad, deger) => `<div class="durum"><div>${esc(ad)}</div><b style="font-weight:500;margin-left:auto;text-align:right">${esc(String(deger))}</b></div>`;
  const destekKart = OD && (OD.secilen + OD.yazilan) ? `<section class="r-kart"><h2>${esc(t('Hazır cümle desteği'))}</h2><p class="not" style="margin-top:-6px">${esc(OD.kip === 'kademeli' ? t('Öneriler, öğrenci zorlandıkça kademeli olarak gösterildi.') : secmeliKip ? t('Görüşme hazır cümlelerle yapıldı. Seçenekler öğrenci zorlandıkça kademeli olarak artırıldı.') : OD.kip === 'yalniz' ? t('Görüşme yalnızca hazır cümlelerle yapıldı.') : t('Öneriler görüşme boyunca bütünüyle gösterildi.'))}</p>`
    + (OD.kip === 'kademeli' || secmeliKip ? dSatir(t('Ulaşılan en yüksek kademe'), KADEME_AD[OD.enYuksekKademe || 0] + ' (' + (OD.enYuksekKademe || 0) + ' / 3)') + dSatir(t('Öneri isteği'), OD.istek) : '')
    + dSatir(t('Önerilerden seçilen cümle'), OD.secilen + ' / ' + (OD.secilen + OD.yazilan)) + '</section>' : '';
  /* Dil modeli desteği: yorum istenen, yorumu uygulanan ve yanıtsız kalan cümleler */
  const YD = R.yorum;
  const yorumKart = YD && YD.istek ? `<section class="r-kart"><h2>${esc(t('Dil modeli desteği'))}</h2><p class="not" style="margin-top:-6px">${esc(t(YD.kip === 'her' ? 'Dil modeli yazılan cümleleri yorumladı. Karakterin yanıtlarını ve puanları kural tabanlı motor belirledi.' : 'Dil modeli, motorun açıkça tanıyamadığı cümleleri yorumladı. Karakterin yanıtlarını ve puanları kural tabanlı motor belirledi.'))}</p>`
    + dSatir(t('Yorumlanan cümle'), YD.yanit + ' / ' + YD.istek) + dSatir(t('Yorumu yanıta yansıyan cümle'), YD.uygulanan)
    + (YD.yanitsiz ? dSatir(t('Zamanında yanıt alınamayan istek'), YD.yanitsiz) : '') + (YD.yanit ? dSatir(t('Ortalama yorum süresi'), t('{n} sn', {n: VS.sayiYaz(YD.toplamSure / YD.yanit / 1000, 1, 1)})) : '') + '</section>' : '';
  const konuKart = !uzman && (r.konular || []).length ? `<section class="r-kart"><h2>${esc(t('Görüşülen konular'))}</h2>${r.konular.map(k => `<div class="durum"><div><b style="font-weight:500">${esc(k.ad)}</b><br><small style="color:var(--soft)">${esc(k.kim)}</small></div><span class="rozet ${k.konusuldu ? 'iyi' : ''}">${esc(t(k.konusuldu ? 'konuşuldu' : 'konuşulmadı'))}</span></div>`).join('')}</section>` : '';
  const baslik = t(mod === 'yansitma' ? 'Yansıtma özeti' : mod === 'gorev' ? 'Görev raporu' : !muhatapVar && uyg.length ? 'Uygulama raporu' : 'Görüşme raporu');
  const tamam = gorev.filter(g => g.tamam).length;
  const ustTile = P.toplam === null || P.toplam === undefined ? '' : mod === 'gorev' && gorev.length
    ? tile(t('Tamamlanan görev'), tamam + '<small style="font-size:18px;opacity:.7"> / ' + gorev.length + '</small>', `<div class="cubuk" style="background:rgba(127,127,127,.35)"><i style="width:${P.toplam}%;background:var(--acc)"></i></div>`, true)
    : tile(t('Toplam puan'), P.toplam, `<div class="cubuk" style="background:rgba(127,127,127,.35)"><i style="width:${P.toplam}%;background:var(--acc)"></i></div>`, true);
  const tiles = ustTile + (r.bilgiler.length ? tile(t(uzman ? 'Açığa çıkan bilgi' : 'Öğrenilen bilgi'), VS.yuzde(P.bilgi), cub(P.bilgi)) : '') + (r.ipuc.length ? tile(t('Bulunan ipucu'), VS.yuzde(P.ipucu), cub(P.ipucu)) : '')
    + (P.iletisimVar !== false && muhatapVar && uzman ? tile(t('İletişim'), P.iletisim + '<small style="font-size:18px;color:var(--soft)"> / 100</small>', cub(P.iletisim)) : '')
    + (P.uygulama !== null && P.uygulama !== undefined ? tile(t('Uygulama'), P.uygulama + '<small style="font-size:18px;color:var(--soft)"> / 100</small>', cub(P.uygulama)) : '')
    + (P.gosterge !== null && P.gosterge !== undefined ? tile(t('Gösterge hedefleri'), VS.yuzde(P.gosterge), cub(P.gosterge)) : '');
  const agirlik = [r.bilgiler.length && t('bilgi {n}', {n: m.agirlik.bilgi}), r.ipuc.length && t('ipucu {n}', {n: m.agirlik.ipucu}), muhatapVar && uzman && t('iletişim {n}', {n: m.agirlik.iletisim}), uyg.length && t('uygulama {n}', {n: m.agirlik.uygulama ?? 30}), P.gosterge !== null && P.gosterge !== undefined && t('gösterge hedefleri {n}', {n: m.agirlik.gosterge ?? 20})].filter(Boolean).join(', ');
  const aciklama = mod === 'yansitma' ? t('Bu olay puanlanmaz. Özet, görüşmede neleri konuştuğunuzu ve neleri öğrendiğinizi gösterir.')
    : mod === 'gorev' ? t('Bu olayda görevlerin tamamlanma oranı esas alınır.')
    : t('Toplam puan, olayda belirlenen ağırlıklarla hesaplanır: {l}.', {l: agirlik}) + (r.ceza ? ' ' + t('Rehberden alınan ipuçları için {n} puan düşüldü.', {n: r.ceza}) : '') + (muhatapVar && uzman ? ' ' + t('İletişim puanı açık uçlu soru oranı, empati ve yansıtma sıklığı, yargı ve suçlamadan kaçınma ile açılış ve kapanış davranışlarından oluşur.') : '');
  return `<div class="r-bas"><div><h1>${esc(baslik)}</h1><p>${esc(m.ad)}</p><p class="r-meta">${R.ogrenci ? `<span>${esc(t('Öğrenci'))}: <b>${esc(R.ogrenci)}</b></span>` : ''}<span>${esc(t('Tarih'))}: <b>${esc(tarihYaz(R.tarih))}</b></span><span>${esc(t('Süre'))}: <b>${sureYaz(R.sure)}</b></span>${muhatapVar ? `<span>${esc(t('Tur'))}: <b>${tur}</b></span>` : ''}</p></div>
    ${canli ? `<div class="dugme-sira" style="margin:0">${VS.st.ogrenci || VS.misafir() ? '' : `<button class="d" data-r="tasarla">${esc(t('Tasarıma dön'))}</button>`}<button class="d" data-r="json">${esc(t('Verileri indir (.json)'))}</button><button class="d" data-r="html">${esc(t('Raporu indir (.html)'))}</button><button class="d ana" data-r="yeniden">${esc(t('Yeniden oyna'))}</button></div>` : ''}</div>
    ${tiles ? `<div class="puanlar">${tiles}</div>` : ''}
    <p class="not" style="margin:-4px 0 14px">${esc(aciklama)}</p>
    ${cozumKart}
    ${olcutKart}
    ${gostergeKart}
    ${olcekKart}
    <div class="r-izgara">
      ${seriler.length || muhatapVar ? `<section class="r-kart"><h2>${esc(t('Güven ve gerginlik'))}</h2><div class="lejant"><span><i style="background:var(--s1)"></i>${esc(t('Güven'))}</span><span><i style="background:var(--s2)"></i>${esc(t('Gerginlik (kesikli)'))}</span></div>${grafikler}</section>` : ''}
      <section class="r-kart"><h2>${esc(t('Öneriler'))}</h2>${oneri}</section>
      ${yaklasimKart}${gorevKart}${uygKart}${konuKart}${destekKart}${yorumKart}
      ${r.bilgiler.length ? `<section class="r-kart"><h2>${esc(t(uzman ? 'Gizli bilgiler' : 'Öğrenilen bilgiler'))}</h2>${bilgi}</section>` : ''}
      ${r.ipuc.length ? `<section class="r-kart"><h2>${esc(t('İpuçları'))}</h2>${ipucu}</section>` : ''}
      ${rehberKart}${akisKart}${adimKart}
    </div>
    ${sonucKart}
    <section class="r-kart" style="margin-bottom:12px"><h2>${esc(t('Bilimsel göstergeler ve çözümleme soruları'))}</h2>${VS.analiz ? VS.analiz.bireyselHtml(VS.raporNesnesi(R)) : ''}</section>
    ${muhatapVar && uzman ? `<section class="r-kart" style="margin-bottom:12px"><h2>${esc(t('İletişim davranışları'))}</h2>${kodSatir ? `<div class="scroll"><table class="tablo"><thead><tr><th>${esc(t('Davranış'))}</th><th>${esc(t('Sayı'))}</th><th>${esc(t('Etki'))}</th><th>${esc(t('Gerekçe'))}</th></tr></thead><tbody>${kodSatir}</tbody></table></div>` : `<p class="not">${esc(t('Görüşme yapılmadı.'))}</p>`}</section>` : ''}
    ${muhatapVar ? `<section class="r-kart" style="margin-bottom:12px"><h2>${esc(t('Görüşme dökümü'))}</h2>${dokum ? `<table class="tablo stack"><thead><tr><th>${esc(t('Tur'))}</th><th>${esc(t('Kime'))}</th><th>${esc(t('Söylenen'))}</th><th>${esc(t('Davranışlar'))}</th><th>${esc(t('Güven'))}</th><th>${esc(t('Gerginlik'))}</th><th>${esc(t('Yanıt'))}</th></tr></thead><tbody>${dokum}</tbody></table>` : `<p class="not">${esc(t('Görüşme yapılmadı.'))}</p>`}</section>` : ''}
    ${r.eslesmeyen.length ? `<section class="r-kart"><h2>${esc(t('Motorun anlamlandıramadığı ifadeler'))}</h2><p class="not">${esc(t('Bu ifadeler hiçbir davranış koduna, konuya ya da gizli bilgiye eşlenmedi. Öğretim üyesi, sık geçen sözcükleri ilgili konuların anahtar sözcüklerine ekleyerek olayı geliştirebilir.'))}</p><ul>${r.eslesmeyen.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}
    <footer class="r-imza">${VS.filigran ? VS.filigran.html() : ''}<span>${esc(t('ODAK ile oluşturulmuştur. Yanıtlar dil modeli kullanmayan durum tabanlı bir motor tarafından üretilmiştir.'))}</span></footer>`;
}

VS.raporCiz = () => {
  const kap = $('#rapor-ic'), R = VS.st.sonRapor;
  if (!R) {
    kap.innerHTML = `<div class="r-bas"><div><h1>${esc(VS.t('Rapor'))}</h1><p>${esc(VS.t('Henüz tamamlanmış bir görüşme yok. Görüşmeyi bitirdiğinizde ölçme raporu burada görünür.'))}</p></div><div class="dugme-sira" style="margin:0"><button class="d ana" data-r="oyna">${esc(VS.t('Görüşmeye başla'))}</button></div></div>`;
    return;
  }
  kap.innerHTML = icerik(R, true);
  for (const el of $$('.grafik', kap)) baglaGrafik(el, R);
};
function baglaGrafik(el, R) {
  const id = el.dataset.id, g = R.r.gecmis[id], tur = R.r.kayit.length;
  const ciz = () => {
    const w = el.clientWidth;
    if (!w) return;
    const gr = grafik({ad: g.ad, veri: g.veri}, tur, w, renkler());
    el.innerHTML = gr.s;
    el._gr = gr;
  };
  const grafikGozcu = new ResizeObserver(ciz);
  grafikGozcu.observe(el);
  let kutu = null;
  el.addEventListener('pointermove', e => {
    const gr = el._gr; if (!gr) return;
    const r = el.getBoundingClientRect(), x = e.clientX - r.left;
    let en = null, ed = 1e9;
    for (const p of g.veri) { const d = Math.abs(gr.X(p.tur) - x); if (d < ed) { ed = d; en = p; } }
    if (!en || ed > 40) { gizle(); return; }
    const im = el.querySelector('.imlec');
    im.setAttribute('x1', gr.X(en.tur)); im.setAttribute('x2', gr.X(en.tur)); im.setAttribute('visibility', 'visible');
    if (!kutu) { kutu = document.createElement('div'); kutu.className = 'ipucu-kutu'; el.appendChild(kutu); }
    kutu.textContent = VS.t('{tur}: güven {g}, gerginlik {r}', {tur: en.tur ? VS.t('{n}. tur', {n: en.tur}) : VS.t('Başlangıç'), g: en.guven, r: en.gerginlik});
    kutu.style.left = Math.min(r.width - 210, Math.max(0, gr.X(en.tur) + 10)) + 'px';
    kutu.style.top = '6px';
  });
  const gizle = () => { const im = el.querySelector('.imlec'); if (im) im.setAttribute('visibility', 'hidden'); if (kutu) { kutu.remove(); kutu = null; } };
  el.addEventListener('pointerleave', gizle);
}

/* İndirilebilir rapor: tek başına açılan, açık temalı HTML */
function raporHtml(R) {
  const stil = `body{font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#111214;background:#fff;margin:0}.akis-zaman{list-style:none;margin:0;padding:0}.akis-zaman li{display:grid;grid-template-columns:52px 1fr;gap:10px;padding:7px 0;border-bottom:1px solid #e2e4e8;font-size:14px}.akis-zaman time{color:#5b6068}main{max-width:980px;margin:0 auto;padding:28px 18px}
h1{font-size:34px;font-weight:500;margin:0}h2{font-size:18px;font-weight:600;margin:0 0 10px}p{margin:6px 0}.not{color:#585c63;font-size:13px}
.r-bas{margin-bottom:16px}.r-bas p{color:#585c63}.r-meta{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:14px}.r-meta b{color:#111214;font-weight:600}.puanlar{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}.puan{border:1px solid #d0d2d6;border-radius:10px;padding:12px}
.puan span{font-size:13px;color:#585c63}.puan b{display:block;font-size:30px;font-weight:500}.puan.ana{background:#111214;color:#fff}.puan.ana span{color:#ddd}
.cubuk{height:6px;border-radius:3px;background:#e3e5e8;overflow:hidden}.cubuk i{display:block;height:100%;background:#257de0}
.r-izgara{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}.r-kart{border:1px solid #d0d2d6;border-radius:10px;padding:14px;margin-bottom:10px;break-inside:avoid}
.durum{display:flex;gap:10px;padding:6px 0;border-bottom:1px solid #eceef0}.durum .rozet{margin-left:auto}.rozet{font-size:12.5px;padding:2px 8px;border-radius:99px;background:#f1f2f4;white-space:nowrap;height:fit-content}
.rozet.iyi{color:#17784a}.rozet.kotu{color:#b3261e}.rozet.orta{color:#b83800}table{width:100%;border-collapse:collapse;font-size:13px}th,td{text-align:left;padding:6px;border-bottom:1px solid #e3e5e8;vertical-align:top}th{color:#585c63}
.lejant{display:flex;gap:14px;font-size:13px;color:#585c63}.lejant i{display:inline-block;width:14px;height:3px;margin-right:6px;vertical-align:middle}.dugme-sira,details{display:none}svg{max-width:100%;height:auto}
.az-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.az-tile{border:1px solid #d0d2d6;border-radius:8px;padding:10px}.az-tile span{display:block;font-size:12px;color:#585c63}.az-tile b{display:block;font-size:22px;font-weight:500}.az-tile small{display:block;font-size:12px;color:#585c63}
.az-grafik{width:100%;max-width:620px;height:auto;display:block;overflow:visible}.az-not{color:#585c63;font-size:12.5px}.az-alt{font-weight:600;margin:12px 0 4px}.az-pearls-bolum{border-left:3px solid #257de0;padding:6px 10px;margin:6px 0;background:#f6f7f8}.az-pearls-bolum b{display:block}.az-pearls-bolum ul{margin:4px 0 0;padding-left:18px}
.r-gosterge h3{font-size:15px;font-weight:600;margin:14px 0 2px}.gs-satir{display:grid;grid-template-columns:minmax(0,1fr) 168px minmax(150px,auto);gap:6px 18px;align-items:center;padding:10px 0;border-top:1px solid #e3e5e8;break-inside:avoid}.gs-ad b,.gs-ad small{display:block}.gs-ad small{color:#585c63;margin-top:2px}.gs-seyir svg{display:block}
.gs-deger{display:flex;flex-direction:column;align-items:flex-end;gap:5px;text-align:right}.gs-deger small.iyi{color:#17784a}.gs-deger small.kotu{color:#b3261e}
.olc-satir{display:grid;grid-template-columns:minmax(0,1fr) minmax(90px,220px) 48px;gap:6px 16px;align-items:center;padding:10px 0;border-top:1px solid #e3e5e8}.olc-satir b,.olc-satir small{display:block}.olc-satir small{color:#585c63;margin-top:2px}.olc-satir>span{text-align:right;font-weight:600}
@media (max-width:720px){.gs-satir{grid-template-columns:minmax(0,1fr) auto}.gs-ad{grid-column:1/-1}.puanlar{grid-template-columns:repeat(2,1fr)}.puanlar>.puan:last-child:nth-child(odd){grid-column:1/-1}.r-izgara{grid-template-columns:1fr}.olc-satir{grid-template-columns:minmax(0,1fr) 48px;gap:6px 12px}.olc-satir>div:first-child{grid-column:1/-1}}
.r-imza{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:18px;padding-top:12px;border-top:1px solid #e3e5e8;font-size:12.5px;color:#585c63}
.odak-imza{display:inline-flex;align-items:center;gap:6px;font:600 11px/1 system-ui,sans-serif;letter-spacing:.06em;color:#3a3e45}.odak-imza i{width:1px;height:11px;background:currentColor;opacity:.6}
.filigran{position:fixed;right:10px;bottom:8px;opacity:.45;pointer-events:none}
@media print{main{padding:0}}`;
  const ic = icerik(R, false).replace(/var\(--s1\)/g, '#257de0').replace(/var\(--s2\)/g, '#f47230').replace(/var\(--soft\)/g, '#585c63').replace(/var\(--acc\)/g, '#ff4f00');
  return `<!DOCTYPE html>\n<html lang="${VS.olayDili(R.vaka)}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="generator" content="ODAK ${esc(VS.SURUM)} (SDÜ AIARC)">\n<title>${esc(VS.t('Görüşme raporu'))}: ${esc(R.vaka.meta.ad)}</title>\n<style>${stil}</style>\n</head>\n<body><main>${ic}</main><div class="filigran" aria-hidden="true">${VS.filigran ? VS.filigran.html() : 'ODAK | AIARC'}</div></body>\n</html>\n`;
}
function raporJson(R) {
  return JSON.stringify(VS.raporNesnesi(R), null, 2);
}
VS.raporVeri = R => JSON.parse(raporJson(R));
/* Rapor gizliliği: sunucuya giden veri olayın gizlilik ayarına göre süzülür (sunucu da aynı süzmeyi uygular) */
VS.raporSuz = (r, gizlilik) => {
  r = r || {};
  if (gizlilik === 'ogrencide') return {olay: {ad: (r.olay || {}).ad || '', tur: (r.olay || {}).tur || ''}, tarih: r.tarih, sureSn: r.sureSn, gizlilik: 'ogrencide'};
  if (gizlilik === 'ozet') {
    const x = {};
    for (const k of ['olay', 'ogrenci', 'tarih', 'sureSn', 'puan', 'gorevler', 'uygulama', 'rehberlik', 'platform', 'sonuc', 'yaklasim']) if (k in r) x[k] = r[k];
    x.bilgiler = (r.bilgiler || []).map(b => ({baslik: b.baslik, acildi: b.acildi}));
    x.konular = (r.konular || []).map(k => ({ad: k.ad, konusuldu: k.konusuldu}));
    /* Ölçüt ve gösterge sonuçları görüşme metni ya da davranış ayrıntısı içermez; puansız olaylarda bunlar da gönderilmez */
    if ((r.olay || {}).degerlendirme !== 'yansitma') for (const k of ['olcutler', 'gostergeler']) if (Array.isArray(r[k]) && r[k].length) x[k] = r[k];
    x.gizlilik = 'ozet';
    return x;
  }
  return r;
};
$('#v-rapor').addEventListener('click', async e => {
  const b = e.target.closest('[data-r]');
  if (!b) return;
  const R = VS.st.sonRapor, k = b.dataset.r;
  if (k === 'oyna' || k === 'yeniden') { VS.modSec('oyna'); return; }
  if (k === 'tasarla') { VS.modSec('tasarla'); return; }
  if (!R) return;
  const ad = VS.t('Görüşme raporu') + ' - ' + dosyaAdi(R.vaka.meta.ad) + (R.ogrenci ? ' - ' + dosyaAdi(R.ogrenci) : '') + ' - ' + gunAdi(R.tarih);
  if (k === 'html') VS.indir(ad + '.html', raporHtml(R));
  if (k === 'json') VS.indir(ad + '.json', raporJson(R));
});
VS.dosyaAdi = dosyaAdi;
VS.gunAdi = gunAdi;
}
