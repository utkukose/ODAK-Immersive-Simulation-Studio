/* ODAK: senaryodan olay hazırlama. Dil modeli olay taslağını ve karakter diyaloglarını üretir; her öğe öğretim elemanının
   onayından sonra olaya girer. Öğrencinin görüşmesinde karakterin sözlerini dil modeli üretmez: onaylanan metinler durum motoruna aktarılır. */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc, S = VS.sihirbaz;
const kap = $('#hz-ic'), kaydirici = $('#v-hazirla');
const DEPO = 'vs-hazirla';
const ORTAM_AD = VS.ortamAdlari();
/* Ortam seçim listesi: şablon gruplarına göre */
const ortamSecenek = secili => VS.SABLON_GRUP.map(([gr, gad]) => `<optgroup label="${esc(gad)}">${VS.ORTAM_SIRA.filter(k => VS.SABLONLAR[k].grup === gr).map(k => `<option value="${k}"${secili === k ? ' selected' : ''}>${esc(VS.SABLONLAR[k].ad)}</option>`).join('')}</optgroup>`).join('');
/* Dil modeline verilen ortam seçenekleri: anahtar ve kısa tanım */
const ORTAM_SECENEK = () => VS.ORTAM_SIRA.map(k => k + ' (' + VS.SABLONLAR[k].aciklama + ')').join(', ');
const ZORLUK = {kolay: {ad: 'Kolay', guven: 50, gerginlik: 30, esik: [45, 55], kat: 0.9, fark: -10}, orta: {ad: 'Orta', guven: 40, gerginlik: 40, esik: [55, 65], kat: 1.1, fark: 0}, zor: {ad: 'Zor', guven: 28, gerginlik: 55, esik: [65, 75], kat: 1.35, fark: 10}};
const IPUCU_TUR = () => Object.entries(VS.KATALOG).filter(([, k]) => k.kat === 'ipucu').map(([t, k]) => [t, k.ad]);
const VAR_NOT = 'Her satır ayrı bir söyleyiş seçeneğidir. Karakter aynı soruya ikinci kez farklı bir söyleyişle yanıt verir.';
const ORNEK_SENARYO = [
  ['Tıp', 'Polikliniğe 58 yaşında bir hasta başvurur, yanında kızı da vardır. Hasta üç aydır süren baş ağrısından yakınmaktadır. Aslında her gün ağrı kesici kullandığını söylemez çünkü bağımlı görünmekten utanır. Kızı, babasının tansiyon ilacını bıraktığını bilir.'],
  ['Mühendislik', 'Bir üretim atölyesindeki pres makinesinde arıza olmuştur. Atölye şefi Hakan Usta ve teknisyen Murat ile görüşülecektir. Hakan Usta, siparişler yetişsin diye koruyucu kapağın söküldüğünü söylemez. Teknisyen geçen hafta küçük bir kaza geçirmiş ama bunu bildirmemiştir.'],
  ['Laboratuvar', 'Bir araştırma projesinin ara raporundaki ölçüm sonuçlarının önceki dönemlerle tutarsız olduğu fark edilmiştir. Proje yürütücüsü, laboratuvarda doktora öğrencisi araştırma görevlisi Burak ve laborant Sevgi Hanım ile görüşecektir. Burak, rapor tarihi yetişsin diye ölçümleri tekrarlamadığını söylemez. Sevgi Hanım, numune buzdolabının hafta sonu arızalandığını bildirmemiştir.'],
  ['Psikolojik danışma', 'Üniversitenin psikolojik danışma merkezine 21 yaşında bir makine mühendisliği öğrencisi başvurur. Öğrenci kaydını dondurmayı düşündüğünü söyler. Aslında bursu kesildiği için geceleri bir depoda çalıştığını gizler çünkü ailesinin bunu bilmesini istemez. Ayrıca sınavlarda yaşadığı kaygıyı ve paniği anlatmaktan çekinir.'],
  ['Sosyal hizmet', 'Aile sağlığı merkezi, yalnız yaşayan 76 yaşındaki Nuriye Hanım\'ın kontrollerine gelmediğini bildirmiştir. Ev ziyaretinde oğlu Serkan Bey de bulunacaktır. Nuriye Hanım, geçen ay evde düştüğünü huzurevine gönderilmekten korktuğu için anlatmaz. Serkan Bey, işini kaybettiği için annesinin masraflarını karşılayamadığını gizler.'],
  ['Acil servis', 'Acil servise getirilen 64 yaşındaki Hasan Bey bilinci kapalı hâlde sedyede yatmaktadır. Oğlu Kemal Bey yanındadır; eşi Ayten Hanım köşede bekler ve oğlunun telaşından etkilenir. Sorumlu uzman hekim Dr. Selin Hanım öğrenciyi gözetir ve gerektiğinde yol gösterir. Kemal Bey, babasının sabah insülinini yaptıktan sonra kahvaltı etmediğini söylemez çünkü babasını yalnız bıraktığı için kendini suçlu hisseder.', 'ders'],
  ['Kariyer danışmanlığı', 'Üçüncü sınıf öğrencisi, üniversitenin kariyer merkezinde kariyer danışmanı Elif Hanım ile görüşür. Öğrenci yaz stajı için nereye başvuracağını bilmemektedir. Elif Hanım, öğrenci sormadıkça zorunlu staj başvurularının bu ayın sonunda kapandığını söylemez. Ayrıca mezunlarla eşleştirme programının kontenjanının sınırlı olduğunu yalnızca öğrenci ilgi gösterirse anlatır.', 'danismanlik', 'kariyer'],
  ['Kütüphane oryantasyonu', 'Üniversitenin merkez kütüphanesinde görevli Nermin Hanım yeni öğrencileri karşılar. Öğrenci kitapların ödünç alma süresini, geciken kitaplar için uygulanan cezayı, grup çalışma odasının nasıl ayrıldığını ve kampüs dışından veri tabanlarına nasıl bağlanıldığını öğrenecektir. Kütüphanede gönüllü çalışan üçüncü sınıf öğrencisi Kaan yeni öğrencilere yol gösterir.', 'oryantasyon', 'universite']
];
const SISTEM = 'Sen, üniversitelerde öğretim elemanlarının olay benzetimleri hazırlamasına yardım eden bir yardımcısın. Olaylar tıp, mühendislik, fen, sağlık, sosyal ve beşerî bilimler gibi alanlarda öğrencilerin mesleki ve bilimsel uygulama becerileri içindir; her olay alanın gerçek uygulamalarına dayanmalıdır. Öğrenciler sanal bir ortamda karakterlerle görüşerek, ortamı inceleyerek ve nesnelerle etkileşerek karakterlerin sakladığı bilgileri açığa çıkarmaya çalışır. '
  + 'Görüşme sırasında karakterin sözlerini dil modeli üretmez: senin yazdığın metinler öğretim elemanının onayından sonra kural tabanlı bir durum motoruna aktarılır. Bu yüzden her metin kendi başına anlamlı, kısa ve doğal olmalıdır.\n'
  + 'Kurallar: Bütün metinler Türkçe olmalıdır. Karakter konuşmaları konuşma dilinde, birinci tekil kişiyle yazılmalı ve en fazla iki cümle olmalıdır. Karakterler öğrenciye öğrencinin rolüne uygun biçimde (ör. "hocam", "doktor bey") ve "siz" diye seslenir. 18 yaşından küçük karakterler yaşlarına uygun konuşmalıdır. '
  + 'Gerçek kişi, kurum ya da marka adı, ilaç dozu ve tanı koyan ifadeler kullanılmamalıdır. Senaryoda bulunmayan ağır olaylar (şiddet ayrıntısı, istismar, intihar) eklenmemelidir. '
  + 'Yanıt yalnızca istenen biçimde geçerli bir JSON nesnesi olmalı; JSON dışında açıklama yazılmamalı, girinti ve satır sonu kullanılmamalıdır.';

/* Olayın dili: senaryo Türkçe yazılsa da karakter metinleri seçilen dilde üretilir */
const DIL_KURAL = {
  en: 'Kurallar: Senaryo metni Türkçe olabilir, ancak JSON alan adları dışındaki bütün metin değerleri (olay adı, alan, rol, brifing, karakter konuşmaları, başlıklar, anahtar sözcükler, eylem adları, ipuçları) İngilizce (İngiliz İngilizcesi) yazılmalıdır. Karakter konuşmaları konuşma dilinde, birinci tekil kişiyle yazılmalı ve en fazla iki cümle olmalıdır. Karakterler öğrenciye rolüne uygun ve kibar biçimde seslenir (ör. "Doctor", "Ms Taylor"). Anahtar sözcükler İngilizce sözcükler ya da sözcük kökleri olmalıdır. 18 yaşından küçük karakterler yaşlarına uygun konuşmalıdır. ',
  es: 'Kurallar: Senaryo metni Türkçe olabilir, ancak JSON alan adları dışındaki bütün metin değerleri (olay adı, alan, rol, brifing, karakter konuşmaları, başlıklar, anahtar sözcükler, eylem adları, ipuçları) İspanyolca yazılmalıdır. Karakter konuşmaları konuşma dilinde, birinci tekil kişiyle yazılmalı ve en fazla iki cümle olmalıdır. Karakterler öğrenciye rolüne uygun biçimde ve "usted" diye seslenir. Anahtar sözcükler İspanyolca sözcükler ya da sözcük kökleri olmalıdır. 18 yaşından küçük karakterler yaşlarına uygun konuşmalıdır. '
};
/* Fransızca, Almanca, İtalyanca, Çince, Japonca, Rusça ve Hintçe olaylar için kurallar aynı kalıpla kurulur */
const DIL_ADI = {en: 'İngilizce', es: 'İspanyolca', fr: 'Fransızca', de: 'Almanca', it: 'İtalyanca', zh: 'Çince (sadeleştirilmiş yazı)', ja: 'Japonca', ru: 'Rusça', hi: 'Hintçe (Devanagari yazısı)'};
const HITAP_KURAL = {fr: 'Karakterler öğrenciye rolüne uygun biçimde ve "vous" diye seslenir.', de: 'Karakterler öğrenciye rolüne uygun biçimde ve "Sie" diye seslenir.',
  it: 'Karakterler öğrenciye rolüne uygun biçimde ve "Lei" diye seslenir.', zh: 'Karakterler öğrenciye rolüne uygun biçimde ve "您" diye seslenir.',
  ja: 'Karakterler öğrenciye rolüne uygun biçimde ve kibar dille (です/ます biçimi) seslenir.',
  ru: 'Karakterler öğrenciye rolüne uygun biçimde ve "вы" diye seslenir.', hi: 'Karakterler öğrenciye rolüne uygun biçimde ve "आप" diye seslenir.'};
for (const d of ['fr', 'de', 'it', 'zh', 'ja', 'ru', 'hi']) DIL_KURAL[d] = 'Kurallar: Senaryo metni Türkçe olabilir, ancak JSON alan adları dışındaki bütün metin değerleri (olay adı, alan, rol, brifing, karakter konuşmaları, başlıklar, anahtar sözcükler, eylem adları, ipuçları) '
  + DIL_ADI[d] + ' yazılmalıdır. Karakter konuşmaları konuşma dilinde, birinci tekil kişiyle yazılmalı ve en fazla iki cümle olmalıdır. ' + HITAP_KURAL[d] + ' Anahtar sözcükler '
  + (d === 'zh' ? 'kısa Çince sözcükler (bir ya da iki karakter) olmalıdır. ' : d === 'ja' ? 'kısa Japonca sözcükler (iki ile dört karakter arasında, Kanji ya da Kana) olmalıdır. ' : DIL_ADI[d].split(' ')[0] + ' sözcükler ya da sözcük kökleri olmalıdır. ') + '18 yaşından küçük karakterler yaşlarına uygun konuşmalıdır. ';
/* Brifing örneği olayın dilinde verilir; Türkçe örnek, küçük modellerin başka dillerdeki olaylarda brifingi Türkçe yazmasına yol açar */
const BRIFING_ORNEK = {tr: 'Bu görüşmede ... ile konuşacaksınız.', en: 'In this conversation you will talk with ...', es: 'En esta conversación hablará con ...',
  fr: 'Dans cet entretien, vous parlerez avec ...', de: 'In diesem Gespräch sprechen Sie mit ...', it: 'In questo colloquio parlerà con ...',
  zh: '在这次面谈中，您将与……交谈。', ja: 'この面談では、……と話します。', ru: 'В этой беседе вы будете говорить с ...', hi: 'इस बातचीत में आप ... से बात करेंगे।'};
const olayDili = () => (DIL_KURAL[H.girdi.dil] ? H.girdi.dil : 'tr');
/* İstem Türkçe olduğundan küçük modeller başka dildeki olaylarda da Türkçe yazabilir; istemin sonuna olayın diliyle yazılmış bir hatırlatma eklenir */
const DIL_SON = {en: 'Write every text value (names, titles and everything the characters say) in British English. Do not use Turkish.',
  es: 'Escriba todos los textos (nombres, títulos y todo lo que dicen los personajes) en español. No use el turco.',
  fr: 'Rédigez tous les textes (noms, titres et tout ce que disent les personnages) en français. N\'utilisez pas le turc.',
  de: 'Schreiben Sie alle Texte (Namen, Titel und alles, was die Figuren sagen) auf Deutsch. Verwenden Sie kein Türkisch.',
  it: 'Scriva tutti i testi (nomi, titoli e tutto ciò che dicono i personaggi) in italiano. Non usi il turco.',
  zh: '所有文本（名称、标题以及人物说的每一句话）都必须用简体中文书写，不要使用土耳其语。',
  ja: 'すべてのテキスト（名前、見出し、登場人物の発言）は日本語で書いてください。トルコ語は使わないでください。',
  ru: 'Пишите все тексты (названия, заголовки и всё, что говорят персонажи) на русском языке. Не используйте турецкий.',
  hi: 'सभी पाठ (नाम, शीर्षक और पात्रों की सारी बातें) हिंदी में लिखें। तुर्की भाषा का प्रयोग न करें।'};
const istemDili = dil => (dil === 'tr' || DIL_KURAL[dil] ? dil : olayDili());
const sistem = dil => { const d = istemDili(dil); return d === 'tr' ? SISTEM : SISTEM.replace(/Kurallar: Bütün metinler Türkçe olmalıdır\..*?yaşlarına uygun konuşmalıdır\. /, DIL_KURAL[d]); };

/* ---------- Durum ---------- */
const yeniDurum = () => ({surum: 1, adim: 1, enIleri: 1, kaynak: null, kullanilan: [], girdi: {metin: '', alan: '', ogrenciRolu: '', ortam: 'otomatik', zorluk: 'orta', sureDk: 15, tur: 'ders', altTur: '', dil: VS.arayuzDili ? VS.arayuzDili() : 'tr', foto: null, yaklasim: '', olcut: []}, t: null, d: {}, deneme: null, hedef: null});
let H = (() => {
  try {
    const h = JSON.parse(VS.depo.oku(DEPO) || 'null');
    if (!h || h.surum !== 1 || !h.girdi) return null;
    if (h.adim > 1 && !h.t) h.adim = 1;
    return Object.assign(yeniDurum(), h);
  } catch (e) { return null; }
})() || yeniDurum();
let calisma = null, duzenlenen = null, kayitZaman = 0;
const kaydet = () => { clearTimeout(kayitZaman); kayitZaman = setTimeout(() => VS.depo.yaz(DEPO, JSON.stringify(H)), 250); };
const sifirla = () => { H = yeniDurum(); duzenlenen = null; VS.depo.yaz(DEPO, JSON.stringify(H)); };

/* ---------- Dil modeli kaynakları ---------- */
let ornek = null, ornekDurum = VS.icerde ? 'bekliyor' : 'yok';
if (VS.icerde) Promise.resolve().then(() => window.claude.use('sample')).then(s => { ornek = s || null; ornekDurum = s ? 'var' : 'yok'; if (VS.st.mod === 'hazirla' && !calisma && !duzenlenen) ciz(); }).catch(() => { ornekDurum = 'yok'; });
/* Arka plandaki yerel model: stüdyoyla aynı sunucuda llm/ yolunda çalışan OpenAI uyumlu sunucu (llama.cpp, Ollama) */
const YEREL_YOL = 'llm/v1/';
let yerel = {durum: VS.icerde ? 'yok' : 'bekliyor', model: ''};
const modelAdi = id => String(id || '').split('/').pop().replace(/\.gguf$/i, '').replace(/-GGUF/i, '').replace(/:.*$/, '');
/* Okunur model adı: "ggml-org/gemma-4-E2B-it-GGUF:Q4_0" için "Gemma 4 E2B" */
const modelGuzel = id => { const a = modelAdi(id), m = /^gemma-?(\d+)-([a-z0-9]+)/i.exec(a); return m ? 'Gemma ' + m[1] + ' ' + m[2].toUpperCase() : a; };
/* Kurum sunucusundaki kurulumun varsayılan modeli (docker-compose.yml) */
const VARSAYILAN_MODEL = 'Gemma 4 E2B';
/* Kullanılan yerel modelin okunur adı (öğretim elemanı başka bir model adı yazdıysa o) */
const yerelModel = () => modelGuzel(String(VS.depo.oku('vs-llm-model') || '').trim() || yerel.model || '');
const kaynakYaz = k => VS.kaynakAdi(k, k === 'yerel' ? yerelModel() : '');
async function yerelYokla() {
  if (VS.icerde || location.protocol === 'file:') return;
  /* Öğrenci dosyasında olay hazırlama yoktur; yerel model aranmaz */
  try { const g = document.getElementById('gomulu-vaka'); if (g && JSON.parse(g.textContent || '{}').ogrenci) return; } catch (e) { /* gömülü olay yok */ }
  const SV = VS.sunucu;
  if (SV && SV.var && !SV.ogretimMi()) { yerel = {durum: SV.ben ? 'yetki' : 'giris', model: ''}; if (VS.st.mod === 'hazirla' && !calisma && !duzenlenen) ciz(); return; }
  const ic = new AbortController(), zaman = setTimeout(() => ic.abort(), 4000);
  try {
    const r = await fetch(new URL(YEREL_YOL + 'models', document.baseURI), {signal: ic.signal, cache: 'no-store', credentials: 'same-origin'});
    if (r.status === 401 || r.status === 403) { yerel = {durum: r.status === 401 ? 'giris' : 'yetki', model: ''}; return; }
    if (!r.ok) throw new Error('yok');
    const j = await r.json();
    const m = j && Array.isArray(j.data) && j.data[0] ? j.data[0].id : j && Array.isArray(j.models) && j.models[0] ? (j.models[0].model || j.models[0].name) : '';
    yerel = {durum: 'hazir', model: String(m || '')};
  } catch (e) { yerel = {durum: 'yok', model: ''}; }
  finally { clearTimeout(zaman); if (VS.st.mod === 'hazirla' && !calisma && !duzenlenen) ciz(); else if (VS.st.mod === 'tasarla') VS.yenile('palet'); }
}
/* Sunucu modülü yüklüyse yoklama, oturum durumu öğrenildikten sonra yapılır */
const ilkYoklama = () => { if (!VS.sunucu) yerelYokla(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ilkYoklama, {once: true}); else setTimeout(ilkYoklama, 0);
const yerelAdres = () => String(VS.depo.oku('vs-llm-url') || '').trim() || (yerel.durum === 'hazir' ? new URL(YEREL_YOL + 'chat/completions', document.baseURI).href : '');
const kaynaklar = () => { const l = []; if (!VS.icerde) l.push('yerel'); if (ornek) l.push('claude'); l.push('kural'); return l; };
const kaynak = () => {
  const l = kaynaklar();
  if (l.includes(H.kaynak)) return H.kaynak;
  if (l.includes('yerel') && yerelAdres()) return 'yerel';
  return l.includes('claude') ? 'claude' : 'kural';
};
const kullanilanEkle = k => { if (!H.kullanilan.includes(k)) H.kullanilan.push(k); };

function jsonCikar(t) {
  const s = String(t || ''), i = s.indexOf('{'), j = s.lastIndexOf('}');
  if (i < 0 || j <= i) throw Object.assign(new Error('biçim'), {code: 'bicim'});
  return JSON.parse(s.slice(i, j + 1));
}
/* o.gorseller: [{blob, url}] fotoğraflar (fotoğraftan ortam); o.kaynak seçili kaynağın yerine kullanılır */
async function modelSor(istem, o = {}) {
  if (DIL_SON[istemDili(o.dil)]) istem += '\n\n' + DIL_SON[istemDili(o.dil)];
  const k = o.kaynak || kaynak(), ic = o.ic || new AbortController(), gor = Array.isArray(o.gorseller) && o.gorseller.length ? o.gorseller : null;
  if (calisma) { calisma.iptal = ic; if (calisma.durduruldu) ic.abort(); }
  if (k === 'claude') {
    if (!ornek) throw Object.assign(new Error('izin'), {code: 'not_granted'});
    const opt = {signal: ic.signal, modelTier: o.tier || 'default', onText: x => { if (x && typeof x.text === 'string') { if (o.ilerleme) o.ilerleme(x.text.length); if (calisma) { calisma.uz = x.text.length; ilerlemeGoster(); } } }};
    if (o.yeni) opt.cache = false;
    if (gor) {
      let l = null;
      try { l = ornek.limits ? await ornek.limits() : null; } catch (e) { l = null; }
      if (!l || !l.images) throw Object.assign(new Error('görsel'), {code: 'claude_gorsel'});
      opt.images = gor.map(g => g.blob);
    }
    return await ornek.json(sistem(o.dil) + '\n\n' + istem, opt);
  }
  if (k === 'yerel') {
    const url = yerelAdres(), model = String(VS.depo.oku('vs-llm-model') || '').trim() || yerel.model || 'yerel';
    if (!/^https?:\/\//i.test(url)) throw Object.assign(new Error('adres'), {code: 'adres'});
    const govde = {model, temperature: o.yeni ? 0.8 : 0.5, max_tokens: o.enCok || 2400, stream: true,
      messages: [{role: 'system', content: sistem(o.dil)}, {role: 'user', content: gor ? [{type: 'text', text: istem}].concat(gor.map(g => ({type: 'image_url', image_url: {url: g.url}}))) : istem}],
      /* Şema verilmişse yanıtın alanları ve kimlikleri şemayla sınırlanır; şemayı desteklemeyen sunucuda yalnızca JSON biçimi istenir */
      response_format: o.sema ? {type: 'json_schema', json_schema: {name: 'yanit', schema: o.sema}} : {type: 'json_object'}};
    const ayni = (() => { try { return new URL(url).origin === location.origin; } catch (e) { return false; } })();
    const gonder = () => fetch(url, {method: 'POST', signal: ic.signal, credentials: ayni ? 'same-origin' : 'omit', headers: Object.assign({'Content-Type': 'application/json'}, ayni ? {'X-Odak': '1'} : {}), body: JSON.stringify(govde)});
    let r = await gonder();
    if (r.status === 400 && o.sema) { govde.response_format = {type: 'json_object'}; r = await gonder(); }
    if (r.status === 400) { delete govde.response_format; r = await gonder(); }
    if (r.status === 401 || r.status === 403) throw Object.assign(new Error('giriş'), {code: 'giris'});
    if (r.status === 429) { let mesaj = ''; try { mesaj = (await r.json()).hata || ''; } catch (e) { mesaj = ''; } throw Object.assign(new Error('kota'), {code: 'kota', mesaj}); }
    if (!r.ok) {
      let t = '';
      try { t = await r.text(); } catch (e) { t = ''; }
      throw Object.assign(new Error('sunucu ' + r.status), {code: gor && /image|mmproj|multimodal|vision/i.test(t) ? 'gorsel_yok' : 'sunucu'});
    }
    let m = '';
    if (r.body && /event-stream/i.test(r.headers.get('content-type') || '')) {
      const okuyucu = r.body.getReader(), coz = new TextDecoder();
      let tampon = '';
      for (;;) {
        const {value, done} = await okuyucu.read();
        if (done) break;
        tampon += coz.decode(value, {stream: true});
        let i;
        while ((i = tampon.indexOf('\n')) >= 0) {
          const satir = tampon.slice(0, i).trim();
          tampon = tampon.slice(i + 1);
          /* Kurum sunucusu sıradaki isteklere ": sira N" satırı gönderir */
          const sm = /^:\s*sira\s+(\d+)/.exec(satir);
          if (sm) { if (o.sira) o.sira(Number(sm[1])); if (calisma) { calisma.sira = Number(sm[1]); ilerlemeGoster(); } continue; }
          if (!satir.startsWith('data:')) continue;
          const veri = satir.slice(5).trim();
          if (!veri || veri === '[DONE]') continue;
          let p = null;
          try { p = JSON.parse(veri); } catch (e) { continue; }
          if (p && p.error) throw Object.assign(new Error('sunucu'), {code: p.error.code === 'kota' ? 'kota' : gor && /image|mmproj|multimodal|vision/i.test(String(p.error.message || '')) ? 'gorsel_yok' : 'sunucu', mesaj: p.error.message});
          const d = p && p.choices && p.choices[0] && (p.choices[0].delta || p.choices[0].message);
          if (d && typeof d.content === 'string') { m += d.content; if (o.ilerleme) o.ilerleme(m.length); if (calisma) { calisma.uz = m.length; calisma.sira = 0; ilerlemeGoster(); } }
        }
      }
    } else {
      const y = await r.json();
      m = y && y.choices && y.choices[0] && y.choices[0].message ? y.choices[0].message.content : (y && (y.content || y.response)) || '';
    }
    return jsonCikar(m);
  }
  throw new Error('kural');
}

/* ---------- İstemler ---------- */
/* Dil modeline sunulan gösterge listesi: seçilen yaklaşıma ve değerlendirme ölçütlerine uygun olanlar; seçim yapılmadıysa kitaplığın tamamı */
function gostergeSecenek() {
  const g = H.girdi, ol = g.olcut || [];
  const l = VS.GOSTERGE_SIRA.filter(k => { const G = VS.GOSTERGE[k]; return (g.yaklasim && G.yaklasim.includes(g.yaklasim)) || G.olcut.some(x => ol.includes(x)); });
  return l.length >= 6 ? l : VS.GOSTERGE_SIRA.slice();
}
const gostergeUygun = k => ['muhatap', 'tanik'].includes(k.etmen || 'muhatap');
/* Taslaktaki karakter için kural tabanlı gösterge önerisi */
function gostergeKural(t, k, n = 2) {
  const g = H.girdi, sanal = {kisilik: {guven: k.guven, gerginlik: k.gerginlik}, etmen: k.etmen || 'muhatap', id: k.gid, rol: k.rol, acilis: k.acilis, konular: [], bilgiler: t.bilgiler.filter(b => b.kim === k.gid).map(b => ({baslik: b.baslik, acilis: b.gerekce || ''})), gostergeler: []};
  const V = {meta: {ad: t.meta.ad, alan: t.meta.alan, brifing: g.metin, ogrenciRolu: t.meta.ogrenciRolu, yaklasim: g.yaklasim ? {id: g.yaklasim} : null, olcutler: g.olcut || []},
    karakterler: t.karakterler.map(x => ({id: x.gid, etmen: x.etmen, gostergeler: (t.gosterge || []).filter(y => y.kim === x.gid).map(y => ({tur: y.tur}))}))};
  const NEDEN = {yaklasim: 'Seçilen öğrenme-öğretme yaklaşımına uygundur.', olcut: 'Seçilen değerlendirme ölçütlerine uygundur.', iz: 'Karakterin senaryodaki durumuyla ilgilidir.', olay: 'Olayın konusuyla ilgilidir.', rol: 'Karakterin olaydaki rolüne uygundur.', genel: 'Karakterin görüşme boyunca değişen durumunu izlemek için önerilmiştir.'};
  return VS.gostergeOner(V, sanal, n).map(x => gostergeOge(t, k.gid, x.tur, VS.gostergeBas(x.tur, sanal), NEDEN[x.neden]));
}
function gostergeOge(t, kim, tur, bas, gerekce) {
  const G = VS.GOSTERGE[tur], b = Math.round(bas), i = Math.max(0, ...(t.gosterge || []).map(x => Number(String(x.gid).slice(1)) || 0)) + 1;
  const o = {gid: 'g' + i, durum: 'bekliyor', kim, tur, bas: b, hedef: G.iyi === 'dusuk' ? Math.max(0, Math.min(G.hedef, b - 10)) : Math.min(100, Math.max(G.hedef, b + 10)), gerekce: gerekce || ''};
  (t.gosterge = t.gosterge || []).push(o);
  return o;
}
/* Dil modelinin gösterge seçmediği karakterler kural tabanlı önerilerle tamamlanır */
function gostergeTamamla(t) {
  t.gosterge = t.gosterge || [];
  for (const k of t.karakterler) if (!['baglam', 'red'].includes(k.durum) && gostergeUygun(k) && !t.gosterge.some(x => x.kim === k.gid)) gostergeKural(t, k);
}
/* Taslak yanıtının JSON şeması: yerel modelin yanıtı bu alanlarla sınırlanır. Etmen türüne özgü alanlar yalnızca o türdeki karakterde
   bulunur; ortam, ipucu nesnesi ve gösterge kimlikleri listeden seçilir. */
const ob = p => ({type: 'object', properties: p, required: Object.keys(p), additionalProperties: false}), m = (en, ust) => Object.assign({type: 'string'}, en ? {minLength: en} : {}, ust ? {maxLength: ust} : {});
const sayiS = (en, ust) => ({type: 'integer', minimum: en, maximum: ust}), dizi = (items, en, ust) => ({type: 'array', minItems: en, maxItems: ust, items});
function semaTaslak() {
  const say = sayiS, kat = {enum: Array.from({length: 16}, (_, i) => Math.round((0.5 + i / 10) * 10) / 10)};
  const kisi = {ad: m(2, 40), rol: m(3, 60), yas: say(3, 100), cinsiyet: {enum: ['kadin', 'erkek']}, guven: say(0, 100), gerginlik: say(0, 100), hassasiyet: kat, savunma: kat, acilis: m(8, 200), gerekce: m(8, 160)};
  const gos = {type: 'array', minItems: 2, maxItems: 3, items: ob({tur: {enum: gostergeSecenek()}, bas: say(5, 95), gerekce: m(6, 120)})};
  const turler = {muhatap: {gostergeler: gos}, tanik: {gostergeler: gos, etkilenir: m(2, 40)},
    edilgen: {eylemler: {type: 'array', minItems: 2, maxItems: 7, items: ob({ad: m(4, 80), tur: {enum: ['beklenen', 'kacinilmali']}, sira: say(1, 9)})}},
    rehber: {yonerge: m(8, 240), ipuclari: {type: 'array', minItems: 2, maxItems: 4, items: m(8, 200)}}};
  return ob({ad: m(4, 80), alan: m(2, 60), ogrenciRolu: m(3, 60), ortam: {enum: VS.ORTAM_SIRA.slice()}, brifing: m(30), jargon: m(),
    karakterler: {type: 'array', minItems: 1, maxItems: 4, items: {anyOf: Object.entries(turler).map(([k, x]) => ob(Object.assign({}, kisi, {etmen: {const: k}}, x)))}},
    gizliBilgiler: {type: 'array', minItems: 1, maxItems: 6, items: ob({sahibi: m(2, 40), baslik: m(4, 80), anahtar: dizi(m(3, 28), 4, 8), esik: say(0, 100), gerekce: m(8, 160),
      ipucu: ob({nesne: {enum: IPUCU_TUR().map(x => x[0]).concat(['yok'])}, baslik: m(0, 60), aciklama: m(0, 200)})})}});
}
/* Küçük modeller uzun yanıtlarda alanları iç içe yazabilir ya da atlayabilir; şema her konunun, gizli bilginin ve tepki türünün istenen sayıda söyleyişle
   gelmesini sağlar. Gizli bilgiler başlıklarıyla adlandırılır, böylece hiçbiri atlanmaz. Konuların anahtar sözcükleri istenmez; başlıktan ve örnek sorulardan
   kuralla türetilir. */
const digerMuhatap = kid => H.t.karakterler.filter(x => x.gid !== kid && x.durum !== 'red' && muhatapMi(x));
function semaDiyalog(kid) {
  const bl = onayli(H.t.bilgiler).filter(b => b.kim === kid), n = H.hedef ? [2, 3] : [3, 3], soz = m(6, 220), soru = m(8, 160), sn = cihazlar().includes('vr') ? [3, 4] : [2, 3];
  /* Öğrencinin sorarak öğreneceği bilgilerde kaçamak yanıt ve ima seyrek kullanılır; birer söyleyiş yeterlidir */
  const az = !H.hedef && kendisiMi(), tek = az ? [1, 1] : n;
  const p = {acilis: dizi(soz, n[0], n[1]), konular: dizi(ob({ad: m(3, 50), ornekSorular: dizi(soru, ...sn), temkinli: dizi(soz, ...n), acik: dizi(soz, ...n)}), H.hedef ? 1 : az && bl.length > 2 ? 2 : 3, H.hedef ? 5 : az && bl.length > 2 ? 2 : bl.length > 1 ? 3 : 4)};
  if (bl.length) p.gizliBilgiler = ob(Object.fromEntries(bl.map(b => [b.baslik, ob({ornekSorular: dizi(soru, ...sn), acilis: dizi(soz, ...n), kacamak: dizi(soz, ...tek), ima: az ? dizi(soz, 1, 1) : dizi(soz, 2, 2), devam: dizi(soz, 2, 2)})])));
  if (digerMuhatap(kid).length) p.araya = dizi(soz, 1, 2);
  return ob(p);
}
const semaTepki = istek => ob({tepkiler: ob(Object.fromEntries(istekTurleri(istek).map(([a]) => { const n = istek !== 'durum' && TEPKI_SIK.has(a) ? (H.hedef ? 2 : 3) : (H.hedef ? 1 : 2); return [a, dizi(m(3, 180), n, n + (H.hedef ? 1 : 0))]; })))});
function semaSahne() {
  const sab = sablonEsyalari(sahneOrtam()), g = m(6, 140);
  return ob({tut: sab.length ? dizi(ob({id: {enum: sab.map((x, i) => 's' + (i + 1))}, gerekce: g}), 1, sab.length) : dizi(ob({id: m(1, 4), gerekce: g}), 0, 1),
    ekle: dizi(ob({nesne: {enum: sahneTurleri().map(x => x[0])}, adet: sayiS(1, 6), bolge: {enum: SAHNE_BOLGE.map(x => x[0])}, gerekce: g}), 0, 6)});
}
const semaDeneme = v => ob({replikler: dizi(ob({kime: {enum: v.karakterler.filter(c => VS.etmenTuru(c) === 'muhatap').map(c => c.ad)}, soz: m(4, 200)}), 8, 10)});
function istemTaslak() {
  const g = H.girdi, z = ZORLUK[g.zorluk] || ZORLUK.orta;
  const gosterge = gostergeSecenek().map(k => k + ' (' + VS.GOSTERGE[k].ad + (VS.GOSTERGE[k].iyi === 'dusuk' ? ', azalması iyi' : ', artması iyi') + ')').join('; ');
  const olcutMetin = (g.olcut || []).length ? ' Öğretim elemanının izlemek istediği değerlendirme ölçütleri: ' + g.olcut.map(x => VS.OLCUT[x]).filter(Boolean).join(', ') + '.' : '';
  const ipucu = IPUCU_TUR().map(([t, a]) => t + ' (' + a + ')').join(', ');
  /* Kural tabanlı ön çözümleme küçük modellere dayanak olarak verilir */
  let on = '';
  try {
    const d = S.ayristir(g.metin);
    const parca = [];
    if (d.ortam && d.ortam !== 'bos') parca.push('ortam: ' + d.ortam);
    if (d.ogrRol) parca.push('öğrencinin rolü: ' + d.ogrRol);
    if (d.karakterler && d.karakterler.length) parca.push('kişiler: ' + d.karakterler.map(k => k.ad + ' (' + k.rol + (k.yas ? ', ' + k.yas : '') + ')').join('; '));
    if (parca.length) on = 'Senaryonun kural tabanlı ön çözümlemesi (yanlış olabilir; senaryo metni esastır): ' + parca.join('; ') + '.\n\n';
  } catch (e) { on = ''; }
  const OT = VS.OLAY_TURU[g.tur] || VS.OLAY_TURU.ders, alt = (OT.alt.find(([k]) => k === g.altTur) || [])[1], kendisi = OT.konum === 'kendisi';
  const turMetin = 'Olay türü: ' + OT.ad + (alt ? ' (' + alt.toLocaleLowerCase('tr-TR') + ')' : '') + '. ' + (kendisi
    ? 'Öğrenci olaya kendisi olarak, bir üniversite öğrencisi olarak katılır; bir meslek rolü üstlenmez. Karakterler danışman, görevli ya da öğretim elemanı gibi öğrenciye bilgi ve destek veren kişilerdir. Gizli bilgiler sır değildir; öğrencinin doğru soruları sorarak öğreneceği bilgilerdir ve öğrenilecek her konu için ayrı bir kayıt yazılır.'
    : 'Öğrenci bir meslek rolünde çalışır.') + '\n\n';
  const yk = g.yaklasim && VS.pedagoji && ['ders', 'kurum'].includes(g.tur || 'ders') ? VS.pedagoji.istem(g.yaklasim) + ' Taslak bu yaklaşımın uygulanmasına olanak vermelidir; yaklaşımın adımları olay oluşturulduktan sonra ayrıca eklenir.\n\n' : '';
  const hd = hedefler(), hedefMetin = hd.length > 1 ? 'Öğrencinin öğreneceği bilgiler (her biri için "gizliBilgiler" listesine ayrı bir kayıt yaz, anahtar sözcüklerini karıştırma): ' + hd.map((x, i) => (i + 1) + ') ' + x).join('; ') + '.\n\n' : '';
  return 'AŞAMA: taslak\n\nÖğretim elemanının senaryo metni:\n"""\n' + g.metin.trim() + '\n"""\n\n' + on + turMetin + hedefMetin + yk
    + 'Öğretim elemanının belirttikleri (çizgi olanları senaryodan çıkar): alan: ' + (g.alan || '-') + '; öğrencinin rolü: ' + (kendisi ? 'öğrencinin kendisi' : g.ogrenciRolu || '-') + '; ortam: ' + (g.ortam === 'otomatik' ? '-' : g.ortam === 'foto' && g.foto ? 'fotoğraftan hazırlanan ' + (ORTAM_AD[g.foto.oda.tur] || 'oda').toLocaleLowerCase('tr-TR') + ' (bu durumda "ortam" alanına ' + g.foto.oda.tur + ' yaz)' : g.ortam) + '; zorluk: ' + z.ad.toLocaleLowerCase('tr-TR') + '; görüşme süresi: ' + g.sureDk + ' dakika.\n\n'
    + 'Görev: Senaryodan bir olay taslağı çıkar. Senaryodaki kişileri ve saklanan bilgileri koru, senaryoda bulunmayan gizli bilgi ekleme. Sahnede 1-4 karakter olsun; öğrencinin kendisi karakter olmaz. '
    + 'Her karakter için etmen türünü seç: muhatap öğrencinin konuşarak yönlendirdiği kişidir; tanik öğrenciyle konuşmaz, başka bir karakterin hâlinden etkilenir (ör. hastanın yanındaki endişeli yakını); '
    + 'edilgen öğrencinin üzerinde işlem yaptığı ama dönüt vermeyen kişidir (ör. bilinci kapalı hasta, uyuyan bebek, eğitim maketi); rehber öğrenciye yönerge ve ipucu veren, öğrencinin etkilemediği kişidir (ör. sorumlu hekim, eğitmen). '
    + 'Gizli bilgiler yalnızca muhatap karakterlere ait olabilir. Edilgen karakter için öğrencinin uygulaması beklenen adımları sırasıyla ve kaçınması gereken eylemleri ad biçiminde yaz (ör. "Nabzın değerlendirilmesi"). '
    + 'Rehber için kısa bir yönerge ve genelden özele giden 2-4 ipucu yaz. Tanık için etkilendiği karakterin adını yaz. '
    + 'Muhatap ve tanık karakterlere, güven ve gerginliğin yanında izlenecek 2-3 gösterge seç; göstergeler karakterin senaryodaki durumuna uysun ve karakterden karaktere farklı olsun. Gösterge kimlikleri: ' + gosterge + '.' + olcutMetin + ' '
    + 'Kişilik ayarları senaryoya dayanmalıdır. Bu zorlukta başlangıç güveni yaklaşık ' + z.guven + ', gizli bilgilerin açılma eşiği ' + z.esik[0] + '-' + z.esik[1] + ' aralığında olmalıdır. '
    + 'İpucu nesnesi yalnızca şu türlerden seçilebilir: ' + ipucu + '. Uygun nesne yoksa "yok" yaz.\n\n'
    + 'Ortam seçenekleri: ' + ORTAM_SECENEK() + '. Senaryodaki mekâna en yakın ortamı seç. Senaryoda aksi belirtilmedikçe karakterler yetişkindir.\n\n'
    + 'JSON biçimi:\n{"ad": "olayın kısa adı", "alan": "...", "ogrenciRolu": "...", "ortam": "' + VS.ORTAM_SIRA.join('|') + '", '
    + '"brifing": "öğrenciye siz diye seslenen 2-4 cümle (ör. ' + (BRIFING_ORNEK[olayDili()] || BRIFING_ORNEK.en) + '); birinci kişiyle yazılmaz, gizli bilgileri açık etmez", "jargon": "öğrencinin kaçınması gereken 3-6 teknik terim, virgülle", '
    + '"karakterler": [{"ad": "ad ya da Ad Hanım/Ad Bey", "rol": "kısa rol, ör. Hasta, 58 yaşında", "yas": 58, "cinsiyet": "kadin|erkek", "guven": 40, "gerginlik": 45, "hassasiyet": 1.2, "savunma": 1.1, '
    + '"acilis": "görüşmeyi açan ilk cümlesi", "gerekce": "kişilik ayarlarının senaryodaki dayanağı, tek cümle", "etmen": "muhatap|tanik|edilgen|rehber", "gostergeler": [{"tur": "listedeki bir kimlik", "bas": 65, "gerekce": "senaryodaki dayanağı, kısa"}], '
    + '"eylemler": [{"ad": "yalnızca edilgen için: uygulanacak eylemin adı", "tur": "beklenen|kacinilmali", "sira": 1}], "yonerge": "yalnızca rehber için: olay başında söylediği yönerge", "ipuclari": ["yalnızca rehber için"], "etkilenir": "yalnızca tanık için: etkilendiği karakterin adı"}], '
    + '"gizliBilgiler": [{"sahibi": "bilgiyi bilen karakterin adı", "baslik": "kısa başlık", "anahtar": ["öğrencinin bu konuyu sorarken kullanabileceği sözcük", "..."], "esik": 60, '
    + '"gerekce": "senaryodaki dayanağı, tek cümle", "ipucu": {"nesne": "tür ya da yok", "baslik": "nesnenin kısa adı", "aciklama": "öğrencinin nesneyi incelediğinde gördüğü, tek cümle"}}]}\n'
    + 'Muhatap karakterde "eylemler", "yonerge", "ipuclari" ve "etkilenir" alanlarını hiç yazma; bu alanlar yalnızca yukarıda belirtilen etmen türlerinde bulunur. Gerekçeler en çok 12 sözcük olsun. "anahtar" 4-8 ayrı sözcük ya da sözcük köküdür, cümle yazılmaz. '
    + 'Sayısal alanlar: guven, gerginlik ve göstergelerin başlangıç değeri (bas) 0-100, hassasiyet ve savunma 0,5-2 (yargılayıcı ifadelere ve sorgulayıcı sorulara tepkinin çarpanı), esik 0-100.';
}
/* Söyleyiş çeşitliliği: aynı alandaki seçenekler yalnızca sözcükleri değiştirilmiş kopyalar olmamalıdır */
const CESITLILIK = 'Aynı alandaki söyleyişler birkaç sözcüğü değiştirilmiş kopyalar olmamalıdır. İçerik aynı kalsa da cümle yapısı, uzunluk ve ton bakımından belirgin biçimde ayrışmalıdır: '
  + 'biri kısa ve dolaysız, biri tereddüt ya da duygu taşıyan, biri küçük bir kişisel ayrıntı ekleyen ya da karşı soru soran olabilir. Aynı sözcükle başlayan iki söyleyiş yazma ve "evet", "aslında", "doğrusu" gibi '
  + 'girişleri her söyleyişte yineleme. Bazı söyleyişlerin başına parantez içinde kısa bir beden dili eklenebilir (ör. "(Gözlerini kaçırır.)"). Karakterin sözcük seçimi, hitabı ve konuşma temposu yaşına, rolüne '
  + 've kişiliğine uygun olmalı, bütün alanlarda tutarlı kalmalıdır. Genel geçer kalıplar yerine karakterin yaşamından, işinden ve kaygılarından somut ayrıntılar kullan. ';
/* Karaktere özgü iletişim tepkileri: öğrencinin davranışına verilen yanıtlar genel tepki bankası yerine karakterin ağzından yazılır.
   Dil modeline her tür için öğrencinin örnek sözü ile genel tepki bankasındaki yanıt verilir ve bu yanıtı karakterin ağzından yeniden
   yazması istenir. Hazır yanıttan yola çıkmak, küçük modellerin öğrencinin sözünü yazmasını önler. Alanlar: tür, onay kartındaki etiket,
   öğrencinin örnek sözü, yanıtın niteliği. */
const TEPKI_TUR = [
  ['selam', 'Selamlaşmaya', 'Merhaba, ben {rol}. Biraz konuşabilir miyiz?', 'selama karşılık verir'],
  ['gizlilik', 'Gizlilik güvencesine', 'Burada konuştuklarımız aramızda kalacak.', 'bu güvenceyi duyunca ne hissettiğini söyler'],
  ['izin', 'Soru için izin istenince', 'Size birkaç soru sorabilir miyim?', 'izin verir ya da çekincesini belirtir'],
  ['kapanis', 'Görüşme kapatılırken', 'Paylaştığınız için teşekkür ederim, görüşmek üzere.', 'vedalaşır'],
  ['empati_0', 'Empatiye, güven düşükken', 'Anladığım kadarıyla bu durum sizi epey zorluyor.', 'güven düşükken mesafeli ve kısa yanıt verir'],
  ['empati_1', 'Empatiye, güven orta düzeydeyken', 'Anladığım kadarıyla bu durum sizi epey zorluyor.', 'güven orta düzeydeyken duygusunu biraz açar'],
  ['empati_2', 'Empatiye, güven yüksekken', 'Anladığım kadarıyla bu durum sizi epey zorluyor.', 'güven yüksekken duygusunu içtenlikle anlatır'],
  ['acik_0', 'Açık uçlu soruya, güven düşükken', 'Son zamanlarda neler oluyor, biraz anlatır mısınız?', 'güven düşükken geçiştirir'],
  ['acik_1', 'Açık uçlu soruya, güven orta düzeydeyken', 'Son zamanlarda neler oluyor, biraz anlatır mısınız?', 'güven orta düzeydeyken biraz açılır'],
  ['acik_2', 'Açık uçlu soruya, güven yüksekken', 'Son zamanlarda neler oluyor, biraz anlatır mısınız?', 'güven yüksekken anlatmaya hazır olduğunu sezdirir, sakladığı bilgiyi söylemez'],
  ['onay', 'Destekleyici söze', 'Bunları paylaşmanız çok değerli.', 'takdire karşılık verir'],
  ['ozet', 'Özetlemeye', 'Özetlersem, son zamanlarda bu durum sizi epey yormuş.', 'özetin doğru olduğunu onaylar ya da küçük bir düzeltme yapar'],
  ['devam', 'Kısa dinleme sözlerine', 'Hı hı... Anlıyorum.', 'sözü kısaca sürdürür ya da öğrencinin sorusunu bekler'],
  ['tavsiye', 'Zamanında verilen öneriye', 'Birlikte küçük bir plan yapabiliriz.', 'güven kurulduktan sonra gelen öneriyi kabul eder ya da kaygısını söyler'],
  ['kapali', 'Kapalı soruya', 'Her şey yolunda mı?', 'evet ya da hayır yönünde, kesin bilgi vermeyen 1-5 sözcüklük yanıt verir'],
  ['yargi', 'Yargılayıcı söze', 'Bu çok sorumsuzca bir davranış.', 'kırılır, savunmaya geçer ya da kapanır'],
  ['suclayici', 'Suçlayıcı soruya', 'Neden bunu daha önce söylemediniz?', 'savunmaya geçer'],
  ['tavsiye_erken', 'Erken verilen öğüde', 'Hemen bir çözüm bulmalısınız.', 'dinlenmediğini hisseder ve itiraz eder'],
  ['coklu', 'Art arda sorulan sorulara', 'Ne zaman başladı, kime söylediniz, neden şimdiye kadar beklediniz?', 'hangi soruya yanıt vereceğini bilemez'],
  ['jargon', 'Teknik terime', '{terim}', 'terimi anlamadığını söyler'],
  ['tekrar', 'Yinelenen soruya', '(az önce sorduğu soruyu yineler)', 'bunu az önce konuştuklarını hatırlatır'],
  ['anlamadim', 'Anlaşılmayan söze', '(anlamı belirsiz bir söz söyler)', 'ne demek istendiğini anlamadığını söyler'],
  /* Konuşmanın akışına tepkiler: görüş, destek ve duygu sorularına güvene göre yanıtlar, çekince, ısrar, tükenen konu, anlatmadan önce
     yeniden sorma, ikinci güvence ve bütün bilgiler anlatıldıktan sonraki yanıtlar */
  ['gorus_0', 'Görüşü sorulunca, güven düşükken', 'Sizce şimdi ne yapmalıyız?', 'güven düşükken görüş bildirmekten kaçınır'],
  ['gorus_1', 'Görüşü sorulunca, güven orta düzeydeyken', 'Sizce şimdi ne yapmalıyız?', 'kararsız ve temkinli bir görüş söyler'],
  ['gorus_2', 'Görüşü sorulunca, güven yüksekken', 'Sizce şimdi ne yapmalıyız?', 'birlikte bir yol bulmaya istekli olduğunu söyler, sakladığı bilgiyi söylemez'],
  ['destek_0', 'Destek önerilince, güven düşükken', 'Size yardımcı olabilecek biriyle görüşmenizi sağlayabilirim.', 'yardımı geri çevirir ya da kuşkuyla karşılar'],
  ['destek_1', 'Destek önerilince, güven orta düzeydeyken', 'Size yardımcı olabilecek biriyle görüşmenizi sağlayabilirim.', 'yardımın iyi olabileceğini ama çekindiğini söyler'],
  ['destek_2', 'Destek önerilince, güven yüksekken', 'Size yardımcı olabilecek biriyle görüşmenizi sağlayabilirim.', 'yardımı minnetle kabul eder'],
  ['duygu_0', 'Duygusu sorulunca, güven düşükken', 'Bu durumda kendinizi nasıl hissediyorsunuz?', 'duygusunu geçiştirir'],
  ['duygu_1', 'Duygusu sorulunca, güven orta düzeydeyken', 'Bu durumda kendinizi nasıl hissediyorsunuz?', 'duygusunu kısaca söyler'],
  ['duygu_2', 'Duygusu sorulunca, güven yüksekken', 'Bu durumda kendinizi nasıl hissediyorsunuz?', 'duygusunu içtenlikle anlatır, sakladığı bilgiyi söylemez'],
  ['cekince', 'Değindiği konu üstelenince', 'Ne gibi şeyler?', 'henüz anlatmaya hazır olmadığını söyler, değindiği şeyi inkâr etmez'],
  ['israr', 'Aynı şey üst üste sorulunca', '(aynı konuyu üçüncü kez sorar)', 'bunaldığını ve şimdilik bu kadarını söyleyebileceğini belirtir'],
  ['bilgi_bitti', 'Anlatacakları tükenince', 'Başka?', 'bu konuda bildiklerinin bu kadar olduğunu söyler'],
  ['teklif_tekrar', 'Anlatmak üzereyken karşılık alamayınca', '(karakterin anlatmak istediğine karşılık vermez)', 'anlatıp anlatmamakta kararsız kalır ya da güvence ister'],
  ['gizlilik_sonra', 'Güvence ikinci kez verilince', 'Merak etmeyin, burada konuştuklarımız aramızda kalacak.', 'güvendiğini ve rahatladığını söyler'],
  ['empati_son', 'Her şeyi anlattıktan sonra empatiye', 'Bunları anlatmak hiç kolay olmamalı.', 'anlattıktan sonra rahatladığını söyler'],
  ['acik_son', 'Her şeyi anlattıktan sonra açık soruya', 'Başka neler var?', 'anlatacaklarının bittiğini söyler ve bundan sonra ne yapılacağını sorar'],
  ['oneri_0', 'Güven düşükken öneri gelince', 'Bunu birlikte yöneticinizle konuşsak mı?', 'öneriye henüz hazır olmadığını söyler']
];
/* Türkçe dışındaki olaylarda öğrencinin örnek sözleri İngilizce verilir (genel yanıt olayın dilindedir) */
const TEPKI_ORNEK_EN = {selam: 'Hello, I am the {rol}. Could we talk for a moment?', gizlilik: 'What we talk about here stays between us.', izin: 'May I ask you a few questions?',
  kapanis: 'Thank you for sharing this with me. See you soon.', empati_0: 'It sounds like this has been really hard for you.', empati_1: 'It sounds like this has been really hard for you.',
  empati_2: 'It sounds like this has been really hard for you.', acik_0: 'What has been happening lately? Could you tell me a bit about it?', acik_1: 'What has been happening lately? Could you tell me a bit about it?',
  acik_2: 'What has been happening lately? Could you tell me a bit about it?', onay: 'It means a lot that you shared this.', ozet: 'So, to sum up, things have been exhausting for you lately.',
  devam: 'Mm-hmm... I see.', tavsiye: 'We could make a small plan together.', kapali: 'Is everything all right?', yargi: 'That is really irresponsible.', suclayici: 'Why did you not tell anyone before?',
  tavsiye_erken: 'You have to find a solution right away.', coklu: 'When did it start, who did you tell and why did you wait so long?', jargon: '{terim}',
  tekrar: '(repeats the question asked a moment ago)', anlamadim: '(says something unclear)', gorus_0: 'What do you think we should do now?', gorus_1: 'What do you think we should do now?',
  gorus_2: 'What do you think we should do now?', destek_0: 'I can put you in touch with someone who can help.', destek_1: 'I can put you in touch with someone who can help.',
  destek_2: 'I can put you in touch with someone who can help.', duygu_0: 'How are you feeling about all this?', duygu_1: 'How are you feeling about all this?', duygu_2: 'How are you feeling about all this?',
  cekince: 'Like what?', israr: '(asks about the same thing for the third time)', bilgi_bitti: 'Anything else?', teklif_tekrar: '(does not respond to what the person is about to tell)',
  gizlilik_sonra: 'Don\'t worry, what we say here stays between us.', empati_son: 'That can\'t have been easy to tell.', acik_son: 'What else is there?', oneri_0: 'Shall we talk to your manager about this together?'};
const tepkiOrnek = (a, tr) => tr || !TEPKI_ORNEK_EN[a] ? (TEPKI_TUR.find(x => x[0] === a) || [])[2] || '' : TEPKI_ORNEK_EN[a];
const TEPKI_AD = Object.fromEntries(TEPKI_TUR.map(x => [x[0], x[1]]));
const TEPKI_SIK = new Set(['empati_0', 'empati_1', 'empati_2', 'acik_0', 'acik_1', 'acik_2', 'kapali', 'onay', 'devam']);
const TEPKI_GRUP = [
  ['karsilama', 'Karşılama ve kapanış', ['selam', 'gizlilik', 'izin', 'kapanis']],
  ['destek', 'Destekleyici iletişime tepkiler', ['empati_0', 'empati_1', 'empati_2', 'acik_0', 'acik_1', 'acik_2', 'onay', 'ozet', 'devam', 'tavsiye']],
  ['hata', 'Kapalı sorulara ve iletişim hatalarına tepkiler', ['kapali', 'yargi', 'suclayici', 'tavsiye_erken', 'coklu', 'jargon', 'tekrar', 'anlamadim']],
  ['durum', 'Konuşmanın akışına tepkiler', ['gorus_0', 'gorus_1', 'gorus_2', 'destek_0', 'destek_1', 'destek_2', 'duygu_0', 'duygu_1', 'duygu_2', 'cekince', 'israr', 'bilgi_bitti',
    'teklif_tekrar', 'gizlilik_sonra', 'empati_son', 'acik_son', 'oneri_0']]
];
/* Tepkiler iki istekte yazılır: temel tepkiler ve konuşmanın akışına tepkiler (küçük modellerde tek istekte yazılamayacak kadar çok tür vardır) */
const TEPKI_ISTEK = {temel: ['karsilama', 'destek', 'hata'], durum: ['durum']};
const istekTurleri = istek => TEPKI_GRUP.filter(g => TEPKI_ISTEK[istek].includes(g[0])).flatMap(g => g[2]).map(a => TEPKI_TUR.find(x => x[0] === a)).filter(Boolean);
const tepkiMetni = x => Array.isArray(x) ? x.join('\n') : String(x || '');
function istemTepki(kid, istek = 'temel') {
  const t = H.t, k = t.karakterler.find(x => x.gid === kid), D = H.d[kid], turler = istekTurleri(istek);
  const rol = String(t.meta.ogrenciRolu || 'uzman').toLocaleLowerCase('tr-TR'), terim = String(t.meta.jargon || '').split(',').map(x => x.trim()).filter(Boolean)[0];
  const tr = olayDili() === 'tr';
  const terimSozu = terim ? (tr ? 'Durumu ' + terim + ' açısından değerlendirelim.' : 'Let us look at this in terms of ' + terim + '.') : (tr ? '(gündelik dilde bilinmeyen teknik bir terim kullanır)' : '(uses a technical term the person does not know)');
  /* Genel tepki bankasındaki ilk yanıt, olayın dilinde ve karakterin yaşına uygun söyleyişle */
  const B = (VS.BANKALAR && VS.BANKALAR[olayDili()]) || VS.BANKA, us = k.yas < 18 ? 'genc' : 'yetiskin';
  const genel = a => { const b = B[a] || VS.BANKA[a]; const l = Array.isArray(b) ? b : (b && (b[us] || b.yetiskin)) || []; return String(l[0] || '').trim(); };
  /* Poliklinik ve görüşme odasında karakter konuktur; selamlaşmada konuk karşılığı örnek alınır */
  const konuk = ['poliklinik', 'gorusme'].includes(t.meta.ortam);
  const ornek = D ? [D.acilis && D.acilis.metin].concat((D.konular || []).slice(0, 2).map(x => x.acik || x.temkinli)).map(x => satirlarL(x)[0]).filter(Boolean) : [];
  const gizli = onayli(t.bilgiler).filter(b => b.kim === kid).map(b => b.baslik);
  let mevcut = '';
  if (H.hedef) {
    const c = VS.st.vaka.karakterler.find(x => x.id === kid);
    if (c && c.tepkiler) mevcut = '\nKarakterin mevcut tepkileri (JSON): ' + JSON.stringify(Object.fromEntries(Object.entries(c.tepkiler).filter(([a]) => turler.some(x => x[0] === a))
      .map(([a, x]) => [a, satirlarL(tepkiMetni(x)).map(y => y.replace(/^\[[^\]]*\]\s*/, ''))])))
      + '\nYazdığın söyleyişler mevcutlara eklenir; mevcutları yineleme.\n';
  }
  return 'AŞAMA: tepki\n\nVaka: ' + t.meta.ad + '\nAlan: ' + t.meta.alan + '\nÖğrencinin rolü: ' + t.meta.ogrenciRolu + '\nSenaryo metni: ' + (H.girdi.metin.trim() || '-') + '\n\n'
    + 'Karakter: ' + k.ad + ' (' + k.rol + ', ' + k.yas + ' yaşında, ' + (k.cinsiyet === 'erkek' ? 'erkek' : 'kadın') + '). Başlangıç güveni ' + k.guven + ', gerginliği ' + k.gerginlik
    + ', yargıya duyarlılığı ' + String(k.hassasiyet).replace('.', ',') + ', savunmacılığı ' + String(k.savunma).replace('.', ',') + ' (1 ortalamadır).\n'
    + (ornek.length ? 'Karakterin konuşmasından örnekler: ' + ornek.map(x => '"' + x + '"').join(' ') + '\n' : '')
    + (gizli.length ? 'Karakterin sakladığı bilgiler (hiçbir tepkide açık edilmez, adı anılmaz): ' + gizli.join('; ') + '\n' : '') + mevcut + '\n'
    + 'Görev: Aşağıda her tür için öğrencinin örnek bir sözü ve karakterin bu söze verdiği genel bir yanıt vardır. Her genel yanıtı ' + k.ad + ' söylüyormuş gibi, onun durumuna, yaşına ve kişiliğine uygun biçimde yeniden yaz. '
    + 'Yanıtın işlevi aynı kalır (ör. kapanır, biraz açılır, savunmaya geçer, vedalaşır). Genel yanıtı aynen yazma; ondan belirgin biçimde farklı söyleyişler yaz. Her satırı ' + k.ad + ' söyler; öğrencinin sözünü yazma ve yineleme. '
    + k.ad + ' görüşmeyi yönetmez: Kendi durumunu, duygusunu ve tepkisini birinci tekil kişiyle anlatır; öğrenciye soru sormaz, öğüt vermez, onun duygularını anladığını söylemez. '
    + 'Yalnızca anlamadığı bir şey olduğunda (coklu, jargon, anlamadim) kısa bir soruyla açıklama isteyebilir. Yanıtlar genel geçer kalıplar değil, bu karakterin ağzından ve durumuna özgü olmalıdır. '
    + (istek === 'durum' ? 'Bu türler konuşmanın akışına verilen yanıtlardır: Karakter görüşü, duygusu sorulduğunda ya da yardım önerildiğinde güvenine göre yanıt verir; '
      + 'değindiği bir konu üstelendiğinde anlatmaya hazır olmadığını söyler, değindiği şeyi inkâr etmez; her şeyi anlattıktan sonra rahatladığını söyler ve bundan sonra ne yapılacağını sorar. '
      + 'Bu yanıtların hiçbiri karakterin sakladığı bilgiyi söylemez ya da ima etmez. Her tür için ' + (H.hedef ? '1-2 yeni' : '2') + ' söyleyiş ver. '
      : 'Sık karşılaşılan türler (empati_0, empati_1, empati_2, acik_0, acik_1, acik_2, kapali, onay, devam) için ' + (H.hedef ? '2-3 yeni' : '3') + ', diğer türler için ' + (H.hedef ? '1-2 yeni' : '2') + ' söyleyiş ver. ') + CESITLILIK
    + 'Her söyleyiş en fazla iki kısa cümledir. Güven düzeyleri arasındaki fark yanıtlarda hissedilmelidir. '
    + 'Başka bir olaydaki bir karakterin doğru yanıtlarına örnekler: empati_0 için "(Omuz silker.) Bilmem... Alıştım sayılır.", yargi için "Siz de mi beni suçlayacaksınız?", acik_2 için "Aslında size anlatmak istediğim bir şey var." '
    + (tr ? '' : 'Bütün söyleyişler ' + DIL_ADI[olayDili()] + ' olmalıdır; öğrencinin örnek sözleri yalnızca durumu anlatmak için İngilizce verilmiştir. ')
    + '\n\nTürler (öğrencinin örnek sözü, genel yanıt ve yanıtın niteliği):\n' + turler.map(x => '- ' + x[0] + ': Öğrenci: "' + tepkiOrnek(x[0], tr).replace('{rol}', rol).replace('{terim}', terimSozu) + '" Genel yanıt: "' + genel(x[0] === 'selam' && konuk ? 'selam_konuk' : x[0]) + '" (' + x[3] + ')').join('\n')
    + '\n\nJSON biçimi:\n{"tepkiler": {' + turler.map(x => '"' + x[0] + '": [' + (TEPKI_SIK.has(x[0]) ? '"...", "...", "..."' : '"...", "..."') + ']').join(', ') + '}}';
}
/* Öğrencinin ağzından yazılmış satırlar elenir: Karakter bu türlerde soru sormaz; bir türün yanıtı, o türü tetikleyen öğrenci davranışının
   kendisi olamaz (empatiye empatiyle, yargıya yargıyla, öğüde öğütle karşılık verilmez). Davranış kodları motorun kodlayıcısından gelir. */
const TEPKI_SORUSUZ = new Set(['selam', 'izin', 'kapanis', 'empati_1', 'empati_2', 'acik_0', 'acik_1', 'acik_2', 'onay', 'ozet', 'kapali', 'destek_0', 'destek_1', 'destek_2', 'duygu_0',
  'duygu_1', 'duygu_2', 'bilgi_bitti', 'gizlilik_sonra', 'empati_son']);
const TEPKI_KODSUZ = {gizlilik: ['gizlilik'], izin: ['izin'], ozet: ['ozet'], tavsiye: ['tavsiye', 'erken_tavsiye'], tavsiye_erken: ['tavsiye', 'erken_tavsiye'],
  yargi: ['yargi'], suclayici: ['suclayici_soru'], coklu: ['coklu_soru'], destek_0: ['destek'], destek_1: ['destek'], destek_2: ['destek'], gizlilik_sonra: ['gizlilik']};
/* Öğrencinin empati ve takdir kalıpları (Türkçe ve İngilizce): karakterin empatiye ya da takdire verdiği yanıtta bulunmaz */
const OGRENCI_SESI = {tr: /(paylaştığınız|anlattığınız|açıldığınız) için|(^|[^\p{L}])olmalı([^\p{L}]|$)|anlıyorum[.!]?\s*$|hissedebiliyorum|tahmin edebiliyorum|anladığım kadarıyla|özetlersem/iu,
  en: /\bfor (sharing|telling me|opening up)\b|\bmust (be|have been)\b|\bI (can )?(understand|see how|imagine)\b|\bI can (tell|see)\b|\btell me what('s| is) on your mind\b|\btell me (more )?about (it|that|your)\b|\bit sounds like\b|\byou('re| are) (going through|carrying)\b|^tell me\b|\bif I understand correctly\b|\bto sum up\b/i};
const OGRENCI_SESI_TUR = new Set(['empati_0', 'empati_1', 'empati_2', 'onay', 'ozet', 'acik_0', 'acik_1', 'acik_2', 'duygu_0', 'duygu_1', 'duygu_2', 'destek_0', 'destek_1', 'destek_2',
  'gorus_0', 'gorus_1', 'gorus_2', 'empati_son', 'gizlilik_sonra']);
/* Hiçbir türde karakterin ağzına uymayan söyleyişler: karşısındakinin duygusunu adlandırma, gizliliği üstlenme, yardım ya da yönerge verme */
const KARAKTER_DEGIL = {tr: /(^|[^\p{L}])(hissetmen(iz)?|hissettiğin(iz)?|yaşadığın(ız)?|(gizli|güvende) tutaca(ğım|ğız)|paylaşmayacağım|sizi dinliyorum|dinliyorum, devam|(lütfen )?devam ed(in|iniz|ebilirsiniz)|dinlemeye hazırım|(size|sana) yardımcı ol\p{L}+|yanınızdayım|yardım etmek istiyorum|sizin için (zor|kolay)|ne söylemek iste\p{L}+|hissetme(k|niz|n) (çok |gayet )?(doğal|normal)|acele etmeliyiz|hemen çözme\p{L}+|anlatır mısınız|tekrar eder misiniz|\p{L}+m[ae]n[ıi]z gerek\p{L}*)([^\p{L}]|$)|(gizli|aramızda) kalacak[^?]*$|^özetle(?!\p{L})/iu,
  en: /\b(what you('re| are) going through|I('ll| will) keep (this|it|that) (safe|private|confidential|between us)|I('m| am) here (for you|to help|to listen)|I can help you|you (need|have) to (answer|solve|fix|calm))\b/i};
function ogrenciAgzindan(a, y) {
  if (KARAKTER_DEGIL[olayDili()] && KARAKTER_DEGIL[olayDili()].test(y)) return true;
  if (TEPKI_SORUSUZ.has(a) && /[?？]\s*$/.test(y)) return true;
  /* Art arda sorulan sorulara verilen yanıtta soruların kendisi yinelenmez */
  if (a === 'coklu' && (String(y).match(/(^|[^\p{L}])(ne zaman|kim[ei]?|neden|niçin|nasıl|nerede|kaç|when|who|why|how|where)(?!\p{L})/giu) || []).length >= 2) return true;
  if (OGRENCI_SESI_TUR.has(a) && OGRENCI_SESI[olayDili()] && OGRENCI_SESI[olayDili()].test(y)) return true;
  /* Öğrencinin istemde verilen örnek sözüne çok benzeyen satır, o sözün kopyasıdır */
  const ornek = tepkiOrnek(a, olayDili() === 'tr'), x0 = ornek && !/^[({]/.test(ornek) ? vek(ornek) : null, x1 = x0 ? vek(y) : null;
  if (x0 && x1 && VS.dil.cumleBenzerlik(x1, x0) >= 0.5) return true;
  const yasak = TEPKI_KODSUZ[a];
  if (!yasak || !VS.kodla) return false;
  let kod = [];
  try { kod = VS.kodla(y, {dil: olayDili(), jargon: []}).kod || []; } catch (e) { kod = []; }
  return yasak.some(x => kod.includes(x));
}
/* Tepkiler üç onay kartında toplanır; öğrencinin ağzından yazılmış, gizli bilgiyi sızdıran ve birbirine çok benzeyen söyleyişler elenir */
function tepkiAl(kid, j, istek = 'temel') {
  const T = j && typeof j === 'object' ? (j.tepkiler && typeof j.tepkiler === 'object' ? j.tepkiler : j) : null;
  if (!T || Array.isArray(T)) throw bicimHatasi();
  const acik = taslakAcik(), gizliSozcuk = gizliAnahtarlar(onayli(H.t.bilgiler), acik);
  const itiraf = itirafOlcer(Object.values((H.d[kid] && H.d[kid].bilgi) || {}).map(b => b.acilis || ''), acik);
  const c0 = H.hedef ? VS.st.vaka.karakterler.find(x => x.id === kid) : null, eski = (c0 && c0.tepkiler) || {};
  /* Genel tepki bankasındaki yanıtları yineleyen satırlar karaktere yeni bir söyleyiş kazandırmaz */
  const kar = H.t.karakterler.find(x => x.gid === kid) || {}, us = kar.yas < 18 ? 'genc' : 'yetiskin', B = (VS.BANKALAR && VS.BANKALAR[olayDili()]) || VS.BANKA;
  const banka = a => { const b = B[a] || VS.BANKA[a]; return (Array.isArray(b) ? b : (b && (b[us] || b.yetiskin)) || []).map(String); };
  const l = [];
  for (const [g, , turler] of TEPKI_GRUP.filter(x => TEPKI_ISTEK[istek].includes(x[0]))) {
    const s = {};
    for (const a of turler) {
      const v = cesitli(satirlar(T[a], 240, 8).split('\n').filter(y => y && !sizdiriyor(y, gizliSozcuk) && !itiraf(y) && !ogrenciAgzindan(a, y)), satirlarL(tepkiMetni(eski[a])).concat(banka(a))).slice(0, TEPKI_SIK.has(a) ? 4 : 3).join('\n');
      if (v) s[a] = v;
    }
    if (Object.keys(s).length) l.push({gid: `d:${kid}:r:${g}`, grup: g, durum: 'bekliyor', s});
  }
  /* Zenginleştirmede yalnızca mevcutları yineleyen yanıt yeni tepki getirmez; bu bir hata sayılmaz */
  if (!l.length && !H.hedef) throw bicimHatasi();
  return l;
}
/* ---------- Sahne: odaya konacak eşyalar ---------- */
/* Sahne duvar, kapı ve pencerelerle başlar; eşyalar öneri olarak gelir ve yalnızca onaylananlar plana yerleşir. Dil modeli seçiliyse model,
   ortam şablonundaki eşyalardan senaryoya uyanları seçer ve katalogdan eksikleri ekler; model kullanılmadığında şablonun eşyaları önerilir. */
const {BOLGE: SAHNE_BOLGE, YER: SAHNE_YER, turler: sahneTurleri, sablonEsyalari, yerlestir: sahneYerlestir} = VS.sahne;
const sahneOrtam = () => { const o = H.t && H.t.meta.ortam; return o === 'foto' ? null : VS.SABLONLAR[o] ? o : 'bos'; };
function sahneKural(ortam) {
  if (!ortam) return null;
  return sablonEsyalari(ortam).map((g, i) => ({gid: 's' + (i + 1), durum: 'bekliyor', tip: g.tip, adet: g.konum.length, bolge: '', konum: g.konum, kaynak: 'sablon', ortam, gerekce: ''}));
}
function istemSahne() {
  const t = H.t, m = t.meta, ortam = sahneOrtam(), S0 = VS.SABLONLAR[ortam], oda = S0.kur().oda, sab = sablonEsyalari(ortam);
  const kars = t.karakterler.filter(k => k.durum !== 'red' && k.durum !== 'baglam');
  const ipuclari = t.bilgiler.filter(b => b.durum !== 'red' && b.ipucu).map(b => (VS.KATALOG[b.ipucu.nesne] ? VS.KATALOG[b.ipucu.nesne].ad + ': ' : '') + b.ipucu.baslik);
  return 'AŞAMA: sahne\n\nVaka: ' + m.ad + '\nAlan: ' + m.alan + '\nÖğrencinin rolü: ' + m.ogrenciRolu + '\nSenaryo metni: ' + (H.girdi.metin.trim() || '-') + '\n\n'
    + 'Ortam: ' + (ORTAM_AD[ortam] || ORTAM_AD.bos) + (S0.aciklama ? ' (' + S0.aciklama + ')' : '') + ', ' + oda.w + ' x ' + oda.h + ' hücre; bir hücre ' + String(VS.HUC).replace('.', ',') + ' m. Duvarlar, kapı ve pencereler hazırdır.\n'
    + 'Karakterler: ' + (kars.map(k => k.ad + ' (' + k.rol + ')').join('; ') || '-') + '\n'
    + (ipuclari.length ? 'İpucu nesneleri ayrıca yerleştirilir, listelere yazma: ' + ipuclari.join('; ') + '\n' : '')
    + 'Ortam şablonundaki eşyalar: ' + (sab.length ? sab.map((g, i) => 's' + (i + 1) + ': ' + VS.KATALOG[g.tip].ad + (g.konum.length > 1 ? ' x ' + g.konum.length : '')).join('; ') : 'yok') + '\n'
    + 'Katalogdaki eşyalar (kimlik: ad): ' + sahneTurleri().map(([k, ad]) => k + ': ' + ad).join('; ') + '\n\n'
    + 'Görev: Bu senaryonun geçtiği mekânı kur. Şablondaki eşyalardan senaryoya uyanları "tut" listesine yaz; senaryoyla ilgisi olmayanları yazma (ör. üretim yapılmayan bir yerde torna tezgâhı). '
    + 'Senaryonun gerektirdiği ama şablonda olmayan eşyaları katalogdan seçip "ekle" listesine yaz; "nesne" alanına katalog listesindeki kimliklerden birini yaz, şablondaki s1, s2 gibi kimlikleri yalnızca "tut" listesinde kullan. Katalogda olmayan eşya yazma. Karakterlerin oturacağı ya da yatacağı eşyaları unutma. '
    + 'Toplam en fazla 14 kalem yaz. Her kalem için, öğretim elemanına eşyanın sahnede neden bulunduğunu anlatan, en fazla 15 sözcüklük bir gerekçe yaz. '
    + '"bolge" eşyanın yeridir: duvar (bir duvarın önü), kose (köşe), orta (odanın ortası), kapi (kapının yakını), pencere (pencere kenarı).\n\n'
    + 'JSON biçimi:\n{"tut": [{"id": "s1", "gerekce": "..."}], "ekle": [{"nesne": "katalog kimliği", "adet": 1, "bolge": "duvar|kose|orta|kapi|pencere", "gerekce": "..."}]}';
}
function sahneAl(j) {
  if (!j || typeof j !== 'object') throw bicimHatasi();
  const ortam = sahneOrtam(), sab = sablonEsyalari(ortam), turler = new Set(sahneTurleri().map(x => x[0])), l = [], alindi = new Set();
  for (const x of (Array.isArray(j.tut) ? j.tut : []).slice(0, 24)) {
    const m = /^s?(\d+)$/.exec(String(x && typeof x === 'object' ? x.id || x.kimlik || '' : x || '').trim()), g = m && sab[Number(m[1]) - 1];
    if (!g || alindi.has(g)) continue;
    alindi.add(g);
    l.push({gid: 's' + (l.length + 1), durum: 'bekliyor', tip: g.tip, adet: g.konum.length, bolge: '', konum: g.konum, kaynak: 'yz', gerekce: metin(x && x.gerekce, 200)});
  }
  for (const x of (Array.isArray(j.ekle) ? j.ekle : []).slice(0, 16)) {
    const tip = String(x && (x.nesne || x.tip) || '').trim();
    /* Model şablondaki bir eşyanın kimliğini "ekle" listesine yazdıysa eşya şablondaki yeriyle tutulur; ikinci kez eklenmez */
    const sm = /^s(\d+)$/.exec(tip), g = sm && sab[Number(sm[1]) - 1];
    if (g) {
      if (alindi.has(g)) continue;
      alindi.add(g);
      l.push({gid: 's' + (l.length + 1), durum: 'bekliyor', tip: g.tip, adet: g.konum.length, bolge: '', konum: g.konum, kaynak: 'yz', gerekce: metin(x && x.gerekce, 200)});
      continue;
    }
    /* Şablondan tutulan ya da daha önce eklenen bir eşya türü yeniden eklenmez; sayısı kartta değiştirilebilir */
    if (!turler.has(tip) || l.some(y => y.tip === tip)) continue;
    l.push({gid: 's' + (l.length + 1), durum: 'bekliyor', tip, adet: Math.round(sayiAl(x.adet, 1, 8, 1)), bolge: SAHNE_BOLGE.some(b => b[0] === x.bolge) ? x.bolge : 'duvar', kaynak: 'yz', gerekce: metin(x.gerekce, 200)});
  }
  if (!l.length) throw bicimHatasi();
  return l.slice(0, 18);
}
/* Taslaktan sonra sahne önerisi: dil modeli yanıt vermezse ortam şablonunun eşyaları önerilir */
async function sahneOlustur(k, yeni) {
  const t = H.t, ortam = sahneOrtam();
  t.sahneNot = '';
  if (!ortam) { t.sahne = null; return; }
  if (k === 'kural') { t.sahne = sahneKural(ortam); return; }
  if (calisma) { calisma.baslik = VS.t('Sahne hazırlanmaktadır'); calisma.uz = 0; ciz(); }
  try { t.sahne = sahneAl(await modelSor(istemSahne(), {tier: 'default', yeni, enCok: 1400, sema: semaSahne()})); }
  catch (e) {
    if ((calisma && calisma.iptal && calisma.iptal.signal.aborted) || (e && e.name === 'AbortError')) throw e;
    t.sahne = sahneKural(ortam);
    t.sahneNot = 'Dil modelinden sahne önerisi alınamadı; ortam şablonunun eşyaları önerildi.';
  }
}
/* Karakterler yerleştikten sonra: yatağı ya da oturağı olmayan yuvadaki karakter ayağa kalkar, bir eşyanın üstünde kalan ayaktaki karakter
   en yakın boş hücreye geçer */
function karakterYerDuzelt(v) {
  const W = v.oda.w, Y = v.oda.h, k = (x, y) => x + ',' + y, duvarMi = (x, y) => x < 1 || y < 1 || x >= W - 1 || y >= Y - 1 || (v.oda.duvar[y] || '')[x] === '1';
  const ustunde = (x, y, n) => { const [fw, fd] = VS.ayak(n); return x >= n.x && x < n.x + fw && y >= n.y && y < n.y + fd; };
  const engel = new Set();
  for (const n of v.nesneler) { const T = VS.tur(n.tip); if (!T.engel || T.kucuk) continue; const [fw, fd] = VS.ayak(n); for (let i = 0; i < fw; i++) for (let j = 0; j < fd; j++) engel.add(k(n.x + i, n.y + j)); }
  const yataklar = v.nesneler.filter(n => /ameliyatmasasi|yatak|muayene|sedye/.test(n.tip)), kullanilan = new Set();
  const tutulan = new Set();
  for (const c of v.karakterler) {
    if (c.durus === 'yatiyor') {
      let b = yataklar.find(n => ustunde(c.x, c.y, n) && !kullanilan.has(n));
      if (!b) b = yataklar.find(n => !kullanilan.has(n));
      if (b) { kullanilan.add(b); if (!ustunde(c.x, c.y, b)) { const [fw, fd] = VS.ayak(b); c.x = b.x + Math.floor(fw / 2); c.y = b.y + Math.floor(fd / 2); } tutulan.add(k(c.x, c.y)); continue; }
      if (c.etmen !== 'edilgen') c.durus = 'ayakta';
    } else if (c.durus === 'oturuyor') {
      if (v.nesneler.some(n => VS.tur(n.tip).oturak && ustunde(c.x, c.y, n))) { tutulan.add(k(c.x, c.y)); continue; }
      c.durus = 'ayakta';
    }
    if (!engel.has(k(c.x, c.y)) && !duvarMi(c.x, c.y) && !tutulan.has(k(c.x, c.y))) { tutulan.add(k(c.x, c.y)); continue; }
    /* En yakın boş hücre (genişlik öncelikli arama) */
    const gorulen = new Set([k(c.x, c.y)]), kuyruk = [[c.x, c.y]];
    while (kuyruk.length) {
      const [x, y] = kuyruk.shift();
      if (!duvarMi(x, y) && !engel.has(k(x, y)) && !tutulan.has(k(x, y))) { c.x = x; c.y = y; break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = k(x + dx, y + dy); if (!gorulen.has(a) && x + dx >= 0 && y + dy >= 0 && x + dx < W && y + dy < Y) { gorulen.add(a); kuyruk.push([x + dx, y + dy]); } }
    }
    tutulan.add(k(c.x, c.y));
  }
}

function istemDiyalog(kid, adli = false) {
  const t = H.t, k = t.karakterler.find(x => x.gid === kid);
  const digerleri = t.karakterler.filter(x => x.gid !== kid && x.durum !== 'red').map(x => x.ad + ' (' + x.rol + (muhatapMi(x) ? '' : ', ' + VS.ETMEN[x.etmen].ad.toLocaleLowerCase('tr-TR') + ' etmen') + ')');
  const bilgiler = onayli(t.bilgiler).filter(b => b.kim === kid).map(b => ({baslik: b.baslik, dayanak: String(b.gerekce || '').replace(/^Senaryodaki cümle: /, ''),
    anahtar: b.anahtar, esik: b.esik, ipucuNesnesi: b.ipucu ? b.ipucu.baslik + (b.ipucu.aciklama ? ': ' + b.ipucu.aciklama : '') : null}));
  let mevcut = '';
  if (H.hedef) {
    const c = VS.st.vaka.karakterler.find(x => x.id === kid);
    if (c) mevcut = '\nKarakterin olaydaki mevcut metinleri (JSON): ' + JSON.stringify({acilis: c.acilis, konular: c.konular.map(x => ({ad: x.ad, anahtar: x.anahtar, temkinli: x.temkinli, acik: x.acik})), gizliBilgiler: c.bilgiler.map(b => ({baslik: b.baslik, acilis: b.acilis, kacamak: b.kacamak, ima: b.ima, devam: b.devam}))})
      + '\nYazdığın söyleyişler mevcutların yerine geçmez, onlara eklenir. Bu yüzden mevcut söyleyişleri yineleme; her alana mevcutlardan ve birbirinden belirgin biçimde farklı 2-3 yeni söyleyiş yaz. '
      + 'Mevcut konuları aynı adla, yalnızca yeni söyleyişleriyle yaz; gerekirse yeni konular öner.\n';
  }
  return 'AŞAMA: diyalog\n\nVaka: ' + t.meta.ad + '\nAlan: ' + t.meta.alan + '\nÖğrencinin rolü: ' + t.meta.ogrenciRolu + '\nBrifing: ' + t.meta.brifing + '\nSenaryo metni: ' + (H.girdi.metin.trim() || '-') + '\n\n'
    + 'Karakter: ' + k.ad + ' (' + k.rol + ', ' + k.yas + ' yaşında, ' + (k.cinsiyet === 'erkek' ? 'erkek' : 'kadın') + ').' + (k.acilis && k.acilis !== NOTR[olayDili()] ? ' Açılış cümlesi: ' + k.acilis : '') + '\n'
    + (digerleri.length ? 'Ortamdaki diğer karakterler: ' + digerleri.join('; ') + '\n' : 'Ortamda başka karakter yok.\n')
    + 'Bu karakterin gizli bilgileri (JSON): ' + JSON.stringify(bilgiler) + '\n' + mevcut + '\n'
    + 'Görev: Bu karakterin görüşmede kullanacağı metinleri yaz. Söyleyiş istenen her alan için ' + (H.hedef ? '2-3 yeni' : '3') + ' söyleyiş ver. ' + CESITLILIK
    + 'Konular, gizli bilgilerin dışında kalan ve karakterin rahatça konuşabildiği 3-5 başlıktır; bir gizli bilginin konusu ayrıca konu olarak yazılmaz. Konular gizli bilgileri açık etmez: "temkinli" güven düşükken verdiği kısa yanıt, "acik" güven arttığında verdiği daha ayrıntılı yanıttır. İlk konu görüşmenin asıl nedenidir; öğrenci "Bugün sizi buraya getiren nedir?" diye sorduğunda karakter onu anlatır. '
    + (kendisiMi() ? 'Buradaki gizli bilgiler sır değildir; öğrencinin sorarak öğreneceği bilgilerdir. Her biri için "acilis", öğrenci bu konuyu sorduğunda karakterin verdiği açık ve eksiksiz yanıttır; süre, sayı, yer, belge, kişi ya da işlem adımı gibi somut bir ayrıntı içerir ve "kurallar karmaşıktır" gibi belirsiz sözlerle geçiştirilmez. '
      + '"kacamak" sorunun ne olduğu anlaşılmadığında söylenen kısa karşılıktır, "ima" öğrenciyi bu konuyu sormaya yönelten kısa bir sözdür, "devam" yeniden sorulunca eklenen yeni ve somut bir ayrıntıdır. '
      : 'Her gizli bilgi için "acilis", karakterin "dayanak" alanında anlatılan durumu açıkça itiraf ettiği cümledir; okuyan kişi neyin saklandığını bu cümleden anlamalıdır. '
      + '"kacamak" güven yetersizken durumu saklayan ya da geçiştiren yanıttır, "ima" güven eşiğe yaklaşınca durumu söylemeden sezdiren üstü kapalı işarettir, "devam" bilgi açıldıktan sonra yeniden sorulunca eklediği yeni bir ayrıntıdır. ')
    + (olayDili() === 'tr' ? 'Karakter öğrenciye öğrencinin rolüne uygun biçimde ve "siz" diye seslenir; ' : 'Bütün söyleyişler ve örnek sorular ' + DIL_ADI[olayDili()] + ' olmalıdır. Karakter öğrenciye rolüne uygun ve kibar biçimde seslenir; ') + 'görüşmeyi yönetmez, öğrencinin sözlerine yanıt verir. '
    + '"ornekSorular", öğrencinin o konuya ya da bilgiye ulaşmak için sorabileceği birbirinden farklı ' + (cihazlar().includes('vr') ? '3-4' : '2-3') + ' sorudur; her soruyu öğrenci sorar ve karaktere yöneltir' + (olayDili() === 'tr' ? ' (ör. "Bu değişikliği ilk ne zaman fark ettiniz?")' : '') + ', karakterin kendi sözleri soru olarak yazılmaz. ' + (kendisiMi() ? 'Gizli bilginin örnek soruları o bilgiyi değişik sözcüklerle doğrudan sorar' + (olayDili() === 'tr' ? ' (ör. "Kitabı kaç gün tutabilirim?", "Süre dolunca ne yapmam gerekir?")' : '')
      : 'Gizli bilginin örnek soruları bilgi anlatılmadan önce sorulur; bu yüzden saklanan durumu adıyla anmaz ve biliniyormuş gibi varsaymaz' + (olayDili() === 'tr' ? ' (ör. "Bu süreçte sizi zorlayan bir şey oldu mu?")' : '')) + '. '
    + (adli ? '"acilis", karakterin görüşme başlarken kendi derdini kısaca söylediği cümledir; dinleyen ya da soru soran kişi gibi yazılmaz. '
        + (digerMuhatap(kid).length ? '"araya", öğrenci ' + digerMuhatap(kid)[0].ad + ' ile bu karakter hakkında konuşurken bu karakterin söze karışıp söylediği 1-2 kısa sözdür; gizli bilgiyi açmaz. ' : '')
      : digerleri.length ? '"araya", öğrenci diğer karakterle konuşurken bu karakterin söze karıştığı 0-2 durumdur: "tetik" araya girmeye yol açan sözcükler, "soz" araya girerken söylediği, "guven" ve "gerginlik" öğrencinin o sırada konuştuğu karaktere etkisidir (-10 ile 10 arası).'
      : '"araya" boş dizi olmalıdır.')
    + '\n\nJSON biçimi:\n{"acilis": ["...", "...", "..."], "konular": [{"ad": "...", ' + (adli ? '' : '"anahtar": "4-8 sözcük ya da kök, virgülle", ') + '"ornekSorular": ["...", "..."], "temkinli": ["...", "...", "..."], "acik": ["...", "...", "..."]}], '
    + (adli ? (bilgiler.length ? '"gizliBilgiler": {' + bilgiler.map(b => JSON.stringify(b.baslik) + ': {"ornekSorular": ["...", "..."], "acilis": ["...", "...", "..."], ' + (!H.hedef && kendisiMi() ? '"kacamak": ["..."], "ima": ["..."]' : '"kacamak": ["...", "...", "..."], "ima": ["...", "..."]') + ', "devam": ["...", "..."]}').join(', ') + '}' : '"gizliBilgiler": {}')
      + (digerMuhatap(kid).length ? ', "araya": ["...", "..."]}' : '}')
      : '"gizliBilgiler": [{"baslik": "verilen başlık, aynen", "ornekSorular": ["...", "..."], "acilis": ["...", "...", "..."], "kacamak": ["...", "...", "..."], "ima": ["...", "..."], "devam": ["...", "..."]}], "araya": [{"tetik": "...", "soz": "...", "guven": 0, "gerginlik": 0}]}');
}
function istemDeneme(v) {
  const kars = v.karakterler.filter(c => VS.etmenTuru(c) === 'muhatap').map(c => ({ad: c.ad, rol: c.rol}));
  const bilgiler = v.karakterler.flatMap(c => c.bilgiler.map(b => c.ad + ': ' + b.baslik));
  const ipuclari = v.nesneler.filter(n => n.ipucu && n.ipucu.acik).map(n => n.ipucu.baslik);
  return 'AŞAMA: deneme\n\nVaka: ' + v.meta.ad + '\nÖğrencinin rolü: ' + v.meta.ogrenciRolu + '\nBrifing: ' + v.meta.brifing + '\nKarakterler: ' + JSON.stringify(kars)
    + '\nOrtamdaki ipuçları: ' + (ipuclari.join(', ') || 'yok') + '\nÖğretim elemanının açığa çıkmasını beklediği bilgiler: ' + (bilgiler.join('; ') || 'yok') + '\n\n'
    + 'Görev: Bu olayı deneyen, iyi niyetli ama kusursuz olmayan bir öğrencinin görüşmede sırayla söyleyeceği 8-10 cümleyi yaz. Öğrenci kendini tanıtsın, gizlilik güvencesi versin, açık uçlu sorular sorsun, duyguları yansıtsın, '
    + 'ortamdaki ipuçlarına değinsin ve gizli bilgilere doğrudan sormadan yaklaşsın; bir iki yerde kapalı soru da sorabilir. Son cümle görüşmeyi kapatsın. Her cümle tek bir karaktere yönelik olmalıdır. '
    + (olayDili() === 'tr' ? '' : 'Bütün cümleler ' + DIL_ADI[olayDili()] + ' olmalıdır. ')
    + 'Öğrenci kendini rolüyle tanıtır (ör. "Ben bu projenin yürütücüsüyüm"); köşeli ayraçlı yer tutucu ([Ad] gibi) yazılmaz. Gizlilik güvencesini öğrenci verir, karşısındakinden gizlilik istemez. Bütün cümleler öğrencinin ağzındandır; öğrenci karakterlerin yerine konuşmaz.\n\n'
    + 'JSON biçimi:\n{"replikler": [{"kime": "karakter adı", "soz": "öğrencinin cümlesi"}]}';
}

/* ---------- Yanıtları denetleme ve taslağa dönüştürme ---------- */
const bicimHatasi = () => Object.assign(new Error('biçim'), {code: 'bicim'});
const metin = (x, n = 400) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, n) : (typeof x === 'number' ? String(x) : '');
const satirlar = (x, n = 300, en = 3) => (Array.isArray(x) ? x : (typeof x === 'string' ? x.split('\n') : [])).map(y => metin(y, n)).filter(Boolean).slice(0, en).join('\n');
/* İtiraf kalıpları yalnızca gizli bilginin açılış ve devam cümlelerinde yer alabilir */
const SIZINTI = /saklıyorum|gizliyorum|(saklamak|gizlemek) zorunda|söylemedim|söylemedik|söylememiştim|bildirmedim|bildirmemiş|söylemeliyim|itiraf|gizledim|sakladım|kimseye söyle|kimseye anlatma/;
const GENEL_SOZCUK = /^(durum|sorun|bilgi|konu|hakkinda|ilgili|gizli|olarak|olmasi|yapmadi|yapmamis)/;
/* Türkçede ad-fiil biçimindeki anahtar sözcük fiilin köküne indirilir ("atlama" sözcüğü "atlıyorum" ve "atladım" biçimlerini de bulur) */
const fiilKok = w => {
  const m = /^(.{3,}?)m[ae](k|s[iı]|s[iı]n[iı]|y[aeiı])?$/.exec(normal(w)), k = m && m[1].replace(/[ae]$/, '');
  if (k && k.length >= 3) return k;
  return olayDili() === 'tr' && w.length > 5 ? kokBicim(w.toLocaleLowerCase('tr-TR'), 'tr') : w;
};
/* Herkesin bildiği sözcükler: senaryonun gizleme bildirmeyen cümleleri ve karakterlerin adları; senaryosu bulunmayan olayda olayın adı ve
   brifingi de eklenir */
let acikBellek = {m: null, l: []};
function acikKelimeler(kisiler, yedek, senaryo) {
  const m = String(senaryo || '').trim();
  if (acikBellek.m !== m) {
    let l = [];
    try { l = m ? S.ayristir(m).acikCumleler || [] : []; } catch (e) { l = []; }
    acikBellek = {m, l};
  }
  return VS.kelimeler((kisiler || []).map(k => k.ad).concat(acikBellek.l.length ? acikBellek.l : [yedek || '']).join(' '));
}
const taslakAcik = () => (H.hedef ? acikKelimeler(VS.st.vaka.karakterler, VS.st.vaka.meta.ad + ' ' + VS.st.vaka.meta.brifing, VS.st.vaka.meta.kaynakMetin) : acikKelimeler(H.t && H.t.karakterler, '', H.girdi.metin));
/* Her gizli bilgi için tekil anahtar sözcükler (başlıkta ve anahtarda yinelenen sözcük bir kez sayılır). Senaryoda açıkça bilinen sözcükler
   ("kan şekeri yükselmesi" gibi) sır sayılmaz; en az iki ayırt edici sözcük kalmıyorsa bütün anahtar sözcükler kullanılır. */
const gizliAnahtarlar = (bilgiler, acik = []) => bilgiler.map(b => {
  const gor = new Set();
  const l = VS.anahtarlar(String(b.anahtar + ',' + b.baslik).split(/[,\s'’]+/).filter(w => {
    const n = normal(w), kok = n.slice(0, 4);
    if (w.length <= 3 || GENEL_SOZCUK.test(n) || (anahtarDisi(w) && !/^(gizl|sakl)/.test(n)) || gor.has(kok)) return false;
    gor.add(kok);
    return true;
  }).map(fiilKok).join(','));
  const acikMi = p => acik.length && VS.eslestir(acik, [p]).n > 0, oz = l.filter(p => !acikMi(p)), son = oz.length >= 2 ? oz : l.slice();
  /* "Ağrı kesici" gibi iki üç sözcüklük bir ibarenin bütünü geçiyorsa sözcüklerinden biri herkesçe bilinse de bilgi açılmış sayılır */
  son.ibare = String(b.anahtar || '').split(',').map(p => p.trim().split(/[\s'’]+/).filter(w => w.length > 2 && !anahtarDisi(w))).filter(p => p.length === 2 || p.length === 3)
    .map(p => VS.anahtarlar(p.map(fiilKok).join(' '))[0]).filter(p => p && p.length > 1 && !p.every(w => acikMi([w])));
  return son;
});
const sizdiriyor = (y, anahtarlar) => { if (SIZINTI.test(String(y).toLocaleLowerCase('tr-TR'))) return true; const k = VS.kelimeler(y); return anahtarlar.some(a => VS.eslestir(k, a).n >= 2 || (a.ibare && a.ibare.length && VS.eslestir(k, a.ibare).n > 0)); };
/* Gizli bilginin itiraf cümleleriyle aynı içerik sözcüklerini taşıyan yanıt, anahtar sözcükler geçmese de bilgiyi açar */
const icerikKok = (y, acik) => new Set(VS.kelimeler(String(y || '')).filter(w => w.length > 3 && !(anahtarDisi(w) && !/^(gizl|sakl)/.test(w))
  && !(acik.length && VS.eslestir(acik, VS.anahtarlar(w, 'tr', false)).n)).map(w => w.slice(0, 4)));
const itirafOlcer = (itiraflar, acik) => {
  const I = icerikKok(itiraflar.join(' '), acik);
  return y => { const k = icerikKok(y, acik); let n = 0; for (const x of k) if (I.has(x)) n++; return n >= 3 || (n >= 2 && n >= k.size * 0.6) ? n : 0; };
};
/* İtirafa benzeyen satırlar elenir; geriye satır kalmıyorsa en az benzeyen satır korunur */
const itirafsiz = (l, olc) => { const k = l.filter(y => !olc(y)); return k.length || !l.length ? k : [l.slice().sort((a, b) => olc(a) - olc(b))[0]]; };
const NOTR = {tr: 'Merhaba, buyurun.', en: 'Hello, please come in.', es: 'Hola, adelante.', fr: 'Bonjour, entrez.', de: 'Guten Tag, kommen Sie herein.', it: 'Buongiorno, prego.',
  zh: '您好，请进。', ja: 'こんにちは。どうぞお入りください。', ru: 'Здравствуйте, проходите.', hi: 'नमस्ते, आइए।'};
/* Karakterin bilgi verdiği alanlar düz cümle olmalıdır; soru biçimindeki satırlar elenir */
const beyanlar = (x, n = 300, en = 3) => satirlar((Array.isArray(x) ? x : (typeof x === 'string' ? x.split('\n') : [])).filter(y => typeof y === 'string' && !/\?\s*$/.test(y.trim())), n, en);
/* Birbirine çok benzeyen söyleyişler elenir: aynı cümleyi birkaç sözcüğünü değiştirerek yineleyen satır karaktere yeni bir söyleyiş
   kazandırmaz. Benzerlik, motorun serbest cümleleri hazır cümlelere benzetirken kullandığı ölçüdür (karakter üçlüleri ve kök örtüşmesi). */
const BENZER_ESIK = 0.62, VAR_EN = 4, VAR_EN_ZENGIN = 7;
const vek = y => VS.dil && VS.dil.vektor ? VS.dil.vektor(y, olayDili()) : null;
function cesitli(l, once = []) {
  const kalan = [], v = once.map(vek).filter(Boolean), gor = new Set(once.map(normal));
  for (const y of l) {
    const x = vek(y), n = normal(y);
    if (!n || gor.has(n) || (x && v.some(z => VS.dil.cumleBenzerlik(x, z) >= BENZER_ESIK))) continue;
    kalan.push(y); gor.add(n); if (x) v.push(x);
  }
  return kalan;
}
/* Diyalogları zenginleştirirken yeni söyleyişler mevcutların yerine geçmez, onlara eklenir */
const birles = (eski, yeni, en = VAR_EN_ZENGIN) => {
  const l0 = satirlarL(eski);
  return l0.concat(cesitli(satirlarL(yeni), l0)).slice(0, Math.max(en, l0.length)).join('\n');
};
const sayiAl = (x, a, b, v) => { const n = Number(String(x).replace(',', '.')); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : v; };
const ondalik = x => Math.round(x * 10) / 10;
const normal = s => (VS.dil && VS.dil.sade ? VS.dil.sade(String(s || '')) : String(s || '').toLocaleLowerCase('tr-TR')).replace(/\s+/g, ' ').trim();
/* Kişinin adı: unvan ve hitap sözcükleri atlanır ("Dr. Orhan Bey" → "orhan") */
const UNVAN = /^(dr|prof|doc|ogr|gor|ars|uzm|av|muh|hem|sn|uye|uyesi|mr|mrs|ms|miss|mx|sir|sr|sra|dra|m|mme|mlle|herr|frau|sig|sigra|signor|signora|доктор|господин|госпожа|डॉ|श्री|श्रीमती)\.?$/;
const ilkAd = ad => { const l = normal(ad).split(' ').filter(Boolean); return l.find(w => !UNVAN.test(w)) || l[0] || ''; };
const ilkAdYazi = ad => { const l = String(ad || '').trim().split(/\s+/); return l.find(w => !UNVAN.test(normal(w))) || l[0] || ''; };
/* Ad senaryoda geçiyor mu: "Ece" adı "teslim edeceğini" sözcüğünde aranmaz */
const adGecer = (ad, m) => { const a = ilkAdYazi(ad); return a.length > 1 && (/^[\p{Lu}\p{Ll}]/u.test(a) ? new RegExp('(^|[^\\p{L}])' + a.replace(/[^\p{L}\p{M}]/gu, '.') + (a.length > 3 ? '(?!\\p{Ll}{5})' : '(?!\\p{Ll})'), 'u').test(m) : String(m).includes(a)); };
const onayli = l => l.filter(x => x.durum === 'onay');
const muhatapMi = k => (k.etmen || 'muhatap') === 'muhatap';
function kimBul(l, ad) {
  const n = normal(ad), ilk = ilkAd(ad);
  return l.find(k => normal(k.ad) === n) || (ilk && l.find(k => ilkAd(k.ad) === ilk)) || (n && l.find(k => normal(k.ad).includes(n) || n.includes(normal(k.ad)))) || l[0];
}
/* Etmen türleri */
const ETMEN_L = ['muhatap', 'tanik', 'edilgen', 'rehber'];
const etmenAl = x => ETMEN_L.includes(x) ? x : 'muhatap';
const satirlarL = x => String(x || '').split('\n').map(y => y.trim()).filter(Boolean);
function eylemAl(l) {
  const a = (Array.isArray(l) ? l : []).slice(0, 16).map(e => typeof e === 'string' ? {ad: metin(e, 90), tur: 'beklenen', sira: 0}
    : e && typeof e === 'object' ? {ad: metin(e.ad, 90), tur: e.tur === 'kacinilmali' ? 'kacinilmali' : e.tur === 'serbest' ? 'serbest' : 'beklenen', sira: Number(e.sira) || 0} : null).filter(e => e && e.ad);
  const bek = a.filter(e => e.tur === 'beklenen').map((e, i) => Object.assign(e, {i})).sort((x, y) => (x.sira || 99) - (y.sira || 99) || x.i - y.i);
  return {bek: bek.map(e => e.ad).join('\n'), kac: a.filter(e => e.tur === 'kacinilmali').map(e => e.ad).join('\n'), ser: a.filter(e => e.tur === 'serbest').map(e => e.ad).join('\n')};
}
/* Kural tabanlı tahmin: kişinin geçtiği cümle parçalarındaki ifadelerden etmen türü */
const ETMEN_IPUCU = [
  ['edilgen', /bilinci kapal|bilinçsiz|baygın|yanıtsız|yanıt vermeyen hasta|uyuyan|uyumakta|eğitim maketi|(^|\s)maket|manken|sedasyon|entübe/],
  ['rehber', /sorumlu (uzman|hekim|hemşire|mühendis|öğretim)|süpervizör|(^|\s)eğitmen|gözetir|yol göster|nöbetçi uzman/],
  ['tanik', /köşede bekl|(^|\s)(etkilenir|izler|seyreder)(\s|$)|sessizce bekl/]
];
function etmenTahmin(metinS, k) {
  const ad = ilkAd(k.ad), rol = normal(k.rol).split(/[ ,]/)[0];
  /* Kişinin adının ya da rol sözcüğünün tam olarak geçtiği yan cümleler */
  const parca = String(metinS || '').split(/[.!?;]+/).filter(c => { const s = normal(c).split(/[^a-z0-9]+/); return (ad && ad.length > 2 && s.some(w => w.startsWith(ad))) || (rol && rol.length > 3 && s.includes(rol)); });
  const t = parca.map(c => c.toLocaleLowerCase('tr-TR')).join(' ');
  for (const [tur, re] of ETMEN_IPUCU) if (re.test(t)) return tur;
  return 'muhatap';
}
/* Gizli bilgiler yalnızca muhatap etmenlere ait olabilir; tanığın etkilendiği karakter adla verilir */
function etmenTamamla(t, ilk = true) {
  const muh = t.karakterler.filter(k => k.etmen === 'muhatap' && k.durum !== 'red');
  if (ilk) for (const b of t.bilgiler) {
    const k = t.karakterler.find(x => x.gid === b.kim);
    if (k && k.etmen !== 'muhatap' && muh.length) { b.gerekce = (b.gerekce ? b.gerekce + ' ' : '') + 'Bilginin sahibi konuşmayan bir etmen olduğu için ' + muh[0].ad + ' karakterine atanmıştır.'; b.kim = muh[0].gid; }
  }
  if (ilk) t.bilgiler = t.bilgiler.filter(b => (t.karakterler.find(x => x.gid === b.kim) || {}).etmen === 'muhatap');
  for (const k of t.karakterler.filter(x => x.etmen === 'tanik')) {
    const l = t.karakterler.filter(x => x !== k && (x.etmen === 'muhatap' || x.etmen === 'tanik'));
    if (!k.etkilenir || !l.some(x => x.gid === k.etkilenir)) k.etkilenir = l.length ? (kimBul(l, k._etkilenir || '') || l[0]).gid : '';
    if (!Number.isFinite(k.oran)) k.oran = 50;
    delete k._etkilenir;
  }
  for (const k of t.karakterler) {
    if (k.etmen === 'edilgen' && !k.bek && !k.kac) {
      const set = VS.EYLEM_SETI[{poliklinik: 'yanitsiz', atolye: 'isKazasi'}[t.meta.ortam]];
      if (set) Object.assign(k, {bek: set.l.filter(x => x[1] === 'beklenen').map(x => x[0]).join('\n'), kac: set.l.filter(x => x[1] === 'kacinilmali').map(x => x[0]).join('\n')});
    }
    if (k.etmen === 'rehber' && !k.yonerge) k.yonerge = 'Gerekirse benden ipucu isteyebilirsiniz.';
  }
}
/* Öğrenci sahnede karakter olmaz: rolü öğrencinin rolüyle örtüşen ve senaryoda adı geçmeyen karakter, görüşülecek başka biri varsa reddedilmiş olarak gelir */
const OGRENCI_SOZ = /ogrenci|student|studierend|estudiante|alumn[oa]|etudiant|studente|студент|学生|學生|छात्र|विद्यार्थी/;
const OGRENCI_SIFAT = /^(universite|lisans|onlisans|sinif|bolum|fakulte|birinci|ikinci|ucuncu|dorduncu|yeni|genc|katilimci|katilan|danisan|university|undergraduate|college|year|first|second|third|fourth|fresh|new|universitari|primer|segund|tercer|curso|nuev|universitaire|premiere|deuxieme|troisieme|annee|nouve|licence|universitat|erste|zweite|dritte|jahr|semester|neue|primo|secondo|terzo|anno|nuov|университет|первого|второго|третьего|курса|нов)/;
function ogrenciAyikla(t, metinS) {
  const soz = s => normal(s).split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 3), rol = soz(t.meta.ogrenciRolu), met = normal(metinS), kok = normal(t.meta.ogrenciRolu).split(' ')[0].slice(0, 6);
  /* Senaryoda öğrenciyi niteleyen sözcükler: "Bilgisayar mühendisliği üçüncü sınıf öğrencisi" → bilgisayar, mühendisliği, üçüncü, sınıf */
  const ilkO = met.search(OGRENCI_SOZ), onSoz = new Set(ilkO > 0 ? soz(met.slice(Math.max(0, ilkO - 60), ilkO)) : []);
  /* "Hemşirelik öğrencisi" gibi bir anlatımda öğrencinin rolü "Hemşire" olarak okunur; sahnedeki "Öğrenci" yine öğrencinin kendisidir */
  if (kok.length > 3 && new RegExp(kok.replace(/[^\p{L}]/gu, '') + '\\p{L}* (bolumu )?(ogrenci|stajyer|aday)', 'u').test(met)) rol.push('ogrenci', 'stajyer', 'aday');
  for (const k of t.karakterler) {
    const r = soz(String(k.rol).split(',')[0]);
    /* Danışmanlık ve oryantasyonda "Üniversite öğrencisi", "Yeni öğrenci" gibi roller de öğrencinin kendisidir */
    const kendi = kendisiMi() && OGRENCI_SOZ.test(normal(k.rol)) && r.every(w => OGRENCI_SOZ.test(w) || OGRENCI_SIFAT.test(w) || onSoz.has(w));
    if (!(kendi || (r.length && r.every(w => rol.some(x => x.startsWith(w) || w.startsWith(x))))) || adGecer(k.ad, metinS)) continue;
    if (!t.karakterler.some(x => x !== k && x.durum !== 'red' && x.etmen === 'muhatap')) continue;
    k.durum = 'red';
    k.gerekce = VS.t('Rolü öğrencinin rolüyle aynı olduğu için sahneye alınmamıştır; gerektiğinde onaylayabilirsiniz.') + (k.gerekce ? ' ' + k.gerekce : '');
  }
}
/* Danışmanlık ve oryantasyonda öğrenci olaya kendisi olarak katılır; bilgiler sır değil, öğrencinin sorarak öğreneceği konulardır */
const kendisiMi = () => (VS.OLAY_TURU[H.girdi.tur || 'ders'] || VS.OLAY_TURU.ders).konum === 'kendisi';
const hedefler = () => { try { return kendisiMi() ? S.hedefler(H.girdi.metin, olayDili()) : []; } catch (e) { return []; } };
const kokKume = (s, haric) => new Set(icerikKokleri([[s, 1]], haric).keys());
const ortakKok = (a, b) => [...a].filter(x => b.has(x)).length;
/* Senaryoda yazılan her öğrenme hedefi ayrı bir bilgi olur; böylece her hedefin kendi görevi ve soruları bulunur. Dil modeli birden çok hedefi tek
   bilgide toplamışsa anahtar sözcükler hedeflere dağıtılır. Bilgiler doğru soru sorulduğunda açılır: eşikleri başlangıç güveninin altındadır. */
/* l: başlıklar; eski: dil modelinin yazdığı bilgiler. Her başlık için en çok uyan bilgi kullanılır; uyan bilgi yoksa yenisi açılır */
function bilgiDagit(l, eski, haric, vars) {
  const H1 = l.map(ad => ({ad, k: kokKume(ad, haric)})), alinan = new Set(), ilkGelen = new Set();
  /* Yalnızca bir başlıkta geçen kök o başlığı ötekilerden ayırır */
  const ayirt = h => new Set([...h.k].filter(x => !H1.some(y => y !== h && y.k.has(x))));
  /* Başka bir bilgiyi ya da senaryonun açık bölümünü anlatan sözcük, başlıkta geçmiyorsa bu bilginin anahtar sözcüğü olmaz */
  const baska = eski.map(b => [b, kokKume(b.baslik, haric)]).concat(vars.acik ? [[null, kokKume(vars.acik, haric)]] : []);
  const yeni = H1.map(h => {
    const oz = ayirt(h), puan = b => ortakKok(kokKume(b.baslik, haric), oz) * 2 + ortakKok(kokKume(String(b.anahtar || '').replace(/,/g, ' '), haric), oz);
    const es = eski.map(b => [b, puan(b)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1])[0], b = es && es[0];
    const uyan = b ? String(b.anahtar || '').split(',').map(x => x.trim()).filter(x => { const k = kokKume(x, haric); return k.size && ![...k].some(r => !h.k.has(r) && baska.some(([e, q]) => e !== b && q.has(r))) && !H1.some(y => y !== h && ortakKok(k, ayirt(y)) >= ortakKok(k, oz) && ortakKok(k, ayirt(y)) > 0); }) : [];
    if (b) alinan.add(b);
    return Object.assign({durum: 'bekliyor', kim: b ? b.kim : vars.kim, baslik: h.ad, anahtar: anahtarSec(uyan, [...icerikKokleri([[h.ad, 2]], haric).values()].map(g => g.soz), h.ad), esik: b ? b.esik : vars.esik,
      ipucu: b && !ilkGelen.has(b) && ilkGelen.add(b) ? b.ipucu : null, gerekce: vars.gerekce}, vars.ek);
  });
  /* Aynı ipucu nesnesi yalnızca ilk eşleşen bilgide kalır */
  const ip = new Set();
  for (const b of yeni) if (b.ipucu) { const a = b.ipucu.nesne + b.ipucu.baslik; if (ip.has(a)) b.ipucu = null; ip.add(a); }
  return yeni.concat(eski.filter(b => !alinan.has(b) && !H1.some(h => { const k = kokKume(b.baslik, haric), o = ortakKok(k, h.k); return o >= 2 && o >= k.size * 0.75; })));
}
const adKokleri = t => t.karakterler.map(x => ilkAd(x.ad)).filter(w => w.length > 2);
const bilgiNo = t => t.bilgiler.forEach((b, i) => { b.gid = 'b' + (i + 1); });
function hedefBilgi(t) {
  const muh = t.karakterler.filter(k => k.durum !== 'red' && k.etmen === 'muhatap');
  if (!kendisiMi() || !muh.length) return;
  const l = hedefler();
  if (l.length > 1) {
    t.bilgiler = bilgiDagit(l, t.bilgiler.slice(), adKokleri(t), {kim: muh[0].gid, esik: 50, gerekce: VS.t('Senaryoda öğrencinin öğreneceği yazılan bilgidir.'), ek: {hedef: true}}).slice(0, 8);
    bilgiNo(t);
  }
  for (const b of t.bilgiler) { const k = t.karakterler.find(x => x.gid === b.kim); if (k) b.esik = Math.max(5, Math.min(b.esik, k.guven - 5)); }
}
/* Konu adlarında tek başına bir konuyu anlatmayan kökler: "Sigorta giriş prosedürü" ile "Sigorta girişinin nasıl yapıldığı" aynı konudur */
const GENEL_KOK = /^(prosed|surec|islem|detay|ayrint|genel|bilgi|hakk|konu|adim|yontem|process|procedure|detail|general|step|overview)/;
/* Yanıtı vermeyen, yalnızca yardım ya da yönlendirme bildiren cümleler */
const BOS_YANIT = {tr: /(yard[ıi]mc[ıi] ol|hat[ıi]rlatma|(ver|anlat|a[çc][ıi]kla|listele|iste|haz[ıi]rla|payla[şs]|sa[ğg]la|yap|gösterebil)[ıiuüae]*(y|n)?[ae]?bilirim|size .*(verebilir|anlatabilir|listeleyebilir)|ilgili birim|kontrol e(t|d)|detayland[ıi]r|g[öo]r[üu][şs]melisiniz|hakk[ıi]nda bilgi (al|ver))/i,
  en: /(can help|be able to help|remind you|can (give|provide|list|explain|tell|share|send)|let me (check|know)|contact the (relevant|related)|check with|for more information)/i};
const SAYI = {tr: /\d|(^|[^\p{L}])(iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan|yüz|bin|yarım|bir (gün|hafta|ay|yıl|dönem|saat))(?=[^\p{L}]|$)/iu,
  en: /\d|\b(two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty|sixty|hundred|half|(one|a) (day|week|month|year|semester|hour))\b/i};
const SAYI_ISTER = /(kaç|ne kadar|ne zaman|süre|tarih|saat|ücret|miktar|son gün|how (many|much|long|often)|when|date|deadline|duration|length|hours|fee|cost|price)/i;
/* Başlıktaki soruyu yanıtlayan cümle ve onun başka söylenişleri açılışta kalır; ek ayrıntılar yeniden sorulduğunda söylenir */
function asilYanit(baslik, acan, hepsi, haric) {
  const l = [...new Set(acan.concat(hepsi))];
  if (l.length < 2) return null;
  const bk = kokKume(baslik, haric), ister = SAYI_ISTER.test(baslik), bos = BOS_YANIT[olayDili()] || /$^/, sayi = SAYI[olayDili()] || /\d/;
  const puan = l.map(y => { const o = bk.size ? ortakKok(bk, kokKume(y, haric)) / bk.size : 0, n = sayi.test(y); return 2 * o + (n ? (ister ? 1 : 0.2) : 0) - (bos.test(y) ? 1 : 0) + (acan.includes(y) ? 0.3 : 0); });
  const en = Math.max(...puan), i = puan.indexOf(en), v = y => VS.dil.vektor(y, olayDili()), sayiG = new RegExp(sayi.source, sayi.flags + 'g'), sayilar = y => (y.match(sayiG) || []).map(normal).sort().join(' ');
  const digeri = (y, j) => j !== i && puan[j] >= en - 0.8 && !bos.test(y) && (VS.dil.cumleBenzerlik(v(y), v(l[i])) >= 0.45 || (ister && sayi.test(y) && sayilar(y) === sayilar(l[i]) && puan[j] >= en - 0.4));
  const acilis = [l[i]].concat(l.filter(digeri)).slice(0, VAR_EN), devam = l.filter(y => !acilis.includes(y));
  return {acilis, devam: devam.filter(y => !bos.test(y)).concat(devam.filter(y => bos.test(y)))};
}
function taslakAl(j) {
  if (!j || typeof j !== 'object' || !Array.isArray(j.karakterler) || !j.karakterler.length) throw bicimHatasi();
  const g = H.girdi, z = ZORLUK[g.zorluk] || ZORLUK.orta;
  /* Senaryoda mekân açıkça adlandırılmışsa (ör. "laboratuvarda"): Dil modelinin seçtiği ortam senaryoda adı geçen mekânlardan biriyse korunur; değilse metinde ilk adı geçen mekân kullanılır */
  let acik = [];
  try { acik = S.ortamlarAcik(g.metin); } catch (e) { acik = []; }
  const llmOrtam = ORTAM_AD[j.ortam] ? j.ortam : null;
  const ortam = g.ortam === 'foto' && g.foto ? 'foto' : g.ortam !== 'otomatik' ? g.ortam : acik.length ? (llmOrtam && acik.includes(llmOrtam) ? llmOrtam : acik[0]) : (llmOrtam || 'bos');
  let acikRol = null;
  try { acikRol = S.rolAcik(g.metin); } catch (e) { acikRol = null; }
  const t = {meta: {gid: 'meta', durum: 'bekliyor', ad: metin(j.ad, 80) || 'Yeni olay', alan: g.alan.trim() || metin(j.alan, 60), ogrenciRolu: kendisiMi() ? CI('Öğrenci') : g.ogrenciRolu.trim() || acikRol || metin(j.ogrenciRolu, 60) || 'Uzman',
    brifing: metin(j.brifing, 900), jargon: metin(j.jargon, 200), sureDk: g.sureDk, ortam}, karakterler: [], bilgiler: []};
  for (const k of j.karakterler.slice(0, 4)) {
    const ad = metin(k && k.ad, 40);
    if (!ad || t.karakterler.some(x => normal(x.ad) === normal(ad))) continue;
    t.karakterler.push({gid: 'k' + (t.karakterler.length + 1), durum: 'bekliyor', ad, rol: metin(k.rol, 60) || CI('Danışan'), yas: Math.round(sayiAl(k.yas, 3, 100, 35)), cinsiyet: k.cinsiyet === 'erkek' ? 'erkek' : 'kadin',
      guven: Math.round(sayiAl(k.guven, 0, 100, z.guven)), gerginlik: Math.round(sayiAl(k.gerginlik, 0, 100, z.gerginlik)), hassasiyet: ondalik(sayiAl(k.hassasiyet, 0.5, 2, z.kat)), savunma: ondalik(sayiAl(k.savunma, 0.5, 2, z.kat)),
      acilis: metin(k.acilis, 300) || CI('Merhaba.'), gerekce: metin(k.gerekce, 300), etmen: etmenAl(k.etmen), ...eylemAl(k.eylemler),
      yonerge: metin(k.yonerge, 400), ipuclari: satirlar(k.ipuclari, 300, 5), _etkilenir: metin(k.etkilenir, 60), oran: 50});
  }
  if (!t.karakterler.length) throw bicimHatasi();
  /* Dil modeli türü atlamışsa senaryodaki ifadelerden tahmin edilir */
  for (const k of t.karakterler) if (k.etmen === 'muhatap') { const tah = etmenTahmin(g.metin, k); if (tah !== 'muhatap' && !(j.karakterler.find(x => x && metin(x.ad, 40) === k.ad) || {}).etmen) k.etmen = tah; }
  ogrenciAyikla(t, g.metin);
  const turler = new Set(IPUCU_TUR().map(x => x[0]));
  for (const b of (Array.isArray(j.gizliBilgiler) ? j.gizliBilgiler : []).slice(0, 8)) {
    const baslik = metin(b && b.baslik, 80);
    if (!baslik) continue;
    const ip = b.ipucu && typeof b.ipucu === 'object' && turler.has(b.ipucu.nesne) ? {nesne: b.ipucu.nesne, baslik: metin(b.ipucu.baslik, 60) || VS.KATALOG[b.ipucu.nesne].ad, aciklama: metin(b.ipucu.aciklama, 300)} : null;
    t.bilgiler.push({gid: 'b' + (t.bilgiler.length + 1), durum: 'bekliyor', kim: kimBul(t.karakterler.filter(x => x.durum !== 'red'), metin(b.sahibi, 60)).gid, baslik, anahtar: anahtarSec(b.anahtar, [...icerikKokleri([[baslik, 2], [b.gerekce, 1]], t.karakterler.map(x => ilkAd(x.ad)).filter(w => w.length > 2)).values()].sort((x, y) => y.n - x.n).slice(0, 6).map(g => g.soz), baslik),
      esik: Math.round(sayiAl(b.esik, 0, 100, (z.esik[0] + z.esik[1]) / 2)), ipucu: ip, gerekce: metin(b.gerekce, 300)});
  }
  kuralTamamla(t, g, z);
  etmenTamamla(t);
  hedefBilgi(t);
  t.gosterge = [];
  for (const k of t.karakterler) if (gostergeUygun(k) && k.durum !== 'red') {
    const kj = j.karakterler.find(x => x && metin(x.ad, 40) === k.ad) || {};
    for (const x of (Array.isArray(kj.gostergeler) ? kj.gostergeler : []).slice(0, 4)) {
      const ad = x && metin(typeof x === 'string' ? x : x.tur, 40), tur = VS.GOSTERGE[ad] ? ad : VS.GOSTERGE_SIRA.find(y => normal(VS.GOSTERGE[y].ad) === normal(ad || ''));
      if (!tur || t.gosterge.some(y => y.kim === k.gid && y.tur === tur) || t.gosterge.filter(y => y.kim === k.gid).length >= 3) continue;
      gostergeOge(t, k.gid, tur, sayiAl(x.bas, 5, 95, VS.GOSTERGE[tur].bas), metin(x.gerekce, 300));
    }
  }
  gostergeTamamla(t);
  const anahtarlar = gizliAnahtarlar(t.bilgiler, acikKelimeler(t.karakterler, '', g.metin));
  /* Olayın adını ve brifingi öğrenci görüşmeden önce okur; gizli bilgiyi ele veriyorsa senaryonun açık cümlelerinden kurulan karşılığı konur */
  adBrifing(t, g, anahtarlar);
  for (const k of t.karakterler) if (sizdiriyor(k.acilis, anahtarlar)) {
    k.gerekce = (k.gerekce ? k.gerekce + ' ' : '') + 'Dil modelinin önerdiği açılış cümlesi ("' + k.acilis + '") gizli bilgiyi ele verdiği için nötr bir açılış konulmuştur.';
    k.acilis = NOTR[olayDili()];
  }
  return t;
}
/* Dil modelinin atladığı kişi ve gizli bilgileri kural tabanlı ayrıştırıcının bulduklarıyla tamamlar.
   Eklenen öğeler de onay bekler ve gerekçelerinde kaynakları yazılıdır. */
function kuralTamamla(t, g, z) {
  let d;
  try { d = S.ayristir(g.metin); } catch (e) { return; }
  const metinS = ' ' + normal(g.metin).replace(/[^a-z0-9\s]/g, ' ') + ' ';
  const ilk = ilkAd;
  const harita = new Map();
  for (const k of d.karakterler) {
    const ia = ilk(k.ad), adli = !!ia && metinS.includes(' ' + ia + ' ');
    let c = adli ? t.karakterler.find(x => ilk(x.ad) === ilk(k.ad)) : null;
    if (!c && !adli) c = t.karakterler.find(x => normal(x.rol).startsWith(normal(k.rol)) && ![...harita.values()].includes(x.gid));
    if (!c && adli && t.karakterler.length < 4) {
      c = {gid: 'k' + (t.karakterler.length + 1), durum: 'bekliyor', ad: k.ad, rol: k.rol + (k.yasBelli ? ', ' + k.yas + ' yaşında' : ''), yas: k.yas, cinsiyet: k.cinsiyet || 'kadin',
        guven: z.guven, gerginlik: z.gerginlik, hassasiyet: z.kat, savunma: z.kat, acilis: 'Merhaba.', gerekce: 'Dil modeli bu kişiyi atlamıştır; kural tabanlı ayrıştırıcı senaryodan eklemiştir.', etmen: 'muhatap', oran: 50};
      c.etmen = etmenTahmin(g.metin, c);
      t.karakterler.push(c);
    }
    if (c) harita.set(k, c.gid);
  }
  const kokler = s => new Set(normal(s).split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 3).map(w => w.slice(0, 4)));
  for (const b of d.bilgiler) {
    const kim = harita.get(b.sahip);
    if (!kim) continue;
    /* Aynı bilgi modelin yazdıkları arasında farklı sözcük çekimleriyle bulunabilir; karakterin adı dışında iki ortak kök yeterli sayılır */
    const anahtar = VS.anahtarlar(b.anahtar), adK = kokler(b.sahip.ad), bk = [...kokler(b.baslik)].filter(w => !adK.has(w));
    const kapsandi = t.bilgiler.some(x => { if (x.kim !== kim) return false; const m = x.baslik + ' ' + x.anahtar + ' ' + (x.gerekce || ''), k = kokler(m); return bk.filter(w => k.has(w)).length >= 2 || VS.eslestir(VS.kelimeler(m), anahtar).n > 0; });
    if (kapsandi || t.bilgiler.length >= 8) continue;
    const ip = b.ipucuTip && S.IPUCU[b.ipucuTip] && VS.KATALOG[b.ipucuTip] ? {nesne: b.ipucuTip, baslik: S.IPUCU[b.ipucuTip][0], aciklama: S.IPUCU[b.ipucuTip][1]} : null;
    t.bilgiler.push({gid: 'b' + (t.bilgiler.length + 1), durum: 'bekliyor', kim, baslik: b.baslik, anahtar: b.anahtar, esik: Math.max(20, Math.min(90, b.esik + z.fark)), ipucu: ip,
      gerekce: 'Dil modeli bu bilgiyi atlamıştır; kural tabanlı ayrıştırıcı senaryodaki şu cümleden eklemiştir: ' + b.kaynak, _k: {acilis: b.acilis, devam: b.devam, ornek: b.ornek}});
  }
  sakliBilgi(t, g, z);
}
/* Senaryoda karakterin sakladığı ya da ancak sorulunca anlattığı yazılan her durum ayrı bir bilgidir: "peşin ödeme yaptığını, parayı iki ay sonra
   aldığını ve kira artışını ortağından sakladığını anlatmaktan çekinir". Dil modeli bunları tek bilgide toplamışsa bilgi bölünür; böylece kirayı soran
   öğrenci ödemelerle ilgili bir yanıt almaz. Modelin yazmadığı durum yeni bir öğe olarak eklenir. */
function sakliBilgi(t, g, z) {
  if (olayDili() !== 'tr' || !S.sakliYan) return;
  const muh = t.karakterler.filter(k => k.durum !== 'red' && muhatapMi(k)), haric = adKokleri(t), sahip = new Map();
  for (const y of S.sakliYan(g.metin)) {
    /* "Ayla Hanım … eşi Cemal Bey'den gizlemektedir": bilgiyi saklayan, çıkma durumundaki kişi değildir */
    const l = muh.filter(x => adGecer(x.ad, y.cumle)), cikma = x => new RegExp(ilkAdYazi(x.ad).replace(/[^\p{L}]/gu, '.') + "(?:\\s+(?:Bey|Hanım|Usta|Hoca))?['’]?[dt][ae]n(?!\\p{L})", 'u').test(y.cumle);
    const k = l.find(x => !cikma(x)) || l[0] || (muh.length === 1 ? muh[0] : null);
    if (k) sahip.set(k, (sahip.get(k) || []).concat(y.basliklar(ilkAdYazi(k.ad)).map(ad => ({ad, cumle: y.cumle}))));
  }
  const esik = Math.max(20, Math.min(90, Math.round((z.esik[0] + z.esik[1]) / 2)));
  const sakliCumle = new Set(S.sakliYan(g.metin).map(y => y.cumle)), acikCumle = S.cumleler(g.metin).filter(c => !sakliCumle.has(c)).join(' ');
  for (const [k, l] of sahip) {
    const kendi = t.bilgiler.filter(b => b.kim === k.gid);
    if (l.length > 1 && kendi.length < l.length) {
      /* Ayrıştırıcının aynı cümleden eklediği bilgi, cümle bölündüğünde yinelenmez */
      const kalan = kendi.filter(b => !(b._k && l.some(x => String(b.gerekce || '').includes(x.cumle))));
      t.bilgiler = t.bilgiler.filter(b => b.kim !== k.gid).concat(bilgiDagit(l.map(x => x.ad), kalan, haric, {kim: k.gid, esik, acik: acikCumle, gerekce: VS.t('Senaryoda karakterin sakladığı yazılan bilgidir.')})).slice(0, 8);
      continue;
    }
    for (const x of l) {
      const bk = kokKume(x.ad, haric), kapsandi = t.bilgiler.some(b => ortakKok(bk, kokKume(b.baslik + ' ' + String(b.anahtar || '').replace(/,/g, ' ') + ' ' + (b.gerekce || ''), haric)) >= Math.max(2, bk.size * 0.6));
      if (kapsandi || t.bilgiler.length >= 8) continue;
      t.bilgiler.push({durum: 'bekliyor', kim: k.gid, baslik: x.ad, anahtar: anahtarSec([], [...icerikKokleri([[x.ad, 2]], haric).values()].map(y => y.soz), x.ad), esik, ipucu: null,
        gerekce: 'Dil modeli bu bilgiyi atlamıştır; kural tabanlı ayrıştırıcı senaryodaki şu cümleden eklemiştir: ' + x.cumle});
    }
  }
  bilgiNo(t);
}
const veListe = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' ve ' + l[l.length - 1] : l[0] || '');
const rolKisa = k => String(k.rol || '').split(',')[0].trim().toLocaleLowerCase('tr-TR');
function adBrifing(t, g, anahtarlar) {
  const kisi = t.karakterler.filter(k => k.durum !== 'red' && muhatapMi(k)), not = [];
  let d = null;
  if (olayDili() === 'tr') try { d = S.ayristir(g.metin); } catch (e) { d = null; }
  if (sizdiriyor(t.meta.ad, anahtarlar)) {
    not.push(VS.t('Dil modelinin önerdiği ad ("{ad}") gizli bilgiyi ele verdiği için değiştirilmiştir.', {ad: t.meta.ad}));
    t.meta.ad = d ? d.adOn + ': ' + veListe(kisi.map(rolKisa).filter(Boolean)) : kisi.map(k => k.ad).join(', ') || t.meta.alan;
  }
  const cumle = String(t.meta.brifing || '').split(/(?<=[.!?。！？])\s*/).filter(Boolean), temiz = cumle.filter(c => !sizdiriyor(c, anahtarlar));
  if (temiz.length < cumle.length) {
    not.push(VS.t('Brifingde gizli bilgiyi ele veren cümle çıkarılmıştır.'));
    t.meta.brifing = temiz.length ? temiz.join(' ') : d ? d.acikCumleler.slice(0, 1).concat(veListe(kisi.map(k => k.ad)) + ' ile görüşerek durumu anlamaya çalışınız.').join(' ') : '';
  }
  if (not.length) t.meta.gerekce = not.join(' ');
}
function taslakKural() {
  const g = H.girdi, z = ZORLUK[g.zorluk] || ZORLUK.orta;
  const d = S.ayristir(g.metin);
  const ortam = g.ortam === 'foto' && g.foto ? 'foto' : g.ortam !== 'otomatik' ? g.ortam : d.ortam;
  const t = {meta: {gid: 'meta', durum: 'bekliyor', ad: d.ad, alan: g.alan.trim() || d.alan, ogrenciRolu: g.ogrenciRolu.trim() || d.ogrRol, brifing: d.brifing, jargon: d.jargon, sureDk: g.sureDk, ortam}, karakterler: [], bilgiler: []};
  const harita = new Map();
  d.karakterler.forEach((k, i) => {
    const gid = 'k' + (i + 1);
    harita.set(k, gid);
    t.karakterler.push({gid, durum: 'bekliyor', ad: k.ad, rol: k.rol + (k.yasBelli ? ', ' + k.yas + ' yaşında' : ''), yas: k.yas, cinsiyet: k.cinsiyet || 'kadin',
      guven: z.guven, gerginlik: z.gerginlik, hassasiyet: z.kat, savunma: z.kat, acilis: i === 0 ? d.acilis : (k.yas < 18 ? 'Merhaba...' : 'Merhaba, hoş geldiniz.'), gerekce: '', oran: 50});
    const son = t.karakterler[t.karakterler.length - 1];
    son.etmen = etmenTahmin(g.metin, son);
  });
  d.bilgiler.forEach((b, i) => {
    const ip = b.ipucuTip && S.IPUCU[b.ipucuTip] && VS.KATALOG[b.ipucuTip] ? {nesne: b.ipucuTip, baslik: S.IPUCU[b.ipucuTip][0], aciklama: S.IPUCU[b.ipucuTip][1]} : null;
    t.bilgiler.push({gid: 'b' + (i + 1), durum: 'bekliyor', kim: harita.get(b.sahip) || 'k1', baslik: b.baslik, anahtar: b.anahtar, esik: Math.max(20, Math.min(90, b.esik + z.fark)), ipucu: ip,
      gerekce: b.kaynak ? 'Senaryodaki cümle: ' + b.kaynak : '', _k: {acilis: b.acilis, devam: b.devam, ornek: b.ornek}});
  });
  if (kendisiMi()) t.meta.ogrenciRolu = CI('Öğrenci');
  ogrenciAyikla(t, g.metin);
  const sahnede = t.karakterler.filter(k => k.durum !== 'red');
  if (sahnede.length < t.karakterler.length && d.adOn) t.meta.ad = d.adOn + ': ' + veListe(sahnede.map(rolKisa).filter(Boolean));
  for (const b of t.bilgiler) if (!sahnede.some(k => k.gid === b.kim)) b.kim = (sahnede.find(k => k.etmen === 'muhatap') || sahnede[0]).gid;
  etmenTamamla(t);
  hedefBilgi(t);
  gostergeTamamla(t);
  /* Görüşülmeyen etmenler ya da sahneye alınmayan bir kişi varsa brifing yeniden kurulur */
  if (t.karakterler.some(k => k.etmen !== 'muhatap' || k.durum === 'red')) {
    const liste = l => { const x = l.map(k => k.ad + (k.rol ? ' (' + k.rol.toLocaleLowerCase('tr-TR') + ')' : '')); return x.length > 1 ? x.slice(0, -1).join(', ') + ' ve ' + x[x.length - 1] : x[0]; };
    const tur = e => sahnede.filter(k => k.etmen === e);
    const giris = String(t.meta.brifing || '').split(/(?<=[.!?])\s+/).filter(c => c && !/ile görüşerek durumu anlamaya|Görüşmeden önce ortamı/.test(c)).slice(0, 2);
    const p = [];
    if (tur('edilgen').length) p.push(liste(tur('edilgen')) + ' üzerinde gerekli değerlendirme ve uygulamaları yapınız.');
    if (tur('muhatap').length) p.push(liste(tur('muhatap')) + ' ile görüşerek durumu anlamaya çalışınız.');
    if (tur('rehber').length) p.push(liste(tur('rehber')) + ' size yol gösterecektir; gerektiğinde ipucu isteyebilirsiniz.');
    p.push('Ortamı inceleyiniz ve ipuçlarını gözden kaçırmayınız.');
    t.meta.brifing = giris.concat(p).join(' ');
  }
  return t;
}
/* Olaya yazılan varsayılan cümleler olayın dilindedir */
const CI = (m, p) => VS.icerikMetni(olayDili(), m, p);
const varsayilanKacamak = genc => (genc ? CI('Bilmem... Bir şey yok.\nÖyle işte, önemli bir şey değil.') : CI('Bu konuda söylenecek pek bir şey yok.\nŞimdilik bu konuya girmesek.'));
const varsayilanSatir = (kid, b, genc) => {
  const r = b._k || {};
  if (kendisiMi()) return {gid: `d:${kid}:b:${b.gid}`, bid: b.gid, durum: 'bekliyor', acilis: r.acilis || CI('Bu konuda size bilgi verebilirim.'), kacamak: CI('Tam olarak neyi öğrenmek istediğinizi söyler misiniz?'),
    ima: CI('Merak ettiğiniz konuyu açıkça sorabilirsiniz.'), devam: r.devam || '', ornek: r.ornek || ''};
  return {gid: `d:${kid}:b:${b.gid}`, bid: b.gid, durum: 'bekliyor', acilis: r.acilis || CI('Aslında bununla ilgili size söylemediğim bir şey var.'),
    kacamak: varsayilanKacamak(genc),
    ima: genc ? CI('Bazı şeyler pek iyi gitmiyor aslında.') : CI('Her şey göründüğü gibi değil aslında.'), devam: r.devam || '', ornek: r.ornek || ''};
};
function diyalogKural(kid) {
  const t = H.t, k = t.karakterler.find(x => x.gid === kid), genc = k.yas < 18;
  const sablon = S.KONU[t.meta.ortam] || S.KONU.ev;
  const D = {durum: 'hazir', kaynak: 'kural', acilis: {gid: `d:${kid}:acilis`, durum: 'bekliyor', metin: k.acilis},
    konular: sablon.map((x, i) => ({gid: `d:${kid}:t${i + 1}`, durum: 'bekliyor', ad: x[0], anahtar: x[1], ornek: '', temkinli: x[2], acik: x[3]})), bilgi: {}, araya: []};
  onayli(t.bilgiler).filter(b => b.kim === kid).forEach(b => { D.bilgi[b.gid] = varsayilanSatir(kid, b, genc); });
  return D;
}
/* Şemasız yanıtlarda bölümler bir konunun içine yazılmış olabilir; bölüm, bulunduğu yerden alınır. Başlıkla adlandırılan gizli bilgiler diziye çevrilir */
function bolumBul(j, ad, derin = 0) {
  if (!j || typeof j !== 'object' || derin > 3) return null;
  if (!Array.isArray(j) && j[ad] && typeof j[ad] === 'object') return j[ad];
  for (const x of Object.values(j)) { const r = bolumBul(x, ad, derin + 1); if (r) return r; }
  return null;
}
const diziYap = (x, ad = 'baslik') => (Array.isArray(x) ? x : x && typeof x === 'object' ? Object.entries(x).filter(([, y]) => y && typeof y === 'object').map(([k, y]) => Object.assign({[ad]: k}, y)) : []).filter(y => y && typeof y === 'object');
/* Örnek sorular öğrencinin ağzındandır: karakterin kendi durumunu anlattığı düz cümleler ve kendisi için sorduğu sorular elenir */
const KENDI_SORUSU = /(^|[^\p{L}])(kendimi|\p{L}+(dığım|diğim|duğum|düğüm|tığım|tiğim|tuğum|tüğüm)\p{L}*|\p{L}+m[ae]m gerek\p{L}*|\p{L}+m[ae]l[ıi]y[ıi]m)([^\p{L}]|$)/iu;
const soruL = x => { const l = satirlar(x, 160, 8).split('\n').filter(y => y && !(olayDili() === 'tr' && KENDI_SORUSU.test(y))), s = l.filter(y => /[?？]\s*$/.test(y)); return s.length >= 2 ? s : l; };
/* Anahtar sözcükler dizi ya da virgüllü metin olarak gelebilir; cümle olarak yazılmışsa ayırt edici sözcüklerine ayrılır. Her konuşmada geçen
   sözcükler ("durum", "nasıl", "gizli") ve alan adları anahtar sözcük sayılmaz. */
const ANAHTAR_DISI = {tr: /^([a-z]*[aeiu]bil(ir|iyor|ecek|di|mek|mis|en|se)|gerek|olacak|miy[ia]|muy[ua]|ilgil|isle(r$|y)|isli|belirl|uygun$|mumkun|ozel$|yeni$|temkin|acik$|acikca|acilis|kacamak|ima$|devam($|i$|ed|et)|gizl|sakl|durum|konu($|s|yu|ya|nu|da|lar)|bilgi($|y|n|m|ler|si$|de)|soru($|s|yu|nu|lar)|sorun($|u$|lar)|zaman|sizi|sizin|size$|bana$|misin|musun|nasil|neden|neler|fark|ettin|eder$|ediyor|etkile(d|n)|hakkin|geliyor|gelen$|kadar|biri$|birsey|sey$|olan$|oluyor|oldu|olur|olmak|olmas|kendi|paylas|anlat|soyle|dusun|hisse|goru(y|s|r|nu)|yapab|yapma|yapiy|yapti|icin|surec|istedi|istiy|isters|istemi|almak|aliyor|bazen|simdi|biraz|gercek|genel$|edil|dogru|altin(a|da)$|bunu|buna$|bunun|bunlar|sekil|gibi$|yine$|daha$|hala$|sebep|onun|onlar|birlikte|kimler|kimse|nere|hangi|herhangi|degil|bile$|diger|belki|belirgin|ozellik|tamam|sadece|acaba|cunku|kalma|kaldi|etmek|etti|sonra|once$|onem|aslin|biliy|bahset|kisim|kismi|sence$|sizce$|nedir|nelerdir|elde$|dair$|cikti$|cikan|cikar|ortaya$|muydu|miydi|misti|bekliy|toplam$|butun|turlu?$|karsilas|karsisin|yuzden|dolayi|asil|hemen|lutfen)/,
  en: /^(guarded|open|opening|evasive|hints?|follow(ing)?|secrets?|hid(e|den|ing)|situations?|topics?|questions?|information|times?|your|yours|you|what|when|how|why|have|does|been|feel(s|ing)?|think(ing)?|thoughts?|tell|told|talk(ing|ed)?|know|like|about|some|things?|anything|notic(e|ed)|share|make|doing|going|with|that|this|these|those|there|could|would|right|really|sometimes|maybe|only|happen(ed|ing)?|help|want)$/};
const anahtarDisi = w => { const n = normal(w); return n.length < 3 || !!(VS.dil && VS.dil.dolguTum && VS.dil.dolguTum.has(n)) || !!(VS.dil && VS.dil.genelMi && VS.dil.genelMi(n)) || !!(ANAHTAR_DISI[olayDili()] && ANAHTAR_DISI[olayDili()].test(n)); };
const sozcukL = x => {
  const l = (Array.isArray(x) ? x : String(x || '').split(',')).map(y => metin(String(y || ''), 60).replace(/[.!?…]+$/, '')).filter(Boolean);
  const l2 = l.flatMap(y => y.split(/\s+/).length > 3 ? y.split(/[^\p{L}\p{M}\p{N}]+/u).filter(w => w.length > 3 && !anahtarDisi(w)) : y.split(/\s+/).every(anahtarDisi) ? [] : [y]);
  return [...new Map(l2.map(y => [normal(y), y])).values()].slice(0, 8).join(', ');
};
/* Kökün doğal yazılışı. Ad-fiiller fiil köküne iner ("araştırma" → "araştır", "gönderilmesi" → "gönder"). Ayıklanan ek kökün son ünlüsünü ya
   da "-la" fiil ekini de almışsa geri konur ("kaygısı" → "kaygı", "projeyi" → "proje", "uygulanan" → "uygula"), yumuşayan ünsüz eski hâline
   döner ("anlaşmazlığı" → "anlaşmazlık"); kalan parça bilinen bir ek değilse sözcüğün kendisi kullanılır ("bakım", "insülin") */
function kokBicim(w, dil = olayDili(), baslik = false) {
  const n = normal(w), U = 'ıiuü';
  if (dil !== 'tr' || n.length !== w.length) return w;
  if (/^gelecek/.test(w)) return 'gelecek';
  const ad = /^(.{4,}?)m[ae](k(t[ae]n?|l[ae].*)?|s[ıi].*|n[ıi].*|y[ıiae]|d[ae]n?|l[ae]r.*|m[ıi]z.*)?$/.exec(w);
  /* "Eğitime", "sisteme", "programa" ad-fiil değildir: "-ma" ekinden önce ünsüz ya da "-la" bulunur */
  if (ad && /([^aeıioöuü]|l[ae])$/.test(ad[1])) { const ed = /^(.{4,}?)[ıiuü]l$/.exec(ad[1]); return ed ? ed[1] : ad[1]; }
  let k = w.slice(0, Math.max(4, VS.dil.kok(w, dil).length)), r = w.slice(k.length);
  if (/^l[ae][mydnts]/.test(r)) { k += r.slice(0, 2); r = r.slice(2); }
  else if (/^[ıiuü]s[ıiuü]/.test(r) || /^[aeıiuü]l[ae]r/.test(r) || /^[aeıiuü]y[aeıiuü]/.test(r) || /^[ıiuü][dt][ae]/.test(r)) { k += r[0]; r = r.slice(1); }
  else if (k.length >= 5 && k.endsWith('s') && /^[ıiuü]n[dıiuüae]/.test(r)) { k = k.slice(0, -1); r = 's' + r; }
  else if (/^m[ıiuü]$/.test(r)) return w.slice(0, -1);
  else if (baslik && /^l[ae]$/.test(r)) return w;
  else if (r.length === 1 && ((baslik && /[ae]/.test(r)) || (U.includes(r) && /([rlynsştpkvz][gk]|c)[ıiuü]$/.test(w)))) return w;
  const fiil = /^(.{4,}?)[dt][ıiuü][ğk]$/.exec(k);
  if (fiil) return fiil[1];
  if (r && r.length <= 2 && !/^(s[ıiuü]|y[ıiuüae]|n[ıiuü]|[ıiuüae]|[dt][ae]|l[ae]|[ıiuü]m)$/.test(r)) return w;
  const yum = {ğ: 'k', c: 'ç', b: 'p', d: 't'}[k[k.length - 1]];
  return yum && /^[aeıiuü]/.test(r) && k.length > 3 ? k.slice(0, -1) + yum : k;
}
/* Anahtar sözcüğün görünen biçimi: ek yalnızca geriye bütün bir sözcük kalıyorsa ayıklanır ("odasını" → "oda", "ayrıldığını" → "ayrıl", "yastığı" →
   "yastık"); bundan emin olunamayan sözcük olduğu gibi kalır ("teslim", "sigorta", "müşteri"). */
const UNLU_DUSEN = {kayd: 'kayıt', izn: 'izin', şehr: 'şehir', resm: 'resim', ism: 'isim', vakt: 'vakit', nakd: 'nakit', şekl: 'şekil', akl: 'akıl', fikr: 'fikir', hükm: 'hüküm', metn: 'metin', kısm: 'kısım', beyn: 'beyin', omz: 'omuz', karn: 'karın', göğs: 'göğüs', ağz: 'ağız'};
function anahtarBicim(w, dil) {
  if (dil !== 'tr' || normal(w).length !== w.length) return w;
  if (/^gelecek/.test(w)) return 'gelecek';
  /* "aldığı", "yaptığı": kısa ve genel fiiller tek başına bir konuyu anlatmaz */
  const kf = /^(al|ver|yap|et|git|gel|gör|ol|kal|bul|at|sat|tut|çık|gir|iç|ye|de|dur|koy|aç|sor|geç|çek|sil|say|yaz|düş|kes|seç|öde|kır|oku)[dt][ıiuü]ğ[ıiuü]/.exec(w);
  if (kf) return /^(öde|kır|oku)$/.test(kf[1]) ? kf[1] : '';
  let m = /^(\p{L}{2,4}?)[ıiuü](?:n?[ıiuüaed].*|m.*|l[ae].*)?$/u.exec(w);
  if (m && UNLU_DUSEN[m[1]]) return UNLU_DUSEN[m[1]];
  m = /^(.{4,}?|öde|oku|ara)m[ae](k(t[ae]n?|l[ae].*)?|s[ıi].*|n[ıi].*|y[ıiae]|d[ae]n?|l[ae]r.*|m[ıi]z.*)?$/.exec(w);
  if (m && /([^aeıioöuü]|l[ae]|öde|oku|ara)$/.test(m[1])) { const ed = /^(.{4,}?)[ıiuü]l$/.exec(m[1]); return ed ? ed[1] : m[1]; }
  for (const re of [/^(.{4,}?)[dt][ıiuü][ğk](?:[ıiuü].*|l[ae]r.*)?$/, /^(.{4,}?)m[ıiuü]ş(?:[ıiuüt].*|l[ae]r.*)?$/, /^(.{3,}[şnt])[ıiuü]m(?:[ıiuü].*|l[ae]r.*)?$/, /^(.{2,}?)l[ae]r(?:[ıi](?:n[ıiae]|n[ıi]n|nd[ae]n?|yl[ae]|m.*)?|[ıi]n|d[ae]n?|[ae])?$/,
    /^(.+[aeıioöuü])s[ıiuü](?:n[ıiuüae]|n[ıiuü]n|nd[ae]n?|yl[ae])?$/, /^(.+[aeıioöuü])y[ıiuüae]$/]) { m = re.exec(w); if (m) return yalin(m[1]); }
  m = /^(.{2,}[^aeıioöuü])[ıiuü]n(?:[ıiuüae]|[ıiuü]n|d[ae]n?)$/.exec(w); if (m) return yalin(m[1]);
  if (/ğ[ıiuüae]$/.test(w)) return w.slice(0, -2) + 'k';
  m = /^(.{4,})[dt][ae]n?$/.exec(w); if (m && w !== 'fakülte') return m[1];
  return w;
}
const yalin = k => k.replace(/ğ$/, 'k').replace(/([^aeıioöuü]|[aeıioöuü])b$/, '$1p').replace(/c$/, 'ç');
/* Metinlerdeki içerik sözcüklerinin kökleri, ağırlıklarıyla: aynı kökün en kısa biçimi alınır ("iğnesi", "iğnesinden" → "iğne") */
function icerikKokleri(parcalar, haric = []) {
  const dil = olayDili(), M = new Map();
  for (const [metinP, ag] of parcalar) for (const w0 of String(metinP || '').split(/[^\p{L}\p{M}\p{N}]+/u)) {
    const w = dil === 'tr' ? w0.toLocaleLowerCase('tr-TR') : w0.toLowerCase(), n = normal(w);
    if (n.length < 4 || /^\d/.test(n) || anahtarDisi(w) || haric.some(h => n.startsWith(h))) continue;
    const k = anahtarBicim(w, dil), kn = normal(k), a = kn.slice(0, 4), g = M.get(a) || {n: 0, soz: k};
    if (!k || (k !== w && anahtarDisi(k))) continue;
    g.n += ag;
    /* Aynı kökün iki biçiminde ortak kısım en az beş harfse ortak kısım kullanılır ("gecikirse", "geciken" → "gecik") */
    if (kn !== normal(g.soz)) { const x = normal(g.soz); let i = 0; while (i < kn.length && kn[i] === x[i]) i++; const kisa = k.length <= g.soz.length ? k : g.soz; g.soz = i >= 5 && kn.length === k.length ? kisa.slice(0, i) : kisa; }
    M.set(a, g);
  }
  return M;
}
/* Konuların anahtar sözcükleri başlıktan ve örnek sorulardan türetilir; başka bir konunun başlığında ya da sorularında da geçen sözcük
   yalnızca bu konunun başlığındaysa kalır. Sözcükleri boşlukla ayrılmayan dillerde konunun adı kullanılır. */
function konuAnahtarlari(konular, haric) {
  const K = konular.map(k => ({bas: icerikKokleri([[k.ad, 3]], haric), hep: icerikKokleri([[k.ad, 3]].concat(k.sorular.map(y => [y, 1])), haric)}));
  return konular.map((k, i) => {
    if (VS.dil && VS.dil.bitisik && VS.dil.bitisik(k.ad)) return [k.ad];
    const l = [...K[i].hep].filter(([a]) => K[i].bas.has(a) ? !K.some((x, j) => j < i && x.bas.has(a)) || K[i].bas.size < 2 : !K.some((x, j) => j !== i && x.hep.has(a)));
    return l.sort((x, y) => y[1].n - x[1].n).slice(0, 7).map(([, g]) => g.soz);
  });
}
/* Küçük modeller yanıtın başına konuşmaya bağlanmayan bir onay sözcüğü koyabilir ("Doğru, bazen zor oluyor.") */
const onayAt = y => { const m = /^(Doğru|Right|True|Correct)[,.]\s+(\S)(.*)$/su.exec(y); return m ? m[2].toLocaleUpperCase(m[1] === 'Doğru' ? 'tr-TR' : 'en-US') + m[3] : y; };
/* Karakter anlatan kişidir; dinleyenin ağzından yazılmış açılış cümleleri ("Sizi dinliyorum", "Ne oldu, anlat bakalım") alınmaz */
const DINLEYEN = {tr: /(^|[^\p{L}])(sizi dinliyorum|seni dinliyorum|anlat(ın|ınız)?( bakalım)|anlatın|anlatınız|anlatır mısın(ız)?|(size|sana) nasıl yardımcı|nasıl yardımcı ol\p{L}+)([^\p{L}]|$)/iu,
  en: /\b(i'?m listening|tell me (about|what|more)|how (can|may) i help|what (brings|seems))\b/i};
const dinleyen = y => { const d = DINLEYEN[olayDili()]; return !!d && d.test(y); };
/* Görüşmeyi açan cümle bir soruya yanıt gibi başlamaz */
const YANIT_BASI = /^(evet|hayır|öyle|tamam|yes|yeah|no|okay|sí|oui|non|ja|nein|sì|是的|はい|да|нет|हाँ|हां)[\s,.!…，。！、]/iu;
/* Modelin yazdığı anahtar sözcükler yetersizse türetilenlerle tamamlanır; ikisi de yoksa konunun adı kullanılır */
function anahtarSec(x, turet, ad) {
  const l = sozcukL(x).split(', ').filter(Boolean);
  if (l.length < 3) for (const w of turet || []) if (l.length < 7 && !l.some(y => normal(y).slice(0, 4) === normal(w).slice(0, 4))) l.push(w);
  return l.join(', ') || ad;
}
/* Küçük modeller sözün başına konuşanın adını yazabilir ("Mert: Ben elimden geleni yaptım."); ad bu karakterinse çıkarılır, başkasınınsa söz alınmaz */
const konusanAt = (y, k, hepsi) => {
  const m = /^\s*["“]?([\p{L}\p{M}. ]{2,40}?)\s*[:：]\s*(.+)$/u.exec(y);
  if (!m) return y;
  const ilk = ilkAd, a = ilk(m[1]);
  return a === ilk(k.ad) ? m[2].replace(/["”]$/, '') : hepsi.some(x => ilk(x.ad) === a) ? '' : y;
};
/* Öğrenci bir karakterden ötekine söz ederken kullandığı yakınlık sözcükleri ("eşiniz", "kızınız") */
const ILISKI = [[/^(es|koca|kari)(i|si|n|$|,| )/, ['eşiniz']], [/anne/, ['anneniz']], [/baba/, ['babanız']], [/kiz/, ['kızınız']], [/ogl|ogul/, ['oğlunuz']], [/kardes|abla|abi/, ['kardeşiniz']], [/hasta/, ['hasta']], [/ogrenci/, ['öğrenci']], [/musteri/, ['müşteri']], [/mudur|yonetici/, ['müdür', 'yönetici']]];
const iliskiSozcuk = k => { const r = normal(k.rol); return olayDili() === 'tr' ? ILISKI.filter(([re]) => re.test(r)).flatMap(x => x[1]).slice(0, 2) : []; };
function diyalogAl(kid, j) {
  if (!j || typeof j !== 'object') throw bicimHatasi();
  j = {acilis: j.acilis, konular: diziYap(bolumBul(j, 'konular'), 'ad'), gizliBilgiler: diziYap(bolumBul(j, 'gizliBilgiler')), araya: diziYap(bolumBul(j, 'araya'))};
  const t = H.t, k = t.karakterler.find(x => x.gid === kid), genc = k.yas < 18;
  /* Konu yanıtları ve açılış cümlesi gizli bilgileri sızdırmamalıdır: itiraf kalıbı taşıyan ya da bir gizli bilginin iki ayrı anahtar
     sözcüğünü birlikte içeren satırlar elenir (başka karakterin bilgisi de dâhil) */
  const acikS = taslakAcik(), gizliSozcuk = gizliAnahtarlar(onayli(t.bilgiler), acikS);
  const sizar = y => sizdiriyor(y, gizliSozcuk);
  /* İtiraf cümlesi bilgiyi gerçekten açan cümledir: bilginin ayırt edici sözcüklerinden en az birini taşır */
  const bilgilerim = onayli(t.bilgiler).filter(b => b.kim === kid), acar = new Map(bilgilerim.map(b => [b, gizliAnahtarlar([b], acikS)[0]]));
  const yanitB = (b, i) => j.gizliBilgiler.find(y => normal(metin(y.baslik)) === normal(b.baslik)) || j.gizliBilgiler[i];
  const acanlar = (b, x) => beyanlar(x && x.acilis, 300, 9).split('\n').filter(y => y && VS.eslestir(VS.kelimeler(y), acar.get(b)).n > 0);
  const itiraf = itirafOlcer(bilgilerim.flatMap((b, i) => acanlar(b, yanitB(b, i))), acikS);
  /* Saklanan durumu olmuş gibi anan soru ("Dozları atladığınızda ne hissettiniz?") bilgi anlatılmadan önce sorulamaz */
  const varsayar = y => olayDili() === 'tr' && VS.kelimeler(y).some(w => /[dt][iu]g[iu]n|m[ae]n[iu]z/.test(w) && gizliSozcuk.some(l => VS.eslestir([w], l).n > 0));
  /* Oryantasyon ve danışmanlıkta bilgi sır olmadığından onu doğrudan soran cümle öğrenciye de önerilebilir */
  const acikBilgi = !H.hedef && kendisiMi(), soruUygun = y => !sizar(y) && !varsayar(y), bilgiSorusu = y => acikBilgi || soruUygun(y);
  const once = H.hedef ? VS.st.vaka.karakterler.find(x => x.id === kid) : null;
  const sec = (l, en = VAR_EN, eski = '') => cesitli(l, satirlarL(eski)).slice(0, en).join('\n');
  const temiz = (x, en = VAR_EN, eski = '') => sec(itirafsiz(beyanlar(x, 300, 9).split('\n').map(y => konusanAt(y, k, t.karakterler)).filter(y => y && !sizar(y)), itiraf).map(onayAt), en, eski);
  const D = {durum: 'hazir', kaynak: kaynak(), acilis: {gid: `d:${kid}:acilis`, durum: 'bekliyor', metin: sec(satirlar(j.acilis, 300, 9).split('\n').filter(y => y && !sizar(y) && !YANIT_BASI.test(y) && !dinleyen(y)).map(onayAt), VAR_EN, once ? once.acilis : '') || (H.hedef ? '' : sizar(k.acilis) ? NOTR[olayDili()] : k.acilis)}, konular: [], bilgi: {}, araya: [], tepki: []};
  const konuHepsi = (Array.isArray(j.konular) ? j.konular : []).slice(0, 6), haric0 = t.karakterler.map(x => ilkAd(x.ad)).filter(w => w.length > 2);
  /* Bir gizli bilgiyle aynı konuda yazılan başlık ayrı bir konu olmaz: aynı soru iki yere birden bağlanacağından öğrenci doğru soruyu sorsa da bilgiye
     ulaşamazdı. Böyle bir başlığın soruları bilgiyi tanıtan cümlelere, yanıtları bilginin yanıtlarına eklenir. */
  const ayni = new Map(), bilgiSorulari = new Map(bilgilerim.map((b, i) => [b, soruL((yanitB(b, i) || {}).ornekSorular).map(vek).filter(Boolean)]));
  /* Başlığın sorularının en az yarısı bir bilginin sorularıyla aynıysa ikisi aynı konudur */
  const soruAyni = x => { const s = soruL(x && x.ornekSorular).map(vek).filter(Boolean); return s.length > 1 ? bilgilerim.find(b => s.filter(y => bilgiSorulari.get(b).some(z => VS.dil.cumleBenzerlik(y, z) >= 0.85)).length * 2 >= s.length) : null; };
  const koy = (m, b, l) => { if (l.length) m.set(b, (m.get(b) || []).concat(l)); };
  const bilgiSirala = VS.soru && bilgilerim.length ? VS.soru.siralayici(bilgilerim.map((b, i) => ({tur: 'bilgi', x: {id: b.gid, baslik: b.baslik, anahtar: b.anahtar, esik: 50, ornek: soruL((yanitB(b, i) || {}).ornekSorular).join('\n')}})), olayDili()) : null;
  /* Birleşen başlığın her sorusu ve yanıtı, sözcüklerinin en çok uyduğu bilgiye gider ("Kütüphane kuralları" altındaki "Kitabı ne kadar süre alabilirim?"
     ödünç alma süresine); hiçbir bilgiye uymayan cümle yalnızca başlığın adı bilgiyle aynıysa o bilgide kalır */
  const bilgiYeri = (q, b, adli) => {
    const u = bilgiSirala ? bilgiSirala(q) : [], o = u.find(y => y.id === b.gid);
    if (!u[0] || u[0].puan <= 0.2) return adli || !bilgiSirala ? b : null;
    return u[0].id !== b.gid && u[0].puan - (o ? o.puan : 0) >= 0.3 ? bilgilerim.find(y => y.gid === u[0].id) : b;
  };
  const ekSoru = new Map(), ekYanit = new Map(), birlesen = new Set();
  if (!H.hedef) for (const x of konuHepsi) {
    const ad = metin(x && x.ad, 60), a = new Set([...kokKume(ad, haric0)].filter(w => !GENEL_KOK.test(normal(w))));
    const adla = ad && bilgilerim.find(y => normal(y.baslik) === normal(ad)) || (a.size > 1 ? bilgilerim.map(y => [y, ortakKok(a, kokKume(y.baslik, haric0))]).filter(([y, n]) => n >= 2 && n >= a.size * 0.75).sort((p, q) => q[1] - p[1]).map(p => p[0])[0] : null);
    /* "Sigorta işlemleri" başlığında kalan tek kök yalnızca bir bilgide geçiyorsa danışmanlık ve oryantasyonda başlık o bilgiyle aynı konudadır */
    const tek = !adla && acikBilgi && a.size === 1 ? bilgilerim.filter(y => ortakKok(a, kokKume(y.baslik, haric0))) : [], adli = adla || (tek.length === 1 ? tek[0] : null), b = adli || soruAyni(x);
    if (!b) continue;
    birlesen.add(x);
    if (adli) koy(ayni, b, [x]);
    for (const q of soruL(x.ornekSorular)) { const y = bilgiYeri(q, b, !!adli); if (y) koy(ekSoru, y, [q]); }
    for (const q of beyanlar(x.acik, 300, 9).split('\n').filter(Boolean)) { const y = bilgiYeri(q, b, !!adli); if (y) koy(ekYanit, y, [q]); }
  }
  /* Aynı soru hem bir bilgide hem bir konuda yazılmışsa bilgiye aittir */
  const bilgiSor = new Set(H.hedef ? [] : bilgilerim.flatMap((b, i) => soruL((yanitB(b, i) || {}).ornekSorular)).map(normal));
  const gecen = new Map();
  let kj = konuHepsi.filter(x => !birlesen.has(x));
  /* Bir konunun altına yazılmış soru bir bilgiyi soruyorsa ("Kütüphane kuralları" altında "Kitabı kaç gün tutabilirim?") bilginin sorusu sayılır;
     konunun anahtar sözcükleri yalnızca kendi sorularından türetilir */
  if (!H.hedef && bilgilerim.length && kj.length && VS.soru) {
    const sirala = VS.soru.siralayici(bilgilerim.map((b, i) => ({tur: 'bilgi', x: {id: b.gid, baslik: b.baslik, anahtar: b.anahtar, esik: 50, ornek: soruL((yanitB(b, i) || {}).ornekSorular).join('\n')}}))
      .concat(kj.map((x, i) => ({tur: 'konu', x: {id: 't' + i, ad: metin(x && x.ad, 60), anahtar: metin(x && x.ad, 60)}}))), olayDili());
    kj = kj.map((x, i) => {
      const kalan = [], adK = kokKume(metin(x && x.ad, 60), haric0);
      for (const q of soruL(x && x.ornekSorular)) {
        const u = sirala(q), o = u.find(y => y.id === 't' + i), b0 = u[0] && u[0].tur === 'bilgi' && u[0].puan - (o ? o.puan : 0) >= 0.3 ? bilgilerim.find(y => y.gid === u[0].id) : null;
        /* Yalnızca konunun adındaki sözcüğü taşıyan soru ("Müşterilerinizle iletişiminiz nasıl?") konuda kalır */
        const b = b0 && [...kokKume(q, haric0)].some(r => !adK.has(r) && kokKume(b0.baslik + ' ' + String(b0.anahtar || '').replace(/,/g, ' '), haric0).has(r)) ? b0 : null;
        if (b) gecen.set(b, (gecen.get(b) || []).concat([q])); else kalan.push(q);
      }
      return Object.assign({}, x, {ornekSorular: kalan});
    });
  }
  const adKok = t.karakterler.map(x => ilkAd(x.ad)).filter(w => w.length > 2);
  const turet = konuAnahtarlari(kj.map(x => ({ad: metin(x && x.ad, 60), sorular: soruL(x && x.ornekSorular)})), adKok);
  for (const [i, x] of kj.entries()) {
    const ad = metin(x && x.ad, 60);
    if (!ad || D.konular.some(y => normal(y.ad) === normal(ad))) continue;
    const k0 = once && once.konular.find(y => normal(y.ad) === normal(ad));
    const temkinli = temiz(x.temkinli, VAR_EN, k0 && k0.temkinli), acik = temiz(x.acik, VAR_EN, k0 && k0.acik);
    if (!temkinli && !acik) continue;
    /* Bütün temkinli söyleyişleri elenen konuda düşük güvende genel bir geçiştirme söylenir; böylece açık yanıt erken verilmez */
    const temkin = temkinli || (H.hedef ? '' : varsayilanKacamak(genc));
    D.konular.push({gid: `d:${kid}:t${D.konular.length + 1}`, durum: 'bekliyor', ad, anahtar: anahtarSec(x.anahtar, turet[i], ad), ornek: sec(soruL(x.ornekSorular).filter(y => soruUygun(y) && !bilgiSor.has(normal(y))), 4, k0 && k0.ornek), temkinli: temkin, acik});
  }
  bilgilerim.forEach((b, i) => {
    const x = yanitB(b, i);
    const b0 = once && once.bilgiler.find(y => y.id === b.gid);
    if (!x) { if (!b0) D.bilgi[b.gid] = varsayilanSatir(kid, b, genc); return; }
    const v0 = varsayilanSatir(kid, b, genc);
    /* Başka bir bilgiyi anlatan sözcük, birleşen başlıktan bu bilginin anahtar sözcüklerine geçmez */
    const oteki = new Set(bilgilerim.filter(y => y !== b).flatMap(y => [...kokKume(y.baslik + ' ' + String(y.anahtar || '').replace(/,/g, ' '), haric0)]));
    /* Küçük model geçiştirme cümlelerini açılış alanına da yazabilir; bilgiyi veren cümleler aynı konudaki başlığın açık yanıtlarından ya da
       devam cümlelerinden alınır */
    const es = ayni.get(b) || [], soyle = l => beyanlar(l, 300, 9).split('\n').filter(Boolean), gecistiren = new Set([x.kacamak, x.ima].concat(es.map(y => y.temkinli)).flatMap(soyle).map(normal));
    const acik0 = acanlar(b, x).filter(y => !gecistiren.has(normal(y))), esAcik = (ekYanit.get(b) || []).filter(y => !gecistiren.has(normal(y))), dv = soyle(x.devam).filter(y => !gecistiren.has(normal(y)));
    const veren = acik0.length ? acik0 : [...new Set(esAcik.concat(dv))].filter(y => VS.eslestir(VS.kelimeler(y), acar.get(b)).n > 0), verenK = new Set(veren.map(normal));
    const acan = sec(veren.length ? veren : acanlar(b, x), VAR_EN, b0 && b0.acilis);
    /* Öğrenilecek bilgide açılış satırları birbirinin yerine söylenir; bu yüzden yalnızca başlıktaki soruyu yanıtlayan satırlar açılışta kalır,
       ötekiler yeniden sorulduğunda eklenen ayrıntı olur */
    const asil = acikBilgi && !b0 ? asilYanit(b.baslik, acan.split('\n').filter(Boolean), [...new Set(veren.concat(esAcik, dv))], haric0) : null;
    const sizmaz = (l, en, eski, gizle) => { const s = beyanlar(l, 300, 9).split('\n').filter(y => y && !SIZINTI.test(y.toLocaleLowerCase('tr-TR'))); return sec(gizle ? itirafsiz(s, itiraf) : s, en, eski); };
    D.bilgi[b.gid] = {gid: v0.gid, bid: b.gid, durum: 'bekliyor', acilis: asil ? asil.acilis.join('\n') : acan || (b0 ? '' : v0.acilis), kacamak: sizmaz([].concat(x.kacamak || [], es.flatMap(y => y.temkinli || [])), VAR_EN, b0 && b0.kacamak, true) || (b0 ? '' : v0.kacamak), ima: sizmaz(x.ima, 3, b0 && b0.ima), devam: sec(asil ? asil.devam : (b0 ? beyanlar(x.devam, 300, 6).split('\n') : dv.concat(esAcik)).filter(y => y && !verenK.has(normal(y))), 3, b0 && b0.devam), ornek: sec(soruL(x.ornekSorular).filter(y => bilgiSorusu(y) && !(olayDili() === 'tr' && VS.kelimeler(y).some(w => /^(gizl|sakl)/.test(w)))), 4, b0 && b0.ornek),
      tanima: sec(soruL(x.ornekSorular).filter(y => !bilgiSorusu(y)).concat(ekSoru.get(b) || [], gecen.get(b) || []), 8, ''), anahtarEk: es.flatMap(y => konuAnahtarlari([{ad: metin(y.ad, 60), sorular: soruL(y.ornekSorular).filter(q => (ekSoru.get(b) || []).includes(q))}], adKok)[0]).filter(w => ![...kokKume(w, haric0)].some(r => oteki.has(r))).slice(0, 7).join(', '),
      uyari: acan || b0 ? '' : 'Dil modelinin yazdığı açılış cümleleri bilgiyi açmadığı için hazır söyleyiş kullanılmıştır. Onaylamadan önce bu cümleyi senaryoya göre düzenleyiniz.'};
  });
  if (t.karakterler.filter(x => x.gid !== kid && x.durum !== 'red').length) {
    /* Yerel modelde araya giren söz tek satırdır: ilk söz bu karakterden, ikincisi bu karakterin ilk konusundan söz edildiğinde söylenir */
    const tetikler = [[ilkAdYazi(k.ad), ...iliskiSozcuk(k)].join(', '), (D.konular[0] ? D.konular[0].anahtar : '').split(', ').slice(0, 3).join(', ')];
    for (const [i, x0] of (Array.isArray(j.araya) ? j.araya : []).slice(0, 3).entries()) {
      const x = typeof x0 === 'string' ? {soz: x0, tetik: tetikler[i] || ''} : x0;
      /* Araya giren karakter kendi gizli bilgisini de ötekinin gizli bilgisini de söylemez */
      const soz = onayAt(konusanAt(metin(x && x.soz, 300), k, t.karakterler)), tetik = typeof x0 === 'string' ? x.tetik : sozcukL(x && (x.tetik || x.anahtar));
      if (!soz || !tetik || sizar(soz) || itiraf(soz) || soz.split(/\s+/).length < 3 && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(soz)) continue;
      D.araya.push({gid: `d:${kid}:a${D.araya.length + 1}`, durum: 'bekliyor', anahtar: tetik, soz, guven: Math.round(sayiAl(x.guven, -10, 10, 0)), gerginlik: Math.round(sayiAl(x.gerginlik, -10, 10, 0))});
    }
  }
  if (!D.konular.length && !Object.keys(D.bilgi).length) throw bicimHatasi();
  return D;
}
/* Taslak geri dönülüp değiştirildiyse diyaloğu olmayan yeni gizli bilgilere varsayılan satırlar eklenir */
function diyalogTamamla() {
  for (const k of onayli(H.t.karakterler).filter(muhatapMi)) {
    const D = H.d[k.gid];
    if (!D || D.durum !== 'hazir') continue;
    for (const b of onayli(H.t.bilgiler).filter(x => x.kim === k.gid)) if (!D.bilgi[b.gid]) D.bilgi[b.gid] = varsayilanSatir(k.gid, b, k.yas < 18);
  }
}

/* ---------- Öğe bulma ve onay sayımı ---------- */
function bul(gid) {
  const t = H.t;
  if (!t) return null;
  if (gid === 'meta') return {o: t.meta, tur: 'meta'};
  let x = t.karakterler.find(k => k.gid === gid);
  if (x) return {o: x, tur: 'kar'};
  x = t.bilgiler.find(b => b.gid === gid);
  if (x) return {o: x, tur: 'bilgi'};
  x = (t.gosterge || []).find(b => b.gid === gid);
  if (x) return {o: x, tur: 'gos'};
  x = (t.sahne || []).find(b => b.gid === gid);
  if (x) return {o: x, tur: 'sahne'};
  const m = /^d:([^:]+):(.+)$/.exec(gid);
  const D = m && H.d[m[1]];
  if (!D) return null;
  if (m[2] === 'acilis') return {o: D.acilis, tur: 'acilis', kid: m[1]};
  if (m[2].startsWith('b:')) { const o = D.bilgi[m[2].slice(2)]; return o ? {o, tur: 'satir', kid: m[1]} : null; }
  if (m[2].startsWith('r:')) { const o = (D.tepki || []).find(x => x.gid === gid); return o ? {o, tur: 'tepki', kid: m[1]} : null; }
  x = D.konular.find(k => k.gid === gid);
  if (x) return {o: x, tur: 'konu', kid: m[1]};
  x = D.araya.find(k => k.gid === gid);
  return x ? {o: x, tur: 'araya', kid: m[1]} : null;
}
const diyalogOgeleri = kid => {
  const D = H.d[kid];
  if (!D || D.durum !== 'hazir') return [];
  const bids = new Set(onayli(H.t.bilgiler).filter(b => b.kim === kid).map(b => b.gid));
  /* Zenginleştirmede yeni söyleyiş önerilmeyen açılış ve gizli bilgi öğeleri onaya sunulmaz */
  const dolu = o => !H.hedef || (o.s ? Object.values(o.s).some(x => String(x || '').trim()) : ['metin', 'acilis', 'kacamak', 'ima', 'devam', 'ornek', 'temkinli', 'acik', 'soz'].some(a => String(o[a] || '').trim()));
  return [D.acilis, ...D.konular, ...Object.values(D.bilgi).filter(x => bids.has(x.bid)), ...D.araya, ...(D.tepki || [])].filter(dolu);
};
/* Taslaktan çıkarılan karakterin göstergeleri olaya girmez; onay da beklemez */
const gosAcik = () => (H.t.gosterge || []).filter(g => (H.t.karakterler.find(k => k.gid === g.kim) || {}).durum !== 'red');
const taslakOgeleri = () => H.t ? [H.t.meta, ...H.t.karakterler.filter(k => k.durum !== 'baglam'), ...(H.hedef ? [] : gosAcik()), ...H.t.bilgiler, ...(H.hedef ? [] : H.t.sahne || [])] : [];
const say = l => ({onay: l.filter(x => x.durum === 'onay').length, red: l.filter(x => x.durum === 'red').length, bekliyor: l.filter(x => !x.durum || x.durum === 'bekliyor').length, duzen: l.filter(x => x.durum === 'onay' && x.duz).length});
function kayitBilgisi() {
  const l = H.hedef ? [] : taslakOgeleri();
  for (const k of onayli(H.t.karakterler)) l.push(...diyalogOgeleri(k.gid));
  const s = say(l);
  const k = H.kullanilan.includes('claude') ? 'claude' : H.kullanilan.includes('yerel') ? 'yerel' : 'kural';
  const r = {kaynak: k, tarih: new Date().toISOString(), sayac: {onay: s.onay, duzen: s.duzen, red: s.red}};
  if (k === 'yerel') { const m = yerelModel(); if (m) r.model = m; }
  return r;
}

/* ---------- Olaya dönüştürme ---------- */
/* Yalnızca birlikte geçtiğinde eşleşen iki üç sözcüklü ibarelerin ("doz atlama", "eşin bilgisi") ve başlığın ayırt edici sözcükleri tek tek de
   anahtar sözcük olur; bilgiyle birleştirilen başlığın sözcükleri eklenir */
const tanimaTemiz = (tanima, ornek) => cesitli(satirlarL(tanima), satirlarL(ornek)).join('\n');
function anahtarGenislet(b, ek) {
  const l = String(b.anahtar || '').split(',').map(x => x.trim()).filter(Boolean), var_ = new Set(l.map(x => normal(x)));
  const tek = [...icerikKokleri(l.filter(x => /\s/.test(x)).map(x => [x, 2]).concat([[b.baslik, 1]])).values()].map(g => g.soz).concat(String(ek || '').split(',').map(x => x.trim()));
  for (const w of tek) if (w && l.length < 14 && !var_.has(normal(w)) && !l.some(x => !/\s/.test(x) && normal(x).slice(0, 4) === normal(w).slice(0, 4))) { l.push(w); var_.add(normal(w)); }
  return l.join(', ');
}
function diyalogUygula(c, D, hepsi) {
  const al = o => o && (hepsi || o.durum === 'onay');
  /* Diyaloglar zenginleştirilirken onaylanan söyleyişler mevcutların yerine geçmez, onlara eklenir */
  const ekle = !!H.hedef, yaz = (eski, yeni) => ekle ? birles(eski, yeni) : yeni;
  if (al(D.acilis) && String(D.acilis.metin || '').trim()) c.acilis = yaz(c.acilis, D.acilis.metin);
  for (const x of D.konular.filter(al)) {
    const var0 = c.konular.find(y => normal(y.ad) === normal(x.ad));
    if (var0 && ekle) {
      for (const a of ['temkinli', 'acik']) if (String(x[a] || '').trim()) var0[a] = birles(var0[a], x[a]);
      if (String(x.ornek || '').trim()) var0.ornek = birles(var0.ornek, x.ornek, 6);
      var0.anahtar = [...new Set(String(var0.anahtar || '').split(',').concat(String(x.anahtar || '').split(',')).map(y => y.trim()).filter(Boolean))].join(', ');
      continue;
    }
    const yeni = Object.assign({ad: x.ad, anahtar: x.anahtar, ornek: x.ornek, temkinli: x.temkinli, acik: x.acik}, String(x.tanima || '').trim() ? {tanima: tanimaTemiz(x.tanima, x.ornek)} : {});
    if (var0) Object.assign(var0, yeni); else c.konular.push(Object.assign({id: VS.yeniId('t')}, yeni));
  }
  for (const b of c.bilgiler) {
    const x = D.bilgi[b._gid || b.id];
    if (!al(x)) continue;
    if (!ekle) b.anahtar = anahtarGenislet(b, x.anahtarEk);
    for (const a of ['acilis', 'kacamak', 'ima', 'devam', 'ornek']) if (String(x[a] || '').trim()) b[a] = yaz(b[a], x[a]);
    if (String(x.tanima || '').trim()) b.tanima = tanimaTemiz(birles(b.tanima || '', x.tanima, 12), b.ornek);
  }
  for (const x of D.araya.filter(al)) c.araya.push({id: VS.yeniId('a'), anahtar: x.anahtar, soz: x.soz, etki: {guven: x.guven, gerginlik: x.gerginlik}});
  /* Karaktere özgü iletişim tepkileri motorda genel tepki bankasının önüne geçer. Sık yinelenen türlerde (selamlaşma, gizlilik, izin ve
     kapanış dışındakiler) genel bankanın satırları da sona eklenir; dil modeli tek bir söyleyiş yazdığında karakter aynı cümleyi yinelemez. */
  const dil = (VS.BANKALAR && VS.BANKALAR[olayDili()]) || VS.BANKA, us = c.uslup === 'genc' ? 'genc' : 'yetiskin';
  const genel = a => { const b = dil[a] || VS.BANKA[a]; return (Array.isArray(b) ? b : (b && (b[us] || b.yetiskin)) || []).join('\n'); };
  for (const x of (D.tepki || []).filter(al)) {
    for (const [a, l] of Object.entries(x.s || {})) {
      if (!String(l || '').trim()) continue;
      const kt = c.tepkiler = c.tepkiler || {};
      kt[a] = kt[a] ? birles(tepkiMetni(kt[a]), l, 6) : ['selam', 'gizlilik', 'izin', 'kapanis'].includes(a) ? l : birles(l, genel(a), 6);
    }
  }
  for (const b of c.bilgiler) {
    if (!String(b.acilis || '').trim()) b.acilis = 'Aslında bununla ilgili size söylemediğim bir şey var.';
    if (!String(b.kacamak || '').trim()) b.kacamak = c.uslup === 'genc' ? 'Bilmem... Bir şey yok.' : 'Bu konuda söylenecek pek bir şey yok.';
  }
}
function vakaYap() {
  const t = H.t, m = t.meta;
  const foto = m.ortam === 'foto' && H.girdi.foto && VS.fotoOrtam ? H.girdi.foto : null;
  const sablon = foto ? 'bos' : VS.SABLONLAR[m.ortam] ? m.ortam : 'bos';
  const v = foto ? VS.fotoOrtam.vakaKur(JSON.parse(JSON.stringify(foto))) : VS.bosVaka(sablon);
  Object.assign(v.meta, {ad: m.ad, alan: m.alan, ogrenciRolu: m.ogrenciRolu, brifing: m.brifing, jargon: m.jargon, sureDk: Number(m.sureDk) || 15, kaynakMetin: H.girdi.metin, ortam: foto ? foto.oda.tur : sablon, dil: olayDili(),
    tur: H.girdi.tur || 'ders', altTur: H.girdi.altTur || '', konum: null, degerlendirme: null, erisim: null, gizlilik: null});
  VS.olayTuruDuzelt(v.meta);
  if (v.meta.konum === 'kendisi') v.meta.ogrenciRolu = VS.td(olayDili(), 'Öğrenci');
  const cl = cihazlar();
  v.meta.platform = VS.platformDuzelt({masaustu: cl.includes('masaustu'), mobil: cl.includes('mobil'), vr: cl.includes('vr'), onerilen: cl[0], vrHareket: cl.length === 1 && cl[0] === 'vr' ? 'isinlanma' : 'kayma'});
  if (cl.includes('vr')) v.meta.oneriler = true;
  let yuva = foto ? VS.fotoOrtam.yuvalar(v, 6) : S.YUVA[sablon] || S.YUVA.bos;
  if (!yuva.length) yuva = [[1, 1, 2, 'ayakta']];
  /* Sahne: şablonun duvar, kapı ve pencereleri kalır; eşyalardan yalnızca onaylananlar yerleşir */
  const sahneVar = !foto && Array.isArray(t.sahne);
  if (sahneVar) {
    v.nesneler = v.nesneler.filter(n => VS.aciklikMi(n.tip));
    sahneYerlestir(v, onayli(t.sahne), yuva.slice(0, Math.max(onayli(t.karakterler).length, 1)));
  }
  const harita = {};
  /* Hasta rolündekiler şablonun yatak yuvalarına, edilgen etmenler boş yatak, sedye ya da muayene masasına yerleşir */
  const yerler = S.yuvaAta(v, onayli(t.karakterler).map(k => ({rol: k.rol, etmen: k.etmen || 'muhatap'})), yuva);
  onayli(t.karakterler).forEach((k, i) => {
    const et = k.etmen || 'muhatap';
    const [x, y, rot, durus] = yerler[i];
    const c = VS.yeniKarakter({id: 'k' + (i + 1), ad: k.ad, rol: k.rol, yas: k.yas, uslup: k.yas < 18 ? 'genc' : 'yetiskin', x, y, rot, durus, etmen: et,
      ses: k.cinsiyet === 'kadin' ? (k.yas < 25 ? 'airy' : 'glassy') : (k.yas < 25 ? 'airy' : 'rounded'), beden: {cinsiyet: k.cinsiyet, kilo: 0, kas: 0, boy: 0},
      kisilik: {guven: k.guven, gerginlik: k.gerginlik, hassasiyet: k.hassasiyet, savunma: k.savunma}, acilis: et === 'muhatap' ? k.acilis : ''});
    if (et === 'edilgen') {
      const bek = satirlarL(k.bek), kac = satirlarL(k.kac), ser = satirlarL(k.ser);
      c.eylemler = bek.map((ad, j) => ({id: 'e' + (j + 1), ad, tur: 'beklenen', sira: j + 1, aciklama: ''}))
        .concat(kac.map((ad, j) => ({id: 'ek' + (j + 1), ad, tur: 'kacinilmali', sira: null, aciklama: ''})), ser.map((ad, j) => ({id: 'es' + (j + 1), ad, tur: 'serbest', sira: null, aciklama: ''})));
      c.gozKapali = /bilin|bayg|yanit verm|yanitsiz|uyu|sedasyon/.test(normal(k.rol + ' ' + (k.gerekce || '') + ' ' + H.girdi.metin.split(/[.!?]/).filter(z => normal(z).includes(ilkAd(k.ad))).join(' ')));
    }
    if (et === 'rehber') c.rehber = {yonerge: k.yonerge || '', ipuclari: satirlarL(k.ipuclari), ceza: 5};
    /* Laboratuvarda karakterler beyaz önlükle başlar; tasarım görünümünde değiştirilebilir */
    if (sablon === 'laboratuvar' && c.gorunum && c.gorunum.tip === 'insan') Object.assign(c.gorunum, {dis: 'jacket', disRenk: '#f1f3f5'});
    harita[k.gid] = c;
    v.karakterler.push(c);
  });
  if (sahneVar) karakterYerDuzelt(v);
  /* Onaylanan karakter göstergeleri; metinleri olayın dilinde yazılır */
  v.meta.olcutler = (H.girdi.olcut || []).slice();
  v.meta.akisOnerildi = true;
  for (const x of onayli(t.gosterge || [])) {
    const c = harita[x.kim];
    if (!c || !VS.gostergeli(c) || !VS.GOSTERGE[x.tur] || (c.gostergeler || []).some(y => y.tur === x.tur)) continue;
    c.gostergeler = (c.gostergeler || []).concat([VS.gostergeKur(x.tur, olayDili(), {bas: Number(x.bas), hedef: x.hedef === '' || x.hedef === null ? null : Number(x.hedef)})]);
  }
  let bi = 0;
  for (const b of onayli(t.bilgiler)) {
    const c = harita[b.kim];
    if (!c || c.etmen !== 'muhatap') continue;
    const bilgi = {id: 'b' + (++bi), _gid: b.gid, baslik: b.baslik, anahtar: b.anahtar, esik: b.esik, acilis: '', ornek: '', kacamak: '', ima: '', devam: '', ipucu: [], kendiliginden: false};
    if (b.ipucu && VS.KATALOG[b.ipucu.nesne]) {
      const yer = S.ipucuYeri(v, c, !!VS.KATALOG[b.ipucu.nesne].kucuk);
      if (yer) {
        const id = 'n_ip' + bi;
        v.nesneler.push({id, tip: b.ipucu.nesne, x: yer[0], y: yer[1], rot: 0, olcek: 1, ipucu: {acik: true, baslik: b.ipucu.baslik, aciklama: b.ipucu.aciklama, anahtar: b.anahtar, gorsel: null}});
        bilgi.ipucu.push(id);
      }
    }
    c.bilgiler.push(bilgi);
  }
  for (const k of onayli(t.karakterler).filter(muhatapMi)) {
    const D = H.d[k.gid];
    diyalogUygula(harita[k.gid], D && D.durum === 'hazir' ? D : diyalogKural(k.gid), !(D && D.durum === 'hazir'));
  }
  for (const k of onayli(t.karakterler).filter(x => x.etmen === 'tanik')) {
    const c = harita[k.gid], kaynak = harita[k.etkilenir];
    if (c && kaynak) c.etkilenme = [{kaynak: kaynak.id, oran: Math.max(0, Math.min(100, Number(k.oran ?? 50))), yon: 'ayni'}];
  }
  /* Görev listesiyle değerlendirilen olaylarda başlangıç görevleri: tanışma, bilgi edinme, ipucu inceleme */
  if (v.meta.degerlendirme === 'gorev') v.meta.gorevler = VS.gorevUret(v);
  v.karakterler.forEach(c => c.bilgiler.forEach(b => { delete b._gid; }));
  /* Adlardan, görevlerden ve örnek sorulardan kurulan sorular denenir; yanlış yere gidenler doğru konuya bağlanır */
  if (VS.soru) VS.soru.otomatik(v);
  v.meta.yz = kayitBilgisi();
  return v;
}
function hedefKopya() {
  const v = JSON.parse(JSON.stringify(VS.st.vaka));
  const c = v.karakterler.find(k => k.id === H.hedef.kid);
  if (c && H.d[c.id]) diyalogUygula(c, H.d[c.id], false);
  return v;
}

/* ---------- Deneme görüşmesi ---------- */
function denemeKural(v) {
  const l = [], ilk = v.karakterler.find(c => VS.etmenTuru(c) === 'muhatap');
  if (!ilk) return l;
  const dil = v.meta.dil || olayDili();
  /* Türkçe dışındaki olaylarda öğrenci cümleleri motorun o dildeki sentetik öğrenci cümlelerinden alınır */
  const sc = (kod, k) => VS.sentetikCumle(dil, kod, k || '', v.meta.ogrenciRolu, false);
  const k0 = String(((ilk.konular || [])[0] || {}).anahtar || '').split(',').map(x => x.trim()).filter(Boolean)[0];
  const rol = String(v.meta.ogrenciRolu || 'uzman').toLocaleLowerCase('tr-TR');
  l.push({kime: ilk.ad, soz: dil === 'tr' ? 'Merhaba, ben ' + rol + '. Sizinle biraz konuşmak isterim.' : sc('tanisma')});
  l.push({kime: ilk.ad, soz: dil === 'tr' ? 'Burada konuştuklarımız aramızda kalacak.' : sc('gizlilik')});
  if (dil === 'tr') l.push({kime: ilk.ad, soz: 'Son zamanlarda neler olduğunu anlatır mısınız?'});
  else if (k0) l.push({kime: ilk.ad, soz: sc('konu_acik', k0)});
  l.push({kime: ilk.ad, soz: dil === 'tr' ? 'Anlıyorum, bu sizin için gerçekten zor olmalı.' : sc('empati')});
  for (const c of v.karakterler) for (const b of c.bilgiler) {
    const s = String(b.ornek || '').split('\n').map(x => x.trim()).find(Boolean);
    if (s) l.push({kime: c.ad, soz: s});
  }
  l.push({kime: ilk.ad, soz: dil === 'tr' ? 'Paylaştığınız için teşekkür ederim. Birlikte neler yapabileceğimizi konuşalım.' : sc('kapanis')});
  return l;
}
function denemeYurut(v, replikler) {
  const m = new VS.Motor(JSON.parse(JSON.stringify(v)));
  for (const n of v.nesneler) if (n.ipucu && n.ipucu.acik) { try { m.ipucuBul(n.id); } catch (e) { /* ipucu kaydı atlanır */ } }
  const turlar = [], tanis = new Set();
  for (const r of replikler.slice(0, 14)) {
    const c = kimBul(v.karakterler.filter(x => VS.etmenTuru(x) === 'muhatap'), r.kime);
    const soz = metin(r.soz, 400);
    if (!c || !soz) continue;
    const acilis = tanis.has(c.id) ? [] : m.tanis(c.id).map(s => s.metin);
    tanis.add(c.id);
    const k = m.isle(c.id, soz);
    turlar.push({kime: c.ad, soz, acilis, kod: k.kod, satirlar: k.satirlar.map(s => ({kim: (v.karakterler.find(x => x.id === s.kim) || {}).ad || '', metin: s.metin, tur: s.tur})),
      acilan: k.acilan ? (c.bilgiler.find(b => b.id === k.acilan) || {}).baslik || '' : '', eslesme: k.eslesme});
  }
  const R = m.rapor();
  return {turlar, ozet: {bilgiler: R.bilgiler.map(b => ({kim: b.kim, baslik: b.baslik, acildi: b.acildi})), iletisim: R.puan.iletisim, eslesmeyen: R.eslesmeyen}};
}

/* ---------- Çalışma göstergesi ---------- */
const ilerlemeMetni = () => {
  if (!calisma) return '';
  const sn = Math.round((Date.now() - calisma.t0) / 1000);
  return VS.ilerlemeYaz(sn, calisma.uz, [calisma.alt ? VS.t(calisma.alt) + '.' : '', calisma.sira ? VS.t('Dil modeli başka bir istek üzerinde çalışmaktadır; sıranız: {n}.', {n: calisma.sira}) : ''].filter(Boolean).join(' '));
};
const ilerlemeGoster = () => { const m = ilerlemeMetni(), e = $('#hz-ilerleme'); if (e) e.textContent = m; if (calisma && calisma.model && VS.kilit) VS.kilit.yaz(m); };
VS.hataGoster = (e, d) => hataGoster(e, d);
function hataGoster(e, durdu) {
  const kod = e && e.code;
  if (durdu || (e && e.name === 'AbortError')) { VS.tost('İşlem durduruldu.'); return; }
  if (kod === 'not_granted') { ornek = null; ornekDurum = 'yok'; VS.tost('Claude kullanımına izin verilmedi. Kural tabanlı ayrıştırıcıyla devam edebilirsiniz.', 5000); return; }
  if (kod === 'rate_limited') { VS.tost('Kullanım sınırına ulaşıldı. Bir süre sonra yeniden deneyiniz.', 5000); return; }
  if (kod === 'adres') { VS.tost('Arka planda çalışan yerel model bulunamadı. Sunucu ayarlarından bir adres giriniz ya da dil modeli olmadan devam ediniz.', 6000); return; }
  if (kod === 'kota') { VS.tost(e.mesaj || 'Günlük dil modeli kullanım hakkınız dolmuştur. Yarın yeniden deneyebilir ya da yöneticiden ek hak isteyebilirsiniz.', 7000); return; }
  if (kod === 'giris') { VS.tost('Dil modelini kullanmak için sisteme giriş yapınız.', 5000); return; }
  if (kod === 'sunucu' || e instanceof TypeError) { VS.tost('Yerel dil modeline ulaşılamadı ya da model hata döndürdü. Model hizmetinin çalıştığını ve sunucu adresini denetleyiniz.', 6500); return; }
  if (kod === 'bicim' || e instanceof SyntaxError) { VS.tost('Dil modelinin yanıtı beklenen biçimde değil. Yeniden deneyiniz.', 5000); return; }
  console.error(e);
  VS.tost('İşlem tamamlanamadı. Yeniden deneyiniz.', 4000);
}
async function calistir(baslik, alt, fn) {
  if (calisma) return false;
  calisma = {baslik, alt, t0: Date.now(), uz: 0, iptal: null, model: kaynak() !== 'kural'};
  duzenlenen = null;
  /* Dil modeli çalışırken ekranın tamamı pasiftir; ilerleme ve Durdur düğmesi ortak durum kutusundadır */
  const kilitli = calisma.model && !!VS.kilit;
  if (kilitli) VS.kilit.ac({ad: baslik, durdur: () => VS.hazirla.durdur()});
  ciz(); ilerlemeGoster();
  const zaman = setInterval(ilerlemeGoster, 1000);
  try { await fn(); return true; }
  catch (e) { hataGoster(e, calisma && calisma.iptal && calisma.iptal.signal.aborted); return false; }
  finally { clearInterval(zaman); calisma = null; if (kilitli) VS.kilit.kapat(); kaydet(); if (VS.st.mod === 'hazirla') ciz(); }
}

/* ---------- İşlemler ---------- */
async function taslakOlustur(yeni) {
  const g = H.girdi;
  if (g.metin.trim().split(/\s+/).length < 8) { VS.tost('Senaryoyu biraz daha ayrıntılı anlatınız: ortam, kişiler ve karakterlerin söylemekten kaçındığı bilgiler.', 4500); const ta = $('#hz-metin'); if (ta) ta.focus(); return; }
  if (H.t && !await VS.onay('Olay ve sahne taslağı yeniden oluşturulsun mu?', 'Mevcut taslak, diyaloglar ve onay kararlarınız silinecektir.', 'Yeniden oluştur', 'tehlike')) return;
  const k = kaynak();
  if (k === 'kural' && olayDili() !== 'tr') { VS.tost('Dil modeli olmadan yalnızca Türkçe olay hazırlanabilir. Diğer dillerdeki olaylar için yerel dil modelini ya da Claude\'u seçiniz.', 6500); return; }
  const baslik = k === 'kural' ? 'Senaryo ayrıştırılmaktadır' : k === 'claude' ? 'Claude olay ve sahne taslağını hazırlamaktadır' : 'Yerel dil modeli olay ve sahne taslağını hazırlamaktadır';
  const ok = await calistir(baslik, k === 'yerel' ? 'İşlemcide çalışan modelde bu adım birkaç dakika sürebilir' : '', async () => {
    const t = k === 'kural' ? taslakKural() : taslakAl(await modelSor(istemTaslak(), {tier: 'default', yeni, enCok: 2300, sema: semaTaslak()}));
    Object.assign(H, {t, d: {}, deneme: null, kullanilan: [k], adim: 2, enIleri: 2});
    kaydet(); if (calisma) ciz();
    await sahneOlustur(k, yeni);
  });
  if (ok) { kaydirici.scrollTop = 0; VS.tost('Olay ve sahne taslağı hazır. Öğeleri gözden geçirip onaylayınız.'); }
}
async function tanimaYaz(kid, kar, yeni) {
  const D = H.d[kid], t = H.t, dil = olayDili();
  const l = onayli(t.bilgiler).filter(b => b.kim === kid && D.bilgi[b.gid]).map(b => ({tur: 'bilgi', o: D.bilgi[b.gid], x: Object.assign({}, D.bilgi[b.gid], {id: b.gid, baslik: b.baslik, anahtar: b.anahtar, esik: b.esik})}))
    .concat(D.konular.map((c, i) => ({tur: 'konu', o: c, x: Object.assign({}, c, {id: 't' + i})}))).slice(0, 9);
  if (!l.length || !VS.soru) return;
  const ilk = y => String(y || '').split('\n')[0], olay = {ad: t.meta.ad, rol: t.meta.ogrenciRolu, kendisi: kendisiMi(), brifing: t.meta.brifing, dil};
  const j = await modelSor(VS.soru.istem(olay, kar, l.map(h => ({ad: h.tur === 'bilgi' ? h.x.baslik : h.x.ad, yanit: ilk(h.tur === 'bilgi' ? h.x.acilis : h.x.acik)}))), {tier: 'default', yeni, enCok: VS.soru.enCok(l.length), sema: VS.soru.sema(l.length)});
  VS.soru.yanitAl(j, l.length).forEach((s, i) => { l[i].sorular = s; });
  VS.soru.ayikla(l, dil).forEach((s, i) => { if (s.length) l[i].o.tanima = birles(l[i].o.tanima || '', s.join('\n'), 12); });
}
async function diyalogOlustur(kidler, yeni) {
  const k = kaynak();
  if (H.hedef && k === 'kural') { VS.tost('Diyalogları zenginleştirmek için bir dil modeli gereklidir.'); return; }
  const ok = await calistir(k === 'kural' ? 'Diyaloglar hazır kalıplardan oluşturulmaktadır' : 'Diyaloglar yazılmaktadır', '', async () => {
    for (let i = 0; i < kidler.length; i++) {
      const kid = kidler[i], kar = H.t.karakterler.find(x => x.gid === kid);
      if (!kar) continue;
      calisma.alt = (kidler.length > 1 ? (i + 1) + '/' + kidler.length + ': ' : '') + kar.ad;
      calisma.uz = 0;
      ilerlemeGoster();
      H.d[kid] = k === 'kural' ? diyalogKural(kid) : diyalogAl(kid, await modelSor(istemDiyalog(kid, k === 'yerel'), {tier: 'default', yeni, enCok: 3200, sema: semaDiyalog(kid)}));
      kullanilanEkle(k);
      kaydet(); if (calisma.model) ciz();
      /* Öğrenci konulara kendi sözcükleriyle de ulaşabilmelidir: her konu ve bilgi için değişik sorular yazdırılır. Bu sorular öğrenciye
         önerilmez, yalnızca yazdığı cümlenin tanınmasında kullanılır; istek başarısız olursa hazırlık sürer. */
      if (k !== 'kural' && !H.hedef) {
        calisma.alt = (kidler.length > 1 ? (i + 1) + '/' + kidler.length + ': ' : '') + VS.t('{ad}, öğrencinin sorabileceği sorular', {ad: kar.ad});
        calisma.uz = 0;
        ilerlemeGoster();
        try { await tanimaYaz(kid, kar, yeni); }
        catch (e) { if ((calisma && calisma.iptal && calisma.iptal.signal.aborted) || (e && e.name === 'AbortError')) throw e; }
        kaydet();
      }
      /* Karaktere özgü tepkiler ayrı bir istekle yazılır; bu istek başarısız olursa diyaloglar korunur ve genel tepkiler kullanılır */
      if (k !== 'kural') {
        calisma.alt = (kidler.length > 1 ? (i + 1) + '/' + kidler.length + ': ' : '') + VS.t('{ad}, iletişim tepkileri', {ad: kar.ad});
        calisma.uz = 0;
        ilerlemeGoster();
        try { H.d[kid].tepki = tepkiAl(kid, await modelSor(istemTepki(kid), {tier: 'default', yeni, enCok: 2200, sema: semaTepki('temel')})); delete H.d[kid].tepkiHata; }
        catch (e) {
          if ((calisma && calisma.iptal && calisma.iptal.signal.aborted) || (e && e.name === 'AbortError')) throw e;
          H.d[kid].tepki = []; H.d[kid].tepkiHata = true;
        }
        kaydet();
        calisma.alt = (kidler.length > 1 ? (i + 1) + '/' + kidler.length + ': ' : '') + VS.t('{ad}, konuşmanın akışına tepkiler', {ad: kar.ad});
        calisma.uz = 0;
        ilerlemeGoster();
        try { H.d[kid].tepki = (H.d[kid].tepki || []).concat(tepkiAl(kid, await modelSor(istemTepki(kid, 'durum'), {tier: 'default', yeni, enCok: 1800, sema: semaTepki('durum')}), 'durum')); }
        catch (e) {
          if ((calisma && calisma.iptal && calisma.iptal.signal.aborted) || (e && e.name === 'AbortError')) throw e;
        }
        kaydet();
      }
    }
  });
  if (ok) VS.tost('Diyaloglar hazır. Söyleyişleri gözden geçirip onaylayınız.');
}
async function denemeBaslat() {
  const v = H.hedef ? hedefKopya() : vakaYap();
  if (!v.karakterler.some(c => VS.etmenTuru(c) === 'muhatap')) { VS.tost('Deneme görüşmesi için en az bir muhatap etmen onaylanmalıdır.'); return; }
  const k = kaynak();
  await calistir(k === 'kural' ? 'Deneme görüşmesi yürütülmektedir' : 'Öğrenci cümleleri yazılmaktadır', 'Cümleler durum motorundan geçirilecektir', async () => {
    let rep = denemeKural(v);
    if (k !== 'kural') {
      const j = await modelSor(istemDeneme(v), {tier: 'quick', yeni: true, enCok: 900, sema: semaDeneme(v)});
      const l = j && Array.isArray(j.replikler) ? j.replikler.filter(x => x && typeof x === 'object').map(x => ({kime: metin(x.kime, 60), soz: metin(x.soz, 400)})).filter(x => x.soz) : [];
      if (l.length >= 3) rep = l; else throw bicimHatasi();
      kullanilanEkle(k);
    }
    H.deneme = Object.assign(denemeYurut(v, rep), {kaynak: k});
  });
}
async function olustur() {
  if (H.hedef) {
    const v = VS.st.vaka, c = v.karakterler.find(k => k.id === H.hedef.kid);
    if (v.kimlik !== H.hedef.kimlik || !c) { await VS.modal({baslik: 'Diyaloglar uygulanamadı', govde: '<p>Bu diyaloglar şu anda açık olmayan bir olay ya da silinmiş bir karakter için hazırlanmıştı.</p>'}); return; }
    VS.kayitNoktasi();
    diyalogUygula(c, H.d[c.id], false);
    const y = kayitBilgisi(), e = v.meta.yz;
    v.meta.yz = e ? Object.assign({}, e, {kaynak: e.kaynak === 'kural' ? y.kaynak : e.kaynak, model: e.model || y.model, sayac: {onay: (e.sayac.onay || 0) + y.sayac.onay, duzen: (e.sayac.duzen || 0) + y.sayac.duzen, red: (e.sayac.red || 0) + y.sayac.red}}) : y;
    const ad = c.ad;
    sifirla();
    VS.st.sec = {tur: 'k', id: c.id}; VS.st.sag = 'secili';
    VS.degisti('hepsi');
    VS.modSec('tasarla');
    VS.tost(VS.t('Onaylanan diyaloglar {ad} karakterine eklendi.', {ad}), 4000);
    return;
  }
  if (!await VS.onay('Olay ve sahne oluşturulsun mu?', 'Onaylanan öğelerden yeni bir olay ve sahnesi oluşturulacak ve üzerinde çalıştığınız olayın yerine geçecektir. Önceki olayı korumak için önce Dosya menüsünden kaydediniz.', 'Olayı ve sahneyi oluştur')) return;
  /* Etkileşim önerileri, taslağı hazırlayan kaynaktan Akış sekmesi ilk açıldığında istenir (hazırlama durumu sıfırlanmadan önce okunur) */
  const akis = H.akisOner !== false && !!VS.akisDuzen, akisKaynak = kaynak();
  const v = vakaYap();
  /* Seçilen pedagojik yaklaşım, olay kurulmadan önce uygulanır; etkileşim önerileri yaklaşımı da göz önüne alır */
  const yk = H.girdi.yaklasim && VS.pedagoji && VS.pedagoji.uygun(v) ? H.girdi.yaklasim : '';
  if (yk) VS.pedagoji.uygula(v, yk, {gosterge: false});
  if (akis) v.meta.akisKaynak = akisKaynak;
  sifirla();
  VS.vakaKur(v, false);
  VS.st.sec = null; VS.st.sag = 'secili'; VS.st.sol = 'nesne';
  VS.modSec('tasarla');
  VS.tost(VS.t('"{ad}" ve sahnesi oluşturuldu.', {ad: v.meta.ad}) + (yk ? ' ' + VS.t('{y} yaklaşımı uygulandı.', {y: VS.t(v.meta.yaklasim.ad)}) : '') + ' ' + VS.t(akis ? 'Önce sahneyi planda düzenleyebilirsiniz; etkileşim önerileri Akış sekmesini ilk açtığınızda hazırlanır.' : 'Ortamı planda düzenleyebilir, karakterleri sağ panelden inceleyebilirsiniz.'), 6500);
}
let sonYer = '';
VS.hazirla = {
  ciz: () => ciz(),
  /* Bölüme girişte: kullanıcının açtığı bir olay varsa ve süren bir hazırlık yoksa açık olayın ayrıntıları gelir. Senaryodan yeni olay
     hazırlama, başlangıçtaki ve Dosya menüsündeki seçenekle ya da bölümün üstündeki "Yeni olay hazırla" ile açılır. */
  giris: onceki => {
    const eskiYer = sonYer;
    gorunum = zorlaYeni || H.hedef || H.t || calisma ? 'yeni' : acikOlay() && (VS.st.acildi || ['tasarla', 'oyna', 'rapor'].includes(onceki)) ? 'acik' : 'yeni';
    zorlaYeni = false; ciz();
    sonYer = gorunum === 'acik' ? 'acik:' + VS.st.vaka.kimlik : 'yeni';
    if (sonYer !== eskiYer) kaydirici.scrollTop = 0;
  },
  yeniAc: () => { zorlaYeni = true; VS.modSec('hazirla'); },
  durum: () => H,
  gorunum: () => gorunum,
  /* Karaktere özgü tepki türleri ve öbekleri (diyalog düzenleyicisi aynı adları kullanır) */
  tepkiGrup: TEPKI_GRUP, tepkiAd: TEPKI_AD,
  /* Süren hazırlama işi (bölüm değiştirilirken sorulur) ve durdurulması */
  calisma: () => calisma,
  durdur: () => { if (calisma) { calisma.durduruldu = true; if (calisma.iptal) calisma.iptal.abort(); } },
  modelVar: () => kaynaklar().some(k => k !== 'kural'),
  /* Başka bölümlerin (etkileşim önerileri) dil modelini kullanması için */
  sor: (istem, o) => modelSor(istem, o),
  /* Söz gizli bilgiyi ele veriyor mu? Bilgiler: [{baslik, anahtar}] */
  sizdiriyor: (soz, bilgiler, V) => sizdiriyor(soz, gizliAnahtarlar(bilgiler, V && V.meta ? acikKelimeler(V.karakterler, (V.meta.ad || '') + ' ' + (V.meta.brifing || ''), V.meta.kaynakMetin) : [])),
  /* İsteğin gideceği kaynak: 'claude' | 'yerel' | 'kural' */
  kaynagi: k => k || kaynak(),
  /* Görüşmede dil modeli desteği (yorum.js) claude.ai yapıtında bu bağlantıyı kullanır */
  claude: () => ornek,
  kaynak: () => kaynak(),
  /* Fotoğraf çözümlemesi gibi işlerde, seçili kaynaktan bağımsız olarak kullanılabilecek model */
  modelKaynak: () => { const l = kaynaklar(); return l.includes('yerel') && yerelAdres() ? 'yerel' : l.includes('claude') ? 'claude' : null; },
  yeniden: () => yerelYokla(),
  karakterden(kid) {
    const v = VS.st.vaka, c = v.karakterler.find(k => k.id === kid);
    if (!c) return;
    H = yeniDurum();
    H.hedef = {kimlik: v.kimlik, kid};
    H.adim = 3; H.enIleri = 4;
    H.girdi.metin = v.meta.kaynakMetin || '';
    H.t = {meta: {gid: 'meta', durum: 'onay', ad: v.meta.ad, alan: v.meta.alan, ogrenciRolu: v.meta.ogrenciRolu, brifing: v.meta.brifing, jargon: v.meta.jargon, sureDk: v.meta.sureDk, ortam: v.meta.ortam || 'bos'},
      karakterler: v.karakterler.map(k => ({gid: k.id, durum: k.id === kid ? 'onay' : 'baglam', ad: k.ad, rol: k.rol, yas: k.yas, cinsiyet: (k.beden || {}).cinsiyet || 'kadin', guven: k.kisilik.guven, gerginlik: k.kisilik.gerginlik, hassasiyet: k.kisilik.hassasiyet, savunma: k.kisilik.savunma, acilis: k.acilis})),
      bilgiler: c.bilgiler.map(b => ({gid: b.id, durum: 'onay', kim: kid, baslik: b.baslik, anahtar: b.anahtar, esik: b.esik, ipucu: null}))};
    kaydet();
    VS.modSec('hazirla');
  }
};

/* ---------- Görünüm: öğe kartları ---------- */
const kat = x => VS.t('{n} kat', {n: VS.sayiYaz(ondalik(Number(x) || 1), 1, 0)});
const isaretli = x => (Number(x) > 0 ? '+' : '') + (Number(x) || 0);
const kimAd = gid => { const k = H.t.karakterler.find(x => x.gid === gid); return k ? k.ad : '?'; };
const sahipYok = b => { const k = H.t.karakterler.find(x => x.gid === b.kim); return !k || k.durum === 'red' || (k.etmen || 'muhatap') !== 'muhatap'; };
const bilgiAd = bid => { const b = H.t.bilgiler.find(x => x.gid === bid); return b ? b.baslik : ''; };
const gorA = (etiket, deger) => String(deger ?? '').trim() ? `<div class="oge-alan"><span>${esc(etiket)}</span><p>${esc(deger)}</p></div>` : '';
const gorV = (etiket, deger) => {
  const l = String(deger || '').split('\n').map(x => x.trim()).filter(Boolean);
  return l.length ? `<div class="oge-alan"><span>${esc(etiket)}${l.length > 1 ? `<small>${l.length} söyleyiş</small>` : ''}</span>${l.map(x => `<p class="var">${esc(x)}</p>`).join('')}</div>` : '';
};
const girM = (etiket, a, deger) => `<label class="alan"><span>${esc(etiket)}</span><input type="text" data-a="${a}" value="${esc(deger ?? '')}"></label>`;
/* Yalnızca tanımada kullanılan sorular: öğrenciye önerilmez, yazdığı cümlenin doğru konuya bağlanmasını sağlar */
const gorT = o => (String(o.tanima || '').trim() ? `<details class="hz-tanima"><summary>${esc(VS.t('Tanımada kullanılan {n} soru', {n: satirlarL(o.tanima).length}))}</summary><ul translate="no">${satirlarL(o.tanima).map(s => `<li>${esc(s)}</li>`).join('')}</ul></details>` : '');
const girT = o => girU('Yalnızca tanımada kullanılan cümleler (öğrenciye önerilmez)', 'tanima', o.tanima || '', 3, 'Öğrencinin bu konuyu sorarken yazabileceği cümlelerdir. Her satıra bir cümle yazınız.');
const bilgiEt = cok => (kendisiMi() ? (cok ? 'Öğrenilecek bilgiler' : 'Öğrenilecek bilgi') : cok ? 'Gizli bilgiler' : 'Gizli bilgi');
const girU = (etiket, a, deger, satir = 2, not = '') => `<label class="alan"><span>${esc(etiket)}</span><textarea data-a="${a}" rows="${satir}">${esc(deger ?? '')}</textarea>${not ? `<small class="varyant-not">${esc(not)}</small>` : ''}</label>`;
const girS = (etiket, a, deger, min, max) => `<label class="alan"><span>${esc(etiket)}</span><input type="number" inputmode="numeric" data-a="${a}" value="${esc(deger)}" min="${min}" max="${max}"></label>`;
const girSec = (etiket, a, deger, l) => `<label class="alan"><span>${esc(etiket)}</span><select data-a="${a}">${l.map(([k, ad]) => `<option value="${esc(k)}"${k === deger ? ' selected' : ''}>${esc(ad)}</option>`).join('')}</select></label>`;
const girK = (etiket, a, deger, min, max, adim) => `<label class="alan"><span>${esc(etiket)} <b>${esc(String(deger).replace('.', ','))}</b></span><input type="range" data-a="${a}" value="${esc(deger)}" min="${min}" max="${max}" step="${adim}"></label>`;
const TUR = {
  meta: {
    baslik: o => o.ad, alt: () => 'Olay bilgileri', cikarilmaz: true,
    gor: o => `<div class="oge-izgara">${gorA('Alan', o.alan)}${gorA('Öğrencinin rolü', o.ogrenciRolu)}${gorA('Ortam', o.ortam === 'foto' ? 'Fotoğraftan' : ORTAM_AD[o.ortam] || o.ortam)}${gorA('Süre', o.sureDk + ' dakika')}</div>${gorA('Brifing', o.brifing)}${gorA('Kaçınılması gereken terimler', o.jargon)}${o.gerekce ? `<p class="gerekce">${esc(o.gerekce)}</p>` : ''}`,
    form: o => girM('Olayın adı', 'ad', o.ad) + `<div class="iki">${girM('Alan', 'alan', o.alan)}${girM('Öğrencinin rolü', 'ogrenciRolu', o.ogrenciRolu)}</div>`
      + `<div class="iki">${girSec('Ortam', 'ortam', o.ortam, (H.girdi.foto ? [['foto', 'Fotoğraftan']] : []).concat(Object.entries(ORTAM_AD)))}${girS('Süre (dakika)', 'sureDk', o.sureDk, 3, 120)}</div>` + girU('Brifing', 'brifing', o.brifing, 4) + girM('Kaçınılması gereken terimler', 'jargon', o.jargon)
  },
  kar: {
    baslik: o => o.ad, alt: o => VS.ETMEN[o.etmen || 'muhatap'].uzun + ', ' + o.rol,
    gor: o => {
      const et = o.etmen || 'muhatap';
      let h = `<div class="oge-izgara">${gorA('Etmen türü', VS.ETMEN[et].uzun)}${gorA('Yaş', o.yas)}${gorA('Cinsiyet', o.cinsiyet === 'erkek' ? 'Erkek' : 'Kadın')}`
        + (et === 'muhatap' || et === 'tanik' ? gorA('Başlangıç güveni', o.guven) + gorA('Başlangıç gerginliği', o.gerginlik) : '')
        + (et === 'muhatap' ? gorA('Yargıya duyarlılık', kat(o.hassasiyet)) + gorA('Savunmacılık', kat(o.savunma)) : '') + '</div>';
      if (et === 'muhatap') h += gorA('Açılış cümlesi', o.acilis);
      if (et === 'tanik') h += gorA('Etkilendiği karakter', o.etkilenir ? kimAd(o.etkilenir) + ', etkilenme oranı %' + (o.oran ?? 50) : 'Seçilmedi');
      if (et === 'edilgen') h += gorV('Beklenen adımlar (sırasıyla)', o.bek) + gorV('Kaçınılması gereken eylemler', o.kac);
      if (et === 'rehber') h += gorA('Yönerge', o.yonerge) + gorV('İpuçları', o.ipuclari);
      return h + (o.gerekce ? `<p class="gerekce"><b>Gerekçe:</b> ${esc(o.gerekce)}</p>` : '');
    },
    form: o => {
      const et = o.etmen || 'muhatap';
      let h = girSec('Etmen türü', 'etmen', et, ETMEN_L.map(k => [k, VS.ETMEN[k].uzun + ': ' + VS.ETMEN[k].kisa]))
        + `<div class="iki">${girM('Ad', 'ad', o.ad)}${girM('Rolü', 'rol', o.rol)}</div><div class="iki">${girS('Yaş', 'yas', o.yas, 3, 100)}${girSec('Cinsiyet', 'cinsiyet', o.cinsiyet, [['kadin', 'Kadın'], ['erkek', 'Erkek']])}</div>`;
      if (et === 'muhatap' || et === 'tanik') h += `<div class="iki">${girK('Başlangıç güveni', 'guven', o.guven, 0, 100, 1)}${girK('Başlangıç gerginliği', 'gerginlik', o.gerginlik, 0, 100, 1)}</div>`;
      if (et === 'muhatap') h += `<div class="iki">${girK('Yargıya duyarlılık', 'hassasiyet', o.hassasiyet, 0.5, 2, 0.1)}${girK('Savunmacılık', 'savunma', o.savunma, 0.5, 2, 0.1)}</div>` + girU('Açılış cümlesi', 'acilis', o.acilis, 2);
      if (et === 'tanik') {
        const l = H.t.karakterler.filter(x => x.gid !== o.gid && x.durum !== 'red' && (x.etmen === 'muhatap' || x.etmen === 'tanik')).map(x => [x.gid, x.ad]);
        h += `<div class="iki">${girSec('Etkilendiği karakter', 'etkilenir', o.etkilenir, l.length ? l : [['', 'Uygun karakter yok']])}${girK('Etkilenme oranı', 'oran', o.oran ?? 50, 0, 100, 5)}</div>`;
      }
      if (et === 'edilgen') h += girU('Beklenen adımlar (sırasıyla, her satıra bir)', 'bek', o.bek, 5) + girU('Kaçınılması gereken eylemler (her satıra bir)', 'kac', o.kac, 3);
      if (et === 'rehber') h += girU('Yönerge', 'yonerge', o.yonerge, 3) + girU('İpuçları (genelden özele, her satıra bir)', 'ipuclari', o.ipuclari, 4);
      return h;
    }
  },
  gos: {
    baslik: o => VS.t(VS.GOSTERGE[o.tur].ad), alt: o => VS.t('{k}, başlangıç {b}, hedef {h}', {k: kimAd(o.kim), b: o.bas, h: (VS.GOSTERGE[o.tur].iyi === 'dusuk' ? '≤ ' : '≥ ') + o.hedef}),
    gor: o => { const G = VS.GOSTERGE[o.tur], k = H.t.karakterler.find(x => x.gid === o.kim);
      return (!k || k.durum === 'red' || !gostergeUygun(k) ? '<p class="uyari" style="margin:0">Bu göstergenin karakteri taslaktan çıkarıldı ya da görüşülmeyen bir etmen; gösterge olaya girmez.</p>' : '')
        + `<p style="margin:0 0 8px">${esc(VS.t(G.aciklama))}</p>` + gorA('Değerlendirme ölçütleri', G.olcut.map(x => VS.t(VS.OLCUT[x])).join(', ')) + (o.gerekce ? `<p class="gerekce"><b>Gerekçe:</b> ${esc(o.gerekce)}</p>` : ''); },
    form: o => `<div class="iki">${girSec('Karakter', 'kim', o.kim, H.t.karakterler.filter(k => k.durum !== 'red' && k.durum !== 'baglam' && gostergeUygun(k)).map(k => [k.gid, k.ad]))}${girSec('Gösterge', 'tur', o.tur, VS.GOSTERGE_SIRA.map(k => [k, VS.t(VS.GOSTERGE[k].ad)]))}</div>`
      + `<div class="iki">${girK('Başlangıç değeri', 'bas', o.bas, 0, 100, 1)}${girK('Hedef', 'hedef', o.hedef, 0, 100, 1)}</div>`
  },
  bilgi: {
    baslik: o => o.baslik, alt: o => 'Sahibi: ' + kimAd(o.kim) + ', açılma eşiği ' + o.esik,
    gor: o => (sahipYok(o) ? `<p class="uyari" style="margin:0">Bu bilginin sahibi taslaktan çıkarıldı ya da muhatap etmen değil; bilgi olaya girmez. Bir muhatap karaktere atamak için düzenleyiniz.</p>` : '') + gorA('Anahtar sözcükler', o.anahtar) + gorA('İpucu nesnesi', o.ipucu ? (VS.KATALOG[o.ipucu.nesne] ? VS.KATALOG[o.ipucu.nesne].ad + ': ' : '') + o.ipucu.baslik + (o.ipucu.aciklama ? '. ' + o.ipucu.aciklama : '') : 'Yok')
      + (o.gerekce ? `<p class="gerekce"><b>Gerekçe:</b> ${esc(o.gerekce)}</p>` : ''),
    form: o => girM('Başlık', 'baslik', o.baslik)
      + `<div class="iki">${girSec('Sahibi', 'kim', o.kim, H.t.karakterler.filter(k => k.durum !== 'red' && (k.etmen || 'muhatap') === 'muhatap').map(k => [k.gid, k.ad]))}${girK('Açılma eşiği (gereken güven)', 'esik', o.esik, 0, 100, 1)}</div>`
      + girM('Anahtar sözcükler', 'anahtar', o.anahtar)
      + `<div class="iki">${girSec('İpucu nesnesi', 'ipucu.nesne', o.ipucu ? o.ipucu.nesne : 'yok', [['yok', 'Yok']].concat(IPUCU_TUR()))}${girM('İpucunun adı', 'ipucu.baslik', o.ipucu ? o.ipucu.baslik : '')}</div>`
      + girU('Öğrencinin incelediğinde gördüğü', 'ipucu.aciklama', o.ipucu ? o.ipucu.aciklama : '', 2)
  },
  acilis: {baslik: () => 'Açılış', alt: () => 'Görüşmenin başında söylediği', gor: o => gorV('Söyleyişler', o.metin), form: o => girU('Söyleyişler', 'metin', o.metin, 3, VAR_NOT)},
  sahne: {
    baslik: o => VS.t(VS.KATALOG[o.tip] ? VS.KATALOG[o.tip].ad : o.tip) + (Number(o.adet) > 1 ? ' × ' + o.adet : ''),
    alt: o => VS.t(o.kaynak === 'sablon' ? 'Ortam şablonundan' : 'Dil modelinin önerisi') + ', ' + VS.t(SAHNE_YER[Array.isArray(o.konum) && o.konum.length ? 'sablon' : o.bolge] || SAHNE_YER.duvar),
    gor: o => {
      const g = o.gerekce || (o.kaynak === 'sablon' ? VS.t('{ad} şablonunda bulunur.', {ad: VS.t(ORTAM_AD[o.ortam] || ORTAM_AD.bos)}) : '');
      return `<div class="hz-sahne">${VS.ikonHtml ? VS.ikonHtml(o.tip, 44) : ''}<div>${g ? `<p class="gerekce" style="margin:0"><b>${esc(VS.t('Gerekçe:'))}</b> ${esc(g)}</p>` : ''}</div></div>`;
    },
    form: o => girSec('Eşya', 'tip', o.tip, sahneTurleri()) + `<div class="iki">${girS('Adet', 'adet', o.adet || 1, 1, 8)}${girSec('Yeri', 'bolge', o.bolge || (Array.isArray(o.konum) && o.konum.length ? 'sablon' : 'duvar'), (Array.isArray(o.konum) && o.konum.length ? [['sablon', 'Şablondaki yeri']] : []).concat(SAHNE_BOLGE))}</div>`
  },
  konu: {
    baslik: o => o.ad, alt: () => 'Konu',
    gor: o => gorA('Anahtar sözcükler', o.anahtar) + gorV('Örnek sorular', o.ornek) + gorV('Güven düşükken', o.temkinli) + gorV('Güven yeterliyken', o.acik) + gorT(o),
    form: o => `<div class="iki">${girM('Konu', 'ad', o.ad)}${girM('Anahtar sözcükler', 'anahtar', o.anahtar)}</div>` + girU('Örnek sorular', 'ornek', o.ornek, 2, 'Her satıra bir soru yazınız.')
      + girU('Güven düşükken yanıtı', 'temkinli', o.temkinli, 2, VAR_NOT) + girU('Güven yeterliyken yanıtı', 'acik', o.acik, 3, VAR_NOT) + girT(o)
  },
  satir: {
    baslik: o => bilgiAd(o.bid), alt: () => bilgiEt(false),
    gor: o => (o.uyari ? `<p class="uyari" style="margin:0 0 8px">${esc(o.uyari)}</p>` : '') + gorV('Bilgiyi açtığı cümle', o.acilis) + gorV('Güven yetersizken kaçamak yanıtı', o.kacamak) + gorV('İma', o.ima) + gorV('Yeniden sorulunca eklediği', o.devam) + gorV('Örnek sorular', o.ornek) + gorT(o),
    form: o => girU('Bilgiyi açtığı cümle', 'acilis', o.acilis, 3, VAR_NOT) + girU('Güven yetersizken kaçamak yanıtı', 'kacamak', o.kacamak, 2, VAR_NOT) + girU('İma', 'ima', o.ima, 2)
      + girU('Yeniden sorulunca eklediği', 'devam', o.devam, 2) + girU('Örnek sorular', 'ornek', o.ornek, 2, 'Her satıra bir soru yazınız.') + girT(o)
  },
  tepki: {
    baslik: o => (TEPKI_GRUP.find(g => g[0] === o.grup) || [0, 'İletişim tepkileri'])[1], alt: () => 'Karaktere özgü tepkiler',
    gor: o => '<p class="not" style="margin:0 0 8px">Her satır karakterin öğrenciye verdiği yanıttır. Öğrencinin ağzından yazılmış bir satır görürseniz düzenleyiniz ya da siliniz.</p>'
      + (Object.entries(o.s || {}).map(([a, l]) => gorV(TEPKI_AD[a] || a, l)).join('') || '<p class="not" style="margin:0">Bu grupta tepki yazılmadı.</p>'),
    form: o => (TEPKI_GRUP.find(g => g[0] === o.grup) || [0, 0, []])[2].map(a => girU(TEPKI_AD[a], 's.' + a, (o.s || {})[a] || '', 2)).join('') + `<small class="varyant-not">${esc(VAR_NOT)}</small>`
  },
  araya: {
    baslik: () => 'Araya girme', alt: o => 'Tetikleyen sözcükler: ' + o.anahtar,
    gor: o => gorV('Araya girerken söylediği', o.soz) + `<div class="oge-izgara">${gorA('Güvene etkisi', isaretli(o.guven))}${gorA('Gerginliğe etkisi', isaretli(o.gerginlik))}</div>`,
    form: o => girM('Tetikleyen sözcükler', 'anahtar', o.anahtar) + girU('Araya girerken söylediği', 'soz', o.soz, 2, VAR_NOT)
      + `<div class="iki">${girK('Güvene etkisi', 'guven', o.guven, -10, 10, 1)}${girK('Gerginliğe etkisi', 'gerginlik', o.gerginlik, -10, 10, 1)}</div>`
  }
};
function kart(gid) {
  const r = bul(gid);
  if (!r) return '';
  const o = r.o, T = TUR[r.tur], d = o.durum || 'bekliyor', ac = duzenlenen === gid;
  const pil = d === 'onay' ? `<span class="durum-p onay">${o.duz ? 'Düzenlendi, onaylandı' : 'Onaylandı'}</span>` : d === 'red' ? '<span class="durum-p red">Çıkarıldı</span>' : '<span class="durum-p bekler">Onay bekliyor</span>';
  const g = esc(gid);
  let dug;
  if (ac) dug = `<button type="button" class="d kucuk" data-hz="vazgec">Vazgeç</button><button type="button" class="d kucuk koyu" data-hz="kaydet" data-gid="${g}">Kaydet ve onayla</button>`;
  else if (d === 'red') dug = `<button type="button" class="d kucuk" data-hz="geri-al" data-gid="${g}">Geri al</button>`;
  else dug = (d === 'onay' ? `<button type="button" class="d kucuk hayalet" data-hz="geri-al" data-gid="${g}">Onayı kaldır</button>` : (T.cikarilmaz ? '' : `<button type="button" class="d kucuk hayalet tehlike" data-hz="cikar" data-gid="${g}">Çıkar</button>`))
    + `<button type="button" class="d kucuk" data-hz="duzenle" data-gid="${g}">Düzenle</button>` + (d === 'onay' ? '' : `<button type="button" class="d kucuk koyu" data-hz="onayla" data-gid="${g}">Onayla</button>`);
  return `<article class="oge" data-gid="${g}" data-durum="${d}"${ac ? ' data-acik="1"' : ''}><header><h3>${esc(T.baslik(o))}<small>${esc(T.alt(o))}</small></h3>${pil}</header>`
    + `<div class="oge-govde">${ac ? T.form(o) : T.gor(o)}</div><footer>${dug}</footer></article>`;
}
function kartYenile(gid) {
  const sec = `.oge[data-gid="${CSS.escape(gid)}"]`, e = kap.querySelector(sec);
  if (e) {
    const once = e.dataset.durum;
    e.outerHTML = kart(gid);
    const y = kap.querySelector(sec);
    if (y && once && y.dataset.durum !== once && !VS.hareketAzalt()) y.classList.add(y.dataset.durum === 'onay' ? 'cevir' : y.dataset.durum === 'red' ? 'cokus' : 'geri-don');
  }
  altYenile();
}
function formOku(gid, onayla = true) {
  const r = bul(gid), e = kap.querySelector(`.oge[data-gid="${CSS.escape(gid)}"]`);
  if (!r || !e) return;
  const o = r.o, once = JSON.stringify(o);
  for (const g of e.querySelectorAll('[data-a]')) {
    const a = g.dataset.a;
    let deger = g.value;
    if (g.type === 'number' || g.type === 'range') deger = Number(deger);
    if (a === 'yas') deger = Math.round(Math.max(3, Math.min(100, deger || 30)));
    if (a === 'sureDk') deger = Math.round(Math.max(3, Math.min(120, deger || 15)));
    if (typeof deger === 'string') deger = (r.tur === 'meta' || r.tur === 'kar' || r.tur === 'bilgi') && !['bek', 'kac', 'ser', 'ipuclari'].includes(a) ? deger.trim() : deger.split('\n').map(x => x.trim()).filter(Boolean).join('\n');
    if (a.startsWith('s.')) { o.s = o.s || {}; if (deger) o.s[a.slice(2)] = deger; else delete o.s[a.slice(2)]; continue; }
    if (a.startsWith('ipucu.')) {
      const alt = a.slice(6);
      if (alt === 'nesne') { if (deger === 'yok') o.ipucu = null; else o.ipucu = Object.assign({baslik: VS.KATALOG[deger].ad, aciklama: ''}, o.ipucu || {}, {nesne: deger}); }
      else if (o.ipucu) o.ipucu[alt] = deger;
    } else o[a] = deger;
  }
  if (o.ipucu && !String(o.ipucu.baslik || '').trim()) o.ipucu.baslik = VS.KATALOG[o.ipucu.nesne].ad;
  if (r.tur === 'sahne') {
    const o0 = JSON.parse(once);
    o.adet = Math.round(Math.max(1, Math.min(8, Number(o.adet) || 1)));
    /* Şablondaki yer seçili kalırsa eşya şablondaki yerine konur; tür ya da adet değişince yeri bölgeye göre bulunur */
    if (o.bolge === 'sablon') o.bolge = '';
    if (Array.isArray(o.konum) && (o.tip !== o0.tip || o.adet > o.konum.length || o.bolge)) { delete o.konum; if (!o.bolge) o.bolge = 'duvar'; }
  }
  if (r.tur === 'meta' && H.t && JSON.parse(once).ortam !== o.ortam && !H.hedef) {
    /* Ortam değişince sahne önerileri yeni ortamın şablonundan yenilenir */
    H.t.sahne = sahneKural(sahneOrtam());
    H.t.sahneNot = kaynak() === 'kural' ? 'Ortam değiştiği için sahne önerileri yeni ortamın şablonundan yenilendi.'
      : 'Ortam değiştiği için sahne önerileri yeni ortamın şablonundan yenilendi. Dil modelinden öneri almak için "Sahneyi yeniden öner" düğmesini kullanabilirsiniz.';
  }
  if (JSON.stringify(o) !== once) { o.duz = true; if (o.uyari) o.uyari = ''; }
  if (r.tur === 'kar') etmenTamamla(H.t, false);
  if (onayla) o.durum = 'onay';
}

/* ---------- Görünüm: açık olay ---------- */
/* Hazırla iki görünümlüdür: senaryodan yeni olay hazırlama ve açık olayın karakterleriyle diyaloglarının görüntülenmesi */
let gorunum = null, zorlaYeni = false;
const acikOlay = () => { const v = VS.st.vaka; return v && (v.karakterler || []).length ? v : null; };
/* Karakter, gizli bilgi ve konu sayaçları: Türkçede sayıdan sonra tekil ad gelir; öteki dillerde birden çok öğe için çoğul karşılık kullanılır */
const sayacAd = (n, tekil, cogul) => VS.dilEtkin && VS.dilEtkin !== 'tr' && n !== 1 ? cogul : tekil;
const sayacHtmlOz = (kar, bilgi, konu) => `<div class="olcu"><div><b>${kar}</b><span>${esc(VS.t(sayacAd(kar, 'karakter', 'karakterler')))}</span></div><div><b>${bilgi}</b><span>${esc(VS.t(sayacAd(bilgi, 'gizli bilgi', 'gizli bilgiler')))}</span></div><div><b>${konu}</b><span>${esc(VS.t(sayacAd(konu, 'konu', 'konular')))}</span></div></div>`;
/* Açık olayın bütün ayrıntıları ve yerinde düzenlenmesi: ayrinti.js */
const acikOlayHtml = () => VS.ayrinti.html(kaynaklar().some(k => k !== 'kural'));

/* ---------- Görünüm: adımlar ---------- */
const IK_YZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/></svg>';
function ust() {
  const hedefK = H.hedef && H.t ? H.t.karakterler.find(k => k.gid === H.hedef.kid) : null;
  const baslik = hedefK ? 'Diyalogları zenginleştir: ' + hedefK.ad : 'Yapay zekâ desteğiyle olay hazırla';
  const p = hedefK ? 'Dil modeli bu karakter için yeni konular ve söyleyiş seçenekleri önerir. Onayladığınız öğeler karaktere eklenir; onaylamadıklarınız olaya girmez.'
    : 'Dil modeli senaryodan sahneyi, karakterleri ve diyalogları içeren bir taslak çıkarır; her öğe sizin onayınızdan sonra olaya girer. Karakterler görüşmede onaylanan metinlerle yanıt verir.';
  const bas = H.t || H.hedef ? `<button type="button" class="d" data-hz="sifirla">${H.hedef ? 'Vazgeç' : 'Baştan başla'}</button>` : '';
  const adimlar = H.hedef ? [[3, 'Diyaloglar'], [4, 'Deneme ve uygulama']] : [[1, 'Senaryo'], [2, 'Taslak onayı'], [3, 'Diyaloglar'], [4, 'Deneme ve oluşturma']];
  const nav = `<nav class="adimlar" aria-label="Hazırlama adımları">${adimlar.map(([n, ad], i) => `<button type="button" data-hz="adim" data-n="${n}"${n === H.adim ? ' aria-current="step"' : ''}${n > H.enIleri || calisma ? ' disabled' : ''} class="${n < H.adim ? 'tamam' : ''}"><i>${i + 1}</i><span>${ad}</span></button>`).join('')}</nav>`;
  /* Açık bir olay varsa üstte yeni olay hazırlama ile açık olayın görünümü arasında seçim yapılır */
  const v = acikOlay(), sec = !H.hedef && v ? `<div class="hz-gorunum" role="tablist" aria-label="Hazırla görünümü">${[['yeni', VS.t('Yeni olay hazırla')], ['acik', VS.t('Açık olay: {ad}', {ad: v.meta.ad})]].map(([g, ad]) => `<button type="button" role="tab" data-hz="gorunum" data-g="${g}" aria-selected="${gorunum === g}"${calisma ? ' disabled' : ''}>${esc(ad)}</button>`).join('')}</div>` : '';
  if (gorunum === 'acik' && !H.hedef) return sec;
  /* Yapay zekâ kullanmak istemeyenler için boş olaydan başlama yolu yalnızca ilk adımda gösterilir */
  const yan = !H.hedef && !H.t && H.adim === 1 ? `<p class="hz-yan-yol"><span>Yapay zekâ kullanmadan ilerlemek isterseniz ortamı, karakterleri ve diyalogları kendiniz kurabilirsiniz.</span><button type="button" class="d kucuk" data-hz="bos"${calisma ? ' disabled' : ''}>Boş olaydan başla</button></p>` : '';
  return sec + `<div class="hz-ust"${H.adim > 1 ? ' data-kisa' : ''}><div><h1>${esc(baslik)}</h1><p>${esc(p)}</p></div>${yan}${bas}</div>${nav}`;
}
/* Dil modelinin senaryodan çıkardıkları, hazırlama adımlarının sırasıyla */
function cikarimKutusu() {
  const l = [
    ['Ortam ve sahne', 'Senaryodaki mekâna en yakın oda seçilir. Sahneye konacak eşyalar senaryoya göre önerilir ve onayınıza gelir; ipucu nesneleri karakterlerin yakınına yerleştirilir.'],
    ['Karakterler ve gizli bilgiler', 'Her kişinin rolü, yaşı, kişiliği ve etmen türü belirlenir; söylemekten kaçındığı bilgiler açılma eşikleriyle çıkarılır.'],
    ['Diyaloglar ve araya girmeler', 'Açılış cümlesi, konular, gizli bilgilere giden söyleyişler ve örnek öğrenci soruları yazılır. Karakterlerin birbirinin sözüne girmesi ve tanığın kimden etkilendiği de bu adımda gelir.'],
    ['Etkileşim akışı', 'Olay ve sahne oluşturulduktan sonra Akış sekmesi ilk açıldığında "bu olduğunda şunu yap" biçiminde kurallar önerilir: bir nesnenin bir karaktere gösterilmesi, zaman baskısı ya da bir karakterin söze girmesi gibi.']
  ];
  return `<section class="hz-kutu"><h3>Dil modelinin çıkardıkları</h3><ol class="hz-cikarim">${l.map(([b, a]) => `<li><b>${b}</b><span>${a}</span></li>`).join('')}</ol>
    <p class="not" style="margin-bottom:0">Her öğe onayınıza gelir; onaylayabilir, düzenleyebilir ya da çıkarabilirsiniz. Öğrencinin görüşmesinde karakterin sözlerini dil modeli üretmez.</p></section>`;
}
function kaynakKutusu() {
  const k = kaynak(), l = kaynaklar();
  const sec = (deger, b, aciklama) => `<label><input type="radio" name="hz-kaynak" value="${deger}"${k === deger ? ' checked' : ''}><span><b>${b}</b><span>${aciklama}</span></span></label>`;
  let h = '<div class="kaynak-sec">';
  /* claude.ai üzerindeki tanıtım sayfası kurum sunucusuna bağlanamaz; yerel model orada seçilemez ama gösterilir */
  if (VS.icerde) h += `<label class="kapali" aria-disabled="true"><input type="radio" name="hz-kaynak" value="yerel" disabled><span><b>Yerel dil modeli (${VARSAYILAN_MODEL})</b><span>Kurum sunucusundaki kurulumda kullanılan dil modelidir. Ücretsiz ve açık lisanslıdır; llama.cpp ile sunucunun işlemcisinde çalışır ve senaryo kurum dışına çıkmaz. Bu tanıtım sayfası claude.ai üzerinde açıldığı için kurum sunucusuna bağlanamaz.</span></span></label>`;
  if (l.includes('yerel')) {
    const ac = yerel.durum === 'hazir' ? `Ücretsiz, açık lisanslı model kurum sunucusunda arka planda çalışır; senaryo kurum dışına çıkmaz.${yerel.model ? '' : ' Model adı sunucudan alınamadı.'}`
      : yerel.durum === 'bekliyor' ? 'Sunucudaki model denetlenmektedir.'
      : yerel.durum === 'giris' ? 'Kurum sunucusundaki model, oturum açan öğretim elemanlarına açıktır. Sağ üstteki Giriş düğmesinden oturum açınız.'
      : yerel.durum === 'yetki' ? 'Kurum sunucusundaki model yalnızca öğretim elemanı hesaplarına açıktır.'
      : 'Arka planda çalışan model bulunamadı. Model, kurulum notlarındaki adımlarla sunucuya eklenebilir ya da aşağıya bir sunucu adresi yazılabilir.';
    h += sec('yerel', 'Yerel dil modeli' + (yerel.durum === 'hazir' && yerel.model ? ' (' + esc(modelGuzel(yerel.model)) + ')' : '') + (yerel.durum === 'hazir' ? ' <span class="rozet iyi" style="margin-left:6px">Hazır</span>' : ''), ac);
  }
  if (l.includes('claude')) h += sec('claude', 'Claude <span class="rozet" style="margin-left:6px">Yalnızca tanıtım sayfasında</span>', 'Tanıtım sayfasında yerel modelin yerine kullanılır. Kurum kurulumunda Claude bulunmaz ve hiçbir veri Claude\'a gönderilmez. İlk kullanımda izin istenir.');
  h += sec('kural', 'Dil modeli olmadan', 'Kural tabanlı ayrıştırıcı senaryodaki kişileri ve gizli bilgileri bulur; diyaloglar hazır kalıplardan gelir.') + '</div>';
  if (k === 'yerel') h += `<details style="margin-top:12px"${yerel.durum === 'hazir' && !VS.depo.oku('vs-llm-url') ? '' : ' open'}><summary class="not" style="cursor:pointer;margin:0">Sunucu ayarları</summary>`
    + `<div style="margin-top:10px"><label class="alan"><span>Sunucu adresi</span><input type="url" id="hz-url" value="${esc(VS.depo.oku('vs-llm-url') || '')}" placeholder="${yerel.durum === 'hazir' ? 'Boş bırakılırsa arka plandaki model kullanılır' : 'http://sunucu:8080/v1/chat/completions'}"></label>`
    + `<label class="alan"><span>Model adı (isteğe bağlı)</span><input type="text" id="hz-model" value="${esc(VS.depo.oku('vs-llm-model') || '')}"></label>`
    + `<p class="not" style="margin:0">OpenAI uyumlu bir sohbet adresi (llama.cpp, Ollama, vLLM). Başka bir adresteki sunucunun bu sayfaya CORS izni vermesi gerekir.</p></div></details>`;
  if (VS.icerde && ornekDurum === 'bekliyor') h += '<p class="not">Claude bağlantısı denetlenmektedir.</p>';
  else if (VS.icerde && !ornek) h += '<p class="not">Bu görünümde Claude kullanılamaz.</p>';
  const not = k === 'yerel' ? 'İşlemcide çalışan yerel modelde her adım birkaç dakika sürebilir; ilerleme ekranda görünür ve işlem durdurulabilir.'
    : k === 'claude' ? 'Senaryo metni Claude\'a gönderilir. Gerçek kişi, hasta ya da kurum bilgisi yazmayınız.' : '';
  return `<section class="hz-kutu"><h3>Dil modeli</h3>${h}${not ? `<p class="not" style="margin-bottom:0">${not}</p>` : ''}</section>`;
}
const CIHAZ = [
  ['masaustu', 'Masaüstü', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/></svg>'],
  ['mobil', 'Telefon ve tablet', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>'],
  ['vr', 'Sanal gerçeklik', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5A2.5 2.5 0 0 1 5.5 7h13A2.5 2.5 0 0 1 21 9.5v5a2.5 2.5 0 0 1-2.5 2.5h-3.2l-1.8-2.4a1.9 1.9 0 0 0-3 0L8.7 17H5.5A2.5 2.5 0 0 1 3 14.5z"/></svg>']];
const cihazlar = () => Array.isArray(H.girdi.platform) && H.girdi.platform.length ? H.girdi.platform : ['masaustu', 'mobil', 'vr'];
/* "Diğer ayarlar" bölümünün açık ya da kapalı oluşu tarayıcıda saklanır */
let ayarAcik = VS.depo.oku('vs-hz-ayar') === '1';
kap.addEventListener('toggle', e => {
  if (!e.target.matches || !e.target.matches('.hz-ayar')) return;
  ayarAcik = e.target.open; VS.depo.yaz('vs-hz-ayar', ayarAcik ? '1' : '0');
  if (!ayarAcik) e.target.querySelector('.hz-deger').innerHTML = ayarOzeti();
}, true);
function ayarOzeti() {
  const g = H.girdi, tr = VS.OLAY_TURU[g.tur] || VS.OLAY_TURU.ders, yk = g.yaklasim && VS.pedagoji && ['ders', 'kurum'].includes(g.tur || 'ders') ? VS.pedagoji.secenekler().find(x => x[0] === g.yaklasim) : null;
  const l = [VS.t('Ortam') + ': ' + VS.t(g.ortam === 'otomatik' ? 'Senaryodan belirlensin' : g.ortam === 'foto' ? 'Fotoğraftan' : ORTAM_AD[g.ortam] || ORTAM_AD.bos), VS.t('Zorluk') + ': ' + VS.t((ZORLUK[g.zorluk] || ZORLUK.orta).ad), VS.t('{n} dakika', {n: g.sureDk}),
    yk ? VS.t(yk[1]) : '', ...(g.olcut || []).map(k => VS.t(VS.OLCUT[k] || '')), g.alan, tr.konum === 'kendisi' ? '' : g.ogrenciRolu, VS.dilAdi(g.dil || 'tr'), ...CIHAZ.filter(([k]) => cihazlar().includes(k)).map(x => VS.t(x[1]))];
  return l.filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('');
}
function adim1() {
  const g = H.girdi;
  const orn = ORNEK_SENARYO.map(([ad], i) => `<button type="button" class="d kucuk" data-hz="ornek" data-i="${i}">${esc(VS.t(ad))}</button>`).join('');
  const OT = VS.OLAY_TURU, tr = OT[g.tur] || OT.ders, kendisi = tr.konum === 'kendisi';
  const turSec = `<div class="alan"><span>Olay türü</span><div class="hz-tur" role="radiogroup" aria-label="Olay türü">${Object.entries(OT).map(([k, x]) => `<button type="button" role="radio" aria-checked="${(g.tur || 'ders') === k}" data-hz="tur" data-t="${k}"><b>${esc(x.ad)}</b><small>${esc(x.kisa || '')}</small></button>`).join('')}</div></div>`
    + (tr.alt.length ? `<label class="alan"><span>Alt tür</span><select data-g="altTur">${tr.alt.map(([k, ad]) => `<option value="${k}"${g.altTur === k ? ' selected' : ''}>${esc(ad)}</option>`).join('')}</select></label>` : '');
  /* Pedagojik yaklaşım: ders ve kurum içi eğitim olaylarında isteğe bağlı */
  const ykUygun = VS.pedagoji && ['ders', 'kurum'].includes(g.tur || 'ders');
  const ykGrup = ykUygun ? VS.pedagoji.secenekler().reduce((o, [id, ad, alan]) => { (o[alan] = o[alan] || []).push([id, ad]); return o; }, {}) : {};
  const ykSec = ykUygun ? `<label class="alan"><span>Pedagojik yaklaşım (isteğe bağlı)</span><select data-g="yaklasim"><option value="">Yaklaşım uygulanmasın</option>${Object.entries(ykGrup).map(([alan, l]) => `<optgroup label="${esc(alan)}">${l.map(([id, ad]) => `<option value="${id}"${g.yaklasim === id ? ' selected' : ''}>${esc(ad)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <p class="not" style="margin-top:-6px">Seçilen yaklaşım dil modeline bildirilir. Olay oluşturulunca yaklaşımın adımları, brifing eki, konuşma konuları ve gerekli karakter ve nesneler eklenir; hepsini Olay sekmesinden düzenleyebilirsiniz.</p>` : '';
  const olSec = `<div class="alan hz-olcut"><span>Değerlendirme ölçütleri (isteğe bağlı)</span><div class="hz-cihaz" role="group" aria-label="Değerlendirme ölçütleri">${Object.entries(VS.OLCUT).map(([k, ad]) => `<button type="button" class="hz-cihaz-d" data-hz="olcut" data-o="${k}" aria-pressed="${(g.olcut || []).includes(k)}">${esc(VS.t(ad))}</button>`).join('')}</div></div><p class="not" style="margin-top:-6px">Karakterlerin göstergeleri (kaygı, umut, iş birliği isteği gibi) seçilen yaklaşıma ve ölçütlere göre önerilir.</p>`;
  /* Senaryo önce gelir; ortam, süre, yaklaşım, dil ve kullanım biçimi tek bölümde toplanır. Bölüm kapalıyken geçerli değerler görünür. */
  return `<div class="hz-izgara"><div><section class="hz-kutu" style="padding:18px">
    ${turSec}
    <label class="alan"><span>Senaryo</span><textarea id="hz-metin" data-g="metin" rows="7" placeholder="${esc(VS.t((ORNEK_SENARYO.find(o => (o[2] || 'ders') === (g.tur || 'ders')) || ORNEK_SENARYO[0])[1]))}">${esc(g.metin)}</textarea></label>
    <div class="hz-ornekler"><span>Örnek senaryo:</span>${orn}</div>
    <p class="not">${kendisi ? 'Ortamı ve kişileri yazınız; öğrencinin neleri öğreneceğini tek cümlede sıralayınız (ör. "Öğrenci ödünç alma süresini, gecikme cezasını ve çalışma odasının nasıl ayrıldığını öğrenecektir."). Sıraladığınız her madde ayrı bir bilgi ve oryantasyonda ayrı bir görev olur.' : 'Ortamı, kişileri ve yaşlarını, karakterlerin söylemekten kaçındığı bilgileri ve bunun nedenlerini yazınız. Dil modeli senaryoda bulunmayan gizli bilgi eklemez.'}</p>
    <details class="hz-ayar"${ayarAcik ? ' open' : ''}><summary><b>Diğer ayarlar</b><span class="hz-deger" translate="no">${ayarOzeti()}</span></summary><div class="hz-ayar-ic">
    <div class="uc"><label class="alan"><span>Ortam</span><select data-g="ortam"><option value="otomatik"${g.ortam === 'otomatik' ? ' selected' : ''}>Senaryodan belirlensin</option>${g.foto ? `<option value="foto"${g.ortam === 'foto' ? ' selected' : ''}>${esc(VS.t('Fotoğraftan ({n} nesne)', {n: VS.fotoOrtam ? VS.fotoOrtam.say(g.foto) : 0}))}</option>` : ''}${ortamSecenek(g.ortam)}</select></label>
      <label class="alan"><span>Zorluk</span><select data-g="zorluk">${Object.entries(ZORLUK).map(([k, z]) => `<option value="${k}"${g.zorluk === k ? ' selected' : ''}>${z.ad}</option>`).join('')}</select></label>
      <label class="alan"><span>Süre (dakika)</span><input type="number" inputmode="numeric" data-g="sureDk" value="${g.sureDk}" min="3" max="120"></label></div>
    <p class="not" style="margin-top:-6px">Zorluk, karakterlerin başlangıç güvenini ve gizli bilgilerin açılma eşiğini belirler.</p>
    <div class="hz-foto"><button type="button" class="d kucuk" data-hz="foto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5h3.2l1.7-2.6h7.2l1.7 2.6h3.2V19h-17z"/><circle cx="12" cy="13.4" r="3.5"/></svg>Fotoğraftan ortam</button><span>${g.foto ? 'Fotoğraftan hazırlanan ortam seçildi. Yeni bir fotoğrafla değiştirebilirsiniz.' : 'Bir mekânın fotoğrafından oda planı ve nesneler çıkarılır; ortam olarak seçilebilir.'}</span></div>
    ${ykSec}${olSec}
    <div class="iki">${(kendisi ? ['alan'] : ['alan', 'ogrenciRolu']).map(a => `<label class="alan"><span>${a === 'alan' ? 'Alan (isteğe bağlı)' : 'Öğrencinin rolü (isteğe bağlı)'}</span><input type="text" data-g="${a}" value="${esc(g[a])}" placeholder="${a === 'alan' ? 'Senaryodan çıkarılır' : 'Ör. Hekim, proje yürütücüsü, sosyal hizmet uzmanı'}"></label>`).join('')}${kendisi ? '<div class="alan"><span>Öğrencinin konumu</span><p class="not" style="margin:0">Öğrenci olaya kendisi olarak katılır; bir meslek rolü üstlenmez.</p></div>' : ''}</div>
    <label class="alan"><span>Olayın dili</span><select data-g="dil">${VS.dilSecenekleri(g.dil || 'tr')}</select></label>
    <p class="not hz-dil-not" style="margin-top:-6px">${esc(VS.olayDiliNotu())} ${esc(VS.t('Senaryoyu Türkçe yazabilirsiniz. Karakter konuşmaları, brifing ve anahtar sözcükler seçtiğiniz dilde üretilir; öğrenci olayı ve raporunu bu dilde görür.'))}</p>
    <div class="alan hz-kullanim"><span>Kullanım biçimi</span><div class="hz-cihaz" role="group" aria-label="Kullanım biçimi">${CIHAZ.map(([k, ad, ic]) => `<button type="button" class="hz-cihaz-d" data-hz="cihaz" data-p="${k}" aria-pressed="${cihazlar().includes(k)}">${ic}<span>${ad}</span></button>`).join('')}</div></div>
    <p class="not" style="margin-top:-4px">${cihazlar().includes('vr') ? 'Sanal gerçeklikte öğrenci yazı yazmadan, karşısına gelen cümlelerden seçerek konuşur; dil modeli bu nedenle her konu için daha çok örnek cümle yazar.' : 'Masaüstü ve mobil cihazlarda öğrenci yazarak ya da hazır cümleleri seçerek konuşabilir.'}</p>
    </div></details>
  </section></div><aside class="hz-yan">${kaynakKutusu()}${cikarimKutusu()}</aside></div>
  <div class="hz-alt"><button type="button" class="d ana" data-hz="taslak">${IK_YZ}${H.t ? 'Olay ve sahne taslağını yeniden oluştur' : 'Olay ve sahne taslağı oluştur'}</button></div>`;
}
/* Taslak onayındaki sahne bölümü: ortam fotoğraftan hazırlandıysa eşyalar fotoğraftan gelir */
function sahneBolumu() {
  const t = H.t;
  if (H.hedef) return '';
  if (t.meta.ortam === 'foto') return `<section class="hz-bolum hz-sahne-bolum"><header><h2>Sahne</h2></header><div class="kart"><p class="not" style="margin:0">Ortam fotoğraftan hazırlandığı için eşyalar fotoğraftan çıkarılan yerleriyle gelir.</p></div></section>`;
  const l = t.sahne || [], model = kaynak() !== 'kural', b = say(l).bekliyor;
  return `<section class="hz-bolum hz-sahne-bolum"><header><h2>Sahne</h2><span class="hz-baslik-dugme">${b ? `<button type="button" class="d kucuk" data-hz="tumu" data-grup="sahne">Tümünü onayla</button>` : ''}${model ? `<button type="button" class="d kucuk" data-hz="sahne-yeni">${IK_YZ}Sahneyi yeniden öner</button>` : ''}</span></header>
    <p class="not">Sahne duvar, kapı ve pencerelerle başlar. Yalnızca onayladığınız eşyalar plana yerleşir. Olayı ve sahneyi oluşturduktan sonra yerlerini Tasarla görünümünde değiştirebilir, Sahne öner düğmesiyle yeni eşya önerileri alabilirsiniz.</p>${t.sahneNot ? `<p class="uyari">${esc(t.sahneNot)}</p>` : ''}
    ${l.length ? l.map(x => kart(x.gid)).join('') : '<div class="kart"><p class="not" style="margin:0">Sahne için eşya önerilmedi. Olayı oluşturduktan sonra eşyaları Tasarla görünümünde ekleyebilirsiniz.</p></div>'}</section>`;
}
function adim2() {
  const t = H.t;
  /* 1.8 öncesi taslaklarda sahne yoktur; ortam şablonunun eşyaları öneri olarak eklenir */
  if (t.sahne === undefined && !H.hedef) { t.sahne = sahneKural(sahneOrtam()); kaydet(); }
  if (t.gosterge === undefined && !H.hedef) { gostergeTamamla(t); kaydet(); }
  const l = taslakOgeleri(), s = say(l);
  const kars = t.karakterler.map(k => kart(k.gid)).join('');
  const gos = (t.gosterge || []).length ? t.gosterge.map(x => kart(x.gid)).join('') : `<div class="kart"><p class="not" style="margin:0">Taslakta gösterge yok. Karakterlerde yalnızca güven ve gerginlik izlenir.</p></div>`;
  const bil = t.bilgiler.length ? t.bilgiler.map(b => kart(b.gid)).join('') : '<div class="kart"><p class="not" style="margin:0">Taslakta gizli bilgi yok. Senaryoda karakterlerin sakladığı bilgileri belirtip taslağı yeniden oluşturabilir ya da olayı oluşturduktan sonra gizli bilgi ekleyebilirsiniz.</p></div>';
  const tumu = grup => `<button type="button" class="d kucuk" data-hz="tumu" data-grup="${grup}">Tümünü onayla</button>`;
  const kar1 = onayli(t.karakterler).length;
  return `<div class="hz-izgara"><div>
    <section class="hz-bolum"><header><h2>Olay bilgileri</h2></header>${kart('meta')}</section>
    <section class="hz-bolum"><header><h2>Karakterler</h2>${tumu('kar')}</header>${kars}</section>
    <section class="hz-bolum hz-gosterge-bolum"><header><h2>Karakter göstergeleri</h2><div class="hz-baslik-dugme"><button type="button" class="d kucuk" data-hz="gosterge-ekle">Gösterge ekle</button>${(t.gosterge || []).length ? tumu('gos') : ''}</div></header>
      <p class="not">Göstergeler, güven ve gerginliğin yanında her karakterin kendine özgü durumunu izler. Hedefe ulaşan göstergeler raporda ve puanda dikkate alınır.</p>${gos}</section>
    <section class="hz-bolum"><header><h2>${bilgiEt(true)}</h2>${t.bilgiler.length ? tumu('bilgi') : ''}</header>${bil}</section>
    ${sahneBolumu()}
  </div><aside class="hz-yan">
    <section class="hz-kutu"><h3>Onay durumu</h3><div class="olcu" id="hz-sayac">${sayacHtml(s)}</div>
      <div class="dugme-sira" style="justify-content:flex-start"><button type="button" class="d kucuk" data-hz="tumu" data-grup="taslak">Bekleyenlerin tümünü onayla</button></div>
      <p class="not">Taslak ${esc(kaynakYaz(H.kullanilan[0] || kaynak()))} ile oluşturuldu. Çıkardığınız öğeler olaya girmez; düzenlediğiniz öğeler raporda düzenlenmiş olarak sayılır.</p></section>
    <section class="hz-kutu"><h3>Senaryo</h3><p class="not" style="white-space:pre-line;margin:0">${esc(H.girdi.metin)}</p></section>
  </aside></div>
  <div class="hz-alt" id="hz-alt"><p class="not" id="hz-alt-not">${altNot(s, kar1)}</p><button type="button" class="d" data-hz="adim" data-n="1">Senaryoya dön</button><button type="button" class="d ana" data-hz="ileri" id="hz-ileri"${s.bekliyor || !kar1 ? ' disabled' : ''}>Diyaloglara geç</button></div>`;
}
const sayacHtml = s => `<div><b>${s.onay}</b><span>onaylanan</span></div><div><b>${s.bekliyor}</b><span>bekleyen</span></div><div><b>${s.red}</b><span>çıkarılan</span></div>`;
const altNot = (s, kar1) => s.bekliyor ? s.bekliyor + ' öğe onay beklemektedir.' : !kar1 ? 'En az bir karakter onaylanmalıdır.' : 'Bütün öğeler gözden geçirildi.';
function adim3() {
  const kars = onayli(H.t.karakterler).filter(muhatapMi), k = kaynak(), digerleri = onayli(H.t.karakterler).filter(x => !muhatapMi(x));
  let bekleyen = 0;
  const bolumler = kars.map(kr => {
    const D = H.d[kr.gid], ogeler = diyalogOgeleri(kr.gid), s = say(ogeler);
    bekleyen += s.bekliyor;
    const dug = D ? `${s.bekliyor ? `<button type="button" class="d kucuk" data-hz="tumu" data-grup="d:${esc(kr.gid)}">Tümünü onayla</button>` : ''}<button type="button" class="d kucuk" data-hz="diyalog" data-k="${esc(kr.gid)}" data-yeni="1">Yeniden oluştur</button>` : '';
    const ic = D ? ogeler.map(x => x.gid).map(kart).join('') + (D.tepkiHata ? `<p class="not">${esc(VS.t('Karaktere özgü tepkiler yazılamadı; karakter öğrencinin davranışlarına genel tepkilerle yanıt verecektir. Diyalogları yeniden oluşturarak yeniden deneyebilirsiniz.'))}</p>` : '')
      : `<div class="kart bos-kart"><p class="not" style="margin:0">${H.hedef ? 'Dil modeli bu karakter için yeni konular ve söyleyiş seçenekleri önerecektir.' : 'Bu karakterin diyalogları henüz oluşturulmadı. Oluşturulmazsa karakter, ortama uygun hazır kalıplarla konuşur.'}</p><button type="button" class="d koyu" data-hz="diyalog" data-k="${esc(kr.gid)}">${IK_YZ}Diyalogları oluştur</button></div>`;
    return `<section class="hz-bolum" id="hz-${esc(kr.gid)}"><header><h2>${esc(kr.ad)}<small>${esc(kr.rol)}</small></h2><div class="dugme-sira" style="margin:0">${dug}</div></header>${ic}</section>`;
  }).join('');
  const liste = kars.map(kr => {
    const D = H.d[kr.gid], s = say(diyalogOgeleri(kr.gid));
    return `<div><b>${esc(kr.ad)}</b><span>${!D ? 'Oluşturulmadı' : s.bekliyor ? 'Bekleyen öğe: ' + s.bekliyor : 'Gözden geçirildi'}</span></div>`;
  }).join('');
  const eksik = kars.filter(kr => !H.d[kr.gid]).map(kr => kr.gid);
  const hazirDegil = H.hedef ? !H.d[H.hedef.kid] : false;
  const notDiger = digerleri.length ? `<section class="hz-bolum"><div class="kart"><p class="not" style="margin:0">${esc(digerleri.map(x => x.ad + ' (' + VS.ETMEN[x.etmen].ad.toLocaleLowerCase('tr-TR') + ')').join(', '))} öğrenciyle görüşmez; ${digerleri.length > 1 ? 'bu etmenlerin' : 'bu etmenin'} ayarları taslakta onaylandığı gibi olaya aktarılır.</p></div></section>` : '';
  return `<div class="hz-izgara"><div>${bolumler || ''}${notDiger}</div><aside class="hz-yan">
    <section class="hz-kutu"><h3>Diyalog durumu</h3><div class="dk-liste">${liste || '<p class="not" style="margin:0">Görüşülecek muhatap etmen yok.</p>'}</div>
      ${eksik.length > 1 ? `<button type="button" class="d kucuk koyu" data-hz="diyalog-hepsi">${IK_YZ}Tüm karakterler için oluştur</button>` : ''}
      <p class="not">${esc(k === 'kural' ? VS.t('Dil modeli olmadan diyaloglar ortama uygun hazır kalıplardan gelir.') : VS.t('Diyaloglar {k} ile yazılır.', {k: kaynakYaz(k)}))} ${esc(VS.t('Söyleyiş alanlarındaki her satır ayrı bir seçenektir; karakter aynı soruya ikinci kez farklı bir söyleyişle yanıt verir.'))}</p></section>
    ${kaynakKutusu()}
  </aside></div>
  <div class="hz-alt" id="hz-alt"><p class="not" id="hz-alt-not">${bekleyen ? bekleyen + ' öğe onay beklemektedir.' : hazirDegil ? 'Önce diyalogları oluşturunuz.' : 'Diyaloglar gözden geçirildi.'}</p>${H.hedef ? '' : '<button type="button" class="d" data-hz="adim" data-n="2">Taslağa dön</button>'}<button type="button" class="d ana" data-hz="ileri" id="hz-ileri"${bekleyen || hazirDegil ? ' disabled' : ''}>Denemeye geç</button></div>`;
}
function denemeHtml() {
  const D = H.deneme;
  if (!D) return '';
  const coklu = new Set(D.turlar.map(x => x.kime)).size > 1;
  const turlar = D.turlar.map(x => {
    const kod = x.kod.map(k => { const E = VS.ETKI[k]; return E ? `<span class="${E.g > 0 ? 'art' : E.g < 0 ? 'eks' : ''}">${esc(E.ad)}</span>` : ''; }).join('');
    const sat = (kim, m, sinif = '') => `<p class="sat${sinif ? ' ' + sinif : ''}"><span class="kim">${esc(kim)}</span><span>${m}</span></p>`;
    const yan = x.acilis.map(m => sat(x.kime, esc(m))).join('')
      + x.satirlar.map(s => s.tur === 'beden' ? sat('', esc(s.metin), 'beden') : sat(s.kim, esc(s.metin))).join('');
    return `<div class="tur">${sat('Öğrenci', esc(x.soz) + (coklu ? `<span class="muhatap">${esc(VS.t('{ad} ile', {ad: x.kime}))}</span>` : ''), 'ogr')}${kod ? `<div class="sat"><span class="kim"></span><div class="kodlar">${kod}</div></div>` : ''}${yan}`
      + `${x.acilan ? `<div class="sat"><span class="kim"></span><span class="rozet iyi">Açılan bilgi: ${esc(x.acilan)}</span></div>` : ''}</div>`;
  }).join('');
  const o = D.ozet, acik = o.bilgiler.filter(b => b.acildi).length;
  const kapali = o.bilgiler.filter(b => !b.acildi);
  return `<div class="deneme">${turlar}</div>
    <div class="kart" style="margin-top:12px"><div class="olcu"><div><b>${acik}/${o.bilgiler.length}</b><span>gizli bilgi açıldı</span></div><div><b>${o.iletisim}</b><span>iletişim puanı</span></div><div><b>${o.eslesmeyen.length}</b><span>eşleşmeyen ifade</span></div></div>
    ${kapali.length ? `<p class="not">Açılmayan bilgiler: ${esc(kapali.map(b => b.baslik + ' (' + b.kim + ')').join('; '))}. Bu bilgiler için eşiği düşürmeyi, anahtar sözcük ya da örnek soru eklemeyi düşünebilirsiniz.</p>` : ''}
    ${o.eslesmeyen.length ? `<p class="not">Motorun bir konuyla eşleştiremediği ifadeler: ${esc(o.eslesmeyen.map(x => '"' + x + '"').join(', '))}</p>` : ''}</div>`;
}
function adim4() {
  const v = H.hedef ? hedefKopya() : vakaYap();
  const kayit = kayitBilgisi();
  const konu = v.karakterler.reduce((a, c) => a + c.konular.length, 0), bilgi = v.karakterler.reduce((a, c) => a + c.bilgiler.length, 0);
  const soyleyis = v.karakterler.reduce((a, c) => a + [c.acilis, ...c.konular.flatMap(t => [t.temkinli, t.acik]), ...c.bilgiler.flatMap(b => [b.acilis, b.kacamak, b.ima, b.devam]), ...c.araya.map(x => x.soz)]
    .reduce((s, x) => s + String(x || '').split('\n').filter(y => y.trim()).length, 0), 0);
  return `<div class="hz-izgara"><div><section class="hz-bolum"><header><h2>Deneme görüşmesi</h2><button type="button" class="d kucuk${H.deneme ? '' : ' koyu'}" data-hz="deneme">${H.deneme ? 'Yeniden dene' : 'Deneme görüşmesini başlat'}</button></header>
    <p class="not">${kaynak() === 'kural' ? 'Hazır bir öğrenci senaryosu, öğrencinin görüşmesinde kullanılacak durum motorundan geçirilir. Karakter yanıtları, davranış kodları ve açılan bilgiler aşağıda görünür. Deneme, öğrencinin ortamdaki ipuçlarını incelediğini varsayar.' : 'Dil modelinin yazdığı öğrenci cümleleri, öğrencinin görüşmesinde kullanılacak durum motorundan geçirilir. Karakter yanıtları, davranış kodları ve açılan bilgiler aşağıda görünür. Deneme, öğrencinin ortamdaki ipuçlarını incelediğini varsayar.'}</p>
    ${denemeHtml()}</section></div>
  <aside class="hz-yan"><section class="hz-kutu"><h3>${H.hedef ? 'Karaktere eklenecekler' : 'Oluşturulacak olay ve sahne'}</h3>
    ${H.hedef ? '' : `<p style="margin:0 0 8px;font-weight:600">${esc(v.meta.ad)}</p>`}
    ${sayacHtmlOz(v.karakterler.length, bilgi, konu)}
    <p class="not">${esc(VS.t('{s} söyleyiş seçeneği. Onaylanan öğe: {o}, düzenlenen: {d}, çıkarılan: {r}. Bu kayıt olay bilgilerinde ve öğrencinin brifinginde görünür.', {s: soyleyis, o: kayit.sayac.onay, d: kayit.sayac.duzen, r: kayit.sayac.red}))}</p>
    ${H.hedef ? '' : `<p class="not">${esc(VS.t('Ortam: {o}. Sahnede {n} eşya bulunur. Karakterler ve ipucu nesneleri uygun yerlere yerleştirilir; tasarım görünümünde taşıyabilirsiniz.', {o: ORTAM_AD[v.meta.ortam] || ORTAM_AD.bos, n: v.nesneler.filter(n => !VS.aciklikMi(n.tip) && !n.ipucu).length}))}</p>`}
  </section>${H.hedef ? '' : `<section class="hz-kutu"><h3>Etkileşim akışı</h3>
    <label class="secim" style="align-items:flex-start"><input type="checkbox" id="hz-akis"${H.akisOner !== false ? ' checked' : ''}><span>Akış sekmesi ilk açıldığında etkileşim önerileri hazırlansın</span></label>
    <p class="not" style="margin-bottom:0">${kaynak() === 'kural' ? 'Kural tabanlı öneriler gelir: ipucu nesnesinin bilgiyi saklayan karaktere gösterilmesi, ortama uygun bir zaman baskısı ve kritik adımlar.' : esc(kaynakYaz(kaynak())).replace(/^./, c => c.toLocaleUpperCase('tr-TR')) + ', karakterler, nesneler ve gizli bilgilerden "bu olduğunda şunu yap" biçiminde kurallar önerir.'} Öneriler Tasarla görünümündeki Akış sekmesinde onayınıza gelir; onaylanmayan öneriler öğrencinin oturumunda çalışmaz.</p></section>`}</aside></div>
  <div class="hz-alt"><button type="button" class="d" data-hz="adim" data-n="3">Diyaloglara dön</button><button type="button" class="d ana" data-hz="olustur">${H.hedef ? 'Karaktere uygula' : 'Olayı ve sahneyi oluştur'}</button></div>`;
}
function calismaHtml() {
  return `<div class="calisiyor" role="status"><span class="halka" aria-hidden="true"></span><div style="flex:1"><b>${esc(calisma.baslik)}</b><p class="not" id="hz-ilerleme" style="margin:2px 0 0">${esc(ilerlemeMetni())}</p></div>${calisma.iptal || kaynak() !== 'kural' ? '<button type="button" class="d" data-hz="durdur">Durdur</button>' : ''}</div>`;
}
/* Sayaçlar değişen rakamı yukarı kaydırarak günceller */
function sayacGuncelle(el, html) {
  const once = [...el.querySelectorAll('b')].map(b => b.textContent);
  el.innerHTML = html;
  if (VS.hareketAzalt()) return;
  el.querySelectorAll('b').forEach((b, i) => { if (once[i] !== undefined && once[i] !== b.textContent) { b.classList.remove('tik'); void b.offsetWidth; b.classList.add('tik'); } });
}
function altYenile() {
  const not = $('#hz-alt-not'), ileri = $('#hz-ileri');
  if (!not || !H.t) return;
  if (H.adim === 2) {
    const s = say(taslakOgeleri()), kar1 = onayli(H.t.karakterler).length;
    not.textContent = altNot(s, kar1);
    if (ileri) ileri.disabled = !!s.bekliyor || !kar1;
    const sy = $('#hz-sayac');
    if (sy) sayacGuncelle(sy, sayacHtml(s));
  }
}
let sonAdim = 0;
function ciz() {
  if (!kap) return;
  if (H.adim > 1 && !H.t) H.adim = 1;
  let govde;
  if (gorunum === 'acik' && (H.hedef || !acikOlay())) gorunum = 'yeni';
  /* Dil modeli çalışırken adımın içeriği pasif olarak ekranda kalır; yazılan öğeler geldikçe görünür */
  if (calisma && !calisma.model) govde = calismaHtml();
  else if (gorunum === 'acik') govde = acikOlayHtml();
  else govde = H.adim === 1 ? adim1() : H.adim === 2 ? adim2() : H.adim === 3 ? adim3() : adim4();
  kap.innerHTML = ust() + govde;
  if (gorunum === 'acik') VS.ayrinti.sonra();
  if (duzenlenen) { const g = kap.querySelector('.oge[data-acik] [data-a]'); if (g) g.focus({preventScroll: true}); }
  if (VS.rehber && !calisma && H.adim !== sonAdim) { sonAdim = H.adim; VS.rehber.kontrol(); }
}

/* ---------- Olaylar ---------- */
kap.addEventListener('click', async e => {
  const b = e.target.closest('[data-hz]');
  if (!b || b.disabled) return;
  const i = b.dataset.hz, gid = b.dataset.gid;
  if (i === 'foto') {
    if (!VS.fotoOrtam) return;
    VS.fotoOrtam.ac({hedef: 'hazirla', bitti: T => { H.girdi.foto = T; H.girdi.ortam = 'foto'; kaydet(); ciz(); VS.tost('Fotoğraftan hazırlanan ortam bu olayda kullanılacak.'); }});
    return;
  }
  if (i === 'cihaz') {
    const l = cihazlar().slice(), p = b.dataset.p, j = l.indexOf(p);
    if (j >= 0) { if (l.length > 1) l.splice(j, 1); else { VS.tost('En az bir kullanım biçimi seçilmelidir.'); return; } } else l.push(p);
    H.girdi.platform = ['masaustu', 'mobil', 'vr'].filter(k => l.includes(k)); kaydet(); ciz();
  }
  else if (i === 'ornek') {
    const o = ORNEK_SENARYO[+b.dataset.i], tur = o[2] || 'ders';
    H.girdi.metin = VS.t(o[1]);
    if (H.girdi.tur !== tur || (o[3] && H.girdi.altTur !== o[3])) { H.girdi.tur = tur; H.girdi.altTur = o[3] || ((VS.OLAY_TURU[tur].alt[0] || [])[0] || ''); kaydet(); ciz(); return; }
    kaydet(); const t = $('#hz-metin'); if (t) t.value = H.girdi.metin;
  }
  else if (i === 'tur') {
    const t = b.dataset.t;
    if (!VS.OLAY_TURU[t] || H.girdi.tur === t) return;
    H.girdi.tur = t; H.girdi.altTur = (VS.OLAY_TURU[t].alt[0] || [])[0] || '';
    kaydet(); ciz();
  }
  else if (i === 'taslak') taslakOlustur(!!H.t);
  else if (i === 'durdur') { if (calisma && calisma.iptal) calisma.iptal.abort(); }
  else if (i === 'bos') VS.bosOlayAc();
  else if (i === 'gorunum') { gorunum = b.dataset.g === 'acik' ? 'acik' : 'yeni'; duzenlenen = null; ciz(); kaydirici.scrollTop = 0; }
  else if (i === 'acik-tasarla') {
    const v = acikOlay(), c = v && v.karakterler.find(x => x.id === b.dataset.k);
    if (!c) return;
    VS.st.sec = {tur: 'k', id: c.id}; VS.st.sag = 'secili';
    VS.modGec ? VS.modGec('tasarla') : VS.modSec('tasarla');
  }
  else if (i === 'acik-zengin') {
    if (H.t && !H.hedef && !await VS.onay('Yarım kalan hazırlık silinsin mi?', 'Senaryodan hazırladığınız ve henüz olaya dönüştürmediğiniz taslak silinecektir.', 'Devam et', 'tehlike')) return;
    gorunum = 'yeni';
    VS.hazirla.karakterden(b.dataset.k);
  }
  else if (i === 'adim') { const n = +b.dataset.n; if (n <= H.enIleri && n !== H.adim) VS.gecis(kaydirici, 'hz', n > H.adim ? 'ileri' : 'geri', () => { H.adim = n; duzenlenen = null; kaydet(); ciz(); kaydirici.scrollTop = 0; }); }
  else if (i === 'ileri') {
    VS.gecis(kaydirici, 'hz', 'ileri', () => {
      if (H.adim === 2) { diyalogTamamla(); H.adim = 3; H.enIleri = Math.max(H.enIleri, 3); }
      else if (H.adim === 3) { H.adim = 4; H.enIleri = 4; }
      duzenlenen = null; kaydet(); ciz(); kaydirici.scrollTop = 0;
    });
  }
  else if (i === 'onayla' && gid) { const r = bul(gid); if (r) { r.o.durum = 'onay'; kaydet(); if (H.adim === 3) ciz(); else kartYenile(gid); } }
  else if (i === 'cikar' && gid) { const r = bul(gid); if (r) { r.o.durum = 'red'; kaydet(); if (H.adim === 3) ciz(); else { kartYenile(gid); if (r.tur === 'kar') H.t.bilgiler.forEach(x => kartYenile(x.gid)); } } }
  else if (i === 'geri-al' && gid) { const r = bul(gid); if (r) { r.o.durum = 'bekliyor'; kaydet(); if (H.adim === 3) ciz(); else { kartYenile(gid); if (r.tur === 'kar') H.t.bilgiler.forEach(x => kartYenile(x.gid)); } } }
  else if (i === 'duzenle' && gid) { const once = duzenlenen; duzenlenen = gid; if (once) kartYenile(once); kartYenile(gid); const g = kap.querySelector('.oge[data-acik] [data-a]'); if (g) g.focus(); }
  else if (i === 'vazgec') { const once = duzenlenen; duzenlenen = null; if (once) kartYenile(once); }
  else if (i === 'kaydet' && gid) {
    const tur = (bul(gid) || {}).tur;
    const ortam0 = H.t && H.t.meta.ortam;
    formOku(gid); duzenlenen = null; kaydet();
    if (H.adim === 2 && tur === 'meta' && H.t.meta.ortam !== ortam0) ciz();
    else if (H.adim === 2) { kartYenile(gid); if (tur === 'kar') H.t.bilgiler.forEach(x => kartYenile(x.gid)); }
    else ciz();
  }
  else if (i === 'gosterge-ekle') {
    const k = H.t.karakterler.find(x => x.durum !== 'red' && x.durum !== 'baglam' && gostergeUygun(x));
    if (!k) { VS.tost('Gösterge eklenebilecek bir muhatap ya da tanık karakter yok.'); return; }
    const var_ = (H.t.gosterge || []).filter(x => x.kim === k.gid).map(x => x.tur), tur = VS.GOSTERGE_SIRA.find(x => !var_.includes(x)) || 'kaygi', o = gostergeOge(H.t, k.gid, tur, VS.GOSTERGE[tur].bas, '');
    duzenlenen = o.gid; kaydet(); ciz();
    const e2 = kap.querySelector(`.oge[data-gid="${o.gid}"]`); if (e2) e2.scrollIntoView({block: 'center'});
  }
  else if (i === 'olcut') { const l = H.girdi.olcut || [], a = b.dataset.o; H.girdi.olcut = Object.keys(VS.OLCUT).filter(x => (x === a ? !l.includes(a) : l.includes(x))); kaydet(); b.setAttribute('aria-pressed', String(H.girdi.olcut.includes(a))); }
  else if (i === 'tumu') {
    const g = b.dataset.grup;
    const l = g === 'kar' ? H.t.karakterler.filter(k => k.durum !== 'baglam') : g === 'bilgi' ? H.t.bilgiler : g === 'gos' ? H.t.gosterge || [] : g === 'sahne' ? H.t.sahne || [] : g === 'taslak' ? taslakOgeleri() : diyalogOgeleri(g.slice(2));
    l.forEach(x => { if (!x.durum || x.durum === 'bekliyor') x.durum = 'onay'; });
    duzenlenen = null; kaydet(); ciz();
  }
  else if (i === 'diyalog') {
    if (b.dataset.yeni && say(diyalogOgeleri(b.dataset.k)).onay && !await VS.onay('Diyaloglar yeniden oluşturulsun mu?', 'Bu karakter için verdiğiniz onay kararları silinecektir.', 'Yeniden oluştur', 'tehlike')) return;
    diyalogOlustur([b.dataset.k], !!b.dataset.yeni);
  }
  else if (i === 'diyalog-hepsi') diyalogOlustur(onayli(H.t.karakterler).filter(k => muhatapMi(k) && !H.d[k.gid]).map(k => k.gid), false);
  else if (i === 'sahne-yeni') {
    if (say(H.t.sahne || []).onay && !await VS.onay('Sahne yeniden önerilsin mi?', 'Sahne için verdiğiniz onay kararları silinecektir.', 'Yeniden öner', 'tehlike')) return;
    const k = kaynak();
    const ok = await calistir(VS.t('Sahne hazırlanmaktadır'), '', async () => { await sahneOlustur(k, true); kullanilanEkle(k); });
    if (ok) VS.tost(H.t.sahneNot || 'Sahne önerileri hazır. Eşyaları gözden geçirip onaylayınız.');
  }
  else if (i === 'deneme') denemeBaslat();
  else if (i === 'olustur') olustur();
  else if (i === 'sifirla') {
    if (H.hedef) { sifirla(); VS.modSec('tasarla'); return; }
    if (!await VS.onay('Baştan başlansın mı?', 'Senaryo metni korunur; taslak, diyaloglar ve onay kararlarınız silinir.', 'Baştan başla', 'tehlike')) return;
    const g = H.girdi, k = H.kaynak;
    sifirla(); H.girdi = g; H.kaynak = k; kaydet(); ciz();
  }
});
kap.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.g) {
    const a = t.dataset.g;
    H.girdi[a] = a === 'sureDk' ? Math.round(Math.max(3, Math.min(120, Number(t.value) || 15))) : t.value;
    kaydet();
  } else if (t.id === 'hz-url') VS.depo.yaz('vs-llm-url', t.value.trim());
  else if (t.id === 'hz-model') VS.depo.yaz('vs-llm-model', t.value.trim());
  else if (t.type === 'range') { const s = t.closest('label') && t.closest('label').querySelector('span b'); if (s) s.textContent = String(t.value).replace('.', ','); }
});
kap.addEventListener('change', e => {
  if (e.target.name === 'hz-kaynak') { H.kaynak = e.target.value; kaydet(); ciz(); }
  else if (e.target.id === 'hz-akis') { H.akisOner = e.target.checked; kaydet(); }
  else if (e.target.dataset.a === 'etmen') {
    const oge = e.target.closest('.oge');
    if (!oge) return;
    const gid = oge.dataset.gid;
    formOku(gid, false); kaydet(); kartYenile(gid);
    if (H.adim === 2) H.t.bilgiler.forEach(x => kartYenile(x.gid));
  }
});
kap.addEventListener('keydown', e => {
  if (e.key === 'Escape' && duzenlenen) { e.stopPropagation(); const once = duzenlenen; duzenlenen = null; kartYenile(once); }
});
}
