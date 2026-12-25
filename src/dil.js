/* ODAK: dil anlama yardımcıları (dil modeli kullanmaz). Türkçe, İngilizce, İspanyolca, Fransızca, Almanca, İtalyanca, Çince, Japonca, Rusça ve Hintçe.
   Aksansız ve Türkçe karaktersiz yazımı tanıma, basit kök bulma, eş anlamlı genişletme, yazım hatası toleransı
   ve örnek sorulara benzerlik (karakter üçlüleri ve kök örtüşmesi). */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
const D = VS.dil = {};

/* Harfleri sadeleştirir: öğrenciler sık sık "ilac", "agri", "medicacion" gibi yazar.
   Türkçe harfler ve İspanyolca aksanlı harfler aynı biçime indirilir. */
const SADE = {ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', ß: 'ss', œ: 'oe', æ: 'ae'};
/* Çince: geleneksel yazımla yazılan sık karakterler sadeleştirilmiş biçime indirilir */
const T2S = {};
'謝谢為为麼么嗎吗這这說说們们個个會会對对時时間间問问題题覺觉關关係系幫帮難难過过還还沒没誰谁裡里樣样歡欢見见請请讓让聽听擔担憂忧慮虑張张緊紧壓压隱隐錯错應应該该議议總总結结經经歷历開开長长醫医藥药師师護护診诊療疗發发燒烧現现實实歲岁東东車车機机電电話话認认識识從从後后體体頭头點点給给讀读寫写學学覺觉氣气處处麼么夠够邊边無无與与見见兒儿親亲媽妈爸爸愛爱懷怀錢钱買买賣卖傷伤殺杀輕轻殘残尋寻結结'.replace(/(.)(.)/g, (m, a, b) => { T2S[a] = b; return ''; });
D.sade = s => {
  let x = String(s || '');
  if (/[\uff01-\uff5e\uff61-\uff9f]/.test(x)) x = x.normalize('NFKC');
  x = x.toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîûßœæ]/g, c => SADE[c]).normalize('NFD').replace(/[\u0300-\u036f\u093c\u200c\u200d]/g, '').replace(/\u0901/g, '\u0902');
  if (/[\u3400-\u9fff]/.test(x)) x = x.replace(/[\u3400-\u9fff]/g, c => T2S[c] || c);
  /* Japonca: aynı sözcük katakana ya da hiragana ile yazılabilir (クスリ, くすり); katakana hiraganaya indirilir */
  if (/[\u30a1-\u30f6]/.test(x)) x = x.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  return x.normalize('NFC');
};
/* Boşluksuz yazılan diller (Çince, Japonca): sözcük sınırı yoktur, kalıplar metnin içinde aranır */
const CJK = /[\u3040-\u30ff\u31f0-\u31ff\u3400-\u9fff\uf900-\ufaff\uff66-\uff9f]/;
D.bitisik = s => CJK.test(String(s || ''));

/* Kök bulma: sözcük sonundaki çekim eklerini, ünlü uyumunun bütün biçimleriyle, art arda soyar.
   Amaç dilbilgisel çözümleme değil, aynı sözcüğün çekimlerini aynı kalıba indirmektir. */
const EKLER = [
  'diginda', 'tiginda', 'dugunda', 'tugunda', 'yinca', 'yince', 'inca', 'ince', 'unca', 'unce', 'meyi', 'mayi', 'mek', 'mak',
  'misiniz', 'musunuz', 'mısınız', 'müsünüz', 'iyorsunuz', 'iyorum', 'iyorsun', 'iyoruz', 'iyorlar', 'iyor',
  'ecegim', 'acagim', 'ecek', 'acak', 'mistir', 'mustur', 'mis', 'mus', 'dir', 'dur', 'tir', 'tur',
  'larinizi', 'lerinizi', 'larinizin', 'lerinizin', 'lariniz', 'leriniz', 'larimiz', 'lerimiz', 'larini', 'lerini', 'larin', 'lerin', 'lari', 'leri', 'lar', 'ler',
  'inizi', 'unuzu', 'inizin', 'unuzun', 'iniz', 'unuz', 'imiz', 'umuz', 'imi', 'umu', 'ini', 'unu', 'ina', 'une', 'una', 'ine',
  'sini', 'sunu', 'sina', 'sine', 'sinin', 'sunun', 'si', 'su',
  'dan', 'den', 'tan', 'ten', 'nda', 'nde', 'da', 'de', 'ta', 'te', 'ya', 'ye', 'yi', 'yu', 'nin', 'nun', 'in', 'un',
  'la', 'le', 'yla', 'yle', 'mi', 'mu', 'im', 'um', 'in', 'un', 'i', 'u', 'a', 'e'
];
/* İngilizce ve İspanyolca için hafif ek soyma: çoğul, zaman ve türetme ekleri */
const EK_EN = ['ingly', 'edly', 'ations', 'ation', 'ments', 'ment', 'nesses', 'ness', 'ities', 'ity', 'ings', 'ing', 'ies', 'ied', 'ers', 'er', 'ed', 'es', 'ly', 's'];
const EK_ES = ['amientos', 'imientos', 'amiento', 'imiento', 'aciones', 'iciones', 'acion', 'icion', 'mente', 'ando', 'iendo', 'adas', 'idas', 'ados', 'idos', 'ada', 'ida', 'ado', 'ido',
  'aron', 'ieron', 'aste', 'iste', 'ar', 'er', 'ir', 'as', 'es', 'os', 'a', 'o', 'e', 's'];
/* Fransızca, Almanca, İtalyanca, Rusça ve Hintçe için hafif ek soyma; Çince ve Japoncada kalıplar metnin içinde aranır */
const EK_FR = ['issements', 'issement', 'ations', 'ation', 'ements', 'ement', 'ments', 'ment', 'euses', 'euse', 'eux', 'ives', 'ive', 'ifs', 'if', 'ables', 'able', 'ités', 'ité',
  'ées', 'ée', 'aient', 'ait', 'ions', 'ons', 'ent', 'ez', 'er', 'es', 'é', 'e', 's', 'x'].map(D.sade);
const EK_DE = ['ungen', 'ung', 'heiten', 'heit', 'keiten', 'keit', 'lichen', 'licher', 'liches', 'lich', 'ischen', 'ische', 'isch', 'tionen', 'tion', 'innen', 'ern', 'est', 'en', 'er', 'es',
  'em', 'et', 'te', 'st', 'e', 'n', 's', 't'];
const EK_IT = ['amenti', 'amento', 'imenti', 'imento', 'azioni', 'azione', 'mente', 'ando', 'endo', 'iamo', 'ate', 'ati', 'ata', 'ato', 'ute', 'uti', 'uta', 'uto', 'ite', 'iti', 'ita', 'ito',
  'are', 'ere', 'ire', 'ano', 'ono', 'i', 'e', 'a', 'o'];
const EK_RU = ['иями', 'ями', 'ами', 'ого', 'его', 'ому', 'ему', 'ыми', 'ими', 'ость', 'ости', 'ение', 'ения', 'ание', 'ания', 'ться', 'тся', 'ешь', 'ете', 'ите', 'ает', 'яет', 'ует',
  'ают', 'яют', 'уют', 'ала', 'ило', 'али', 'или', 'ой', 'ей', 'ий', 'ый', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие', 'ам', 'ям', 'ах', 'ях', 'ом', 'ем', 'ов', 'ев', 'ть', 'ла', 'ли', 'ло',
  'а', 'я', 'о', 'е', 'ы', 'и', 'у', 'ю', 'ь'].map(D.sade);
const EK_HI = ['ियों', 'ियाँ', 'ियां', 'ाइयाँ', 'ाओं', 'ाएँ', 'ाएं', 'ों', 'ें', 'ाँ', 'ां', 'ी', 'े', 'ा', 'ो'].map(D.sade);
const EK_DIL = {en: EK_EN, es: EK_ES, fr: EK_FR, de: EK_DE, it: EK_IT, ru: EK_RU, hi: EK_HI};
const kokYabanci = (w, ekler) => {
  let s = D.sade(w).replace(/[^\p{L}\p{M}\p{N}]/gu, '');
  if (s.length <= 4) return s;
  for (let tur = 0; tur < 2; tur++) {
    const e = ekler.find(x => s.length - x.length >= 3 && s.endsWith(x) && !(x === 's' && s.endsWith('ss')));
    if (!e) break;
    s = s.slice(0, -e.length);
    if (s.length <= 4) break;
  }
  return s;
};
D.kok = (w, dil = 'tr') => {
  if (dil === 'zh' || dil === 'ja') return D.sade(w).replace(/[^\p{L}\p{M}\p{N}]/gu, '');
  if (EK_DIL[dil]) return kokYabanci(w, EK_DIL[dil]);
  let s = D.sade(w).replace(/[^a-z0-9]/g, '');
  if (s.length <= 4) return s;
  for (let tur = 0; tur < 3; tur++) {
    let kesildi = false;
    for (const e of EKLER) {
      if (s.length - e.length >= 3 && s.endsWith(e)) { s = s.slice(0, -e.length); kesildi = true; break; }
    }
    if (!kesildi || s.length <= 4) break;
  }
  return s;
};

/* Eş anlamlı ve yakın anlamlı küçük kümeler: anahtar sözcüğe bu kümelerin kalıpları da eklenir */
const ES = [
  ['ilac', 'hap', 'tablet', 'recete'], ['para', 'maddi', 'gecim', 'masraf', 'butce'], ['borc', 'kredi', 'taksit'], ['kira', 'ev sahib'],
  ['is', 'calis', 'mesai', 'vardiya'], ['uyku', 'uyu', 'uykusuz'], ['yorgun', 'bitkin', 'halsiz'], ['agri', 'acı', 'sizi'],
  ['alkol', 'icki', 'raki', 'bira', 'sarap'], ['sigara', 'tutun'], ['kavga', 'tartis', 'catis', 'bagir'], ['kork', 'endise', 'kaygi', 'tedirgin'],
  ['uzgun', 'mutsuz', 'keder'], ['yemek', 'beslen', 'ogun', 'diyet'], ['okul', 'ders', 'sinif'], ['arkadas', 'dost'],
  ['kardes', 'abla', 'abi', 'agabey'], ['anne', 'annen', 'anneniz'], ['baba', 'baban', 'babaniz'], ['es', 'esin', 'esiniz', 'koca', 'karin'],
  ['kaza', 'yaralan', 'kesil'], ['bakim', 'servis', 'onarim'], ['makine', 'tezgah', 'torna'], ['gozluk', 'gorme', 'goz'],
  ['tansiyon', 'kan basinc'], ['seker', 'diyabet'], ['bas agri', 'migren'], ['zorba', 'dalga', 'alay', 'dislan']
].map(g => g.map(D.sade));
const ES_EN = [
  ['medication', 'medicine', 'pill', 'tablet', 'drug', 'prescription', 'dose'], ['money', 'financial', 'finance', 'cost', 'afford', 'budget', 'debt', 'loan'], ['job', 'work', 'shift', 'employ'],
  ['sleep', 'insomnia', 'awake'], ['tired', 'exhausted', 'fatigue', 'drained'], ['pain', 'ache', 'hurt', 'sore'], ['alcohol', 'drink', 'beer', 'wine'], ['smok', 'cigarette', 'tobacco', 'vape'],
  ['argue', 'fight', 'conflict', 'shout', 'yell'], ['afraid', 'scared', 'fear', 'worry', 'anxious', 'nervous', 'panic'], ['sad', 'unhappy', 'depress', 'hopeless'], ['eat', 'food', 'meal', 'diet', 'appetite'],
  ['school', 'class', 'course', 'lecture', 'exam'], ['friend', 'mate', 'peer'], ['mother', 'mom', 'mum'], ['father', 'dad'], ['wife', 'husband', 'partner', 'spouse'], ['accident', 'injur', 'wound', 'cut'],
  ['maintenance', 'service', 'repair'], ['machine', 'equipment', 'lathe', 'press', 'pump'], ['blood pressure', 'hypertension'], ['diabetes', 'sugar', 'glucose', 'insulin'], ['headache', 'migraine'],
  ['bully', 'tease', 'mock', 'exclude'], ['deadline', 'schedule', 'delay', 'late'], ['test', 'measure', 'reading', 'sample'], ['safety', 'hazard', 'risk', 'danger']
].map(g => g.map(D.sade));
const ES_ES = [
  ['medicamento', 'medicina', 'pastilla', 'tableta', 'receta', 'farmaco', 'dosis'], ['dinero', 'economico', 'gasto', 'presupuesto', 'deuda', 'pagar', 'prestamo'], ['trabajo', 'empleo', 'turno', 'chamba'],
  ['dormir', 'sueno', 'insomnio', 'desvelo'], ['cansad', 'agotad', 'fatiga'], ['dolor', 'duele', 'molestia'], ['alcohol', 'beber', 'cerveza', 'vino', 'trago'], ['fumar', 'cigarro', 'tabaco'],
  ['pelea', 'discut', 'conflicto', 'grit'], ['miedo', 'preocup', 'ansiedad', 'nervios', 'temor', 'panico'], ['triste', 'deprim', 'desanimad'], ['comer', 'comida', 'dieta', 'apetito'],
  ['escuela', 'clase', 'curso', 'materia', 'examen'], ['amigo', 'amiga', 'companer'], ['madre', 'mama'], ['padre', 'papa'], ['esposa', 'esposo', 'pareja', 'marido'], ['accidente', 'lesion', 'herida', 'cort'],
  ['mantenimiento', 'servicio', 'reparacion'], ['maquina', 'equipo', 'torno', 'prensa', 'bomba'], ['presion', 'hipertension'], ['diabetes', 'azucar', 'glucosa', 'insulina'], ['cabeza', 'migrana', 'jaqueca'],
  ['plazo', 'retraso', 'atraso', 'tarde'], ['prueba', 'medicion', 'lectura', 'muestra'], ['seguridad', 'peligro', 'riesgo']
].map(g => g.map(D.sade));
const ES_FR = [
  ['médicament', 'médoc', 'cachet', 'comprimé', 'pilule', 'ordonnance', 'traitement', 'dose'], ['argent', 'financ', 'coût', 'payer', 'budget', 'dette', 'crédit', 'prêt'], ['travail', 'emploi', 'boulot', 'poste', 'garde'],
  ['sommeil', 'dormir', 'insomnie', 'réveil'], ['fatigué', 'épuisé', 'fatigue', 'crevé'], ['douleur', 'souffr', 'courbatur'], ['alcool', 'boire', 'bière', 'vin'], ['fumer', 'cigarette', 'tabac', 'clope', 'vapot'],
  ['dispute', 'conflit', 'bagarre', 'crier', 'engueul'], ['peur', 'inquiét', 'anxi', 'angoiss', 'stress', 'panique', 'nerv'], ['triste', 'déprim', 'malheureu', 'désespoir'], ['manger', 'repas', 'nourriture', 'alimentation', 'appétit', 'régime'],
  ['école', 'cours', 'classe', 'examen', 'lycée'], ['ami', 'amie', 'copain', 'copine', 'pote', 'camarade'], ['mère', 'maman'], ['père', 'papa'], ['femme', 'mari', 'épouse', 'époux', 'conjoint', 'partenaire'],
  ['accident', 'blessure', 'coupure', 'plaie'], ['maintenance', 'entretien', 'réparation', 'révision'], ['machine', 'équipement', 'presse', 'pompe'], ['tension', 'hypertension'], ['diabète', 'sucre', 'glycémie', 'insuline'],
  ['migraine', 'céphalée'], ['harcèlement', 'harcel', 'moquer', 'exclu'], ['délai', 'échéance', 'retard', 'planning'], ['mesure', 'relevé', 'échantillon', 'analyse'], ['sécurité', 'danger', 'risque']
].map(g => g.map(D.sade));
const ES_DE = [
  ['medikament', 'arznei', 'tablette', 'pille', 'rezept', 'dosis'], ['geld', 'finanz', 'kosten', 'bezahlen', 'budget', 'schulden', 'kredit'], ['arbeit', 'job', 'stelle', 'schicht', 'dienst'],
  ['schlaf', 'schlaflos', 'wach'], ['müde', 'erschöpf', 'kaputt'], ['schmerz', 'weh'], ['alkohol', 'trinken', 'bier', 'wein'], ['rauchen', 'zigarette', 'tabak', 'dampfen'],
  ['streit', 'konflikt', 'schreien', 'anschreien'], ['angst', 'sorge', 'besorgt', 'ängstlich', 'nervös', 'panik', 'unruh'], ['traurig', 'deprimiert', 'niedergeschlagen', 'hoffnungslos'], ['essen', 'mahlzeit', 'appetit', 'diät'],
  ['schule', 'unterricht', 'klasse', 'kurs', 'prüfung', 'vorlesung'], ['freund', 'kumpel', 'kollege'], ['mutter', 'mama'], ['vater', 'papa'], ['ehefrau', 'ehemann', 'partner', 'frau', 'mann'],
  ['unfall', 'verletzung', 'wunde', 'schnitt'], ['wartung', 'instandhaltung', 'reparatur', 'service'], ['maschine', 'anlage', 'drehbank', 'presse', 'pumpe'], ['blutdruck', 'hypertonie', 'bluthochdruck'], ['diabetes', 'zucker', 'blutzucker', 'insulin'],
  ['kopfschmerz', 'migräne'], ['mobbing', 'ärgern', 'auslachen', 'ausgrenzen'], ['frist', 'termin', 'verzögerung', 'verspätung', 'zeitplan'], ['messung', 'messwert', 'probe', 'analyse'], ['sicherheit', 'gefahr', 'risiko']
].map(g => g.map(D.sade));
const ES_IT = [
  ['farmaco', 'farmaci', 'medicina', 'medicinale', 'compressa', 'pillola', 'ricetta', 'dose'], ['soldi', 'denaro', 'finanz', 'costo', 'pagare', 'debito', 'prestito'], ['lavoro', 'impiego', 'turno', 'posto'],
  ['sonno', 'dormire', 'insonnia', 'sveglio'], ['stanco', 'esausto', 'stanchezza', 'sfinito'], ['dolore', 'fastidio'], ['alcol', 'bere', 'birra', 'vino'], ['fumare', 'sigarett', 'tabacco', 'svapo'],
  ['litig', 'conflitto', 'urla', 'discussione'], ['paura', 'preoccup', 'ansia', 'agitazione', 'nervos', 'panico', 'timore'], ['triste', 'depress', 'sconforto'], ['mangiare', 'cibo', 'pasto', 'dieta', 'appetito'],
  ['scuola', 'lezione', 'classe', 'corso', 'esame'], ['amico', 'amica', 'compagno', 'collega'], ['madre', 'mamma'], ['padre', 'papà'], ['moglie', 'marito', 'compagna', 'partner', 'coniuge'],
  ['incidente', 'ferita', 'lesione', 'taglio'], ['manutenzione', 'assistenza', 'riparazione', 'revisione'], ['macchina', 'macchinario', 'impianto', 'tornio', 'pressa', 'pompa'], ['pressione', 'ipertensione'],
  ['diabete', 'zucchero', 'glicemia', 'insulina'], ['emicrania', 'cefalea'], ['bullismo', 'deridere', 'escludere'], ['scadenza', 'ritardo', 'tempistica', 'consegna'], ['misura', 'misurazione', 'lettura', 'campione'],
  ['sicurezza', 'pericolo', 'rischio']
].map(g => g.map(D.sade));
const ES_RU = [
  ['лекарств', 'таблетк', 'препарат', 'рецепт', 'дозировк', 'пилюл'], ['деньг', 'финанс', 'расход', 'бюджет', 'долг', 'кредит', 'плат'], ['работ', 'смен', 'должност', 'служб'],
  ['сон', 'спать', 'бессонниц', 'просып'], ['устал', 'усталост', 'измотан', 'вымотан'], ['боль', 'болит', 'ноет'], ['алкогол', 'выпива', 'пиво', 'вино', 'спиртн'], ['кури', 'сигарет', 'табак', 'вейп'],
  ['ссор', 'конфликт', 'крич', 'руга'], ['страх', 'тревог', 'беспоко', 'волну', 'нерв', 'паник', 'боит'], ['грус', 'печал', 'депресс', 'тоск'], ['питани', 'аппетит', 'диет', 'кушать', 'еда'],
  ['школ', 'урок', 'класс', 'курс', 'экзамен', 'лекци'], ['друг', 'подруг', 'приятел', 'товарищ', 'коллег'], ['мать', 'мама', 'матер'], ['отец', 'папа', 'отц'], ['жена', 'муж', 'супруг', 'партнер'],
  ['авари', 'травм', 'ранен', 'порез'], ['обслуживани', 'ремонт', 'сервис'], ['станок', 'оборудовани', 'машин', 'пресс', 'насос'], ['давлени', 'гипертони'], ['диабет', 'сахар', 'глюкоз', 'инсулин'],
  ['мигрен', 'головн'], ['травл', 'буллинг', 'дразн', 'издева'], ['срок', 'дедлайн', 'задержк', 'опоздан', 'график'], ['измерени', 'показани', 'проб', 'анализ'], ['безопасност', 'опасност', 'риск']
].map(g => g.map(D.sade));
const ES_ZH = [
  ['药', '药物', '药片', '处方', '剂量', '吃药', '服药'], ['钱', '经济', '费用', '花销', '预算', '欠债', '贷款'], ['工作', '上班', '值班', '岗位', '职位'],
  ['睡', '睡眠', '失眠', '熬夜'], ['累', '疲劳', '疲惫', '乏力'], ['痛', '疼', '疼痛', '酸痛'], ['酒', '喝酒', '啤酒', '白酒'], ['烟', '抽烟', '吸烟', '香烟', '电子烟'],
  ['吵架', '争吵', '冲突', '打架'], ['害怕', '担心', '焦虑', '紧张', '恐慌'], ['难过', '伤心', '抑郁', '绝望', '沮丧'], ['吃饭', '饮食', '食欲', '胃口', '节食'],
  ['学校', '上课', '课', '班级', '考试'], ['朋友', '同学', '同事'], ['妈妈', '母亲'], ['爸爸', '父亲'], ['妻子', '丈夫', '老婆', '老公', '配偶', '伴侣'],
  ['事故', '受伤', '伤口', '割伤'], ['维护', '保养', '维修', '检修'], ['机器', '设备', '车床', '压力机', '泵'], ['血压', '高血压'], ['糖尿病', '血糖', '胰岛素'],
  ['头痛', '头疼', '偏头痛'], ['霸凌', '欺负', '嘲笑', '排挤'], ['期限', '截止', '延误', '推迟', '进度'], ['检测', '测量', '读数', '样本', '化验'], ['安全', '危险', '风险']
].map(g => g.map(D.sade));
const ES_HI = [
  ['दवा', 'दवाई', 'गोली', 'टैबलेट', 'पर्ची', 'खुराक'], ['पैसा', 'पैसे', 'खर्च', 'बजट', 'कर्ज', 'लोन'], ['काम', 'नौकरी', 'शिफ्ट', 'ड्यूटी'],
  ['नींद', 'सोना', 'अनिद्रा'], ['थकान', 'थकावट', 'थका', 'थकी'], ['दर्द', 'पीड़ा', 'तकलीफ'], ['शराब', 'पीना', 'बीयर', 'दारू'], ['सिगरेट', 'धूम्रपान', 'बीड़ी', 'तंबाकू'],
  ['झगड़ा', 'लड़ाई', 'बहस', 'चिल्ला'], ['चिंता', 'घबराहट', 'बेचैनी', 'तनाव', 'डर'], ['उदास', 'दुखी', 'निराश', 'अवसाद'], ['खाना', 'भोजन', 'भूख', 'डाइट'],
  ['स्कूल', 'कॉलेज', 'क्लास', 'कक्षा', 'परीक्षा'], ['दोस्त', 'मित्र', 'सहेली', 'साथी'], ['मां', 'माता', 'मम्मी'], ['पिता', 'पापा'], ['पत्नी', 'पति', 'जीवनसाथी'],
  ['दुर्घटना', 'हादसा', 'चोट', 'घाव'], ['रखरखाव', 'मरम्मत', 'सर्विस'], ['मशीन', 'उपकरण', 'खराद', 'पंप'], ['रक्तचाप', 'ब्लड प्रेशर', 'बीपी'], ['डायबिटीज', 'शुगर', 'मधुमेह', 'इंसुलिन'],
  ['सिरदर्द', 'माइग्रेन'], ['धमकाना', 'चिढ़ाना', 'मजाक'], ['डेडलाइन', 'देरी', 'समय सीमा'], ['जांच', 'माप', 'रीडिंग', 'नमूना'], ['सुरक्षा', 'खतरा', 'जोखिम']
].map(g => g.map(D.sade));
const ES_JA = [
  /* Ağrı kesici kümesi ağrı kümesinden önce gelir: "鎮痛剤" ve "痛み止め" içerdikleri "痛" yüzünden ağrıyla eşleşmez */
  ['鎮痛剤', '痛み止め', '鎮痛薬'],
  ['薬', '薬物', '錠剤', '処方', '服薬', '飲み薬', 'くすり'], ['お金', '金銭', '費用', '出費', '借金', 'ローン', '家計', '支払い'], ['仕事', '勤務', '職場', '業務', 'アルバイト', 'シフト'],
  ['眠', '睡眠', '不眠', '寝不足', '夜更かし'], ['疲', '疲れ', '疲労', 'だるい'], ['痛', '痛み', '腹痛'], ['酒', 'お酒', '飲酒', 'ビール', 'アルコール'], ['たばこ', 'タバコ', '煙草', '喫煙', '電子タバコ'],
  ['喧嘩', 'けんか', '口論', '言い争い'], ['怖', '心配', '不安', '緊張', 'パニック'], ['悲し', '落ち込', '憂うつ', '絶望'], ['食事', '食欲', 'ご飯'],
  ['学校', '授業', 'クラス', '試験', 'テスト'], ['友達', '友人', '同級生', '同僚'], ['母', 'お母さん', '母親'], ['父', 'お父さん', '父親'], ['妻', '夫', '配偶者', 'パートナー'],
  ['事故', '怪我', 'けが', '傷'], ['点検', '整備', 'メンテナンス', '保守', '修理'], ['機械', '設備', '装置', 'プレス', 'ポンプ'], ['血圧', '高血圧'], ['糖尿病', '血糖', 'インスリン'],
  ['頭痛', '片頭痛', '偏頭痛'], ['いじめ', 'からかい', '仲間外れ'], ['締め切り', '期限', '納期', '遅れ'], ['検査', '測定', 'サンプル', '試料'], ['安全', '危険', 'リスク']
].map(g => g.map(D.sade));
const harita = l => { const h = new Map(); l.forEach((g, i) => g.forEach(x => { const k = x.split(' ')[0]; if (!h.has(k)) h.set(k, i); })); return h; };
const ES_DIL = {tr: [ES, harita(ES)], en: [ES_EN, harita(ES_EN)], es: [ES_ES, harita(ES_ES)], fr: [ES_FR, harita(ES_FR)], de: [ES_DE, harita(ES_DE)], it: [ES_IT, harita(ES_IT)],
  ru: [ES_RU, harita(ES_RU)], zh: [ES_ZH, harita(ES_ZH)], ja: [ES_JA, harita(ES_JA)], hi: [ES_HI, harita(ES_HI)]};
/* Eş anlamlı sözcükler tam biçimleriyle döner; kök (ilk beş harf) motor tarafında alınır */
D.esAnlam = (kalip, dil = 'tr') => {
  const s = D.sade(kalip), [gruplar, h] = ES_DIL[dil] || ES_DIL.tr;
  /* Çincede kalıp, kümedeki bir sözcüğü içeriyorsa küme eklenir ("吃药" → "药物", "药片") */
  if (CJK.test(s)) {
    for (const [k, i] of h) if (s === k || (CJK.test(k) && s.includes(k))) return gruplar[i].filter(x => !x.includes(' '));
    return [];
  }
  for (const [k, i] of h) if (k.length >= 3 && (s === k || (s.length >= 4 && k.startsWith(s)) || (k.length >= 4 && s.startsWith(k)))) return gruplar[i].filter(x => !x.includes(' '));
  return [];
};

/* Sınırlı Damerau-Levenshtein: iki kalıp en fazla bir düzeltmeyle eşleşiyor mu */
D.yakin = (a, b) => {
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1 || Math.min(la, lb) < 4) return false;
  let i = 0, j = 0, fark = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++fark > 1) return false;
    if (la > lb) i++; else if (lb > la) j++;
    else if (i + 1 < la && a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; }
    else { i++; j++; }
  }
  return fark + (la - i) + (lb - j) <= 1;
};

/* Örnek soru benzerliği: karakter üçlüleri ile kök örtüşmesinin ağırlıklı toplamı */
const DOLGU = {
  tr: new Set(['bir', 've', 'ile', 'de', 'da', 'mi', 'mu', 'mı', 'mü', 'bu', 'su', 'o', 'ne', 'icin', 'gibi', 'cok', 'daha', 'en', 'ki', 'ya', 'hic', 'biraz', 'peki', 'acaba', 'simdi', 'sizin', 'senin', 'sen', 'siz', 'ben', 'bana', 'size', 'sana']),
  en: new Set(['a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'at', 'for', 'with', 'is', 'are', 'was', 'were', 'be', 'been', 'it', 'this', 'that', 'these', 'those', 'you', 'your', 'i', 'me', 'my', 'we', 'our',
    'do', 'does', 'did', 'can', 'could', 'would', 'will', 'about', 'any', 'some', 'just', 'so', 'very', 'please', 'there', 'have', 'has', 'had', 'what', 'how', 'why']),
  es: new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'o', 'de', 'del', 'a', 'al', 'en', 'con', 'por', 'para', 'que', 'es', 'son', 'fue', 'se', 'su', 'sus', 'lo', 'le', 'les', 'me', 'mi', 'mis',
    'te', 'tu', 'tus', 'usted', 'ustedes', 'yo', 'nos', 'este', 'esta', 'eso', 'esa', 'muy', 'mas', 'ya', 'si', 'como', 'hay']),
  fr: new Set(('le la les l un une des de du d et ou a au aux en dans sur pour par avec est sont etait ce cet cette ces ca cela vous votre vos tu ton ta tes je j me m moi mon ma mes nous '
    + 'il elle ils elles on y se s qui que qu quoi ne n pas plus tres bien donc alors si comme mais peut peux pouvez avez as ai ont etes es suis').split(' ')),
  de: new Set(('der die das den dem des ein eine einen einem einer und oder zu im in am an auf fur mit von ist sind war waren sie ihr ihre ihnen du dein deine dich dir ich mir mich mein meine '
    + 'wir uns es er man dass was wie bitte haben hat hast habe kann konnen konnten noch schon mal denn doch auch nicht sehr so gibt').split(' ')),
  it: new Set(('il lo la i gli le un una uno di del della dei delle da dal in nel nella con per su e o a al alla ai che chi cosa come ma se non mi ti ci vi si lei sua suo suoi tuo tua '
    + 'tu io noi voi sono ha hai ho molto piu po qui').split(' ')),
  ru: new Set(('и в во не на с со к ко у о об от до по за из для что как это то вы вас вам ты тебя тебе я меня мне мы нас он она они его ее их ли же бы ну вот так уже еще очень а но или да нет '
    + 'был была было были').split(' ').map(w => D.sade(w))),
  zh: new Set('的了吗呢吧啊呀嘛哦是我你您他她它们这那个一有在和也就都很还要会能可以么'.split('')),
  ja: new Set('はがをにでともへやかねよ'.split('')),
  hi: new Set(('का की के को में से पर है हैं था थी थे और या भी तो ही यह वह ये वे आप आपका आपकी आपके तुम मैं मेरा मेरी मुझे हम हमें क्या कि ने एक कुछ बहुत नहीं हो रहा रही रहे').split(' ').map(w => D.sade(w)))
};
/* Bütün dillerin dolgu sözcükleri: yazım hatası toleransı bu sözcüklere uygulanmaz (İngilizcede "does" ile "dose" eşleşmez) */
D.dolguTum = new Set(Object.values(DOLGU).flatMap(x => [...x]));
/* Yazım hatası sayılmayan yaygın sözcükler: bir içerik sözcüğüne bir harf farkla benzeseler de eşleşmezler ("başka" ile "baskı") */
const YAKIN_DISI = {
  tr: ['başka', 'baştan', 'sonra', 'önce', 'kadar', 'şimdi', 'hangi', 'neden', 'nasıl', 'belki', 'bence', 'sizce', 'tabii', 'evet', 'hayır', 'artık', 'hâlâ', 'yine',
    'gene', 'bile', 'sadece', 'yalnız', 'çünkü', 'fakat', 'ancak', 'yani', 'işte', 'şey', 'şeyi', 'şeyler', 'gerek', 'lazım', 'sanki', 'galiba', 'aslında', 'mesela', 'yoksa', 'tamam'],
  en: ['other', 'others', 'else', 'after', 'before', 'maybe', 'really', 'still', 'again', 'only', 'also', 'because', 'where', 'which', 'while', 'should', 'might',
    'something', 'anything', 'everything', 'nothing', 'thing', 'things', 'okay'],
  es: ['otro', 'otra', 'otros', 'otras', 'algo', 'nada', 'después', 'antes', 'también', 'porque', 'cuando', 'donde', 'ahora', 'todavía', 'quizás', 'bueno', 'entonces',
    'solo', 'siempre', 'nunca', 'mucho', 'mucha', 'poco', 'cosa', 'cosas'],
  fr: ['aider', 'aide', 'aidez', 'autre', 'autres', 'après', 'avant', 'aussi', 'parce', 'quand', 'encore', 'toujours', 'jamais', 'chose', 'choses', 'quelque', 'rien', 'alors', 'bien', 'tout', 'toute', 'tous'],
  de: ['andere', 'anderes', 'anderen', 'nach', 'auch', 'weil', 'wenn', 'noch', 'immer', 'schon', 'etwas', 'nichts', 'dann', 'also', 'viel', 'ganz', 'mehr'],
  it: ['altro', 'altra', 'altri', 'altre', 'dopo', 'anche', 'perché', 'quando', 'ancora', 'sempre', 'qualcosa', 'niente', 'allora', 'cosa', 'cose', 'molto'],
  ru: ['другой', 'другая', 'другое', 'другие', 'после', 'тоже', 'потому', 'когда', 'ещё', 'еще', 'всегда', 'никогда', 'ничего', 'тогда', 'очень', 'может'],
  hi: ['और', 'फिर', 'कुछ', 'भी', 'क्योंकि', 'जब', 'अभी', 'हमेशा', 'कभी']
};
D.yakinDisi = new Set(Object.values(YAKIN_DISI).flatMap(l => l.map(w => D.sade(w))));
const GENEL_KOK = {
  tr: new Set(['yap', 'ol', 'et', 'ne', 'nel', 'neler', 'var', 'yok', 'nasil', 'kac', 'iste', 'bil', 'soyle', 'anlat', 'dusun', 'gel', 'git']),
  en: new Set(['make', 'get', 'know', 'think', 'say', 'want', 'happen', 'thing', 'tell', 'describ', 'explain', 'like', 'going']),
  es: new Set(['hac', 'ten', 'est', 'ser', 'sab', 'dec', 'quer', 'pas', 'cont', 'habl', 'explic', 'cos']),
  fr: new Set(['fair', 'avoir', 'etre', 'dire', 'savoir', 'pens', 'voul', 'pass', 'racont', 'parl', 'expliqu', 'chos', 'aller']),
  de: new Set(['mach', 'hab', 'sein', 'sag', 'wiss', 'denk', 'woll', 'pass', 'erzahl', 'sprech', 'erklar', 'ding', 'geh', 'komm']),
  it: new Set(['fac', 'far', 'aver', 'esser', 'dir', 'sap', 'pens', 'vol', 'succed', 'raccont', 'parl', 'spieg', 'cos']),
  ru: new Set(['дела', 'дел', 'быт', 'говор', 'сказа', 'зна', 'дума', 'хот', 'происход', 'рассказ', 'объясн', 'вещ'].map(w => D.sade(w))),
  zh: new Set(),
  ja: new Set(),
  hi: new Set(['कर', 'हो', 'बता', 'कह', 'जान', 'सोच', 'चाह', 'बात'].map(w => D.sade(w)))
};
/* Bütün dillerin genel fiil kökleri (en az dört harfli): yazım hatası toleransı bu köklerle başlayan sözcüklere uygulanmaz */
const GENEL_TUM = [...new Set(Object.values(GENEL_KOK).flatMap(x => [...x]).filter(x => x.length >= 4))];
D.genelMi = t => { const s = D.sade(t); return GENEL_TUM.some(k => s.startsWith(k)); };
/* Soru kalıbının konu bildirmeyen sözcükleri ("... konusunu anlatır mısınız?", "Could you tell me about ...?"): yazılan sorunun konulara uygunluğu
   bu sözcükler çıkarılarak ölçülür; yoksa aynı kalıpla yazılmış başka bir hazır cümle konunun adından ağır basar */
const KALIP_SOZ = {
  tr: /^(konu(su|sunu|sunda|sundan|suna|yu|da|dan|ya|nun|yla|lar|larda)?|hakkin(da|daki)|ilgili|bilgi|m[iu]s[iu]n([iu]z)?|m[iu]y[iu][mz]|acaba|lutfen|r[iu]ca|isterim|istiyorum|isterdim|anlatir|anlatin|anlatsana|bahseder|bahsedin|bahset|soyler|soyleyin|verir|alabilir|verebilir|ogrenebilir|konusabilir|sorabilir)$/,
  en: /^(could|would|can|please|about|tell|talk|speak|say|let|know|information|info|like|want|wondering|explain|this)$/,
  es: /^(puede|puedes|podria|podrias|hablar|hablarme|contar|contarme|cuenteme|cuentame|decir|decirme|informacion|sobre|acerca|favor|gustaria|quisiera|quiero|saber|explicar|explicarme|esto)$/,
  fr: /^(pouvez|pourriez|peux|parler|parlez|parle|dire|dites|informations?|propos|savoir|voudrais|aimerais|expliquer|expliquez|sujet|ceci|cela|plait)$/,
  de: /^(konnen|konnten|kannst|konntest|sagen|erzahlen|erzahl|dazu|daruber|etwas|mochte|wissen|uber|informationen|bitte|erklaren|mehr)$/,
  it: /^(puo|puoi|potrebbe|potresti|parlare|parlarmi|dirmi|dire|informazioni|vorrei|sapere|questo|spiegare|spiegarmi|riguardo|proposito|favore)$/,
  ru: /^(можете|можешь|могли|расскажите|расскажи|рассказать|скажите|скажи|пожалуйста|хочу|хотел|хотела|узнать|информаци.|информацию|этом|об|про|объясните)$/,
  hi: /^(बारे|बताइए|बताइये|बताएं|बताओ|बता|सकते|सकती|सकता|जानकारी|कृपया|चाहता|चाहती|जानना|दीजिए)$/
};
const KALIP_CJK = {zh: /请问|能不能|可以|能|告诉我|跟我说说|说说|介绍一下|讲讲|一下|是怎么回事|怎么回事|关于|想知道|想了解|了解|吗|呢/g, ja: /について|に関して|教えていただけますか|教えてください|教えて|聞かせてください|話していただけますか|知りたいです|お聞きしたい|のですが|ですか|ますか|でしょうか/g};
D.kalipsiz = (metin, dil = 'tr') => {
  if (KALIP_CJK[dil]) { const y = String(metin).replace(KALIP_CJK[dil], ''); return y.replace(/[\s?？。、，]/g, '').length > 1 ? y : metin; }
  const re = KALIP_SOZ[dil], l = String(metin).split(/\s+/).filter(Boolean), y = re ? l.filter(w => !re.test(D.sade(w).replace(/[^\p{L}\p{M}]/gu, ''))) : l;
  return y.length ? y.join(' ') : metin;
};
D.vektor = (metin, dil = 'tr') => {
  const dolgu = DOLGU[dil] || DOLGU.tr, genel = GENEL_KOK[dil] || GENEL_KOK.tr;
  /* Çincede ve Japoncada sözcük sınırı yoktur: dolgu karakterleri atılır, karakter ikilileri hem kök hem benzerlik birimi olur */
  if (dil === 'zh' || dil === 'ja' || CJK.test(String(metin || ''))) {
    const dc = dil === 'ja' || /[\u3040-\u30ff]/.test(String(metin || '')) ? DOLGU.ja : DOLGU.zh;
    const kok = new Set(), uc = new Map(), ekle = t => { kok.add(t); uc.set(t, (uc.get(t) || 0) + 1); };
    for (const p of D.sade(metin).replace(/[^\p{L}\p{N}]+/gu, ' ').split(/\s+/).filter(Boolean)) {
      if (CJK.test(p)) {
        const c = [...p].filter(ch => !dc.has(ch));
        if (c.length === 1) ekle(c[0]);
        for (let i = 0; i < c.length - 1; i++) ekle(c[i] + c[i + 1]);
      } else if (p.length >= 3) ekle(p);
    }
    let n = 0; uc.forEach(v => { n += v * v; });
    return {kok, uc, n: Math.sqrt(n) || 1};
  }
  const sozcuk = D.sade(metin).replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w && !dolgu.has(w));
  const kok = new Set(sozcuk.map(w => D.kok(w, dil)).filter(k => k.length >= 3 && !genel.has(k)));
  const uc = new Map();
  for (const w of sozcuk) { const s = ' ' + w + ' '; for (let i = 0; i < s.length - 2; i++) { const t = s.slice(i, i + 3); uc.set(t, (uc.get(t) || 0) + 1); } }
  let n = 0; uc.forEach(v => { n += v * v; });
  return {kok, uc, n: Math.sqrt(n) || 1};
};
D.benzerlik = (a, b) => {
  let ic = 0;
  a.uc.forEach((v, t) => { const w = b.uc.get(t); if (w) ic += v * w; });
  const kos = ic / (a.n * b.n);
  let ortak = 0; a.kok.forEach(k => { for (const m of b.kok) if (k === m || (k.length >= 4 && m.length >= 4 && (k.startsWith(m) || m.startsWith(k)))) { ortak++; break; } });
  const jac = a.kok.size && b.kok.size ? ortak / Math.min(a.kok.size, b.kok.size) : 0;
  return 0.55 * kos + 0.45 * jac;
};
/* Serbest yazılan cümlenin olaya özgü hazır cümleye benzerliği: karakter üçlülerinin kosinüsü ile kök örtüşmesinin F1 değeri.
   Kök örtüşmesi iki yönde ölçülür; kısa bir cümlenin uzun bir cümlenin birkaç sözcüğünü içermesi tek başına yüksek puan vermez. */
D.cumleBenzerlik = (a, b) => {
  let ic = 0;
  a.uc.forEach((v, t) => { const w = b.uc.get(t); if (w) ic += v * w; });
  const kos = ic / (a.n * b.n);
  const es = (k, m) => k === m || (k.length >= 4 && m.length >= 4 && (k.startsWith(m) || m.startsWith(k)));
  let oa = 0, ob = 0;
  a.kok.forEach(k => { for (const m of b.kok) if (es(k, m)) { oa++; break; } });
  b.kok.forEach(m => { for (const k of a.kok) if (es(k, m)) { ob++; break; } });
  const p = a.kok.size ? oa / a.kok.size : 0, r = b.kok.size ? ob / b.kok.size : 0;
  const f1 = p + r ? 2 * p * r / (p + r) : 0;
  return 0.5 * kos + 0.5 * f1;
};
D.ornekler = (metin, dil = 'tr') => String(metin || '').split(/\n+/).map(s => s.trim()).filter(s => s.length > 3).map(s => D.vektor(s, dil));
D.enBenzer = (vektor, liste) => liste.reduce((en, o) => Math.max(en, D.benzerlik(vektor, o)), 0);
}
