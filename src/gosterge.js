/* ODAK: karakter göstergeleri kitaplığı.
   Güven ve gerginlik her karakterde bulunur. Göstergeler, bunların yanına olayın amacına göre seçilen durumları ekler: kaygı, ağrı, utanç,
   umut, öz yeterlik, iş birliği isteği, risk farkındalığı gibi. Her gösterge karakterin kendi değeridir (0-100); öğrencinin iletişim
   davranışlarından, açılan bilgilerden, konuşulan konulardan, incelenen nesnelerden, uygulanan eylemlerden, geçen süreden ve etkileşim
   akışından etkilenir. Göstergeler öğrenme-öğretme yaklaşımına ve değerlendirme ölçütüne göre seçilir; hedef konan gösterge puana katılır.
   Davranış etkilerinin büyüklükleri tasarım değeridir ve olay içinde değiştirilebilir; kaynaklar göstergenin ölçtüğü yapıyı tanımlar. */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;

VS.KAYNAKLAR = Object.assign(VS.KAYNAKLAR || {}, {
  zigmond1983: 'Zigmond, A. S., & Snaith, R. P. (1983). The Hospital Anxiety and Depression Scale. Acta Psychiatrica Scandinavica, 67(6), 361–370.',
  hjermstad2011: 'Hjermstad, M. J., Fayers, P. M., Haugen, D. F., Caraceni, A., Hanks, G. W., Loge, J. H., Fainsinger, R., Aass, N., & Kaasa, S. (2011). Studies comparing Numerical Rating Scales, Verbal Rating Scales, and Visual Analogue Scales for assessment of pain intensity in adults: A systematic literature review. Journal of Pain and Symptom Management, 41(6), 1073–1093.',
  tangney1996: 'Tangney, J. P., Miller, R. S., Flicker, L., & Barlow, D. H. (1996). Are shame, guilt, and embarrassment distinct emotions? Journal of Personality and Social Psychology, 70(6), 1256–1269.',
  averill1983: 'Averill, J. R. (1983). Studies on anger and aggression: Implications for theories of emotion. American Psychologist, 38(11), 1145–1160.',
  russell1996: 'Russell, D. W. (1996). UCLA Loneliness Scale (Version 3): Reliability, validity, and factor structure. Journal of Personality Assessment, 66(1), 20–40.',
  chalder1993: 'Chalder, T., Berelowitz, G., Pawlikowska, T., Watts, L., Wessely, S., Wright, D., & Wallace, E. P. (1993). Development of a fatigue scale. Journal of Psychosomatic Research, 37(2), 147–153.',
  cohen1983: 'Cohen, S., Kamarck, T., & Mermelstein, R. (1983). A global measure of perceived stress. Journal of Health and Social Behavior, 24(4), 385–396.',
  sankar2003: 'Sankar, P., Moran, S., Merz, J. F., & Jones, N. L. (2003). Patient perspectives on medical confidentiality: A review of the literature. Journal of General Internal Medicine, 18(8), 659–669.',
  dmello2014: 'D’Mello, S., Lehman, B., Pekrun, R., & Graesser, A. (2014). Confusion can be beneficial for learning. Learning and Instruction, 29, 153–170.',
  oconnor1995: 'O’Connor, A. M. (1995). Validation of a decisional conflict scale. Medical Decision Making, 15(1), 25–30.',
  snyder1991: 'Snyder, C. R., Harris, C., Anderson, J. R., Holleran, S. A., Irving, L. M., Sigmon, S. T., Yoshinobu, L., Gibb, J., Langelle, C., & Harney, P. (1991). The will and the ways: Development and validation of an individual-differences measure of hope. Journal of Personality and Social Psychology, 60(4), 570–585.',
  bandura1977: 'Bandura, A. (1977). Self-efficacy: Toward a unifying theory of behavioral change. Psychological Review, 84(2), 191–215.',
  ryan2000: 'Ryan, R. M., & Deci, E. L. (2000). Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. American Psychologist, 55(1), 68–78.',
  loewenstein1994: 'Loewenstein, G. (1994). The psychology of curiosity: A review and reinterpretation. Psychological Bulletin, 116(1), 75–98.',
  deutsch1949: 'Deutsch, M. (1949). A theory of co-operation and competition. Human Relations, 2(2), 129–152.',
  goodenow1993: 'Goodenow, C. (1993). The psychological sense of school membership among adolescents: Scale development and educational correlates. Psychology in the Schools, 30(1), 79–90.',
  slovic1987: 'Slovic, P. (1987). Perception of risk. Science, 236(4799), 280–285.',
  endsley1995: 'Endsley, M. R. (1995). Toward a theory of situation awareness in dynamic systems. Human Factors, 37(1), 32–64.',
  sweeny2025: 'Sweeny, K. (2025). On (im)patience: A new approach to an old virtue. Personality and Social Psychology Review, 29(2), 145–158.',
  street2009: 'Street, R. L., Jr., Makoul, G., Arora, N. K., & Epstein, R. M. (2009). How does communication heal? Pathways linking clinician–patient communication to health outcomes. Patient Education and Counseling, 74(3), 295–301.'
});

/* Değerlendirme ölçütleri: göstergedeki değişimin öğrencinin hangi yetkinliğini görünür kıldığı */
VS.OLCUT = {iletisim: 'İletişim ve empati', bilgi: 'Bilgi toplama', anlatma: 'Anlaşılır anlatma', degisim: 'Motive etme ve değişim', karar: 'Karar verme ve planlama', ekip: 'Ekip çalışması ve iş birliği',
  guvenlik: 'Güvenlik ve risk', etik: 'Etik ve mahremiyet', izlem: 'Durumu izleme'};

/* Davranış etkilerinde sık kullanılan kümeler */
const kod = o => o;
/* beden: [değer bir üst düzeye çıktığında, bir alt düzeye indiğinde] görülen davranış; etiket: olumsuz düzeyde karakterin adı altında görünen durum */
VS.GOSTERGE = {
  kaygi: {ad: 'Kaygı', iyi: 'dusuk', bas: 65, hedef: 40, acilma: true, olcut: ['iletisim', 'izlem'], yaklasim: ['spikes', 'calgary', 'teachback'], kaynak: ['zigmond1983', 'street2009'],
    aciklama: 'Karakterin duyduğu endişenin düzeyini gösterir; empati, güvence ve anlaşılır bilgi bu düzeyi azaltır.',
    kod: kod({empati: -6, destek: -5, gizlilik: -4, izin: -3, selam: -2, onay: -2, ozet: -2, acik_soru: -1, yargi: 10, suclayici_soru: 8, jargon: 5, seri_kapali: 4, coklu_soru: 3, erken_tavsiye: 3, uzun: 2, tekrar: 2}),
    beden: ['(Ellerini ovuşturur, gözleri kapıya kayar.)', '(Derin bir nefes alır, elleri sakinleşir.)'], etiket: 'Kaygılı',
    iz: /kayg|endişe|korku|tedirgin|panik|anxi|worr|afraid|fear|ansied|preocup|miedo|inqui[eé]t|peur|angst|sorge|ansia|paura|preoccup|焦虑|担心|害怕|不安|心配|тревог|боит|страх|беспоко|चिंता|डर|घबरा/iu},
  agri: {ad: 'Ağrı', iyi: 'dusuk', bas: 60, hedef: 50, dakika: 0.5, olcut: ['izlem', 'bilgi'], yaklasim: ['calgary'], alan: 'saglik', kaynak: ['hjermstad2011'],
    aciklama: 'Karakterin hissettiği ağrının şiddetini gösterir; uzayan sorular ağrıya katlanmayı zorlaştırır, yerinde girişimler ağrıyı hafifletir.',
    kod: kod({empati: -2, destek: -3, uzun: 3, coklu_soru: 2, seri_kapali: 2, tekrar: 3, yargi: 3}),
    beden: ['(Yüzünü buruşturur, bir an nefesini tutar.)', '(Yüzündeki gerginlik hafifler.)'], etiket: 'Ağrısı var',
    iz: /ağrı|sancı|\bpain|\bache|hurts|dolor|douleur|schmerz|dolore|疼|痛|болит|боль|दर्द/iu},
  utanc: {ad: 'Utanç', iyi: 'dusuk', bas: 60, hedef: 35, acilma: true, olcut: ['iletisim', 'etik', 'bilgi'], yaklasim: ['calgary', 'mg'], kaynak: ['tangney1996'],
    aciklama: 'Karakterin anlatacakları nedeniyle küçük düşeceğini düşünme düzeyini gösterir; mahremiyete özen ve yargısız dinleme utancı azaltır.',
    kod: kod({gizlilik: -8, empati: -6, onay: -5, izin: -4, destek: -3, yargi: 14, suclayici_soru: 10, erken_tavsiye: 3, kapali_soru: 1}),
    beden: ['(Başını öne eğer, yüzü kızarır.)', '(Başını kaldırır, göz göze gelmekten kaçınmaz.)'], etiket: 'Utanç içinde',
    iz: /utan|mahcup|ayıp|asham|embarrass|shame|vergü|honte|scham|peinlich|vergogn|羞|丢脸|丢人|恥|стыд|शर्म|लज्जा/iu},
  ofke: {ad: 'Öfke', iyi: 'dusuk', bas: 60, hedef: 35, acilma: true, olcut: ['iletisim', 'ekip'], yaklasim: ['calgary', 'kok_neden', 'gereksinim'], kaynak: ['averill1983'],
    aciklama: 'Karakterin öfkesinin düzeyini gösterir; suçlanmak öfkeyi büyütür, anlaşıldığını hissetmek yatıştırır.',
    kod: kod({empati: -7, ozet: -4, onay: -4, isbirligi: -4, destek: -3, izin: -3, yargi: 14, suclayici_soru: 12, erken_tavsiye: 6, seri_kapali: 4, tekrar: 4, jargon: 3, uzun: 2}),
    beden: ['(Çenesini sıkar, sesi yükselir.)', '(Sesi alçalır, omuzları gevşer.)'], etiket: 'Öfkeli',
    iz: /öfke|sinirl|kızgın|kavga|angry|\banger|furious|enoj|enfad|rabia|col[eè]re|fâch|wütend|\bwut|ärger|arrabbi|rabbia|生气|愤怒|怒|злит|злой|гнев|сердит|गुस्स|क्रोध/iu},
  uzuntu: {ad: 'Üzüntü', iyi: 'dusuk', bas: 70, hedef: 50, olcut: ['iletisim'], yaklasim: ['spikes'], kaynak: ['stroebe1999'],
    aciklama: 'Karakterin taşıdığı üzüntünün ağırlığını gösterir; duygusuna yer açılması bu ağırlığı hafifletir, acele ettirilmesi artırır.',
    kod: kod({empati: -5, destek: -4, onay: -3, ozet: -2, acik_soru: -1, yargi: 12, suclayici_soru: 10, erken_tavsiye: 7, jargon: 3, coklu_soru: 2}),
    beden: ['(Gözleri dolar, bir süre konuşamaz.)', '(Gözlerini siler, sesi biraz toparlanır.)'], etiket: 'Üzgün',
    iz: /üzgün|üzünt|vefat|\byas\b|ölüm|grief|bereave|passed away|\bdied|mourn|duelo|falleci|triste|deuil|d[ée]c[ée]d|trauer|verstorb|gestorben|lutto|decedut|morta|去世|丧|悲|亡くな|死別|умер|утрат|горе|शोक|निधन|देहांत|मृत्यु/iu},
  sucluluk: {ad: 'Suçluluk', iyi: 'dusuk', bas: 60, hedef: 35, acilma: true, olcut: ['iletisim', 'etik'], yaklasim: ['mg', 'kok_neden'], kaynak: ['tangney1996'],
    aciklama: 'Karakterin yaşananlardan kendini sorumlu tutma düzeyini gösterir; onaylanmak ve anlaşılmak suçluluğu azaltır, yargı artırır.',
    kod: kod({empati: -6, onay: -6, destek: -4, ozet: -2, gizlilik: -2, yargi: 14, suclayici_soru: 12, erken_tavsiye: 3}),
    beden: ['(Gözlerini yere indirir, sesi titrer.)', '(Omuzlarından bir yük kalkmış gibi görünür.)'], etiket: 'Suçluluk içinde',
    iz: /suçlu|pişman|guilt|(him|her)self for|culpa|coupab|schuld|\bcolpa|内疚|自责|罪悪|自分を責|вин[ау]|виноват|अपराधबोध|दोषी/iu},
  yalnizlik: {ad: 'Yalnızlık', iyi: 'dusuk', bas: 65, hedef: 45, olcut: ['iletisim'], yaklasim: [], kaynak: ['russell1996'],
    aciklama: 'Karakterin kendini ne kadar yalnız ve desteksiz hissettiğini gösterir; ilgi görmek ve destek yollarını konuşmak yalnızlığı azaltır.',
    kod: kod({empati: -6, destek: -6, isbirligi: -3, selam: -3, acik_soru: -2, onay: -2, yargi: 8, suclayici_soru: 5, kapali_soru: 1, uzun: 1}),
    beden: ['(Bakışları boşluğa dalar.)', '(Size doğru döner, anlatmaya daha istekli görünür.)'], etiket: 'Yalnız',
    iz: /yalnız|kimsesi|tek başına|lonel|\balone|isolat|soledad|aisl|\bseule?\b|solitude|isol|einsam|allein|solitudine|孤独|一个人|独自|ひとり|одино|अकेल/iu},
  yorgunluk: {ad: 'Yorgunluk', iyi: 'dusuk', bas: 60, hedef: 55, dakika: 0.5, olcut: ['izlem', 'guvenlik'], yaklasim: ['risk', 'kapali_dongu', 'bilincli'], kaynak: ['chalder1993'],
    aciklama: 'Karakterin bedensel ve zihinsel yorgunluğunu gösterir; uzun konuşmalar ve art arda gelen sorular yorgunluğu artırır.',
    kod: kod({destek: -5, empati: -4, izin: -2, ozet: -2, uzun: 4, seri_kapali: 4, coklu_soru: 3, tekrar: 4, yargi: 4}),
    beden: ['(Gözlerini ovuşturur, sözleri yavaşlar.)', '(Biraz toparlanır, daha dikkatli dinler.)'], etiket: 'Yorgun',
    iz: /yorgun|bitkin|uykusuz|vardiya|nöbet|\btired|exhaust|fatigue|\bshift|sleep|cansad|agotad|\bturno|fatigu|épuis|müde|erschöpf|schicht|stanc|esaur|\bturni|疲|累|夜班|寝不足|夜勤|устал|смен[аы]|थक|नींद/iu},
  baski: {ad: 'Baskı hissi', iyi: 'dusuk', bas: 65, hedef: 45, acilma: true, olcut: ['iletisim', 'etik', 'ekip'], yaklasim: ['kok_neden', 'sbar', 'snapps', 'kapali_dongu'], kaynak: ['cohen1983'],
    aciklama: 'Karakterin yöneticilerden, aileden ya da süreden gelen baskıyı ne kadar duyduğunu gösterir; güvence ve destek bu baskıyı azaltır.',
    kod: kod({destek: -6, gizlilik: -6, empati: -5, onay: -4, isbirligi: -4, yargi: 10, suclayici_soru: 9, seri_kapali: 4, coklu_soru: 3, erken_tavsiye: 3}),
    beden: ['(Etrafına bakınır, sesini alçaltır.)', '(Rahatlar, daha açık konuşmaya başlar.)'], etiket: 'Baskı altında',
    iz: /baskı|yetiştir|son tarih|teslim|müdür|yönetic|pressure|deadline|quota|\bboss|presión|\bjefe|plazo|pression|délai|druck|\bfrist|vorgesetzt|pressione|scadenz|压力|截止|领导|プレッシャー|締め切り|上司|納期|давлен|срок|начальн|दबाव|समय सीमा/iu},
  sabirsizlik: {ad: 'Sabırsızlık', iyi: 'dusuk', bas: 55, hedef: 40, dakika: 0.8, olcut: ['iletisim', 'karar'], yaklasim: ['sbar', 'cerrahi', 'gereksinim', 'risk'], kaynak: ['sweeny2025'],
    aciklama: 'Karakterin görüşmenin uzamasına karşı sabrının ne kadar azaldığını gösterir; kısa ve net konuşmak, yinelenen sorulardan kaçınmak sabırsızlığı azaltır.',
    kod: kod({ozet: -5, tavsiye: -5, izin: -4, empati: -4, isbirligi: -3, tekrar: 6, uzun: 5, seri_kapali: 4, coklu_soru: 4, suclayici_soru: 6, yargi: 6, jargon: 2}),
    beden: ['(Saatine bakar, ayağını yere vurur.)', '(Acele etmekten vazgeçer, konuşmaya odaklanır.)'], etiket: 'Sabırsız',
    iz: /acele|sabırsız|beklemek|yoğun|hurry|impatien|\brush|waiting|\bbusy|\bprisa|impacien|pressée?\b|eilig|ungeduld|\beile|fretta|impazien|着急|赶时间|不耐烦|急い|忙し|спеш|нетерпел|торопи|जल्दी|बेसब्र/iu},
  direnc: {ad: 'Direnç', iyi: 'dusuk', bas: 60, hedef: 35, acilma: true, olcut: ['degisim', 'iletisim'], yaklasim: ['mg', 'kok_neden', 'risk', 'gereksinim'], kaynak: ['miller2013'],
    aciklama: 'Karakterin konuşulan değişikliğe ya da öneriye karşı direncini gösterir; ikna etmeye çalışmak direnci artırır, kendi nedenlerini dile getirmesine yardım etmek azaltır.',
    kod: kod({empati: -5, ozet: -4, onay: -4, izin: -4, isbirligi: -4, acik_soru: -2, yargi: 13, suclayici_soru: 11, erken_tavsiye: 10, seri_kapali: 3, tekrar: 3}),
    beden: ['(Kollarını kavuşturur, başını iki yana sallar.)', '(Kollarını çözer, sizi dinlemeye başlar.)'], etiket: 'Dirençli',
    iz: /ikna|karşı çık|reddet|gerek yok|resist|refus|reluctan|skeptic|se niega|weiger|widerstand|rifiut|拒绝|抵触|嫌が|拒否|отказ|сопротив|इनकार/iu},
  mahremiyet: {ad: 'Mahremiyet kaygısı', iyi: 'dusuk', bas: 65, hedef: 35, acilma: true, olcut: ['etik', 'iletisim'], yaklasim: ['calgary'], kaynak: ['sankar2003'],
    aciklama: 'Karakterin anlattıklarının başkalarına ulaşmasından duyduğu çekinceyi gösterir; gizlilik güvencesi ve izin istemek bu çekinceyi azaltır.',
    kod: kod({gizlilik: -14, izin: -6, empati: -3, onay: -2, destek: -2, yargi: 9, suclayici_soru: 8, seri_kapali: 3, coklu_soru: 2}),
    beden: ['(Kapıya bakar, sesini fısıltıya indirir.)', '(Kapıya bakmayı bırakır, rahat bir sesle konuşur.)'], etiket: 'Çekingen',
    iz: /gizli|kimse bilmesin|duyulma|mahrem|\bprivate|confiden|\bsecret|privad|secreto|confident|vertraulich|geheim|riservat|segret|保密|隐私|秘密|内緒|тайн|конфиденц|गोपनीय|गुप्त/iu},
  kafa: {ad: 'Kafa karışıklığı', iyi: 'dusuk', bas: 60, hedef: 35, olcut: ['anlatma', 'karar'], yaklasim: ['teachback', 'spikes', 'gereksinim', 'pdo'], kaynak: ['dmello2014', 'schillinger2003'],
    aciklama: 'Karakterin söylenenleri anlamakta ne kadar zorlandığını gösterir; özetler ve gündelik dil karışıklığı giderir, teknik terimler artırır.',
    kod: kod({ozet: -8, tavsiye: -4, isbirligi: -3, acik_soru: -2, onay: -2, empati: -2, jargon: 10, coklu_soru: 6, uzun: 5, seri_kapali: 3, erken_tavsiye: 3}),
    beden: ['(Kaşlarını çatar, söyleneni izlemekte zorlanır.)', '(Yüzündeki şaşkınlık dağılır, başını sallar.)'], etiket: 'Kafası karışık',
    iz: /karışık|anlamadı|kafası|confus|doesn't understand|unclear|confund|no entiende|perdue?\b|verwirr|unklar|困惑|糊涂|不明白|混乱|わからな|запута|непонят|भ्रम|उलझन/iu},
  kararsizlik: {ad: 'Kararsızlık', iyi: 'dusuk', bas: 65, hedef: 40, olcut: ['karar', 'degisim'], yaklasim: ['mg', 'gereksinim'], kaynak: ['oconnor1995'],
    aciklama: 'Karakterin seçenekler arasında ne kadar kararsız kaldığını gösterir; özetler ve seçeneklerin birlikte tartılması kararsızlığı azaltır.',
    kod: kod({ozet: -6, tavsiye: -6, isbirligi: -5, acik_soru: -3, onay: -3, empati: -2, destek: -2, coklu_soru: 5, jargon: 5, erken_tavsiye: 5, uzun: 3, yargi: 6}),
    beden: ['(Bir şey söyleyecek olur, vazgeçer.)', '(Kararını vermiş gibi başını sallar.)'], etiket: 'Kararsız',
    iz: /kararsız|seçenek|ikilem|undecided|decision|choose|dilemma|indecis|decidir|elegir|indécis|choisir|entscheid|unentschl|scegliere|犹豫|选择|决定|迷|決め|選択|решен|выбор|сомнева|निर्णय|दुविधा/iu},
  umut: {ad: 'Umut', iyi: 'yuksek', bas: 35, hedef: 55, acilma: true, olcut: ['iletisim', 'degisim'], yaklasim: ['spikes', 'mg'], kaynak: ['snyder1991'],
    aciklama: 'Karakterin durumun düzelebileceğine ne kadar inandığını gösterir; destek ve ulaşılabilir küçük adımlar umudu artırır.',
    kod: kod({destek: 6, onay: 6, isbirligi: 5, tavsiye: 5, empati: 3, ozet: 3, yargi: -10, suclayici_soru: -6, erken_tavsiye: -4}),
    beden: ['(Gözleri canlanır, hafifçe gülümser.)', '(Omuzları düşer, sesi kısılır.)'], etiket: 'Umutsuz',
    iz: /umut|gelece[kğ]|\bhope|\bfuture|recover|esperan|espoir|hoffnung|speranz|希望|未来|将来|надежд|будущ|उम्मीद|आशा|भविष्य/iu},
  degisim: {ad: 'Değişime isteklilik', iyi: 'yuksek', bas: 30, hedef: 55, olcut: ['degisim'], yaklasim: ['mg'], kaynak: ['miller2013', 'moyers2016'],
    aciklama: 'Karakterin davranışını değiştirmeye ne kadar hazır olduğunu gösterir; kendi gerekçelerini dile getirmesi isteği artırır, erken tavsiye azaltır.',
    kod: kod({onay: 5, empati: 4, ozet: 4, isbirligi: 4, tavsiye: 4, acik_soru: 3, izin: 3, yargi: -12, suclayici_soru: -8, erken_tavsiye: -10, seri_kapali: -3}),
    beden: ['(Öne doğru eğilir, düşünerek başını sallar.)', '(Geriye yaslanır, başını iki yana sallar.)'], etiket: 'Değişime kapalı',
    iz: /sigara|alışkanlık|egzersiz|diyet|\bquit|\bsmok|\bhabit|\bdiet|exercise|dejar de|\bfumar|hábito|arrêter|\bfumer|habitude|aufhören|rauch|gewohnheit|smettere|abitudin|戒|吸烟|习惯|禁煙|習慣|喫煙|бросить|курен|привычк|छोड़|धूम्रपान|आदत/iu},
  ozyeterlik: {ad: 'Öz yeterlik', iyi: 'yuksek', bas: 35, hedef: 55, olcut: ['degisim', 'karar'], yaklasim: ['mg', 'teachback', 'ciraklik', 'snapps', 'bilincli', 'pdo'], kaynak: ['bandura1977'],
    aciklama: 'Karakterin bu işi başarabileceğine ne kadar inandığını gösterir; çabasının fark edilmesi ve uygulanabilir adımlar bu inancı artırır.',
    kod: kod({onay: 7, destek: 4, isbirligi: 4, tavsiye: 4, empati: 2, ozet: 2, yargi: -12, suclayici_soru: -8, jargon: -4, erken_tavsiye: -3}),
    beden: ['(Daha dik durur, sesi netleşir.)', '(Sesi kısılır, cümlesini yarım bırakır.)'], etiket: 'Kendine güveni düşük',
    iz: /yapam|beceremi|başaram|yeterli değil|sınav|can't do|not good enough|\bfail|no puedo|incapa|échou|schaff|versag|durchgefall|non ce la|fallit|不行|不及格|考试|自信|できな|試験|не справ|провал|экзамен|फेल|असफल|परीक्षा/iu},
  motivasyon: {ad: 'Motivasyon', iyi: 'yuksek', bas: 40, hedef: 60, olcut: ['degisim'], yaklasim: ['bilincli', 'ciraklik', 'snapps', 'pdo'], kaynak: ['ryan2000'],
    aciklama: 'Karakterin konuşulan işe ya da hedefe yönelik isteğini gösterir; seçim hakkı tanınması ve çabasının onaylanması isteği artırır.',
    kod: kod({onay: 6, isbirligi: 5, destek: 4, tavsiye: 4, empati: 3, acik_soru: 2, izin: 2, yargi: -12, suclayici_soru: -7, erken_tavsiye: -6, seri_kapali: -2}),
    beden: ['(Gözleri parlar, konuşması canlanır.)', '(İlgisi dağılır, kısa yanıtlar verir.)'], etiket: 'İsteksiz',
    iz: /isteksiz|motivas|devamsız|drop out|motivat|absen|desmotiv|abandonar|abandon|abbrech|demotiv|abbandon|动力|退学|やる気|辞め|мотивац|бросить уч|प्रेरणा/iu},
  merak: {ad: 'Merak', iyi: 'yuksek', bas: 45, hedef: 60, olcut: ['bilgi', 'karar'], yaklasim: ['pdo', 'snapps', 'ciraklik'], kaynak: ['loewenstein1994'],
    aciklama: 'Karakterin konuya duyduğu ilgiyi ve soru sorma isteğini gösterir; açık uçlu sorular merakı artırır, hazır yanıtlar azaltır.',
    kod: kod({acik_soru: 4, isbirligi: 4, ipucu_atif: 4, onay: 3, ozet: 2, izin: 1, uzun: -4, erken_tavsiye: -5, yargi: -9, seri_kapali: -4, jargon: -2}),
    beden: ['(Öne eğilir, ayrıntıları dikkatle izler.)', '(Bakışları başka yöne kayar.)'], etiket: 'İlgisiz',
    iz: /merak|öğrenmek|araştır|curio|\blearn|aprender|apprendre|neugier|\blern|imparar|好奇|学习|興味|любопыт|учит|जिज्ञास|सीख/iu},
  sorumluluk: {ad: 'Sorumluluk alma', iyi: 'yuksek', bas: 40, hedef: 60, olcut: ['guvenlik', 'etik', 'ekip'], yaklasim: ['kok_neden', 'risk'], kaynak: ['edmondson1999'],
    aciklama: 'Karakterin kendine düşen payı ne kadar üstlendiğini gösterir; suçlanmadan konuşmak payını kabul etmesini kolaylaştırır.',
    kod: kod({onay: 5, isbirligi: 5, empati: 4, ozet: 4, tavsiye: 4, gizlilik: 3, acik_soru: 2, yargi: -12, suclayici_soru: -11, erken_tavsiye: -4}),
    beden: ['(Başını sallar, üzerine düşeni not alır.)', '(Omuz silker, konuyu başkasına bırakır.)'], etiket: 'Sorumluluktan uzak',
    iz: /sorumlu|ihmal|responsib|\bduty|negligen|responsab|verantwort|pflicht|责任|責任|ответствен|обязан|जिम्मेदार|ज़िम्मेदार/iu},
  isbirligi: {ad: 'İş birliği isteği', iyi: 'yuksek', bas: 45, hedef: 60, acilma: true, olcut: ['ekip', 'karar'], yaklasim: ['kok_neden', 'cerrahi', 'sbar', 'kapali_dongu', 'gereksinim', 'pdo'], kaynak: ['deutsch1949', 'fisher2011'],
    aciklama: 'Karakterin sizinle ortak bir çözüm arama isteğini gösterir; ortak hedeflerin konuşulması isteği artırır, katı tutum azaltır.',
    kod: kod({isbirligi: 6, empati: 4, ozet: 4, onay: 4, izin: 3, tavsiye: 3, acik_soru: 2, yargi: -12, suclayici_soru: -10, erken_tavsiye: -5, tekrar: -2}),
    beden: ['(Size yaklaşır, önerinizi dikkatle dinler.)', '(Geri çekilir, kollarını kavuşturur.)'], etiket: 'İş birliğine kapalı',
    iz: /ekip|anlaşma|pazarlık|müzakere|tedarik|çatışma|\bteam|negotia|supplier|conflict|equipo|negocia|acuerdo|proveedor|équipe|négoci|fourniss|verhand|lieferant|konflikt|squadra|trattativ|fornitor|accordo|团队|谈判|供应|冲突|チーム|交渉|取引|команд|переговор|поставщ|टीम|बातचीत|आपूर्ति|समझौत/iu},
  aidiyet: {ad: 'Aidiyet', iyi: 'yuksek', bas: 30, hedef: 50, acilma: true, olcut: ['iletisim', 'degisim'], yaklasim: [], kaynak: ['goodenow1993', 'tinto1975'],
    aciklama: 'Karakterin kendini bu gruba, okula ya da kuruma ne kadar ait hissettiğini gösterir; kabul görmek ve destek bulmak aidiyeti artırır.',
    kod: kod({onay: 6, destek: 6, isbirligi: 5, empati: 4, selam: 3, acik_soru: 2, yargi: -12, suclayici_soru: -8, jargon: -2}),
    beden: ['(Gülümser, daha rahat konuşur.)', '(Kendini geri çeker, bakışlarını yere indirir.)'], etiket: 'Dışarıda kalmış',
    iz: /dışlan|arkadaş|yabancı|belong|exclud|fit in|encaj|appart|exclu|zugehör|ausgeschl|apparten|esclus|归属|排斥|朋友|なじ|友達|居場所|принадлеж|чуж|अपनापन|अलग-थलग/iu},
  riskfark: {ad: 'Risk farkındalığı', iyi: 'yuksek', bas: 35, hedef: 60, olcut: ['guvenlik'], yaklasim: ['risk', 'cerrahi'], kaynak: ['slovic1987'],
    aciklama: 'Karakterin, karşı karşıya olduğu tehlikelerin ne kadar farkında olduğunu gösterir; tehlikenin somut biçimde gösterilmesi ve önlemlerin birlikte belirlenmesi farkındalığı artırır.',
    kod: kod({tavsiye: 6, ipucu_atif: 5, ozet: 5, isbirligi: 3, acik_soru: 2, onay: 2, suclayici_soru: -6, yargi: -5, jargon: -2}),
    beden: ['(Durup düşünür, çevresine dikkatle bakar.)', '(Elini sallayarak konuyu geçiştirir.)'], etiket: 'Riskin farkında değil',
    iz: /tehlike|\brisk|\bkaza|koruyucu|güvenlik|hazard|accident|safety|\bguard|peligro|seguridad|danger|sécurité|gefahr|unfall|sicherheit|pericol|sicurezza|危险|事故|安全|危険|опасн|авари|безопасн|खतर|दुर्घटना|सुरक्षा/iu},
  dikkat: {ad: 'Dikkat', iyi: 'yuksek', bas: 45, hedef: 60, olcut: ['anlatma', 'guvenlik', 'ekip'], yaklasim: ['sbar', 'kapali_dongu', 'cerrahi', 'teachback', 'bilincli', 'ciraklik'], kaynak: ['endsley1995'],
    aciklama: 'Karakterin konuşulanlara ne kadar odaklanabildiğini gösterir; kısa ve sıralı konuşmak dikkati toplar, uzun açıklamalar dağıtır.',
    kod: kod({ozet: 6, selam: 3, izin: 3, isbirligi: 3, ipucu_atif: 3, onay: 2, acik_soru: 1, uzun: -6, coklu_soru: -5, jargon: -3, tekrar: -3, yargi: -4}),
    beden: ['(Yaptığı işi bırakır, size döner.)', '(Gözleri başka yere kayar, söyleneni kaçırır.)'], etiket: 'Dikkati dağınık',
    iz: /dikkat|odaklan|dalgın|unut|attention|\bfocus|distract|forget|atenci|distra|olvid|distrai|oubli|aufmerks|ablenk|vergess|attenzion|dimentic|注意|专心|忘|集中|вниман|отвлек|забы|ध्यान|भूल/iu},
  memnuniyet: {ad: 'Memnuniyet', iyi: 'yuksek', bas: 45, hedef: 65, olcut: ['iletisim', 'karar'], yaklasim: ['calgary', 'gereksinim'], kaynak: ['street2009'],
    aciklama: 'Karakterin görüşmenin gidişinden ne kadar hoşnut olduğunu gösterir; anlaşılmak ve net bir sonraki adım memnuniyeti artırır.',
    kod: kod({empati: 4, ozet: 5, tavsiye: 5, onay: 4, izin: 3, isbirligi: 3, selam: 2, destek: 3, yargi: -13, suclayici_soru: -9, tekrar: -4, jargon: -4, coklu_soru: -3, erken_tavsiye: -3}),
    beden: ['(Yüzü aydınlanır, başını onaylar gibi sallar.)', '(İçini çeker, yüzü asılır.)'], etiket: 'Memnuniyetsiz',
    iz: /memnun|şikayet|hizmet|müşteri|complain|customer|\bservice|satisf|queja|cliente|servicio|plainte|\bclient|beschwer|\bkund|zufrieden|reclam|servizi|soddisf|投诉|客户|服务|满意|クレーム|顧客|満足|жалоб|клиент|услуг|довол|शिकायत|ग्राहक|सेवा|संतुष्ट/iu}
};
VS.GOSTERGE_SIRA = Object.keys(VS.GOSTERGE);
/* Düzey adları her göstergede ortaktır */
VS.GOSTERGE_DUZEY = [[70, 'Yüksek'], [40, 'Orta'], [0, 'Düşük']];
/* Göstergenin bilgi açma eşiğine katkısı: başlangıca göre her bir puanlık iyileşme eşiği 0,15 puan düşürür; toplam etki 8 puanla sınırlıdır */
VS.GOSTERGE_ESIK = {oran: 0.15, en: 8};

/* Kitaplıktaki tanımdan karaktere eklenecek gösterge: metinler olayın dilinde yazılır, böylece olay kendi içinde bütün kalır.
   o: {bas, hedef, dakika, goster, ek: [[tür, öğe, değer]…]} (ek etkiler olaydaki bilgi, konu, ipucu ve eylemlere bağlıdır) */
VS.gostergeKur = (tur, dil = 'tr', o = {}) => {
  const K = VS.GOSTERGE[tur], td = m => (VS.td ? VS.td(dil, m) : m);
  if (!K) return null;
  return {id: o.id || tur, tur, ad: td(K.ad), aciklama: td(K.aciklama), iyi: K.iyi, bas: o.bas ?? K.bas, hedef: o.hedef === undefined ? K.hedef : o.hedef, goster: o.goster !== false,
    acilma: !!K.acilma, dakika: o.dakika ?? (K.dakika || 0), dur: o.dur || '', sonra: o.sonra || 0,
    etkiler: Object.entries(K.kod).map(([k, d]) => ({tur: 'kod', ref: k, deger: d})).concat((o.ek || []).map(([t, r, d]) => ({tur: t, ref: r, deger: d}))),
    beden: {artis: td(K.beden[0]), azalis: td(K.beden[1])}, etiket: td(K.etiket), olcut: K.olcut.slice(), kaynak: K.kaynak.slice()};
};
/* Kitaplıkta olmayan, öğretim elemanının tanımladığı gösterge */
VS.gostergeBos = () => ({id: VS.yeniId('g'), tur: 'ozel', ad: '', aciklama: '', iyi: 'yuksek', bas: 50, hedef: null, goster: true, acilma: false, dakika: 0, dur: '', sonra: 0,
  etkiler: [{tur: 'kod', ref: 'empati', deger: 5}, {tur: 'kod', ref: 'yargi', deger: -10}], beden: {artis: '', azalis: ''}, etiket: '', olcut: [], kaynak: []});
/* Eksik ya da bozuk alanları tamamlar */
VS.gostergeDuzelt = l => (Array.isArray(l) ? l : []).filter(g => g && typeof g === 'object' && (g.ad || VS.GOSTERGE[g.tur])).map(g => {
  const K = VS.GOSTERGE[g.tur], sayi = (x, d) => (x === null || x === '' || !Number.isFinite(Number(x)) ? d : Math.max(0, Math.min(100, Number(x))));
  return Object.assign({}, g, {id: String(g.id || g.tur || VS.yeniId('g')), tur: K ? g.tur : 'ozel', ad: String(g.ad || (K ? K.ad : '')), iyi: g.iyi === 'dusuk' || g.iyi === 'yuksek' ? g.iyi : K ? K.iyi : 'yuksek',
    bas: sayi(g.bas, K ? K.bas : 50), hedef: sayi(g.hedef, null), goster: g.goster !== false, etkiler: Array.isArray(g.etkiler) ? g.etkiler : [],
    beden: Object.assign({artis: '', azalis: ''}, g.beden || {}), olcut: (Array.isArray(g.olcut) ? g.olcut : K ? K.olcut.slice() : []).filter(x => VS.OLCUT[x]), kaynak: Array.isArray(g.kaynak) ? g.kaynak : []});
});
/* Göstergesi olabilen karakterler: konuşulan, tanık ve edilgen etmenler (rehberin durumu izlenmez) */
VS.gostergeli = c => !!c && VS.etmenTuru(c) !== 'rehber';
/* Etkileşim akışında kullanılan ölçümler: "karakter:gösterge" ya da olay düzeyindeki ölçek için "olay:ölçek" */
VS.olcumler = v => (v.karakterler || []).filter(VS.gostergeli).flatMap(c => (c.gostergeler || []).map(g => ({ref: c.id + ':' + g.id, ad: g.ad, kar: c.id, sahibi: c.ad, iyi: g.iyi, bas: g.bas, g})))
  .concat(((v.meta && v.meta.olcekler) || []).filter(o => o && o.ad).map((o, i) => ({ref: 'olay:' + (o.id || 'o' + (i + 1)), ad: o.ad, kar: null, sahibi: '', iyi: o.iyi === 'dusuk' ? 'dusuk' : 'yuksek', bas: Number(o.bas) || 0, g: o})));

/* ---------- Seçim ve öneri ----------
   Süzme: yaklaşım ve değerlendirme ölçütü. Sıralama: olaya uygulanan yaklaşım, karakterin ve olayın metnindeki izler, alan. */
VS.gostergeListe = (o = {}) => VS.GOSTERGE_SIRA.filter(k => { const G = VS.GOSTERGE[k]; return (!o.yaklasim || G.yaklasim.includes(o.yaklasim)) && (!o.olcut || G.olcut.includes(o.olcut)); });
const metni = c => [c.rol, c.acilis].concat((c.konular || []).flatMap(k => [k.ad, k.acik, k.temkinli]), (c.bilgiler || []).flatMap(b => [b.baslik, b.acilis, b.devam, b.ima, b.kacamak])).filter(Boolean).join(' \n');
const SAGLIK = /sağlık|hemşire|hekim|doktor|hasta|klinik|tıp|ameliyat|ebelik|eczac|health|nurs|physician|doctor|patient|clinic|medic|pharma|salud|enfermer|médic|paciente|santé|infirmi|gesundheit|pflege|arzt|ärzt|salute|infermier|paziente|健康|护理|医|患者|看護|薬|здоров|медсест|врач|пациент|स्वास्थ्य|नर्स|डॉक्टर|मरीज|चिकित्स/iu;
/* Ağrı yalnızca ağrıdan söz eden karaktere ya da ağrının konu olduğu bir olaydaki hastaya önerilir */
const HASTA = /hasta(?!ne|l[ıi]k| ?yak[ıi]n)|patient|paciente|paziente|пациент|больн|患者|病人|मरीज|रोगी/iu;
/* Role göre öne alınan göstergeler: hasta yakını, yönetici, çalışan ya da öğrenci olaya başka bir durumla girer. İlk uyan satır geçerlidir */
const ROL_IZ = [
  [/(^|[^\p{L}])(eş(i|im)?|anne\p{L}*|baba\p{L}*|kız(ı|ım)|oğl\p{L}*|kardeş\p{L}*|yakın(ı|ım)|refakat\p{L}*|bakıcı\p{L}*|veli(si)?)([^\p{L}]|$)|\b(spouse|wife|husband|mother|father|daughter|son|sister|brother|relative|caregiver|parent)\b|espos[oa]|madre|padre|\bhij[oa]|familiar|cuidador|épou[sx]|\bmari\b|mère|père|\bfils\b|\bfille\b|proche|ehefrau|ehemann|mutter|vater|tochter|\bsohn|angehörig|moglie|marito|figli[oa]|家属|家族|妻|丈夫|夫|母|父|女儿|儿子|娘|息子|жена|муж|мать|отец|дочь|сын|родствен|पत्नी|पति|माँ|माता|पिता|बेट|परिजन/iu, ['kaygi', 'isbirligi', 'kafa']],
  [/müşteri|paydaş|client|customer|stakeholder|\bkund|客户|顧客|клиент|заказчик|ग्राहक/iu, ['memnuniyet', 'sabirsizlik', 'kararsizlik']],
  [/müdür|yönetici|amir|(^|[^\p{L}])şef|usta(sı)?([^\p{L}]|$)|başkan|manager|supervisor|foreman|director|\bjefe|gerente|encargad|responsable|directeur|leiter|vorgesetzt|\bcapo|responsabile|direttore|经理|主管|领导|部長|課長|上司|管理者|начальник|руковод|директор|प्रबंधक|पर्यवेक्षक|निदेशक/iu, ['baski', 'sabirsizlik', 'sorumluluk']],
  [/öğrenci|stajyer|student|trainee|estudiante|alumn|étudiant|élève|studier|schüler|学生|実習生|студент|ученик|छात्र|विद्यार्थी/iu, ['ozyeterlik', 'motivasyon', 'kaygi', 'aidiyet']],
  [/işçi|operatör|teknisyen|çalışan|hemşire|asistan|sürücü|worker|operator|technician|employee|\bnurse|driver|obrer|operari|técnic|emplead|enfermer|ouvri|technicien|employé|infirmi|arbeiter|techniker|pflege|operai|tecnic|dipendent|infermier|工人|技术员|员工|护士|作業員|技術者|従業員|看護師|рабоч|техник|сотрудник|медсест|कर्मचारी|तकनीशियन|नर्स/iu, ['yorgunluk', 'riskfark', 'baski']],
  [HASTA, ['kaygi', 'umut', 'ozyeterlik']]
];
/* Karakter için önerilen göstergeler: [{tur, puan, neden: 'yaklasim'|'olcut'|'iz'|'olay'|'rol'|'genel'}] (en çok n; olumlu ve olumsuz yönlü göstergeler birlikte) */
VS.gostergeOner = (v, c, n = 3) => {
  if (!VS.gostergeli(c) || VS.etmenTuru(c) === 'edilgen') return [];
  const y = v.meta && v.meta.yaklasim && v.meta.yaklasim.id, km = metni(c), om = [v.meta && v.meta.ad, v.meta && v.meta.alan, v.meta && v.meta.brifing, v.meta && v.meta.ogrenciRolu].filter(Boolean).join(' \n');
  const saglik = SAGLIK.test(om), var_ = new Set((c.gostergeler || []).map(g => g.tur)), olcutler = (v.meta && v.meta.olcutler) || [];
  const kullanim = {}, rolT = (ROL_IZ.find(([re]) => re.test(c.rol || '')) || [])[1] || [];
  for (const x of v.karakterler || []) if (x.id !== c.id) for (const g of x.gostergeler || []) kullanim[g.tur] = (kullanim[g.tur] || 0) + 1;
  const l = VS.GOSTERGE_SIRA.filter(k => !var_.has(k)).map(k => {
    const G = VS.GOSTERGE[k];
    if (G.alan === 'saglik' && !saglik) return null;
    const iz = (km.match(new RegExp(G.iz.source, 'giu')) || []).length, oiz = G.iz.test(om);
    if (k === 'agri' && !iz && !(oiz && HASTA.test(c.rol || ''))) return null;
    let p = 0, neden = 'genel';
    if (iz) { p += 3 + Math.min(3, iz - 1); neden = 'iz'; }
    if (oiz) { p += 1.5; if (neden === 'genel') neden = 'olay'; }
    if (y && G.yaklasim.includes(y)) { p += 3; if (!iz) neden = 'yaklasim'; }
    const ol = G.olcut.filter(x => olcutler.includes(x)).length;
    if (ol) { p += 1.5 + 0.5 * ol; if (neden === 'genel') neden = 'olcut'; }
    const ri = rolT.indexOf(k);
    if (ri >= 0) { p += 2.6 - 0.2 * ri; if (neden === 'genel') neden = 'rol'; }
    /* Aynı gösterge başka karakterde de varsa geriye düşer: karakterler birbirinden ayrışır */
    return {tur: k, puan: p - 1.5 * (kullanim[k] || 0), neden};
  }).filter(Boolean).sort((a, b) => b.puan - a.puan || VS.GOSTERGE_SIRA.indexOf(a.tur) - VS.GOSTERGE_SIRA.indexOf(b.tur));
  const sec = l.filter(x => x.puan > 0).slice(0, n);
  const yedek = {dusuk: saglik ? ['kaygi', 'direnc', 'yorgunluk'] : ['direnc', 'kaygi', 'baski'], yuksek: saglik ? ['umut', 'ozyeterlik', 'isbirligi'] : ['isbirligi', 'motivasyon', 'umut']};
  const ekle = yon => { const g = yedek[yon].filter(k => !var_.has(k) && !sec.some(x => x.tur === k)).sort((a, b) => (kullanim[a] || 0) - (kullanim[b] || 0))[0]; return g ? {tur: g, puan: 0, neden: 'genel'} : null; };
  for (const yon of ['dusuk', 'yuksek']) if (sec.length < Math.min(2, n) && !sec.some(x => VS.GOSTERGE[x.tur].iyi === yon)) { const g = ekle(yon); if (g) sec.push(g); }
  /* Yalnız olumsuz ya da yalnız olumlu yönlü göstergeler seçildiyse sonuncusu diğer yöndeki en uygun göstergeyle değişir */
  if (sec.length > 1 && new Set(sec.map(x => VS.GOSTERGE[x.tur].iyi)).size === 1) {
    const ters = VS.GOSTERGE[sec[0].tur].iyi === 'dusuk' ? 'yuksek' : 'dusuk', d = l.find(x => VS.GOSTERGE[x.tur].iyi === ters && x.puan > 0) || ekle(ters);
    if (d) sec[sec.length - 1] = d;
  }
  return sec;
};
/* Başlangıç değeri karakterin güven ve gerginliğine göre ayarlanır: gergin ve çekingen karakterde olumsuz göstergeler daha yüksek başlar */
VS.gostergeBas = (tur, c) => {
  const G = VS.GOSTERGE[tur], k = c.kisilik || {}, z = ((Number(k.gerginlik) || 30) - (Number(k.guven) || 40)) / 100;
  return Math.max(10, Math.min(90, Math.round((G.bas + (G.iyi === 'dusuk' ? 1 : -1) * z * 20) / 5) * 5));
};
}
