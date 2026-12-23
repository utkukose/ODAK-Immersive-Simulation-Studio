/* ODAK: görüşmede dil modeli desteği.
   Kural tabanlı motor yazılan cümleyi açıkça tanıyamadığında (ya da öğretim elemanı istediyse yazılan her cümlede) dil modeli, cümlenin
   karakterin hangi konusuna, gizli bilgisine ya da olaya özgü yanıtı olan bir hazır cümlesine yöneldiğini ve iletişim türünü kapalı bir
   listeden seçer. Karakterin yanıtını, güven ve gerginlik değerlerini motor belirler. Model zamanında yanıt vermezse görüşme motorla sürer.
   Kurum sunucusunda model, ODAK sunucusunun api/yorumla ucundan; claude.ai yapıtında Claude ile çağrılır. */
{
const VS = globalThis.VS;
const Y = VS.yorum = {};

/* İletişim türleri: modelin seçeceği etiket, modele verilen tanım ve motordaki davranış kodu */
const EYLEM = [
  ['question', 'asks a question or invites the person to talk', ''],
  ['clarify', 'asks what the person meant or asks them to say more about what they just said', ''],
  ['feelings', 'asks a question about how the person feels', ''],
  ['opinion', 'asks a question about the person\'s opinion or ideas on what to do', 'isbirligi'],
  ['support', 'offers help, support or a referral to someone who can help', 'destek'],
  ['agree', 'agrees, reassures or tells the person to go ahead and say it', ''],
  ['empathy', 'a statement showing understanding of how hard, tiring, painful or worrying it is for the person, or naming a feeling (such as "That must be exhausting.")', 'empati'],
  ['summary', 'sums up or paraphrases what the person said', 'ozet'],
  ['affirm', 'thanks, praises or encourages the person', 'onay'],
  ['greeting', 'greets the person or introduces themselves', 'selam'],
  ['privacy', 'promises confidentiality', 'gizlilik'],
  ['permission', 'asks for permission', 'izin'],
  ['advice', 'tells the person what to do or proposes a plan', 'tavsiye'],
  ['inform', 'gives information or explains something', ''],
  ['closing', 'ends the conversation or says goodbye', 'kapanis'],
  ['judging', 'a statement that criticises, blames, lectures or labels the person (such as "You should have come earlier.")', 'yargi'],
  ['blaming', 'asks an accusing "why did you (not) ..." question', 'suclayici_soru'],
  ['other', 'none of these', '']
];
Y.EYLEMLER = EYLEM.map(e => e[0]);
/* Modelin ekleyebileceği davranış kodları. Selamlaşma, gizlilik güvencesi, izin isteme ve kapanış kalıplarından güvenilir biçimde tanınır;
   bu türler modelin sınıflamasında yer alır, ama koda dönüştürülmez. */
const OLUMLU = ['empati', 'ozet', 'onay', 'tavsiye', 'isbirligi', 'destek'], OLUMSUZ = ['yargi', 'suclayici_soru'];
const SORU = ['acik_soru', 'kapali_soru', 'coklu_soru', 'suclayici_soru'];
const DIL_EN = {tr: 'Turkish', en: 'English', es: 'Spanish', fr: 'French', de: 'German', it: 'Italian', zh: 'Chinese', ja: 'Japanese', ru: 'Russian', hi: 'Hindi'};
/* İstemin bütün olaylarda aynı kalan başı; model sunucusu bu bölümü önbellekten yeniden kullanır */
const SABIT = 'You read one sentence that a student says in a training role-play and classify it. Reply only with JSON: {"a":"<act>","t":"<item>"}.\n\n'
  + '"a" is what the sentence does:\n' + EYLEM.map(e => e[0] + ' = ' + e[1]).join('\n') + '\n\n'
  + '"t" is the item from the list below that the sentence mainly asks about or refers to. Use the conversation to resolve words such as "this" or "that". '
  + 'Choose "none" when the sentence is only a greeting, a feeling, thanks or small talk, or when no item fits.\n\n';
/* Bekleme sınırları (ms): kurum sunucusu yorum isteğini en geç yedi saniyede yanıtlar (yuva bekleme dâhil); Claude için ağ gecikmesi dâhil */
const SURE = {sunucu: 7500, claude: 7000, isit: 20000};

const kisalt = (x, n) => { const s = String(x || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const ilkSatir = x => String(x || '').split('\n').map(s => s.trim()).filter(Boolean)[0] || '';

/* Görüşme kipi: kapali, belirsiz (motor emin olmadığında; varsayılan) ya da her (yazılan her cümlede) */
Y.kip = v => { const k = v && v.meta && v.meta.llmYorum; return ['kapali', 'belirsiz', 'her'].includes(k) ? k : 'belirsiz'; };
const sunucuVar = () => { const S = VS.sunucu; return !!(S && S.var && !S.tanitim && S.durum && S.durum.yorum); };
const claudeVar = () => !!(VS.icerde && VS.hazirla && VS.hazirla.claude && VS.hazirla.claude());
Y.kaynak = () => sunucuVar() ? 'sunucu' : claudeVar() ? 'claude' : '';
/* Öğrencinin görüşme panelinden kapattığı destek, aynı cihazda kapalı kalır */
let kapattim = VS.depo.oku('vs-yorum-kapali') === '1';
Y.ogrenciKapatti = () => kapattim;
Y.ogrenciAyar = acik => { kapattim = !acik; VS.depo.yaz('vs-yorum-kapali', kapattim ? '1' : ''); };
/* Art arda yanıtsız kalan isteklerden sonra destek bir süre dinlendirilir; sunucu desteği kapattıysa oturum boyunca istenmez */
let dinlen = 0, seriHata = 0, kapandi = false;
Y.sunulur = v => Y.kip(v) !== 'kapali' && !!Y.kaynak() && !kapandi;
Y.etkin = v => Y.sunulur(v) && !kapattim && Date.now() >= dinlen;

/* Karakterin seçenek listesi: konular (t), gizli bilgiler (s) ve olaya özgü yanıtı olan hazır cümleler (p).
   Liste olay ve karakter değişmedikçe aynı kalır; istemin başı böylece önbellekten yeniden kullanılır. */
function secenekler(c) {
  const cum = (Array.isArray(c.cumleler) ? c.cumleler : []).filter(s => s && String(s.metin || '').trim());
  const ornek = (alan, id) => { const s = cum.find(x => !x.olumsuz && x[alan] === id && !x.ipucu) || cum.find(x => !x.olumsuz && x[alan] === id); return s ? s.metin : ''; };
  const l = [];
  (c.konular || []).forEach((k, i) => l.push({kod: 't' + (i + 1), tur: 'konu', ref: k.id, tanim: kisalt(k.ad, 70), ornek: kisalt(ornek('konu', k.id) || ilkSatir(k.ornek), 120)}));
  (c.bilgiler || []).forEach((b, i) => l.push({kod: 's' + (i + 1), tur: 'bilgi', ref: b.id, tanim: kisalt(b.baslik || b.ad, 70), ornek: kisalt(ornek('bilgi', b.id) || ilkSatir(b.ornek), 120)}));
  let p = 0;
  for (const s of cum) {
    if (s.olumsuz || !String(s.yanit || '').trim() || p >= 8) continue;
    l.push({kod: 'p' + (++p), tur: 'cumle', s, tanim: kisalt(s.metin, 150)});
  }
  return l;
}
function karakterMetni(v, c, l) {
  const m = v.meta || {}, dil = VS.olayDili ? VS.olayDili(v) : 'tr';
  const ogr = m.konum === 'kendisi' ? 'a student speaking as themselves' : 'a student in the role of ' + (m.ogrenciRolu || VS.varsayilanRol(dil));
  const kim = c.ad + (c.rol ? ', ' + c.rol : '') + (c.yas && !String(c.rol || '').includes(String(c.yas)) ? ', ' + c.yas : '');
  const satir = x => x.tur === 'cumle' ? x.kod + ' = ' + (x.s.tur === 'plan' ? 'proposes: ' : 'says: ') + '"' + x.tanim + '"'
    : x.kod + ' = ' + x.tanim + (x.ornek ? ' (e.g. "' + x.ornek + '")' : '');
  return 'Role-play "' + kisalt(m.ad, 90) + '" in ' + (DIL_EN[dil] || 'Turkish') + '. Speaker: ' + ogr + '. Listener: ' + kim + '.\nItems:\n'
    + l.map(satir).join('\n') + (l.length ? '\n' : '') + 'none = no item fits';
}
const ONBELLEK = new WeakMap();
function hazirlik(O, id) {
  let m = ONBELLEK.get(O.motor);
  if (!m) ONBELLEK.set(O.motor, m = {});
  if (!m[id]) {
    const c = O.vaka.karakterler.find(k => k.id === id) || {}, l = secenekler(c);
    m[id] = {l, sistem: SABIT + karakterMetni(O.vaka, c, l), hedefler: l.map(x => x.kod).concat('none'), isindi: 0};
  }
  return m[id];
}
/* Modele verilen bağlam: görüşmenin son birkaç satırı ve yeni cümle */
function istemMetni(ad, gecmis, metin, kaynak) {
  const son = (gecmis || []).slice(-4).map(x => (x.kim === 'ogr' ? 'Student' : ad) + ': ' + kisalt(x.metin, 200));
  return (son.length ? 'Conversation so far:\n' + son.join('\n') + '\n' + (kaynak ? '(' + ad + '\'s last reply was about ' + kaynak + '.)\n' : '') + '\n' : '')
    + 'New sentence from the student: "' + kisalt(metin, 400) + '"';
}
/* Karakterin son sözünün dayandığı konu ya da gizli bilgi (seçenek listesindeki kodu): "bu", "o" gibi sözcüklerin çözülmesine yardım eder */
function sonKaynak(O, id, h) {
  const D = O.motor && O.motor.d[id], k = D && D.kaynak;
  if (!k || k.sira !== O.motor.kayit.length || !['bilgi', 'konu'].includes(k.tur)) return '';
  const x = h.l.find(y => y.tur === k.tur && y.ref === k.id);
  return x ? x.kod : '';
}

async function sunucuSor(h, istem, isit, sure) {
  const ic = new AbortController(), z = setTimeout(() => ic.abort(), sure);
  try {
    const r = await fetch('api/yorumla', {method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: ic.signal,
      headers: {'X-Odak': '1', 'Content-Type': 'application/json'},
      body: JSON.stringify({sistem: h.sistem, istem, hedefler: h.hedefler, eylemler: Y.EYLEMLER, isit: !!isit, jeton: (VS.st.paylasim && VS.st.paylasim.jeton) || ''})});
    /* Yönetici desteği kapattıysa ya da sunucu bu ucu tanımıyorsa oturum boyunca yeniden istenmez */
    if (r.status === 403 || r.status === 404) { kapandi = true; return null; }
    if (!r.ok) return null;
    return await r.json();
  } finally { clearTimeout(z); }
}
async function claudeSor(h, istem, sure) {
  const s = VS.hazirla && VS.hazirla.claude && VS.hazirla.claude();
  if (!s) return null;
  const ic = new AbortController(), z = setTimeout(() => ic.abort(), sure);
  try {
    const j = await s.json(h.sistem + '\n\n' + istem + '\n\nAllowed "t" values: ' + h.hedefler.join(', ') + '. Allowed "a" values: ' + Y.EYLEMLER.join(', ') + '.',
      {signal: ic.signal, modelTier: 'quick', cache: false});
    return j && typeof j === 'object' ? j : null;
  } catch (e) {
    if (e && e.code === 'not_granted') kapandi = true;
    return null;
  } finally { clearTimeout(z); }
}

/* Konuşma açılınca istemin sabit bölümü model sunucusuna önceden işletilir; ilk yorum isteği böylece daha kısa sürer */
Y.isit = (O, id) => {
  if (Y.kaynak() !== 'sunucu' || !Y.etkin(O.vaka)) return;
  const h = hazirlik(O, id);
  if (Date.now() - h.isindi < 240000) return;
  h.isindi = Date.now();
  sunucuSor(h, istemMetni('', [], '...'), true, SURE.isit).catch(() => {});
};

/* Modelin seçimini motorun anlayacağı biçime çevirir. Dönen: {niyet, yorum} */
function cevir(O, id, tn, j, h, sure, kaynak, metin) {
  const t = h.hedefler.includes(j.t) ? j.t : 'none', D = O.motor.d[id] || {acilan: {}};
  /* Soru olmayan bir cümlede "duygu sorma" seçimi, kişinin duygusunun yansıtılmasıdır */
  const duz = metin !== undefined && !/[?？]/.test(metin) && !SORU.some(k => (tn.kod || []).includes(k));
  const a = !Y.EYLEMLER.includes(j.a) ? 'other' : j.a === 'feelings' && duz ? 'empathy' : j.a;
  const ey = EYLEM.find(e => e[0] === a), motor = new Set(tn.kod || []), ek = [];
  let sec = h.l.find(x => x.kod === t);
  /* Öneri bildiren cümle bir gizli bilgiyle eşleştiyse ve o bilgiye bağlı plan cümlesinin dayandığı bilgiler açılmışsa plan seçilir.
     Dayandığı bilgi henüz açılmamış plan cümlesi seçilmez; öneri, motorda erken tavsiye olarak değerlendirilir. */
  const hazir = x => !VS.cumleSonra(x.s).some(b => !D.acilan[b]);
  if (sec && sec.tur === 'bilgi' && a === 'advice') { const p = h.l.find(x => x.tur === 'cumle' && x.s.tur === 'plan' && VS.cumleSonra(x.s).includes(sec.ref) && hazir(x)); if (p) sec = p; }
  if (sec && sec.tur === 'cumle' && !hazir(sec)) sec = null;
  /* İletişim türü yalnızca motorun sözlüğünün bulamadığı yerde eklenir: olumlu tür, motor olumsuz bir kod bulduysa; olumsuz tür, motor
     empati, onaylama, özetleme ya da güvence bulduysa eklenmez */
  /* Soru türü, motorun empati, onaylama, özetleme ya da güvence bulduğu cümleye soru kodu eklemez ("Anlıyorum seni") */
  if (['question', 'clarify', 'feelings'].includes(a)) { if (!SORU.some(k => motor.has(k)) && !['empati', 'onay', 'ozet', 'gizlilik'].some(k => motor.has(k))) ek.push('acik_soru'); }
  else if (OLUMLU.includes(ey[2])) { if (!motor.has(ey[2]) && !OLUMSUZ.some(k => motor.has(k))) ek.push(ey[2]); }
  else if (OLUMSUZ.includes(ey[2])) { if (!motor.has(ey[2]) && !['empati', 'onay', 'ozet', 'gizlilik'].some(k => motor.has(k))) ek.push(ey[2]); }
  let niyet = null;
  if (sec) {
    if (sec.tur === 'cumle') { niyet = VS.cumleNiyeti(sec.s); for (const k of O.motor.cumleKodlari(sec.s)) if (!ek.includes(k)) ek.push(k); }
    else niyet = sec.tur === 'bilgi' ? {bilgi: sec.ref} : {konu: sec.ref};
  } else niyet = {tur: '', bilgi: '', konu: '', yanit: ''};
  /* Model hiçbir hedef seçmediyse motorun anahtar sözcükle bulduğu hedef de bırakılır. Öğretim elemanının yazdığı bir hazır cümleye
     çok benzeyen ifadede motorun eşleşmesi korunur. */
  if (tn.kesin) niyet = null;
  return {niyet, yorum: {kaynak, hedef: sec ? sec.tur + ':' + (sec.ref || sec.kod) : '', eylem: a, kod: ek, sure}};
}

/* Yazılan cümle için modelin yorumunu ister. tn: motorun tanıma sonucu (Motor.tani); gecmis: görüşmenin son satırları.
   Dönen: {niyet, yorum} ya da null (görüşme motorla sürer). */
Y.iste = async (O, id, metin, tn, gecmis) => {
  const kaynak = Y.kaynak();
  if (!kaynak) return null;
  const oz = Y.ozet(O), h = hazirlik(O, id), c = O.vaka.karakterler.find(k => k.id === id) || {};
  const istem = istemMetni(c.ad || 'Person', gecmis, metin, sonKaynak(O, id, h)), t0 = performance.now();
  oz.istek++;
  let j = null;
  try { j = kaynak === 'sunucu' ? await sunucuSor(h, istem, false, SURE.sunucu) : await claudeSor(h, istem, SURE.claude); }
  catch (e) { j = null; }
  const sure = Math.round(performance.now() - t0);
  if (!j || typeof j.t !== 'string' || typeof j.a !== 'string') {
    oz.yanitsiz++;
    if (++seriHata >= 3) { dinlen = Date.now() + 90000; seriHata = 0; }
    return null;
  }
  seriHata = 0;
  oz.yanit++; oz.toplamSure += sure;
  const y = cevir(O, id, tn, j, h, sure, kaynak, metin);
  if (y.niyet || y.yorum.kod.length) oz.uygulanan++;
  return y;
};
/* Görüşmedeki kullanım özeti (rapora geçer) */
Y.ozet = O => (O.yorumOzet = O.yorumOzet || {kip: Y.kip(O.vaka), istek: 0, yanit: 0, yanitsiz: 0, uygulanan: 0, toplamSure: 0});
Y.sifirla = () => { dinlen = 0; seriHata = 0; kapandi = false; };
/* Sınamalar için iç işlevler */
Y._ic = {secenekler, karakterMetni, istemMetni, cevir, hazirlik, sonKaynak, SABIT};
}
