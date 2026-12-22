/* ODAK: bağlantıyla paylaşım. Gizli bağlantıyı yalnızca eklenen kişiler ve seçilen derslerin öğrencileri giriş yaparak açar;
   açık bağlantıyı bağlantıya sahip olan herkes hesap gerekmeden açar. Bağlantı paylaşıldığı andaki sürümü gösterir. */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const S = VS.sunucu;
const MOD = [
  ['kapali', 'Paylaşım kapalı', 'Bağlantı yoktur; olay yalnızca sizde görünür.'],
  ['gizli', 'Gizli', 'Yalnızca eklediğiniz e-posta adresleri ve seçtiğiniz derslerin öğrencileri giriş yaparak açabilir.'],
  ['herkes', 'Bağlantıya sahip olan herkes', 'Hesap gerekmez. Giriş yapmadan oynayanların sonuçları ad olmadan sayılır; giriş yapanların sonuçları adıyla kaydedilir.']
];
const IK = {
  kapali: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  gizli: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 8.5h5M18.5 6v5"/>',
  herkes: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>'
};
const tarihGun = t => { if (!t) return ''; const d = new Date(t * 1000); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
VS.paylasimAdresi = j => (S && S.tanitim ? 'https://odak.sdu.edu.tr/' : location.origin + location.pathname) + '#o=' + j;

VS.paylasimAc = async oid => {
  if (!S || !S.ogretimMi()) {
    VS.modal({baslik: 'Bağlantıyla paylaşım', govde: '<p>Bağlantıyla paylaşım ODAK sunucusu üzerinden yapılır. Sunucuda öğretim elemanı olarak oturum açtıktan sonra bu seçeneği kullanabilirsiniz. Sunucu olmadan paylaşmak için Dosya menüsündeki "Dışa aktar ve yayımla" seçeneğini kullanınız.</p>'});
    return;
  }
  if (!oid) {
    const k = VS.st.sunucuKayit, V = VS.st.vaka;
    if (!(k && V && k.kimlik === V.kimlik)) {
      const t = await VS.modal({baslik: 'Önce sunucuya kaydediniz', govde: '<p>Bağlantı, sunucuda kayıtlı olaydan oluşturulur. Açık olay şu anda yalnızca bu tarayıcıda saklanmaktadır.</p>',
        dugmeler: [{ad: 'Vazgeç'}, {ad: 'Kaydet ve devam et', tur: 'ana'}]});
      if (t !== 1 || !await S.kaydet(false)) return;
    } else await S.kaydet(true);
    oid = VS.st.sunucuKayit && VS.st.sunucuKayit.id;
    if (!oid) return;
  }
  let d;
  try { d = await S.api('GET', 'api/olaylar/' + oid + '/paylasim'); } catch (e) { VS.tost(e.message, 5200); return; }
  const kap = document.createElement('div');
  kap.className = 'pyl';
  let secim = d.mod, bayrak = [];
  const ciz = () => {
    const acik = d.mod !== 'kapali', adres = acik ? VS.paylasimAdresi(d.jeton) : '';
    const kisiler = (d.kisiler || []).join('\n');
    kap.innerHTML = `<p class="not" style="margin-top:0">${esc(d.baslik || (VS.st.vaka && VS.st.vaka.meta.ad) || '')}</p>
      <div class="pyl-mod" role="radiogroup" aria-label="Paylaşım biçimi">${MOD.map(([k, ad, ac]) => {
        const kapali = k === 'herkes' && !d.herkese_acik_izin;
        return `<label class="dsa-sec${kapali ? ' kapali' : ''}"><input type="radio" name="pyl" value="${k}"${k === secim ? ' checked' : ''}${kapali ? ' disabled' : ''}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[k]}</svg>
          <span><b>${esc(ad)}${k === d.mod && acik ? ' <i class="rozet iyi duz">Etkin</i>' : ''}</b><span>${esc(ac)}${kapali ? ' <em>Yönetici bu seçeneği kapatmıştır.</em>' : ''}</span></span></label>`;
      }).join('')}</div>
      <div class="pyl-ayar" ${secim === 'kapali' ? 'hidden' : ''}>
        <div class="pyl-gizli" ${secim === 'gizli' ? '' : 'hidden'}>
          <label class="alan"><span>Kişiler (her satıra bir e-posta adresi)</span><textarea id="pyl-kisiler" rows="3" placeholder="ad.soyad@ogr.sdu.edu.tr">${esc(kisiler)}</textarea></label>
          ${(d.derslerim || []).length ? `<div class="alan" style="margin-top:10px"><span>Ders öğrencileri</span><div class="pyl-dersler">${d.derslerim.map(x => `<label><input type="checkbox" value="${x.id}"${(d.dersler || []).includes(x.id) ? ' checked' : ''}>${esc(x.ad)}${x.donem ? ' <span class="not">(' + esc(x.donem) + ')</span>' : ''}</label>`).join('')}</div></div>` : '<p class="not">Derslerim bölümünde ders oluşturduğunuzda ders öğrencilerine de paylaşabilirsiniz.</p>'}
        </div>
        <label class="alan"><span>Son geçerlilik tarihi (isteğe bağlı)</span><input type="date" id="pyl-bitis" value="${tarihGun(d.bitis)}"></label>
        <div class="dugme-sira" style="justify-content:flex-start;margin:0"><button type="button" class="d ana" data-pyl="kaydet">${acik ? 'Paylaşım ayarlarını kaydet' : 'Bağlantı oluştur'}</button></div>
      </div>
      ${acik ? `<div class="alan"><span>Paylaşım bağlantısı${d.suresi_doldu ? ' (süresi dolmuş)' : ''}</span>
        <div class="pyl-baglanti"><input id="pyl-adres" readonly value="${esc(adres)}" aria-label="Paylaşım bağlantısı"><button type="button" class="d" data-pyl="kopyala">Kopyala</button></div></div>
        ${S.tanitim ? '<p class="not">Tanıtım kipinde bağlantı gerçek bir adrese gitmez.</p>' : ''}
        ${d.olay_surum < d.olay_surum_guncel ? `<p class="pyl-uyari">Olayda paylaşımdan sonra değişiklik yapıldı. Bağlantı, paylaştığınız andaki sürümü açar.</p>` : '<p class="not">Bağlantı olayın paylaştığınız andaki sürümünü açar. Sonradan yaptığınız değişiklikler, sürümü güncelleyene kadar bağlantıya yansımaz.</p>'}
        <div class="pyl-say"><span>Açılma: <b>${d.acilma || 0}</b></span><span>Tamamlanan: <b>${d.tamamlanan || 0}</b></span><span>Kişi: <b>${d.kisi || 0}</b></span><span>Adsız: <b>${d.anonim || 0}</b></span></div>
        ${bayrak.length ? `<div class="pyl-uyari"><b>Gerçek kişisel veri olabilecek ifadeler bulundu.</b> Bağlantıya sahip olan herkes olayı açabileceği için bunları kaldırmanız önerilir: ${bayrak.map(esc).join('; ')}</div>` : ''}
        <div class="pyl-dugmeler">${d.olay_surum < d.olay_surum_guncel ? '<button type="button" class="d" data-pyl="surum">Paylaşılan sürümü güncelle</button>' : ''}<button type="button" class="d" data-pyl="sonuc">Sonuçları gör</button><button type="button" class="d" data-pyl="yenile">Bağlantıyı yenile</button></div>` : ''}`;
  };
  const kisilerOku = () => ($('#pyl-kisiler', kap) ? $('#pyl-kisiler', kap).value : '').split(/[\s,;]+/).map(x => x.trim()).filter(Boolean);
  const derslerOku = () => [...kap.querySelectorAll('.pyl-dersler input:checked')].map(x => Number(x.value));
  const bitisOku = () => { const v = $('#pyl-bitis', kap) && $('#pyl-bitis', kap).value; if (!v) return null; const t = new Date(v + 'T23:59:00'); return Math.floor(t.getTime() / 1000); };
  kap.addEventListener('change', e => {
    if (e.target.name !== 'pyl') return;
    const kisiler = kisilerOku(), dersler = derslerOku();
    secim = e.target.value;
    if (secim === 'kapali' && d.mod !== 'kapali') {
      VS.onay('Paylaşım kapatılsın mı?', 'Bağlantı çalışmayı durdurur. Daha önce kaydedilen sonuçlar korunur.', 'Paylaşımı kapat', 'tehlike').then(async ok => {
        if (ok) { try { await S.api('DELETE', 'api/olaylar/' + oid + '/paylasim'); d = Object.assign(d, {mod: 'kapali'}); VS.tost('Paylaşım kapatıldı.'); } catch (x) { VS.tost(x.message, 5200); } }
        else secim = d.mod;
        VS.paylasimGoster();
      });
      return;
    }
    d.kisiler = kisiler; d.dersler = dersler;
    ciz();
  });
  kap.addEventListener('click', async e => {
    const b = e.target.closest('[data-pyl]');
    if (!b) return;
    const k = b.dataset.pyl;
    try {
      if (k === 'kopyala') {
        const a = $('#pyl-adres', kap);
        try { await navigator.clipboard.writeText(a.value); VS.tost('Bağlantı kopyalandı.'); } catch (x) { a.select(); VS.tost('Bağlantıyı seçip kopyalayınız.'); }
      } else if (k === 'kaydet') {
        b.disabled = true;
        const r = await S.api('PUT', 'api/olaylar/' + oid + '/paylasim', {mod: secim, kisiler: secim === 'gizli' ? kisilerOku() : d.kisiler || [], dersler: secim === 'gizli' ? derslerOku() : d.dersler || [], bitis: bitisOku()});
        bayrak = r.bayrak || [];
        d = Object.assign(d, r);
        VS.tost(secim === 'herkes' ? 'Bağlantı hazır. Bağlantıya sahip olan herkes olayı açabilir.' : 'Bağlantı hazır. Yalnızca izin verdiğiniz kişiler açabilir.', 4200);
        ciz();
      } else if (k === 'surum') {
        const r = await S.api('PUT', 'api/olaylar/' + oid + '/paylasim', {mod: d.mod, kisiler: d.kisiler || [], dersler: d.dersler || [], bitis: d.bitis || null, surum_guncelle: true});
        bayrak = r.bayrak || [];
        d = Object.assign(d, r);
        VS.tost('Bağlantı artık olayın güncel sürümünü açıyor.');
        ciz();
      } else if (k === 'yenile') {
        if (!await VS.onay('Bağlantı yenilensin mi?', 'Yeni bir bağlantı oluşturulur ve eski bağlantı çalışmayı durdurur. Yeni bağlantıyı öğrencilerle yeniden paylaşmanız gerekir.', 'Bağlantıyı yenile')) { VS.paylasimGoster(); return; }
        d = Object.assign(d, await S.api('POST', 'api/olaylar/' + oid + '/paylasim/yenile', {}));
        VS.tost('Bağlantı yenilendi; eski bağlantı artık çalışmaz.');
        VS.paylasimGoster();
      } else if (k === 'sonuc') {
        await VS.paylasimSonuclari(oid);
        VS.paylasimGoster();
      }
    } catch (x) { VS.tost(x.message, 5200); b.disabled = false; }
  });
  VS.paylasimGoster = () => { ciz(); VS.modal({baslik: 'Bağlantıyla paylaş', govde: kap, genis: true, dugmeler: [{ad: 'Kapat', tur: 'ana'}]}); };
  VS.paylasimGoster();
};

VS.paylasimSonuclari = async oid => {
  const d = await S.api('GET', 'api/olaylar/' + oid + '/paylasim-sonuclar');
  const g = d.olay.gizlilik;
  const satir = (d.satirlar || []).map(x => `<tr><td>${esc(x.ad || x.eposta || '')}</td><td>${x.puan == null ? '' : x.puan}</td><td>${x.sure ? Math.round(x.sure / 60) + ' dk' : ''}</td><td>${esc(VS.tarihYaz(x.olusturma * 1000))}</td></tr>`).join('');
  const cz = g !== 'ogrencide' && (d.satirlar || []).length >= 2 && VS.analiz ? VS.analiz.html(VS.analiz.cozumle(d.satirlar.map(x => ({rapor: x.rapor || {}, ogrenci: x.ad, puan: x.puan, platform: x.platform, zaman: x.olusturma})))) : '';
  await VS.modal({baslik: VS.t('{b}: bağlantı sonuçları', {b: d.olay.baslik}), genis: true, govde: `<div class="olcu"><div><b>${d.deneme}</b><span>tamamlanma</span></div><div><b>${d.ogrenci}</b><span>kişi</span></div><div><b>${d.anonim || 0}</b><span>adsız</span></div><div><b>${d.ortalama == null ? '–' : VS.sayiYaz(d.ortalama, 1, 0)}</b><span>ortalama puan</span></div></div>
    <p class="not">${esc(VS.GIZLILIK[g] || '')}. Adsız denemelerde yalnızca puan, süre ve cihaz türü saklanır.</p>
    ${g === 'ogrencide' ? '' : satir ? `<div class="pn-tablo"><table><thead><tr><th>Kişi</th><th>Puan</th><th>Süre</th><th>Tarih</th></tr></thead><tbody>${satir}</tbody></table></div>` : '<p class="not">Giriş yaparak tamamlanan deneme henüz yok.</p>'}
    ${cz ? `<details class="az-kaynak" style="margin-top:12px"><summary>Çözümleme</summary>${cz}</details>` : ''}`,
    dugmeler: [{ad: 'Kapat', tur: 'ana'}]});
};

/* ---------- Bağlantının açılması: adres #o=jeton biçimindedir ---------- */
const jetonAl = () => { const m = /[#&]o=([A-Za-z0-9_-]{16,64})/.exec(location.hash || ''); return m ? m[1] : null; };
/* Paylaşılan olay açılamazsa ileti, kullanıcının seçtiği arayüz dilinde; seçim yoksa tarayıcının dilinde gösterilir */
const tarayiciDili = () => {
  try { const k = localStorage.getItem('odak-arayuz-dili'); if (VS.DILLER[k]) return k; } catch (e) { /* saklama kapalıysa tarayıcı dili kullanılır */ }
  const l = String(navigator.language || 'en').toLowerCase().slice(0, 2);
  return VS.DILLER[l] ? l : 'en';
};
const HATA = {
  401: 'Bu olayı açmak için giriş yapmanız gerekir.',
  403: 'Bu olay sizinle paylaşılmamış. Paylaşan öğretim elemanından erişim isteyiniz.',
  404: 'Bağlantı geçersiz ya da paylaşım kapatılmış.',
  410: 'Bu paylaşım bağlantısının süresi dolmuştur.',
  429: 'Çok fazla istek gönderildi. Biraz sonra yeniden deneyiniz.'
};
VS.paylasimBaglantisi = async jeton => {
  jeton = jeton || jetonAl();
  if (!jeton || VS.st.paylasim) return;
  if (!S.var && !S.tanitim) {
    VS.dilAyarla(tarayiciDili());
    VS.modal({baslik: VS.t('Bağlantı açılamadı'), govde: '<p>' + esc(VS.t('Bu bağlantı ODAK sunucusu üzerinden açılır. Sunucuya ulaşılamadı.')) + '</p>'});
    return;
  }
  try {
    const d = await S.api('GET', 'api/p/' + jeton);
    VS.st.paylasim = {jeton, baslik: d.baslik, mod: d.mod, yazar: d.yazar || ''};
    VS.st.odev = null; VS.st.acikOlay = null;
    if (S.ben && S.ben.ad) VS.st.ogrenciAdi = S.ben.ad;
    VS.vakaKur(d.veri, false);
    VS.ogrenciKipi();
  } catch (e) {
    VS.dilAyarla(tarayiciDili());
    if (e.kod === 401) {
      VS.st.bekleyenPaylasim = jeton;
      VS.tost(VS.t(HATA[401]), 5200);
      S.ac('giris');
      return;
    }
    VS.modal({baslik: VS.t('Bağlantı açılamadı'), govde: '<p>' + esc(HATA[e.kod] ? VS.t(HATA[e.kod]) : e.message) + '</p>'});
  }
};
addEventListener('hashchange', () => { if (jetonAl() && !VS.st.paylasim) VS.paylasimBaglantisi(); });
}
