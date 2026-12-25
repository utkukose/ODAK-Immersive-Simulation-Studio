/* ODAK: dışa aktarım ve yayımlama. Tek HTML dosyası (çevrim dışı), SCORM 1.2 paketi, web sitesi paketi,
   stüdyo dosyası ve yayımlama rehberi. Bağlantıyla paylaşım ODAK sunucusu üzerinden yapılır (paylas.js). */
{
const VS = globalThis.VS, $ = VS.$, $$ = VS.$$, esc = VS.esc;

/* ---------- ZIP yazıcı: CRC-32, tarayıcının sıkıştırma akışı varsa deflate, yoksa sıkıştırmasız ---------- */
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
async function sikistir(b) {
  if (typeof CompressionStream === 'undefined') return null;
  try {
    const akis = new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(akis).arrayBuffer());
  } catch (e) { return null; }
}
VS.zip = async dosyalar => {
  const enc = new TextEncoder(), parca = [], merkez = [];
  const d = new Date();
  const saat = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const gun = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  let ofs = 0;
  for (const f of dosyalar) {
    const ad = enc.encode(f.ad), ham = typeof f.veri === 'string' ? enc.encode(f.veri) : new Uint8Array(f.veri);
    const crc = crc32(ham);
    let veri = await sikistir(ham), yontem = 8;
    if (!veri || veri.length >= ham.length) { veri = ham; yontem = 0; }
    const y = new DataView(new ArrayBuffer(30));
    y.setUint32(0, 0x04034b50, true); y.setUint16(4, 20, true); y.setUint16(6, 0x0800, true); y.setUint16(8, yontem, true);
    y.setUint16(10, saat, true); y.setUint16(12, gun, true); y.setUint32(14, crc, true);
    y.setUint32(18, veri.length, true); y.setUint32(22, ham.length, true); y.setUint16(26, ad.length, true);
    parca.push(new Uint8Array(y.buffer), ad, veri);
    const m = new DataView(new ArrayBuffer(46));
    m.setUint32(0, 0x02014b50, true); m.setUint16(4, 20, true); m.setUint16(6, 20, true); m.setUint16(8, 0x0800, true); m.setUint16(10, yontem, true);
    m.setUint16(12, saat, true); m.setUint16(14, gun, true); m.setUint32(16, crc, true);
    m.setUint32(20, veri.length, true); m.setUint32(24, ham.length, true); m.setUint16(28, ad.length, true); m.setUint32(42, ofs, true);
    merkez.push(new Uint8Array(m.buffer), ad);
    ofs += 30 + ad.length + veri.length;
  }
  const mBoy = merkez.reduce((a, x) => a + x.length, 0);
  const s = new DataView(new ArrayBuffer(22));
  s.setUint32(0, 0x06054b50, true); s.setUint16(8, dosyalar.length, true); s.setUint16(10, dosyalar.length, true);
  s.setUint32(12, mBoy, true); s.setUint32(16, ofs, true);
  return new Blob([...parca, ...merkez, new Uint8Array(s.buffer)], {type: 'application/zip'});
};

/* ---------- Tek dosya: uygulama, olay, yazı tipleri, 3B varlıklar ve grafik motoru birlikte ---------- */
const ikiliUrl = (b, tur) => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(new Blob([b], {type: tur})); });
const yaziTipiGom = async stil => {
  const yollar = [...new Set([...stil.matchAll(/url\((assets\/fonts\/[^)]+\.woff2)\)/g)].map(m => m[1]))];
  for (const y of yollar) {
    try {
      const u = VS.gomuluUrl(y) || await ikiliUrl(await (await fetch(VS.varlikAdresi(y))).arrayBuffer(), 'font/woff2');
      stil = stil.split('url(' + y + ')').join('url(' + u + ')');
    } catch (e) { /* yazı tipi okunamazsa sistem yazı tipi kullanılır */ }
  }
  return stil;
};
/* Grafik motorunun metni: açık olan dosyada gömülüyse oradan, değilse yerel kopyadan okunur */
VS.motorMetni = async () => {
  const g = document.getElementById('gomulu-three');
  if (g && g.textContent.length > 100000) return g.textContent;
  try {
    const r = await fetch(VS.varlikAdresi(VS.dunya.PAKET));
    if (r.ok) { const t = await r.text(); if (t.length > 100000 && !/<\/script|<!--/i.test(t)) return t; }
  } catch (e) { /* motor gömülemezse dosya açılırken ağdan indirilir */ }
  return '';
};
const KUNYE = 'ODAK: Olay Deneyimleme ve Akıllı Kurgu Sistemi. Süleyman Demirel Üniversitesi Yapay Zekâ Uygulama ve Araştırma Merkezi (SDÜ AIARC / YAZEM). Geliştirici: Prof. Dr. Utku Kose.';
VS.KUNYE = KUNYE;
VS.disaAktar = async (ogrenci, sec = {}) => {
  const v = VS.st.vaka, dil = VS.olayDili(v);
  const json = JSON.stringify({vaka: v, ogrenci, paket: sec.paket || 'tek', gecme: sec.gecme ?? null, surum: VS.SURUM, tarih: Date.now()}).replace(/</g, '\\u003c');
  /* Öğrenci dosyasında sözlüğün yalnızca olayın dili ile İngilizce satırları kalır */
  const sozlukSuz = t => t.split('\n').filter(s => { const m = /^yukle\((?:S, A|IC, I), '(\w+)'/.exec(s); return !m || m[1] === dil || m[1] === 'en'; }).join('\n');
  const betikler = $$('script[data-vs]').map(s => '<script data-vs>' + (ogrenci && s.textContent.includes('VS.SOZLUK_ANAHTAR') ? sozlukSuz(s.textContent) : s.textContent) + '<' + '/script>').join('\n');
  const stil = await yaziTipiGom($('#ana-stil').textContent);
  const yollar = new Set(VS.dunya && VS.dunya.varlikDosyalari ? VS.dunya.varlikDosyalari(v) : []);
  if (!ogrenci) ['assets/ikonlar.json', 'assets/ikonlar.png', 'assets/plan.png', 'assets/doku/onizleme.webp'].forEach(y => yollar.add(y));
  /* ODAK imi her dosyada; tasarım dosyasında başlangıç ekranının logoları, sahneleri ve geliştirici portreleri de gömülür */
  yollar.add('assets/marka/odak-imza-koyu.webp'); yollar.add('assets/marka/odak-simge-64.png');
  if (!ogrenci) ['assets/marka/odak-imza.webp', 'assets/marka/odak-logo.webp', 'assets/marka/odak-logo-koyu.webp', 'assets/marka/aiarc.png', 'assets/marka/aiarc-koyu.png', 'assets/marka/sdu.png',
    'assets/ekip/utku-kose.webp', 'assets/ekip/enes-senol.webp'].concat(['danisma', 'acil', 'atolye', 'laboratuvar', 'poliklinik', 'ev', 'oryantasyon'].map(k => 'assets/sahne/' + k + '.webp')).forEach(y => yollar.add(y));
  const turler = {glb: 'model/gltf-binary', json: 'application/json', png: 'image/png', webp: 'image/webp'};
  const varliklar = {};
  for (const y of yollar) {
    try {
      const u = VS.gomuluUrl(y);
      if (u) { varliklar[y] = u; continue; }
      const r = await fetch(VS.varlikAdresi(y));
      if (!r.ok) continue;
      varliklar[y] = await ikiliUrl(await r.arrayBuffer(), turler[y.split('.').pop()] || 'application/octet-stream');
    } catch (e) { /* okunamayan varlık atlanır */ }
  }
  const motor = sec.motorsuz ? '' : await VS.motorMetni();
  VS.st.sonDisa = {motor: !!motor};
  const harita = document.querySelector('script[type=importmap]');
  return '<!DOCTYPE html>\n<!-- ' + KUNYE + ' Sürüm ' + VS.SURUM + '. -->\n<html lang="' + dil + '">\n<head>\n<meta charset="utf-8">\n'
    + '<meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover">\n'
    + '<meta name="generator" content="ODAK ' + esc(VS.SURUM) + ' (SDÜ AIARC)">\n'
    + (harita ? '<script type="importmap">' + harita.textContent + '<' + '/script>\n' : '')
    + '<title>' + esc(v.meta.ad) + ' - ODAK</title>\n'
    + '<style id="ana-stil">' + stil + '</style>\n</head>\n<body>\n' + VS.ilkUyg + '\n'
    + (motor ? '<script type="text/plain" id="gomulu-three">' + motor + '<' + '/script>\n' : '')
    + '<script type="application/json" id="gomulu-vaka">' + json + '<' + '/script>\n'
    + '<script type="application/json" id="gomulu-varliklar">' + JSON.stringify(varliklar) + '<' + '/script>\n' + betikler + '\n</body>\n</html>\n';
};

/* ---------- SCORM 1.2 ---------- */
const xml = s => String(s ?? '').replace(/[<>&"']/g, c => ({'<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;'}[c]));
VS.scormManifest = (baslik, gecme) => {
  const kimlik = 'ODAK-' + Date.now().toString(36).toUpperCase();
  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${kimlik}" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ODAK_ORG">
    <organization identifier="ODAK_ORG">
      <title>${xml(baslik)}</title>
      <item identifier="ODAK_OGE" identifierref="ODAK_KAYNAK" isvisible="true">
        <title>${xml(baslik)}</title>${gecme != null ? `\n        <adlcp:masteryscore>${Number(gecme)}</adlcp:masteryscore>` : ''}
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="ODAK_KAYNAK" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html"/>
    </resource>
  </resources>
</manifest>
`;
};
const OKU_TR = (ad, tur) => `ODAK olay paketi: ${ad}
${'='.repeat(Math.min(72, 18 + ad.length))}

Bu paket ODAK (Olay Deneyimleme ve Akıllı Kurgu Sistemi) ile hazırlanmıştır.
index.html dosyası olayın bütün bileşenlerini içerir: uygulama, 3B grafik motoru,
modeller ve yazı tipleri. Dosya internet bağlantısı olmadan da açılır.
${tur === 'scorm' ? `
Öğrenme yönetim sistemine yükleme
---------------------------------
Bu .zip dosyasını açmadan, olduğu gibi yükleyiniz.

Moodle: Ders sayfasında düzenlemeyi açınız. "Etkinlik ya da kaynak ekle" > "SCORM paketi"
yolunu izleyiniz ve bu .zip dosyasını "Paket dosyası" alanına bırakınız. Not ayarlarında
notlandırma yöntemini seçip kaydediniz.

Canvas: SCORM paketleri kurumun etkinleştirdiği SCORM aracıyla yüklenir. Ders menüsündeki
SCORM bölümünden paketi yükleyip puanlı ödev olarak içe aktarınız. Bölüm görünmüyorsa
Canvas yöneticinize başvurunuz.

Blackboard Learn: İçerik alanında "Oluştur" > "İçerik Paketi (SCORM)" yolunu izleyiniz.
Ultra görünümünde paketi "Yükle" ile eklemeniz yeterlidir.

Paket, öğrenme yönetim sistemine tamamlanma durumunu, süreyi ve (olay puanlıysa) puanı
iletir. Görüşme dökümü öğrencinin tarayıcısında kalır ve sisteme gönderilmez.
` : `
Web sitesinde yayımlama
-----------------------
index.html dosyasını bir web sunucusuna yüklemeniz yeterlidir; başka dosya gerekmez.

Üniversite web alanı: Dosyayı kişisel ya da birim web alanınıza yükleyip adresini
öğrencilerle paylaşınız.

GitHub Pages: Yeni bir depo oluşturup index.html dosyasını yükleyiniz. Settings > Pages
bölümünde kaynak olarak ana dalı ve kök klasörü seçiniz. Birkaç dakika sonra olay
https://kullaniciadi.github.io/depoadi/ adresinden açılır.

Öğrenme yönetim sistemi: index.html dosyası "Dosya" kaynağı olarak da yüklenebilir.
Puanın not defterine aktarılması gerekiyorsa ODAK'tan SCORM paketi alınız.

Görüşme dökümü ve rapor öğrencinin tarayıcısında kalır; hiçbir sunucuya gönderilmez.
`}
SDÜ Yapay Zekâ Uygulama ve Araştırma Merkezi (AIARC / YAZEM)
Geliştirici: Prof. Dr. Utku Kose
`;
const OKU_EN = (ad, tur) => `ODAK scenario package: ${ad}
${'='.repeat(Math.min(72, 24 + ad.length))}

This package was created with ODAK (Olay Deneyimleme ve Akıllı Kurgu Sistemi,
Event Experience and Intelligent Scenario System). index.html contains every part of
the scenario: the application, the 3D graphics engine, models and fonts. It also opens
without an internet connection.
${tur === 'scorm' ? `
Uploading to a learning management system
-----------------------------------------
Upload this .zip file as it is, without extracting it.

Moodle: Turn editing on, choose "Add an activity or resource" > "SCORM package" and drop
this .zip file into "Package file". Choose a grading method and save.

Canvas: SCORM packages are uploaded through the SCORM tool enabled by the institution.
Open SCORM in the course navigation, upload the package and import it as a graded
assignment. If SCORM is not listed, contact your Canvas administrator.

Blackboard Learn: In a content area choose "Build Content" > "Content Package (SCORM)".
In the Ultra course view, uploading the package is enough.

The package reports completion status, time and (for scored scenarios) the score to the
learning management system. The conversation transcript stays in the student's browser.
` : `
Publishing on a website
-----------------------
Upload index.html to any web server; no other file is needed.

University web space: Upload the file to your personal or department web space and share
its address with students.

GitHub Pages: Create a repository and upload index.html. In Settings > Pages, select the
main branch and the root folder as the source. After a few minutes the scenario opens at
https://username.github.io/repository/.

Learning management system: index.html can also be uploaded as a "File" resource. If the
score must reach the gradebook, export a SCORM package from ODAK instead.

The transcript and the report stay in the student's browser and are not sent anywhere.
`}
Süleyman Demirel University, Artificial Intelligence Application and Research Center
(SDÜ AIARC / YAZEM). Developer: Prof. Dr. Utku Kose
`;
VS.paketHazirla = async (tur, gecme) => {
  const v = VS.st.vaka, ad = v.meta.ad || 'ODAK';
  const html = await VS.disaAktar(true, {paket: tur, gecme});
  const dosyalar = [{ad: 'index.html', veri: html}];
  if (tur === 'scorm') dosyalar.unshift({ad: 'imsmanifest.xml', veri: VS.scormManifest(ad, gecme)});
  dosyalar.push({ad: 'OKU-BENI.txt', veri: OKU_TR(ad, tur)}, {ad: 'README.txt', veri: OKU_EN(ad, tur)});
  return VS.zip(dosyalar);
};

/* ---------- Dışa aktarma ve yayımlama penceresi ---------- */
const SECENEK = [
  {k: 'tek', ad: 'Öğrenci dosyası', uzanti: '.html', ac: 'Tek dosya. 3B motor, modeller ve yazı tipleri dosyanın içindedir; internet bağlantısı olmadan açılır. E-posta, Teams ya da Google Classroom ile gönderilebilir, öğrenme yönetim sistemine dosya olarak yüklenebilir.', onerilen: true},
  {k: 'scorm', ad: 'SCORM 1.2 paketi', uzanti: '.zip', ac: 'Moodle, Canvas ve Blackboard gibi sistemlere etkinlik olarak eklenir. Tamamlanma durumu, süre ve puan not defterine aktarılır.'},
  {k: 'web', ad: 'Web sitesi paketi', uzanti: '.zip', ac: 'index.html ve yayımlama yönergesinden oluşur. Üniversitenin web alanına ya da GitHub Pages\'e yüklenir; öğrencilere bağlantı verilir.'},
  {k: 'studyo', ad: 'Stüdyo dosyası', uzanti: '.html', ac: 'Düzenlenebilir tek dosya. Olayı tasarımıyla birlikte başka bir öğretim elemanına iletmek için kullanılır.'},
  {k: 'json', ad: 'Olay dosyası', uzanti: '.json', ac: 'Yalnızca olay verisi. ODAK\'ta yeniden açmak ya da yedeklemek için kullanılır.'},
  {k: 'baglanti', ad: 'Bağlantıyla paylaş', uzanti: '', ac: 'ODAK sunucusundan bir bağlantı oluşturur. Gizli bağlantıyı yalnızca eklediğiniz kişiler ve ders öğrencileri açar; açık bağlantıyı bağlantıya sahip olan herkes açar.'}
];
const REHBER = [
  ['E-posta, Teams ya da Google Classroom', 'Öğrenci dosyasını ek olarak gönderiniz ya da paylaşılan klasöre koyunuz. Öğrenci dosyayı indirip çift tıklayarak tarayıcıda açar. Telefonda dosya, Dosyalar uygulamasından tarayıcıyla açılır.'],
  ['Moodle', 'SCORM paketini alınız. Ders sayfasında düzenlemeyi açınız, "Etkinlik ya da kaynak ekle" ve ardından "SCORM paketi" seçeneğini seçiniz. Paketi açmadan "Paket dosyası" alanına bırakınız; not ayarlarında notlandırma yöntemini belirleyip kaydediniz. Puan ve tamamlanma not defterine kendiliğinden aktarılır.'],
  ['Canvas', 'SCORM paketleri kurumun etkinleştirdiği SCORM aracıyla yüklenir. Ders menüsündeki SCORM bölümünden paketi yükleyiniz ve puanlı ödev olarak içe aktarınız. Bölüm görünmüyorsa Canvas yöneticinize başvurunuz. Puan aktarımı gerekmiyorsa öğrenci dosyasını "Dosyalar" bölümüne de yükleyebilirsiniz.'],
  ['Blackboard Learn', 'İçerik alanında "Oluştur" ve ardından "İçerik Paketi (SCORM)" yolunu izleyiniz. Ultra görünümünde paketi "Yükle" ile eklemeniz yeterlidir. Not merkezi sütununu açmak için puanlamayı etkinleştiriniz.'],
  ['Web sitesi ve GitHub Pages', 'Web sitesi paketini açınız ve index.html dosyasını üniversitenizin web alanına yükleyiniz. GitHub Pages için yeni bir depoya index.html dosyasını yükleyip Settings > Pages bölümünde ana dalı ve kök klasörü seçiniz. Olay birkaç dakika sonra https://kullaniciadi.github.io/depoadi/ adresinden açılır.'],
  ['ODAK sunucusu', 'Sunucuda oturum açtığınızda olayı bağlantıyla paylaşabilir, bir derse ödev olarak verebilir ya da yönetici onayıyla açık kataloğa ekleyebilirsiniz. Sunucu üzerinden paylaşılan olaylarda sonuçlar Derslerim panelinde izlenir.'],
  ['Öğrenci verisinin gizliliği', 'Tek dosyada ve web sitesi paketinde görüşme dökümü ve rapor yalnızca öğrencinin tarayıcısında kalır; dışarıya veri gönderilmez. SCORM paketi öğrenme yönetim sistemine yalnızca tamamlanma durumunu, süreyi ve puanı iletir. Olayın gizlilik ayarı "Rapor öğrencide kalır" ise puan da gönderilmez.']
];
const IK = {
  tek: '<path d="M3 9l9-4.5L21 9l-9 4.5z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/>',
  scorm: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  web: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>',
  studyo: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 10h10v10.5M13.5 14.5h7"/>',
  json: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  baglanti: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
};
const sunucuVar = () => !!(VS.sunucu && VS.sunucu.ogretimMi && VS.sunucu.ogretimMi());
const boyutYaz = n => n > 1048576 ? VS.sayiYaz(n / 1048576, 1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';

VS.disariAc = async (ilk = 'tek') => {
  const v = VS.st.vaka, ad = VS.dosyaAdi(v.meta.ad), puanli = (v.meta.degerlendirme || 'puanli') !== 'yansitma';
  const kap = document.createElement('div');
  kap.className = 'dsa';
  const sv = sunucuVar();
  kap.innerHTML = `<p class="not" style="margin-top:0">Olayı öğrencilere ulaştırmanın yolunu seçiniz. Öğrenci dosyası ve paketler olayın bütün bileşenlerini içerir; internet bağlantısı olmadan açılır.</p>
    <div class="dsa-liste" role="radiogroup" aria-label="Dışa aktarma biçimi">${SECENEK.map(o => {
      const kapali = o.k === 'baglanti' && !sv;
      return `<label class="dsa-sec${kapali ? ' kapali' : ''}"><input type="radio" name="dsa" value="${o.k}"${o.k === ilk ? ' checked' : ''}${kapali ? ' disabled' : ''}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[o.k]}</svg>
        <span><b>${esc(o.ad)}${o.uzanti ? ` <small>${o.uzanti}</small>` : ''}${o.onerilen ? ' <i class="rozet acc duz">Önerilen</i>' : ''}</b><span>${esc(o.ac)}${kapali ? ' <em>ODAK sunucusunda öğretim elemanı olarak oturum açıldığında kullanılabilir.</em>' : ''}</span></span></label>`
        + (o.k === 'scorm' ? `<div class="dsa-scorm" hidden>
      <label class="alan"><span>Geçme puanı (isteğe bağlı)</span><input type="number" min="0" max="100" step="1" id="dsa-gecme" placeholder="Boş bırakılırsa yalnızca tamamlandı bilgisi gönderilir"${puanli ? '' : ' disabled'}></label>
      ${puanli ? '<p class="not">Puan geçme puanına ulaşırsa öğrenme yönetim sistemine "geçti", ulaşmazsa "kaldı" bilgisi gider.</p>' : '<p class="not">Bu olay puansız (yansıtma özeti) olduğu için öğrenme yönetim sistemine yalnızca tamamlanma bilgisi gönderilir.</p>'}
    </div>` : '');
    }).join('')}</div>
    <details class="dsa-rehber"><summary>Yayımlama rehberi</summary>${REHBER.map(([b, m]) => `<details><summary>${esc(b)}</summary><p>${esc(m)}</p></details>`).join('')}</details>`;
  const sk = () => (kap.querySelector('input[name=dsa]:checked') || {}).value || 'tek';
  const goster = () => {
    kap.querySelector('.dsa-scorm').hidden = sk() !== 'scorm';
    const d = $('#modal-dugme') && $('#modal-dugme').lastElementChild;
    if (d) d.textContent = sk() === 'baglanti' ? 'Paylaşım ayarlarını aç' : 'İndir';
  };
  kap.addEventListener('change', goster);
  setTimeout(goster, 0);
  let secim = null, gecme = null;
  const t = await VS.modal({baslik: 'Dışa aktar ve yayımla', govde: kap, genis: true, dugmeler: [{ad: 'Vazgeç'}, {ad: 'İndir', tur: 'ana', fn: () => {
    secim = sk();
    const g = kap.querySelector('#dsa-gecme');
    if (secim === 'scorm' && g && g.value !== '' && !g.disabled) {
      const n = Math.round(Number(g.value));
      if (!(n >= 0 && n <= 100)) { VS.tost('Geçme puanı 0 ile 100 arasında olmalıdır.'); return false; }
      gecme = n;
    }
  }}]});
  if (t !== 1 || !secim) return;
  await VS.disariYap(secim, {gecme, ad});
};
VS.disariYap = async (secim, {gecme = null, ad} = {}) => {
  const v = VS.st.vaka;
  ad = ad || VS.dosyaAdi(v.meta.ad);
  try {
    if (secim === 'json') { await VS.indir(ad + '.json', JSON.stringify(v)); return; }
    if (secim === 'baglanti') { if (VS.paylasimAc) VS.paylasimAc(); return; }
    VS.tost('Dosya hazırlanmaktadır. 3B motor ve varlıklar dosyaya eklenmektedir.', 2600);
    let veri, dosya;
    if (secim === 'tek' || secim === 'studyo') {
      veri = await VS.disaAktar(secim === 'tek');
      dosya = (secim === 'tek' ? ad + ' - öğrenci' : ad + ' - stüdyo') + ' v' + VS.SURUM + '.html';
    } else {
      veri = await VS.paketHazirla(secim, gecme);
      dosya = ad + (secim === 'scorm' ? ' - SCORM' : ' - web') + ' v' + VS.SURUM + '.zip';
    }
    const boy = typeof veri === 'string' ? new Blob([veri]).size : veri.size;
    const ok = await VS.indir(dosya, veri);
    if (ok) VS.tost(VS.t('{d} hazırlandı ({b}).', {d: dosya, b: boyutYaz(boy)}) + (VS.st.sonDisa && !VS.st.sonDisa.motor ? ' ' + VS.t('3B motor dosyaya eklenemedi; dosya açılırken internet bağlantısı gerekir.') : ''), 5200);
  } catch (e) {
    console.error(e);
    VS.modal({baslik: 'Dosya hazırlanamadı', govde: '<p>' + esc(e.message || 'Beklenmeyen bir sorun oluştu.') + '</p>'});
  }
};

/* ---------- SCORM çalışma zamanı: paket bir öğrenme yönetim sisteminde açıldığında ---------- */
const SC = VS.scorm = {etkin: false, api: null, t0: Date.now(), bitti: false};
const apiBul = w => {
  for (let n = 0; w && n < 12; n++) {
    try { if (w.API && typeof w.API.LMSInitialize === 'function') return w.API; } catch (e) { return null; }
    try { if (w.parent === w) break; w = w.parent; } catch (e) { return null; }
  }
  return null;
};
const sureYaz = ms => {
  const s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sn = s % 60;
  return String(h).padStart(4, '0') + ':' + String(m).padStart(2, '0') + ':' + String(sn).padStart(2, '0') + '.00';
};
const yaz = (k, d) => { try { const r = SC.api.LMSSetValue(k, String(d)); return r === 'true' || r === true; } catch (e) { return false; } };
SC.bagla = () => {
  SC.api = apiBul(window) || (window.opener ? apiBul(window.opener) : null);
  if (!SC.api) return false;
  try { if (String(SC.api.LMSInitialize('')) !== 'true') { SC.api = null; return false; } } catch (e) { SC.api = null; return false; }
  SC.etkin = true; SC.t0 = Date.now();
  let st = '';
  try { st = SC.api.LMSGetValue('cmi.core.lesson_status'); } catch (e) { st = ''; }
  if (!st || st === 'not attempted') { yaz('cmi.core.lesson_status', 'incomplete'); try { SC.api.LMSCommit(''); } catch (e) { /* sistem kaydı daha sonra alır */ } }
  addEventListener('pagehide', SC.kapat);
  addEventListener('beforeunload', SC.kapat);
  return true;
};
/* Öğrenme yönetim sistemindeki ad "Soyad, Ad" biçimindedir */
SC.ad = () => {
  if (!SC.api) return '';
  try { const a = String(SC.api.LMSGetValue('cmi.core.student_name') || '').trim(); return a.includes(',') ? a.split(',').map(x => x.trim()).reverse().join(' ').trim() : a; } catch (e) { return ''; }
};
SC.bitir = R => {
  if (!SC.etkin || !SC.api || !R) return;
  const m = (R.vaka && R.vaka.meta) || {}, p = R.r && R.r.puan && R.r.puan.toplam;
  const gecme = SC.gecme;
  const puanVer = m.gizlilik !== 'ogrencide' && p != null && (m.degerlendirme || 'puanli') !== 'yansitma';
  if (puanVer) { yaz('cmi.core.score.min', 0); yaz('cmi.core.score.max', 100); yaz('cmi.core.score.raw', Math.max(0, Math.min(100, Math.round(p)))); }
  yaz('cmi.core.lesson_status', puanVer && gecme != null ? (p >= gecme ? 'passed' : 'failed') : 'completed');
  yaz('cmi.core.session_time', sureYaz(Date.now() - SC.t0));
  try { SC.api.LMSCommit(''); } catch (e) { /* sistem kaydı daha sonra alır */ }
  SC.bitti = true;
};
SC.kapat = () => {
  if (!SC.etkin || !SC.api) return;
  if (!SC.bitti) yaz('cmi.core.session_time', sureYaz(Date.now() - SC.t0));
  try { SC.api.LMSCommit(''); SC.api.LMSFinish(''); } catch (e) { /* pencere kapanırken hata yok sayılır */ }
  SC.etkin = false;
};
}
