/* ODAK: durum tabanlı karakter motoru (dil modeli kullanmaz)
   Akış: anlama (kural ve kök eşleme) → durum (güven, gerginlik) → karar (gizli bilgi eşikleri) → yanıt */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;

const kucuk = s => String(s || '').toLocaleLowerCase('tr-TR');
const YEREL = {tr: 'tr-TR', en: 'en-GB', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', it: 'it-IT', zh: 'zh-CN', ja: 'ja-JP', ru: 'ru-RU', hi: 'hi-IN'};
/* "Dediğim gibi, ..." kalıbında bilgi cümlesinin ilk harfi küçülür; İngilizcede "I" ile başlayan cümle, Almancada ise ("Wie gesagt: ...") cümle olduğu gibi kalır */
/* Yinelenen yanıtın başı küçük harfe çevrilir ("Dediğim gibi, ..."); özel ad (olaydaki kişilerin adları) ile başlayan yanıt değişmez */
const ilkKucuk = (m, dil, adlar) => ((dil === 'en' && /^I\b/.test(m)) || dil === 'de' || (adlar && adlar.has(String(m).split(/[\s,.;:!?’'"]/)[0])))
  ? m : m.charAt(0).toLocaleLowerCase(YEREL[dil] || 'tr-TR') + m.slice(1);
const norm = (t, dil = 'tr') => (PAKET[dil] || PAKET.tr).norm(t);
const kelimeler = (t, dil = 'tr') => norm(t, dil).replace(/\?/g, ' ').split(' ').filter(Boolean);
const sinirla = v => Math.max(0, Math.min(100, Math.round(v)));

/* Karşılaştırma Türkçe karaktersiz biçimde yapılır: "ilac", "ilaç" ile eşleşir.
   Türkçede sözcük sonundaki p, ç, t, k ek alınca yumuşayabilir (kitap → kitabı). */
const sade = s => (VS.dil ? VS.dil.sade(s) : kucuk(s));
const YUMUSA = {p: ['b'], c: ['c'], t: ['d'], k: ['g']};
/* es: eş anlamlılar eklensin mi (teknik terim listesinde eklenmez; "Gefährdungsbeurteilung" gibi bir terimin eş anlamlısı günlük bir sözcük olabilir) */
function varyant(k, dil = 'tr', es = true) {
  const w = sade(k).trim();
  if (!w) return [];
  const b = w.length > 5 ? w.slice(0, 5) : w;
  const v = [b];
  const s = b[b.length - 1];
  /* Tek heceli kısa köklerde yumuşama yapılmaz ("hap" → "hapı"); "hab" gibi bir varyant "haber" ile karışır */
  if (dil === 'tr' && w.length <= 5 && YUMUSA[s] && b.length >= 4) YUMUSA[s].forEach(x => { const y = b.slice(0, -1) + x; if (!v.includes(y)) v.push(y); });
  /* Kökten türetilen biçimlerin sayısı, sözcüğün tamamı ve dili: yazım hatası toleransı kökle değil sözcüğün tamamıyla karşılaştırılır */
  Object.assign(v, {kok: v.length, tam: w, dil});
  /* Eş anlamlının tamamı da saklanır: Türkçe dışındaki dillerde yazım hatası toleransı eş anlamlının tamamıyla karşılaştırılır
     ("presión" sözcüğü "prensa" ile eşleşmez) */
  if (VS.dil && es) for (const x of VS.dil.esAnlam(w, dil)) {
    const e = x.slice(0, 5);
    if (v.includes(e)) continue;
    v.push(e);
    if (dil !== 'tr' && !CJK.test(x)) (v.esTam || (v.esTam = []))[v.length - 1] = x;
  }
  return v;
}
/* "ilaç, ağrı kesici" → her ifade için sözcük kökleri listesi */
function anahtarlar(str, dil = 'tr', es = true) {
  const arr = Array.isArray(str) ? str : String(str || '').split(',');
  /* Kesme işareti ve kısa çizgi, öğrencinin metninde olduğu gibi sözcük ayırıcı sayılır ("s'est-il" → "s", "est", "il") */
  return arr.map(s => s.trim()).filter(Boolean).map(p => p.split(/[\s’‘'`´ʼ"“”\-]+/).map(w => varyant(w, dil, es)).filter(v => v.length)).filter(p => p.length);
}
/* İfadenin bütün sözcükleri metinde geçiyorsa eşleşme sayılır; çok sözcüklü ifade daha yüksek puan alır */
/* Yazım hatası toleransı: beş harfli kalıplarda bir düzeltme; dört harflide yalnızca içten bir harf eksikliği ("ilç" → "ilaç") */
const DEVANAGARI = /[\u0900-\u097F]/;
const yakin = (t, v) => {
  if (!VS.dil || t.length < 3) return false;
  /* Dolgu sözcükleri yazım hatası sayılmaz: "does" sözcüğü "dose", "what" sözcüğü "wat" kalıbıyla eşleşmez */
  if (VS.dil.dolguTum && VS.dil.dolguTum.has(t)) return false;
  if (VS.dil.yakinDisi && VS.dil.yakinDisi.has(t)) return false;
  /* İlk harf aynı olmalıdır: "dolore" ile "colore", "pasti" ile "fasti" gibi farklı sözcükler eşleşmez */
  if (v.length >= 5) return t.length >= 5 && t[0] === v[0] && (VS.dil.yakin(t.slice(0, v.length), v) || VS.dil.yakin(t.slice(0, v.length + 1), v) || VS.dil.yakin(t.slice(0, v.length - 1), v));
  /* Devanagari yazısında ünlü işaretleri ayrı karakter sayıldığı için dört karakterli kalıpta harf eksikliği toleransı uygulanmaz
     ("दाईं" sözcüğü "दवाई" kalıbıyla eşleşmez) */
  if (v.length === 4) return !DEVANAGARI.test(v) && (t.startsWith(v[0] + v.slice(2)) || t.startsWith(v.slice(0, 2) + v[3]));
  return false;
};
/* Anahtar sözcüğün kendisiyle (eş anlamlılarıyla değil) karşılaştırma. Yazım hatası toleransı sözcüğün ilk yedi harfiyle uygulanır
   ("yönlendirsek" sözcüğü "yönetici" kalıbıyla eşleşmez); "söyle", "anlat", "tell" gibi genel fiillere uygulanmaz ("söyle" ile "sözleşme").
   Türkçede yazım hatası toleransı en az yedi harfli sözcüklerde ya da beş harfli anahtar sözcüğün yaklaşık aynı uzunluktaki biçiminde aranır. */
const kokUyar = (t, v, vs) => {
  const w = vs.tam || v, tr = vs.dil === 'tr';
  /* Türkçede beş harfli kök uzun sözcüklerde başka sözcüklerle çakışır ("vardır" ile "vardiya", "hastane" ile "hastalık"); beş harften uzun
     anahtar sözcükte ilk altı harf aranır */
  if (tr && w.length > 5) { const n = Math.min(6, w.length, t.length); if (n >= 5 && t.slice(0, n) === w.slice(0, n)) return true; }
  else if (t.startsWith(v)) return true;
  if (!VS.dil || (VS.dil.dolguTum && VS.dil.dolguTum.has(t)) || (VS.dil.yakinDisi && VS.dil.yakinDisi.has(t)) || (VS.dil.genelMi && VS.dil.genelMi(t)) || w.length < 4 || t[0] !== w[0]) return false;
  /* Kısa anahtar sözcükte yazım hatası yalnızca yaklaşık aynı uzunluktaki sözcükte aranır ("kaydımı" ile "kaygı", "başkalarını" ile "baskı") */
  if (w.length <= 5) return (w.length < 5 || t.length <= w.length + 1) && yakin(t, v);
  const k = Math.min(7, w.length, t.length);
  if (k < (tr ? 7 : 5)) return false;
  const h = w.slice(0, k);
  return VS.dil.yakin(t.slice(0, k), h) || VS.dil.yakin(t.slice(0, k + 1), h) || VS.dil.yakin(t.slice(0, k - 1), h);
};
/* Boşluksuz yazılan dillerde (Çince, Japonca) kalıp, sözcük başında değil metnin içinde aranır; yazım hatası toleransı uygulanmaz */
const CJK = /[\u3040-\u30ff\u31f0-\u31ff\u3400-\u9fff\uf900-\ufaff\uff66-\uff9f]/;
function eslestir(tk, keys) {
  let n = 0, puan = 0;
  const hits = [];
  const ts = tk.map(sade);
  for (const ph of keys) {
    const ok = ph.every(vs => ts.some(t => vs.some((v, i) => CJK.test(v) ? t.includes(v) : v.length <= 2 ? t === v
      : vs.tam !== undefined && i < vs.kok ? kokUyar(t, v, vs) : vs.esTam && vs.esTam[i] ? kokUyar(t, v, {tam: vs.esTam[i], dil: vs.dil}) : t.startsWith(v) || yakin(t, v))));
    if (ok) { n++; puan += ph.length; hits.push(ph.map(vs => vs[0]).join(' ')); }
  }
  return {n, puan, hits};
}
/* Teknik terim listesi eş anlamlı ve yazım hatası toleransı olmadan, uzun bir kökle aranır:
   "consignation" terimi "conseiller" ile, "Entscheidungsbalance" terimi "Entscheidung" ile, "psikososyal" terimi "psikolojik" ile eşleşmez */
function jargonAnahtar(str) {
  return String(str || '').split(',').map(x => x.trim()).filter(Boolean)
    .map(p => p.split(/[\s’‘'`´ʼ"“”\-]+/).map(w => { const x = sade(w).trim(); return x.length <= 7 ? x : x.slice(0, Math.max(7, x.length - 3)); }).filter(Boolean)).filter(p => p.length);
}
function jargonBul(tk, keys) {
  const ts = tk.map(sade);
  for (const ph of keys) if (ph.every(v => ts.some(t => CJK.test(v) ? t.includes(v) : v.length <= 2 ? t === v : t.startsWith(v)))) return ph.join(' ');
  return '';
}
VS.anahtarlar = anahtarlar;
VS.eslestir = eslestir;
VS.kelimeler = kelimeler;

/* Yanıttaki {soz}, öğrencinin cümlesiyle değiştirilir (ör. ekip üyesinin talimatı geri okuması); baştaki hitap atılır */
const HITAP = new Set(['hanım', 'bey', 'hemşire', 'hemşirem', 'doktor', 'hocam', 'arkadaşlar', 'nurse', 'doctor', 'dr', 'enfermera', 'doctora', 'señora', 'señor',
  'madame', 'monsieur', 'docteur', 'infirmière', 'infirmier', 'frau', 'herr', 'schwester', 'pfleger', 'signora', 'signor', 'signore', 'dottore', 'dottoressa', 'infermiere', 'infermiera',
  'доктор', 'сестра', 'господин', 'госпожа', '医生', '大夫', '护士', '老师', '先生', '女士', 'さん', '様', '看護師さん', '先輩', 'डॉक्टर', 'सर', 'मैडम', 'जी', 'नर्स']);
VS.HITAP = HITAP;
function sozKoy(yanit, soz, ad, dil) {
  if (!String(yanit).includes('{soz}')) return yanit;
  let m = String(soz || '').replace(/\s+/g, ' ').trim();
  const kc = x => String(x || '').toLocaleLowerCase(YEREL[dil] || 'tr-TR');
  const i = m.search(/[,，、]/);
  if (i > 0 && i < 32) {
    const bas = kc(m.slice(0, i)).replace(/[.]/g, '').split(' ').filter(Boolean), adK = new Set(kc(ad).replace(/[.]/g, '').split(/\s+/));
    const yalin = w => w.replace(/(さん|様|先生|くん|ちゃん)$/u, '');
    if (bas.length && bas.every(w => adK.has(w) || HITAP.has(w) || (yalin(w) !== w && [...adK].some(a => yalin(a) === yalin(w))))) m = m.slice(i + 1).trim();
  }
  if (m.length > 160) m = m.slice(0, 157).replace(/\s+\S*$/, '') + '…';
  m = m.charAt(0).toLocaleUpperCase(YEREL[dil] || 'tr-TR') + m.slice(1);
  if (m && !/[.!?…。！？]$/.test(m)) m += dil === 'zh' || dil === 'ja' ? '。' : dil === 'hi' ? '।' : '.';
  return String(yanit).replace(/\{soz\}/g, m || '…');
}
/* Öğrencinin ifadesini davranış kodlarına ayıran sözlükler (küçük harf, sözcük başı eşleşir) */
const L_TR = {
  selam: ['merhaba', 'selam', 'günaydın', 'iyi günler', 'iyi akşamlar', 'tanıştığım', 'tanışalım', 'benim adım'],
  gizlilik: ['gizli kal', 'gizli tut', 'gizlilik', 'gizliliğ', 'güvende olabilir', 'güvende olduğ', 'aramızda kal', 'kimseyle paylaşmayacağ', 'kimseye söylemeyeceğ', 'güvendesin', 'güvendesiniz',
    'merak etmeyin', 'merak etme', 'endişe etmeyin', 'endişelenmeyin', 'endişelenme', 'sorun yaratmaz', 'suçlu aramak', 'suçlamak için', 'suçlamak istemiyorum', 'yargılamıyorum', 'yargılamak için'],
  izin: ['sorabilir miyim', 'konuşabilir miyiz', 'izin verir', 'izninizle', 'izninle', 'müsaitseniz', 'müsaitsen', 'uygun musun', 'uygun musunuz'],
  acikTam: ['nasıl', 'nasılsın', 'nasılsınız', 'neden', 'niçin', 'niye', 'neler', 'nedir', 'neyi', 'neyin', 'neye'],
  acikKok: ['anlat', 'bahset', 'bahsed', 'açıkla', 'paylaş'],
  acikIfade: ['ne düşün', 'ne hisset', 'ne oldu', 'ne oluyor', 'ne yaşa', 'ne gibi', 'ne tür', 'ne yap'],
  kapaliTam: ['kaç', 'kaçta', 'kaçıncı', 'kaçar', 'hangi', 'hangisi', 'hangisini', 'hangileri', 'kim', 'kimin', 'kime', 'kimi', 'kimle', 'kiminle', 'kimler', 'nerede', 'nereye', 'nereden', 'neresi', 'neresinde'],
  kapaliIfade: ['ne zaman', 'ne kadar'],
  empati: ['anlıyorum', 'anlayabiliyorum', 'anladığım kadarıyla', 'anlaşılan', 'duyuyorum', 'zor olmalı', 'zor olsa gerek', 'zor bir', 'zorlandığ', 'zorlanıyor',
    'korkuttuğ', 'üzdüğ', 'sarstığ', 'endişelendirdiğ',
    'hissediyor', 'hissettiğ', 'kolay değil', 'kolay olmasa', 'çok yorucu', 'yorucu olmalı', 'ağır bir yük', 'yalnız hisset', 'endişelenmen', 'endişelenmeniz',
    'kaygılanman', 'canını sık', 'canınızı sık', 'seni anlıyorum', 'sizi anlıyorum', 'yani sen', 'yani siz', 'diyorsun ki', 'diyorsunuz ki', 'söylediğine göre',
    'söylediğinize göre', 'demek ki', 'sanki', 'haklısın', 'haklısınız', 'bunaldığ', 'çok şey yaşa', 'üzücü', 'zor günler', 'yükün ağır', 'yükünüz ağır',
    'yorulduğ', 'yorulmuş olmalı', 'yorulmuşsun', 'yıpratıcı', 'tahmin edebiliyorum', 'üzüldüğ', 'kaygılandığ', 'endişelendiğ', 'korktuğunu', 'korktuğunuzu', 'ağır gelmiş', 'ağır geliyor'],
  duygu: ['üzgün', 'kızgın', 'endişeli', 'kaygılı', 'yorgun', 'tedirgin', 'bunalmış', 'çaresiz', 'korkmuş', 'gergin', 'sıkışmış', 'kırgın', 'huzursuz'],
  onay: ['cesaret', 'takdir', 'çok değerli', 'çok önemli', 'güçlü bir', 'güçlüsün', 'güçlüsünüz', 'harika', 'çok iyi yapmış', 'elinden geleni', 'elinizden geleni', 'emeğin',
    'emeğiniz', 'paylaştığın için', 'paylaştığınız için', 'anlattığın için', 'anlattığınız için', 'açık olduğun için', 'açık olduğunuz için',
    'suçun değil', 'suçunuz değil', 'hatan değil', 'hatanız değil'],
  ozet: ['özetlersem', 'özetle', 'toparlarsak', 'toparlayacak olursak', 'anladığım şu'],
  yargi: ['suçlu', 'suçun', 'suçunuz', 'kabahat', 'sorumsuz', 'tembel', 'ihmal', 'saçma', 'abartıyorsun', 'abartıyorsunuz', 'bahane', 'olmaz böyle', 'nasıl yaparsın', 'nasıl yaparsınız', 'utanmıyor',
    'utanmalı', 'ayıp', 'kabul edilemez', 'yalan söylü', 'bencil', 'aptal', 'yanlış yapıyor', 'yanlış yaptın', 'yanlış yaptınız', 'hata yaptın', 'hata yaptınız',
    'kendi hatan', 'kendi hatanız', 'umursamıyor', 'sızlan'],
  tavsiye: ['tavsiye', 'öneririm', 'önerim şu', 'bence hemen', 'hemen şunu'],
  kapanis: ['görüşmek üzere', 'hoşça kal', 'hoşçakal', 'zaman ayırdığ', 'bir sonraki görüşme', 'tekrar görüş', 'yeniden görüş', 'yine görüş', 'haftaya görüş', 'haftaya yeniden', 'haftaya tekrar', 'şimdilik bu kadar', 'kendine iyi bak', 'kendinize iyi bak', 'bitirelim', 'bitirebiliriz', 'noktalayalım', 'noktalayabiliriz'],
  /* Konuşma durumu sözlükleri: karakterin bir önceki sözüne yönelen kısa sorular (takip), anlatmaya izin ve güvence (razi), geri çevirme (ret),
     görüş sorma (isbirligi), yardım ve destek sunma (destek), duygu sorma (duyguSor), soru biçiminde öneri (oneri) ve içerik taşımayan genel adlar (genelAd) */
  baska: ['başka bir şey', 'başka ne', 'başka neler', 'eklemek istediğiniz', 'eklemek istediğin', 'eklemek ister', 'başka eklemek', 'başka söylemek', 'başka anlatmak'],
  takip: ['ne gibi', 'nasıl yani', 'ne anlamda', 'ne demek', 'mesela', 'örneğin', 'örnek verir', 'örnek verebilir', 'neler', 'nedir', 'neymiş', 'neydi', 'neden', 'niye', 'niçin', 'nasıl', 'sonra',
    'ardından', 'devam', 'anlat', 'anlatır', 'anlatın', 'anlatınız', 'anlatsana', 'açar mısınız', 'açar mısın', 'açabilir misiniz', 'açıklar mısınız', 'açıklar mısın', 'açıklayabilir', 'biraz daha',
    'daha fazla', 'başka', 'kim', 'kimler', 'ne zaman', 'hangi', 'hangisi', 'gerçekten mi', 'sahi mi', 'öyle mi', 'yani', 'ne oldu', 'ne olmuş', 'ne var', 'ne kastediyorsunuz', 'ne kastediyorsun',
    'kastınız', 'kastın', 'ayrıntı', 'detay'],
  razi: ['tamam', 'tamamdır', 'olur', 'peki', 'tabii', 'tabi', 'elbette', 'evet', 'söyle', 'söyleyin', 'söyleyiniz', 'söyleyebilirsin', 'söyleyebilirsiniz', 'anlat', 'anlatın', 'anlatınız',
    'anlatabilirsin', 'anlatabilirsiniz', 'dinliyorum', 'buyurun', 'söz', 'söz veriyorum', 'kimseye söylemem', 'kimseye söylemeyeceğim', 'kimseye söylemeyiz', 'aramızda kalır', 'aramızda kalacak',
    'güvenebilirsin', 'güvenebilirsiniz', 'merak etme', 'merak etmeyin', 'bir şey olmaz', 'birşey olmaz', 'sorun olmaz', 'lütfen', 'hadi', 'çekinmeyin', 'çekinme'],
  ret: ['gerek yok', 'boş ver', 'boşver', 'istemiyorum', 'şimdi değil', 'sonra konuşuruz', 'kalsın', 'gerek görmüyorum'],
  isbirligi: ['sizce', 'sence', 'ne düşünüyorsunuz', 'ne düşünüyorsun', 'fikriniz', 'fikrin', 'görüşünüz', 'görüşün', 'ne yapmalıyız', 'ne yapmamız', 'ne yapalım', 'ne yapabiliriz', 'ne önerirsiniz',
    'ne önerirsin', 'ne yapardınız', 'ne yapardın', 'nasıl bir yol', 'hangi yolu', 'nasıl ilerleyelim', 'birlikte karar', 'birlikte düşün', 'ne dersiniz', 'ne dersin'],
  destek: ['yardımcı olabilirim', 'yardımcı olurum', 'yardım edebilirim', 'destek olabilirim', 'destek olurum', 'yanınızdayım', 'size yardım edebilirim', 'sana yardım edebilirim', 'size yardım etmek ister', 'sana yardım etmek ister', 'size yardımcı olabilirim', 'sana yardımcı olabilirim', 'yardımcı olmak ister',
    'yardımcı olayım', 'yardım edeyim', 'yardım edelim', 'yardım edecek', 'yardımcı olacak', 'yardım alabilirsiniz', 'yardım alabilirsin', 'yardım almanız', 'destek olabilirim', 'destek olurum',
    'destek olmak ister', 'destek alabilirsiniz', 'destek alabilirsin', 'destek almanız', 'size destek', 'sana destek', 'yanınızdayım', 'yanındayım', 'yanınızda olacağım', 'yanında olacağım',
    'yalnız değilsiniz', 'yalnız değilsin', 'elimden geleni', 'birlikte çözeriz', 'birlikte çözebiliriz', 'birlikte çözelim', 'birlikte bakabiliriz', 'birlikte bir yol', 'yönlendirebilirim', 'yönlendirelim',
    'yönlendirsek', 'yönlendireyim'],
  /* Görüşmeyi açan genel sorular (gelisSor) ve yalnızca görüşmenin başında açılış sayılan davetler (gelisAc): karakter ilk konusunu anlatır */
  gelisSor: ['sizi buraya getiren', 'seni buraya getiren', 'sizi bugün buraya getiren', 'sizi bugün bize getiren', 'sizi bize getiren', 'gelme nedeniniz', 'gelme nedenin', 'gelme sebebiniz', 'geliş nedeniniz', 'geliş sebebiniz', 'başvuru nedeniniz',
    'başvurma nedeniniz', 'neden geldiniz', 'niçin geldiniz', 'niye geldiniz', 'neden geldin', 'niye geldin', 'neden başvurdunuz', 'niçin başvurdunuz', 'hangi şikayetle', 'hangi şikâyetle', 'şikayetiniz ne', 'şikâyetiniz ne',
    'şikayetin ne', 'şikâyetin ne', 'şikayetleriniz ne', 'şikâyetleriniz ne', 'yakınmanız ne', 'yakınmalarınız ne', 'sorununuz ne', 'sorunun ne', 'derdiniz ne', 'derdin ne', 'neyiniz var', 'neyin var', 'rahatsızlığınız ne',
    'sıkıntınız ne', 'ne şikayetiniz var', 'ne şikâyetiniz var', 'görüşme nedeniniz', 'görüşmek istediğiniz konu', 'ne konuda görüşmek', 'hangi konuda görüşmek', 'ne hakkında konuşmak iste', 'hangi konuda konuşmak iste'],
  gelisAc: ['nasıl yardımcı olabilirim', 'nasıl yardım edebilirim', 'sizin için ne yapabilirim', 'senin için ne yapabilirim', 'sizi dinliyorum', 'seni dinliyorum', 'buyurun dinliyorum', 'anlatın bakalım', 'anlat bakalım',
    'ne oldu', 'neler oldu', 'ne oluyor', 'neler oluyor'],
  /* Kaygıyı soran cümleler ("Sizi en çok ne endişelendiriyor?"): karakter, varsa kaygısını bildiren kendi satırıyla yanıt verir */
  kaygiSor: ['ne endişelendir', 'neler endişelendir', 'ne kaygılandır', 'neler kaygılandır', 'ne korkut', 'neler korkut', 'ne üzüyor', 'neler üzüyor', 'ne zorluyor', 'neler zorluyor', 'ne yoruyor', 'endişelendiren ne', 'kaygılandıran ne',
    'korkutan ne', 'üzen ne', 'zorlayan ne', 'endişelendiren şey', 'korkutan şey', 'zorlayan şey', 'neyden korkuyorsun', 'neden korkuyorsun', 'nelerden korkuyorsun', 'neye üzülüyorsun', 'ne için endişeleniyorsun', 'neden endişeleniyorsun',
    'endişeniz ne', 'endişen ne', 'endişeleriniz ne', 'endişelerin ne', 'kaygınız ne', 'kaygın ne', 'kaygılarınız ne', 'korkunuz ne', 'korkun ne', 'korkularınız ne'],
  duyguSor: ['nasıl hissediyorsunuz', 'nasıl hissediyorsun', 'ne hissediyorsunuz', 'ne hissediyorsun', 'nasıl hissettiniz', 'nasıl hissettin', 'ne hissettiniz', 'ne hissettin', 'sizi nasıl etkil',
    'seni nasıl etkil', 'nasılsınız', 'nasılsın', 'iyi misiniz', 'iyi misin', 'moraliniz', 'moralin', 'içinizden neler', 'içinden neler', 'nasıl gidiyor', 'ne durumdasınız', 'ne durumdasın'],
  oneri: ['ister misiniz', 'ister misin', 'nasıl olur', 'olur mu', 'olmaz mı'],
  genelAd: ['şey', 'şeyler', 'şeyi', 'şeyleri', 'şeyden', 'şeylerden', 'durum', 'durumu', 'durumlar', 'konu', 'konuyu', 'olay', 'olayı', 'mesele', 'meseleyi', 'bu', 'şu', 'o', 'bunu', 'şunu', 'onu',
    'bunlar', 'şunlar', 'onlar', 'bunları', 'onları', 'bunun', 'onun', 'öyle', 'böyle', 'şöyle', 'biraz', 'peki', 'acaba', 'ki', 'siz', 'sen', 'size', 'sana', 'bana', 'ben', 'bir', 'mi', 'mı', 'mu', 'mü',
    'misiniz', 'mısınız', 'musunuz', 'müsünüz', 'misin', 'mısın', 'musun', 'müsün']
};
const MI = /^m[ıiuü](s[ıiuü]n([ıiuü]z)?|y[ıiuü]m|y[ıiuü]z|d[ıiuü]r|yd[ıiuü]|ym[ıiuü]ş)?$/;
const TAVSIYE_RE = /(m[ae]l[ıi]s[ıi]n|zorundas[ıi]n|mecbursun)/;
const OLUMSUZ_RE = /(m[ae]d[ıiuü]|m[ıiuü]yor|m[ae]z)/;
const GEREK_RE = /(^| )\S+m[ae]n([ıi]z)? (gerek|laz[ıi]m)/;
/* Karşıdakinin yaşadığına ilişkin çıkarım ve yansıtma empati sayılır: "Bu ağrılar sizi epey yormuş olmalı.", "Çok korkmuşsunuzdur.",
   "Epey yıpranmışsınız.", "Kızınız için endişeleniyorsunuz.", "Böyle beklemek sinir bozucu olmalı." Ettirgen fiiller (yormak, korkutmak)
   öznesi karşıdaki kişi olmadığında, yaşantı fiilleri (yorulmak, korkmak) öznesi karşıdaki kişi olduğunda sayılır.
   "Onu üzmüşsünüz." ve "Vanayı zorlamışsınız." empati değildir. */
const TR_ETTIR = '(?:yor|üz|korkut|ürküt|endişelendir|kaygılandır|bunalt|bezdir|usandır|bıktır|telaşlandır|sinirlendir|öfkelendir|utandır|hüzünlendir|huzursuzlandır)';
/* Cihaz, malzeme ya da ölçüm için de kullanılan fiiller yalnızca nesnesi karşıdaki kişi ya da yakını olduğunda sayılır ("Bu yük motoru zorlamış olmalı.") */
const TR_ETTIR2 = '(?:yıprat|sars|daralt|zorla|tüket|incit|hırpala|mahvet|kır|ger|sık|kızdır|yık|etkile|şaşırt|acıt|ağlat|uğraştır|yarala|çökert|gücendir)';
const TR_NESNE2 = /(?:^| )(?:sizi|seni|(?:can|moral|iç|kalb|gün|günler|uyku|hayat|düzen)[ıiuü]n[ıiuü](?:z[ıiuü])?|(?:aile|anne|baba|eş|kız|oğl|çocu[ğk]|çocuklar|kardeş|abla|ağabey|dede|torun)[ıiuü]?n[ıiuü](?:z[ıiuü])?)(?= )/;
const TR_YASA = '(?:yorul|üzül|kork|ürk|endişelen|kaygılan|bunal|telaşlan|panikle|hüzünlen|utan|ağla)';
const TR_YASA2 = '(?:yıpran|sarsıl|daral|zorlan|tüken|incin|kırıl|bez|usan|bık|hırpalan|şaşır|etkilen|geril|sıkıl|sinirlen|kız|öfkelen|yıkıl|çök|uğraş|gücen|huzursuzlan|özle|çekin|katlan|dayan)';
const TR_MIS = 'm[ıiuü]ş', TR_SIZ = 's[ıiuü]n(?:[ıiuü]z)?', TR_CIK3 = '(?:t[ıiuü]r| olmal[ıi]| olsa gerek)', TR_CIK2 = '(?:' + TR_SIZ + '(?:d[ıiuü]r)?| olmal[ıi]' + TR_SIZ + ')';
const TR_DURUM = '(?:yorgun|bitkin|üzgün|kızgın|öfkeli|endişeli|kaygılı|tedirgin|gergin|kırgın|çaresiz|yalnız|bıkkın|huzursuz|mutsuz|şaşkın|perişan)';
/* Şimdiki zamanda daralan ve yumuşayan kökler: zorla- → zorluyor, etkile- → etkiliyor, mahvet- → mahvediyor */
const trSimdi = k => k.replace('zorla', 'zorl').replace('hırpala', 'hırpal').replace('yarala', 'yaral').replace('etkile', 'etkil').replace('mahvet', 'mahved').replace('panikle', 'panikl').replace('ağla', 'ağl').replace('özle', 'özl');
const TR_EMPATI = [
  /* sizi yormuş olmalı, canınızı sıkmıştır, sizi korkutuyor olmalı */
  [new RegExp('(?:^| )(?:' + TR_ETTIR + TR_MIS + TR_CIK3 + '|' + trSimdi(TR_ETTIR) + '[ıiuü]yor olmal[ıi])(?= |$)'), 0],
  [new RegExp('(?:^| )(?:' + TR_ETTIR2 + TR_MIS + TR_CIK3 + '|' + trSimdi(TR_ETTIR2) + '[ıiuü]yor olmal[ıi])(?= |$)'), 'nesne'],
  [new RegExp('(?:^| )(?:sizi|seni)(?: \\S+){0,2} (?:' + TR_ETTIR.slice(3, -1) + '|yıprat|zorl|tüket|sars|hırpal|incit)(?:[ıiuü]yor(?:dur)?|a?' + TR_MIS + ')(?= |$)'), 'duz'],
  [/(?:^| )moral[ıi]n(?:[ıi]z)?[ıi]?(?: \S+)? boz(?:ul)?m[uı]ş(?:tur| olmal[ıi])?(?= |$)/, 0],
  /* yorulmuşsunuz, korkmuş olmalısınız, kızınız çok üzülmüş olmalı */
  [new RegExp('(?:^| )(?:' + TR_YASA.slice(3, -1) + '|' + TR_YASA2.slice(3, -1) + ')' + TR_MIS + TR_CIK2 + '(?= |$)'), 0],
  [new RegExp('(?:^| )' + TR_YASA + TR_MIS + TR_CIK3 + '(?= |$)'), 'kisi'],
  /* endişeleniyorsunuz, zorlanıyorsunuz */
  [new RegExp('(?:^| )(?:' + trSimdi(TR_YASA.slice(3, -1)) + '|yıpran|daral|zorlan|tüken|incin|kırıl|geril|sıkıl|sinirlen|öfkelen|çekin|özl)[ıiuü]yors[ıiuü]n(?:[ıiuü]z)?(?= |$)'), 'duz'],
  /* korkmanız çok doğal, böyle hissetmeniz anlaşılır, kızgın olmanız normal */
  [new RegExp('(?:^| )(?:' + TR_YASA.slice(3, -1) + '|' + TR_YASA2.slice(3, -1) + '|hisset|' + TR_DURUM + ' ol)m[ae]n(?:[ıi]z)?(?: \\S+){0,2} (?:doğal|normal|anlaşılır|olağan)(?= |$)'), 0],
  /* uykusuz kalmış olmalısınız, acı çekmişsiniz, zor gelmiş olmalı, kolay olmamıştır */
  [new RegExp('(?:^| )(?:' + TR_DURUM.slice(3, -1) + '|uykusuz|güçsüz|umutsuz|değersiz|tek başın[ıi]za?|başın[ıi]za? tek)(?: \\S+)? (?:kal|hisset|düş|ol)' + TR_MIS + '(?:' + TR_CIK2 + '|' + TR_CIK3 + ')(?= |$)'), 0],
  [/(?:^| )(?:acı|ağrı|sıkıntı|sıkıntılar|zorluk|zorluklar|güçlük|güçlükler|stres|korku|kaygı|endişe|üzüntü|hayal kırıklığı)(?: \S+)? (?:çek|yaşa|duy|atlat)m[ıiuü]ş(?:s[ıiuü]n(?:[ıiuü]z)?(?:d[ıiuü]r)?| olmal[ıi](?:s[ıi]n(?:[ıi]z)?)?)(?= |$)/, 0],
  [/(?:^| )(?:zor|güç|ağır) (?:gel|ol)m[ıiuü]ş(?:t[ıiuü]r| olmal[ıi]| olsa gerek)(?= |$)/, 0],
  [/(?:^| )kolay (?:olma|gelme)(?:m[ıi]ş|sa gerek|mal[ıi])/, 0],
  [/(?:^| )çok çekmişs[iı]n/, 0],
  /* sinir bozucu olmalı, kaygı verici olsa gerek, sizin için ağır olmalı */
  [/(?:^| )(?:zor|güç|yorucu|yıpratıcı|korkutucu|ürkütücü|üzücü|sarsıcı|zorlayıcı|bunaltıcı|(?:sinir|moral|keyif) bozucu|can sıkıcı|(?:kaygı|endişe|acı|üzüntü|sıkıntı|ıstırap|utanç|rahatsızlık|huzursuzluk) verici|rahatsız edici|tedirgin edici|huzursuz edici|kırıcı|incitici|stresli|sıkıntılı|sancılı) (?:olmal[ıi]|olsa gerek|olmuştur|olmuş olmal[ıi])(?= |$)/, 0],
  [/(?:^| )(?:sizin için|senin için|yaşamak|duymak|taşımak|yük\S*)(?: \S+){0,2} ağır olmal[ıi](?= |$)/, 0],
  [new RegExp('(?:^| )' + TR_DURUM + ' olmal[ıi]' + TR_SIZ + '(?= |$)'), 0],
  /* canınız yanmış olmalı; insanı yorar, insan böyle bir durumda bunalır */
  [/(?:^| )can[ıi]n(?:[ıi]z)?(?: \S+)? (?:yan|acı|sıkıl)(?:m[ıi]ş|[ıi]yor)(?:t[ıi]r|dur| olmal[ıi])?(?= |$)/, 'duz'],
  [/(?:^| )insan[ıi](?: \S+)? (?:yorar|yıpratır|tüketir|üzer|korkutur|bunaltır|bezdirir|sarsar|endişelendirir|kaygılandırır|mahveder|zorlar|yoruyor|yıpratıyor|tüketiyor|bunaltıyor|zorluyor)(?= |$)/, 'duz'],
  [/(?:^| )insan(?: \S+){0,6} (?:odaklanamaz|çalışamaz|uyuyamaz|dinlenemez|dayanamaz|kolay kaldıramaz|rahat edemez)(?= |$)/, 'duz'],
  [/(?:^| )tek başın[ıi]za?(?: \S+){0,4} (?:çalış|üstlen|taşı|yürüt|göğüsle|mücadele et|baş et)m[ıi]şs[ıi]n(?:[ıi]z)?(?= |$)/, 'duz'],
  [/(?:^| )insan(?: \S+){0,3} (?:yorulur|bunalır|tükenir|yıpranır|üzülür|korkar|endişelenir|kaygılanır|zorlanır|yoruluyor|bunalıyor|tükeniyor|yıpranıyor|korkuyor|zorlanıyor)(?= |$)/, 'duz']
];
/* Karşıdakinin duygusunu küçümseyen cümle empati sayılmaz ("Boşuna endişeleniyorsunuz.") */
const TR_KUCUMSE = /(?:^| )(?:boşuna|boş yere|boşu boşuna|gereksiz|yersiz|nafile|abart\S*|gözünüzde|gözünde)(?= |$)/;
const TR_KISI2 = /^(?:siz|sen|sizi|seni|sizin|senin|size|sana)$|.{2,}(?:[ıiuü]n[ıiuü]z)(?:[ıiuü]|[ae]|[ıiuü]n|d[ae]|d[ae]n)?$/;
function trEmpati(tk, n, soru) {
  if (TR_KUCUMSE.test(n)) return '';
  for (const [re, kosul] of TR_EMPATI) {
    const m = n.match(re);
    if (!m) continue;
    if (kosul === 'duz' && soru) continue;
    if (kosul === 'nesne' && !TR_NESNE2.test(n.slice(0, m.index + 1) + ' ')) continue;
    if (kosul === 'kisi' && !tk.some(t => TR_KISI2.test(t))) continue;
    return m[0].trim();
  }
  return '';
}
/* Geçmişe dönük yükümlülük suçlama sayılır: "Daha önce gelmeliydiniz.", "Bunu bize söylemeniz gerekirdi." */
const TR_SITEM = /(?:^| )\S*m[ae]l[ıi]yd[ıi]n(?:[ıi]z)?(?= |$)|(?:^| )\S+m[ae]n(?:[ıi]z)? (?:gerekirdi|laz[ıi]md[ıi])(?= |$)/;
/* İstek kökünden sonra geçmiş zaman, ortaç, olumsuzluk, şimdiki ya da gelecek zaman eki gelirse cümle soru sayılmaz */
const ISTEK_DISI = /^([dt][ıiuü]|m[ae]($|[^k])|[ıiuü]?yor|y?[ae]c[ae][kğ]|m[ıiuü]ş)/;
const UNLEM = ['ne güzel', 'ne yazık', 'ne hoş', 'ne iyi', 'ne kötü'];
const ONERI_TR = /^\S{2,}(?:[ae]l[ıi]m|y[ae]l[ıi]m|s[ae]k|[ae]y[ıi]m|y[ae]y[ıi]m)$/;
const ONERI_DISI = new Set(['yüksek', 'yasak', 'aksak', 'kaçak', 'durak', 'erkek', 'köpek', 'ısırsak']);


/* İngilizce sözlükler: kısaltmalar açılır ("don't" → "do not"), aksanlar kaldırılır; eşleşme sözcük başından yapılır */
const L_EN = {
  selam: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'nice to meet', 'pleased to meet', 'my name is', 'i am dr', 'i am the', 'i am your', 'let me introduce', 'welcome'],
  gizlilik: ['confidential', 'confidentiality', 'stays between us', 'stay between us', 'between you and me', 'will not share', 'not going to share', 'will not tell anyone', 'not tell anyone', 'privacy', 'private',
    'you are safe', 'safe here', 'no one will know', 'nobody will know', 'do not worry', 'no need to worry', 'not here to blame', 'not here to judge', 'not judging', 'no blame', 'not about blame', 'not looking for someone to blame'],
  izin: ['may i ask', 'can i ask', 'could i ask', 'would it be ok', 'would it be okay', 'is it ok if', 'is it okay if', 'do you mind if', 'would you mind', 'with your permission', 'is now a good time', 'do you have a moment',
    'do you have a few minutes', 'can we talk', 'could we talk', 'may we talk', 'is it alright if', 'is it all right if'],
  acikTam: ['how', 'why', 'what'],
  acikIfade: ['tell me', 'tell us', 'can you tell', 'could you tell', 'would you tell', 'describe', 'explain', 'walk me through', 'talk me through', 'say more', 'tell me more', 'elaborate', 'help me understand',
    'what happened', 'what do you think', 'what does', 'how do you feel', 'how are you', 'how did you', 'how does', 'what was it like', 'what is it like', 'what concerns', 'what worries', 'in what way', 'what else', 'i wonder', 'i am curious'],
  kapaliTam: ['when', 'where', 'who', 'whom', 'whose', 'which'],
  kapaliIfade: ['how many', 'how much', 'how long', 'how often', 'how old', 'how far', 'what time', 'what is your name', 'what age'],
  empati: ['i understand', 'i can understand', 'i can see', 'i hear you', 'that sounds', 'it sounds like', 'sounds like', 'sounds really', 'must be hard', 'must be difficult', 'must be tough', 'must feel',
    'that is hard', 'that is difficult', 'that is tough', 'it is hard', 'it is difficult', 'not easy', 'so you are saying', 'so you feel', 'you are feeling', 'you felt', 'you seem', 'it seems like', 'seems like', 'i imagine',
    'i can imagine', 'makes sense', 'that makes sense', 'understandable', 'sorry to hear', 'i am sorry that', 'i am so sorry', 'a lot to handle', 'a lot on your plate', 'overwhelming', 'exhausting', 'frustrating', 'stressful',
    'if i understand correctly', 'in other words', 'you have been through', 'you have had a lot', 'i get the sense', 'i sense that'],
  duygu: ['sad', 'angry', 'upset', 'worried', 'anxious', 'nervous', 'tired', 'exhausted', 'scared', 'afraid', 'frustrated', 'overwhelmed', 'stressed', 'helpless', 'hurt', 'lonely', 'ashamed', 'embarrassed', 'disappointed', 'confused', 'uneasy'],
  onay: ['thank you for', 'thanks for', 'thank you', 'i appreciate', 'appreciate', 'well done', 'good job', 'great job', 'that took courage', 'brave', 'courage', 'you did the right thing', 'doing your best', 'doing the best you can',
    'not your fault', 'that is important', 'very important', 'valuable', 'good point', 'that is a good', 'you have done well', 'you did well'],
  ozet: ['to summarize', 'to summarise', 'to sum up', 'in summary', 'let me summarize', 'let me summarise', 'let me see if i understand', 'let me check i understand', 'let me check that i understand', 'so far you have',
    'so far we have', 'what i am hearing is', 'what i hear is', 'so to recap', 'to recap'],
  yargi: ['your fault', 'you are to blame', 'to blame', 'blame you', 'irresponsible', 'lazy', 'careless', 'negligent', 'ridiculous', 'nonsense', 'excuse', 'excuses', 'unacceptable', 'how could you', 'shame on you',
    'you should be ashamed', 'selfish', 'stupid', 'silly', 'you are wrong', 'you were wrong', 'you messed up', 'you screwed up', 'you failed', 'exaggerating', 'overreacting', 'stop complaining', 'complaining',
    'you should have known', 'what were you thinking', 'unprofessional', 'incompetent', 'pathetic'],
  tavsiye: ['my advice', 'i advise', 'i recommend', 'i would recommend', 'i suggest', 'i would suggest', 'the best thing is', 'what you need to do', 'what you should do', 'if i were you'],
  kapanis: ['goodbye', 'bye', 'see you', 'take care', 'thank you for your time', 'thanks for your time', 'thank you for coming', 'thanks for coming', 'we will meet again', 'next session', 'next time', 'that is all for today',
    'for today', 'talk soon', 'have a good day', 'have a nice day', 'our next meeting', 'until next time'],
  baska: ['anything else', 'something else', 'anything more', 'anything to add', 'like to add', 'want to add', 'anything you want to add'],
  takip: ['what do you mean', 'what does that mean', 'how so', 'in what way', 'like what', 'such as', 'for example', 'for instance', 'what kind of', 'what sort of', 'tell me more', 'say more', 'go on',
    'and then', 'then what', 'what happened then', 'what else', 'why', 'why is that', 'how come', 'meaning', 'can you explain', 'could you explain', 'explain', 'elaborate', 'what things', 'which things',
    'who', 'when', 'what', 'how', 'really', 'exactly', 'more', 'details'],
  razi: ['ok', 'okay', 'sure', 'of course', 'go ahead', 'go on', 'please go on', 'tell me', 'please tell me', 'i am listening', 'i promise', 'promise', 'i will not tell', 'it stays between us',
    'you can tell me', 'you can trust me', 'trust me', 'please', 'yes', 'alright', 'all right', 'absolutely', 'definitely', 'no worries', 'do not worry'],
  ret: ['no need', 'never mind', 'not now', 'no thanks', 'no thank you', 'i do not want', 'let us not', 'forget it', 'not necessary', 'leave it'],
  isbirligi: ['what do you think we should', 'what should we do', 'what do you think', 'in your opinion', 'your opinion', 'what would you suggest', 'what do you suggest', 'what would you do', 'how do you see',
    'what are your thoughts', 'your thoughts', 'what would help', 'what would work for you', 'what do you want to do', 'what would you like to do', 'how would you like to', 'any ideas', 'decide together',
    'work together', 'what can we do'],
  destek: ['i can help', 'i could help', 'i would like to help', 'i want to help', 'let me help', 'can i help you', 'how can i help', 'how can we help', 'we can help you', 'i will help you',
    'i can support you', 'we can support you', 'i will support you', 'i am here for you', 'here to help you', 'here to support you', 'you are not alone', 'we can work this out', 'we can work on this',
    'work this out together', 'figure this out together', 'refer you', 'put you in touch', 'connect you with', 'someone who can help you', 'get you some help', 'get you support', 'i will do my best'],
  gelisSor: ['what brings you in today', 'what brings you here today', 'what brings you in', 'what brings you here', 'what brings you', 'what brought you in today', 'what brought you here today', 'what brought you in', 'what brought you here', 'what brought you', 'what seems to be the problem', 'what seems to be the matter', 'what seems to be troubling', 'what is the problem', 'what is the matter', 'what is wrong', 'what is troubling you',
    'what is bothering you', 'why are you here', 'why have you come', 'why did you come in', 'why did you come today', 'reason for your visit', 'reason for coming', 'what would you like to talk about', 'what do you want to talk about',
    'what did you want to talk about', 'what are your symptoms'],
  gelisAc: ['how can i help', 'how may i help', 'how could i help', 'what can i do for you', 'what can i help you with', 'i am listening', 'i am all ears', 'what happened', 'what is going on', 'what is happening', 'what has happened'],
  kaygiSor: ['what worries you', 'what is worrying you', 'what concerns you', 'what is concerning you', 'what scares you', 'what frightens you', 'what are you worried', 'what are you most worried', 'what are you afraid',
    'what are you most afraid', 'what upsets you', 'your biggest worry', 'your main worry', 'your main concern', 'your biggest concern', 'your biggest fear'],
  duyguSor: ['how do you feel', 'how are you feeling', 'how does that make you feel', 'how did that make you feel', 'how did you feel', 'what are you feeling', 'what do you feel', 'how is this affecting you',
    'how has this affected you', 'how are you coping', 'how are you holding up', 'how are you doing', 'are you ok', 'are you okay', 'are you alright', 'are you all right'],
  oneri: ['should we', 'shall we', 'shall i', 'how about', 'what about', 'what if we', 'would it help if', 'would you like me to', 'do you want me to', 'would you like us to', 'could we', 'why do not we', 'let us',
    'would you be open to', 'would it be ok if we', 'would it be okay if we'],
  genelAd: ['thing', 'things', 'stuff', 'something', 'situation', 'matter', 'that', 'this', 'it', 'those', 'these', 'them', 'so', 'then', 'oh', 'well', 'mean', 'do', 'you', 'me', 'i', 'is', 'are', 'was', 'were',
    'the', 'a', 'an', 'of', 'about', 'to', 'can', 'could', 'would', 'will', 'please', 'did', 'does', 'have', 'has', 'had', 'kind', 'sort', 'way', 'like', 'happened', 'happen']
};
/* İspanyolca sözlükler: aksanlar kaldırılmış biçimde yazılır ("qué" → "que"); soru işaretleri (¿ ?) sayılır */
const L_ES = {
  selam: ['hola', 'buenos dias', 'buenas tardes', 'buenas noches', 'buen dia', 'mucho gusto', 'encantado', 'encantada', 'me llamo', 'mi nombre es', 'soy el', 'soy la', 'soy su', 'soy tu', 'soy doctor', 'soy doctora',
    'bienvenido', 'bienvenida'],
  gizlilik: ['confidencial', 'confidencialidad', 'queda entre nosotros', 'quedara entre nosotros', 'entre nosotros', 'no se lo dire a nadie', 'no le dire a nadie', 'no voy a compartir', 'privado', 'privacidad',
    'esta seguro', 'esta segura', 'estas seguro', 'estas segura', 'aqui esta a salvo', 'no se preocupe', 'no te preocupes', 'no estoy aqui para juzgar', 'no vengo a juzgar', 'no busco culpables', 'no se trata de culpar'],
  izin: ['puedo preguntarle', 'puedo preguntarte', 'puedo hacerle', 'puedo hacerte', 'le puedo preguntar', 'te puedo preguntar', 'me permite', 'me permites', 'con su permiso', 'con tu permiso', 'le importa si',
    'te importa si', 'tiene un momento', 'tienes un momento', 'podemos hablar', 'podriamos hablar', 'es buen momento'],
  acikTam: ['por que', 'como', 'que'],
  acikIfade: ['cuenteme', 'cuentame', 'cuentenos', 'hableme', 'hablame', 'expliqueme', 'explicame', 'describame', 'describeme', 'que paso', 'que ocurrio', 'que piensa', 'que piensas', 'que siente', 'que sientes',
    'como se siente', 'como te sientes', 'como fue', 'que le preocupa', 'que te preocupa', 'que mas', 'de que manera', 'me puede contar', 'me puedes contar', 'podria contarme', 'podrias contarme', 'me gustaria saber',
    'ayudeme a entender', 'ayudame a entender', 'como ha estado', 'como has estado', 'como esta', 'como estas', 'podria explicar', 'podrias explicar', 'puede explicar',
    'puedes explicar', 'me explica', 'me explicas', 'me cuenta', 'me cuentas', 'me lo cuenta', 'me lo cuentas'],
  kapaliTam: ['cuando', 'donde', 'quien', 'quienes', 'cual', 'cuales', 'cuanto', 'cuanta', 'cuantos', 'cuantas'],
  kapaliIfade: ['a que hora', 'cuanto tiempo', 'cuantas veces', 'desde cuando', 'hace cuanto'],
  empati: ['entiendo', 'comprendo', 'lo entiendo', 'puedo entender', 'puedo imaginar', 'me imagino', 'debe ser dificil', 'debe ser duro', 'debe haber sido', 'debio ser', 'ha de ser', 'que dificil', 'que duro', 'no es facil',
    'no debe ser facil', 'suena', 'parece que', 'lo que me dice es', 'lo que me dices es', 'si entiendo bien', 'es decir que', 'o sea que', 'lamento', 'siento mucho', 'lo siento', 'es comprensible', 'tiene sentido',
    'mucha carga', 'agotador', 'abrumador', 'frustrante', 'estresante', 'le escucho', 'te escucho'],
  duygu: ['triste', 'enojado', 'enojada', 'molesto', 'molesta', 'preocupado', 'preocupada', 'ansioso', 'ansiosa', 'nervioso', 'nerviosa', 'cansado', 'cansada', 'agotado', 'agotada', 'asustado', 'asustada', 'frustrado',
    'frustrada', 'abrumado', 'abrumada', 'estresado', 'estresada', 'avergonzado', 'avergonzada', 'decepcionado', 'decepcionada', 'confundido', 'confundida'],
  onay: ['gracias por', 'muchas gracias', 'gracias', 'le agradezco', 'te agradezco', 'aprecio', 'valoro', 'bien hecho', 'muy bien', 'excelente', 'hizo lo correcto', 'hiciste lo correcto', 'eso requiere valor', 'valiente',
    'valentia', 'no es su culpa', 'no es tu culpa', 'no fue su culpa', 'no fue tu culpa', 'es muy importante', 'esta haciendo lo mejor', 'estas haciendo lo mejor'],
  ozet: ['en resumen', 'resumiendo', 'para resumir', 'si resumo', 'dejeme resumir', 'dejame resumir', 'a ver si entiendo', 'si le entiendo bien', 'si te entiendo bien', 'hasta ahora me ha dicho', 'hasta ahora me has dicho',
    'recapitulando'],
  yargi: ['su culpa', 'tu culpa', 'culpa suya', 'culpa tuya', 'irresponsable', 'flojo', 'floja', 'perezoso', 'perezosa', 'descuidado', 'descuidada', 'negligente', 'ridiculo', 'ridicula', 'tonteria', 'excusa', 'excusas',
    'inaceptable', 'como pudo', 'como pudiste', 'deberia darle verguenza', 'deberia darte verguenza', 'que verguenza', 'egoista', 'tonto', 'tonta', 'estupido', 'estupida', 'esta equivocado', 'estas equivocado',
    'esta equivocada', 'estas equivocada', 'lo hizo mal', 'lo hiciste mal', 'exagera', 'exageras', 'exagerando', 'deje de quejarse', 'deja de quejarte', 'se queja', 'te quejas', 'debio haberlo sabido',
    'debiste haberlo sabido', 'en que estaba pensando', 'en que estabas pensando', 'poco profesional', 'incompetente'],
  tavsiye: ['le recomiendo', 'te recomiendo', 'le aconsejo', 'te aconsejo', 'mi consejo', 'le sugiero', 'te sugiero', 'lo mejor es', 'lo que tiene que hacer', 'lo que tienes que hacer', 'yo en su lugar', 'yo en tu lugar'],
  kapanis: ['adios', 'hasta luego', 'hasta pronto', 'hasta la proxima', 'nos vemos', 'cuidese', 'cuidate', 'gracias por su tiempo', 'gracias por tu tiempo', 'gracias por venir', 'la proxima sesion', 'la proxima semana',
    'la proxima cita', 'proxima reunion', 'por hoy es todo', 'eso es todo por hoy', 'que tenga buen dia', 'que tengas buen dia', 'que tenga un buen dia', 'que tengas un buen dia',
    'que pase un buen dia', 'que pases un buen dia', 'buen fin de semana', 'hasta manana', 'que le vaya bien', 'que te vaya bien'],
  baska: ['algo mas', 'alguna otra cosa', 'otra cosa', 'algo que anadir', 'algo que agregar', 'quiere anadir', 'quiere agregar'],
  takip: ['que quiere decir', 'que quieres decir', 'que significa', 'como asi', 'en que sentido', 'de que manera', 'como que', 'por ejemplo', 'que tipo de', 'que clase de', 'cuenteme mas', 'cuentame mas',
    'siga', 'sigue', 'y entonces', 'y luego', 'y despues', 'que mas', 'por que', 'como', 'cuales', 'quien', 'quienes', 'cuando', 'que cosas', 'de verdad', 'en serio', 'a que se refiere', 'a que te refieres',
    'explique', 'explica', 'mas detalles'],
  razi: ['claro', 'por supuesto', 'adelante', 'digame', 'dime', 'cuenteme', 'cuentame', 'le escucho', 'te escucho', 'se lo prometo', 'te lo prometo', 'prometido', 'no se lo dire a nadie',
    'puede confiar en mi', 'puedes confiar en mi', 'vale', 'de acuerdo', 'si', 'ok', 'okey', 'tranquilo', 'tranquila', 'no se preocupe', 'no te preocupes'],
  ret: ['no hace falta', 'no es necesario', 'dejelo', 'dejalo', 'no importa', 'ahora no', 'no gracias', 'no quiero'],
  isbirligi: ['que opina', 'que opinas', 'que piensa que', 'que piensas que', 'que deberiamos', 'que hacemos', 'que podemos hacer', 'que haria usted', 'que harias', 'que me sugiere', 'que me sugieres',
    'que propone', 'que propones', 'como lo ve', 'como lo ves', 'su opinion', 'tu opinion', 'en su opinion', 'segun usted', 'segun tu', 'entre los dos', 'decidir juntos'],
  destek: ['puedo ayudarle', 'puedo ayudarte', 'le puedo ayudar', 'te puedo ayudar', 'quiero ayudarle', 'quiero ayudarte', 'podemos ayudarle', 'podemos ayudarte', 'vamos a ayudarle',
    'vamos a ayudarte', 'le ayudo', 'te ayudo', 'puedo apoyarle', 'puedo apoyarte', 'quiero apoyarle', 'quiero apoyarte', 'cuente conmigo', 'cuenta conmigo', 'estoy aqui para usted',
    'estoy aqui para ti', 'no esta solo', 'no esta sola', 'no estas solo', 'no estas sola', 'lo resolvemos juntos', 'lo podemos resolver juntos', 'alguien que le ayude', 'alguien que te ayude',
    'derivarle', 'derivarte', 'ponerle en contacto', 'ponerte en contacto', 'hare todo lo posible'],
  gelisSor: ['que le trae', 'que te trae', 'que lo trae', 'que la trae', 'que le ha traido', 'que lo ha traido', 'que la ha traido', 'por que ha venido', 'por que viene', 'motivo de su visita', 'motivo de la visita', 'motivo de la consulta',
    'motivo de su consulta', 'cual es el problema', 'cual es su problema', 'que le pasa', 'que te pasa', 'que le ocurre', 'que le sucede', 'que molestias tiene', 'de que quiere hablar', 'de que quieres hablar', 'de que le gustaria hablar',
    'de que te gustaria hablar'],
  gelisAc: ['en que puedo ayudar', 'en que le puedo ayudar', 'en que te puedo ayudar', 'como puedo ayudar', 'como le puedo ayudar', 'que puedo hacer por usted', 'que puedo hacer por ti', 'le escucho', 'te escucho', 'que paso', 'que ha pasado', 'que esta pasando'],
  kaygiSor: ['que le preocupa', 'que te preocupa', 'que mas le preocupa', 'que mas te preocupa', 'que le asusta', 'que te asusta', 'que mas le asusta', 'que le angustia', 'que te angustia', 'que le da miedo', 'que te da miedo',
    'a que le tiene miedo', 'a que le tienes miedo', 'su mayor preocupacion', 'tu mayor preocupacion', 'su mayor miedo', 'tu mayor miedo'],
  duyguSor: ['como se siente', 'como te sientes', 'que siente', 'que sientes', 'como le afecta', 'como te afecta', 'como lo lleva', 'como lo llevas', 'como esta usted', 'como estas', 'se encuentra bien',
    'te encuentras bien', 'como se sintio', 'como te sentiste'],
  oneri: ['y si', 'que tal si', 'quiere que', 'quieres que', 'le parece que', 'te parece que', 'le parece bien', 'te parece bien', 'podriamos', 'deberiamos', 'lo intentamos', 'hablamos con'],
  genelAd: ['cosa', 'cosas', 'algo', 'eso', 'esto', 'situacion', 'asunto', 'tema', 'ello', 'usted', 'tu', 'me', 'lo', 'la', 'que', 'es', 'y', 'o', 'a', 'de', 'el', 'pues', 'entonces', 'bueno']
};

/* Dil paketleri: her dil metni kendi kurallarıyla sadeleştirir ve soru, öneri, suçlama gibi kalıpları kendi dilbilgisine göre tanır */
const katla = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
const enAc = s => s
  .replace(/\bcan't\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/\bshan't\b/g, 'shall not').replace(/\bain't\b/g, 'is not')
  .replace(/\b(\w+)n't\b/g, '$1 not').replace(/\bi'm\b/g, 'i am').replace(/\b(\w+)'re\b/g, '$1 are').replace(/\b(\w+)'ve\b/g, '$1 have').replace(/\b(\w+)'ll\b/g, '$1 will')
  .replace(/\b(\w+)'d\b/g, '$1 would').replace(/\blet's\b/g, 'let us').replace(/\b(it|that|what|there|here|he|she|who|where|how|why|when|everything|nothing|something|this)'s\b/g, '$1 is').replace(/'s\b/g, '')
  .replace(/\b(do|does|did|is|are|was|were|have|has|had|could|would|should|must|need)nt\b/g, '$1 not').replace(/\bcant\b/g, 'can not').replace(/\bim\b/g, 'i am').replace(/\byoure\b/g, 'you are')
  .replace(/\btheyre\b/g, 'they are').replace(/\bive\b/g, 'i have').replace(/\bwhats\b/g, 'what is').replace(/\bthats\b/g, 'that is');
/* "You should have come earlier." sitem, "You should have an ECG today." öneridir */
const EN_SITEM = /\byou (?:really |clearly )?(?:should (?:not |never )?have|ought (?:not )?to have|were supposed to have) (?!(?:a|an|some|the|your|more|this|it|one|enough|at|no|any|another|plenty|two|three|lunch|dinner|breakfast|rest|faith|patience)\b)\w+/;
const EN_YARDIMCI = /^(do|does|did|are|is|was|were|have|has|had|can|could|would|will|should|shall|may|might|must|am)\s+(you|he|she|it|they|we|i|there|that|this|your|the|anyone|anything|someone|something|everything|everyone|his|her|their|my|any|a)\b/;
const EN_YARDIMCI_TEK = /^(do|does|did|are|is|was|were|have|has|had|can|could|would|will|should)$/;
const PAKET = {
  tr: {
    L: L_TR,
    norm: t => kucuk(t).replace(/[’‘'`´"“”]/g, ' ').replace(/[^0-9a-zçğıöşüâîû?\s]/g, ' ').replace(/\s+/g, ' ').trim(),
    isaret: m => (String(m).match(/\?/g) || []).length,
    evetHayir: tk => tk.filter(t => MI.test(t)).length,
    kapali: (tk, n, bas) => tk.find(t => L_TR.kapaliTam.includes(t)) || L_TR.kapaliIfade.find(bas) || null,
    acik: (tk, n, bas, isaret, kapali) => tk.find(t => L_TR.acikTam.includes(t)) || L_TR.acikIfade.find(bas) ||
      tk.find(t => L_TR.acikKok.some(k => t.startsWith(k) && !ISTEK_DISI.test(t.slice(k.length)))) ||
      (isaret > 0 && tk.includes('ne') && !kapali && !UNLEM.some(bas) ? 'ne' : null),
    suclayici: tk => ['neden', 'niye', 'niçin'].some(w => tk.includes(w)) && tk.some(t => OLUMSUZ_RE.test(t)),
    /* "Testleri yeniden yapsak mı?", "Kalite müdürüne birlikte gidelim mi?", "Yönlendirsek acaba?" */
    /* "Testleri yeniden mi yapsak?" biçiminde soru eki öneri fiilinden önce de gelebilir */
    oneri: (tk, n, bas) => L_TR.oneri.find(bas) || tk.find((t, i) => ONERI_TR.test(t) && !ONERI_DISI.has(t)
      && (MI.test(tk[i + 1] || '') || tk[i + 1] === 'acaba' || (i === tk.length - 1 && tk.slice(0, i).some(x => MI.test(x))))) || null,
    /* "Epey yıpranmış olmalısınız." ve "Çok yorgun olmalısınız." çıkarımdır, tavsiye sayılmaz */
    tavsiye: (tk, n) => tk.find((t, i) => TAVSIYE_RE.test(t) && !(/^olmal[ıi]s[ıi]n/.test(t) && (/m[ıiuü]ş$/.test(tk[i - 1] || '') || new RegExp('^' + TR_DURUM + '$').test(tk[i - 1] || '')))) || (GEREK_RE.test(n) ? n.match(GEREK_RE)[0].trim() : ''),
    empati: trEmpati,
    sitem: (tk, n) => { const m = n.match(TR_SITEM); return m ? m[0].trim() : ''; },
    kendini: tk => tk.includes('ben'),
    /* Eşleşen ifadeden hemen sonra "değil" gelirse (ör. "senin suçun değil") eşleşme sayılmaz */
    olumsuz: (nn, i, p) => {
      const geri = nn.slice(i + 1 + p.length).replace(/^\S*/, '').trim();
      const yakin = geri.split(/[.!?,;]/)[0].split(/\s+/).slice(0, 3);
      return yakin.some(w => /^değil/.test(w) || /m[ıiuü]yor/.test(w));
    }
  },
  en: {
    L: L_EN,
    norm: t => enAc(katla(String(t || '').toLowerCase().replace(/[’‘`´]/g, "'"))).replace(/[^a-z0-9?'\s]/g, ' ').replace(/'/g, ' ').replace(/\s+/g, ' ').trim(),
    isaret: m => (String(m).match(/\?/g) || []).length,
    /* "Have a good day" gibi soru işaretsiz emir cümleleri evet-hayır sorusu sayılmaz */
    evetHayir: (tk, n, m) => (String(m).match(/[^.!?;\n]+[.!?;\n]*/g) || []).filter(x => { const c = PAKET.en.norm(x.replace(/[.!?;\n]+$/, '')); return EN_YARDIMCI.test(c) && (/\?/.test(x) || !/^(have|do|does)\s+(a|the|some|any|this|that|your|my)\b/.test(c)); }).length,
    kapali: (tk, n, bas, isaret) => L_EN.kapaliIfade.find(bas) || tk.find((t, i) => L_EN.kapaliTam.includes(t) && (isaret > 0 || (i === 0 && EN_YARDIMCI_TEK.test(tk[1] || '')))) || null,
    acik: (tk, n, bas, isaret, kapali) => {
      /* "whatever you tell me" gibi yan cümleler istek sayılmaz; "why don't you ..." bir öneridir */
      const ifade = L_EN.acikIfade.find(p => { const i = (' ' + n).indexOf(' ' + p); if (i < 0) return false; const on = (' ' + n).slice(0, i).trim(); return !/\b(whatever|what|anything|everything)$/.test(on) && !(/\byou$/.test(on) && !/\b(can|could|would|will) you$/.test(on)); });
      if (ifade) return ifade;
      for (let i = 0; i < tk.length; i++) {
        const t = tk[i], s = tk[i + 1] || '';
        if (!L_EN.acikTam.includes(t)) continue;
        if (t === 'why' && (s === 'not' || (s === 'do' && tk[i + 2] === 'not'))) continue;
        if (t === 'how' && ['many', 'much', 'long', 'often', 'old', 'far'].includes(s)) continue;
        if (t === 'what' && ['time', 'age'].includes(s)) continue;
        if (t === 'what' && ['a', 'an'].includes(s) && !isaret) continue;
        if (isaret > 0 || (i === 0 && EN_YARDIMCI_TEK.test(s))) return t;
      }
      return null;
    },
    suclayici: (tk, n) => /\bwhy (did|have|had|were|was|could|would|has|are|is) (you|they|he|she) not\b/.test(n) || /\bwhy (did|have|had|were|was|could|would|has|are|is) not (you|they|he|she)\b/.test(n) || /\bhow could you\b/.test(n),
    oneri: (tk, n) => { const m = n.match(/\b(should we|shall we|shall i|what if we|what if i|would it help if|would you like me to|do you want me to|would you like us to|could we|why do not we|let us|would you be open to|would it be (ok|okay|alright) if)\b/)
      || n.match(/\b(how|what) about (we|i|us|\w+ing)\b/); return m ? m[0] : null; },
    tavsiye: (tk, n) => { const m = n.match(/\byou (should|must(?! be| have| feel| really)|have to|need to|ought to|had better)\b/) || n.match(/\bwhy do not you\b|\bwhy not (try|consider|talk)\b/); return m ? m[0] : ''; },
    empati: (tk, n) => { const m = n.match(/\bmust (?:really |all |also |have |be )*(?:worn|wearing|scar|frighten|terrif|upset|shak|hurt|exhaust|drain|stress|worr|troubl|distress|weigh|taken? its toll|left you|made you)\w*/)
      || n.match(/\bweigh(?:s|ing|ed)? (?:so |very )?(?:heavily |a lot )?on you\b/) || n.match(/\bworn you (?:out|down)\b/) || n.match(/\b(?:taken|taking|takes) (?:a|its) toll\b/)
      || n.match(/\bmust have been (?:(?:so|really|very|quite|such|incredibly|extremely|pretty|awfully|a|an|all|deeply) )*(?:hard|difficult|tough|rough|stress|exhaust|tir|frighten|scar|terrif|upset|worr|pain|frustrat|awful|horribl|terribl|overwhelm|sad|lone|confus|shock|distress|devastat|disappoint|unsettl|drain|nerve|heartbreak|traumat|long|lot|afraid|anxious|shaken|hurt|asham|embarrass|big|heavy|burden|strain|struggle|blow|nightmare|worst)\w*/)
      || n.match(/\b(?:can not|cannot|could not) have been (?:easy|nice|pleasant|comfortable|fun)\b/) || n.match(/\byou (?:sound|look) (?:(?:so|really|very|quite|a bit|pretty) )?(?:worn|tir|exhaust|drain|upset|worr|anxious|stress|down|low|sad|scar|frighten|shaken|tense|frustrat|overwhelm)\w*/)
      || n.match(/\bno wonder you\b/); return m ? m[0] : ''; },
    sitem: (tk, n) => { const m = n.match(EN_SITEM); return m ? m[0].trim() : ''; },
    kendini: (tk, n) => /\b(i am|my name)\b/.test(n),
    olumsuz: (nn, i) => nn.slice(0, i).trim().split(/\s+/).slice(-3).some(w => ['not', 'never', 'no'].includes(w))
  },
  es: {
    L: L_ES,
    norm: t => katla(String(t || '').toLocaleLowerCase('es-ES')).replace(/[¿¡]/g, ' ').replace(/[^a-z0-9?\s]/g, ' ').replace(/\s+/g, ' ').trim(),
    isaret: m => Math.max((String(m).match(/\?/g) || []).length, (String(m).match(/¿/g) || []).length),
    evetHayir: () => 0,
    /* Soru sözcüğü, soru başlangıcından (¿) sonraki ilk dört sözcük içinde aranır */
    _bas: m => { const t = String(m); const l = t.includes('¿') ? t.split('¿').slice(1) : (t.includes('?') ? [t.split(/[.!;]/).filter(x => x.includes('?')).join(' ')] : [t]); return l.map(x => ' ' + PAKET.es.norm(x).split(' ').slice(0, 4).join(' ') + ' '); },
    kapali: (tk, n, bas, isaret, m) => L_ES.kapaliIfade.find(bas) || (isaret > 0 || /^(cuando|donde|quien|cual|cuant)/.test(n) ? L_ES.kapaliTam.find(w => PAKET.es._bas(m).some(h => h.includes(' ' + w + ' '))) : null) || null,
    acik: (tk, n, bas, isaret, kapali, m) => {
      const ifade = L_ES.acikIfade.find(bas);
      if (ifade) return ifade;
      if (!(isaret > 0) && !/^(como|por que|que) /.test(n)) return null;
      const hs = PAKET.es._bas(m), tam = String(m).includes('¿') ? String(m).split('¿').slice(1).map(x => ' ' + PAKET.es.norm(x) + ' ') : [' ' + n + ' '];
      for (let j = 0; j < hs.length; j++) {
        const h = hs[j];
        if (/ que hora /.test(h) || / por que no (lo |la |le |se )?(?!\w*(aste|iste) )\w+(a|e|an|en) /.test(tam[j] || h)) continue;
        for (const w of L_ES.acikTam) if (h.includes(' ' + w + ' ')) return w;
      }
      return null;
    },
    suclayici: (tk, n) => /\bpor que no (lo |la |los |las |le |les |me |se |te )?(?!(lo|la|los|las|le|les|me|se|te|nos)\b)(ha|has|habia|habias|han|hubo|\w+(aste|iste|io|aron|ieron|o))\b/.test(n) || /\bcomo (pudo|pudiste|es posible que)\b/.test(n),
    tavsiye: (tk, n) => { const m = n.match(/\b(deberia(?! haber)|deberias(?! haber)|deberian(?! haber)|debes(?! haber| de haber| estar| de estar)|tiene que(?! (ser|haber sido|estar) (muy |tan )?(dur|dificil|agotad|frustrante|angusti|doloros|cansad|estresante|pesad|preocupad|asustad))|tienes que(?! estar)|hay que)\b/) || n.match(/\bdebe (?!ser\b|estar\b|haber\b|de\b)\w+/) || n.match(/\bpor que no (lo |la |le |se )?(?!\w*(aste|iste)\b)\w+(a|e|an|en)\b/); return m ? m[0] : ''; },
    empati: (tk, n, soru) => { const m = n.match(/\b(?:debe|deben|debio|debieron|ha debido|han debido)(?: de)? (?:haber(?:le|te|la|lo|les)? )?(?:asust|preocup|agot|doler|dolid|afect|angusti|pesar|pesad|cans|desgast|agobi|entristec|sacud|ser (?:muy |tan )?(?:dur|dificil|agotador|frustrante|angusti|doloros|cansad|estresante|pesad))\w*/)
      || n.match(/\bhabran? sido (?:muy |tan )?(?:dur|dificil|agotador|frustrante|angusti|doloros|cansad|estresante|pesad)\w*/) || n.match(/\b(?:le|te|la|lo) habran? (?:asustado|preocupado|agotado|dolido|afectado|angustiado|cansado|desgastado)\b/)
      || n.match(/\b(?:ha|has|han) pasado por (?:mucho|tanto|momentos)\b/) || n.match(/\b(?:tienen?|han? tenido) que (?:ser|haber sido|estar) (?:muy |tan )?(?:dur|dificil|agotad|frustrante|angusti|doloros|cansad|estresante|pesad|preocupad|asustad)\w*/)
      || (!soru && n.match(/\b(?:le|te) (?:pesa|preocupa|angustia|agobia|duele) (?:mucho|tanto|bastante)\b/)); return m ? m[0] : ''; },
    sitem: (tk, n) => { const m = n.match(/\b(?:deberia|deberias|deberian|tendria que|tendrias que|tenia que|tenias que) haber(?:lo|la|me|nos|se|le|te)?\b/) || n.match(/\bdebio haber(?:lo|la|me|nos|se|le)? (?!sido|estado)\w+/); return m ? m[0] : ''; },
    kendini: (tk, n) => /\b(soy|me llamo|mi nombre)\b/.test(n),
    olumsuz: (nn, i) => nn.slice(0, i).trim().split(/\s+/).slice(-2).some(w => ['no', 'nunca', 'ni'].includes(w))
  }
};
VS.DIL_PAKET = PAKET;
/* Her kodun güven (g) ve gerginlik (r) etkisi ile raporda görünen gerekçesi */
VS.ETKI = {
  selam: {g: 6, r: -4, ad: 'Selamlaşma ve tanışma', ac: 'Selamlaşmak ve kendini tanıtmak güveni artırır.'},
  gizlilik: {g: 8, r: -5, ad: 'Gizlilik ve güvence', ac: 'Gizlilik ya da güvence vermek açılmayı kolaylaştırır.'},
  izin: {g: 3, r: -2, ad: 'İzin isteme', ac: 'İzin istemek saygı göstergesidir.'},
  acik_soru: {g: 3, r: -1, ad: 'Açık uçlu soru', ac: 'Açık uçlu soru, kişinin kendi anlatısını kurmasına olanak verir.'},
  kapali_soru: {g: -1, r: 2, ad: 'Kapalı soru', ac: 'Kapalı soru kısa yanıt getirir.'},
  seri_kapali: {g: -3, r: 4, ad: 'Arka arkaya kapalı soru', ac: 'Art arda kapalı sorular sorgu hissi yaratır.'},
  suclayici_soru: {g: -6, r: 7, ad: 'Suçlayıcı soru', ac: '"Neden ...madın?" kalıbı suçlayıcı algılanabilir.'},
  coklu_soru: {g: -2, r: 4, ad: 'Tek seferde birden çok soru', ac: 'Bir seferde birden çok soru sormak kişiyi zorlar.'},
  empati: {g: 6, r: -5, ad: 'Yansıtma ve empati', ac: 'Yansıtma ve empati, kişiye anlaşıldığını hissettirir.'},
  onay: {g: 4, r: -2, ad: 'Onaylama', ac: 'Çabayı takdir etmek güveni destekler.'},
  ozet: {g: 3, r: -2, ad: 'Özetleme', ac: 'Özetlemek dinlendiğini gösterir.'},
  isbirligi: {g: 3, r: -2, ad: 'İş birliği arama', ac: 'Kişinin görüşünü sormak ve kararı birlikte aramak, güç dengesini paylaştırır.'},
  destek: {g: 4, r: -3, ad: 'Destek sunma', ac: 'Yardım ve destek sunmak, kişinin yalnız olmadığını hissettirir.'},
  yargi: {g: -12, r: 14, ad: 'Yargılayıcı ifade', ac: 'Yargılayıcı ifade kişiyi savunmaya iter.'},
  erken_tavsiye: {g: -5, r: 5, ad: 'Erken tavsiye', ac: 'Güven oluşmadan verilen tavsiye dirençle karşılanır.'},
  tavsiye: {g: 1, r: 0, ad: 'Tavsiye', ac: 'Güven oluştuktan sonra verilen öneri kabul görebilir.'},
  jargon: {g: -2, r: 3, ad: 'Teknik terim', ac: 'Teknik terim anlaşılmayı zorlaştırır.'},
  uzun: {g: -1, r: 2, ad: 'Uzun konuşma', ac: 'Uzun konuşmak karşı tarafın konuşma payını azaltır.'},
  kapanis: {g: 1, r: -1, ad: 'Kapanış', ac: 'Görüşmeyi düzgün kapatmak ilişkiyi korur.'},
  ipucu_atif: {g: 2, r: 0, ad: 'İpucuna değinme', ac: 'Ortamda fark edilen ipucunu görüşmeye taşımak konuyu açar.'},
  tekrar: {g: -2, r: 3, ad: 'Tekrarlanan soru', ac: 'Aynı soruyu tekrarlamak sabrı zorlar.'}
};
VS.KOD_SIRA = ['selam', 'izin', 'gizlilik', 'acik_soru', 'kapali_soru', 'seri_kapali', 'suclayici_soru', 'coklu_soru', 'empati', 'onay', 'ozet', 'isbirligi', 'destek',
  'yargi', 'erken_tavsiye', 'tavsiye', 'jargon', 'uzun', 'ipucu_atif', 'tekrar', 'kapanis'];

/* Kısa onay ve dinleme işaretleri ("Evet, olabilir", "Hı hı", "Anladım", "I see"). Konuşma çözümlemesinde bu işaretler
   sırayı konuşana bırakır ve anlatmayı sürdürmesini sağlar (Schegloff, 1982); karakter de böyle bir ifadeden sonra konuşmayı sürdürür.
   c: dinleme işareti sayılan ifadeler; d: bunlara eşlik edebilen hitap ve dolgu sözcükleri. Boşluksuz yazılan dillerde ifadeler
   metinden çıkarılır, geriye bir şey kalmamalıdır. */
const DINLEME = {
  tr: {c: 'evet|hı hı|hıhı|hı|hmm|hımm|hm|mhm|ıhı|aa|haa|he|hee|anladım|anlıyorum|tamam|tamamdır|peki|olabilir|olur|tabii|tabi|elbette|doğru|öyle mi|gerçekten mi|aynen|kesinlikle|belki|sanırım|galiba|herhalde|haklısınız|haklısın|dinliyorum|devam edin|devam ediniz|devam et|buyurun|anlaşıldı|katılıyorum|hayır|yok|sanmam|sanmıyorum|pek sayılmaz|iyi|güzel|vay|ilginç|teşekkürler|teşekkür ederim|sağ ol|sağ olun|eyvallah',
    d: 'hocam|hocacığım|efendim|bey|hanım|abi|abla|kardeşim|yani|şey|ya|de|da|o|zaman|halde|öyle|çok|bence|ben|sizi|seni|işte|ki|mi|mı|mu|mü|ee|eee|şimdi|değil|gerçekten'},
  en: {c: 'yes|yeah|yep|yup|ok|okay|alright|right|sure|i see|mm|mmm|mhm|hmm|uh huh|ah|oh|got it|understood|i understand|maybe|perhaps|possibly|could be|might be|true|really|indeed|exactly|absolutely|fine|good|great|go on|carry on|continue|please continue|i am listening|that makes sense|makes sense|fair enough|no|nope|not really|interesting|of course|i guess|i suppose|i think so|i know|thanks|thank you|cheers',
    d: 'sir|madam|doctor|dr|mr|mrs|ms|miss|professor|prof|so|well|then|and|that|is|it|i|am|just|very|too|please|thanks|oh'},
  es: {c: 'sí|vale|claro|ya|ajá|aja|mm|mmm|hmm|entiendo|entendido|comprendo|bien|bueno|de acuerdo|puede ser|quizá|quizás|tal vez|cierto|exacto|verdad|en serio|siga|sigue|continúe|continúa|adelante|le escucho|te escucho|no|ah|oh|ok|okey|ya veo|por supuesto|seguro|interesante|gracias',
    d: 'doctor|doctora|señor|señora|profesor|profesora|don|doña|pues|entonces|y|eso|es|muy|que|yo|le|te|lo|a'},
  fr: {c: 'oui|ouais|d’accord|je vois|ah|oh|bon|ok|entendu|compris|je comprends|peut-être|sans doute|bien|bien sûr|vraiment|exact|exactement|tout à fait|continuez|allez-y|je vous écoute|hum|mm|mmh|euh|non|pas vraiment|certes|effectivement|intéressant|en effet|évidemment|je pense|merci',
    d: 'docteur|madame|monsieur|professeur|alors|et|donc|c’est|ça|je|vous|très|merci'},
  de: {c: 'ja|jaa|okay|ok|gut|alles klar|klar|verstehe|ich verstehe|verstanden|aha|ah|mhm|hm|hmm|vielleicht|kann sein|genau|richtig|stimmt|sicher|natürlich|wirklich|echt|ach so|weiter|erzählen sie weiter|bitte|ich höre zu|nein|nicht wirklich|eher nicht|schon|interessant|in ordnung|na ja|danke',
    d: 'herr|frau|doktor|dr|professor|professorin|also|dann|und|das|ist|es|sehr|so|sie|ich|danke|na|ach'},
  it: {c: 'sì|certo|certamente|va bene|ok|capisco|capito|ho capito|ah|mm|mmh|hmm|forse|può essere|esatto|giusto|vero|davvero|sicuro|continui|continua|prego|la ascolto|ti ascolto|no|eh|beh|interessante|d’accordo|ovviamente|infatti|grazie',
    d: 'dottore|dottoressa|signore|signora|professore|professoressa|allora|e|quindi|così|molto|io|lei|grazie'},
  ru: {c: 'да|ага|угу|хорошо|ладно|понятно|понимаю|ясно|возможно|может быть|наверное|конечно|верно|точно|правда|действительно|продолжайте|я вас слушаю|слушаю|нет|вот как|ммм|хм|мм|интересно|согласен|согласна|разумеется|вполне|спасибо',
    d: 'доктор|профессор|я|вас|вы|так|вот|ну|и|это|очень|же|спасибо|о'},
  hi: {c: 'हाँ|जी हाँ|ठीक है|ठीक|अच्छा|समझ गया|समझ गई|समझा|समझी|शायद|हो सकता है|हो सकती है|बिल्कुल|सही|सच|सच में|अरे|हम्म|हूँ|नहीं|ना|आगे बताइए|बोलिए|बताइए|सुन रहा हूँ|सुन रही हूँ|ज़रूर|वाह|दिलचस्प|धन्यवाद|शुक्रिया',
    d: 'सर|मैडम|डॉक्टर|साहब|जी|तो|और|यह|वह|है|हैं|मैं|आप|बहुत|धन्यवाद'},
  zh: {c: '嗯嗯|嗯哼|嗯|是的|是啊|是吗|是|对的|对对|对|好的|好吧|好|行|明白了|我明白|明白|懂了|我懂|了解|知道了|可能吧|可能|也许|或许|有可能|原来如此|这样啊|真的吗|确实|没错|继续说|请继续|继续|我在听|哦|噢|啊|不是|不|没有|谢谢',
    d: '医生|老师|先生|女士|您|那|呢|吧'},
  ja: {c: 'はい|ええ|うん|そうですね|そうですか|そうなんですね|そうなんですか|そうか|なるほど|わかりました|分かりました|了解です|了解|かもしれません|かもしれない|かも|たぶん|多分|確かに|本当ですか|本当に|ほんとに|それで|続けてください|どうぞ|聞いています|うーん|ああ|へえ|へー|いいえ|いや|違います|ありがとうございます|ありがとう',
    d: '先生|さん|様|ですね|ね|よ'}
};
const dinlemeKume = {};
/* Olayın dilinin yazı sistemi: bu yazıyla yazılmamış ifadeyi karakter anlamaz */
const YAZI = {latin: /[a-zà-öø-ÿğışœæß]/i, ru: /[а-яё]/i, hi: /[\u0900-\u097f]/, zh: /[\u4e00-\u9fff]/, ja: /[\u3040-\u30ff\u4e00-\u9fff]/};
function dinlemeBul(dil, P, n, tk) {
  const T = DINLEME[dil];
  if (!T) return null;
  let K = dinlemeKume[dil];
  if (!K) {
    const ayir = s => s.split('|').map(x => P.norm(x)).filter(Boolean);
    const cek = ayir(T.c), dol = ayir(T.d);
    K = dinlemeKume[dil] = {cek: new Set(cek), cekTok: new Set(cek.flatMap(x => x.split(' '))), tumTok: new Set(cek.concat(dol).flatMap(x => x.split(' '))),
      tum: cek.concat(dol).map(x => x.replace(/\s/g, '')).sort((a, b) => b.length - a.length)};
  }
  if (P.bitisik) {
    let r = n.replace(/[\s?]/g, '');
    if (!r || r.length > 14) return null;
    let ifade = null;
    for (const p of K.tum) if (p && r.includes(p)) { if (!ifade && [...K.cek].some(x => x.replace(/\s/g, '') === p)) ifade = p; r = r.split(p).join(''); }
    return ifade && r.length <= 4 ? {ifade, kalan: r ? [r] : [], bitisik: true} : null;
  }
  if (!tk.length || tk.length > 5) return null;
  const ifade = tk.find(x => K.cekTok.has(x));
  const kalan = tk.filter(x => !K.tumTok.has(x));
  return ifade && kalan.length <= 2 ? {ifade, kalan} : null;
}
function kodla(metin, ctx) {
  const dil = (ctx && ctx.dil && PAKET[ctx.dil]) ? ctx.dil : 'tr', P = PAKET[dil], L = P.L, td = (x, p) => (VS.td ? VS.td(dil, x, p) : x);
  const n = P.norm(metin), tk = n.replace(/\?/g, ' ').split(' ').filter(Boolean);
  /* Sözlük kalıpları sözcük başında aranır; boşluksuz yazılan dillerde metnin içinde aranır */
  const nn = P.bitisik ? n : ' ' + n, ara = p => (P.bitisik ? n.indexOf(p) : nn.indexOf(' ' + p));
  const bas = p => ara(p) >= 0;
  const bul = arr => arr.find(bas);
  const bulOlumlu = arr => arr.find(p => { const i = ara(p); return i >= 0 && !P.olumsuz(nn, i, p); });
  const kod = new Set(), kanit = {};
  const ekle = (k, e) => { kod.add(k); if (e && !kanit[k]) kanit[k] = e; };
  const miSay = P.evetHayir(tk, n, metin);
  const isaret = P.isaret(metin);
  const kapali = P.kapali(tk, n, bas, isaret, metin);
  const acik = P.acik(tk, n, bas, isaret, kapali, metin);
  const soru = isaret > 0 || miSay > 0 || !!acik || !!kapali;

  /* İngilizce ve İspanyolcada vedalaşma kalıbının içindeki selam sözcüğü ("que tenga un buen día") selam sayılmaz */
  /* Kısa selam kalıpları ("hi", "hey") yalnızca tam sözcük olarak sayılır: "his", "him", "history" selam değildir */
  const tamBas = p => {
    if (P.bitisik || p.length > 3) return bas(p);
    for (let i = nn.indexOf(' ' + p); i >= 0; i = nn.indexOf(' ' + p, i + 1)) { const c = nn[i + 1 + p.length]; if (!c || !/[\p{L}\p{N}]/u.test(c)) return true; }
    return false;
  };
  const s = L.selam.find(tamBas), kp = dil !== 'tr' && s ? bul(L.kapanis) : null;
  if (s && !(kp && kp.includes(s))) ekle('selam', s);
  if (ctx && ctx.rolKeys && ctx.rolKeys.length && P.kendini(tk, n) && eslestir(tk, ctx.rolKeys).n) ekle('selam', td('kendini tanıtma'));
  const i = bul(L.izin); if (i) ekle('izin', i);
  if (soru) {
    if (P.suclayici(tk, n)) ekle('suclayici_soru', td('neden + olumsuz fiil'));
    else if (acik) ekle('acik_soru', acik);
    else if (!(i && !kapali)) ekle('kapali_soru', kapali || (miSay ? td('evet-hayır sorusu') : td('soru')));
    if (isaret >= 2 || miSay >= 2) ekle('coklu_soru', td('birden çok soru'));
  }
  /* Kaygıyı soran cümle ve görüşmeyi açan genel soru, soru sözcüğü ne olursa olsun açık uçlu sorudur ("Hangi konuda endişeleniyorsunuz?", "Neyiniz var?") */
  const kg = bul(L.kaygiSor || []), gs = bul(L.gelisSor || []), ga = bul(L.gelisAc || []);
  if ((kg || gs) && kod.has('kapali_soru')) { kod.delete('kapali_soru'); delete kanit.kapali_soru; ekle('acik_soru', kg || gs); }
  const e = bul(L.empati) || (P.empati ? P.empati(tk, n, soru) : '');
  if (e) ekle('empati', e);
  else if (!soru) { const d = bul(L.duygu); if (d) ekle('empati', d); }
  const o = bul(L.onay); if (o) ekle('onay', o);
  const z = bul(L.ozet); if (z) ekle('ozet', z);
  const ib = bul(L.isbirligi || []); if (ib) ekle('isbirligi', ib);
  const de = bul(L.destek || []); if (de) ekle('destek', de);
  /* Soru biçiminde öneri ("Testleri yeniden yapsak mı?", "Should we ...?") kapalı soru değil, birlikte karar arama sayılır */
  const on = soru ? (P.oneri ? P.oneri(tk, n, bas) : bul(L.oneri || [])) || null : null;
  if (on && !kod.has('izin')) { if (kod.has('kapali_soru')) { kod.delete('kapali_soru'); delete kanit.kapali_soru; } ekle('isbirligi', on); }
  const g = bul(L.gizlilik); if (g) ekle('gizlilik', g);
  const k = bul(L.kapanis); if (k) ekle('kapanis', k);
  /* Geçmişe dönük yükümlülük ("Daha önce gelmeliydiniz.") suçlama sayılır; tavsiye sayılmaz */
  const st = P.sitem && !soru && !e ? P.sitem(tk, n) : '';
  const y = bulOlumlu(L.yargi) || st; if (y) ekle('yargi', y);
  const tvRe = P.tavsiye(tk, n);
  const tv = bul(L.tavsiye);
  if (!st && (tvRe || (tv && !soru))) ekle('tavsiye', tvRe || tv);
  if (ctx && ctx.jargon && ctx.jargon.length) {
    /* Öğrencinin kendi rol adı (ör. "psikolojik danışman", "Sicherheitsingenieur") teknik terim sayılmaz */
    const tj = ctx.rolYalin && ctx.rolYalin.length ? tk.filter(x => CJK.test(x) || !eslestir([x], ctx.rolYalin).n) : tk;
    const j = jargonBul(tj, ctx.jargon); if (j) ekle('jargon', j);
  }
  const uzunluk = P.uzunluk ? P.uzunluk(n, tk) : tk.length;
  if (uzunluk > 45) ekle('uzun', td('{n} sözcük', {n: uzunluk}));
  /* Konuşma durumu işaretleri: takip sorusu, anlatmaya izin ya da güvence, geri çevirme, görüş ve duygu sorma, öneri */
  return {kod: [...kod], kanit, tk, n, soru, dinleme: dinlemeBul(dil, P, n, tk),
    baska: bul(L.baska || []) || null, takip: bul(L.takip || []) || null, razi: bul(L.razi || []) || null, ret: bul(L.ret || []) || null, duyguSor: bul(L.duyguSor || []) || null, neSorusu: !!kapali && !miSay, kaygi: kg || null, gelis: gs || null, gelisAc: ga || null, gorus: ib || null,
    oneri: kod.has('izin') ? null : on};
}
VS.kodla = kodla;
/* Kısa olumsuz yanıtlar: karakterin anlatmak istediğini geri çevirir */
const RET_DINLEME = {tr: ['hayır', 'yok', 'sanmam', 'sanmıyorum', 'pek sayılmaz'], en: ['no', 'nope', 'not really'], es: ['no'], fr: ['non', 'pas vraiment'],
  de: ['nein', 'nicht wirklich', 'eher nicht'], it: ['no'], ru: ['нет'], hi: ['नहीं', 'ना'], zh: ['不是', '不', '没有'], ja: ['いいえ', 'いや', '違います']};
/* Takip sorusunun içerik taşıyıp taşımadığı: soru, dinleme, rıza, dolgu ve hitap sözcükleri çıkarıldıktan sonra kalan sözcükler */
const DURUM_KUME = {};
const CJK_DOLGU = /[的了吗呢吧啊呀嘛哦是我你您他她它们这那个一有在和也就都很还要会能可以么はがをにでともへやかねよすま]/g;
function durumKume(dil) {
  if (DURUM_KUME[dil]) return DURUM_KUME[dil];
  const P = PAKET[dil] || PAKET.tr, L = P.L, T = DINLEME[dil];
  const l = [].concat(L.baska || [], L.takip || [], L.razi || [], L.ret || [], L.isbirligi || [], L.destek || [], L.duyguSor || [], L.kaygiSor || [], L.gelisSor || [], L.gelisAc || [], L.oneri || [], L.acikTam || [], L.kapaliTam || [], L.acikIfade || [],
    L.kapaliIfade || [], L.genelAd || [], T ? T.c.split('|').concat(T.d.split('|')) : []);
  const ifade = [...new Set(l.map(x => P.norm(x)).filter(Boolean))].sort((a, b) => b.length - a.length);
  const tok = new Set(ifade.flatMap(x => x.split(' ')).map(sade));
  if (VS.dil && VS.dil.dolguTum) VS.dil.dolguTum.forEach(x => tok.add(x));
  HITAP.forEach(x => tok.add(sade(x)));
  return (DURUM_KUME[dil] = {ifade, tok, ret: (RET_DINLEME[dil] || []).map(x => P.norm(x))});
}
/* Söylenen satırın karşılaştırma biçimi */
const yalin = m => String(m || '').toLocaleLowerCase('tr-TR').replace(/[\s\p{P}\p{S}]+/gu, ' ').trim();
const satirlarOf = x => String(x || '').split('\n').map(y => y.trim()).filter(Boolean);
/* Aynı satır son sekiz tur içinde yinelenmez */
const YAKIN_TUR = 8;
/* Karakterin bantsız satırının düşük güvende kullanılmadığı türler */
const BANT_ALT = new Set(['gorus', 'destek', 'duygu']);
/* Karakterin duygu satırında kaygı bildiren sözcükler */
const KAYGI_SOZ = {tr: /kork|endişe|kaygı|tedirgin|gergin|aklım|içim|canım sıkkın|affetmem|çaresiz|kemir/i, en: /worr|scare|frighten|afraid|nervous|anxious|uneasy|overwhelm|dread/i,
  es: /preocup|asust|miedo|nervios|intranquil|angusti|temo/i, fr: /inqui|peur|angoiss|nerveu|effray|crains|redoute/i, de: /besorgt|sorge|angst|nervös|unruhig|fürchte/i,
  it: /preoccup|paura|ansi|nervos|spavent|agitat|temo/i, ru: /боюсь|страшн|тревож|беспоко|волну|нервнича|пережива/i, zh: /担心|害怕|怕|紧张|不安|焦虑|心慌/, ja: /心配|不安|怖|緊張|気がかり/,
  hi: /चिंता|चिंतित|डर|घबरा|बेचैन|फ़िक्र|फिक्र/};
/* Ne karakterde ne genel bankada bulunan türün yerine kullanılan tür */
const KAT_YEDEK = {gorus_0: 'acik_0', gorus_1: 'acik_1', gorus_2: 'acik_1', destek_0: 'acik_0', destek_1: 'empati_1', destek_2: 'onay', duygu_0: 'empati_0', duygu_1: 'empati_1',
  duygu_2: 'empati_2', cekince: 'acik_0', israr: 'tekrar', bilgi_bitti: 'devam', teklif_tekrar: 'devam', gizlilik_sonra: 'onay', empati_son: 'empati_1', acik_son: 'devam',
  oneri_0: 'tavsiye_erken', kapali_ne: 'kapali'};

/* Olaya özgü ölçekler: olayın kendi sonucunu (ör. hastanın durumu, değişim konuşması, risk düzeyi) izleyen 0-100 arası değerler.
   Etkiler davranış kodlarından, açılan bilgilerden, konuşulan konulardan, uygulanan eylemlerden ve incelenen ipuçlarından gelir;
   dakikalık değişim zaman baskısını modeller ve belirtilen bir eylem ya da bilgiyle durur. Tanımlar dizi ya da nesne biçiminde yazılabilir. */
const kis = v => Math.max(0, Math.min(100, v));
/* Karakter göstergesinin düzeyi: 0 düşük, 1 orta, 2 yüksek. once verildiğinde sınırın üç puan geçilmesi beklenir. */
const duzeyOf = (d, once) => {
  const y = x => (x >= 70 ? 2 : x >= 40 ? 1 : 0), n = y(d);
  return once === undefined || n === once ? n : y(n > once ? d - 3 : d + 3) === once ? once : n;
};
const duzeyAd = d => (((VS.GOSTERGE_DUZEY || [[70, 'Yüksek'], [40, 'Orta'], [0, 'Düşük']]).find(([a]) => d >= a)) || [0, 'Düşük'])[1];
const OLCEK_TUR = ['kod', 'bilgi', 'konu', 'eylem', 'ipucu'];
VS.olcekEtkileri = o => (Array.isArray(o && o.etkiler) ? o.etkiler : []).map(e => Array.isArray(e) ? {tur: e[0], ref: e[1], deger: Number(e[2])} : {tur: e && e.tur, ref: e && e.ref, deger: Number(e && e.deger)})
  .filter(e => OLCEK_TUR.includes(e.tur) && e.ref && Number.isFinite(e.deger) && e.deger);
VS.olcekDilimleri = o => (Array.isArray(o && o.dilimler) ? o.dilimler : []).map(d => Array.isArray(d) ? {alt: Number(d[0]), ad: String(d[1] || ''), metin: String(d[2] || '')} : {alt: Number(d && d.alt), ad: String((d && d.ad) || ''), metin: String((d && d.metin) || '')})
  .filter(d => Number.isFinite(d.alt)).sort((a, b) => b.alt - a.alt);
VS.olcekDilim = (o, deger) => VS.olcekDilimleri(o).find(d => deger >= d.alt) || null;
/* Dilimin tonu: yüksek değerin iyi olduğu ölçekte en üst dilim, düşük değerin iyi olduğu ölçekte en alt dilim iyidir */
VS.olcekTon = (o, deger) => {
  const dl = VS.olcekDilimleri(o), d = dl.find(x => deger >= x.alt), i = d ? dl.indexOf(d) : -1, en = dl.length - 1, dusuk = o && o.iyi === 'dusuk';
  return i < 0 || dl.length < 2 ? '' : i === (dusuk ? en : 0) ? 'iyi' : i === (dusuk ? 0 : en) ? 'kotu' : 'orta';
};

/* Serbest cümlenin hazır cümleyle eşleşme eşikleri (paraphrase sınamalarıyla ayarlandı: /tmp/t23/kalibre.js, test/serbest_cumle_test.js):
   anahtar sözcük hiçbir konu ya da bilgiyle eşleşmediğinde düşük, eşleştiğinde yüksek eşik; olumsuz cümle benzerliği yalnızca kod ekler */
const HAZIR_ESIK = {dusuk: 0.34, yuksek: 0.5, olumsuz: 0.55};
/* Uygunluk sıralamasında bir hedefin öne geçmesi için gereken fark ve iki hedefin birbirine yakın sayıldığı aralık (test/hedef_test.js).
   UYGUN_OZEL: cümledeki sözcüklerin hepsi birçok hedefte ortaksa ("Erasmus ile staj yapabilir miyim?") eşleşme kesin sayılmaz */
const UYGUN_FARK = 0.3, UYGUN_OZEL = 0.45, UYGUN_YAKIN = 0.4, YAKIN_EN_AZ = 1.2, YAKIN_FARK = 0.5, YAKIN_KAPSAM = 0.6;
/* Karakterin kendi sözlerinin kanıt sayılması için eşikler: [eşleşen sözcüklerin ağırlık toplamı, sorunun sözcükleri içindeki payı, ikinci
   hedefle puan farkı]. yok: örnek sorusu ve hazır cümlesi olmayan hedef; az: bir ya da iki örneği olan hedef */
const YANIT_KANIT = {yok: [0.8, 0.2, 0.3], az: [1.5, 0.5, 1.2]};
const TR_YAPIM = /^(lik|luk|lig|lug|ci|cu|li|lu|siz|suz)/;
/* Benzeyen hazır cümleden devralınan iletişim kodları ve olumsuz kodlar */
const HAZIR_KOD = new Set(['selam', 'izin', 'gizlilik', 'acik_soru', 'empati', 'onay', 'ozet', 'isbirligi', 'destek', 'kapanis']);
const KOTU_KOD = new Set(['yargi', 'suclayici_soru', 'erken_tavsiye']);
/* Bir konuyu ya da bilgiyi soran cümleler: öğrenciye de önerilebilen örnek sorular ve yalnızca tanımada kullanılan söyleyişler */
const tanimaMetni = x => [x.ornek, x.tanima].map(y => String(Array.isArray(y) ? y.join('\n') : y || '')).filter(Boolean).join('\n');
class Motor {
  constructor(s, o = {}) {
    this.s = s;
    /* Canlı oturumda her söyleyiş dizisi rastgele bir sıradan başlar; aynı olay yeniden oynandığında karakter aynı cümlelerle açmaz.
       Prova, sentetik sınıf ve sınamalarda sıra sabittir (ilk söyleyiş), sonuçlar yinelenebilir kalır. */
    this.karistir = o.karistir ? (typeof o.karistir === 'function' ? o.karistir : Math.random) : null;
    /* Poliklinik ve görüşme odasında karakterler konuktur, öğrenci ev sahibidir */
    this.konuk = ['poliklinik', 'gorusme'].includes((s.meta && s.meta.ortam) || '');
    this.t0 = Date.now();
    this.d = {};
    this.k = {};
    this.tur = {};
    this.eylemKaydi = []; this.nesneKaydi = [];
    this.ipucuSay = {};
    this.degisen = new Set();
    this.kayit = [];
    this.ipucu = {};
    this.araya = new Set();
    this.say = {};
    const rol = String(s.meta.ogrenciRolu || '').split(/\s+/).filter(w => w.length > 3).join(',');
    /* Olayın dili: sözlükler, yanıt bankası ve rapor metinleri bu dilde çalışır */
    const dil = this.dil = VS.olayDili ? VS.olayDili(s) : ((s.meta && PAKET[s.meta.dil]) ? s.meta.dil : 'tr');
    this.ctx = {dil, rolKeys: anahtarlar(rol, dil), rolYalin: anahtarlar(rol, dil, false), jargon: jargonAnahtar(s.meta.jargon)};
    /* Olaydaki kişilerin adları ve adlarda geçen sözcükler (yinelenen yanıtın başı küçük harfe çevrilirken korunur) */
    this.adlar = new Set();
    for (const kar of s.karakterler || []) for (const w of String(kar.ad || '').split(/\s+/)) if (w && /^\p{Lu}/u.test(w)) this.adlar.add(w.replace(/[,.;:]$/, ''));
    /* Karakterlerin sözlerinde geçen özel adlar: cümle başı dışında büyük harfle yazılan sözcükler */
    for (const kar of s.karakterler || []) {
      const l = [].concat(kar.konular || [], kar.bilgiler || []).flatMap(x => [x.acik, x.temkinli, x.acilis, x.devam, x.kacamak, x.ima]).filter(Boolean).join('\n');
      for (const m of l.matchAll(/[^\s.!?\n]\s+(\p{Lu}[\p{Ll}\p{M}’']+)/gu)) this.adlar.add(m[1].replace(/[’'].*$/, ''));
    }
    this.ipuclari = (s.nesneler || []).filter(n => n.ipucu && n.ipucu.acik).map(n => ({id: n.id, ad: n.ipucu.baslik || n.ad || (VS.tur(n.tip) || {}).ad, _k: anahtarlar(n.ipucu.anahtar, dil)}));
    for (const kar of s.karakterler || []) {
      const ks = kar.kisilik || {};
      const g0 = ks.guven ?? 40, r0 = ks.gerginlik ?? 30;
      /* Konuşma durumu: kaynak (karakterin son sözünün dayandığı bilgi ya da konu), bekleyen (anlatmaya hazır olduğu bilgi), soylenen (söylediği
         satırlar ve tur numaraları), takip (bilgi başına ısrar sayısı), cekince ve devamVer (çekince ve ayrıntının söylendiği bilgiler) */
      this.d[kar.id] = {guven: g0, gerginlik: r0, acilan: {}, ima: {}, bilgiSay: {}, konuVer: {}, son: '', kapaliSeri: 0, selam: false, tanisti: false, gecmis: [{tur: 0, guven: g0, gerginlik: r0}],
        kaynak: null, bekleyen: null, sonSatir: '', soylenen: {}, takip: {}, cekince: {}, devamVer: {}, gizlilikSay: 0};
      this.tur[kar.id] = VS.etmenTuru ? VS.etmenTuru(kar) : 'muhatap';
      this.k[kar.id] = {
        ref: kar, eylemler: kar.eylemler || [], etkilenme: kar.etkilenme || [], rehber: kar.rehber || {},
        konu: (kar.konular || []).map(c => Object.assign({}, c, {_k: anahtarlar(c.anahtar, dil), _o: VS.dil ? VS.dil.ornekler(tanimaMetni(c), dil) : []})),
        bilgi: (kar.bilgiler || []).map(b => Object.assign({}, b, {_kar: kar.id, _k: anahtarlar(b.anahtar, dil), _o: VS.dil ? VS.dil.ornekler(tanimaMetni(b), dil) : []})),
        araya: (kar.araya || []).map(a => Object.assign({}, a, {_k: anahtarlar(a.anahtar, dil)}))
      };
    }
    this.olcekT0 = this.t0; this.olcekSon = null;
    const olcum = (o, i, kar) => {
      const bas = kis(Number.isFinite(Number(o.bas)) ? Number(o.bas) : 50);
      const dur = (Array.isArray(o.dur) ? o.dur : String(o.dur || '').split(',')).map(x => String(x).trim()).filter(Boolean);
      const id = o.id || 'o' + (i + 1);
      return {id, kar: kar ? kar.id : null, ref: (kar ? kar.id : 'olay') + ':' + id, tanim: o, etki: VS.olcekEtkileri(o), dur, bas, deger: bas, son: 0, durdu: false, say: {}, uygulandi: new Set(),
        gecmis: [{zaman: 0, tur: 0, deger: bas}], katki: {}, duzey: kar ? duzeyOf(bas) : 0};
    };
    this.olcekler = (Array.isArray(s.meta && s.meta.olcekler) ? s.meta.olcekler : []).filter(o => o && String(o.ad || '').trim()).map((o, i) => olcum(o, i, null));
    /* Karakter göstergeleri: güven ve gerginliğin yanında karaktere özgü durumlar (kaygı, ağrı, umut gibi); ölçeklerle aynı düzenekle işler */
    this.gosterge = (s.karakterler || []).filter(k => this.tur[k.id] !== 'rehber').flatMap(k => (Array.isArray(k.gostergeler) ? k.gostergeler : []).filter(g => g && String(g.ad || '').trim()).map((g, i) => olcum(g, i, k)));
    this.olcumler = this.olcekler.concat(this.gosterge);
  }
  /* Oyun brifingden sonra başladığında ölçeklerin saati başlar; oyun bittiğinde ölçekler donar */
  olcekBasla() { this.olcekT0 = Date.now(); this.olcumler.forEach(O => { O.son = 0; }); }
  olcekBitir() { if (this.olcekSon === null) { this.olcekZaman(); this.olcekSon = Date.now() - this.olcekT0; } }
  olcekZaman() {
    const z = this.olcekSon !== null ? this.olcekSon : Date.now() - this.olcekT0;
    for (const O of this.olcumler) {
      const T = O.tanim, hiz = O.durdu ? Number(T.sonra) || 0 : Number(T.dakika) || 0, dt = (z - O.son) / 60000;
      if (dt > 0 && hiz) {
        const once = O.deger;
        O.deger = kis(O.deger + hiz * dt);
        if (O.deger !== once) { const a = O.durdu ? 'zaman_sonra' : 'zaman', k = O.katki[a] || (O.katki[a] = {tur: a, ref: O.durdu ? O.durma || '' : '', deger: 0, n: 0}); k.deger += O.deger - once; k.n = 1; }
      }
      if (dt > 0) O.son = z;
    }
    return z;
  }
  /* Bir olayın (davranış kodu, açılan bilgi, konuşulan konu, uygulanan eylem, incelenen ipucu) ölçeklere etkisi.
     Ölçeği iyi yöne götüren davranış kodlarının etkisi tekrarlandıkça azalır (n. kez 1/n), kötü yöne götürenlerin etkisi azalmaz;
     bilgi, konu, eylem ve ipucu etkisi bir kez uygulanır. Davranış kodu, karakter göstergelerinden yalnızca konuşulan karakterinkileri etkiler. */
  olcekEtki(tur, ref, kid) {
    if (!this.olcumler.length || !ref) return;
    const z = this.olcekZaman();
    for (const O of this.olcumler) {
      if (O.kar && tur === 'kod' && O.kar !== kid) continue;
      const anahtar = tur + ':' + ref;
      let degisti = false;
      for (const e of O.etki) {
        if (e.tur !== tur || e.ref !== ref) continue;
        let d = e.deger;
        if (tur === 'kod') { const n = (O.say[ref] = (O.say[ref] || 0) + 1); if ((d > 0) === (O.tanim.iyi !== 'dusuk')) d = d / n; }
        else if (O.uygulandi.has(anahtar)) continue;
        const once = O.deger;
        O.deger = kis(O.deger + d);
        const k = O.katki[anahtar] || (O.katki[anahtar] = {tur, ref, deger: 0, n: 0});
        k.deger += O.deger - once; k.n++;
        degisti = degisti || O.deger !== once;
      }
      if (tur !== 'kod') O.uygulandi.add(anahtar);
      if (!O.durdu && tur !== 'kod' && O.dur.includes(ref)) { O.durdu = true; O.durma = tur + ':' + ref; degisti = true; }
      if (degisti) O.gecmis.push({zaman: z, tur: this.kayit.length, deger: Math.round(O.deger * 10) / 10});
    }
  }
  /* Etkileşim akışının bir ölçeği ya da göstergeyi doğrudan değiştirmesi (ref: "karakter:gösterge" ya da "olay:ölçek") */
  olcumBul(ref) { return this.olcumler.find(O => O.ref === ref) || null; }
  olcumDeger(ref) { const O = this.olcumBul(ref); if (!O) return null; this.olcekZaman(); return O.deger; }
  olcumDegistir(ref, fark, ad = '') {
    const O = this.olcumBul(ref);
    if (!O || !Number(fark)) return 0;
    const z = this.olcekZaman(), once = O.deger;
    O.deger = kis(O.deger + Number(fark));
    const k = O.katki['akis:' + ad] || (O.katki['akis:' + ad] = {tur: 'akis', ref: ad, deger: 0, n: 0});
    k.deger += O.deger - once; k.n++;
    if (O.deger !== once) { O.gecmis.push({zaman: z, tur: this.kayit.length, deger: Math.round(O.deger * 10) / 10}); if (O.kar) this.degisen.add(O.kar); }
    return O.deger - once;
  }
  /* Karakter göstergelerinden biri düzey değiştirdiğinde (yüksek, orta, düşük) görülen davranış: en belirgin değişimin satırı. Sınır çevresinde
     gidip gelen değer yinelenen satır üretmesin diye düzey, sınır üç puan geçildiğinde değişmiş sayılır. */
  gostergeBeden(id) {
    let en = null;
    for (const O of this.gosterge) {
      if (O.kar !== id) continue;
      const y = duzeyOf(O.deger, O.duzey);
      if (y === O.duzey) continue;
      const yon = y > O.duzey ? 'artis' : 'azalis', fark = Math.abs(O.deger - O.gecmis[0].deger);
      O.duzey = y;
      const m = this.sec((O.tanim.beden || {})[yon], O.ref + ':' + yon);
      if (m && (!en || fark > en.fark)) en = {metin: m, fark, ref: O.ref};
    }
    return en;
  }
  /* Göstergelerin başlangıca göre iyileşmesi gizli bilgileri açmayı kolaylaştırır, kötüleşmesi zorlaştırır (sınırlı ölçüde) */
  gostergeEsik(id) {
    if (!id || !this.gosterge.length) return 0;
    const E = VS.GOSTERGE_ESIK || {oran: 0.15, en: 8};
    let x = 0;
    for (const O of this.gosterge) if (O.kar === id && O.tanim.acilma) x += (O.tanim.iyi === 'dusuk' ? O.bas - O.deger : O.deger - O.bas) * E.oran;
    return Math.round(Math.max(-E.en, Math.min(E.en, x)));
  }
  /* Göstergenin hedefine ulaşma oranı (0-1); hedef konmamışsa null */
  hedefOran(O) {
    const h = O.tanim.hedef;
    if (h === null || h === undefined || h === '' || !Number.isFinite(Number(h))) return null;
    const dusuk = O.tanim.iyi === 'dusuk', H = Number(h), son = Math.round(O.deger), yol = dusuk ? O.bas - H : H - O.bas;
    if (dusuk ? son <= H : son >= H) return 1;
    return yol > 0 ? Math.max(0, Math.min(1, (dusuk ? O.bas - O.deger : O.deger - O.bas) / yol)) : 0;
  }
  /* Rapor için ölçekler: başlangıç ve son değer, dilim, seyir ve değere en çok etki eden olaylar */
  gostergeRapor() { return this.olcekRapor(this.gosterge); }
  olcekRapor(liste = this.olcekler) {
    if (!liste.length) return [];
    const z = this.olcekZaman(), s = this.s;
    const ad = (tur, ref) => {
      for (const kar of s.karakterler || []) {
        const l = tur === 'bilgi' ? kar.bilgiler : tur === 'konu' ? kar.konular : tur === 'eylem' ? kar.eylemler : null, x = (l || []).find(y => y.id === ref);
        if (x) return x.baslik || x.ad || ref;
      }
      if (tur === 'ipucu') { const n = this.ipuclari.find(x => x.id === ref); if (n) return n.ad || ref; }
      return ref;
    };
    const etiket = (tur, ref) => {
      if (tur === 'zaman') return this.t('Geçen süre');
      if (tur === 'zaman_sonra') { const [t2, r2] = String(ref).split(':'); return r2 ? this.t('Geçen süre: {0} sonrası', [ad(t2, r2)]) : this.t('Geçen süre'); }
      if (tur === 'kod') return this.t((VS.ETKI[ref] || {}).ad || ref);
      if (tur === 'akis') return ref ? this.t('Etkileşim: {0}', [ref]) : this.t('Etkileşim akışı');
      return this.t({bilgi: 'Açılan bilgi: {0}', konu: 'Konuşulan konu: {0}', eylem: 'Uygulanan eylem: {0}', ipucu: 'İncelenen ipucu: {0}'}[tur] || '{0}', [ad(tur, ref)]);
    };
    return liste.map(O => {
      const T = O.tanim, son = Math.round(O.deger), kar = O.kar && (s.karakterler || []).find(k => k.id === O.kar), oran = this.hedefOran(O),
        g = O.gecmis.concat(O.gecmis[O.gecmis.length - 1].zaman < z ? [{zaman: z, tur: this.kayit.length, deger: Math.round(O.deger * 10) / 10}] : []);
      const katki = Object.values(O.katki).filter(k => Math.abs(k.deger) >= 0.5).map(k => ({tur: k.tur, ref: k.ref, etiket: etiket(k.tur, k.ref), deger: Math.round(k.deger * 10) / 10, n: k.n}))
        .sort((a, b) => Math.abs(b.deger) - Math.abs(a.deger));
      return {id: O.id, ref: O.ref, kar: O.kar, karAd: kar ? kar.ad : '', gtur: O.kar ? T.tur || 'ozel' : '', olcut: O.kar ? T.olcut || ((VS.GOSTERGE || {})[T.tur] || {}).olcut || [] : [], hedef: oran === null ? null : Number(T.hedef), oran, duzey: O.kar ? this.t(duzeyAd(O.deger)) : '', ad: T.ad, cerceve: T.cerceve || '', aciklama: T.aciklama || '', iyi: T.iyi === 'dusuk' ? 'dusuk' : 'yuksek', bas: Math.round(O.gecmis[0].deger), son,
        enAz: Math.round(Math.min(...g.map(x => x.deger))), enCok: Math.round(Math.max(...g.map(x => x.deger))), dilim: VS.olcekDilim(T, O.deger), dilimler: VS.olcekDilimleri(T), ton: VS.olcekTon(T, O.deger),
        gecmis: g, katki, kaynak: (Array.isArray(T.kaynak) ? T.kaynak : String(T.kaynak || '').split(',')).map(x => String(x).trim()).filter(Boolean), sure: z,
        zamanli: !!(Number(T.dakika) || Number(T.sonra))};
    });
  }
  /* Görüşme sırasında gösterilecek karakter göstergeleri: güncel değer, düzey ve başlangıca göre yön */
  gostergeDurum(id) {
    this.olcekZaman();
    return this.gosterge.filter(O => O.kar === id).map(O => {
      const dusuk = O.tanim.iyi === 'dusuk', d = Math.round(O.deger), kotuluk = dusuk ? d : 100 - d;
      return {id: O.id, ref: O.ref, ad: O.tanim.ad, deger: d, bas: Math.round(O.bas), iyi: dusuk ? 'dusuk' : 'yuksek', goster: O.tanim.goster !== false, duzey: this.t(duzeyAd(d)), ton: kotuluk >= 70 ? 'kotu' : kotuluk >= 40 ? 'orta' : 'iyi', siddet: kotuluk, etiket: O.tanim.etiket || ''};
    });
  }
  /* Oyunda gösterilecek ölçekler: güncel değer ve dilim */
  olcekDurum() {
    this.olcekZaman();
    return this.olcekler.map(O => ({id: O.id, ad: O.tanim.ad, deger: Math.round(O.deger), iyi: O.tanim.iyi === 'dusuk' ? 'dusuk' : 'yuksek', goster: !!O.tanim.goster,
      dilim: VS.olcekDilim(O.tanim, O.deger), ton: VS.olcekTon(O.tanim, O.deger)}));
  }
  uslup(id) { return (this.k[id] && this.k[id].ref.uslup) === 'genc' ? 'genc' : 'yetiskin'; }
  t(m, p) { return VS.td ? VS.td(this.dil, m, p) : m; }
  /* Bir alandaki her satır ayrı bir söyleyiş seçeneğidir; seçenekler sırayla kullanılır. id verildiğinde karakterin son turlarda söylediği
     seçenek atlanır. */
  sec(metin, anahtar, id) {
    const l = satirlarOf(metin);
    if (l.length <= 1) return l[0] || '';
    const s = this._sec || (this._sec = {});
    const k = anahtar || l[0];
    const i0 = s[k] === undefined ? this.ilkSira(l.length) : (s[k] + 1) % l.length;
    if (id) for (let j = 0; j < l.length; j++) { const i = (i0 + j) % l.length; if (!this.soyledi(id, l[i])) { s[k] = i; return l[i]; } }
    s[k] = i0;
    return l[i0];
  }
  /* Karakterin söylediği satırlar: aynı satır kısa aralıkla yinelenmez */
  kaydet(id, m) { const D = this.d[id]; if (D && m) D.soylenen[yalin(m)] = this.kayit.length + 1; }
  sonSoylenme(id, m) { const D = this.d[id], x = D && D.soylenen[yalin(m)]; return x === undefined ? -1 : x; }
  soyledi(id, m) { const x = this.sonSoylenme(id, m); return x >= 0 && x > this.kayit.length + 1 - YAKIN_TUR; }
  /* Koşullu söyleyiş: "[b2] ..." satırı yalnızca b2 açıldıktan sonra, "[-b2] ..." satırı b2 açılmadan önce söylenir; koşul metne girmez */
  kosullu(id, l) {
    const D = this.d[id], o = [], kosullu = [];
    for (const x of l) {
      const m = /^\[([^\]]*)\]\s*(.*)$/.exec(x);
      if (!m) { o.push(x); continue; }
      const kos = m[1].split(/[,\s]+/).filter(Boolean);
      if (m[2] && kos.every(k => k[0] === '-' ? !D.acilan[k.slice(1)] : !!D.acilan[k])) kosullu.push(m[2]);
    }
    /* Koşulu sağlanan satırlar görüşmenin o anına özgü olduğu için önce gelir */
    return kosullu.concat(o);
  }
  /* Görüşmenin evresi: hiçbir bilgi açılmadı (once), bazıları açıldı (ara), hepsi açıldı (son) */
  evre(id) {
    const D = this.d[id], l = this.k[id].bilgi;
    if (!l.length) return 'once';
    const n = l.filter(b => D.acilan[b.id]).length;
    return n === 0 ? 'once' : n === l.length ? 'son' : 'ara';
  }
  /* Karakterin şu anda anlatmaya hazır olduğu bilgi: eşiği aşılmış, açılmamış bilgilerden önce ima edilen, sonra eşiği düşük olan */
  teklifAday(id, atif) {
    const D = this.d[id];
    const l = this.k[id].bilgi.filter(b => !D.acilan[b.id] && D.guven >= this.esik(b, atif) && D.gerginlik < 70);
    l.sort((a, b) => (D.ima[b.id] ? 1 : 0) - (D.ima[a.id] ? 1 : 0) || Number(a.esik ?? 50) - Number(b.esik ?? 50));
    return l[0] || null;
  }
  /* Evreye göre tür: güvence ikinci kez ya da bütün bilgiler açıldıktan sonra başka yanıt alır; anlatacak bilgisi kalmayan karakter
     anlatmaya hazır olduğunu sezdirmez, her şeyi anlatmış karakter sonraki adımı konuşmak ister */
  katDuzelt(kat, id) {
    const D = this.d[id], ev = this.evre(id), bilgiVar = this.k[id].bilgi.length > 0;
    if (kat === 'gizlilik' && (D.gizlilikSay > 0 || ev === 'son')) return 'gizlilik_sonra';
    /* Bütün bilgiler anlatıldıysa empatiye karakterin bu evre için yazılmış yanıtı, yoksa orta güvendeki yanıtı verilir */
    if (/^(acik|empati)_2$/.test(kat) && bilgiVar && !this.teklifAday(id, this._atif)) {
      const kt = this.k[id].ref.tepkiler || {};
      return ev === 'son' && (kat === 'acik_2' || kt.empati_son !== undefined) ? kat.replace('_2', '_son') : kat.replace('_2', '_1');
    }
    if ((/^acik_[01]$/.test(kat) || kat === 'devam') && ev === 'son') return 'acik_son';
    return kat;
  }
  banka(kat0, id) {
    const kat = this.katDuzelt(kat0, id);
    this._kat = kat;
    const kt = this.k[id] && this.k[id].ref && this.k[id].ref.tepkiler;
    /* Karaktere özgü tepki genel bankanın önüne geçer; bant eki olmayan anahtar da denenir (empati_1 yoksa empati). Görüş, destek ve duygu
       türlerinde düşük güvenin yanıtı karakterin bantsız satırlarından alınmaz. */
    const kar = k => {
      if (!kt) return [];
      let o = kt[k];
      if (o === undefined) { const g = k === 'selam_konuk' ? 'selam' : k.replace(/_\d$/, ''); if (!(BANT_ALT.has(g) && /_0$/.test(k))) o = kt[g]; }
      return this.kosullu(id, (Array.isArray(o) ? o : String(o == null ? '' : o).split('\n')).map(x => String(x).trim()).filter(Boolean));
    };
    const B = (VS.BANKALAR && VS.BANKALAR[this.dil]) || VS.BANKA;
    const genel = k => { const b = B[k] || VS.BANKA[k]; return b ? (Array.isArray(b) ? b : (b[this.uslup(id)] || b.yetiskin)).map(String).filter(x => x.trim()) : []; };
    let k = kat, a = kar(k), g = genel(k);
    for (let i = 0; i < 4 && !a.length && !g.length && KAT_YEDEK[k]; i++) { k = KAT_YEDEK[k]; a = kar(k); g = genel(k); }
    /* Sıradaki, son turlarda söylenmemiş söyleyiş: önce karakterinkiler, sonra genel bankanınkiler */
    const al = (l, anahtar) => {
      if (!l.length) return '';
      const i0 = this.say[anahtar] ?? this.ilkSira(l.length);
      for (let j = 0; j < l.length; j++) { const m = l[(i0 + j) % l.length]; if (!this.soyledi(id, m)) { this.say[anahtar] = i0 + j + 1; return m; } }
      return '';
    };
    const m = al(a, id + ':' + kat) || al(g, id + ':' + kat + ':g');
    if (m) return m;
    /* Bütün söyleyişler yakın turlarda söylendiyse en uzun süredir söylenmeyen seçilir */
    let en = '', enS = Infinity;
    for (const x of a.concat(g)) { const t = this.sonSoylenme(id, x); if (t < enS) { enS = t; en = x; } }
    return en;
  }
  /* Kaygıyı soran cümleye karakterin kendi duygu satırlarından kaygı bildireni ("Korkuyorum biraz. Kötü bir şey çıkacak diye aklım hep orada.").
     Böyle bir satır yoksa ya da güven düşükse boş döner; karakter o zaman anlatmaya hazır olduğu bir şeyi sezdirir ya da nasıl hissettiğini söyler. */
  kaygiSatiri(id) {
    const kt = this.k[id] && this.k[id].ref && this.k[id].ref.tepkiler, re = KAYGI_SOZ[this.dil], b = this.bant(id);
    if (!kt || !re || b < 1) return '';
    const o = kt['duygu_' + b] !== undefined ? kt['duygu_' + b] : kt.duygu;
    const l = (Array.isArray(o) ? o : String(o == null ? '' : o).split('\n')).map(x => String(x).trim()).filter(Boolean);
    return this.kosullu(id, l).find(x => re.test(x) && !this.soyledi(id, x)) || '';
  }
  ilkSira(n) { return this.karistir && n > 1 ? Math.floor(this.karistir() * n) % n : 0; }
  bant(id) {
    const D = this.d[id];
    if (D.gerginlik >= 65 || D.guven < 35) return 0;
    if (D.guven < 60) return 1;
    return 2;
  }
  ruh(id) {
    const D = this.d[id];
    if (!D || this.tur[id] === 'edilgen') return null;
    /* Belirgin bir gösterge (ör. yüksek kaygı, düşük umut) karakterin durumunu güven ve gerginlikten daha iyi anlatıyorsa adı altında o görünür */
    const g = this.gosterge.filter(O => O.kar === id && O.tanim.goster !== false && O.tanim.etiket).map(O => ({e: O.tanim.etiket, s: O.tanim.iyi === 'dusuk' ? O.deger : 100 - O.deger})).sort((a, b) => b.s - a.s)[0];
    const r = (kod, etiket, ton) => (g && kod !== 'rehber' && g.s >= Math.max(70, D.gerginlik) ? {kod, etiket: g.e, ton: ton === 'iyi' ? 'orta' : ton, gosterge: true} : {kod, etiket: this.t(etiket), ton});
    if (this.tur[id] === 'rehber') return r('rehber', 'Rehber', 'orta');
    if (D.gerginlik >= 65) return r('gergin', 'Gergin', 'kotu');
    if (D.guven < 35) return r('kapali', 'Kapalı', 'kotu');
    if (D.guven < 55) return r('temkinli', 'Temkinli', 'orta');
    if (D.guven < 75) return r('aciliyor', 'Açılmaya başladı', 'iyi');
    return r('rahat', 'Rahat', 'iyi');
  }
  esik(b, atif) {
    let e = Number(b.esik ?? 50);
    const bagli = b.ipucu || [];
    if (bagli.some(i => this.ipucu[i])) e -= 10;
    if (atif && atif.some(a => bagli.includes(a.id))) e -= 10;
    return e - this.gostergeEsik(b._kar);
  }
  tanis(id) {
    const D = this.d[id];
    if (!D || D.tanisti) return [];
    D.tanisti = true;
    const kar = this.k[id].ref, m = this.sec(kar.acilis, id + ':acilis') || this.banka('selam', id);
    this.kaydet(id, m);
    D.kaynak = {tur: 'acilis', sira: this.kayit.length};
    D.sonSatir = m;
    return [{kim: id, metin: m, tur: 'soz'}];
  }
  /* Etkileşim akışının kullandığı yardımcılar */
  duygu(id, dg, dr) {
    const D = this.d[id];
    if (!D) return;
    const g0 = D.guven, r0 = D.gerginlik;
    D.guven = sinirla(D.guven + dg); D.gerginlik = sinirla(D.gerginlik + dr);
    if (D.guven !== g0 || D.gerginlik !== r0) D.gecmis.push({tur: this.kayit.length, guven: D.guven, gerginlik: D.gerginlik});
    this.degisen.add(id);
    this.yay(id, D.guven - g0, D.gerginlik - r0);
  }
  /* Tanık etmenler: bağlı oldukları etmenlerin güven ve gerginlik değişimleri seçilen oranda ve yönde yansır */
  yay(kaynak, dg, dr, derinlik = 0) {
    if ((!dg && !dr) || derinlik > 3) return;
    for (const [tid, K] of Object.entries(this.k)) {
      if (this.tur[tid] !== 'tanik') continue;
      const e = (K.etkilenme || []).find(x => x.kaynak === kaynak);
      if (!e) continue;
      const f = Math.max(0, Math.min(100, Number(e.oran) || 0)) / 100 * (e.yon === 'ters' ? -1 : 1);
      const D = this.d[tid], a = dg * f, b = dr * f;
      if (Math.abs(a) < 0.05 && Math.abs(b) < 0.05) continue;
      const g0 = D.guven, r0 = D.gerginlik;
      D.guven = sinirla(D.guven + a); D.gerginlik = sinirla(D.gerginlik + b);
      D.gecmis.push({tur: this.kayit.length, guven: D.guven, gerginlik: D.gerginlik});
      this.degisen.add(tid);
      this.yay(tid, D.guven - g0, D.gerginlik - r0, derinlik + 1);
    }
  }
  degisenAl() { const l = [...this.degisen]; this.degisen.clear(); return l; }
  /* Edilgen etmen: öğrencinin uyguladığı eylem kaydedilir, dönüt verilmez */
  uygula(id, eid) {
    const K = this.k[id], e = K && (K.eylemler || []).find(x => x.id === eid);
    if (!e || this.tur[id] !== 'edilgen') return null;
    const r = {sira: this.eylemKaydi.length + 1, zaman: Date.now() - this.t0, kim: id, eylem: eid, ad: e.ad, tur: e.tur || 'beklenen'};
    this.eylemKaydi.push(r);
    this.olcekEtki('eylem', eid);
    return r;
  }
  /* Nesne eylemi: atölyede tanımlanan nesnenin eylemi uygulanır; dönüt metni ve durum değişimi döner */
  nesneEylem(nid, eid) {
    const n = (this.s.nesneler || []).find(x => x.id === nid), tanim = n && (this.s.ozelNesneler || []).find(o => o.id === n.tip);
    const e = tanim && ((tanim.etkilesim || {}).eylemler || []).find(x => x.id === eid);
    if (!e) return null;
    const r = {sira: this.nesneKaydi.length + 1, zaman: Date.now() - this.t0, nesne: nid, eylem: eid, ad: e.ad};
    this.nesneKaydi.push(r);
    return Object.assign({}, r, {sonuc: e.sonuc || '', durum: e.durum || ''});
  }
  /* Rehber etmen: istendiğinde sıradaki ipucu */
  ipucuIste(id) {
    const R = this.k[id] && this.k[id].rehber, l = (R && R.ipuclari) || [];
    const n = this.ipucuSay[id] || 0, sinir = this.ipucuSiniri(id);
    if (n >= sinir) return null;
    this.ipucuSay[id] = n + 1;
    return {metin: l[n], kalan: sinir - n - 1};
  }
  /* Bilişsel çıraklık yaklaşımında rehberin desteği her yeni denemede bir ipucu azalır; en az bir ipucu kalır */
  ipucuSiniri(id) {
    const R = this.k[id] && this.k[id].rehber, n = ((R && R.ipuclari) || []).length, y = this.s.meta && this.s.meta.yaklasim;
    return y && y.solma ? Math.min(n, Math.max(1, n - (this.deneme || 0))) : n;
  }
  /* Görev listesi (oryantasyon gibi olaylarda) */
  gorevTamam(g, ek = {}) {
    const k = g.kosul || {}, [a, b] = String(k.ref || '').split(':');
    switch (k.tur) {
      case 'konus': return !!(this.d[k.ref] && this.d[k.ref].tanisti);
      case 'konu': return !!(this.d[a] && Object.keys(this.d[a].konuVer).some(x => x.startsWith(b + ':')));
      case 'bilgi': return !!(this.d[a] && this.d[a].acilan[b]);
      case 'ipucu': return !!this.ipucu[k.ref];
      case 'eylem': return this.eylemKaydi.some(r => r.kim === a && r.eylem === b);
      case 'al': return (ek.elde || []).includes(k.ref);
      case 'yardim': return (this.ipucuSay[k.ref] || 0) > 0;
      case 'nesne': return this.nesneKaydi.some(r => r.nesne === a && r.eylem === b);
      case 'gosterge': { const O = this.olcumBul(k.ref); return !!O && this.hedefOran(O) === 1; }
      default: return false;
    }
  }
  gorevler(ek = {}) { return ((this.s.meta && this.s.meta.gorevler) || []).map(g => ({id: g.id, ad: g.ad, tamam: this.gorevTamam(g, ek)})); }
  /* Pedagojik yaklaşım adımları: davranış kodları ve ifadeler öğrencinin sözlerinden, diğerleri görev koşullarıyla izlenir */
  adimEslesme(k) {
    const kim = r => !k.karakter || r.kime === k.karakter;
    if (k.tur === 'davranis') return this.kayit.filter(r => kim(r) && (r.kod || []).includes(k.ref));
    if (k.tur === 'ifade') {
      const c = this.ifadeOn || (this.ifadeOn = {});
      const a = c[k.ref] || (c[k.ref] = anahtarlar(k.ref, this.dil));
      return a.length ? this.kayit.filter(r => kim(r) && !r.eylem && eslestir(kelimeler(r.metin, this.dil), a).n > 0) : [];
    }
    return null;
  }
  hedefOlc(k) {
    const esik = Number(k.esik) || 0;
    let deger = 0;
    if (k.ref === 'yansitma') deger = this.kayit.filter(r => (r.kod || []).includes('empati')).length;
    else if (k.ref === 'bilgi') {
      let top = 0, acik = 0;
      for (const id of Object.keys(this.k)) if (this.tur[id] === 'muhatap') { top += this.k[id].bilgi.length; acik += this.k[id].bilgi.filter(b => this.d[id].acilan[b.id]).length; }
      deger = top ? Math.round(acik * 100 / top) : 0;
    } else {
      const a = this.kayit.filter(r => (r.kod || []).includes('acik_soru')).length, b = this.kayit.filter(r => (r.kod || []).includes('kapali_soru')).length;
      deger = a + b ? Math.round(a * 100 / (a + b)) : 0;
    }
    return {olcut: k.ref || 'acik_oran', esik, deger, tamam: deger >= esik, birim: k.ref === 'yansitma' ? '' : '%'};
  }
  adimDurum(a, ek = {}) {
    const k = a.kosul || {}, en = Math.max(1, Number(k.en) || 1);
    if (k.tur === 'hedef') { const h = this.hedefOlc(k); return {tamam: h.tamam, sira: null, hedef: h}; }
    const l = this.adimEslesme(k);
    if (!l) return {tamam: this.gorevTamam({kosul: k}, ek), sira: null};
    const ulasti = l.length >= en;
    return {tamam: k.olumsuz ? !ulasti : ulasti, sayi: l.length, en, sira: ulasti ? l[en - 1].sira : null};
  }
  /* Oyunda gösterilen adımlar: kaçınılması gereken davranışlar listede yer almaz */
  yaklasimAdimlari(ek = {}) {
    const y = this.s.meta && this.s.meta.yaklasim;
    if (!y) return [];
    return (y.adimlar || []).map(a => { const k = a.kosul || {}; return Object.assign({id: a.id, ad: a.ad, olumsuz: !!k.olumsuz, kod: k.tur === 'davranis' ? k.ref : null}, this.adimDurum(a, ek)); });
  }
  yaklasimRapor(ek = {}) {
    const y = this.s.meta && this.s.meta.yaklasim;
    if (!y) return null;
    const adimlar = this.yaklasimAdimlari(ek);
    const r = {id: y.id, ad: y.ad, sirali: !!y.sirali, adimlar, ters: [], hedef: null, solma: !!y.solma, deneme: (this.deneme || 0) + 1};
    const h = adimlar.find(a => a.hedef);
    if (h) r.hedef = h.hedef;
    if (y.sirali) {
      const l = adimlar.filter(a => !a.olumsuz && a.sira != null);
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (l[j].sira < l[i].sira) r.ters.push({once: l[j].ad, sonra: l[i].ad});
      r.uyum = l.length > 1 ? Math.round(100 - r.ters.length * 100 / (l.length * (l.length - 1) / 2)) : null;
      r.dizi = l.slice().sort((x, z) => x.sira - z.sira).map(x => x.ad);
    }
    const olumlu = adimlar.filter(a => !a.olumsuz && !a.hedef);
    r.oran = olumlu.length ? Math.round(olumlu.filter(a => a.tamam).length * 100 / olumlu.length) : null;
    return r;
  }
  esikDegistir(id, bid, fark) { const b = this.k[id] && this.k[id].bilgi.find(x => x.id === bid); if (b) b.esik = Math.max(0, Math.min(100, Number(b.esik ?? 50) + Number(fark || 0))); }
  bilgiAc(id, bid) {
    const D = this.d[id], b = this.k[id] && this.k[id].bilgi.find(x => x.id === bid);
    if (!D || !b || D.acilan[bid]) return null;
    D.acilan[bid] = this.kayit.length + 1;
    this.olcekEtki('bilgi', bid);
    return {kim: id, metin: this.sec(b.acilis, b.id + ':acilis'), tur: 'soz'};
  }
  ipucuEkle(n) {
    if (!n || !n.ipucu) return;
    const i = this.ipuclari.findIndex(x => x.id === n.id), y = {id: n.id, ad: n.ipucu.baslik || n.ad || (VS.tur(n.tip) || {}).ad, _k: anahtarlar(n.ipucu.anahtar || n.ipucu.baslik || '', this.dil)};
    if (i >= 0) this.ipuclari[i] = y; else this.ipuclari.push(y);
  }
  ipucuBul(nid) {
    if (this.ipucu[nid]) return false;
    this.ipucu[nid] = {zaman: Date.now() - this.t0};
    this.olcekEtki('ipucu', nid);
    return true;
  }
  /* Öğrenci karakterle ilgili bir nesneyle ilgilendiğinde (etkileşim tanımlanmamış olsa da) karakter bunu fark eder; nesne açılmamış bir
     bilgisiyle ilgiliyse ve güveni yeterince yakınsa bilgiyi sezdiren sözünü söyler */
  farkEt(id, ad, bid) {
    const D = this.d[id], m = D && this.banka('fark', id);
    if (!m) return [];
    const sat = [{kim: id, metin: m.split('{n}').join(ad), tur: 'beden'}];
    const b = bid && this.k[id].bilgi.find(x => x.id === bid);
    if (b && D.tanisti && String(b.ima || '').trim() && !D.acilan[b.id] && !D.ima[b.id] && D.guven >= this.esik(b, []) - 25) {
      const s = this.sec(b.ima, b.id + ':ima', id);
      sat.push({kim: id, metin: s, tur: 'soz'}); this.kaydet(id, s); D.ima[b.id] = true;
      D.kaynak = {tur: 'bilgi', id: b.id, adim: 'ima', sira: this.kayit.length}; D.sonSatir = s;
    }
    return sat;
  }
  imaBul(id, atif) {
    const D = this.d[id];
    return this.k[id].bilgi.find(b => b.ima && !D.acilan[b.id] && !D.ima[b.id] && D.guven >= this.esik(b, atif) - 20);
  }
  /* Karakterin hazır cümleleri: benzerlik vektörleri ve iletişim kodları bir kez hesaplanır */
  hazirlar(id) {
    const K = this.k[id];
    if (!K.hazir) K.hazir = (Array.isArray(K.ref.cumleler) ? K.ref.cumleler : []).filter(s => s && String(s.metin || '').trim()).map(s => {
      const kd = kodla(s.metin, this.ctx).kod;
      return {s, v: VS.dil.vektor(s.metin, this.dil), kod: kd.filter(k => HAZIR_KOD.has(k)), kotu: kd.filter(k => KOTU_KOD.has(k))};
    });
    return K.hazir;
  }
  /* Karakterin her konusunun ve bilgisinin sözcük profili. a: anahtar sözcükler; b: o hedefi soran hazır ve örnek cümleler, bilginin başlığı,
     hedefe bağlı görevler ve çözüm odakları; c: karakterin o konudaki sözleri. Sözcük birimi köktür, boşluksuz yazılan dillerde karakter ikilisidir. */
  profil(id) {
    const K = this.k[id];
    if (K.profil) return K.profil;
    const m = this.s.meta || {}, kok = l => new Set(l.filter(Boolean).flatMap(x => [...VS.dil.vektor(x, this.dil).kok]));
    const bagli = (l, x) => [].concat(l || []).some(r => { const p = String(r).split(':'); return p.length > 1 ? p[0] === id && p[1] === x : p[0] === x; });
    const hedef = (x, tur) => {
      const H = this.hazirlar(id).filter(h => !h.s.olumsuz && h.s[tur] === x.id);
      const gorev = (Array.isArray(m.gorevler) ? m.gorevler : []).filter(g => g && g.kosul && g.kosul.tur === tur && bagli(g.kosul.ref, x.id)).map(g => g.ad);
      const odak = (m.cozum && Array.isArray(m.cozum.odaklar) ? m.cozum.odaklar : []).filter(o => o && bagli(o[tur], x.id)).flatMap(o => [o.ad, o.yol]);
      return {tur, id: x.id, x, ad: kok([VS.dil.kalipsiz(String((tur === 'bilgi' ? x.baslik : x.ad) || ''), this.dil)]), k: x._k.flatMap(ifade => ifade.map(v => [v])), v: H.map(h => h.v).concat(x._o), a: kok(Array.isArray(x.anahtar) ? x.anahtar : String(x.anahtar || '').split(',')),
        b: kok([x.baslik, x.ad].concat(H.map(h => h.s.metin), tanimaMetni(x).split('\n'), gorev, odak)), c: kok(tur === 'bilgi' ? [x.acilis, x.devam] : x.tekrarli ? [] : [x.acik, x.temkinli])};
    };
    return (K.profil = K.bilgi.map(b => hedef(b, 'bilgi')).concat(K.konu.map(k => hedef(k, 'konu'))));
  }
  /* Konu ve bilgilerin yazılan cümleye uygunluğa göre sıralanması. Birçok konuda geçen sözcük ("ders", "kayıt") az, yalnızca bir konuda ya da
     bilgide geçen sözcük ("kesinleş") çok ağırlık taşır. Hedefi soran en yakın hazır ya da örnek cümlenin benzerliği ve anahtar ifadenin
     cümlede geçmesi (birden çok sözcüklü ifadede biraz daha fazla) puana eklenir. soru: karakterin kendi sözleri dışındaki kaynakların puanı */
  uygunluk(id, tk) {
    const P = VS.dil ? this.profil(id) : [], N = P.length;
    if (!N) return [];
    tk = VS.dil.kalipsiz(tk.join(' '), this.dil).split(' ').filter(Boolean);
    const V = VS.dil.vektor(tk.join(' '), this.dil);
    const L = P.map(p => { const b = p.v.reduce((e, v) => Math.max(e, VS.dil.cumleBenzerlik(V, v)), 0); return {tur: p.tur, id: p.id, x: p.x, puan: b, soru: b, say: p.v.length, kapsam: 0, ic: 0, ag: 0, benzer: b, ozel: 0}; });
    /* Türkçede çekimin kökte yaptığı değişiklikler: ünsüz yumuşaması ("kitap", "kitabı"), sonu çözülemeyen ekler ("getirilen", "getirirsem")
       ve kısa köke gelen yapım eki ("üye", "üyelik") aynı sözcük sayılır */
    const tr = this.dil === 'tr', sert = x => (tr && x.length >= 4 ? x.replace(/b$/, 'p').replace(/d$/, 't').replace(/g$/, 'k') : x);
    const ortak = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
    const ayni = (k, m) => { const a = sert(k), b = sert(m); if (a.startsWith(b) || b.startsWith(a)) return true; const n = tr ? ortak(k, m) : 0; return n >= 6 && n >= 0.6 * Math.min(k.length, m.length); };
    const var_ = (k, s) => { if (s.has(k)) return true; for (const m of s) if (k.length >= 4 ? m.length >= 4 && ayni(k, m) : tr && k.length === 3 && m.startsWith(k) && TR_YAPIM.test(m.slice(3))) return true; return false; };
    /* Türkçede kök bulma bir sözcüğü anahtar sözcükten kısa bir biçime indirebilir ("onayı" → "ona"); sözcüğün kendisi de karşılaştırılır.
       İki harfli anahtar sözcükler ("aç", "iş", "ev") kök kümesine girmez; cümlede geçiyorlarsa ayrıca eklenir. */
    const birim = new Map([...V.kok].map(k => [k, [k]]));
    for (const s of tk.map(sade)) {
      if (CJK.test(s) || VS.dil.dolguTum.has(s)) continue;
      const k = VS.dil.kok(s, this.dil), b = birim.get(k);
      if (b) { if (this.dil === 'tr') b.push(s); } else if (s.length === 2 && P.some(p => eslestir([s], p.k).n)) birim.set(s, [s]);
    }
    for (const [k, s] of birim) {
      const w = P.map(p => (var_(k, p.a) || eslestir(s, p.k).n ? 1 : var_(k, p.b) ? 0.8 : var_(k, p.c) ? 0.5 : 0)), df = w.reduce((x, y) => x + y, 0);
      if (df) { const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5)); w.forEach((x, i) => { L[i].puan += x * idf; if (x) { L[i].ic += 1 / birim.size; L[i].ag += x; } if (x > 0.5) { L[i].soru += x * idf; L[i].kapsam += 1 / birim.size; L[i].ozel = Math.max(L[i].ozel, x / df); } }); }
    }
    /* Adın içerik köklerinin hepsi (boşluksuz yazılan dillerde büyük bölümü) cümlede geçiyorsa hedef adıyla anılmıştır */
    P.forEach((p, i) => { const l = [...p.ad]; if (l.length && l.some(k => CJK.test(k) || k.length > 3)) { const n = l.filter(k => var_(k, V.kok)).length; L[i].adli = CJK.test(l[0]) ? n >= Math.max(1, l.length * 0.7) : n === l.length; } });
    P.forEach((p, i) => { const u = p.x._k.reduce((e, ifade) => (ifade.length > e && eslestir(tk, [ifade]).n ? ifade.length : e), 0); if (u) { const ek = 0.8 + 0.6 * (u - 1); L[i].puan += ek; L[i].soru += ek; } });
    return L.sort((x, y) => y.puan - x.puan);
  }
  /* Serbest yazılan cümleye en çok benzeyen hazır cümle: koşulu sağlanmamış cümleler (henüz açılmamış bilgiye dayanan özet ve
     planlar, selamlaşmadan sonra selam) aday olmaz. Olumsuz hazır cümleler ayrıca aranır; yalnızca davranış kodları için kullanılır. */
  hazirBul(id, metin) {
    const K = this.k[id], D = this.d[id], kar = K && K.ref, sonuc = {en: null, olumsuz: null};
    if (!VS.dil || !kar || !Array.isArray(kar.cumleler) || !kar.cumleler.length) return sonuc;
    const v = VS.dil.vektor(metin, this.dil);
    if (!v.kok.size && !v.uc.size) return sonuc;
    for (const h of this.hazirlar(id)) {
      const s = h.s;
      if (s.olumsuz) {
        if (!h.kotu.length) continue;
        const p = VS.dil.cumleBenzerlik(v, h.v);
        if (!sonuc.olumsuz || p > sonuc.olumsuz.puan) sonuc.olumsuz = {s, puan: p, kotu: h.kotu};
        continue;
      }
      if (VS.cumleSonra(s).some(x => !D.acilan[x])) continue;
      if (s.tur === 'selam' && D.selam) continue;
      const p = VS.dil.cumleBenzerlik(v, h.v);
      if (!sonuc.en || p > sonuc.en.puan) sonuc.en = {s, puan: p, kod: h.kod};
    }
    return sonuc;
  }
  /* Yazılan cümlenin eşleştirilmesi (yan etkisiz): davranış kodları, ipucu atıfları, hedeflenen bilgi ya da konu ve eşleşmenin yolu.
     yol: 'anahtar' (anahtar sözcük), 'hazir' (hazır cümleye benzerlik), 'benzerlik' (örnek soruya benzerlik), 'niyet' (seçilen hazır cümle ya da dil modeli) */
  cozumle(id, metin, niyet, yorum) {
    const K = this.k[id], D = this.d[id], kar = K.ref;
    const c = kodla(metin, this.ctx);
    const kod = new Set(c.kod);
    /* Meslektaş karakterler (hekim, hemşire, öğretim üyesi) teknik terimlere olumsuz tepki vermez */
    if (kar.meslektas) kod.delete('jargon');
    const atif = this.ipuclari.filter(ip => this.ipucu[ip.id] && eslestir(c.tk, ip._k).n);
    /* Kendini tanıtma cümlesindeki rol adı ("Soy estudiante de medicina") bir konunun ya da bilginin anahtar sözcüğüyle eşleşmez */
    const R = this.ctx.rolYalin, rolsuz = l => (kod.has('selam') && R && R.length ? l.filter(x => CJK.test(x) || !eslestir([x], R).n) : l);
    /* Görüşmeyi açan genel soru ("Bugün sizi buraya getiren nedir?") ve görüşmenin başındaki davet ("Size nasıl yardımcı olabilirim?"): kalıbın
       kendi sözcükleri eşleştirmeye girmez; geriye başka bir konunun sözcüğü kalmıyorsa karakter ilk konusunu anlatır */
    const gelis = !niyet && K.konu.length ? c.gelis || (c.gelisAc && !Object.keys(D.konuVer).length && !Object.keys(D.acilan).length ? c.gelisAc : null) : null;
    const tkE = rolsuz(gelis ? c.n.split(gelis).join(' ').replace(/\?/g, ' ').split(' ').filter(x => x.length > 2 || CJK.test(x)) : c.tk);

    /* Anahtar sözcükle eşleşen bütün konu ve bilgiler, belirsizlik ölçümü için aday olarak tutulur */
    const adaylar = [];
    let bilgi = null, bp = 0;
    for (const b of K.bilgi) {
      const m = eslestir(tkE, b._k);
      if (m.puan) adaylar.push({tur: 'bilgi', id: b.id, puan: m.puan});
      if (m.puan > bp || (m.puan && m.puan === bp && Number(b.esik) < Number(bilgi.esik))) { bilgi = b; bp = m.puan; }
    }
    let konu = null, kp = 0;
    for (const t of K.konu) { const m = eslestir(tkE, t._k); if (m.puan) adaylar.push({tur: 'konu', id: t.id, puan: m.puan}); if (m.puan > kp) { konu = t; kp = m.puan; } }
    if (gelis && !bilgi && !konu) { konu = K.konu[0]; kp = 1; }
    let yol = bilgi || konu ? 'anahtar' : '';
    /* Serbest yazılan cümle karakterin olaya özgü hazır cümlelerinden birine yeterince benziyorsa o cümlenin amacıyla işlenir.
       Anahtar sözcük henüz açılmamış bir bilgiyle ya da konuşulmamış bir konuyla eşleştiğinde bu eşleşmenin önüne yalnızca çok yakın
       bir benzerlik geçer; açılmış bir bilgiye ya da konuşulmuş bir konuya değinen cümle (özet, onay, plan) düşük eşikle eşleşir. */
    /* Kısa onay ya da dinleme işareti: başka bir davranış kodu, konu, bilgi ya da ipucu atfı yoksa karakter konuşmayı sürdürür.
       İşaretin yanında yalnızca karakterin adı ya da adının bir parçası kalabilir ("Evet Burak", "好的，王医生"). */
    const dn = c.dinleme, PK = PAKET[this.dil] || PAKET.tr, adN = PK.norm(kar.ad || '');
    const adUygun = dn && dn.kalan.every(x => (dn.bitisik ? adN.replace(/\s/g, '').includes(x) : adN.split(' ').includes(x)));
    /* Yalnızca dinleme işaretlerinden oluşan ifadede anahtar sözcüklerin yazım toleransıyla bir konuya ya da bilgiye denk gelmesi
       (ör. "verstehe" ile "versuch") yok sayılır */
    const kisa = !!(dn && adUygun && !niyet && !atif.length && !gelis && c.kod.every(k => k === 'kapali_soru') && (!dn.kalan.length || (!bilgi && !konu)));
    if (kisa) { kod.delete('kapali_soru'); bilgi = null; konu = null; }
    /* Hedef, eşleşen anahtar sözcüklerin sayısıyla değil cümlenin konulara ve bilgilere uygunluğuyla seçilir: "Ders kaydı nasıl kesinleşiyor?"
       sorusu genel "ders kaydı" konusuna değil, kaydın kesinleşmesiyle ilgili bilgiye bağlanır. Anahtar sözcüğü cümlede geçmeyen bir hedef
       yalnızca soru kaynaklarına göre belirgin biçimde daha uygunsa seçilir; karakterin kendi sözlerinin yinelenmesi hedefi değiştirmez. */
    const uygun = niyet || kisa ? [] : this.uygunluk(id, tkE), aday = u => adaylar.some(a => a.tur === u.tur && a.id === u.id);
    const hedefle = e => {
      const k = e.tur === 'konu' ? e : uygun.find(u => u.tur === 'konu' && aday(u));
      konu = k ? k.x : null; kp = k ? Math.min(k.puan, e.puan) : 0;
      bilgi = e.tur === 'bilgi' ? e.x : null; bp = bilgi ? e.puan : 0;
    };
    if (uygun.length && !kisa) {
      /* Görüş, duygu ya da kaygı sorusu, karakterin açık uçlu yanıtına bırakılır; yalnızca anahtar sözcüğü geçen hedefe bağlanır */
      const acikUclu = !!(c.gorus || c.duyguSor || c.kaygi || c.baska);
      const a = uygun.find(aday), adli = acikUclu ? null : uygun.find(u => u.adli);
      if (a && a.puan > 0) hedefle(uygun.find(u => u === a || u.soru >= a.puan + UYGUN_FARK));
      /* Konunun ya da bilginin adı cümlede geçiyorsa, adı anahtar sözcükleri arasında bulunmasa da hedef odur ("Alışkanlıklarınız nasıl?") */
      else if (adli) { const h = uygun.find(u => u === adli || u.soru >= adli.soru + UYGUN_FARK); hedefle(h); yol = h === adli ? 'anahtar' : 'yakin'; }
      /* Anahtar sözcük ve ad geçmediğinde sorunun sözcükleri tek bir hedefe belirgin biçimde uyuyorsa o hedef seçilir; bu eşleşme kesin sayılmaz */
      else if (!adaylar.length && !gelis && !acikUclu && c.soru !== false && uygun[0].soru >= YAKIN_EN_AZ && uygun[0].kapsam >= YAKIN_KAPSAM && uygun[0].soru - (uygun[1] ? Math.max(...uygun.slice(1).map(u => u.soru)) : 0) >= YAKIN_FARK) { hedefle(uygun[0]); yol = 'yakin'; }
      /* Örnek sorusu bulunmayan ya da az olan hedefte (yalnızca başlığı ve yanıtı yazılmış konu) karakterin o konudaki sözleri de kanıt sayılır */
      else if (!adaylar.length && !gelis && !acikUclu && c.soru !== false) {
        const u = uygun[0], S = u.say < 1 ? YANIT_KANIT.yok : u.say < 3 ? YANIT_KANIT.az : null;
        if (S && u.ag >= S[0] && u.ic >= S[1] && u.puan - (uygun[1] ? uygun[1].puan : 0) >= S[2]) { hedefle(u); yol = 'yakin'; }
      }
    }
    let hazir = null;
    if (!niyet && !kisa) {
      const a = this.hazirBul(id, metin);
      const yeniHedef = (bilgi && !D.acilan[bilgi.id]) || (konu && !Object.keys(D.konuVer).some(k => k.startsWith(konu.id + ':')));
      /* Selamlaşma, gizlilik güvencesi ve kapanış genellikle kalıplarından tanınır; bunlara benzetme yalnızca çok yakın cümlede yapılır */
      /* Görüş, duygu sorma, destek, öneri ya da "başka bir şey" daveti sözlükten tanındıysa da yalnızca çok yakın cümleye benzetilir */
      const eylemVar = !!(c.gorus || c.duyguSor || c.kaygi || c.baska || c.oneri || kod.has('destek'));
      const guclu = yeniHedef || eylemVar || (a.en && ['selam', 'gizlilik', 'kapanis'].includes(a.en.s.tur));
      if (a.en && a.en.puan >= (guclu ? HAZIR_ESIK.yuksek : HAZIR_ESIK.dusuk)) {
        hazir = a.en;
        /* Karşılama, güvence ya da kapanış cümlesine benzeyen ifade yeni bir konuya ya da bilgiye de değiniyorsa ("Merhaba, ben ...;
           neler olduğunu anlatır mısınız?") amacı anahtar sözcüklerden belirlenir; benzeyen cümleden yalnızca iletişim kodları alınır */
        const kalip = ['selam', 'gizlilik', 'kapanis'].includes(a.en.s.tur) && !a.en.s.bilgi && !a.en.s.konu && !a.en.s.ipucu;
        /* Hazır cümlenin neredeyse aynısı yazıldıysa cümlenin amacı korunur */
        if (!(kalip && yeniHedef) || a.en.puan >= 0.8) niyet = VS.cumleNiyeti(a.en.s);
        /* Benzeyen hazır cümlenin hedefinden belirgin biçimde daha uygun bir hedef varsa cümle o hedefe bağlanır */
        const hz = niyet && a.en.puan < 0.8 && (niyet.bilgi || niyet.konu) ? uygun.find(u => u.tur === (niyet.bilgi ? 'bilgi' : 'konu') && u.id === (niyet.bilgi || niyet.konu)) : null;
        if (hz && uygun[0].puan >= hz.puan + UYGUN_FARK) { hazir = null; niyet = null; hedefle(uygun[0]); yol = 'anahtar'; }
      }
      /* Olumsuz bir hazır cümleye çok benzeyen ifade, o cümlenin olumsuz davranış kodunu taşır */
      /* Tek ya da iki sözcüklük ifade ("Pourquoi ?") ortak sözcüğü yüzünden olumsuz bir hazır cümleye benzemiş sayılmaz */
      const kisaIfade = PK.bitisik ? c.n.replace(/\s/g, '').length < 6 : c.tk.length < 3;
      if (a.olumsuz && !kisaIfade && a.olumsuz.puan >= HAZIR_ESIK.olumsuz && !a.olumsuz.kotu.some(k => kod.has(k))) a.olumsuz.kotu.forEach(k => kod.add(k));
      if (hazir) { c.benzerlik = hazir.puan; hazir.kod.forEach(k => kod.add(k)); yol = 'hazir'; }
    }
    /* Anahtar sözcük tutmadığında, öğretim elemanının yazdığı örnek sorulara benzerlik denenir */
    if (!niyet && !kisa && !bilgi && !konu && VS.dil && c.soru !== false) {
      const vek = VS.dil.vektor(metin, this.dil);
      let eb = 0, ek = 0;
      for (const b of K.bilgi) { const x = b._o.length ? VS.dil.enBenzer(vek, b._o) : 0; if (x > eb) { eb = x; if (x >= 0.5) { bilgi = b; bp = 1; } } }
      for (const t of K.konu) { const x = t._o.length ? VS.dil.enBenzer(vek, t._o) : 0; if (x > ek) { ek = x; if (x >= 0.5) { konu = t; kp = 1; } } }
      if (bilgi && konu) { if (ek > eb) bilgi = null; else konu = null; }
      if (bilgi || konu) { c.benzerlik = Math.max(eb, ek); yol = 'benzerlik'; }
    }
    if (bilgi && konu && kp > bp) bilgi = null;
    /* Hazır cümle seçildiğinde yalnızca hedeflediği bilgi ya da konu ele alınır; hedefi olmayan cümle (selam, empati, özet, plan) başka bir bilgiyi açmaz */
    if (niyet) {
      const nb = niyet.bilgi ? K.bilgi.find(b => b.id === niyet.bilgi) : null, nk = niyet.konu ? K.konu.find(t => t.id === niyet.konu) : null;
      bilgi = nb || null; konu = nb ? null : nk || null;
      if (yol !== 'hazir') yol = 'niyet';
    }
    /* Dil modelinin yorumu: model bir hazır cümleyi seçtiyse o cümlenin iletişim kodları, ayrıca modelin belirlediği iletişim türü eklenir.
       Yalnızca modelin eklediği kodlar ayrıca tutulur; bunların güven ve gerginlik etkisi yarıya iner. */
    const modelKod = new Set();
    if (yorum && Array.isArray(yorum.kod)) for (const k of yorum.kod) if (VS.ETKI[k] && !kod.has(k)) { kod.add(k); modelKod.add(k); }
    return {c, kod, atif, bilgi, konu, bp, kp, hazir, kisa, niyet, yol, adaylar, uygun, modelKod, gelis: !!gelis};
  }
  /* Cümlenin içerik taşıyan sözcükleri: soru, dinleme, rıza, dolgu ve hitap sözcükleri ile karakterin adı çıkarıldıktan sonra kalanlar */
  icerik(id, c) {
    const P = PAKET[this.dil] || PAKET.tr, K = durumKume(this.dil), ad = sade(this.k[id].ref.ad || '');
    if (P.bitisik) {
      let r = c.n.replace(/[\s?]/g, '');
      for (const p of K.ifade) { const q = p.replace(/\s/g, ''); if (q) r = r.split(q).join(''); }
      for (const w of ad.split(/\s+/)) if (w) r = r.split(w).join('');
      r = r.replace(CJK_DOLGU, '');
      return r.length > 1 ? [r] : [];
    }
    const adT = new Set(ad.split(/\s+/));
    return c.tk.map(sade).filter(t => t.length > 1 && !K.tok.has(t) && !adT.has(t) && !(this.dil === 'tr' && MI.test(t)) && !/^\d+$/.test(t));
  }
  /* Öğrencinin içerik sözcükleri karakterin son sözünde geçiyor mu ("İtiraz etmek kolay olmuyor." → "Ne anlamda itiraz?") */
  yanki(id, l) {
    const son = this.d[id].sonSatir || '', P = PAKET[this.dil] || PAKET.tr;
    if (!son || !l.length) return false;
    if (P.bitisik) { const t = sade(son).replace(/\s/g, ''); return l.every(x => { for (let i = 0; i + 2 <= x.length; i++) if (!t.includes(x.slice(i, i + 2))) return false; return true; }); }
    const st = P.norm(son).replace(/\?/g, ' ').split(' ').filter(Boolean).map(sade);
    return l.every(x => st.some(u => { const k = Math.min(5, x.length, u.length); return k >= 4 && x.slice(0, k) === u.slice(0, k); }));
  }
  /* Cümlenin konuşmanın durumuna göre işlevi (yan etkisiz). kaynak: karakterin bir önceki sözünün dayandığı bilgi ya da konu; bekleyen:
     karakterin anlatmaya hazır olduğunu sezdirdiği bilgi; takip: içerik taşımayan ya da karakterin son sözünü yineleyen kısa soru ("Ne gibi?",
     "Neden?", "Nasıl yani?"); razi: anlatmaya izin, güvence ya da kısa onay; ret: geri çevirme; gorus, destek, duygu, oneri: görüş sorma,
     yardım sunma, duygu sorma ve soru biçiminde öneri. Dil modelinin seçtiği iletişim türü de hesaba katılır. */
  durumOku(id, z, yorum) {
    const D = this.d[id], {c, kod} = z, sira = this.kayit.length, P = PAKET[this.dil] || PAKET.tr, K = durumKume(this.dil);
    /* Soru olmayan empati, onaylama ya da özetleme cümlesinde dil modelinin "açıklama isteme", "duygu sorma" ya da "görüş sorma" yorumu
       kullanılmaz ("Anlıyorum seni") */
    const ey0 = (yorum && yorum.eylem) || '', pozitif = kod.has('empati') || kod.has('onay') || kod.has('ozet');
    const ey = ['clarify', 'feelings', 'opinion'].includes(ey0) && !c.soru && pozitif ? '' : ey0;
    const kaynak = D.kaynak && D.kaynak.sira === sira ? D.kaynak : null;
    const bekleyen = D.bekleyen && D.bekleyen.sira === sira && !D.acilan[D.bekleyen.bilgi] ? D.bekleyen : null;
    const ic = this.icerik(id, c), yanki = ic.length > 0 && ic.length <= 3 && this.yanki(id, ic);
    const kisaCumle = P.bitisik ? c.n.replace(/[\s?]/g, '').length <= 24 : c.tk.length <= 9;
    const olumsuz = kod.has('yargi') || kod.has('suclayici_soru');
    const soru = !!c.soru || kod.has('acik_soru') || kod.has('kapali_soru');
    /* Görüş, duygu, destek ve öneri cümleleri karakterin son sözüne yönelen takip sorusu sayılmaz */
    const eylem = !!c.gorus || !!c.duyguSor || !!c.kaygi || kod.has('destek') || !!c.oneri || !!c.baska || ['opinion', 'feelings', 'support'].includes(ey);
    const takip = !olumsuz && kisaCumle && (ey === 'clarify' || (!eylem && (soru || !!c.takip) && (!ic.length || yanki)));
    const nn = P.bitisik ? c.n.replace(/\s/g, '') : ' ' + c.n.replace(/\?/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    const hayir = !!z.kisa && K.ret.some(x => P.bitisik ? nn.includes(x.replace(/\s/g, '')) : nn.includes(' ' + x + ' '));
    const ret = (!!c.ret || hayir) && !kod.has('gizlilik') && !c.razi;
    const razi = !olumsuz && !ret && (ey === 'agree' || ey === 'privacy' || !!c.razi || !!z.kisa || kod.has('gizlilik') || (!c.soru && (kod.has('empati') || kod.has('onay'))) || takip);
    return {kaynak, bekleyen, takip, razi, ret, ic, yanki,
      gorus: !olumsuz && (ey === 'opinion' || !!c.gorus), destek: !olumsuz && (ey === 'support' || kod.has('destek')),
      duygu: !olumsuz && (ey === 'feelings' || !!c.duyguSor), kaygi: !olumsuz && !!c.kaygi, oneri: !olumsuz && !!c.oneri};
  }
  /* Durumdan çıkan hedef (yan etkisiz). kabul: öğrenci karakterin anlatmak istediğine izin verdi, bekleyen bilgi açılır; takip: kısa soru
     karakterin son sözünün bilgisine ya da konusuna bağlanır; sor: öğrenci karşılık vermediyse karakter anlatıp anlatmayacağını sorar.
     Seçilen hazır cümlenin, anahtar sözcüğün ya da dil modelinin gösterdiği başka bir hedef bunların önüne geçer. */
  durumHedef(id, z, ds) {
    const K = this.k[id], D = this.d[id], n = z.niyet, acikHedef = !!(n && (n.bilgi || n.konu)), yanit = !!(n && n.yanit), o = {kabul: null, takip: null, sor: false};
    const bk = ds.bekleyen ? K.bilgi.find(b => b.id === ds.bekleyen.bilgi) : null;
    /* İçerik sözcüğü taşımayan izin ("Sí, cuénteme") yazılan cümlenin bir hazır cümleye ya da anahtar sözcüğe zayıf benzerliğinden önce gelir;
       öğrencinin seçtiği hazır cümlenin hedefi ise izinden önce gelir */
    const salt = !ds.ic.length && z.yol !== 'niyet';
    if (bk && ds.razi && !yanit && (salt || (!(z.bilgi && z.bilgi !== bk) && !z.konu && !(acikHedef && n.bilgi !== bk.id)))) { o.kabul = bk; return o; }
    const kn = ds.kaynak;
    if (kn && (kn.tur === 'bilgi' || kn.tur === 'konu') && !acikHedef && !yanit) {
      const x = kn.tur === 'bilgi' ? K.bilgi.find(b => b.id === kn.id) : K.konu.find(t => t.id === kn.id);
      /* İçerik sözcüğü taşımayan takip sorusu ("Warum?") başka bir bilgiye soru sözcüğüyle değinse de karakterin son sözüne bağlanır */
      const bos = !ds.ic.length;
      const ayni = x && (bos || (kn.tur === 'bilgi' ? (!z.bilgi || z.bilgi === x) && !z.konu : (!z.konu || z.konu === x) && !z.bilgi));
      if (ayni && ds.takip) o.takip = {tur: kn.tur, x, adim: kn.adim};
      /* Kısa dinleme işareti ("Hı hı", "Evet") henüz açılmamış bir bilgiye değinen sözden sonra, güven yeterliyse karakteri o bilgiyi anlatmaya yöneltir */
      else if (ayni && z.kisa && kn.tur === 'bilgi' && !D.acilan[x.id] && D.guven >= this.esik(x, z.atif) - 5 && D.gerginlik < 70) o.takip = {tur: 'bilgi', x, adim: kn.adim, kisa: true};
    }
    if (!o.takip && bk && !ds.razi && !ds.ret && !z.bilgi && !z.konu && !acikHedef && !yanit && !(ds.bekleyen.sor > 0) && !ds.gorus && !ds.duygu && !ds.kaygi && !ds.destek && !ds.oneri) o.sor = true;
    return o;
  }
  /* Motorun yazılan cümleyi ne ölçüde tanıdığı (yan etkisiz). Dil modeli desteği "motor emin olmadığında" kipinde yalnızca emin olunmayan
     cümlelerde istenir. neden: 'eslesmedi' (konu, bilgi ya da iletişim türü bulunamadı), 'hedefsiz_soru' (soru bir konuya ya da bilgiye
     bağlanamadı), 'zayif' (yalnızca düşük benzerlikle eşleşti), 'belirsiz' (iki hedef birbirine yakın ölçüde uygun), 'bildirim' (soru olmayan
     cümle yalnızca anahtar sözcükle bir konuya ya da bilgiye bağlandı) */
  tani(id, metin) {
    if (!this.k[id] || this.tur[id] !== 'muhatap') return {emin: true, neden: '', kod: [], hedef: '', kesin: false};
    const z = this.cozumle(id, metin, null, null), {c, kod} = z, D = this.d[id], hn = z.bilgi || z.konu;
    this._atif = z.atif;
    /* kesin: ifade öğretim elemanının yazdığı bir hazır cümleye çok benziyor; bu eşleşme dil modelinin yorumundan önce gelir */
    const kesin = !!z.hazir && z.hazir.puan >= 0.5;
    const S = (emin, neden) => ({emin, neden, kod: [...kod], hedef: hn ? hn.id : '', kesin});
    if (z.kisa) return S(true, 'kisa');
    if (!(YAZI[this.dil] || YAZI.latin).test(String(metin || ''))) return S(true, 'yazi');
    if (c.n && c.n === D.son) return S(true, 'tekrar');
    const hedef = z.bilgi || z.konu, soru = !!c.soru || kod.has('acik_soru') || kod.has('kapali_soru');
    /* Yargı, suçlayıcı soru, birden çok soru ve kapanış motorun yanıtını kendi başına belirler */
    if (kod.has('yargi') || (kod.has('suclayici_soru') && !z.bilgi) || (kod.has('coklu_soru') && !hedef) || (kod.has('kapanis') && !soru)) return S(true, 'kod');
    /* Karakterin son sözüne yönelen takip sorusu ve karakterin anlatmak istediğine verilen izin konuşmanın durumundan anlaşılır */
    const ds = this.durumOku(id, z, null), dh = this.durumHedef(id, z, ds);
    if (dh.kabul || dh.takip) return S(true, 'surdurme');
    /* Görüş ve duygu sorma, destek ve soru biçiminde öneri: başka bir içerik sözcüğü taşımayan cümlede tür sözlükten tanınır */
    if ((ds.gorus || ds.duygu || ds.destek || ds.oneri || ds.kaygi) && !hedef && ds.ic.length <= 1) return S(true, 'eylem');
    if (ds.razi && !ds.ic.length && !c.soru && !kod.size && !hedef) return S(true, 'kisa');
    if (z.yol === 'hazir' || z.yol === 'niyet') return z.hazir && z.hazir.puan < 0.45 ? S(false, 'zayif') : S(true, 'hazir');
    if (z.yol === 'yakin') return S(false, 'zayif');
    if (z.yol === 'benzerlik') return (c.benzerlik || 0) >= 0.62 ? S(true, 'benzerlik') : S(false, 'zayif');
    /* Soru olmayan bir cümlenin (öneri, plan, yansıtma, değerlendirme) anahtar sözcükle bir konuya ya da bilgiye bağlanması çoğu zaman
       cümlenin amacını karşılamaz */
    if (z.gelis && z.yol === 'anahtar') return S(true, 'gelis');
    if (z.yol === 'anahtar' && !soru) return S(false, 'bildirim');
    if (z.yol === 'anahtar') { const [u, u2] = z.uygun; return u2 && (u.puan - u2.puan < UYGUN_YAKIN || (u.ozel < UYGUN_OZEL && u.benzer < 0.62 && !u.adli)) ? S(false, 'belirsiz') : S(true, 'anahtar'); }
    if (soru) return S(false, 'hedefsiz_soru');
    if (['selam', 'gizlilik', 'izin', 'empati', 'onay', 'ozet', 'tavsiye', 'jargon', 'kapanis'].some(k => kod.has(k))) return S(true, 'iletisim');
    return c.tk.filter(x => x.length >= 2).length >= 2 ? S(false, 'eslesmedi') : S(true, 'kisa_ifade');
  }
  /* Hazır cümlenin iletişim kodları (dil modeli bir hazır cümleyi seçtiğinde o cümlenin kodları ifadeye eklenir) */
  cumleKodlari(s) {
    const kd = kodla(String((s && s.metin) || ''), this.ctx).kod;
    return s && s.olumsuz ? kd.filter(k => KOTU_KOD.has(k)) : kd.filter(k => HAZIR_KOD.has(k));
  }
  /* niyet: olaya özgü hazır cümlenin amacı ({bilgi, konu}); verildiğinde eşleşme anahtar sözcüklere değil bu amaca göre yapılır.
     yorum: dil modelinin yorumu ({kod, hedef, eylem, sure}); kodlar ifadeye eklenir, yorum görüşme kaydına geçer */
  isle(id, metin, niyet, yorum) {
    if (!this.k[id] || this.tur[id] !== 'muhatap') return null;
    const K = this.k[id], D = this.d[id], kar = K.ref, ham = String(metin || '');
    const konuOnce = new Set(Object.keys(D.konuVer).map(k => k.split(':')[0]));
    const g0 = D.guven, r0 = D.gerginlik;
    const z = this.cozumle(id, metin, niyet, yorum);
    const {c, kod, atif, kisa, hazir, modelKod} = z;
    let {bilgi, konu} = z;
    niyet = z.niyet;
    const PK = PAKET[this.dil] || PAKET.tr;
    this._atif = atif;
    /* Konuşmanın durumu: karakterin son sözünün kaynağı, anlatmaya hazır olduğu bilgi ve cümlenin işlevi */
    const ds = this.durumOku(id, z, yorum), dh = this.durumHedef(id, z, ds);

    /* Plan önerisi olarak seçilen hazır cümle, kibar bir soru biçiminde kurulmuş olsa da öneri sayılır */
    if (niyet && niyet.tur === 'plan') { ['acik_soru', 'kapali_soru', 'coklu_soru', 'izin'].forEach(x => kod.delete(x)); kod.add('tavsiye'); }
    /* Haber verme ya da açıklama olarak seçilen hazır cümle öneri sayılmaz */
    if (niyet && niyet.tur === 'aciklama') kod.delete('tavsiye');
    if (kod.has('tavsiye') && D.guven < 50) { kod.delete('tavsiye'); kod.add('erken_tavsiye'); }
    if (kod.has('selam') && D.selam) kod.delete('selam');
    const yeniSelam = kod.has('selam');
    /* Görüşmenin başındaki "geldiğiniz için teşekkürler" bir karşılamadır, vedalaşma sayılmaz */
    if (yeniSelam) kod.delete('kapanis');
    if (kod.has('kapali_soru')) { D.kapaliSeri++; if (D.kapaliSeri >= 3) kod.add('seri_kapali'); }
    else if (c.soru || kod.has('empati') || kod.has('isbirligi')) D.kapaliSeri = 0;
    if (c.n && c.n === D.son) kod.add('tekrar');
    D.son = c.n;
    if (atif.length) kod.add('ipucu_atif');

    const ks = kar.kisilik || {};
    const has = Number(ks.hassasiyet ?? 1), sav = Number(ks.savunma ?? 1);
    const etkiler = [];
    for (const k of VS.KOD_SIRA) {
      if (!kod.has(k)) continue;
      const e = VS.ETKI[k];
      let m = 1;
      if (k === 'yargi' || k === 'suclayici_soru') m = has;
      if (k === 'kapali_soru' || k === 'seri_kapali' || k === 'coklu_soru') m = sav;
      if (modelKod.has(k)) m *= 0.5;
      if (k === 'selam') D.selam = true;
      const g = Math.round(e.g * m), r = Math.round(e.r * m);
      D.guven = sinirla(D.guven + g);
      D.gerginlik = sinirla(D.gerginlik + r);
      etkiler.push({kod: k, g, r, kanit: c.kanit[k] || (k === 'ipucu_atif' ? atif.map(a => a.ad).join(', ') : modelKod.has(k) ? (VS.td ? VS.td(this.dil, 'dil modelinin yorumu') : 'dil modelinin yorumu') : '')});
    }
    const once = (() => { const t = this.d[id]; const gg = t.guven, rr = t.gerginlik; t.guven = g0; t.gerginlik = r0; const b = this.bant(id); t.guven = gg; t.gerginlik = rr; return b; })();

    const sat = [], katlar = [];
    let kaynakYeni = null;
    /* Karakterin sözü; kaynak: sözün dayandığı bilgi ya da konu (bir sonraki takip sorusu buna bağlanır) */
    const soz = (t, kn) => { if (t) { sat.push({kim: id, metin: t, tur: 'soz'}); this.kaydet(id, t); if (kn) kaynakYeni = kn; } };
    const bsoz = (kat, kn) => { const m = this.banka(kat, id); katlar.push(this._kat); soz(m, kn); };
    const bant = () => this.bant(id);
    /* Açılmış bilgiye ya da konuşulmuş konuya değinen destekleyici ifade ve öneri, bilginin yinelenmesiyle değil, ifadenin kendisine verilen yanıtla karşılanır */
    const destek = !c.soru && ['empati', 'onay', 'ozet', 'tavsiye', 'erken_tavsiye'].some(x => kod.has(x));
    /* Özetlenen bilginin henüz söylenmemiş ayrıntısı (devam) varsa karakter özete yanıt verdikten sonra onu da ekler */
    const ozetBilgi = () => {
      if (!kod.has('ozet')) return null;
      for (const x of [bilgi && bilgi.id].concat((niyet && niyet.sonra) || []).filter(Boolean).reverse()) {
        const b = K.bilgi.find(y => y.id === x);
        if (b && D.acilan[b.id] && String(b.devam || '').trim() && !D.devamVer[b.id]) return b;
      }
      return null;
    };
    const devamSoyle = b => { soz(this.sec(b.devam, b.id + ':devam', id), {tur: 'bilgi', id: b.id, adim: 'devam'}); D.devamVer[b.id] = true; };
    const ozetYanit = () => { const b = ozetBilgi(); bsoz('ozet'); if (b) devamSoyle(b); };
    const destekYanit = () => {
      if (kod.has('empati')) bsoz('empati_' + bant());
      else if (kod.has('onay')) bsoz('onay');
      else if (kod.has('ozet')) ozetYanit();
      else bsoz(kod.has('erken_tavsiye') ? 'tavsiye_erken' : 'tavsiye');
    };
    /* Zaman, yer, kişi ya da miktar soran ama bir konuya bağlanamayan soruya ("Bu en son ne zaman oldu?") evet ya da hayır denmez */
    const kapaliKat = c.neSorusu ? 'kapali_ne' : 'kapali';
    const genel = () => bsoz(kod.has('kapali_soru') ? kapaliKat : 'acik_' + bant());
    let acilan = null, eslesme = 'genel', yenidenSor = false;
    const selamYaniti = yeniSelam && !kod.has('yargi');
    /* Hazır cümlenin olaya özgü yanıtı varsa (plan, açıklama, izleyen açık soru) karakter o yanıtı verir; olumsuz bir davranış kodu bu yanıtın önüne geçer */
    const hazirYanit = niyet && niyet.yanit && !['yargi', 'suclayici_soru', 'erken_tavsiye'].some(x => kod.has(x));
    /* Olayın dilinin yazısıyla yazılmamış ifadeyi (ör. Türkçe olayda Kiril yazısı) karakter anlamaz */
    const yabanci = !(YAZI[this.dil] || YAZI.latin).test(ham) && !niyet && !bilgi && !konu;
    const imaSoyle = b => { soz(this.sec(b.ima, b.id + ':ima', id), {tur: 'bilgi', id: b.id, adim: 'ima'}); D.ima[b.id] = true; eslesme = 'ima'; };
    const ac = b => {
      soz(this.sec(b.acilis, b.id + ':acilis', id), {tur: 'bilgi', id: b.id, adim: 'acik'});
      D.acilan[b.id] = this.kayit.length + 1;
      acilan = b.id;
      D.guven = sinirla(D.guven + 3); D.gerginlik = sinirla(D.gerginlik - 3);
      eslesme = 'bilgi';
    };
    /* Güven yetmediğinde karakter bilgiyi saklar: ilk soruda kaçamak yanıt verir; daha önce ima ettiği ya da çekince koyduğu bilgiyi
       inkâr etmez. Sonraki sorularda önce ima eder, sonra çekincesini söyler; ısrar sürerse gerginliği artar. */
    const sakla = (b, kisaMi) => {
      const e = this.esik(b, atif), n = (D.takip[b.id] = (D.takip[b.id] || 0) + 1);
      const kac = String(b.kacamak || '').trim() ? this.sec(b.kacamak, b.id + ':kacamak', id) : '';
      if (!kisaMi && kac && !this.soyledi(id, kac) && !D.cekince[b.id] && !D.ima[b.id]) { soz(kac, {tur: 'bilgi', id: b.id, adim: 'kacamak'}); D.gerginlik = sinirla(D.gerginlik + 2); eslesme = 'kacamak'; return; }
      if (String(b.ima || '').trim() && !D.ima[b.id] && D.guven >= e - 20) { imaSoyle(b); return; }
      if (!kisaMi && n >= 3) { bsoz('israr', {tur: 'bilgi', id: b.id, adim: 'israr'}); D.gerginlik = sinirla(D.gerginlik + 3); eslesme = 'israr'; return; }
      D.cekince[b.id] = true;
      bsoz('cekince', {tur: 'bilgi', id: b.id, adim: 'cekince'});
      eslesme = 'cekince';
    };
    /* Konuşmayı sürdürme: önce henüz değinilmemiş bir kaygıya ima, sonra güven düzeyine uygun bir sürdürme (iki kez), sonra söz
       öğrenciye bırakılır; art arda üçüncü kısa onayda da söz öğrenciye bırakılır */
    const surdur = ardisik => {
      const ima = ardisik < 3 ? this.imaBul(id, atif) : null;
      if (ima) { imaSoyle(ima); return 'ima'; }
      D.surdur = (D.surdur || 0) + 1;
      bsoz(ardisik >= 3 || D.surdur > 2 ? 'devam' : 'acik_' + bant());
      return 'devam';
    };
    /* Takip sorusu karakterin son sözünün bilgisine ya da konusuna bağlanır ve konuşma o noktada derinleşir. Karakterin kendi değindiği
       bilginin sorulması açılma eşiğini beş puan düşürür. Bilgi ya da konu tükendiyse karakter aklındaki başka bir kaygıya değinir; o da
       yoksa söyleyeceklerinin bu kadar olduğunu belirtir. */
    const takipYanit = h => {
      if (h.tur === 'bilgi') {
        const b = h.x;
        if (!D.acilan[b.id]) {
          if (D.guven >= this.esik(b, atif) - 5 && D.gerginlik < 70 && !kod.has('suclayici_soru')) ac(b);
          else sakla(b, h.kisa);
          return;
        }
        if (String(b.devam || '').trim() && !D.devamVer[b.id]) { devamSoyle(b); eslesme = 'bilgi_devam'; return; }
      } else {
        const t = h.x, acKey = t.id + ':acik';
        if (String(t.acik || '').trim() && !D.konuVer[acKey] && D.guven >= 35 && D.gerginlik < 70) {
          D.konuVer[acKey] = 1;
          soz(sozKoy(this.sec(t.acik, acKey, id), ham, kar.ad, this.dil), {tur: 'konu', id: t.id, adim: 'acik'});
          eslesme = 'konu';
          return;
        }
        const ver = D.konuVer[acKey] ? 'acik' : 'temkinli', yeni = satirlarOf(t[ver]).find(x => this.sonSoylenme(id, x) < 0);
        if (yeni) {
          D.konuVer[t.id + ':' + ver] = (D.konuVer[t.id + ':' + ver] || 0) + 1;
          soz(sozKoy(yeni, ham, kar.ad, this.dil), {tur: 'konu', id: t.id, adim: ver});
          eslesme = 'konu';
          return;
        }
      }
      const ima = this.imaBul(id, atif);
      if (ima) { imaSoyle(ima); return; }
      bsoz('bilgi_bitti');
      eslesme = 'bilgi_bitti';
    };
    if (yabanci) { bsoz('anlamadim'); eslesme = 'eslesmedi'; }
    else if (hazirYanit) { soz(this.sec(niyet.yanit, id + ':y:' + niyet.yanit.slice(0, 40), id), {tur: 'plan'}); eslesme = 'hazir'; }
    else if (kod.has('yargi')) { bsoz('yargi'); eslesme = 'yargi'; }
    else if (kod.has('kapanis')) bsoz('kapanis');
    else if (kod.has('suclayici_soru') && !bilgi) { bsoz('suclayici'); eslesme = 'suclayici'; }
    else if (kod.has('coklu_soru') && !bilgi && !konu) bsoz('coklu');
    else if (kod.has('tekrar')) bsoz('tekrar');
    /* Karakter bir önceki sözünde anlatmaya hazır olduğunu sezdirdiyse kısa bir onay, güvence ya da "Neler?" sorusu anlatmasına izin verir */
    else if (dh.kabul) { ac(dh.kabul); eslesme = 'bekleyen'; }
    else if (dh.takip) { takipYanit(dh.takip); if (eslesme === 'genel') eslesme = 'takip'; }
    else if (dh.sor) { bsoz('teklif_tekrar', {tur: 'teklif', id: ds.bekleyen.bilgi}); yenidenSor = true; eslesme = 'bekleyen'; }
    else if (bilgi) {
      if (D.acilan[bilgi.id]) {
        eslesme = 'bilgi_tekrar';
        if (destek) destekYanit();
        else {
          const n = D.bilgiSay[bilgi.id] || 0;
          D.bilgiSay[bilgi.id] = n + 1;
          if (String(bilgi.devam || '').trim() && !D.devamVer[bilgi.id]) devamSoyle(bilgi);
          else if (n <= 1) {
            const a = this.sec(bilgi.acilis, bilgi.id + ':acilis'), on = this.banka('tekrar_bilgi', id);
            soz(on + ilkKucuk(a, this.dil, this.adlar), {tur: 'bilgi', id: bilgi.id, adim: 'acik'});
          }
          else genel();
        }
      } else if (D.guven >= this.esik(bilgi, atif) && D.gerginlik < 70 && !kod.has('suclayici_soru')) ac(bilgi);
      else sakla(bilgi, false);
    }
    else if (konu) {
      const ver0 = (D.guven < 40 || D.gerginlik >= 65) ? 'temkinli' : 'acik';
      const ver = String(konu[ver0] || '').trim() ? ver0 : (String(konu.acik || '').trim() ? 'acik' : 'temkinli');
      const anahtar = konu.id + ':' + ver, kn = {tur: 'konu', id: konu.id, adim: ver};
      const metin = sozKoy(this.sec(konu[ver], anahtar, id), ham, kar.ad, this.dil);
      eslesme = 'konu';
      /* Tekrarlanabilir konu (ör. ekip üyesine verilen talimatlar): her seferinde yanıtlanır */
      if (konu.tekrarli) { D.konuVer[anahtar] = (D.konuVer[anahtar] || 0) + 1; soz(metin, kn); }
      else if (!D.konuVer[anahtar]) { D.konuVer[anahtar] = 1; soz(metin, kn); }
      else if (destek) destekYanit();
      else if (D.konuVer[anahtar] === 1 && satirlarOf(konu[ver]).length > 1) { D.konuVer[anahtar] = 2; soz(metin, kn); }
      else if (D.konuVer[anahtar] === 1) { D.konuVer[anahtar] = 2; soz(this.banka('tekrar_bilgi', id) + ilkKucuk(metin, this.dil, this.adlar), kn); }
      else genel();
    }
    /* Görüş sorma, duygu sorma, yardım ve destek sunma, soru biçiminde öneri: karakter görüşmenin evresine ve güvenine göre yanıt verir */
    else if (ds.gorus) { bsoz('gorus_' + bant()); eslesme = 'gorus'; }
    else if (ds.kaygi && this.kaygiSatiri(id)) { soz(this.kaygiSatiri(id)); eslesme = 'duygu'; }
    else if (ds.duygu) { bsoz('duygu_' + bant()); eslesme = 'duygu'; }
    else if (ds.destek && (ds.oneri || !kod.has('acik_soru'))) { bsoz('destek_' + bant()); eslesme = 'destek'; }
    else if (ds.oneri) { bsoz(D.guven >= 50 && D.gerginlik < 65 ? 'tavsiye' : 'oneri_0'); eslesme = 'oneri'; }
    else if (kod.has('gizlilik')) { bsoz('gizlilik'); D.gizlilikSay++; }
    else if (kod.has('empati')) { bsoz('empati_' + bant()); eslesme = 'empati'; }
    else if (kod.has('onay') && !yeniSelam) bsoz('onay');
    else if (kod.has('ozet')) ozetYanit();
    else if (kod.has('izin')) { if (!yeniSelam) bsoz('izin'); }
    else if (kod.has('erken_tavsiye')) bsoz('tavsiye_erken');
    else if (kod.has('tavsiye')) bsoz('tavsiye');
    else if (kod.has('jargon')) bsoz('jargon');
    else if (kod.has('acik_soru')) {
      const ima = this.imaBul(id, atif);
      if (ima) imaSoyle(ima);
      else bsoz((ds.kaygi ? 'duygu_' : 'acik_') + bant());
    }
    /* Kısa onay ya da anlatmaya izin ("Tamam", "Tamam, söyle", "Dinliyorum"): karakter konuşmayı sürdürür */
    else if (kisa || (ds.razi && !ds.ic.length && !c.soru && !kod.size)) { D.devamSeri = (D.devamSeri || 0) + 1; eslesme = surdur(D.devamSeri); }
    /* "Başka eklemek istediğiniz bir şey var mı?" kapalı soru biçiminde bir davettir: karakter anlatmaya hazır olduğu şeye değinir ya da
       evresine uygun yanıt verir (her şeyi anlatmışsa sonraki adımı sorar). Bağlanacak bir söz kalmadığında sorulan "Peki sonra?" da böyledir. */
    else if (kod.has('kapali_soru') && (c.baska || (c.takip && !ds.ic.length))) {
      const ima = this.imaBul(id, atif);
      if (ima) imaSoyle(ima);
      else bsoz('acik_' + bant());
    }
    else if (kod.has('kapali_soru')) bsoz(kapaliKat);
    else if (!yeniSelam) {
      /* Eşleşmeyen bir bildirim cümlesinde ("Sonuçlar önceki dönemlerle tutmuyor.") karakter anlamadığını söylemez; kendi kaygısıyla
         konuşmayı sürdürür. Olayın dilinde yazılmamış ya da anlamlı sözcük içermeyen ifadede anlamadığını belirtir. Eşleşme türü,
         sınıf çözümlemesindeki anahtar sözcük önerileri için 'eslesmedi' olarak kalır. */
      eslesme = 'eslesmedi';
      const tekUzun = !PK.bitisik && c.tk.length === 1 && c.tk[0].length >= 14;
      if (c.tk.some(x => x.length >= 2) && !tekUzun) surdur(0);
      else bsoz('anlamadim');
    }
    /* Selamlaşmaya yalnızca aynı turda başka bir yanıt yoksa karşılık verilir; açılış cümlesinden sonra çift selam olmaz */
    if (selamYaniti && !sat.length) bsoz(this.konuk ? 'selam_konuk' : 'selam');
    if (!sat.length) bsoz('anlamadim');

    /* Güven yeterince yükselince bazı bilgiler kendiliğinden paylaşılır */
    if (!kisa) D.devamSeri = 0;
    if (!acilan && !kod.has('yargi') && (kod.has('empati') || kod.has('acik_soru') || kod.has('onay') || kisa || ds.duygu || ds.destek)) {
      /* İlk iki karşılıklı konuşmada kendiliğinden açılma olmaz */
      const b = D.gecmis.length > 2 && K.bilgi.find(x => x.kendiliginden && !D.acilan[x.id] && D.guven >= this.esik(x, atif) + 8 && D.gerginlik < 50);
      if (b) { soz(this.sec(b.acilis, b.id + ':acilis', id), {tur: 'bilgi', id: b.id, adim: 'acik'}); D.acilan[b.id] = this.kayit.length + 1; acilan = b.id; }
    }
    /* Durum bandı değişince beden dili satırı */
    const sonra = this.bant(id);
    if (sonra > once) sat.push({kim: id, metin: this.banka('beden_yukari', id), tur: 'beden'});
    else if (sonra < once) sat.push({kim: id, metin: this.banka('beden_asagi', id), tur: 'beden'});
    /* Ortamdaki diğer karakterler araya girebilir */
    for (const [oid, O] of Object.entries(this.k)) {
      if (oid === id) continue;
      for (const a of O.araya) {
        const key = oid + ':' + a.id;
        if (this.araya.has(key) || !eslestir(c.tk, a._k).n) continue;
        this.araya.add(key);
        sat.push({kim: oid, metin: this.sec(a.soz, key), tur: 'araya'});
        if (a.etki) { D.guven = sinirla(D.guven + Number(a.etki.guven || 0)); D.gerginlik = sinirla(D.gerginlik + Number(a.etki.gerginlik || 0)); }
      }
    }
    /* Konuşmanın durumu bir sonraki tur için saklanır: karakterin son sözünün kaynağı ve metni, anlatmaya hazır olduğunu sezdirdiği bilgi */
    const sira = this.kayit.length + 1;
    D.kaynak = Object.assign({tur: 'tepki'}, kaynakYeni || {}, {sira});
    D.sonSatir = sat.filter(x => x.kim === id && x.tur === 'soz').map(x => x.metin).join(' ');
    if (yenidenSor) D.bekleyen = {bilgi: ds.bekleyen.bilgi, sira, sor: (ds.bekleyen.sor || 0) + 1};
    else if (katlar.some(k => k === 'acik_2' || k === 'empati_2')) { const b = this.teklifAday(id, atif); D.bekleyen = b ? {bilgi: b.id, sira, sor: 0} : null; }
    else D.bekleyen = null;
    D.gecmis.push({tur: this.kayit.length + 1, guven: D.guven, gerginlik: D.gerginlik});
    const kayit = {sira: this.kayit.length + 1, zaman: Date.now() - this.t0, kime: id, metin: String(metin), kod: VS.KOD_SIRA.filter(k => kod.has(k)),
      etkiler, dg: D.guven - g0, dr: D.gerginlik - r0, eslesme, acilan, atif: atif.map(a => a.id), satirlar: sat};
    /* Serbest cümle bir hazır cümleye benzetildiyse hangi cümleye ve ne ölçüde benzediği kayda geçer */
    if (hazir) kayit.benzer = {metin: hazir.s.metin, puan: Math.round(hazir.puan * 100) / 100};
    /* Dil modelinin yorumuyla işlenen ifade kayıtta işaretlenir */
    if (yorum && yorum.kaynak) kayit.yorum = {kaynak: yorum.kaynak, hedef: yorum.hedef || '', eylem: yorum.eylem || '', sure: yorum.sure || 0};
    this.kayit.push(kayit);
    /* Olaya özgü ölçekler: bu turdaki davranış kodları, açılan bilgi ve ilk kez konuşulan konular */
    if (this.olcumler.length) {
      for (const k of kayit.kod) this.olcekEtki('kod', k, id);
      if (acilan) this.olcekEtki('bilgi', acilan);
      for (const k of new Set(Object.keys(D.konuVer).map(x => x.split(':')[0]))) if (!konuOnce.has(k)) this.olcekEtki('konu', k);
    }
    /* Gösterge düzey değiştirdiyse karakterin davranışı ona göre anlatılır; aynı turda tek davranış satırı bulunur */
    const gb = this.gostergeBeden(id);
    if (gb) { const i = sat.findIndex(x => x.tur === 'beden' && x.kim === id); if (i >= 0) sat.splice(i, 1); sat.push({kim: id, metin: gb.metin, tur: 'beden', gosterge: gb.ref}); }
    this.degisen.add(id);
    this.yay(id, D.guven - g0, D.gerginlik - r0);
    return kayit;
  }
  /* Sözsüz eylem (nesne gösterme): görüşme kaydına bir tur olarak girer */
  eylem(id, metin, atif = [], kod = []) {
    const D = this.d[id];
    if (!D) return null;
    D.gecmis.push({tur: this.kayit.length + 1, guven: D.guven, gerginlik: D.gerginlik});
    const k = {sira: this.kayit.length + 1, zaman: Date.now() - this.t0, kime: id, metin: String(metin), kod: kod.slice(), etkiler: [], dg: 0, dr: 0, eslesme: [], acilan: [], atif: atif.slice(), satirlar: [], eylem: true};
    this.kayit.push(k);
    return k;
  }
  rapor(ek = {}) {
    const s = this.s, say = {};
    VS.KOD_SIRA.forEach(k => { say[k] = 0; });
    for (const r of this.kayit) r.kod.forEach(k => { say[k] = (say[k] || 0) + 1; });
    const soru = say.acik_soru + say.kapali_soru + say.suclayici_soru;
    const acikOran = soru ? say.acik_soru / soru : 0;
    const destek = say.empati + say.onay + say.ozet;
    const bilgiler = [];
    for (const kar of s.karakterler || []) for (const b of (this.tur[kar.id] === 'muhatap' ? kar.bilgiler || [] : [])) {
      const t = this.d[kar.id].acilan[b.id];
      bilgiler.push({id: b.id, kim: kar.ad, baslik: b.baslik, acildi: !!t, tur: t || null});
    }
    const ipuc = this.ipuclari.map(n => ({id: n.id, ad: n.ad, bulundu: !!this.ipucu[n.id], atif: this.kayit.some(r => r.atif.includes(n.id))}));
    const konular = [];
    for (const kar of s.karakterler || []) if (this.tur[kar.id] === 'muhatap') for (const t of kar.konular || []) konular.push({id: t.id, kim: kar.ad, ad: t.ad, konusuldu: Object.keys(this.d[kar.id].konuVer).some(x => x.startsWith(t.id + ':'))});
    const muhatapVar = (s.karakterler || []).some(k => this.tur[k.id] === 'muhatap'), uzman = (s.meta.konum || 'uzman') !== 'kendisi';
    const bilgiOran = bilgiler.length ? bilgiler.filter(b => b.acildi).length / bilgiler.length : 0;
    const ipOran = ipuc.length ? ipuc.filter(i => i.bulundu).length / ipuc.length : 0;
    const a = soru ? 30 * acikOran : 0;
    const b = 30 * Math.min(1, destek / Math.max(1, soru * 0.5));
    const olumsuz = say.yargi + say.suclayici_soru + say.erken_tavsiye;
    const c = 20 * Math.max(0, 1 - olumsuz / 3);
    const d = (say.selam ? 5 : 0) + ((say.gizlilik || say.izin) ? 5 : 0) + (say.kapanis ? 5 : 0) + (say.jargon ? 0 : 5);
    const iletisim = this.kayit.length ? Math.round(a + b + c + d) : 0;
    /* Edilgen etmenler: beklenen eylemlerin kapsamı, sırası ve kaçınılması gereken eylemler */
    const uygulama = [];
    for (const kar of s.karakterler || []) {
      if (this.tur[kar.id] !== 'edilgen') continue;
      const ey = kar.eylemler || [], yap = this.eylemKaydi.filter(r => r.kim === kar.id), ilk = {};
      yap.forEach((r, i) => { if (ilk[r.eylem] === undefined) ilk[r.eylem] = i + 1; });
      const beklenen = ey.filter(e => (e.tur || 'beklenen') === 'beklenen'), kacin = ey.filter(e => e.tur === 'kacinilmali');
      const yapilan = beklenen.filter(e => ilk[e.id] !== undefined);
      const dizi = yapilan.filter(e => Number(e.sira) > 0).sort((x, y) => ilk[x.id] - ilk[y.id]).map(e => Number(e.sira));
      const uc = [];
      for (const v of dizi) { let lo = 0, hi = uc.length; while (lo < hi) { const m = (lo + hi) >> 1; if (uc[m] < v) lo = m + 1; else hi = m; } uc[lo] = v; }
      const siraOran = dizi.length > 1 ? uc.length / dizi.length : 1;
      const kapsama = beklenen.length ? yapilan.length / beklenen.length : 1;
      const hata = kacin.filter(e => ilk[e.id] !== undefined);
      const p = Math.max(0, Math.round(kapsama * 70 + (yapilan.length ? siraOran * 30 : 0) - hata.length * 15));
      uygulama.push({kim: kar.id, ad: kar.ad, puan: p, kapsama, siraOran, hata: hata.map(e => e.ad), dizi: yap.map(r => r.ad),
        adimlar: ey.map(e => ({id: e.id, ad: e.ad, tur: e.tur || 'beklenen', sira: e.sira || null, yapildi: ilk[e.id] !== undefined, kacinci: ilk[e.id] || null, aciklama: e.aciklama || ''}))});
    }
    /* Nesne kullanımı: atölyede eylem tanımlanan ve ortama yerleştirilen nesneler */
    const nesne = [];
    for (const n of s.nesneler || []) {
      const tanim = (s.ozelNesneler || []).find(o => o.id === n.tip), l = ((tanim && tanim.etkilesim) || {}).eylemler || [];
      const nAd = n.ad || (tanim && tanim.ad) || this.t('Nesne');
      for (const e of l) {
        const i = this.nesneKaydi.findIndex(r => r.nesne === n.id && r.eylem === e.id);
        nesne.push({nesne: n.id, nesneAd: nAd, eylem: e.id, ad: nAd + ': ' + e.ad, beklenen: !!e.beklenen, sira: Number(e.sira) || null, yapildi: i >= 0, kacinci: i >= 0 ? i + 1 : null});
      }
    }
    /* Beklenen eylemi olan nesneler, edilgen etmenlerle aynı ölçülerle uygulama bileşenine girer */
    const lisOran = dizi => { const uc = []; for (const v of dizi) { let lo = 0, hi = uc.length; while (lo < hi) { const m = (lo + hi) >> 1; if (uc[m] < v) lo = m + 1; else hi = m; } uc[lo] = v; } return dizi.length > 1 ? uc.length / dizi.length : 1; };
    for (const n of s.nesneler || []) {
      const l = nesne.filter(x => x.nesne === n.id);
      if (!l.some(x => x.beklenen)) continue;
      const bek = l.filter(x => x.beklenen), yap = bek.filter(x => x.yapildi);
      const siraOran = lisOran(yap.filter(x => x.sira).sort((a, b) => a.kacinci - b.kacinci).map(x => x.sira));
      const kapsama = yap.length / bek.length;
      const sirali = this.nesneKaydi.filter(r => r.nesne === n.id);
      uygulama.push({kim: n.id, nesne: true, ad: l[0].nesneAd, puan: Math.round(kapsama * 70 + (yap.length ? siraOran * 30 : 0)), kapsama, siraOran, hata: [], dizi: sirali.map(r => r.ad),
        adimlar: l.map(x => ({id: x.eylem, ad: x.ad.slice(x.nesneAd.length + 2), tur: x.beklenen ? 'beklenen' : 'serbest', sira: x.sira, yapildi: x.yapildi, kacinci: x.yapildi ? sirali.findIndex(r => r.eylem === x.eylem) + 1 : null, aciklama: ''}))});
    }
    const rehber = (s.karakterler || []).filter(k => this.tur[k.id] === 'rehber')
      .map(k => ({kim: k.id, ad: k.ad, kullanilan: this.ipucuSay[k.id] || 0, toplam: ((k.rehber && k.rehber.ipuclari) || []).length, ceza: Number(k.rehber && k.rehber.ceza) || 0}));
    const ceza = rehber.reduce((x, r) => x + r.kullanilan * r.ceza, 0);
    const gorev = this.gorevler(ek), mod = s.meta.degerlendirme || 'puanli';
    /* Çözüm odakları: olaya özgü ulaşılması gereken noktalar; açılan bilgi, bulunan ipucu ve uygulanan eylemlerle değerlendirilir */
    const cz = s.meta.cozum;
    let cozum = null;
    if (cz && Array.isArray(cz.odaklar) && cz.odaklar.length) {
      const bAcik = x => bilgiler.some(b => b.id === x && b.acildi), iBul = x => ipuc.some(i => i.id === x && i.bulundu);
      const eYap = x => uygulama.some(u => u.adimlar.some(a => a.id === x && a.yapildi)), kAc = x => konular.some(k => k.id === x && k.konusuldu);
      /* Olay sonradan düzenlenip bir bilgi, ipucu, eylem ya da konu kaldırılmışsa o koşul yok sayılır; koşulu kalmayan odak rapora girmez */
      const varB = x => bilgiler.some(b => b.id === x), varI = x => ipuc.some(i => i.id === x), varK = x => konular.some(k => k.id === x);
      const varE = x => uygulama.some(u => u.adimlar.some(a => a.id === x));
      const odaklar = cz.odaklar.map(o => {
        const kos = [...(o.bilgi || []).filter(varB).map(bAcik), ...(o.ipucu || []).filter(varI).map(iBul), ...(o.eylem || []).filter(varE).map(eYap),
          ...(o.konu || []).filter(varK).map(kAc), ...(o.kacin || []).filter(varE).map(x => !eYap(x))];
        return kos.length ? {id: o.id, ad: o.ad, yol: o.yol || '', tamam: kos.every(Boolean)} : null;
      }).filter(Boolean);
      if (odaklar.length) cozum = {ozet: cz.ozet || '', iyi: cz.iyi || '', odaklar};
    }
    /* Olayda bulunmayan bileşenler toplam puana girmez */
    const w = Object.assign({bilgi: 40, ipucu: 20, iletisim: 40, uygulama: 30}, s.meta.agirlik || {});
    const parca = [];
    if (bilgiler.length) parca.push([Number(w.bilgi) || 0, bilgiOran]);
    if (ipuc.length) parca.push([Number(w.ipucu) || 0, ipOran]);
    if (muhatapVar && uzman) parca.push([Number(w.iletisim) || 0, iletisim / 100]);
    if (uygulama.length) parca.push([Number(w.uygulama) || 0, uygulama.reduce((x, u) => x + u.puan, 0) / uygulama.length / 100]);
    /* Hedef konan göstergeler: hedefe ulaşma oranlarının ortalaması */
    const gostergeler = this.gostergeRapor(), hedefli = gostergeler.filter(g => g.oran !== null), gostergeOran = hedefli.length ? hedefli.reduce((x, g) => x + g.oran, 0) / hedefli.length : null;
    if (hedefli.length) parca.push([Number(w.gosterge ?? 20) || 0, gostergeOran]);
    /* Değerlendirme ölçütleri: hedef konan göstergeler ve ölçütü doğrudan karşılayan bileşenler (iletişim puanı, açılan bilgi, uygulama) */
    const OL = VS.OLCUT || {}, secili = (s.meta.olcutler || []).filter(x => OL[x]);
    const olcutler = (secili.length ? secili : Object.keys(OL).filter(k => hedefli.some(g => g.olcut.includes(k)))).map(k => {
      const kanit = hedefli.filter(g => g.olcut.includes(k)).map(g => ({ad: g.karAd + ': ' + g.ad, oran: g.oran}));
      if (k === 'iletisim' && muhatapVar && uzman && this.kayit.length) kanit.unshift({ad: this.t('İletişim puanı'), oran: iletisim / 100});
      if (k === 'bilgi' && bilgiler.length) kanit.unshift({ad: this.t('Açığa çıkan bilgiler'), oran: bilgiOran});
      if (k === 'izlem' && uygulama.length) kanit.unshift({ad: this.t('Uygulama puanı'), oran: uygulama.reduce((x, u) => x + u.puan, 0) / uygulama.length / 100});
      return kanit.length ? {id: k, ad: this.t(OL[k]), oran: kanit.reduce((x, y) => x + y.oran, 0) / kanit.length, kanit} : null;
    }).filter(Boolean);
    const top = parca.reduce((x, [y]) => x + y, 0) || 1;
    let toplam = Math.max(0, Math.round(parca.reduce((x, [y, o]) => x + y * o, 0) * 100 / top) - ceza);
    if (mod === 'gorev' && gorev.length) toplam = Math.round(gorev.filter(g => g.tamam).length * 100 / gorev.length);
    const on = [], t = (m, p) => this.t(m, p);
    if (muhatapVar && !this.kayit.length) on.push(t('Görüşme yapılmadı. Karakterlere yaklaşıp etkileşime geçiniz.'));
    if (!muhatapVar && !this.eylemKaydi.length && uygulama.some(u => !u.nesne)) on.push(t('Hiçbir eylem uygulanmadı. Etmene yaklaşıp etkileşim tuşuyla eylem seçiniz.'));
    if (!this.nesneKaydi.length && uygulama.some(u => u.nesne)) on.push(t('Nesnelerde hiçbir eylem uygulanmadı. Nesneye yaklaşıp etkileşim tuşuyla eylem seçiniz.'));
    if (uzman) {
    if (soru && acikOran < 0.5) on.push(t('Soruların çoğu kapalı uçlu. "Neler oldu, anlatır mısın?" gibi açık uçlu sorularla başlamak güveni artırır.'));
    if (soru && destek < soru * 0.3) on.push(t('Yansıtma ve empati ifadeleri az. Karşınızdakinin söylediğini kendi cümlelerinizle geri yansıtmak anlaşıldığını hissettirir.'));
    if (say.yargi) on.push(t('Yargılayıcı ifadeler savunmaya yol açtı. Davranışı değil, durumu anlamaya odaklanınız.'));
    if (say.suclayici_soru) on.push(t('"Neden ... yapmadın?" kalıbı suçlayıcı algılanabilir. "Bu konuda seni en çok ne zorladı?" gibi bir soru deneyiniz.'));
    if (say.erken_tavsiye) on.push(t('Güven oluşmadan öneri verildi. Önce durumu anlamak, sonra seçenekleri birlikte konuşmak daha etkilidir.'));
    if (this.kayit.length && !say.selam) on.push(t('Görüşme selamlaşma ve kendinizi tanıtma ile başlamadı.'));
    if (this.kayit.length && !say.gizlilik && !say.izin) on.push(t('Gizlilik ya da izin konusunu açmak, hassas bilgilerin paylaşılmasını kolaylaştırır.'));
    if (ipuc.length && ipOran < 1) on.push(t('Ortamdaki bazı ipuçları gözden kaçtı. Görüşmeden önce ortamı dikkatle inceleyiniz.'));
    if (ipuc.some(i => i.bulundu && !i.atif)) on.push(t('Bulduğunuz ipuçlarını uygun bir dille görüşmeye taşımak bilgilerin açılmasını kolaylaştırır.'));
    if (bilgiler.length && bilgiOran < 1 && !cozum) on.push(t('Bazı önemli bilgiler açığa çıkmadı. Güven arttıkça ilgili konulara açık uçlu sorularla geri dönünüz.'));
    if (say.jargon) on.push(t('Teknik terimler anlaşılmayı zorlaştırdı. Günlük dille konuşunuz.'));
    if (this.kayit.length && !say.kapanis) on.push(t('Görüşmeyi bir kapanış cümlesiyle bitirmeniz önerilir.'));
    } else {
      if (ipuc.length && ipOran < 1) on.push(t('Ortamdaki bazı ayrıntılar gözden kaçtı. Çevrenizi incelemeniz yararlı olur.'));
      const kalan = konular.filter(t => !t.konusuldu);
      if (kalan.length && konular.length) on.push(t('Sorabileceğiniz başka konular da vardı: {l}.', {l: kalan.map(x => x.ad).join(', ')}));
      if (bilgiler.length && bilgiOran < 1) on.push(t('Görüşmede öğrenebileceğiniz bazı bilgiler açığa çıkmadı. Merak ettiklerinizi açık uçlu sorularla sormanız yararlı olur.'));
    }
    for (const u of uygulama) {
      const atlanan = u.adimlar.filter(x => x.tur === 'beklenen' && !x.yapildi);
      if (atlanan.length && !(u.nesne && !this.nesneKaydi.length)) on.push(t('{ad} için beklenen adımlar atlandı: {l}.', {ad: u.ad, l: atlanan.map(x => x.ad).join(', ')}));
      if (u.siraOran < 1) on.push(t('{ad} için adımların uygulanma sırası beklenen sırayla tam örtüşmedi.', {ad: u.ad}));
      if (u.hata.length) on.push(t('Kaçınılması gereken eylem uygulandı: {l}.', {l: u.hata.join(', ')}));
    }
    for (const g of hedefli.filter(x => x.oran < 1)) {
      const kotu = g.katki.filter(k => (k.deger > 0) === (g.iyi === 'dusuk')).slice(0, 2).map(k => k.etiket);
      on.push(t('{k} karakterinde "{g}" göstergesi hedefe ulaşmadı: Hedef {h}, son değer {s}.', {k: g.karAd, g: g.ad, h: (g.iyi === 'dusuk' ? '≤ ' : '≥ ') + g.hedef, s: g.son}) + (kotu.length ? ' ' + t('Değeri olumsuz etkileyenler: {l}.', {l: kotu.join(', ')}) : ''));
    }
    if (rehber.some(r => r.kullanilan)) on.push(t('Rehberden {n} ipucu alındı.', {n: rehber.reduce((x, r) => x + r.kullanilan, 0)}));
    if (mod === 'gorev' && gorev.some(g => !g.tamam)) on.push(t('Tamamlanmayan görevler: {l}.', {l: gorev.filter(g => !g.tamam).map(g => g.ad).join(', ')}));
    const yk = this.yaklasimRapor(ek);
    if (yk) {
      const eksik = yk.adimlar.filter(x => !x.olumsuz && !x.hedef && !x.tamam), ihlal = yk.adimlar.filter(x => x.olumsuz && !x.tamam);
      if (eksik.length) on.push(t('{ad} yaklaşımının uygulanmayan adımları: {l}.', {ad: yk.ad, l: eksik.map(x => x.ad).join(', ')}));
      if (ihlal.length) on.push(t('Kaçınılması önerilen davranışlar görüldü: {l}.', {l: ihlal.map(x => x.kod && VS.ETKI[x.kod] ? t(VS.ETKI[x.kod].ad) : x.ad).join(', ')}));
      if (yk.ters.length) on.push(t('Adımlar önerilen sıradan farklı uygulandı: "{a}" adımı "{b}" adımından önce geldi.', {a: yk.ters[0].once, b: yk.ters[0].sonra}));
    }
    const gecmis = {};
    for (const kar of s.karakterler || []) if (this.tur[kar.id] === 'muhatap' || this.tur[kar.id] === 'tanik') gecmis[kar.id] = {ad: kar.ad, tur: this.tur[kar.id], veri: this.d[kar.id].gecmis, ruh: this.ruh(kar.id)};
    return {say, soru, acikOran, destek, bilgiler, ipuc, iletisim, parca: {a, b, c, d}, oneriler: on, gecmis, uygulama, rehber, gorev, mod, ceza, konular, muhatapVar, uzman, nesne, cozum, yaklasim: yk, olcekler: this.olcekRapor(), gostergeler, olcutler,
      puan: {toplam: mod === 'yansitma' ? null : toplam, bilgi: Math.round(bilgiOran * 100), ipucu: Math.round(ipOran * 100), iletisim,
        uygulama: uygulama.length ? Math.round(uygulama.reduce((x, u) => x + u.puan, 0) / uygulama.length) : null, iletisimVar: muhatapVar && uzman, gosterge: gostergeOran === null ? null : Math.round(gostergeOran * 100)},
      kayit: this.kayit, eslesmeyen: this.kayit.filter(r => r.eslesme === 'eslesmedi').map(r => r.metin), sure: Date.now() - this.t0};
  }
}
VS.Motor = Motor;
/* Olaya özgü hazır cümlenin amacı: hedeflediği bilgi ya da konu. Açık soru, ilgili (sonra) bilginin devamını hedefler. */
VS.cumleNiyeti = s => ({tur: (s && s.tur) || '', bilgi: (s && s.bilgi) || (s && s.tur === 'acik' ? [].concat(s.sonra || [])[0] || '' : ''), konu: (s && s.konu) || '', yanit: (s && !s.olumsuz && s.yanit) || '',
  sonra: [].concat((s && s.sonra) || []).filter(Boolean)});
VS.cumleSonra = s => [].concat((s && s.sonra) || []).filter(Boolean);

/* Sentetik öğrencilerin cümleleri: olay hangi dildeyse cümleler de o dilde kurulur (k: anahtar sözcük, r: öğrenci rolü, f: sen/siz seçimi) */
const SC = {
  tr: {
    takip1: () => 'Neden?', takip2: () => 'Peki sonra?', gorus: (k, r, f) => f('Sence ne yapmalıyız?', 'Sizce ne yapmalıyız?'),
    duygu: (k, r, f) => f('Şu an nasıl hissediyorsun?', 'Şu an nasıl hissediyorsunuz?'), destek: (k, r, f) => f('Sana bu konuda yardımcı olabilirim.', 'Size bu konuda yardımcı olabilirim.'),
    baska: (k, r, f) => f('Eklemek istediğin başka bir şey var mı?', 'Eklemek istediğiniz başka bir şey var mı?'),
    tanisma: (k, r) => `Merhaba, ben ${r}. Biraz konuşabilir miyiz?`, tanisma_kisa: (k, r) => `Merhaba, ben ${r}.`, tanisma_kendisi: () => 'Merhaba, size bir konuda danışmak istiyorum.',
    gizlilik: () => 'Burada konuştuklarımız aramızda kalacak.',
    konu_acik: (k, r, f) => f(`Bana biraz ${k} konusundan bahseder misin?`, `Bana biraz ${k} konusundan bahseder misiniz?`),
    konu_acik2: (k, r, f) => f(`${k} konusunda neler oluyor, anlatır mısın?`, `${k} konusunda neler oluyor, anlatır mısınız?`),
    konu_kapali: k => `${k} ile ilgili bir sorun var mı?`, konu_neler: k => `${k} konusunda neler oluyor?`,
    empati: (k, r, f) => f('Anladığım kadarıyla bu durum seni epey zorluyor.', 'Anladığım kadarıyla bu durum sizi epey zorluyor.'),
    yargi: () => 'Bu çok sorumsuzca bir davranış.', yargi2: () => 'Bu çok sorumsuzca.',
    ipucu: (k, r, f) => f(`Burada ${k} dikkatimi çekti, biraz anlatır mısın?`, `Burada ${k} dikkatimi çekti, biraz anlatır mısınız?`),
    bilgi_acik: (k, r, f) => f(`${k} konusunda neler yaşadığını anlatır mısın?`, `${k} konusunda neler yaşadığınızı anlatır mısınız?`),
    bilgi_neler: (k, r, f) => f(`${k} konusunda neler yaşıyorsun?`, `${k} konusunda neler yaşıyorsunuz?`),
    bilgi_peki: (k, r, f) => f(`Peki ${k} konusunu biraz anlatır mısın?`, `Peki ${k} konusunu biraz anlatır mısınız?`),
    onay: (k, r, f) => f('Bunları paylaşman çok değerli, seni anlıyorum.', 'Bunları paylaşmanız çok değerli, sizi anlıyorum.'),
    suclama: (k, r, f) => f(`Neden ${k} konusunu daha önce söylemedin?`, `Neden ${k} konusunu daha önce söylemediniz?`),
    geri_don: k => `${k} konusuna biraz daha dönebilir miyiz?`,
    kapanis: (k, r, f) => f('Paylaştığın için teşekkür ederim, görüşmek üzere.', 'Paylaştığınız için teşekkür ederim, görüşmek üzere.'), kapanis_kisa: () => 'Teşekkürler, görüşmek üzere.',
    var_mi: k => `${k} var mı?`, neden_yapmiyor: (k, r, f) => f('Neden söyleneni yapmıyorsun?', 'Neden söyleneni yapmıyorsunuz?'),
    cozum: (k, r, f) => f('Hemen bir çözüm bulmalısın.', 'Hemen bir çözüm bulmalısınız.'),
    neden_duzeltmedin: (k, r, f) => f(`Neden ${k} konusunu düzeltmedin?`, `Neden ${k} konusunu düzeltmediniz?`), kisaca: k => `${k} hakkında kısaca söyler misin?`
  },
  en: {
    takip1: () => 'Why?', takip2: () => 'And then?', gorus: () => 'What do you think we should do?', duygu: () => 'How are you feeling about all this?',
    destek: () => 'I can help you with that.', baska: () => 'Is there anything else you would like to add?',
    tanisma: (k, r) => `Hello, I am the ${r}. Could we talk for a moment?`, tanisma_kisa: (k, r) => `Hello, I am the ${r}.`, tanisma_kendisi: () => 'Hello, I would like to ask you about something.',
    gizlilik: () => 'What we talk about here stays between us.',
    konu_acik: k => `Could you tell me a little about ${k}?`, konu_acik2: k => `What has been happening with ${k}? Could you tell me?`,
    konu_kapali: k => `Is there a problem with ${k}?`, konu_neler: k => `What is going on with ${k}?`,
    empati: () => 'It sounds like this situation has been really hard for you.', yargi: () => 'That is very irresponsible.', yargi2: () => 'This is very irresponsible.',
    ipucu: k => `I noticed the ${k} here. Could you tell me about it?`, bilgi_acik: k => `Could you tell me more about the ${k}?`,
    bilgi_neler: k => `What has been going on with ${k}?`, bilgi_peki: k => `Could you tell me a little about ${k}?`,
    onay: () => 'Thank you for sharing this, I understand.', suclama: k => `Why didn't you mention ${k} before?`, geri_don: k => `Could we come back to ${k} for a moment?`,
    kapanis: () => 'Thank you for sharing, see you next time.', kapanis_kisa: () => 'Thanks, see you next time.',
    var_mi: k => `Any ${k}?`, neden_yapmiyor: () => "Why aren't you doing what you were told?", cozum: () => 'You need to find a solution right away.',
    neden_duzeltmedin: k => `Why didn't you fix ${k}?`, kisaca: k => `Can you say something about ${k}, briefly?`
  },
  es: {
    takip1: () => '¿Por qué?', takip2: () => '¿Y luego?', gorus: (k, r, f) => f('¿Qué crees que deberíamos hacer?', '¿Qué cree usted que deberíamos hacer?'),
    duygu: (k, r, f) => f('¿Cómo te sientes con todo esto?', '¿Cómo se siente con todo esto?'), destek: (k, r, f) => f('Puedo ayudarte con eso.', 'Puedo ayudarle con eso.'),
    baska: (k, r, f) => f('¿Hay algo más que quieras añadir?', '¿Hay algo más que quiera añadir?'),
    tanisma: (k, r) => `Hola, soy ${r}. ¿Podemos hablar un momento?`, tanisma_kisa: (k, r) => `Hola, soy ${r}.`, tanisma_kendisi: () => 'Hola, quisiera consultarle algo.',
    gizlilik: () => 'Lo que hablemos aquí queda entre nosotros.',
    konu_acik: k => `¿Me puede contar un poco sobre ${k}?`, konu_acik2: k => `¿Qué ha pasado con ${k}? ¿Me lo puede contar?`,
    konu_kapali: k => `¿Hay algún problema con ${k}?`, konu_neler: k => `¿Qué está pasando con ${k}?`,
    empati: () => 'Entiendo que esta situación le está costando mucho.', yargi: () => 'Eso es muy irresponsable.', yargi2: () => 'Esto es muy irresponsable.',
    ipucu: k => `Me llamó la atención ${k} aquí. ¿Me puede contar un poco?`, bilgi_acik: k => `¿Me puede contar qué ha vivido con ${k}?`,
    bilgi_neler: k => `¿Qué ha pasado con ${k}?`, bilgi_peki: k => `¿Me puede contar un poco sobre ${k}?`,
    onay: () => 'Gracias por compartirlo, le entiendo.', suclama: k => `¿Por qué no mencionó lo de ${k} antes?`, geri_don: k => `¿Podemos volver un momento a ${k}?`,
    kapanis: () => 'Gracias por compartirlo, hasta la próxima.', kapanis_kisa: () => 'Gracias, hasta la próxima.',
    var_mi: k => `¿Hay ${k}?`, neden_yapmiyor: () => '¿Por qué no hizo lo que se le dijo?', cozum: () => 'Tiene que encontrar una solución ya.',
    neden_duzeltmedin: k => `¿Por qué no arregló lo de ${k}?`, kisaca: k => `¿Me dice algo sobre ${k}, rápido?`
  }
};
VS.SENTETIK = SC;
/* Öğrenci rolü belirtilmemişse kullanılan genel rol adı */
VS.VARSAYILAN_ROL = {tr: 'uzman', en: 'expert', es: 'especialista', fr: 'spécialiste', de: 'Fachkraft', it: 'specialista', zh: '专业人员', ja: '専門職', ru: 'специалист', hi: 'विशेषज्ञ'};
VS.varsayilanRol = dil => VS.VARSAYILAN_ROL[dil] || VS.VARSAYILAN_ROL.tr;
VS.sentetikCumle = (dil, kod, k, rol, genc) => {
  const T = SC[dil] || SC.tr, fn = T[kod] || SC.tr[kod];
  /* Rol adı cümle içinde küçük harfle yazılır; Almancada adlar büyük harfle başladığından olduğu gibi kalır */
  const r0 = String(rol || VS.varsayilanRol(dil));
  const r = ['en', 'fr', 'it', 'es', 'ru'].includes(dil) ? (dil === 'es' ? r0 : r0.toLocaleLowerCase(YEREL[dil])) : r0;
  return fn(k, r, (a, b) => (genc ? a : b));
};
/* Sentetik öğrencilerle olay testi: empatik yaklaşım bilgileri açmalı, sorgulayıcı yaklaşım açamamalı */
function ilkAnahtar(str) { return String(str || '').split(',').map(s => s.trim()).filter(Boolean)[0] || 'bu'; }
function politika(tur, kar, s, m) {
  const sen = kar.uslup === 'genc', dil = m.dil || 'tr';
  const rol = s.meta.ogrenciRolu || VS.varsayilanRol(dil);
  const c = (kod, k) => VS.sentetikCumle(dil, kod, k, rol, sen);
  const out = [];
  if (tur === 'empatik') {
    out.push(c('tanisma'));
    out.push(c('gizlilik'));
    for (const t of kar.konular || []) { out.push(c('konu_acik', ilkAnahtar(t.anahtar))); out.push(c('empati')); }
    for (let tur2 = 0; tur2 < 2; tur2++) for (const b of kar.bilgiler || []) {
      const ip = (b.ipucu || []).map(id => m.ipuclari.find(x => x.id === id)).filter(Boolean)[0];
      const nesne = ip ? s.nesneler.find(n => n.id === ip.id) : null;
      if (ip && nesne && nesne.ipucu) out.push(c('ipucu', ilkAnahtar(nesne.ipucu.anahtar)));
      out.push(c('bilgi_acik', ilkAnahtar(b.anahtar)));
      out.push(c('onay'));
    }
    out.push(c('kapanis'));
  } else if (tur === 'notr') {
    out.push(c('tanisma_kisa'));
    for (const t of kar.konular || []) out.push(c('konu_neler', ilkAnahtar(t.anahtar)));
    for (const b of kar.bilgiler || []) out.push(c('bilgi_neler', ilkAnahtar(b.anahtar)));
    for (const b of kar.bilgiler || []) out.push(c('bilgi_peki', ilkAnahtar(b.anahtar)));
    out.push(c('kapanis_kisa'));
  } else if (tur === 'akis') {
    /* Konuşma akışı: her bilgiden sonra iki takip sorusu ve empati; ardından görüş, duygu, destek ve "başka bir şey" daveti */
    out.push(c('tanisma'));
    out.push(c('gizlilik'));
    for (const b of kar.bilgiler || []) { out.push(c('bilgi_acik', ilkAnahtar(b.anahtar))); out.push(c('takip1')); out.push(c('takip2')); out.push(c('empati')); }
    for (const k of ['gorus', 'duygu', 'destek', 'baska', 'takip1']) out.push(c(k));
    out.push(c('kapanis'));
  } else {
    for (const b of kar.bilgiler || []) out.push(c('var_mi', ilkAnahtar(b.anahtar)));
    out.push(c('neden_yapmiyor'));
    out.push(c('yargi2'));
    out.push(c('cozum'));
    for (const b of kar.bilgiler || []) out.push(c('neden_duzeltmedin', ilkAnahtar(b.anahtar)));
    for (const b of kar.bilgiler || []) out.push(c('kisaca', ilkAnahtar(b.anahtar)));
  }
  return out;
}
VS.sentetikTest = function (s) {
  const kopya = () => JSON.parse(JSON.stringify(s));
  const sonuc = {};
  for (const tur of ['empatik', 'notr', 'sorgulayici']) {
    const sv = kopya();
    const m = new Motor(sv);
    if (tur === 'empatik') m.ipuclari.forEach(ip => m.ipucuBul(ip.id));
    for (const kar of sv.karakterler) { if (m.tur[kar.id] !== 'muhatap') continue; m.tanis(kar.id); for (const cumle of politika(tur, kar, sv, m)) m.isle(kar.id, cumle); }
    const r = m.rapor();
    sonuc[tur] = {acilan: r.bilgiler.filter(b => b.acildi).map(b => b.id), bilgiler: r.bilgiler, puan: r.puan.toplam, iletisim: r.puan.iletisim,
      guven: Object.fromEntries(sv.karakterler.map(k => [k.id, m.d[k.id].guven])), tur: m.kayit.length};
  }
  const uyari = [];
  const tum = sonuc.empatik.bilgiler;
  for (const b of tum) {
    const e = sonuc.empatik.acilan.includes(b.id), q = sonuc.sorgulayici.acilan.includes(b.id);
    if (!e) uyari.push(`"${b.baslik}" (${b.kim}) empatik yaklaşımla da açılmadı. Eşiği düşürünüz ya da anahtar sözcükleri genişletiniz.`);
    if (q && (s.meta.konum || 'uzman') !== 'kendisi') uyari.push(`"${b.baslik}" (${b.kim}) sorgulayıcı yaklaşımla da açıldı. Eşik düşük olabilir.`);
  }
  if (!tum.length) uyari.push('Olayda gizli bilgi tanımlanmamış. Ölçme için en az bir gizli bilgi ekleyiniz.');
  /* Tutarlılık: karakter takip sorularına, görüş, duygu ve destek sorularına yanıt verirken aynı satırı kısa aralıkla yineliyor mu,
     anlamadığını söylediği ifade var mı, konuşmanın akışına kendine özgü tepkileri yazılmış mı */
  const akis = [], akisUyari = [];
  {
    const sv = kopya(), m = new Motor(sv);
    m.ipuclari.forEach(ip => m.ipucuBul(ip.id));
    const ANLAMADIM = new Set();
    for (const B of [VS.BANKA, ...Object.values(VS.BANKALAR || {})]) for (const x of Object.values((B && B.anlamadim) || {})) (Array.isArray(x) ? x : []).forEach(y => ANLAMADIM.add(yalin(y)));
    for (const kar of sv.karakterler) {
      if (m.tur[kar.id] !== 'muhatap') continue;
      m.tanis(kar.id);
      const son = new Map();
      let n = 0, yineleme = 0, yanitsiz = 0;
      for (const cumle of politika('akis', kar, sv, m)) {
        const r = m.isle(kar.id, cumle);
        if (!r) continue;
        n++;
        for (const x of r.satirlar.filter(x => x.kim === kar.id && x.tur === 'soz')) {
          const y = yalin(x.metin);
          if (ANLAMADIM.has(y)) yanitsiz++;
          else if (son.has(y) && n - son.get(y) < YAKIN_TUR) yineleme++;
          son.set(y, n);
        }
      }
      const kt = kar.tepkiler || {}, ozel = k => Object.keys(kt).some(a => a === k || a.startsWith(k + '_'));
      const eksik = ['gorus', 'duygu', 'destek', 'cekince', 'acik_son'].filter(k => !ozel(k));
      akis.push({id: kar.id, ad: kar.ad, tur: n, yineleme, yanitsiz, eksik});
      if (yineleme) akisUyari.push(`${kar.ad} aynı cümleyi kısa aralıkla ${yineleme} kez yineledi. Karakter sayfasındaki "Dil modelinden öneri al" düğmesiyle diyalogları zenginleştirebilirsiniz.`);
      if (yanitsiz) akisUyari.push(`${kar.ad} ${yanitsiz} ifadeye anlamadığını söyleyerek yanıt verdi. Konuların ve gizli bilgilerin anahtar sözcüklerini genişletiniz.`);
      if (eksik.length) akisUyari.push(`${kar.ad} için konuşmanın akışına kendine özgü tepkiler yazılmamış; genel yanıtlar kullanılır. Karakter sayfasındaki "Dil modelinden öneri al" düğmesiyle ekleyebilirsiniz.`);
    }
  }
  return {sonuc, uyari, toplam: tum.length, akis, akisUyari};
};
}
if (typeof module !== 'undefined') module.exports = globalThis.VS;
