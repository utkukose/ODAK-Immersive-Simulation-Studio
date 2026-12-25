/* ODAK: pedagojik yaklaşımlar kitaplığı ve tasarım sihirbazı.
   Her yaklaşım kaynaklarıyla birlikte olaya uygulanabilecek bir plan üretir: öğrencinin sözlerinden izlenen adımlar,
   brifinge ek, karakterlere konuşma konuları, etkileşim önerileri, gerekirse karakter ve nesne, çözümleme soruları.
   Etkileşim önerileri öğretim elemanı onaylayana kadar öğrencinin oturumunda çalışmaz; eklenen her öğe sonradan düzenlenebilir. */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
const esc = s => (VS.esc ? VS.esc(s) : String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])));
const L = (tr, en, es) => ({tr, en, es});

/* Kaynaklar (APA 7) */
const KAYNAK = {
  baile2000: 'Baile, W. F., Buckman, R., Lenzi, R., Glober, G., Beale, E. A., & Kudelka, A. P. (2000). SPIKES-A six-step protocol for delivering bad news: Application to the patient with cancer. The Oncologist, 5(4), 302–311.',
  kurtz1996: 'Kurtz, S. M., & Silverman, J. D. (1996). The Calgary-Cambridge Referenced Observation Guides: An aid to defining the curriculum and organizing the teaching in communication training programmes. Medical Education, 30(2), 83–89.',
  kurtz2003: 'Kurtz, S., Silverman, J., Benson, J., & Draper, J. (2003). Marrying content and process in clinical method teaching: Enhancing the Calgary-Cambridge guides. Academic Medicine, 78(8), 802–809.',
  miller2013: 'Miller, W. R., & Rollnick, S. (2013). Motivational interviewing: Helping people change (3rd ed.). Guilford Press.',
  moyers2016: 'Moyers, T. B., Rowell, L. N., Manuel, J. K., Ernst, D., & Houck, J. M. (2016). The Motivational Interviewing Treatment Integrity code (MITI 4): Rationale, preliminary reliability and validity. Journal of Substance Abuse Treatment, 65, 36–42.',
  schillinger2003: 'Schillinger, D., Piette, J., Grumbach, K., Wang, F., Wilson, C., Daher, C., Leong-Grotz, K., Castro, C., & Bindman, A. B. (2003). Closing the loop: Physician communication with diabetic patients who have low health literacy. Archives of Internal Medicine, 163(1), 83–90.',
  haig2006: 'Haig, K. M., Sutton, S., & Whittington, J. (2006). SBAR: A shared mental model for improving communication between clinicians. Joint Commission Journal on Quality and Patient Safety, 32(3), 167–175.',
  wolpaw2003: 'Wolpaw, T. M., Wolpaw, D. R., & Papp, K. K. (2003). SNAPPS: A learner-centered model for outpatient education. Academic Medicine, 78(9), 893–898.',
  hargestam2013: 'Härgestam, M., Lindkvist, M., Brulin, C., Jacobsson, M., & Hultin, M. (2013). Communication in interdisciplinary teams: Exploring closed-loop communication during in situ trauma team training. BMJ Open, 3(10), e003525.',
  gaba2001: 'Gaba, D. M., Howard, S. K., Fish, K. J., Smith, B. E., & Sowb, Y. A. (2001). Simulation-based training in anesthesia crisis resource management (ACRM): A decade of experience. Simulation & Gaming, 32(2), 175–193.',
  haynes2009: 'Haynes, A. B., Weiser, T. G., Berry, W. R., Lipsitz, S. R., Breizat, A.-H. S., Dellinger, E. P., Herbosa, T., Joseph, S., Kibatala, P. L., Lapitan, M. C. M., Merry, A. F., Moorthy, K., Reznick, R. K., Taylor, B., & Gawande, A. A. (2009). A surgical safety checklist to reduce morbidity and mortality in a global population. New England Journal of Medicine, 360(5), 491–499.',
  ohno1988: 'Ohno, T. (1988). Toyota production system: Beyond large-scale production. Productivity Press.',
  ishikawa1986: 'Ishikawa, K. (1986). Guide to quality control (2nd rev. ed.). Asian Productivity Organization.',
  card2017: 'Card, A. J. (2017). The problem with ‘5 whys’. BMJ Quality & Safety, 26(8), 671–677.',
  ferrari2016: 'Ferrari, A., Spoletini, P., & Gnesi, S. (2016). Ambiguity and tacit knowledge in requirements elicitation interviews. Requirements Engineering, 21(3), 333–355.',
  fine1971: 'Fine, W. T. (1971). Mathematical evaluations for controlling hazards. Journal of Safety Research, 3(4), 157–166.',
  kinney1976: 'Kinney, G. F., & Wiruth, A. D. (1976). Practical risk analysis for safety management (NWC Technical Publication 5865). Naval Weapons Center.',
  isg2012: 'İş Sağlığı ve Güvenliği Risk Değerlendirmesi Yönetmeliği. (2012, 29 Aralık). Resmî Gazete (Sayı: 28512).',
  barrows1996: 'Barrows, H. S. (1996). Problem-based learning in medicine and beyond: A brief overview. New Directions for Teaching and Learning, 1996(68), 3–12.',
  hmelosilver2004: 'Hmelo-Silver, C. E. (2004). Problem-based learning: What and how do students learn? Educational Psychology Review, 16(3), 235–266.',
  collins1991: 'Collins, A., Brown, J. S., & Holum, A. (1991). Cognitive apprenticeship: Making thinking visible. American Educator, 15(3), 6–11, 38–46.',
  wood1976: 'Wood, D., Bruner, J. S., & Ross, G. (1976). The role of tutoring in problem solving. Journal of Child Psychology and Psychiatry, 17(2), 89–100.',
  ericsson2004: 'Ericsson, K. A. (2004). Deliberate practice and the acquisition and maintenance of expert performance in medicine and related domains. Academic Medicine, 79(10 Suppl.), S70–S81.',
  ericsson2008: 'Ericsson, K. A. (2008). Deliberate practice and acquisition of expert performance: A general overview. Academic Emergency Medicine, 15(11), 988–994.',
  /* Olaya özgü ölçeklerin dayandığı ek kaynaklar */
  thim2012: 'Thim, T., Krarup, N. H. V., Grove, E. L., Rohde, C. V., & Løfgren, B. (2012). Initial assessment and treatment with the Airway, Breathing, Circulation, Disability, Exposure (ABCDE) approach. International Journal of General Medicine, 5, 117–121.',
  tinto1975: 'Tinto, V. (1975). Dropout from higher education: A theoretical synthesis of recent research. Review of Educational Research, 45(1), 89–125.',
  stroebe1999: 'Stroebe, M., & Schut, H. (1999). The dual process model of coping with bereavement: Rationale and description. Death Studies, 23(3), 197–224.',
  fisher2011: 'Fisher, R., Ury, W., & Patton, B. (2011). Getting to yes: Negotiating agreement without giving in (3rd ed.). Penguin Books.',
  edmondson1999: 'Edmondson, A. (1999). Psychological safety and learning behavior in work teams. Administrative Science Quarterly, 44(2), 350–383.',
  steneck2006: 'Steneck, N. H. (2006). Fostering integrity in research: Definitions, current knowledge, and future directions. Science and Engineering Ethics, 12(1), 53–74.',
  gillespie2012: 'Gillespie, L. D., Robertson, M. C., Gillespie, W. J., Sherrington, C., Gates, S., Clemson, L., & Lamb, S. E. (2012). Interventions for preventing falls in older people living in the community. Cochrane Database of Systematic Reviews, 2012(9), Article CD007146.',
  bordin1979: 'Bordin, E. S. (1979). The generalizability of the psychoanalytic concept of the working alliance. Psychotherapy: Theory, Research & Practice, 16(3), 252–260.'
};
/* Olaya özgü ölçekler de bu kaynakları kullanır (rapor ve tasarım ekranı) */
VS.KAYNAKLAR = Object.assign(VS.KAYNAKLAR || {}, KAYNAK);
const ALAN = [['saglik', 'Tıp ve sağlık'], ['muhendislik', 'Mühendislik'], ['genel', 'Her alan']];
/* Yaklaşımlar yalnızca ders ve kurum içi eğitim olaylarında sunulur */
const UYGUN_TUR = ['ders', 'kurum'];

/* Adım koşulları: davranış kodu (motorun iletişim kodları) ya da öğrencinin sözlerinde geçen ifade */
const D = (ref, en = 1, olumsuz = false) => ({tur: 'davranis', ref, en, olumsuz});
const I = (ref, en = 1) => ({tur: 'ifade', ref, en});
const GUNLUK = ['jargon', 'Teknik terimden kaçınılması', 'Avoiding technical jargon', 'Evitar la jerga técnica'];
const jargonAdim = id => [id, L(GUNLUK[1], GUNLUK[2], GUNLUK[3]), D('jargon', 1, true)];
/* Konuşma konusu: kime (muhatap ya da yaklaşımın eklediği karakter), ad, anahtar sözcükler, yanıt (her satır bir söyleyiş) */
const K = (kime, ad, anahtar, metin, tekrarli = false) => ({kime, ad, anahtar, metin, tekrarli});
const bildirim = (ad, gerekce, tetik, metin, tekrar = 'her') => ({ad, gerekce, tekrar, tetik, etkiler: [{tur: 'bildirim', metin}]});

const Y = {
  spikes: {
    ad: L('SPIKES: Kötü haber verme', 'SPIKES: Breaking bad news', 'SPIKES: Comunicar malas noticias'), alan: 'saglik', sirali: true, goster: false, kaynak: ['baile2000'],
    kisa: 'Kötü haberi ortam, algı, davet, bilgi, duygu ve strateji adımlarıyla veren altı adımlı protokol.',
    aciklama: 'SPIKES, kötü haber verme görüşmesini altı adıma ayıran bir protokoldür: Ortamın hazırlanması (Setting), kişinin durumu nasıl algıladığının öğrenilmesi (Perception), ne kadar bilgi istediğinin sorulması (Invitation), bilginin bir uyarı cümlesiyle ve sade bir dille verilmesi (Knowledge), duygulara empatiyle karşılık verilmesi (Emotions) ve planın özetlenmesi (Strategy and Summary) [1]. ODAK bu adımları öğrencinin sözlerinden izler ve raporda hangi adımın hangi sırayla uygulandığını gösterir.',
    istem: 'Olay kötü bir haberin (tanı, beklenmeyen bir sonuç ya da kayıp) verilmesini gerektirmelidir. Haberi alacak karakter durumu henüz bilmemeli, kaygılı olmalı ve haberden sonra duygusal tepki göstermelidir. Öğrenci haberi veren meslek elemanıdır.',
    adimlar: [
      ['S', L('Ortamın hazırlanması ve tanışma', 'Setting up the interview and introductions', 'Preparar el entorno y presentarse'), D('selam')],
      ['P', L('Kişinin durumu nasıl algıladığının sorulması', 'Asking what the person already knows', 'Preguntar qué sabe la persona'),
        I(L('ne biliyorsunuz, ne söylendi, ne anlattılar, nasıl anladınız, ne düşünüyorsunuz', 'what do you know, what have you been told, what is your understanding, what do you understand', 'qué sabe, qué le han dicho, qué le explicaron, qué entiende'))],
      ['I', L('Ne kadar bilgi istendiğinin sorulması', 'Asking how much the person wants to know', 'Preguntar cuánto quiere saber la persona'),
        I(L('ne kadar bilmek, ayrıntılı bilgi, anlatmamı ister, açıklamamı ister', 'how much would you like, how much do you want to know, would you like me to explain, in detail', 'cuánto quiere saber, quiere que le explique, quiere que le cuente, con detalle'))],
      ['K', L('Haberin bir uyarı cümlesiyle ve sade dille verilmesi', 'Giving a warning shot and clear information', 'Dar un aviso previo e información clara'),
        I(L('maalesef, üzgünüm, kötü haber, iyi haber değil, söylemem gereken', 'unfortunately, i am afraid, sorry to tell you, bad news, not good news', 'lamentablemente, desafortunadamente, siento decirle, malas noticias, no son buenas noticias'))],
      ['E', L('Duygulara empatiyle karşılık verilmesi', 'Responding to emotions with empathy', 'Responder a las emociones con empatía'), D('empati')],
      ['S2', L('Planın birlikte konuşulup özetlenmesi', 'Discussing and summarising the plan', 'Hablar y resumir el plan'), D('ozet')],
      jargonAdim('J')
    ],
    brifing: L('Bu görüşmede SPIKES adımlarını izleyiniz: Ortamı hazırlayınız, kişinin ne bildiğini sorunuz, ne kadar bilgi istediğini öğreniniz, haberi sade bir dille veriniz, duygulara empatiyle karşılık veriniz ve planı özetleyiniz.',
      'Follow the SPIKES steps in this conversation: prepare the setting, ask what the person knows, find out how much they want to know, share the news in plain language, respond to emotions with empathy and summarise the plan.',
      'Siga los pasos de SPIKES en esta conversación: prepare el entorno, pregunte qué sabe la persona, averigüe cuánto quiere saber, dé la noticia con un lenguaje sencillo, responda a las emociones con empatía y resuma el plan.'),
    sorular: [
      L('Haberi vermeden önce kişinin durumu nasıl algıladığını öğrendiniz mi? Bu bilgi anlatımınızı nasıl etkiledi?', 'Did you find out how the person understood the situation before sharing the news? How did that shape what you said?', '¿Averiguó cómo entendía la persona la situación antes de dar la noticia? ¿Cómo influyó eso en lo que dijo?'),
      L('Kişinin ilk duygusal tepkisine nasıl karşılık verdiniz? Başka ne söyleyebilirdiniz?', "How did you respond to the person's first emotional reaction? What else could you have said?", '¿Cómo respondió a la primera reacción emocional de la persona? ¿Qué más podría haber dicho?')],
    konular: [K('muhatap', L('Kötü haberin verilmesi', 'Hearing the bad news', 'Recibir la mala noticia'), null,
      L('Nasıl yani? Ne demek istiyorsunuz?\nBir dakika... Kötü bir şey mi var?', 'What do you mean?\nWait... Is it something bad?', '¿Cómo dice? ¿Qué quiere decir?\nUn momento... ¿Es algo malo?'))],
    konuAnahtar: {0: 'K'},
    akis: (p, dil) => p.muhatap ? [{ad: L('Uyarı cümlesinin ardından gerginlik', 'Tension after the warning shot', 'Tensión tras el aviso previo'),
      gerekce: 'Uyarı cümlesinin ardından karakterin gerginliği artar; öğrencinin duygulara empatiyle karşılık vermesi için bir an oluşur.', tekrar: 'bir',
      tetik: {tur: 'soz', karakter: p.muhatap.id, anahtar: p.anahtar('K')}, etkiler: [{tur: 'duygu', karakter: p.muhatap.id, guven: 0, gerginlik: 10}]}] : []
  },

  calgary: {
    ad: L('Calgary–Cambridge görüşme rehberi', 'Calgary–Cambridge guide', 'Guía Calgary-Cambridge'), alan: 'saglik', sirali: true, goster: false, kaynak: ['kurtz1996', 'kurtz2003'],
    kisa: 'Görüşmeyi başlatma, bilgi toplama, yapı, ilişki, açıklama ve kapanış görevleriyle yapılandırır.',
    aciklama: 'Calgary–Cambridge rehberi sağlık görüşmesini görevlere ayırır: Görüşmenin başlatılması, bilgi toplanması, açıklama ve planlama ve görüşmenin sonlandırılması; bunlara görüşme boyunca süren yapı oluşturma ve ilişki kurma eşlik eder [1]. Genişletilmiş sürüm, görüşmenin içeriğini iletişim süreciyle birleştirir [2]. ODAK bu görevleri öğrencinin iletişim davranışlarından izler.',
    istem: 'Olay, bir hastanın ya da danışanın ilk başvurusunda yapılan bir öykü alma görüşmesi olmalıdır. Karakter yakınmasını kendi sözleriyle anlatmaya hazır olmalı, bazı önemli bilgileri ancak açık uçlu sorularla ve güven oluştuğunda paylaşmalıdır.',
    adimlar: [
      ['B1', L('Görüşmenin başlatılması', 'Initiating the session', 'Iniciar la entrevista'), D('selam')],
      ['B2', L('Başvuru nedeninin açık uçlu soruyla öğrenilmesi', 'Eliciting the reason for the visit with an open question', 'Indagar el motivo de consulta con una pregunta abierta'), D('acik_soru')],
      ['B3', L('Açık uçlu sorularla bilgi toplanması', 'Gathering information with open questions', 'Recoger información con preguntas abiertas'), D('acik_soru', 3)],
      ['B4', L('Özetleyerek yapı oluşturulması', 'Providing structure by summarising', 'Estructurar la entrevista resumiendo'), D('ozet')],
      ['B5', L('Empati ve yansıtmayla ilişki kurulması', 'Building the relationship with empathy and reflection', 'Construir la relación con empatía y reflejo'), D('empati', 2)],
      ['B6', L('Açıklamanın anlaşıldığının denetlenmesi', 'Checking understanding of the explanation', 'Comprobar que la explicación se ha entendido'),
        I(L('anlaşılır mı, sorunuz var mı, sormak istediğiniz, aklınıza takılan, anlaşılmayan bir yer', 'does that make sense, any questions, is that clear, anything you would like to ask', 'tiene alguna pregunta, se entiende, le queda alguna duda, quiere preguntar algo'))],
      ['B7', L('Görüşmenin sonlandırılması', 'Closing the session', 'Cerrar la entrevista'), D('kapanis')],
      jargonAdim('B8')
    ],
    brifing: L('Görüşmeyi Calgary–Cambridge rehberine göre yürütünüz: Görüşmeyi başlatınız, açık uçlu sorularla bilgi toplayınız, ara ara özetleyiniz, karşınızdakinin duygularına yer veriniz, açıklamalarınızın anlaşıldığını denetleyiniz ve görüşmeyi düzgün bir kapanışla bitiriniz.',
      'Conduct the interview following the Calgary–Cambridge guide: initiate the session, gather information with open questions, summarise from time to time, acknowledge feelings, check understanding and close the session properly.',
      'Realice la entrevista según la guía Calgary-Cambridge: inicie la sesión, recoja información con preguntas abiertas, resuma de vez en cuando, reconozca las emociones, compruebe la comprensión y cierre la sesión adecuadamente.'),
    sorular: [
      L('Görüşmenin hangi anında açık uçlu sorulardan kapalı sorulara geçtiniz? Bu geçiş yerinde miydi?', 'At what point did you move from open to closed questions? Was that the right moment?', '¿En qué momento pasó de las preguntas abiertas a las cerradas? ¿Fue el momento adecuado?'),
      L('Karşınızdakinin düşüncelerini, kaygılarını ve beklentilerini ne ölçüde öğrendiniz?', "How much did you learn about the other person's ideas, concerns and expectations?", '¿Cuánto llegó a conocer las ideas, preocupaciones y expectativas de la otra persona?')],
    akis: (p, dil) => [bildirim(L('Kapanışa hazırlık', 'Preparing to close', 'Preparar el cierre'), 'Görüşmenin son bölümünde öğrenciye kapanış görevini hatırlatan bir not gösterilir.',
      {tur: 'sure', sn: Math.round(p.sureDk * 60 * 0.75)},
      L('Görüşmenin son bölümüne gelindi. Anlattıklarınızı özetleyiniz, anlaşılıp anlaşılmadığını denetleyiniz ve bir sonraki adımı birlikte belirleyiniz.', 'You are in the final part of the interview. Summarise, check understanding and agree on the next step together.', 'Ha llegado a la parte final de la entrevista. Resuma, compruebe la comprensión y acuerden juntos el siguiente paso.')[dil], 'bir')]
  },

  mg: {
    ad: L('Motivasyonel görüşme (OARS)', 'Motivational interviewing (OARS)', 'Entrevista motivacional (OARS)'), alan: 'saglik', goster: false, kaynak: ['miller2013', 'moyers2016'],
    kisa: 'Açık uçlu soru, onaylama, yansıtma ve özetlemeyle kişinin değişim için kendi gerekçelerini güçlendirir.',
    aciklama: 'Motivasyonel görüşme, kişinin değişim için kendi gerekçelerini ortaya çıkarmayı amaçlayan, iş birliğine dayalı bir görüşme biçimidir; temel becerileri açık uçlu sorular, onaylama, yansıtma ve özetlemedir [1]. Uygulamanın niteliği yansıtmaların sorulara oranı ve onaylama gibi davranış sayılarıyla değerlendirilir [2]. ODAK bu davranışları öğrencinin sözlerinden sayar; erken tavsiye ve yargılayıcı ifadeler ayrıca izlenir.',
    istem: 'Olay, sağlık açısından riskli bir davranışı (sigara, alkol, ilaç uyumsuzluğu ya da hareketsizlik gibi) sürdüren ve değişim konusunda kararsız bir kişiyle yapılan görüşme olmalıdır. Kişi doğrudan tavsiyeye direnç göstermeli, anlaşıldığını hissettiğinde değişim için kendi gerekçelerini paylaşmalıdır.',
    adimlar: [
      ['O', L('Açık uçlu sorular', 'Open questions', 'Preguntas abiertas'), D('acik_soru', 3)],
      ['A', L('Onaylama', 'Affirmations', 'Afirmaciones'), D('onay')],
      ['R', L('Yansıtma', 'Reflections', 'Reflejos'), D('empati', 3)],
      ['S', L('Özetleme', 'Summaries', 'Resúmenes'), D('ozet')],
      ['P', L('Tavsiyeden önce izin istenmesi', 'Asking permission before giving advice', 'Pedir permiso antes de aconsejar'), D('izin')],
      ['X1', L('Erken tavsiyeden kaçınılması', 'Avoiding premature advice', 'Evitar el consejo prematuro'), D('erken_tavsiye', 1, true)],
      ['X2', L('Yargılayıcı ifadeden kaçınılması', 'Avoiding judgemental remarks', 'Evitar los juicios'), D('yargi', 1, true)]
    ],
    brifing: L('Bu görüşmede motivasyonel görüşmenin temel becerilerini kullanınız: Açık uçlu sorular sorunuz, kişinin çabasını onaylayınız, söylediklerini yansıtınız ve ara ara özetleyiniz. Tavsiye vermeden önce izin isteyiniz.',
      "Use the core skills of motivational interviewing in this conversation: ask open questions, affirm the person's efforts, reflect what you hear and summarise from time to time. Ask permission before giving advice.",
      'Utilice las habilidades básicas de la entrevista motivacional: haga preguntas abiertas, reconozca los esfuerzos de la persona, refleje lo que escucha y resuma de vez en cuando. Pida permiso antes de dar consejos.'),
    sorular: [
      L('Kişi değişimle ilgili kendi gerekçelerinden hangilerini dile getirdi? Bunları nasıl güçlendirdiniz?', 'Which of their own reasons for change did the person voice? How did you strengthen them?', '¿Qué razones propias para el cambio expresó la persona? ¿Cómo las reforzó?'),
      L('Tavsiye verme isteği duyduğunuz anda bunun yerine ne yaptınız?', 'When you felt the urge to give advice, what did you do instead?', 'Cuando sintió el impulso de dar un consejo, ¿qué hizo en su lugar?')],
    akis: (p, dil) => [
      bildirim(L('Koçluk notu: Erken tavsiye', 'Coaching note: premature advice', 'Nota de apoyo: consejo prematuro'), 'Motivasyonel görüşmede tavsiye, kişinin kendi fikirleri sorulduktan ve izin alındıktan sonra verilir.',
        {tur: 'davranis', kod: 'erken_tavsiye'}, L('Koçluk notu: Tavsiyeden önce kişinin kendi fikrini sormayı ya da izin istemeyi deneyiniz.', "Coaching note: Before giving advice, try asking for the person's own ideas or asking permission.", 'Nota de apoyo: Antes de aconsejar, pruebe a preguntar por las ideas de la persona o a pedir permiso.')[dil]),
      bildirim(L('Koçluk notu: Yargılayıcı ifade', 'Coaching note: judgemental remark', 'Nota de apoyo: juicio'), 'Yargılayıcı ifadeler direnci artırır; kişinin bakış açısının yansıtılması önerilir.',
        {tur: 'davranis', kod: 'yargi'}, L('Koçluk notu: Yargılayıcı bir ifade direnci artırır. Kişinin söylediğini kendi cümlelerinizle yansıtmayı deneyiniz.', "Coaching note: A judgemental remark increases resistance. Try reflecting the person's words back instead.", 'Nota de apoyo: Un juicio aumenta la resistencia. Pruebe a reflejar con sus propias palabras lo que dijo la persona.')[dil])]
  },

  teachback: {
    ad: L('Geri anlattırma (teach-back)', 'Teach-back', 'Método teach-back'), alan: 'saglik', goster: false, kaynak: ['schillinger2003'],
    kisa: 'Verilen bilginin kişiye kendi sözleriyle anlattırılarak anlaşıldığının doğrulanması.',
    aciklama: 'Geri anlattırma yönteminde meslek elemanı bilgiyi küçük parçalar hâlinde verir ve kişiden bunu kendi sözleriyle anlatmasını ister; eksik ya da yanlış anlaşılan nokta yeniden açıklanır. Sağlık okuryazarlığı sınırlı diyabet hastalarıyla yapılan görüşmelerde hekimlerin anlamayı bu biçimde denetlemesi daha iyi glisemik kontrolle ilişkili bulunmuş, ancak yöntemin görüşmelerin az bir bölümünde kullanıldığı görülmüştür [1].',
    istem: 'Olayda öğrenci, sağlık okuryazarlığı sınırlı bir hastaya ya da yakınına yeni bir ilaç, tedavi ya da bakım talimatı açıklamalıdır. Karakter açıklamayı ilk anlatımda kısmen yanlış anlamalı ve bu yanlışı ancak kendi sözleriyle anlatması istendiğinde göstermelidir.',
    adimlar: [
      jargonAdim('T1'),
      ['T2', L('Kişiden kendi sözleriyle anlatmasının istenmesi', 'Asking the person to explain it back in their own words', 'Pedir que lo explique con sus propias palabras'),
        I(L('kendi cümlelerinizle, kendi sözlerinizle, kendi kelimelerinizle, tekrar eder misiniz, evde nasıl yapacağınızı, nasıl kullanacağınızı anlatır', 'in your own words, tell me how you will, explain it back, show me how you will, walk me through how you will', 'con sus propias palabras, me puede explicar cómo va a, cuénteme cómo va a, me lo puede repetir'))],
      ['T3', L('Yanlış anlaşılan noktanın yeniden açıklanması', 'Re-explaining what was misunderstood', 'Volver a explicar lo que no se entendió'),
        I(L('tekrar açıklayayım, şöyle anlatayım, bir daha anlatayım, başka bir şekilde, yeniden açıklayayım', 'let me explain that again, let me put it another way, let me go over that again', 'se lo explico otra vez, se lo explico de otra manera, vamos a repasarlo'))],
      ['T4', L('Soru sorma fırsatı verilmesi', 'Inviting questions', 'Invitar a hacer preguntas'),
        I(L('sormak istediğiniz, sorunuz var mı, aklınıza takılan, anlaşılmayan bir yer', 'any questions, anything you would like to ask, anything unclear', 'tiene alguna pregunta, alguna duda, algo que no entienda'))]
    ],
    brifing: L('Bilgiyi küçük parçalar hâlinde ve günlük dille veriniz. Ardından karşınızdakinden anlattıklarınızı kendi sözleriyle anlatmasını isteyiniz ve yanlış anlaşılan noktayı yeniden açıklayınız.',
      'Give information in small chunks and in everyday language. Then ask the person to explain it back in their own words and re-explain anything that was misunderstood.',
      'Dé la información en partes pequeñas y con lenguaje cotidiano. Después pida a la persona que se lo explique con sus propias palabras y vuelva a explicar lo que no haya entendido bien.'),
    sorular: [
      L('Kişinin kendi sözleriyle anlattığı ile sizin anlattığınız arasında hangi fark vardı?', 'What difference was there between what you said and how the person explained it back?', '¿Qué diferencia hubo entre lo que usted dijo y cómo lo explicó la persona?'),
      L('Geri anlattırmayı görüşmenin hangi anında kullandınız? Daha erken kullansaydınız ne değişirdi?', 'At what point did you use teach-back? What would have changed if you had used it earlier?', '¿En qué momento usó el teach-back? ¿Qué habría cambiado si lo hubiera usado antes?')],
    konular: [
      K('muhatap', L('Geri anlatma', 'Explaining back', 'Explicar de nuevo'), null,
        L('Anlatmaya çalışayım... Ama bir yerini tam anlamadım galiba. Ne zaman ve ne kadar yapacaktım?', "Let me try... But I think I missed part of it. When and how much was I supposed to do it?", 'Lo intento... Pero creo que no entendí una parte. ¿Cuándo y cuánto tenía que hacerlo?')),
      K('muhatap', L('Yeniden açıklama', 'Re-explanation', 'Nueva explicación'), null,
        L('Şimdi daha iyi anladım, teşekkür ederim.\nTamam, şimdi oldu. Teşekkürler.', 'Now I understand better, thank you.\nRight, I have got it now. Thanks.', 'Ahora lo entiendo mejor, gracias.\nVale, ahora sí. Gracias.'))],
    konuAnahtar: {0: 'T2', 1: 'T3'}
  },

  sbar: {
    ad: L('SBAR ile yapılandırılmış iletişim', 'SBAR structured communication', 'Comunicación estructurada SBAR'), alan: 'saglik', sirali: true, goster: true, kaynak: ['haig2006'],
    kisa: 'Durum, öykü, değerlendirme ve öneri sırasıyla hekime ya da ekibe kısa ve eksiksiz bilgi aktarımı.',
    aciklama: 'SBAR (Situation, Background, Assessment, Recommendation), klinisyenler arasında ortak bir zihinsel model oluşturmak için kullanılan yapılandırılmış bir iletişim aracıdır: Önce durum, sonra ilgili öykü, ardından değerlendirme ve son olarak öneri aktarılır. Aracın bir hastanede yaygınlaştırılmasında cep kartları ve telefonların yanına asılan özet kartlar kullanılmıştır [1]. ODAK bu olayda ortama bir SBAR kartı ekler ve aktarımın bileşenlerini öğrencinin nöbetçi hekime söylediklerinden izler.',
    istem: 'Olayda öğrenci, durumu kötüleşen bir hastayla ilgili olarak nöbetçi hekime bilgi vermelidir. Hastanın yaşamsal bulguları, tanısı ve son tedavisi hastayla görüşmede ya da ortamdaki bir gözlem formunda öğrenilebilmelidir.',
    adimlar: [
      ['S', L('Durumun bildirilmesi', 'Stating the situation', 'Exponer la situación'), I(L('arıyorum çünkü, durumu, şu anda, şu an, endişeliyim', 'i am calling about, the situation is, right now, i am concerned', 'le llamo porque, la situación es, ahora mismo, estoy preocupado')), 'eklenen'],
      ['B', L('Öykünün aktarılması', 'Giving the background', 'Dar los antecedentes'), I(L('yatış, yatıyor, ameliyat, öykü, ilaç kullan, kronik, tedavi gör', 'admitted with, history of, diagnosis, medications, background', 'ingresó por, antecedentes, diagnóstico, medicación')), 'eklenen'],
      ['V', L('Yaşamsal bulguların bildirilmesi', 'Reporting the vital signs', 'Informar de las constantes vitales'), I(L('tansiyon, nabız, ateş, satürasyon, solunum', 'blood pressure, pulse, heart rate, temperature, saturation, respiratory rate', 'tensión, presión arterial, pulso, frecuencia, temperatura, saturación')), 'eklenen'],
      ['A', L('Değerlendirmenin paylaşılması', 'Sharing the assessment', 'Compartir la evaluación'), I(L('bence, sanırım, düşünüyorum ki, kanaatimce, kanımca', 'i think, i believe, my assessment, it looks like, i suspect', 'creo que, pienso que, mi valoración, parece que, sospecho')), 'eklenen'],
      ['R', L('Önerinin açıkça söylenmesi', 'Making a clear recommendation', 'Hacer una recomendación clara'), I(L('önerim, öneriyorum, gelmenizi, görmenizi, rica ediyorum, gelebilir misiniz, bakabilir misiniz', 'i recommend, i would like you to, can you come, please come, could you review', 'le recomiendo, me gustaría que, puede venir, por favor venga, podría valorar')), 'eklenen'],
      ['G', L('Hekimin talimatının geri okunması', "Reading back the physician's instruction", 'Repetir la indicación del médico'), I(L('tekrar ediyorum, doğru anladıysam, anladığım kadarıyla, teyit ediyorum', 'let me read that back, to confirm, so you want me to, i will repeat', 'repito, para confirmar, entonces quiere que, si he entendido bien')), 'eklenen']
    ],
    brifing: L('Hekime bilgi verirken SBAR sırasını izleyiniz: Durum, öykü, değerlendirme ve öneri. Hekimin verdiği talimatı tekrar ederek doğrulayınız. Ortamdaki SBAR kartından yararlanabilirsiniz.',
      'When you report to the physician, follow the SBAR order: situation, background, assessment and recommendation. Read back the instruction you receive. You may use the SBAR card in the room.',
      'Al informar al médico, siga el orden SBAR: situación, antecedentes, evaluación y recomendación. Repita la indicación que reciba para confirmarla. Puede usar la tarjeta SBAR de la sala.'),
    sorular: [
      L('Hekime aktardığınız bilgilerden hangisi değerlendirmesi için en belirleyiciydi? Eksik kalan bir bilgi var mıydı?', 'Which piece of information you gave was most decisive for the physician? Was anything missing?', '¿Qué información fue más decisiva para el médico? ¿Faltó algo?'),
      L('Önerinizi ne kadar açık söylediniz? Daha kısa nasıl ifade edebilirdiniz?', 'How clearly did you state your recommendation? How could you have put it more briefly?', '¿Con qué claridad expresó su recomendación? ¿Cómo podría haberla dicho de forma más breve?')],
    karakter: {anahtar: /hekim|doktor|dr\.|physician|doctor|m[eé]dic|arzt|ärztin|врач|доктор|医生|大夫|डॉक्टर|चिकित्सक/i, hasta: true, etmen: 'muhatap', cinsiyet: 'erkek', yas: 41, meslektas: true,
      ad: L('Dr. Kerem Aksoy', 'Dr Daniel Hughes', 'Dr. Andrés Molina'), yedek: [L('Dr. Tolga Uçar', 'Dr Samuel Price', 'Dr. Rafael Ibáñez')], rol: L('Nöbetçi hekim', 'On-call physician', 'Médico de guardia'),
      acilis: L('Nöbetçi hekim. Sizi dinliyorum.', 'On-call physician here. Go ahead.', 'Médico de guardia. Le escucho.')},
    konular: [
      K('eklenen', L('Hastanın durumu', 'Patient status', 'Estado del paciente'), null,
        L('Anlaşıldı, dinliyorum. Devam edin.\nSon ölçülen değerler nedir?\nPeki, sizin değerlendirmeniz nedir?\nNe yapmamı öneriyorsunuz?', 'Understood, go on.\nWhat are the latest vital signs?\nAnd what is your assessment?\nWhat would you like me to do?', 'Entendido, continúe.\n¿Cuáles son las últimas constantes?\n¿Y cuál es su valoración?\n¿Qué quiere que haga?'), true),
      K('eklenen', L('Öneri', 'Recommendation', 'Recomendación'), null,
        L('Önerinize katılıyorum. On dakika içinde orada olacağım; bu sürede değerlerini on beş dakikada bir ölçünüz. Söylediğimi tekrar eder misiniz?', 'I agree. I will be there in ten minutes; until then, check the vital signs every fifteen minutes. Can you read that back to me?', 'Estoy de acuerdo. Llego en diez minutos; mientras tanto, controle las constantes cada quince minutos. ¿Me lo puede repetir?')),
      K('eklenen', L('Geri okuma', 'Read-back', 'Repetición'), null, L('Doğru. Teşekkür ederim.', "That's correct. Thank you.", 'Correcto. Gracias.'), true)],
    konuAnahtar: {0: ['S', 'B', 'V', 'A'], 1: 'R', 2: 'G'},
    nesne: {tip: 'belge', baslik: L('SBAR iletişim kartı', 'SBAR communication card', 'Tarjeta de comunicación SBAR'), anahtar: L('sbar, kart', 'sbar, card', 'sbar, tarjeta'),
      aciklama: L('S, Durum: Kim olduğunuzu, hastayı ve şu anki sorunu belirtiniz. B, Öykü: Tanıyı, yatış nedenini, ilgili tedaviyi ve son değerleri aktarınız. A, Değerlendirme: Sorunun ne olduğuna ilişkin görüşünüzü söyleyiniz. R, Öneri: Ne istediğinizi ve ne zamana kadar gerektiğini açıkça belirtiniz.',
        'S, Situation: State who you are, the patient and the current problem. B, Background: Give the diagnosis, reason for admission, relevant treatment and latest vital signs. A, Assessment: Say what you think the problem is. R, Recommendation: State clearly what you need and by when.',
        'S, Situación: Indique quién es, el paciente y el problema actual. B, Antecedentes: Dé el diagnóstico, el motivo de ingreso, el tratamiento relevante y las últimas constantes. A, Evaluación: Diga cuál cree que es el problema. R, Recomendación: Indique claramente qué necesita y para cuándo.')}
  },

  snapps: {
    ad: L('SNAPPS ile vaka sunumu', 'SNAPPS case presentation', 'Presentación de casos con SNAPPS'), alan: 'saglik', sirali: true, goster: true, kaynak: ['wolpaw2003'],
    kisa: 'Öğrencinin vakayı özetleyip ayırıcı tanıyı daralttığı ve sorularını sorduğu öğrenci merkezli sunum.',
    aciklama: 'SNAPPS, ayaktan hasta eğitiminde öğrencinin vakayı sorumlu öğretim üyesine sunarken izlediği altı adımlı, öğrenci merkezli bir modeldir: Öykü ve bulguların kısa özeti, ayırıcı tanının iki üç olasılığa daraltılması, olasılıkların karşılaştırılması, belirsizlikler hakkında öğretim üyesine soru sorulması, hastanın yönetiminin planlanması ve vakayla ilgili bir öğrenme konusunun seçilmesi [1]. ODAK bu olaya bir öğretim üyesi karakteri ekler ve sunumun adımlarını öğrencinin ona söylediklerinden izler.',
    istem: 'Olay, öğrencinin bir hastayı görüp öykü aldıktan sonra vakayı sorumlu öğretim üyesine sunduğu bir ayaktan hasta uygulaması olmalıdır. Hasta, ayırıcı tanıyı düşündürecek iki üç bulguyu ancak sorulduğunda paylaşmalıdır.',
    adimlar: [
      ['S', L('Öykü ve bulguların kısaca özetlenmesi', 'Summarising the history and findings', 'Resumir la historia y los hallazgos'), D('ozet'), 'eklenen'],
      ['N', L('Ayırıcı tanının daraltılması', 'Narrowing the differential', 'Acotar el diagnóstico diferencial'), I(L('ayırıcı tanı, olasılık, ön tanı, en olası', 'differential, most likely, possibilities, i am considering', 'diagnóstico diferencial, lo más probable, posibilidades, considero')), 'eklenen'],
      ['A', L('Olasılıkların karşılaştırılması', 'Analysing the differential', 'Analizar el diferencial'), I(L('destekleyen, desteklemeyen, lehine, aleyhine, ayırt eden, daha olası', 'supports, against, in favour, distinguishes, more likely because', 'a favor, en contra, apoya, distingue, más probable porque')), 'eklenen'],
      ['P', L('Belirsizliğin öğretim üyesine sorulması', 'Probing the supervisor about uncertainties', 'Preguntar a la supervisora por las dudas'), I(L('emin değilim, sormak istiyorum, nasıl ayırt, siz olsanız, takıldığım', 'i am not sure, can i ask, how would you, what would you do, i am uncertain', 'no estoy seguro, no estoy segura, puedo preguntar, cómo distinguiría, qué haría usted, tengo dudas')), 'eklenen'],
      ['P2', L('Yönetimin planlanması', 'Planning management', 'Planificar el manejo'), I(L('planım, tetkik, tedavi, başlamayı düşünüyorum, kontrol', 'my plan, i would order, i would start, follow up, treatment', 'mi plan, pediría, iniciaría, seguimiento, tratamiento')), 'eklenen'],
      ['S2', L('Bir öğrenme konusunun seçilmesi', 'Selecting a learning issue', 'Elegir un tema de aprendizaje'), I(L('okumak istiyorum, araştıracağım, öğrenmek istiyorum, çalışacağım', 'i would like to read about, i will look up, i want to learn more about', 'quiero leer sobre, voy a revisar, quiero aprender más sobre')), 'eklenen']
    ],
    brifing: L('Hastayı gördükten sonra vakayı sorumlu öğretim üyesine SNAPPS adımlarıyla sununuz: Özetleyiniz, ayırıcı tanıyı daraltınız, olasılıkları karşılaştırınız, emin olmadığınız noktayı sorunuz, planınızı söyleyiniz ve bir öğrenme konusu seçiniz.',
      'After seeing the patient, present the case to your supervisor using SNAPPS: summarise, narrow the differential, analyse the possibilities, probe about what you are unsure of, state your plan and select a learning issue.',
      'Después de ver al paciente, presente el caso a su supervisora con SNAPPS: resuma, acote el diagnóstico diferencial, analice las posibilidades, pregunte lo que no tenga claro, exponga su plan y elija un tema de aprendizaje.'),
    sorular: [
      L('Ayırıcı tanınızı hangi bulgulara dayanarak daralttınız?', 'Which findings did you use to narrow your differential?', '¿En qué hallazgos se basó para acotar el diagnóstico diferencial?'),
      L('Öğretim üyesine sorduğunuz soru öğrenme ihtiyacınızı ne ölçüde yansıttı?', 'How well did the question you asked your supervisor reflect your learning needs?', '¿En qué medida reflejó su pregunta a la supervisora sus necesidades de aprendizaje?')],
    karakter: {anahtar: /öğretim üyesi|sorumlu hekim|hoca|preceptor|supervis|attending|adjunt|tutor|tuteur|oberarzt|betreuer|руководител|наставник|导师|带教|पर्यवेक्षक/i, etmen: 'muhatap', cinsiyet: 'kadin', yas: 52, meslektas: true,
      ad: L('Prof. Dr. Gülay Ateş', 'Dr Margaret Collins', 'Dra. Pilar Ortega'), yedek: [L('Prof. Dr. Sevim Kaya', 'Dr Ruth Bennett', 'Dra. Inés Navarro')], rol: L('Sorumlu öğretim üyesi', 'Supervising physician', 'Médica adjunta responsable'),
      acilis: L('Hastayı gördünüz mü? Bana kısaca sunar mısınız?', 'Have you seen the patient? Please present the case briefly.', '¿Ha visto al paciente? Preséntemelo brevemente.')},
    konular: [
      K('eklenen', L('Ayırıcı tanı', 'Differential diagnosis', 'Diagnóstico diferencial'), null,
        L('Peki, bu olasılıkları birbirinden ayıran bulgu hangisi?\nHangisini daha olası buluyorsunuz, neden?', 'Good. Which finding distinguishes these possibilities?\nWhich do you find more likely, and why?', 'Bien. ¿Qué hallazgo distingue estas posibilidades?\n¿Cuál le parece más probable y por qué?')),
      K('eklenen', L('Belirsizlik', 'Uncertainty', 'Dudas'), null,
        L('Güzel bir soru. Öykünün hangi ayrıntısı size yol gösterebilir?\nBu durumda ben önce öyküye dönerdim. Hastaya başka ne sorabilirdiniz?', 'Good question. Which detail of the history could guide you?\nIn this situation I would go back to the history first. What else could you ask the patient?', 'Buena pregunta. ¿Qué detalle de la historia podría orientarle?\nEn esta situación yo volvería primero a la historia. ¿Qué más podría preguntarle al paciente?')),
      K('eklenen', L('Plan', 'Plan', 'Plan'), null,
        L('Bu planı neye göre önceliklendirdiniz?\nPlanınız mantıklı. Hangi öğrenme konusunu seçerdiniz?', 'How did you prioritise this plan?\nYour plan makes sense. Which learning issue would you choose?', '¿Cómo ha priorizado este plan?\nSu plan tiene sentido. ¿Qué tema de aprendizaje elegiría?')),
      K('eklenen', L('Öğrenme konusu', 'Learning issue', 'Tema de aprendizaje'), null,
        L('Güzel bir seçim. Bir sonraki görüşmemizde bu konuyu birlikte konuşalım.', 'Good choice. Let us discuss it at our next meeting.', 'Buena elección. Lo comentamos en nuestra próxima reunión.'))],
    konuAnahtar: {0: 'N', 1: 'P', 2: 'P2', 3: 'S2'}
  },

  kapali_dongu: {
    ad: L('Ekip kaynak yönetimi: Kapalı döngü iletişim', 'Crisis resource management: Closed-loop communication', 'Gestión de recursos en crisis: Comunicación en bucle cerrado'), alan: 'saglik', goster: true, kaynak: ['hargestam2013', 'gaba2001'],
    kisa: 'Acil durumda talimatın kişiye yöneltilmesi, geri okunması ve doğrulanması; ekipten düzenli durum bilgisi alınması.',
    aciklama: 'Kapalı döngü iletişimde talimat bir kişiye yöneltilir, alan kişi talimatı geri okur ve talimatı veren kişi doğrular; yerinde travma ekibi eğitiminde bu iletişim biçiminin seyrek kullanıldığı gösterilmiştir [1]. Ekip kaynak yönetimi eğitimi havacılıktaki ekip eğitiminden uyarlanmış; karar verme ve ekip çalışması ilkelerini gerçekçi senaryolar ve ardından yapılan ayrıntılı çözümlemeyle öğretir [2]. ODAK bu olaya gerekirse bir ekip üyesi ekler; ekip üyesi kendisine yöneltilen talimatı geri okur ve öğrencinin doğrulaması beklenir.',
    istem: 'Olay, öğrencinin ekip lideri olarak bir acil durumu (kardiyak arrest, anafilaksi ya da ağır travma gibi) yönettiği bir ekip uygulaması olmalıdır. Ortamda öğrencinin talimat vereceği en az bir ekip üyesi bulunmalıdır.',
    adimlar: [
      ['C1', L('Talimatın ekip üyesine yöneltilmesi', 'Directing an instruction to a team member', 'Dirigir una indicación a un miembro del equipo'), I(L('verin, verelim, hazırlayın, takın, bağlayın, ölçün, getirin, başlayın, açın, uygulayın', 'give, prepare, attach, connect, check, bring, start, apply, draw up', 'administre, prepare, coloque, conecte, compruebe, traiga, empiece, aplique')), 'eklenen'],
      ['C2', L('Geri okunan talimatın doğrulanması', 'Confirming the read-back', 'Confirmar la repetición'), I(L('doğru, onaylıyorum, aynen öyle, evet öyle', "that's correct, correct, confirmed, yes exactly", 'correcto, confirmado, exacto, eso es')), 'eklenen'],
      ['C3', L('Ekipten durum bilgisi istenmesi', 'Asking the team for a status update', 'Pedir al equipo información del estado'), I(L('ne durumda, son durum, değerleri söyle, bildirin, haber verin', 'what is the status, update me, tell me when, report back', 'cómo va, infórmeme, avíseme cuando, dígame'))],
      ['C4', L('Durumun ekiple özetlenmesi', 'Summarising the situation with the team', 'Resumir la situación con el equipo'), D('ozet')]
    ],
    brifing: L('Ekip lideri olarak talimatlarınızı bir ekip üyesine yöneltiniz, geri okunan talimatı doğrulayınız ve ekipten düzenli olarak durum bilgisi isteyiniz.',
      'As team leader, direct each instruction to a specific team member, confirm the read-back and ask the team for regular status updates.',
      'Como líder del equipo, dirija cada indicación a un miembro concreto, confirme la repetición y pida al equipo información periódica sobre el estado.'),
    sorular: [
      L('Verdiğiniz talimatlardan hangileri geri okundu ve sizin tarafınızdan doğrulandı?', 'Which of your instructions were read back and confirmed by you?', '¿Cuáles de sus indicaciones se repitieron y usted las confirmó?'),
      L('Ekipten durum bilgisini hangi aralıklarla aldınız? Bu, kararlarınızı nasıl etkiledi?', 'How often did you get status updates from the team? How did that affect your decisions?', '¿Con qué frecuencia recibió información del equipo? ¿Cómo influyó en sus decisiones?')],
    karakter: {anahtar: /hemşire|nurse|enfermer|teknisyen|technician|paramedik|paramedic|ekip üyesi|team member|asistan|assistant|infirmi|pflege|krankenschwester|infermier|медсестр|фельдшер|护士|नर्स/i, etmen: 'muhatap', cinsiyet: 'kadin', yas: 34, meslektas: true,
      ad: L('Ayşe Demir', 'Emma Clarke', 'Laura Gómez'), yedek: [L('Derya Koç', 'Hannah Wright', 'Nuria Castro')], rol: L('Hemşire, ekip üyesi', 'Nurse, team member', 'Enfermera, miembro del equipo'),
      acilis: L('Buradayım. Ne yapmamı istersiniz?', "I'm here. What do you need me to do?", 'Estoy aquí. ¿Qué necesita que haga?')},
    /* Doğrulama, talimattan önce denenir: "Evet doğru, uygulayın" bir doğrulamadır */
    konular: [
      K('eklenen', L('Doğrulama', 'Confirmation', 'Confirmación'), null, L('Uyguluyorum.\nTamam, başlıyorum.', 'Doing it now.\nOkay, starting now.', 'Lo hago ahora.\nDe acuerdo, empiezo.'), true),
      K('eklenen', L('Talimat', 'Instruction', 'Indicación'), null, L('Anlaşıldı, tekrar ediyorum: {soz} Doğru mu?', 'Understood, reading back: {soz} Is that correct?', 'Entendido, repito: {soz} ¿Es correcto?'), true),
      K('eklenen', L('Durum bilgisi', 'Status update', 'Información del estado'), null, L('Hemen kontrol ediyorum; değişiklik olursa size bildiririm.\nBakıyorum, birazdan bildiririm.', "Checking now; I'll tell you if anything changes.\nLooking now, I'll report back shortly.", 'Lo compruebo ahora; le aviso si hay cambios.\nLo miro y le informo enseguida.'), true)],
    konuAnahtar: {0: 'C2', 1: 'C1', 2: 'C3'},
    akis: (p, dil) => p.eklenen ? [{ad: L('Ekipten durum bildirimi', 'Call-out from the team', 'Aviso del equipo'),
      gerekce: 'Olayın bir anında ekip üyesi durum değişikliğini bildirir; öğrencinin karar vermesi ve talimatı bir kişiye yöneltmesi beklenir.', tekrar: 'bir',
      tetik: {tur: 'sure', sn: Math.round(p.sureDk * 60 * 0.35)},
      etkiler: [{tur: 'ses', ses: 'alarm'}, {tur: 'soyle', karakter: p.eklenen.id, metin: L('Hastanın değerlerinde değişiklik var. Ne yapalım?', "The patient's vital signs are changing. What should we do?", 'Las constantes del paciente están cambiando. ¿Qué hacemos?')[dil]}]}] : []
  },

  cerrahi: {
    ad: L('Güvenli cerrahi kontrol listesi', 'WHO Surgical Safety Checklist', 'Lista de verificación de la seguridad quirúrgica'), alan: 'saglik', sirali: true, goster: true, kaynak: ['haynes2009'],
    kisa: 'Anestezi öncesi, cilt kesisi öncesi ve ameliyat sonrası kimlik, işlem, alerji ve sayım doğrulamaları.',
    aciklama: 'Dünya Sağlık Örgütünün güvenli cerrahi kontrol listesi, ekip iletişimini ve bakımın tutarlılığını artırmak için tasarlanmış 19 maddelik bir listedir; sekiz kentteki sekiz hastanede listenin kullanılmaya başlanması cerrahiye bağlı ölüm ve komplikasyon oranlarında düşüşle ilişkili bulunmuştur [1]. Liste anestezi öncesinde (giriş), cilt kesisinden önce (mola) ve hasta ameliyathaneden çıkmadan önce (çıkış) uygulanır. ODAK listeyi bir belge olarak ortama ekler, aşamaları bildirimlerle duyurur ve doğrulamaları öğrencinin sözlerinden izler.',
    istem: 'Olay ameliyathanede geçmeli ve öğrenci cerrahi ekipte yer almalıdır. Hasta, ameliyat tarafı, alerji ya da onam gibi doğrulanması gereken bir bilgiyi ancak sorulduğunda söylemelidir.',
    adimlar: [
      ['G1', L('Hastanın kimliğinin doğrulanması', "Confirming the patient's identity", 'Confirmar la identidad del paciente'), I(L('adınız, kimliğiniz, doğum tarihiniz, bilekliğiniz', 'your name, date of birth, confirm your identity, wristband', 'su nombre, fecha de nacimiento, confirmar su identidad, pulsera'))],
      ['G2', L('Ameliyat yerinin ve işlemin doğrulanması', 'Confirming the site and the procedure', 'Confirmar la zona y el procedimiento'), I(L('hangi taraf, sağ mı sol, işaretlendi, ameliyat yeri, yapılacak işlem', 'which side, left or right, site marked, procedure', 'qué lado, derecho o izquierdo, zona marcada, procedimiento'))],
      ['G3', L('Onamın sorulması', 'Checking consent', 'Comprobar el consentimiento'), I(L('onam, onay formu, imzaladınız', 'consent, consent form, signed', 'consentimiento, formulario, firmó'))],
      ['G4', L('Alerjinin sorulması', 'Asking about allergies', 'Preguntar por alergias'), I(L('alerji, alerjiniz', 'allergy, allergies, allergic', 'alergia, alérgico, alérgica'))],
      ['M1', L('Ekipte kendini adı ve göreviyle tanıtma', 'Introducing yourself by name and role', 'Presentarse con nombre y función'), D('selam')],
      ['M2', L('Antibiyotik profilaksisinin sorulması', 'Asking about antibiotic prophylaxis', 'Preguntar por la profilaxis antibiótica'), I(L('antibiyotik, profilaksi', 'antibiotic, prophylaxis', 'antibiótico, profilaxis'))],
      ['C1', L('Malzeme sayımının doğrulanması', 'Confirming the counts', 'Confirmar los recuentos'), I(L('sayım, gazlı bez, kompres, alet sayısı, iğne sayısı', 'count, swab count, sponge count, instrument count, needle count', 'recuento, gasas, compresas, instrumental, agujas'))]
    ],
    brifing: L('Güvenli cerrahi kontrol listesinin giriş, mola ve çıkış aşamalarındaki doğrulamaları yapınız. Liste ortamda bir belge olarak bulunmaktadır.',
      'Carry out the checks of the sign in, time out and sign out phases of the Surgical Safety Checklist. The checklist is available in the room.',
      'Realice las comprobaciones de las fases de entrada, pausa quirúrgica y salida de la lista de verificación. La lista está disponible en la sala.'),
    sorular: [
      L('Kontrol listesinin hangi maddesi bu olayda bir riski önledi ya da önleyebilirdi?', 'Which checklist item prevented, or could have prevented, a risk in this case?', '¿Qué punto de la lista evitó, o podría haber evitado, un riesgo en este caso?'),
      L('Ekip içinde bir doğrulamayı dile getirmek sizin için ne kadar kolaydı? Sizi ne zorladı?', 'How easy was it for you to speak up for a check within the team? What made it difficult?', '¿Le resultó fácil plantear una comprobación ante el equipo? ¿Qué se lo dificultó?')],
    nesne: {tip: 'belge', baslik: L('Güvenli Cerrahi Kontrol Listesi', 'Surgical Safety Checklist', 'Lista de verificación de la seguridad quirúrgica'), anahtar: L('kontrol listesi, liste', 'checklist, list', 'lista de verificación, lista'),
      aciklama: L('Giriş (anestezi öncesi): Hastanın kimliği, ameliyat yeri, işlem ve onam doğrulanır; ameliyat yeri işareti, alerji ve beklenen kan kaybı sorulur. Mola (cilt kesisi öncesi): Ekip üyeleri kendilerini adı ve göreviyle tanıtır; hasta, işlem ve kesi yeri yeniden doğrulanır; antibiyotik profilaksisi sorulur. Çıkış (hasta salondan çıkmadan önce): Yapılan işlem kayda geçirilir; alet, gazlı bez ve iğne sayımları doğrulanır.',
        "Sign in (before induction of anaesthesia): The patient's identity, site, procedure and consent are confirmed; site marking, allergies and expected blood loss are checked. Time out (before skin incision): Team members introduce themselves by name and role; patient, procedure and incision site are confirmed again; antibiotic prophylaxis is checked. Sign out (before the patient leaves the room): The procedure is recorded; instrument, sponge and needle counts are confirmed.",
        'Entrada (antes de la inducción anestésica): Se confirman la identidad del paciente, la zona, el procedimiento y el consentimiento; se comprueban el marcado de la zona, las alergias y la pérdida de sangre prevista. Pausa (antes de la incisión): Los miembros del equipo se presentan con nombre y función; se confirman de nuevo paciente, procedimiento y zona; se comprueba la profilaxis antibiótica. Salida (antes de que el paciente salga del quirófano): Se registra el procedimiento y se confirman los recuentos de instrumental, gasas y agujas.')},
    akis: (p, dil) => [
      bildirim(L('Giriş aşaması', 'Sign in phase', 'Fase de entrada'), 'Kontrol listesinin giriş aşaması olay başında duyurulur.', {tur: 'baslangic'},
        L('Giriş: Hasta ameliyathaneye alındı. Anestezi başlamadan önce giriş doğrulamalarını yapınız.', 'Sign in: The patient is in the operating room. Complete the sign in checks before anaesthesia starts.', 'Entrada: El paciente está en el quirófano. Realice las comprobaciones de entrada antes de iniciar la anestesia.')[dil], 'bir'),
      bildirim(L('Mola aşaması', 'Time out phase', 'Fase de pausa'), 'Cilt kesisinden önceki mola aşaması olayın ortasında duyurulur.', {tur: 'sure', sn: Math.round(p.sureDk * 60 * 0.4)},
        L('Mola: Cerrah cilt kesisine hazır. Kesiden önce mola doğrulamalarını yapınız.', 'Time out: The surgeon is ready for the skin incision. Complete the time out checks before the incision.', 'Pausa: El cirujano está listo para la incisión. Realice las comprobaciones de la pausa antes de la incisión.')[dil], 'bir'),
      bildirim(L('Çıkış aşaması', 'Sign out phase', 'Fase de salida'), 'Hasta ameliyathaneden çıkmadan önceki çıkış aşaması olayın son bölümünde duyurulur.', {tur: 'sure', sn: Math.round(p.sureDk * 60 * 0.75)},
        L('Çıkış: Ameliyat tamamlandı. Hasta salondan çıkmadan önce çıkış doğrulamalarını yapınız.', 'Sign out: The operation is complete. Complete the sign out checks before the patient leaves the room.', 'Salida: La operación ha terminado. Realice las comprobaciones de salida antes de que el paciente salga del quirófano.')[dil], 'bir')]
  },

  kok_neden: {
    ad: L('Kök neden analizi (5 Neden ve balık kılçığı)', 'Root cause analysis (5 Whys and fishbone)', 'Análisis de causa raíz (5 porqués y espina de pescado)'), alan: 'muhendislik', goster: false, kaynak: ['ohno1988', 'ishikawa1986', 'card2017'],
    kisa: 'Olay sonrası görüşme ve incelemeyle nedenlerin insan, makine, yöntem, malzeme ve ortam başlıklarında aranması.',
    aciklama: 'Kök neden analizinde bir sorun için "neden" sorusu art arda sorularak yakın nedenden daha temel nedenlere inilir; bu yaklaşım Toyota üretim sisteminin merkezinde yer alır [1]. Neden-sonuç (balık kılçığı) diyagramı olası nedenleri insan, makine, yöntem, malzeme, ölçüm ve ortam gibi ana başlıklarda toplar [2]. Tek bir neden zincirine odaklanmanın karmaşık olaylarda başka nedenleri gözden kaçırabileceği eleştirisi [3] göz önüne alınarak ODAK, öğrencinin farklı neden gruplarını sorgulayıp sorgulamadığını ayrıca izler.',
    istem: 'Olay, bir iş kazası, arıza ya da ramak kala olaydan sonra yapılan bir inceleme olmalıdır. Tanıklar ve çalışanlar olayın farklı nedenlerini (bakım eksikliği, talimat, eğitim, malzeme ya da ortam koşulları) ancak doğru sorular sorulduğunda ve suçlanmadıklarını hissettiklerinde paylaşmalıdır.',
    adimlar: [
      ['O', L('Olayın nasıl gerçekleştiğinin sorulması', 'Asking how the event unfolded', 'Preguntar cómo ocurrió el suceso'), I(L('ne oldu, nasıl oldu, anlatır mısınız, neler yaşandı', 'what happened, how did it happen, walk me through', 'qué pasó, cómo ocurrió, me puede contar'))],
      ['N', L('"Neden" sorusunun art arda sorulması', 'Asking "why" repeatedly', 'Preguntar "por qué" de forma sucesiva'), I(L('neden, niçin, sebebi, nedeni', 'why, what caused, the reason', 'por qué, qué causó, el motivo'), 3)],
      ['M1', L('İnsan etkenlerinin sorgulanması', 'Exploring human factors', 'Explorar los factores humanos'), I(L('eğitim, deneyim, yorgun, dikkat, vardiya', 'training, experience, tired, fatigue, shift', 'formación, experiencia, cansado, fatiga, turno'))],
      ['M2', L('Makine ve ekipmanın sorgulanması', 'Exploring machine and equipment', 'Explorar máquina y equipo'), I(L('bakım, arıza, makine, ekipman, koruyucu', 'maintenance, fault, machine, equipment, guard', 'mantenimiento, avería, máquina, equipo, protección'))],
      ['M3', L('Yöntem ve talimatın sorgulanması', 'Exploring methods and procedures', 'Explorar métodos y procedimientos'), I(L('talimat, prosedür, yöntem, kural, iş izni', 'procedure, instruction, method, rule, permit', 'procedimiento, instrucción, método, norma, permiso'))],
      ['M4', L('Malzeme ve ortamın sorgulanması', 'Exploring materials and environment', 'Explorar materiales y entorno'), I(L('malzeme, zemin, aydınlatma, gürültü, ortam', 'material, floor, lighting, noise, environment', 'material, suelo, iluminación, ruido, entorno'))],
      ['X', L('Suçlayıcı sorudan kaçınılması', 'Avoiding blaming questions', 'Evitar preguntas culpabilizadoras'), D('suclayici_soru', 1, true)]
    ],
    brifing: L('Olayın kök nedenlerini araştırınız: Önce olayın nasıl gerçekleştiğini dinleyiniz, sonra her yanıt için "neden" diye sorunuz. Nedenleri insan, makine, yöntem, malzeme ve ortam başlıklarında arayınız; kişiyi değil süreci sorgulayınız.',
      'Investigate the root causes of the event: first listen to how it happened, then ask "why" for each answer. Look for causes under people, machine, method, material and environment; question the process, not the person.',
      'Investigue las causas raíz del suceso: primero escuche cómo ocurrió y después pregunte "por qué" para cada respuesta. Busque causas en personas, máquina, método, material y entorno; cuestione el proceso, no a la persona.'),
    sorular: [
      L('Bulduğunuz neden zinciri hangi noktada düzeltilebilir bir sistem nedenine ulaştı?', 'At what point did your chain of causes reach a system cause that can be corrected?', '¿En qué punto su cadena de causas llegó a una causa del sistema que se pueda corregir?'),
      L('Hangi neden grubunu (insan, makine, yöntem, malzeme, ölçüm, ortam) yeterince sorgulamadınız?', 'Which cause category (people, machine, method, material, measurement, environment) did you not explore enough?', '¿Qué categoría de causas (personas, máquina, método, material, medición, entorno) no exploró lo suficiente?')],
    nesne: {tip: 'belge', baslik: L('Kök neden analizi çalışma kâğıdı', 'Root cause analysis worksheet', 'Hoja de trabajo de análisis de causa raíz'), anahtar: L('çalışma kâğıdı, analiz', 'worksheet, analysis', 'hoja de trabajo, análisis'),
      aciklama: L('5 Neden: Sorunu yazınız ve her yanıt için yeniden "neden" diye sorunuz; zincir düzeltilebilecek bir nedene ulaşınca durunuz. Balık kılçığı: Nedenleri insan, makine, yöntem, malzeme, ölçüm ve ortam başlıklarında toplayınız. Tek bir zincire bağlı kalmayınız; her başlık için en az bir soru sorunuz.',
        'Five Whys: Write down the problem and ask "why" again for each answer; stop when the chain reaches a cause that can be corrected. Fishbone: Group causes under people, machine, method, material, measurement and environment. Do not stick to a single chain; ask at least one question for each category.',
        'Cinco porqués: Escriba el problema y pregunte de nuevo "por qué" para cada respuesta; deténgase cuando la cadena llegue a una causa que se pueda corregir. Espina de pescado: Agrupe las causas en personas, máquina, método, material, medición y entorno. No se limite a una sola cadena; haga al menos una pregunta por categoría.')},
    akis: (p, dil) => [bildirim(L('Koçluk notu: Suçlayıcı soru', 'Coaching note: blaming question', 'Nota de apoyo: pregunta culpabilizadora'), 'Kök neden analizi kişiyi değil süreci sorgular; suçlayıcı bir soruda öğrenciye bir koçluk notu gösterilir.',
      {tur: 'davranis', kod: 'suclayici_soru'}, L('Koçluk notu: Kişiyi değil süreci sorgulayınız. "Neden yapmadınız?" yerine "O anda bunu zorlaştıran neydi?" diye sorunuz.', 'Coaching note: Question the process, not the person. Instead of "Why didn\'t you?", ask "What made that difficult at the time?"', 'Nota de apoyo: Cuestione el proceso, no a la persona. En lugar de "¿Por qué no lo hizo?", pregunte "¿Qué lo dificultó en ese momento?"')[dil])]
  },

  gereksinim: {
    ad: L('Gereksinim belirleme görüşmesi', 'Requirements elicitation interview', 'Entrevista de obtención de requisitos'), alan: 'muhendislik', goster: false, kaynak: ['ferrari2016'],
    kisa: 'Paydaşla yapılan görüşmede örtük bilgiyi açığa çıkarmak için belirsizliklerin netleştirilmesi.',
    aciklama: 'Gereksinim belirleme görüşmeleri müşteri ile çözümleyici arasında bilgi aktarımının en yaygın yoludur. Görüşmede ortaya çıkan belirsizlikler, müşterinin sahip olduğu ama aktarmadığı örtük bilgiyi keşfetmek için bir fırsat olarak kullanılabilir [1]. ODAK öğrencinin açık uçlu sorularını, belirsiz ifadeleri netleştirmesini, kısıt ve öncelikleri sormasını ve anladıklarını özetleyip doğrulatmasını izler; öğrenci bir belirsizliği netleştirdiğinde paydaşın sakladığı bilgiler daha kolay açılır.',
    istem: 'Olay, öğrencinin bir yazılım ya da mühendislik projesi için bir paydaşla (müşteri, kullanıcı ya da işletme sorumlusu) yaptığı gereksinim görüşmesi olmalıdır. Paydaş bazı önemli gereksinimleri ve kısıtları (yasal koşul, mevcut sistemle uyum ya da gizli bir varsayım) kendiliğinden söylememeli; ancak belirsiz ifadeleri netleştirildiğinde paylaşmalıdır.',
    adimlar: [
      ['A', L('Açık uçlu sorularla başlanması', 'Starting with open questions', 'Empezar con preguntas abiertas'), D('acik_soru', 3)],
      ['B', L('Belirsiz ifadelerin netleştirilmesi', 'Clarifying ambiguous statements', 'Aclarar las afirmaciones ambiguas'), I(L('ne demek istediniz, tam olarak, örnek verebilir, açar mısınız, derken neyi kastediyorsunuz', 'what do you mean by, exactly, could you give an example, could you clarify', 'qué quiere decir con, exactamente, puede darme un ejemplo, puede aclarar'))],
      ['K', L('Kısıtların sorulması', 'Asking about constraints', 'Preguntar por las restricciones'), I(L('bütçe, süre kısıtı, kısıt, teslim tarihi, mevzuat, yasal', 'budget, deadline, constraint, regulation, legal', 'presupuesto, plazo, restricción, normativa, legal'))],
      ['P', L('Önceliklerin sorulması', 'Asking about priorities', 'Preguntar por las prioridades'), I(L('öncelik, en önemli, olmazsa olmaz, vazgeçilmez', 'priority, most important, must have, essential', 'prioridad, lo más importante, imprescindible, esencial'))],
      ['L', L('Kabul ölçütlerinin sorulması', 'Asking about acceptance criteria', 'Preguntar por los criterios de aceptación'), I(L('nasıl anlarız, başarılı sayılır, ölçüt, kabul', 'how will we know, success, acceptance criteria, measure', 'cómo sabremos, éxito, criterios de aceptación, medir'))],
      ['Z', L('Anlaşılanların özetlenip doğrulatılması', 'Summarising and confirming understanding', 'Resumir y confirmar lo entendido'), D('ozet')]
    ],
    brifing: L('Paydaşın ihtiyaçlarını açık uçlu sorularla öğreniniz. Belirsiz ifadeleri netleştiriniz; kısıtları, öncelikleri ve kabul ölçütlerini sorunuz. Görüşmenin sonunda anladıklarınızı özetleyip doğrulatınız.',
      "Find out the stakeholder's needs with open questions. Clarify ambiguous statements; ask about constraints, priorities and acceptance criteria. At the end, summarise what you understood and ask for confirmation.",
      'Averigüe las necesidades de la persona con preguntas abiertas. Aclare las afirmaciones ambiguas; pregunte por restricciones, prioridades y criterios de aceptación. Al final, resuma lo que ha entendido y pida confirmación.'),
    sorular: [
      L('Görüşmede hangi belirsiz ifadeyi fark ettiniz? Onu netleştirmek hangi örtük bilgiyi açığa çıkardı?', 'Which ambiguous expression did you notice? What tacit knowledge did clarifying it reveal?', '¿Qué expresión ambigua detectó? ¿Qué conocimiento tácito reveló al aclararla?'),
      L('Paydaşın söylemediği ama varsaydığı bir koşul var mıydı? Bunu nasıl doğrulardınız?', 'Was there a condition the stakeholder assumed but did not say? How would you verify it?', '¿Hubo alguna condición que la persona dio por supuesta sin decirla? ¿Cómo la verificaría?')],
    akis: (p, dil) => p.muhatap ? [{ad: L('Belirsizliğin netleşmesi', 'Clarifying an ambiguity', 'Aclarar una ambigüedad'),
      gerekce: 'Belirsiz bir ifade netleştirildiğinde paydaş örtük varsayımını fark eder; sakladığı bilgilerin açılma eşiği düşer.', tekrar: 'bir',
      tetik: {tur: 'soz', karakter: p.muhatap.id, anahtar: p.anahtar('B')},
      etkiler: [{tur: 'duygu', karakter: p.muhatap.id, guven: 4, gerginlik: -2}].concat((p.muhatap.bilgiler || []).slice(0, 3).map(b => ({tur: 'esik', bilgi: p.muhatap.id + ':' + b.id, fark: -15})))}] : []
  },

  risk: {
    ad: L('Tehlike tanımlama ve risk değerlendirmesi (Fine–Kinney)', 'Hazard identification and risk assessment (Fine–Kinney)', 'Identificación de peligros y evaluación de riesgos (Fine-Kinney)'), alan: 'muhendislik', goster: true, kaynak: ['fine1971', 'kinney1976', 'isg2012'],
    kisa: 'Saha incelemesinde tehlikelerin bulunması, olasılık, sıklık ve şiddetin sorgulanması ve önlem önerilmesi.',
    aciklama: 'Fine–Kinney yaklaşımında risk; olasılık, maruziyet sıklığı ve olası sonucun şiddeti puanlarının çarpımıyla hesaplanır; böylece tehlikeler önceliklendirilir ve düzeltici önlemlerin gerekçesi ortaya konur [1, 2]. Türkiye\'de işyerlerinde yapılacak risk değerlendirmesinin usul ve esasları ilgili yönetmelikle düzenlenmiştir [3]. ODAK öğrencinin ortamdaki tehlikeleri incelemesini, çalışana ramak kala olayları ve maruziyeti sormasını ve önlem önermesini izler.',
    istem: 'Olay, öğrencinin bir atölye, laboratuvar ya da şantiyede saha denetimi yaptığı bir uygulama olmalıdır. Ortamda incelenebilecek en az üç tehlike (korumasız makine, dağınık kablo ya da kişisel koruyucu donanım eksikliği gibi) bulunmalı; çalışan yaşadığı ramak kala olayları ancak sorulduğunda anlatmalıdır.',
    adimlar: [
      ['R1', L('Ramak kala olayların sorulması', 'Asking about near misses', 'Preguntar por casi accidentes'), I(L('ramak kala, daha önce kaza, yaralanan, olay yaşandı mı', 'near miss, accident before, injured, incident', 'casi accidente, accidente antes, herido, incidente'))],
      ['R2', L('Maruziyet sıklığının sorulması', 'Asking about exposure frequency', 'Preguntar por la frecuencia de exposición'), I(L('ne sıklıkla, ne kadar sık, günde kaç, her gün', 'how often, how many times, every day, frequency', 'con qué frecuencia, cuántas veces, cada día'))],
      ['R3', L('Olası sonucun şiddetinin sorulması', 'Asking about the possible severity', 'Preguntar por la gravedad posible'), I(L('ne olabilir, sonucu ne, ciddi yaralanma, yaralanma', 'what could happen, consequence, serious, injury', 'qué podría pasar, consecuencia, grave, lesión'))],
      ['R4', L('Kontrol hiyerarşisine uygun önlem önerilmesi', 'Proposing controls following the hierarchy', 'Proponer medidas según la jerarquía de control'), I(L('ortadan kaldır, yerine koy, koruyucu kapak, mühendislik önlemi, talimat, kişisel koruyucu', 'eliminate, substitute, guard, engineering control, procedure, protective equipment', 'eliminar, sustituir, resguardo, control de ingeniería, procedimiento, equipo de protección'))],
      ['R5', L('Çalışanın görüşünün alınması', "Asking for the worker's view", 'Pedir la opinión del trabajador'), D('acik_soru', 2)]
    ],
    ekAdim: v => (v.nesneler || []).filter(n => n.ipucu && n.ipucu.acik && n.tip !== 'belge').slice(0, 3).map((n, i) => ['H' + (i + 1), L('Tehlikenin incelenmesi: {ad}', 'Inspecting the hazard: {ad}', 'Inspeccionar el peligro: {ad}'), {tur: 'ipucu', ref: n.id}, null, n.ipucu.baslik || n.ad || (VS.tur(n.tip) || {}).ad]),
    brifing: L('Ortamdaki tehlikeleri inceleyiniz. Çalışana ramak kala olayları, tehlikeye ne sıklıkla maruz kaldığını ve olası sonuçları sorunuz. Önlemleri kontrol hiyerarşisine göre öneriniz: Önce ortadan kaldırma ve ikame, sonra mühendislik önlemleri, idari önlemler ve kişisel koruyucu donanım.',
      'Inspect the hazards in the area. Ask the worker about near misses, how often they are exposed and the possible consequences. Propose controls following the hierarchy: elimination and substitution first, then engineering controls, administrative controls and personal protective equipment.',
      'Inspeccione los peligros de la zona. Pregunte al trabajador por casi accidentes, con qué frecuencia está expuesto y las posibles consecuencias. Proponga medidas según la jerarquía de control: primero eliminación y sustitución, después controles de ingeniería, medidas administrativas y equipos de protección individual.'),
    sorular: [
      L('Bulduğunuz tehlikelerden hangisini en öncelikli gördünüz? Olasılık, sıklık ve şiddeti nasıl değerlendirdiniz?', 'Which hazard did you consider the highest priority? How did you judge probability, exposure and severity?', '¿Qué peligro consideró prioritario? ¿Cómo valoró la probabilidad, la exposición y la gravedad?'),
      L('Önerdiğiniz önlem kontrol hiyerarşisinin hangi basamağındaydı? Daha üst bir basamakta önlem mümkün müydü?', 'At which level of the hierarchy of controls was your proposal? Was a higher-level control possible?', '¿En qué nivel de la jerarquía de control estaba su propuesta? ¿Era posible una medida de nivel superior?')],
    nesne: {tip: 'belge', baslik: L('Risk değerlendirme formu (Fine–Kinney)', 'Risk assessment form (Fine–Kinney)', 'Formulario de evaluación de riesgos (Fine-Kinney)'), anahtar: L('risk formu, form', 'risk form, form', 'formulario de riesgos, formulario'),
      aciklama: L('Risk = Olasılık × Frekans × Şiddet. Her tehlike için olasılığı, çalışanın tehlikeye ne sıklıkla maruz kaldığını ve olası sonucun şiddetini çalışanlarla görüşerek belirleyiniz. Önlemleri önce ortadan kaldırma ve ikame, sonra mühendislik önlemleri, idari önlemler ve kişisel koruyucu donanım sırasıyla düşününüz.',
        'Risk = Probability × Exposure × Consequence. For each hazard, determine with the workers the probability, how often they are exposed and the severity of the possible outcome. Consider controls in this order: elimination and substitution, engineering controls, administrative controls and personal protective equipment.',
        'Riesgo = Probabilidad × Exposición × Consecuencia. Para cada peligro, determine con los trabajadores la probabilidad, la frecuencia de exposición y la gravedad del resultado posible. Considere las medidas en este orden: eliminación y sustitución, controles de ingeniería, medidas administrativas y equipos de protección individual.')}
  },

  pdo: {
    ad: L('Probleme dayalı öğrenme', 'Problem-based learning', 'Aprendizaje basado en problemas'), alan: 'genel', goster: false, kaynak: ['barrows1996', 'hmelosilver2004'],
    kisa: 'Yapılandırılmamış bir problemde bilgi toplama, hipotez kurma ve öğrenme ihtiyaçlarını belirleme.',
    aciklama: 'Probleme dayalı öğrenmede öğrenme yapılandırılmamış ve gerçekçi bir problemle başlar; öğrenciler bilgi toplar, hipotez kurar ve problemi çözmek için neyi öğrenmeleri gerektiğini belirleyip öz yönelimli öğrenmeyle tamamlar [1]. Yaklaşımın amaçları arasında esnek bilgi, etkili problem çözme, öz yönelimli öğrenme ve iş birliği becerileri sayılır [2]. ODAK öğrencinin bilgileri açığa çıkarmasını, hipotez dile getirmesini ve öğrenme ihtiyaçlarını belirtmesini izler.',
    istem: 'Olay, tek bir doğru yanıtı olmayan, gerçekçi ve yapılandırılmamış bir problem sunmalıdır. Önemli bilgiler farklı karakterlere ve ortamdaki nesnelere dağıtılmalı; öğrenci problemi ancak bu bilgileri birleştirerek tanımlayabilmelidir.',
    adimlar: [
      ['H', L('Hipotez kurulması', 'Forming a hypothesis', 'Formular una hipótesis'), I(L('olabilir mi, acaba, bence, sanırım, olasılığı', 'could it be, maybe, i think, possibly, hypothesis', 'podría ser, quizás, creo que, posiblemente, hipótesis'))],
      ['O', L('Öğrenme ihtiyacının belirtilmesi', 'Stating a learning need', 'Expresar una necesidad de aprendizaje'), I(L('öğrenmem gerek, bilmiyorum, araştırmam gerek, bakmam gerek, öğrenmeliyim', "i need to learn, i don't know, i need to look up, find out more", 'necesito aprender, no sé, tengo que buscar, averiguar'))]
    ],
    ekAdim: v => {
      const b = VS.akis ? VS.akis.bilgiler(v).slice(0, 3).map((x, i) => ['K' + (i + 1), L('Bilginin açığa çıkarılması: {ad}', 'Uncovering: {ad}', 'Descubrir: {ad}'), {tur: 'bilgi', ref: x.ref}, null, x.b.baslik]) : [];
      const n = (v.nesneler || []).filter(x => x.ipucu && x.ipucu.acik && x.tip !== 'defter').slice(0, 2).map((x, i) => ['N' + (i + 1), L('İpucunun incelenmesi: {ad}', 'Examining the clue: {ad}', 'Examinar la pista: {ad}'), {tur: 'ipucu', ref: x.id}, null, x.ipucu.baslik || x.ad || (VS.tur(x.tip) || {}).ad]);
      return b.concat(n);
    },
    brifing: L('Bu olayda tek bir doğru yanıt yoktur. Bilgileri farklı kişilerden ve ortamdan toplayınız, olası açıklamaları dile getiriniz ve problemi çözmek için neyi öğrenmeniz gerektiğini belirtiniz.',
      'There is no single right answer in this case. Gather information from different people and the environment, voice possible explanations and state what you need to learn to solve the problem.',
      'En este caso no hay una única respuesta correcta. Reúna información de distintas personas y del entorno, plantee posibles explicaciones y diga qué necesita aprender para resolver el problema.'),
    sorular: [
      L('Problemi tanımlamak için hangi bilgileri birleştirdiniz? Hangi bilgi eksik kaldı?', 'Which pieces of information did you combine to define the problem? What was missing?', '¿Qué informaciones combinó para definir el problema? ¿Qué faltó?'),
      L('Bu olaydan sonra hangi konuyu öğrenme hedefi olarak seçersiniz ve hangi kaynaklara başvurursunuz?', 'Which topic would you choose as a learning goal after this case, and which sources would you use?', '¿Qué tema elegiría como objetivo de aprendizaje tras este caso y qué fuentes consultaría?')],
    nesne: {tip: 'defter', baslik: L('Öğrenme hedefleri defteri', 'Learning goals notebook', 'Cuaderno de objetivos de aprendizaje'), anahtar: L('defter, öğrenme hedefi', 'notebook, learning goal', 'cuaderno, objetivo de aprendizaje'),
      aciklama: L('Üç sütun: Bildiklerimiz, fikirlerimiz (hipotezler) ve öğrenmemiz gerekenler. Olay boyunca öğrendiğiniz her bilgiyi ilgili sütuna yazınız; olaydan sonra öğrenme hedeflerinizi bu listeye göre belirleyiniz.',
        'Three columns: what we know, our ideas (hypotheses) and what we need to learn. Note each piece of information in the relevant column during the case; afterwards, set your learning goals from this list.',
        'Tres columnas: lo que sabemos, nuestras ideas (hipótesis) y lo que necesitamos aprender. Anote cada información en la columna correspondiente durante el caso; después, fije sus objetivos de aprendizaje a partir de esta lista.')}
  },

  ciraklik: {
    ad: L('Bilişsel çıraklık: Modelleme, koçluk ve geri çekilme', 'Cognitive apprenticeship: Modelling, coaching and fading', 'Aprendizaje cognitivo: Modelado, guía y retirada'), alan: 'genel', goster: true, solma: true, kaynak: ['collins1991', 'wood1976'],
    kisa: 'Rehberin önce modellediği, sonra koçluk yaptığı ve denemeler arttıkça desteğini azalttığı uygulama.',
    aciklama: 'Bilişsel çıraklıkta uzman düşünme sürecini görünür kılarak görevi modeller; öğrenci görevi uygularken koçluk ve iskele desteği alır, beceri arttıkça bu destek geri çekilir [1]. İskele kurma kavramı, öğrencinin tek başına başaramayacağı bir görevde yetişkinin sağladığı desteği tanımlar [2]. ODAK bu olayda bir rehber karakter kullanır: Rehberin ilk ipucu bir modelleme örneği, sonrakiler koçluk ipuçlarıdır. Aynı cihazda her yeni denemede rehberin verebileceği ipucu sayısı bir azalır.',
    istem: 'Olay, öğrencinin yanında deneyimli bir meslektaşın (rehber) bulunduğu bir uygulama olmalıdır. Rehber gerektiğinde nasıl düşündüğünü sesli anlatabilmeli; görüşülen karakter doğru yaklaşım gösterildiğinde bilgilerini paylaşmalıdır.',
    adimlar: [
      ['M', L('Rehberin modellemesinin dinlenmesi', "Listening to the mentor's modelling", 'Escuchar el modelado del mentor'), {tur: 'yardim', ref: ''}, 'rehber'],
      ['B', L('Görüşmenin bağımsız sürdürülmesi', 'Continuing the conversation independently', 'Continuar la conversación de forma autónoma'), D('acik_soru', 3)]
    ],
    ekAdim: v => VS.akis ? VS.akis.bilgiler(v).slice(0, 2).map((x, i) => ['K' + (i + 1), L('Bilginin açığa çıkarılması: {ad}', 'Uncovering: {ad}', 'Descubrir: {ad}'), {tur: 'bilgi', ref: x.ref}, null, x.b.baslik]) : [],
    brifing: L('Yanınızdaki deneyimli meslektaşınız nasıl düşündüğünü gösterebilir. Takıldığınızda ona danışınız; ancak her yeni denemede onun desteği azalacaktır.',
      'An experienced colleague beside you can show you how they think. Ask them when you are stuck; their support will be reduced in each new attempt.',
      'Un colega con experiencia a su lado puede mostrarle cómo piensa. Consúltele cuando se atasque; su apoyo se reducirá en cada nuevo intento.'),
    sorular: [
      L('Rehberin gösterdiği yaklaşımdan neyi kendi görüşmenize aktardınız?', "What did you carry over from the mentor's approach into your own conversation?", '¿Qué incorporó del enfoque del mentor a su propia conversación?'),
      L('Bir sonraki denemede rehberin desteği olmadan hangi adımı kendiniz yapabilirsiniz?', "Which step could you take on your own, without the mentor's support, in your next attempt?", '¿Qué paso podría dar por su cuenta, sin el apoyo del mentor, en el próximo intento?')],
    karakter: {etmenAra: 'rehber', etmen: 'rehber', cinsiyet: 'kadin', yas: 45,
      ad: L('Deniz Yalçın', 'Alex Morgan', 'Elena Sanz'), yedek: [L('Ece Karaca', 'Sam Turner', 'Clara Vidal')], rol: L('Kıdemli meslektaş', 'Senior colleague', 'Colega con experiencia'),
      acilis: L('Takıldığınızda bana danışabilirsiniz.', 'You can ask me whenever you get stuck.', 'Puede consultarme cuando se atasque.'),
      ipuclari: [
        L('Ben olsam önce kendimi tanıtır, karşımdakine durumu nasıl gördüğünü açık uçlu bir soruyla sorardım. Böylece hem güven kurulur hem de neyi bilmediğimi öğrenirim.', 'If I were you, I would first introduce myself and ask an open question about how the other person sees the situation. That builds trust and shows me what I do not know yet.', 'En su lugar, primero me presentaría y haría una pregunta abierta sobre cómo ve la otra persona la situación. Así se genera confianza y descubro lo que aún no sé.'),
        L('Şimdi sıra sizde: Açık uçlu bir soruyla başlayınız ve aldığınız yanıtı kendi cümlelerinizle yansıtınız.', 'Now it is your turn: start with an open question and reflect the answer back in your own words.', 'Ahora le toca a usted: empiece con una pregunta abierta y refleje la respuesta con sus propias palabras.'),
        L('Ortamdaki nesnelerde gözden kaçırdığınız bir ipucu olabilir. Bulduğunuzu uygun bir dille görüşmeye taşıyınız.', 'There may be a clue in the room you have missed. Bring what you find into the conversation tactfully.', 'Puede haber una pista en la sala que se le haya pasado. Lleve lo que encuentre a la conversación con tacto.')]}
  },

  bilincli: {
    ad: L('Bilinçli uygulama (deliberate practice)', 'Deliberate practice', 'Práctica deliberada'), alan: 'genel', goster: true, kaynak: ['ericsson2004', 'ericsson2008'],
    kisa: 'Tek bir beceri hedefine odaklanan, anında geri bildirim içeren ve tekrarlanan deneme.',
    aciklama: 'Bilinçli uygulama belirli bir performans hedefine odaklanan, anında geri bildirim içeren ve tekrarla iyileşmeyi amaçlayan çalışmadır; uzman performansının deneyim süresinden çok bu tür çalışmayla ilişkili olduğu gösterilmiştir [1, 2]. ODAK bu olayda öğrenciye bir beceri hedefi koyar, hedefin o anki değerini oyunda gösterir, hedefle ilgili hatada bir koçluk notu verir ve raporda sonucu aynı cihazdaki önceki denemelerle karşılaştırır.',
    istem: 'Olay kısa (5-10 dakika) olmalı ve aynı beceri tekrar tekrar çalışılabilmelidir. Karakter açık uçlu sorulara ve yansıtmalara olumlu, art arda kapalı sorulara kısa yanıtlarla karşılık vermelidir.',
    adimlar: [],
    hedefler: {
      acik_oran: {ad: L('Açık uçlu soru oranı en az %{e}', 'Open-question ratio of at least {e}%', 'Proporción de preguntas abiertas de al menos el {e} %'), kisa: 'Açık uçlu soru oranı', esik: 60, en: 10, ust: 100},
      yansitma: {ad: L('En az {e} yansıtma ya da empati ifadesi', 'At least {e} reflections or empathic statements', 'Al menos {e} reflejos o expresiones de empatía'), kisa: 'Yansıtma ve empati sayısı', esik: 3, en: 1, ust: 20},
      bilgi: {ad: L('Gizli bilgilerin en az %{e} kadarının açığa çıkması', 'Uncovering at least {e}% of the hidden information', 'Descubrir al menos el {e} % de la información oculta'), kisa: 'Açığa çıkan bilgi oranı', esik: 70, en: 10, ust: 100}
    },
    brifing: L('Bu denemede tek bir beceriye odaklanınız: {hedef}. Hedefle ilgili bir hata yaptığınızda ekranda bir koçluk notu göreceksiniz. Raporda sonucunuzu önceki denemelerinizle karşılaştırabilirsiniz.',
      'Focus on a single skill in this attempt: {hedef}. When you make a mistake related to the goal, a coaching note will appear. You can compare your result with previous attempts in the report.',
      'Céntrese en una sola habilidad en este intento: {hedef}. Si comete un error relacionado con el objetivo, verá una nota de apoyo. En el informe podrá comparar su resultado con intentos anteriores.'),
    sorular: [
      L('Bu denemedeki hedefinize ulaştınız mı? Sonucu önceki denemenizle karşılaştırdığınızda ne değişti?', 'Did you reach your goal in this attempt? What changed compared with your previous attempt?', '¿Alcanzó su objetivo en este intento? ¿Qué cambió respecto al intento anterior?'),
      L('Bir sonraki denemede tek bir davranışı değiştirecek olsanız hangisi olurdu?', 'If you could change one behaviour in your next attempt, which would it be?', 'Si pudiera cambiar un solo comportamiento en el próximo intento, ¿cuál sería?')],
    akis: (p, dil, o) => {
      const h = (o && o.hedef && o.hedef.olcut) || 'acik_oran';
      const not = {
        acik_oran: [{tur: 'davranis', kod: 'seri_kapali'}, L('Koçluk notu: Art arda kapalı soru sordunuz. Bir sonraki soruyu "Nasıl", "Ne" ya da "Anlatır mısınız" ile başlatınız.', 'Coaching note: You asked several closed questions in a row. Start your next question with "How", "What" or "Tell me about".', 'Nota de apoyo: Ha hecho varias preguntas cerradas seguidas. Empiece la siguiente con "Cómo", "Qué" o "Cuénteme".'), 'her'],
        yansitma: [{tur: 'davranis', kod: 'erken_tavsiye'}, L('Koçluk notu: Tavsiye ya da yorumdan önce karşınızdakinin söylediğini kendi cümlelerinizle yansıtınız.', 'Coaching note: Before advising or commenting, reflect back what the other person said in your own words.', 'Nota de apoyo: Antes de aconsejar o comentar, refleje con sus propias palabras lo que dijo la otra persona.'), 'her'],
        bilgi: [{tur: 'sure', sn: Math.round(p.sureDk * 60 * 0.5)}, L('Koçluk notu: Sürenin yarısı geçti. Henüz açılmayan konulara açık uçlu sorularla dönünüz.', 'Coaching note: Half of the time has passed. Return to unexplored topics with open questions.', 'Nota de apoyo: Ha pasado la mitad del tiempo. Vuelva a los temas sin explorar con preguntas abiertas.'), 'bir']
      }[h];
      return [bildirim(L('Koçluk notu', 'Coaching note', 'Nota de apoyo'), 'Bilinçli uygulamada hedefle ilgili hataya anında geri bildirim verilir.', not[0], not[1][dil], not[2])];
    }
  }
};
const SIRA = ['spikes', 'calgary', 'mg', 'teachback', 'sbar', 'snapps', 'kapali_dongu', 'cerrahi', 'kok_neden', 'gereksinim', 'risk', 'pdo', 'ciraklik', 'bilincli'];

/* ---------- Yardımcılar ---------- */
const dilOf = v => (VS.olayDili ? VS.olayDili(v) : 'tr');
/* Yaklaşım metinleri Türkçe, İngilizce ve İspanyolca yazılmıştır; diğer dillerde çeviri sözlüğündeki karşılık, o da yoksa İngilizcesi kullanılır */
const lx = (x, dil) => {
  if (!x || typeof x !== 'object') return String(x || '');
  if (x[dil]) return x[dil];
  const s = dil !== 'tr' && VS.SOZLUK && VS.SOZLUK[dil] ? VS.SOZLUK[dil][x.tr] : null;
  return s || (dil !== 'tr' && x.en) || x.tr || '';
};
const etmen = c => (VS.etmenTuru ? VS.etmenTuru(c) : (c.etmen || 'muhatap'));
const hastaMi = c => (VS.sihirbaz && VS.sihirbaz.hastaMi ? VS.sihirbaz.hastaMi(c) : /hasta|patient|paciente/i.test(c.rol || ''));
const muhataplar = v => (v.karakterler || []).filter(c => etmen(c) === 'muhatap');
/* Yaklaşımın gerektirdiği kişi olayda varsa o kullanılır */
function karakterBul(v, k) {
  if (!k) return null;
  const l = v.karakterler || [];
  if (k.etmenAra) return l.find(c => etmen(c) === k.etmenAra) || null;
  return l.find(c => etmen(c) === 'muhatap' && k.anahtar && k.anahtar.test(c.rol || '') && !(k.hasta && hastaMi(c))) || null;
}
/* Yeni karakter için boş zemin hücresi: duvar, engel, kişi ve başlangıç noktası dışında, verilen kişiye yakın */
function bosHucre(v, yakin) {
  const engel = new Set(), o = v.oda;
  for (const n of v.nesneler || []) {
    const k = VS.tur ? VS.tur(n.tip) : {};
    if (!k || !(k.engel || k.yuzey) || k.kucuk) continue;
    const [fw, fd] = VS.ayak ? VS.ayak(n) : [1, 1];
    for (let i = 0; i < fw; i++) for (let j = 0; j < fd; j++) engel.add((n.x + i) + ',' + (n.y + j));
  }
  const kisi = (v.karakterler || []).map(c => [c.x, c.y]), b = v.baslangic || {x: -9, y: -9};
  const aday = [];
  for (let y = 1; y < o.h - 1; y++) for (let x = 1; x < o.w - 1; x++) {
    if ((o.duvar[y] || '')[x] === '1' || engel.has(x + ',' + y)) continue;
    if (Math.hypot(x - b.x, y - b.y) < 2) continue;
    if (kisi.some(([a, c]) => Math.hypot(x - a, y - c) < 1.5)) continue;
    aday.push([x, y]);
  }
  const hx = yakin ? yakin.x + 1.6 : o.w / 2, hy = yakin ? yakin.y : o.h / 2;
  aday.sort((p, q) => Math.hypot(p[0] - hx, p[1] - hy) - Math.hypot(q[0] - hx, q[1] - hy));
  return aday[0] || [Math.floor(o.w / 2), Math.floor(o.h / 2)];
}
/* Eklenecek karakterin adı: olaydaki kişilerin adlarıyla çakışmayan ilk aday */
const UNVAN = /^(dr\.?|dra\.?|prof\.?|doç\.?|ing\.?)$/i;
const adSec = (v, k, dil) => {
  const dolu = new Set((v.karakterler || []).flatMap(c => String(c.ad || '').toLocaleLowerCase('tr-TR').split(/\s+/).filter(w => w && !UNVAN.test(w) && !/^(hanım|bey)$/.test(w))));
  const l = [k.ad].concat(k.yedek || []).map(x => lx(x, dil));
  return l.find(a => !a.toLocaleLowerCase('tr-TR').split(/\s+/).some(w => !UNVAN.test(w) && dolu.has(w))) || l[0];
};
/* Adım anahtarları olay dilinde: konuşma konuları ve etkileşimler aynı ifadeleri kullanır */
const adimAnahtar = (Y_, sid, dil) => { const a = Y_.adimlar.find(x => x[0] === sid); return a && a[2].ref && typeof a[2].ref === 'object' ? lx(a[2].ref, dil) : ''; };

/* ---------- Plan ---------- */
const GECICI = 'k_yaklasim';
function plan(v, id, o = {}) {
  const Y_ = Y[id];
  if (!Y_) return null;
  const dil = dilOf(v), m = v.meta || {}, uyari = [];
  const mevcut = karakterBul(v, Y_.karakter);
  const eklenecek = Y_.karakter && !mevcut ? Y_.karakter : null;
  const kid = mevcut ? mevcut.id : eklenecek ? GECICI : null;
  const muh = muhataplar(v).filter(c => c.id !== kid);
  const ana = muh[0] || null;
  if (mevcut) uyari.push(VS.t('Olaydaki {ad} ({rol}) bu yaklaşımın gerektirdiği kişi olarak kullanılacaktır.', {ad: mevcut.ad, rol: mevcut.rol || VS.t('karakter')}));
  if (!ana && !['ciraklik', 'cerrahi'].includes(id) && !(eklenecek && ['sbar', 'kapali_dongu', 'snapps'].includes(id))) uyari.push('Olayda görüşülebilecek bir karakter (muhatap) yok. Adımların izlenebilmesi için en az bir muhatap ekleyiniz.');
  if (id === 'risk' && !(v.nesneler || []).some(n => n.ipucu && n.ipucu.acik)) uyari.push('Olayda incelenebilecek ipucu nesnesi yok. Tehlikeleri temsil eden nesnelere ipucu eklerseniz bu nesnelerin incelenmesi de adım olarak izlenir.');
  if (id === 'pdo' && !(VS.akis && VS.akis.bilgiler(v).length)) uyari.push('Olayda gizli bilgi yok. Problemin parçalarını karakterlerin gizli bilgileri olarak eklemeniz önerilir.');
  if (id === 'bilincli' && (o.hedef || {}).olcut === 'bilgi' && !(VS.akis && VS.akis.bilgiler(v).length)) uyari.push('Olayda gizli bilgi yok; bu hedef ölçülemez. Başka bir hedef seçiniz.');
  if (v.meta && v.meta.yaklasim) uyari.push(VS.t('Olayda {ad} yaklaşımı uygulanmış durumda. Yeni yaklaşım uygulanınca önceki yaklaşımın adımları, brifing eki ve onaylanmamış önerileri kaldırılır.', {ad: VS.t(v.meta.yaklasim.ad)}));
  const hedef = id === 'bilincli' ? Object.assign({olcut: 'acik_oran', esik: Y_.hedefler.acik_oran.esik}, o.hedef || {}) : null;
  if (hedef) hedef.esik = Math.max(Y_.hedefler[hedef.olcut].en, Math.min(Y_.hedefler[hedef.olcut].ust, Number(hedef.esik) || Y_.hedefler[hedef.olcut].esik));
  const rehber = (v.karakterler || []).find(c => etmen(c) === 'rehber');
  /* Adımlar */
  const kaynakAdim = Y_.adimlar.concat(Y_.ekAdim ? Y_.ekAdim(v) : []);
  const adimlar = kaynakAdim.map(([sid, ad, kosul, bag, parca]) => {
    const k = Object.assign({}, kosul);
    if (k.ref && typeof k.ref === 'object') k.ref = lx(k.ref, dil);
    if (bag === 'eklenen' && kid) k.karakter = kid;
    if (bag === 'rehber') k.ref = (rehber && rehber.id) || (id === 'ciraklik' && eklenecek ? GECICI : '');
    if (!(k.en > 1)) delete k.en;
    if (!k.olumsuz) delete k.olumsuz;
    return {id: sid, ad: lx(ad, dil).replace('{ad}', parca || ''), kosul: k};
  });
  if (hedef) {
    const H = Y_.hedefler[hedef.olcut];
    adimlar.unshift({id: 'H', ad: lx(H.ad, dil).replace('{e}', hedef.esik), kosul: {tur: 'hedef', ref: hedef.olcut, esik: hedef.esik}});
  }
  /* Konuşma konuları: anahtar sözcükler, belirtilmemişse ilgili adımın ifadelerinden alınır */
  const konular = (Y_.konular || []).map((x, i) => {
    const hedefId = x.kime === 'eklenen' ? kid : ana && ana.id;
    const ka = (Y_.konuAnahtar || {})[i];
    const anahtar = x.anahtar ? lx(x.anahtar, dil) : [].concat(ka || []).map(sid => adimAnahtar(Y_, sid, dil)).filter(Boolean).join(', ');
    return hedefId && anahtar ? {kid: hedefId, kad: hedefId === GECICI ? adSec(v, eklenecek, dil) : (v.karakterler.find(c => c.id === hedefId) || {}).ad, ad: lx(x.ad, dil), anahtar, metin: lx(x.metin, dil), tekrarli: !!x.tekrarli} : null;
  }).filter(Boolean);
  /* Yaklaşımın izlediği durumlar: görüşülen karakterlerde bulunmayan ve yaklaşıma uygun göstergeler (karakter başına en çok iki, karakterden karaktere farklı) */
  const gidecek = eklenenGosterge(v), gostergeler = [], kullanilan = new Set((v.karakterler || []).flatMap(c => (c.gostergeler || []).filter(g => !gidecek.has(c.id + ':' + g.id)).map(g => g.tur)));
  const gosSecenek = muh.map(c => ({kid: c.id, ad: c.ad, turler: VS.gostergeListe({yaklasim: id}).filter(k => !(c.gostergeler || []).some(g => g.tur === k && !gidecek.has(c.id + ':' + g.id)))}));
  for (const c of gosSecenek.slice(0, 3)) for (const k of c.turler.filter(x => !kullanilan.has(x)).slice(0, 2)) { kullanilan.add(k); gostergeler.push({kid: c.kid, kad: c.ad, tur: k}); }
  const p = {muhatap: ana, eklenen: kid ? {id: kid} : null, sureDk: Number(m.sureDk) || 15, anahtar: sid => adimAnahtar(Y_, sid, dil)};
  const akis = (Y_.akis ? Y_.akis(p, dil, {hedef}) : []).map(r => Object.assign({}, r, {ad: lx(r.ad, dil)}));
  let brifing = lx(Y_.brifing, dil);
  if (hedef) brifing = brifing.replace('{hedef}', lx(Y_.hedefler[hedef.olcut].ad, dil).replace('{e}', hedef.esik).toLocaleLowerCase((VS.DILLER[dil] || VS.DILLER.tr).yerel));
  return {id, Y: Y_, dil, adimlar, brifing, sorular: (Y_.sorular || []).map(s => lx(s, dil)), akis, konular, gostergeler, gosSecenek, eklenecek, mevcut, kid, nesne: Y_.nesne || null, hedef, uyari, muhatap: ana};
}

/* ---------- Uygulama ---------- */
function karakterEkle(v, k, dil, yakin) {
  const [x, y] = bosHucre(v, yakin);
  const yas = k.yas || 40, id = VS.yeniId('k');
  const c = VS.yeniKarakter({id, ad: adSec(v, k, dil), rol: lx(k.rol, dil), yas, uslup: 'yetiskin', x, y, rot: 0, durus: 'ayakta',
    ses: k.cinsiyet === 'kadin' ? 'glassy' : 'rounded', beden: {cinsiyet: k.cinsiyet, kilo: 0, kas: 0, boy: 0},
    kisilik: {guven: 60, gerginlik: 20, hassasiyet: 1, savunma: 1}, acilis: lx(k.acilis, dil), etmen: k.etmen || 'muhatap'});
  if (k.etmen === 'rehber') c.rehber = {yonerge: lx(k.acilis, dil), ipuclari: (k.ipuclari || []).map(s => lx(s, dil)), ceza: 0};
  if (k.meslektas) c.meslektas = true;
  v.karakterler.push(c);
  return c;
}
function nesneEkle(v, n, dil, yakin) {
  const S = VS.sihirbaz, yer = (S && S.ipucuYeri ? S.ipucuYeri(v, yakin || null, true) : null) || bosHucre(v, yakin);
  const o = {id: VS.yeniId('n'), tip: n.tip, x: yer[0], y: yer[1], rot: 0, olcek: 1,
    ipucu: {acik: true, baslik: lx(n.baslik, dil), aciklama: lx(n.aciklama, dil), anahtar: lx(n.anahtar, dil), gorsel: null}};
  v.nesneler.push(o);
  return o;
}
/* Uygulanmış yaklaşımın eklediği, sonradan değiştirilmemiş ve onaylanmış bir etkileşimde kullanılmayan göstergeler; yaklaşımla birlikte kaldırılır */
function eklenenGosterge(v) {
  const l = (v.meta && v.meta.yaklasim && v.meta.yaklasim.eklenen && v.meta.yaklasim.eklenen.gostergeler) || [];
  const kural = l.length ? JSON.stringify((v.etkilesimler || []).filter(r => r.durum !== 'oneri')) : '';
  return new Set(l.filter(([kid, gid, bas, hedef]) => {
    const g = ((v.karakterler.find(c => c.id === kid) || {}).gostergeler || []).find(x => x.id === gid);
    return g && g.bas === bas && g.hedef === hedef && !kural.includes(`"${kid}:${gid}"`);
  }).map(([kid, gid]) => kid + ':' + gid));
}
/* secim: plan öğelerinden hangilerinin uygulanacağı (varsayılan: hepsi) */
function uygula(v, id, secim = {}) {
  const s = Object.assign({adimlar: true, brifing: true, akis: true, karakter: true, nesne: true, sorular: true, konular: true, gosterge: true}, secim);
  const P = plan(v, id, {hedef: s.hedef});
  if (!P) return null;
  if (v.meta.yaklasim) kaldir(v);
  const dil = P.dil, sonuc = {karakter: null, nesne: null, akis: 0, konu: 0, gosterge: 0};
  let kid = P.mevcut ? P.mevcut.id : null;
  if (P.eklenecek && s.karakter) { const c = karakterEkle(v, P.eklenecek, dil, P.muhatap); kid = c.id; sonuc.karakter = c; }
  const yerles = x => JSON.parse(JSON.stringify(x).split('"' + GECICI + '"').join(JSON.stringify(kid || '')));
  /* Kişi bulunamayan adımlar herhangi bir kişiye bağlanır; rehberi olmayan yardım adımı çıkarılır */
  const adimlar = yerles(P.adimlar).map(a => { if (a.kosul.karakter === '') delete a.kosul.karakter; return a; }).filter(a => !(a.kosul.tur === 'yardim' && !a.kosul.ref));
  const eklenen = {karakter: sonuc.karakter ? sonuc.karakter.id : null, nesne: null, konular: [], gostergeler: []};
  if (s.konular) for (const k of yerles(P.konular)) {
    const c = v.karakterler.find(x => x.id === k.kid);
    if (!c) continue;
    const kn = {id: VS.yeniId('t'), ad: k.ad, anahtar: k.anahtar, temkinli: k.metin, acik: k.metin};
    if (k.tekrarli) kn.tekrarli = true;
    c.konular = c.konular || [];
    c.konular.push(kn);
    eklenen.konular.push([c.id, kn.id]);
    sonuc.konu++;
  }
  /* Gösterge seçimi: true (önerilenler) ya da [[karakter, gösterge türü], …] */
  if (s.gosterge) for (const g of Array.isArray(s.gosterge) ? s.gosterge.map(([k, t]) => ({kid: k, tur: t})) : P.gostergeler) {
    const c = v.karakterler.find(x => x.id === g.kid);
    if (!c || !VS.GOSTERGE[g.tur] || (c.gostergeler || []).some(x => x.tur === g.tur)) continue;
    const bas = VS.gostergeBas(g.tur, c), G = VS.GOSTERGE[g.tur];
    const y = VS.gostergeKur(g.tur, dil, {bas, hedef: G.iyi === 'dusuk' ? Math.min(G.hedef, bas - 10) : Math.max(G.hedef, bas + 10)});
    c.gostergeler = (c.gostergeler || []).concat([y]);
    eklenen.gostergeler.push([c.id, y.id, y.bas, y.hedef]);
    sonuc.gosterge++;
  }
  if (s.nesne && P.nesne) { sonuc.nesne = nesneEkle(v, P.nesne, dil, (kid && v.karakterler.find(c => c.id === kid)) || P.muhatap); eklenen.nesne = sonuc.nesne && sonuc.nesne.id; }
  if (s.akis && P.akis.length && VS.akis) {
    v.etkilesimler = v.etkilesimler || [];
    for (const r of yerles(P.akis)) {
      const bos = JSON.stringify([r.tetik, r.etkiler]).match(/"(karakter|bilgi)":""/);
      if (bos) continue;
      const k = Object.assign(VS.akis.bos(v, r.tetik.tur), {ad: r.ad, gerekce: r.gerekce, tekrar: r.tekrar || 'bir', tetik: r.tetik, etkiler: r.etkiler, durum: 'oneri', kaynak: 'yaklasim'});
      v.etkilesimler.push(k);
      sonuc.akis++;
    }
  }
  const brifingEki = s.brifing ? P.brifing : '';
  if (brifingEki) v.meta.brifing = (String(v.meta.brifing || '').trim() + '\n\n' + brifingEki).trim();
  v.meta.yaklasim = {id, ad: lx(P.Y.ad, dil), adimlar: s.adimlar ? adimlar : [], goster: s.goster !== undefined ? !!s.goster : !!P.Y.goster, sirali: !!P.Y.sirali,
    sorular: s.sorular ? P.sorular : [], solma: !!P.Y.solma, hedef: P.hedef, brifingEki, eklenen, tarih: Date.now()};
  return sonuc;
}
/* Yaklaşım kaldırılınca adımlar, brifing eki, onaylanmamış öneriler ve değiştirilmemiş göstergeler silinir; eklenen karakter, nesne ve konuşma konuları olayda kalır */
function kaldir(v) {
  const y = v.meta && v.meta.yaklasim;
  if (!y) return;
  const gidecek = eklenenGosterge(v);
  if (gidecek.size) for (const c of v.karakterler) if (c.gostergeler) c.gostergeler = c.gostergeler.filter(g => !gidecek.has(c.id + ':' + g.id));
  v.etkilesimler = (v.etkilesimler || []).filter(k => !(k.kaynak === 'yaklasim' && k.durum === 'oneri'));
  if (y.brifingEki && String(v.meta.brifing || '').includes(y.brifingEki)) v.meta.brifing = v.meta.brifing.replace(y.brifingEki, '').replace(/\n{3,}/g, '\n\n').trim();
  delete v.meta.yaklasim;
}
const kaynakListe = Y_ => `<ol class="yk-kaynakca">${Y_.kaynak.map(k => `<li>${esc(KAYNAK[k])}</li>`).join('')}</ol>`;

/* ---------- Sihirbaz ---------- */
const DURUM = {alan: 'hepsi', secili: null};
const alanAd = k => (ALAN.find(a => a[0] === k) || ['', ''])[1];
function kartHtml(id) {
  const Y_ = Y[id];
  return `<button type="button" class="yk-kart" data-yk="sec" data-id="${id}" aria-pressed="${DURUM.secili === id}"><b>${esc(Y_.ad.tr)}</b><span>${esc(Y_.kisa)}</span><small>${esc(alanAd(Y_.alan))}</small></button>`;
}
function onizleme(v, id, hedef) {
  const P = plan(v, id, {hedef}), Y_ = P.Y;
  const satir = (ad, ic, acik = true) => `<label class="secim yk-sec"><input type="checkbox" data-yk-oge="${ad}"${acik ? ' checked' : ''}><span>${ic}</span></label>`;
  const H = Y_.hedefler;
  const hedefSec = H ? `<div class="iki">
      <label class="alan"><span>Beceri hedefi</span><select data-yk-hedef="olcut">${Object.entries(H).map(([k, h]) => `<option value="${k}"${P.hedef.olcut === k ? ' selected' : ''}>${esc(h.kisa)}</option>`).join('')}</select></label>
      <label class="alan"><span>Hedef değer</span><input type="number" inputmode="numeric" data-yk-hedef="esik" value="${P.hedef.esik}" min="${H[P.hedef.olcut].en}" max="${H[P.hedef.olcut].ust}"></label></div>` : '';
  const konuYaz = P.konular.length ? P.konular.map(k => `${k.kad}: “${k.ad}”`).join('; ') : '';
  return `<div class="yk-onizleme"><h3>${esc(Y_.ad.tr)}</h3><p class="yk-aciklama">${esc(Y_.aciklama)}</p>${kaynakListe(Y_)}
    ${P.uyari.map(u => `<p class="yk-uyari">${esc(u)}</p>`).join('')}${hedefSec}
    <h4>Olaya eklenecekler</h4>
    ${P.adimlar.length ? satir('adimlar', VS.t('<b>{n} adım</b> öğrencinin sözlerinden ve olaydaki etkileşimlerden izlenir: {l}.', {n: P.adimlar.length, l: esc(P.adimlar.map(a => a.ad).join('; '))})) : ''}
    ${satir('goster', VS.t('<b>Adımlar oyunda öğrenciye gösterilsin.</b> İskele desteği sağlar; kapatılırsa adımlar yalnızca raporda yer alır.'), !!Y_.goster)}
    ${satir('brifing', VS.t('<b>Brifinge ek:</b> {b}', {b: esc(P.brifing)}))}
    ${P.eklenecek ? satir('karakter', VS.t('<b>Karakter:</b> {ad}, {rol}. Ortamda boş bir yere yerleştirilir; yeri, görünümü ve konuşmaları sonradan düzenlenebilir.', {ad: esc(adSec(v, P.eklenecek, P.dil)), rol: esc(lx(P.eklenecek.rol, P.dil))})) : ''}
    ${konuYaz ? satir('konular', VS.t('<b>{n} konuşma konusu:</b> {l}.', {n: P.konular.length, l: esc(konuYaz)})) : ''}
    ${gosSecenekHtml(P)}
    ${P.nesne ? satir('nesne', VS.t('<b>Nesne:</b> {ad}. Bir masa ya da raf yüzeyine yerleştirilir; öğrenci inceleyebilir.', {ad: esc(lx(P.nesne.baslik, P.dil))})) : ''}
    ${P.akis.length ? satir('akis', VS.t('<b>{n} etkileşim önerisi:</b> {l}. Öneriler siz onaylayana kadar öğrencinin oturumunda çalışmaz.', {n: P.akis.length, l: esc(P.akis.map(r => r.ad).join('; '))})) : ''}
    ${P.sorular.length ? satir('sorular', VS.t('<b>{n} çözümleme sorusu</b> rapordaki PEARLS çözümleme bölümüne eklenir.', {n: P.sorular.length})) : ''}
    <p class="not">${esc(VS.t('Öğrenciye görünen metinler olayın dilinde ({dil}) eklenir.', {dil: VS.dilAdi ? VS.dilAdi(P.dil) : P.dil}))}</p></div>`;
}
/* Yaklaşımın izlediği göstergeler karakter karakter seçilir; önerilenler işaretli gelir */
function gosSecenekHtml(P) {
  const l = P.gosSecenek.filter(c => c.turler.length);
  if (!l.length) return '';
  return `<div class="yk-gos"><b>Karakter göstergeleri</b><p class="not">${esc(VS.t('Bu yaklaşımın geliştirmek istediği durumlardır. Her karakter için eklenecek göstergeleri seçiniz; başlangıç değerleri ve hedefleri karakterin özelliklerinden değiştirilebilir.'))}</p>
    ${l.map(c => `<div class="yk-gos-k"><span id="yk-g-${esc(c.kid)}">${esc(c.ad)}</span><div class="hz-cihaz" role="group" aria-labelledby="yk-g-${esc(c.kid)}">${c.turler.map(k => `<button type="button" class="hz-cihaz-d" data-yk="gos" data-k="${esc(c.kid)}" data-t="${k}" aria-pressed="${P.gostergeler.some(g => g.kid === c.kid && g.tur === k)}" title="${esc(VS.t(VS.GOSTERGE[k].aciklama))}">${esc(VS.t(VS.GOSTERGE[k].ad))}</button>`).join('')}</div></div>`).join('')}</div>`;
}
async function sihirbaz() {
  const v = VS.st.vaka;
  if (!v) return;
  if (!UYGUN_TUR.includes(v.meta.tur)) { VS.tost('Pedagojik yaklaşımlar ders ve kurum içi eğitim olaylarında kullanılabilir. Olay türünü Olay sekmesinden değiştirebilirsiniz.', 5200); return; }
  DURUM.secili = (v.meta.yaklasim && v.meta.yaklasim.id) || DURUM.secili;
  let hedef = v.meta.yaklasim && v.meta.yaklasim.hedef ? Object.assign({}, v.meta.yaklasim.hedef) : null;
  const el = document.createElement('div');
  el.className = 'yk-sihirbaz';
  const ciz = () => {
    const l = SIRA.filter(x => DURUM.alan === 'hepsi' || Y[x].alan === DURUM.alan);
    el.innerHTML = `<p class="not" style="margin-top:0">Kaynaklarla desteklenen bir öğretim yaklaşımı seçiniz. Sihirbaz yaklaşımın adımlarını, brifing ekini, konuşma konularını, karakter göstergelerini, etkileşim önerilerini ve gerektiğinde karakter ve nesneleri olaya ekler; hepsini sonradan düzenleyebilirsiniz.</p>
      <div class="pn-filtre yk-filtre" role="group" aria-label="Alan">${[['hepsi', 'Tümü']].concat(ALAN).map(([k, a]) => `<button type="button" data-yk="alan" data-k="${k}" aria-pressed="${DURUM.alan === k}">${a}</button>`).join('')}</div>
      <div class="yk-duzen"><div class="yk-liste">${l.map(kartHtml).join('')}</div><div class="yk-sag">${DURUM.secili ? onizleme(v, DURUM.secili, hedef) : '<p class="not yk-bos">Ayrıntıları görmek için bir yaklaşım seçiniz.</p>'}</div></div>`;
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-yk]');
    if (!b) return;
    if (b.dataset.yk === 'gos') { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); return; }
    if (b.dataset.yk === 'alan') DURUM.alan = b.dataset.k;
    else if (b.dataset.yk === 'sec') { DURUM.secili = b.dataset.id; hedef = null; }
    ciz();
    if (b.dataset.yk === 'sec') { const s = el.querySelector('.yk-sag'); if (s && matchMedia('(max-width: 760px)').matches) s.scrollIntoView({block: 'start', behavior: 'smooth'}); }
  });
  el.addEventListener('change', e => {
    const t = e.target;
    if (!t.dataset.ykHedef) return;
    const H = Y.bilincli.hedefler;
    hedef = hedef || {olcut: 'acik_oran', esik: H.acik_oran.esik};
    if (t.dataset.ykHedef === 'olcut') hedef = {olcut: t.value, esik: H[t.value].esik};
    else hedef.esik = Math.max(H[hedef.olcut].en, Math.min(H[hedef.olcut].ust, Number(t.value) || H[hedef.olcut].esik));
    const sag = el.querySelector('.yk-sag'), y = sag ? sag.scrollTop : 0;
    ciz();
    const s2 = el.querySelector('.yk-sag'); if (s2) s2.scrollTop = y;
  });
  ciz();
  let secim = null;
  const i = await VS.modal({baslik: 'Pedagojik yaklaşım', genis: true, govde: el, dugmeler: [{ad: 'Vazgeç'}, {ad: v.meta.yaklasim ? 'Yaklaşımı değiştir' : 'Yaklaşımı uygula', tur: 'ana', fn: () => {
    if (!DURUM.secili) { VS.tost('Bir yaklaşım seçiniz.'); return false; }
    secim = {hedef};
    el.querySelectorAll('[data-yk-oge]').forEach(x => { secim[x.dataset.ykOge] = x.checked; });
    secim.gosterge = [...el.querySelectorAll('[data-yk=gos][aria-pressed=true]')].map(x => [x.dataset.k, x.dataset.t]);
  }}]});
  if (i !== 1 || !secim) return;
  VS.kayitNoktasi();
  const r = uygula(v, DURUM.secili, secim);
  VS.degisti('hepsi');
  const parca = [r.karakter ? VS.t('bir karakter') : '', r.nesne ? VS.t('bir nesne') : '', r.konu ? VS.t('{n} konuşma konusu', {n: r.konu}) : '', r.gosterge ? VS.t('{n} karakter göstergesi', {n: r.gosterge}) : '', r.akis ? VS.t('{n} etkileşim önerisi', {n: r.akis}) : ''].filter(Boolean);
  const liste = parca.length > 1 ? VS.t('{a} ve {b}', {a: parca.slice(0, -1).join(', '), b: parca[parca.length - 1]}) : parca[0];
  const yAd = Y[DURUM.secili] ? VS.t(Y[DURUM.secili].ad.tr) : v.meta.yaklasim.ad;
  VS.tost([VS.t('Uygulanan yaklaşım: {ad}.', {ad: yAd}), liste ? VS.t('Olaya {l} eklendi.', {l: liste}) : '', r.akis ? VS.t('Önerileri Akış görünümünde onaylayınız.') : ''].filter(Boolean).join(' '), 6500);
}

/* ---------- Olay sekmesindeki bölüm ---------- */
const KOSUL_AD = {davranis: 'İletişim davranışı', ifade: 'Öğrencinin ifadesi', hedef: 'Beceri hedefi'};
function panelBolum(v, A, dugme, diger) {
  const y = v.meta.yaklasim, B = {k: 'yaklasim', ad: 'Pedagojik yaklaşım'};
  if (!y) return Object.assign(B, {ozet: VS.t('Seçilmedi'), ic: () => `<p class="not">Kaynaklarla desteklenen bir öğretim yaklaşımı (SPIKES, SBAR, kök neden analizi, bilişsel çıraklık gibi) seçerek olayın akışını, karakterlerini ve nesnelerini bu yaklaşıma göre düzenleyebilirsiniz.</p>
    <div class="dugme-sira" style="justify-content:flex-start">${dugme('yk-sihirbaz', 'Yaklaşım seç', 'ana')}</div>`});
  const Y_ = Y[y.id] || null, muh = muhataplar(v);
  const tipler = Object.entries(KOSUL_AD).filter(([k]) => k !== 'hedef' || (y.adimlar || []).some(a => a.kosul && a.kosul.tur === 'hedef')).concat(Object.entries(VS.GOREV_KOSUL || {}));
  const kodlar = (VS.KOD_SIRA || []).map(k => [k, (VS.ETKI[k] || {}).ad || k]);
  const adimIc = (a, i) => {
    const k = a.kosul || {}, yol = `meta.yaklasim.adimlar.${i}`;
    let ref = '';
    if (k.tur === 'davranis') ref = A.sec('Davranış', `${yol}.kosul.ref`, k.ref, kodlar) + A.sayi('En az', `${yol}.kosul.en`, k.en || 1, 1, 30);
    else if (k.tur === 'ifade') ref = A.metin('İfadeler (virgülle)', `${yol}.kosul.ref`, k.ref || '', 'ne biliyorsunuz, ne anlattılar') + A.sayi('En az', `${yol}.kosul.en`, k.en || 1, 1, 30);
    else if (k.tur === 'hedef' && Y.bilincli.hedefler[k.ref]) { const H = Y.bilincli.hedefler[k.ref]; ref = A.sec('Ölçüt', `${yol}.kosul.ref`, k.ref, Object.entries(Y.bilincli.hedefler).map(([x, h]) => [x, h.kisa]), 'data-yeniden') + A.sayi('Hedef değer', `${yol}.kosul.esik`, k.esik, H.en, H.ust); }
    else { const se = VS.gorevSecenek ? VS.gorevSecenek(v, k.tur) : []; ref = A.sec('Hedef', `${yol}.kosul.ref`, k.ref, se.length ? se : [['', 'Uygun öğe yok']]); }
    const kisi = k.tur === 'davranis' || k.tur === 'ifade' ? A.sec('Konuşulan kişi', `${yol}.kosul.karakter`, k.karakter || '', [['', 'Herhangi biri']].concat(muh.map(c => [c.id, c.ad])))
      + A.kutu('Kaçınılması gereken davranış (görülmezse sağlanmış sayılır)', `${yol}.kosul.olumsuz`, !!k.olumsuz, true) : '';
    return `${A.metin(VS.t('{n}. adım', {n: i + 1}), `${yol}.ad`, a.ad)}${A.sec('İzlenen', `${yol}.kosul.tur`, k.tur, tipler, 'data-yeniden')}
      <div class="iki">${ref}</div>${kisi}${dugme('yk-adim-sil', 'Adımı sil', 'tehlike', `data-i="${i}"`)}`;
  };
  return Object.assign(B, {ozet: y.ad + ', ' + VS.t('{n} adım', {n: (y.adimlar || []).length}), bos: 'Adım tanımlanmamış.',
    once: () => `<div class="yk-ozet"><b>${esc(y.ad)}</b><span>${esc(Y_ ? Y_.kisa : '')}</span></div>
    ${A.kutu('Adımlar oyunda öğrenciye gösterilsin', 'meta.yaklasim.goster', !!y.goster)}${A.kutu('Adımların sırası raporda değerlendirilsin', 'meta.yaklasim.sirali', !!y.sirali)}
    <p class="not" style="margin-top:-2px">Adımlar puanı etkilemez ve raporda ayrı bir bölümde gösterilir. Değerlendirme biçimi görev listesi olan olaylarda oyunda görev listesi görünür; yaklaşım adımları yalnızca raporda yer alır.</p>
    <div class="baslik">Adımlar (${(y.adimlar || []).length})</div>`,
    ogeler: () => (y.adimlar || []).map((a, i) => ({k: a.id || 'a' + i, ad: a.ad, baslikYol: `meta.yaklasim.adimlar.${i}.ad`, ozet: VS.t((tipler.find(x => x[0] === (a.kosul || {}).tur) || [, ''])[1] || ''), ic: () => adimIc(a, i)})),
    son: () => `<p class="not">İletişim davranışları motorun kodladığı davranışlardır. İfadeler virgülle ayrılır; bir ifadedeki bütün sözcükler öğrencinin aynı cümlesinde geçerse adım sağlanır.</p>
      <div class="dugme-sira" style="justify-content:flex-start">${dugme('yk-adim-ekle', 'Adım ekle')}</div>
    <label class="alan"><span>Çözümleme soruları (her satıra bir soru)</span><textarea data-yk-sorular rows="3">${esc((y.sorular || []).join('\n'))}</textarea></label>
    ${Y_ ? diger('yk-kaynak', `<p class="not">${esc(Y_.aciklama)}</p>${kaynakListe(Y_)}`, 'Yaklaşım ve kaynakları') : ''}
    <div class="dugme-sira" style="justify-content:flex-start">${dugme('yk-sihirbaz', 'Yaklaşımı değiştir')}${dugme('yk-kaldir', 'Yaklaşımı kaldır', 'tehlike')}</div>`});
}
/* Adımın izlenen türü değişince hedefi yeni türe göre ayarlanır */
function adimTurDegisti(v, i) {
  const a = v.meta.yaklasim && v.meta.yaklasim.adimlar[i];
  if (!a) return;
  const k = a.kosul;
  delete k.karakter; delete k.en; delete k.olumsuz; delete k.esik;
  if (k.tur === 'davranis') k.ref = 'acik_soru';
  else if (k.tur === 'ifade') k.ref = '';
  else if (k.tur === 'hedef') { k.ref = 'acik_oran'; k.esik = Y.bilincli.hedefler.acik_oran.esik; }
  else k.ref = ((VS.gorevSecenek ? VS.gorevSecenek(v, k.tur) : [])[0] || [''])[0];
}

/* Bilimsel temeller bölümü için kitaplığın özeti (Türkçe ve İngilizce): yaklaşım, alan, kısa açıklama ve kaynak numaraları */
const ALAN_EN = {saglik: 'Health professions', muhendislik: 'Engineering', genel: 'Any field'};
const KISA_EN = {
  spikes: 'A six-step protocol for breaking bad news: setting, perception, invitation, knowledge, emotions and strategy.',
  calgary: 'Structures the interview into initiating, gathering information, structure, relationship, explanation and closing.',
  mg: "Strengthens the person's own reasons for change through open questions, affirmations, reflections and summaries.",
  teachback: 'Confirms understanding by asking the person to explain the information in their own words.',
  sbar: 'A brief and complete handover to a physician or team in the order situation, background, assessment and recommendation.',
  snapps: 'A learner-centred case presentation in which the student summarises, narrows the differential and asks questions.',
  kapali_dongu: 'In an emergency, instructions are directed to a person, read back and confirmed; the team gives regular status updates.',
  cerrahi: 'Checks of identity, procedure, allergies and counts before anaesthesia, before incision and after the operation.',
  kok_neden: 'After an incident, causes are sought through interviews and inspection under people, machine, method, material and environment.',
  gereksinim: 'Clarifying ambiguities in a stakeholder interview to uncover tacit knowledge.',
  risk: 'Finding hazards in a site inspection, questioning probability, exposure and severity, and proposing controls.',
  pdo: 'Gathering information, forming hypotheses and identifying learning needs in an ill-structured problem.',
  ciraklik: 'A mentor first models, then coaches, and reduces support as attempts increase.',
  bilincli: 'A repeated attempt focused on one skill goal with immediate feedback.'
};
function rehberListe(numara) {
  return SIRA.map(id => ({id, ad: {tr: Y[id].ad.tr, en: Y[id].ad.en}, alan: {tr: alanAd(Y[id].alan), en: ALAN_EN[Y[id].alan]}, kisa: {tr: Y[id].kisa, en: KISA_EN[id]},
    kaynak: Y[id].kaynak.map(k => numara(KAYNAK[k]))}));
}

VS.pedagoji = {plan, uygula, kaldir, sihirbaz, panelBolum, adimTurDegisti, rehberListe, KAYNAK, SIRA, Y,
  uygun: v => !!(v && v.meta && UYGUN_TUR.includes(v.meta.tur)),
  secenekler: () => SIRA.map(id => [id, Y[id].ad.tr, alanAd(Y[id].alan)]),
  /* Dil modeline verilecek açıklamalar: taslak ve etkileşim aşamaları */
  istem: id => (Y[id] ? 'Pedagojik yaklaşım: ' + Y[id].ad.tr + '. ' + Y[id].istem : ''),
  akisIstem: v => {
    const y = v.meta && v.meta.yaklasim;
    if (!y || !Y[y.id]) return '';
    return 'Pedagojik yaklaşım: ' + Y[y.id].ad.tr + '. Önerilen etkileşimlerin bir bölümü öğrencinin bu yaklaşımın adımlarını uygulamasını desteklemeli; öğrenci bir adımı atladığında ya da yanlış uyguladığında karakterler gerçekçi tepkiler vermelidir. Adımlar: '
      + (y.adimlar || []).map(a => a.ad).join('; ') + '.';
  }
};
}
