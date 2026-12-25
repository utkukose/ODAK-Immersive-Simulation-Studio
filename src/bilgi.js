/* ODAK: kullanım kılavuzu, bilimsel temeller ve geliştiriciler.
   Sayfa her görünümden açılan bir katmandır; oyun sürerken açıldığında görüşme kaldığı yerde bekler.
   İçerik on dildedir (Türkçe ve İngilizce burada, diğerleri bilgi_diller.js dosyasında); sayfa arayüz dilinde, öğrenci görünümünde olayın dilinde açılır. */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

/* Geliştiriciler: YZ okuryazarlık platformundaki künyeyle aynıdır */
const KISILER = [
  {ad: 'Prof. Dr. Utku Köse', bas: 'UK', rol: {tr: 'YAZEM Müdürü & Bilgisayar Mühendisliği Öğr. Üyesi', en: 'Director of AIARC / YAZEM & Faculty Member, Computer Engineering',
    es: 'Director de AIARC / YAZEM y profesor de Ingeniería Informática', fr: 'Directeur d’AIARC / YAZEM et enseignant-chercheur en génie informatique',
    de: 'Direktor von AIARC / YAZEM und Hochschullehrer für Computer Engineering', it: 'Direttore di AIARC / YAZEM e docente di Ingegneria informatica',
    zh: 'AIARC / YAZEM 主任，计算机工程系教师', ja: 'AIARC / YAZEM センター長、コンピュータ工学科 教員', ru: 'Директор AIARC / YAZEM, преподаватель кафедры компьютерной инженерии', hi: 'AIARC / YAZEM के निदेशक और कंप्यूटर इंजीनियरिंग संकाय सदस्य'},
    foto: 'assets/ekip/utku-kose.webp',
    bag: [['ORCID', 'https://orcid.org/0000-0002-9652-6415'], ['utkukose.com', 'https://utkukose.com'], ['GitHub', 'https://github.com/utkukose'], ['LinkedIn', 'https://www.linkedin.com/in/utku-k%C3%B6se-97b12532/']]},
  {ad: 'Enes Şenol', bas: 'EŞ', rol: {tr: 'Araştırmacı Geliştirici & Lisans Öğrencisi', en: 'Research Developer & Undergraduate Student', es: 'Desarrollador investigador y estudiante de grado',
    fr: 'Développeur chercheur et étudiant de licence', de: 'Forschungsentwickler und Bachelorstudent', it: 'Sviluppatore ricercatore e studente di laurea triennale',
    zh: '研究型开发者，本科生', ja: '研究開発者、学部生', ru: 'Разработчик-исследователь, студент бакалавриата', hi: 'शोध डेवलपर और स्नातक छात्र'},
    foto: 'assets/ekip/enes-senol.webp',
    bag: [['LinkedIn', 'https://www.linkedin.com/in/enes-senol-aa652b242/']]}
];

/* Kaynaklar, metindeki ilk geçiş sırasıyla numaralanmıştır */
const KAYNAK = [
  'Kolb, D. A. (1984). Experiential learning: Experience as the source of learning and development. Prentice-Hall.',
  'Issenberg, S. B., McGaghie, W. C., Petrusa, E. R., Gordon, D. L., & Scalese, R. J. (2005). Features and uses of high-fidelity medical simulations that lead to effective learning: A BEME systematic review. Medical Teacher, 27(1), 10–28.',
  'Cook, D. A., Erwin, P. J., & Triola, M. M. (2010). Computerized virtual patients in health professions education: A systematic review and meta-analysis. Academic Medicine, 85(10), 1589–1602.',
  'Ericsson, K. A. (2004). Deliberate practice and the acquisition and maintenance of expert performance in medicine and related domains. Academic Medicine, 79(10 Suppl.), S70–S81.',
  'Wooldridge, M., & Jennings, N. R. (1995). Intelligent agents: Theory and practice. The Knowledge Engineering Review, 10(2), 115–152.',
  'Miller, W. R., & Rollnick, S. (2013). Motivational interviewing: Helping people change (3rd ed.). Guilford Press.',
  'Moyers, T. B., Martin, T., Manuel, J. K., Miller, W. R., & Ernst, D. (2010). Revised global scales: Motivational Interviewing Treatment Integrity 3.1.1 (MITI 3.1.1). Unpublished manuscript, University of New Mexico.',
  'Moyers, T. B., Rowell, L. N., Manuel, J. K., Ernst, D., & Houck, J. M. (2016). The Motivational Interviewing Treatment Integrity code (MITI 4): Rationale, preliminary reliability and validity. Journal of Substance Abuse Treatment, 65, 36–42.',
  'Baile, W. F., Buckman, R., Lenzi, R., Glober, G., Beale, E. A., & Kudelka, A. P. (2000). SPIKES-A six-step protocol for delivering bad news: Application to the patient with cancer. The Oncologist, 5(4), 302–311.',
  'Slater, M., & Wilbur, S. (1997). A framework for immersive virtual environments (FIVE): Speculations on the role of presence in virtual environments. Presence: Teleoperators and Virtual Environments, 6(6), 603–616.',
  'Sweller, J. (1988). Cognitive load during problem solving: Effects on learning. Cognitive Science, 12(2), 257–285.',
  'Kelley, T. L. (1939). The selection of upper and lower groups for the validation of test items. Journal of Educational Psychology, 30(1), 17–24.',
  'Ebel, R. L., & Frisbie, D. A. (1991). Essentials of educational measurement (5th ed.). Prentice Hall.',
  'Kuder, G. F., & Richardson, M. W. (1937). The theory of the estimation of test reliability. Psychometrika, 2(3), 151–160.',
  'Nunnally, J. C. (1978). Psychometric theory (2nd ed.). McGraw-Hill.',
  'Kendall, M. G. (1938). A new measure of rank correlation. Biometrika, 30(1–2), 81–93.',
  'Kendall, M. G. (1945). The treatment of ties in ranking problems. Biometrika, 33(3), 239–251.',
  'Cohen, J. (1988). Statistical power analysis for the behavioral sciences (2nd ed.). Lawrence Erlbaum Associates.',
  'Eppich, W., & Cheng, A. (2015). Promoting Excellence and Reflective Learning in Simulation (PEARLS): Development and rationale for a blended approach to health care simulation debriefing. Simulation in Healthcare, 10(2), 106–115.',
  'Rudolph, J. W., Simon, R., Dufresne, R. L., & Raemer, D. B. (2006). There\'s no such thing as "nonjudgmental" debriefing: A theory and method for debriefing with good judgment. Simulation in Healthcare, 1(1), 49–55.',
  'Lord, F. M. (1980). Applications of item response theory to practical testing problems. Lawrence Erlbaum Associates.'
];

/* Metinler: [başlık, [paragraflar]] */
const M = {
  tr: {
    sekme: {kilavuz: 'Kullanım kılavuzu', temel: 'Bilimsel temeller', ekip: 'Geliştiriciler', kurumlar: 'Kurumlar'},
    kurumBaslik: 'Kurumlar', kurumYukleniyor: 'Kurumlar yükleniyor.', kurumYok: 'Henüz listelenen kurum yok.',
    alt: 'Olay Deneyimleme ve Akıllı Kurgu Sistemi', kapat: 'Kapat', dil: 'Sayfanın dili',
    giris: 'ODAK, öğretim elemanlarının kendi alanlarındaki görüşme, uygulama ve uyum olaylarını üç boyutlu bir ortamda tasarladığı bir benzetim sistemidir. Öğrenciler bu olayları masaüstü bilgisayarda, telefonda, tablette ya da sanal gerçeklik gözlüğüyle deneyimler. Öğrencinin görüşmesinde karakterin sözlerini dil modeli üretmez; karakterler, öğretim elemanının onayladığı metinlerle ve durum tabanlı bir motorla yanıt verir.',
    ogretim: 'Öğretim elemanları için', ogrenci: 'Öğrenciler için',
    kilavuzOgretim: [
      ['Yeni olaya başlama', [
        'Başlangıç sayfasında yeni bir olay için iki yol sunulur. "Senaryodan hazırla" yolunda yapay zekâ desteği bulunmaktadır: Olayı birkaç cümleyle anlatırsınız, dil modeli olayın ve sahnenin taslağını çıkarır ve her öğe sizin onayınızdan sonra olaya girer. "Boş olaydan başla" yolunda yapay zekâ kullanılmaz: Olayın adını, türünü ve başlangıç ortamını seçersiniz; karakterleri, konuları, bilgileri ve görevleri kendiniz eklersiniz. Yıldız simgesi ve YZ işareti taşıyan Hazırla görünümü yapay zekâ desteğini içerir; Tasarla görünümünde ise olay, yapay zekâ kullanılmadan da baştan sona hazırlanabilir.',
        'Boş bir olayda Olay sekmesinin üst bölümünde hazırlık adımları yer alır: ortam, karakterler, görüşme, hedefler, brifing ve deneme. Tamamlanan adımlar işaretlenir; bir adımı seçtiğinizde ilgili sayfa açılır. Aynı adımlar, yapay zekâ desteğiyle hazırlanan olaylarda eksik kalan bölümlerin görülmesini de kolaylaştırmaktadır.']],
      ['Olay hazırlama', [
        'Hazırla görünümünde olayı birkaç cümleyle anlatınız. Ortamı, kişileri ve yaşlarını, karakterlerin söylemekten kaçındığı bilgileri ve bunun nedenlerini yazmanız yeterlidir. Dil modeli senaryodan olayın ve sahnenin taslağını birlikte çıkarır. Ortam, sahneye konacak eşyalar, karakterler ve etmen türleri, gizli bilgiler, ipucu nesneleri, diyaloglar ve karakterlerin birbirinin sözüne girmesi gibi karakterler arası etkileşimler ayrı öğeler olarak gelir; her öğe sizin onayınızdan ya da düzeltmenizden sonra olaya girer. Olay oluşturulduğunda Tasarla görünümü sahneyle açılır; etkileşim kuralları, Akış sekmesine ilk geçtiğinizde sahnenin son hâline göre önerilir ve onayınıza gelir.',
        'Danışmanlık ve oryantasyon olaylarında öğrencinin neleri öğreneceğini tek cümlede sıralayınız; ör. "Öğrenci ödünç alma süresini, gecikme cezasını ve çalışma odasının nasıl ayrıldığını öğrenecektir." Sıralanan her madde ayrı bir öğrenilecek bilgi, oryantasyon olaylarında ayrıca ayrı bir görev olur. Bu bilgiler sır olarak ele alınmaz; öğrenci doğru soruyu sorduğunda karakter bilgiyi verir.',
        'Olayın dilini Türkçe, İngilizce, İspanyolca, Fransızca, Almanca, İtalyanca, Çince, Japonca, Rusça ya da Hintçe olarak seçebilirsiniz. Senaryoyu Türkçe yazsanız da karakter konuşmaları, brifing ve anahtar sözcükler seçtiğiniz dilde üretilir. Dil modeli sunucuda yerel olarak çalışmaktadır ve öğrencinin görüşmesinde karakterlerin sözlerini üretmez.']],
      ['Arayüz ve olay dilleri', [
        'İlk ziyarette ODAK arayüzü, tarayıcının tercih ettiği diller arasında desteklenen ilk dille açılır; bu dillerden hiçbiri yoksa İngilizce kullanılır. Türkçe ve İngilizce dil düğmesinin ilk sekmesindedir; İspanyolca, Fransızca, Almanca, İtalyanca, Çince, Japonca, Rusça ve Hintçe üst çubuktaki dil düğmesinin "Diğer diller" sekmesinden seçilir. Seçilen dil bu tarayıcıda saklanır.',
        'Olay eklenirken ODAK hangi dilde kullanılıyorsa olay varsayılan olarak o dilde hazırlanır; düzenleme bu dilde ya da İngilizcede sürdürülür. Başka bir dil gerekiyorsa Hazırla görünümünde ve Olay sekmesinde "Diğer diller" grubundan seçilebilir. Öğrenci olayı, hazır cümleleri ve raporunu olayın dilinde görür; ifadeleri o dilin kurallarıyla kodlanır.']],
      ['Fotoğraftan ortam', [
        'Bir mekânın fotoğrafını çekerek ya da yükleyerek olayın ortamını hazırlayabilirsiniz. Fotoğraf sunucudaki yerel modelle çözümlenir; oda türü, yaklaşık boyutlar, katalogdaki karşılıklarıyla nesneler ve renkler bir taslak olarak gelir. Her öğeyi onaylayarak ya da düzelterek ortama ekleyiniz. Fotoğraf küçültülüp konum gibi dosya bilgilerinden arındırılarak yalnızca çözümleme için gönderilir ve saklanmaz. Fotoğrafta insan bulunuyorsa sistem uyarır; kişiler ortama eklenmez.']],
      ['Tasarlama', [
        'Tasarla görünümünde ortamın planı, nesneler ve karakterler düzenlenmektedir. Nesneleri katalogdan plana sürükleyiniz; seçtiğiniz nesnenin döndürme, ölçek, görsel ve ipucu ayarları özellikler panelinde açılır. Karakterlere görünüm, kişilik, konu, gizli bilgi ve etmen türü atanır.',
        'Özellikler paneli Sahne, Karakterler, Olay ve Test sekmelerinden oluşmaktadır. Her sekme kısa bir listeyle açılır; bir satırı seçtiğinizde o bölümün sayfası gelir. Panelin üstündeki yol hangi sayfada bulunduğunuzu gösterir, geri düğmesi bir üst sayfaya döner. Yerini bilmediğiniz bir ayarı arama kutusunda adıyla bulabilirsiniz. Telefonda Plan, Katalog ve Özellikler düğmeleriyle bu bölümler arasında geçiş yapılır.',
        'Açık bir olayın sahnesi için planın sağ üst köşesindeki Sahne öner düğmesiyle yeni öneriler alabilirsiniz. Dil modeli olayın metnine, karakterlerine ve ortamına göre sahnede bulunmayan eşyaları gerekçeleriyle önerir. Öneriler katalogun üstünde kartlar hâlinde, planda ise kesik çizgili çerçeveyle görünür. Sahnedeki eşyalar değişmez; yalnızca onayladığınız eşyalar plana eklenir.',
        'Muhatap etmen, öğrencinin konuşarak yönlendirdiği kişidir. Tanık etmen öğrenciyle konuşmaz ve diğer karakterlerin hâlinden etkilenir. Edilgen etmen, öğrencinin üzerinde işlem yaptığı ama dönüt vermeyen kişidir; beklenen adımlar ve kaçınılması gereken eylemler bu etmen için tanımlanır. Rehber etmen öğrenciye yönerge ve ipucu verir; her ipucunun toplam puandan ne kadar düşüreceğini siz belirlersiniz.',
        'Etkileşim akışında "bu olduğunda şunu yap" biçiminde kurallar yazabilirsiniz: bir nesne alındığında bir karakterin söze girmesi ya da bir eylemden sonra bir bildirimin çıkması gibi. Katalogda bulunmayan nesneler için 3B nesne atölyesini kullanınız. Yönetici onayladığında yeni nesne herkesin kataloğuna girer.']],
      ['Pedagojik yaklaşımlar', [
        'Ders ve kurum içi eğitim olaylarında, Olay sekmesindeki "Yaklaşım seç" düğmesiyle kaynaklarla desteklenen bir öğretim yaklaşımı uygulanabilir. Kitaplıkta tıp ve sağlık eğitimi için SPIKES, Calgary–Cambridge rehberi, motivasyonel görüşme, geri anlattırma, SBAR, SNAPPS, kapalı döngü iletişim ve güvenli cerrahi kontrol listesi; mühendislik eğitimi için kök neden analizi, gereksinim belirleme görüşmesi ve Fine–Kinney risk değerlendirmesi; her alan için probleme dayalı öğrenme, bilişsel çıraklık ve bilinçli uygulama bulunmaktadır.',
        'Sihirbaz seçilen yaklaşımın adımlarını, brifing ekini, karakterlere konuşma konularını ve etkileşim önerilerini olaya ekler; yaklaşım gerektiriyorsa ortama bir karakter (ör. SBAR için nöbetçi hekim) ya da bir belge (ör. kontrol listesi) yerleştirir. Hangi öğelerin ekleneceği sihirbazda tek tek seçilebilir. Etkileşim önerileri onaylanana kadar öğrencinin oturumunda çalışmaz; adımlar, sorular ve diğer öğeler Olay sekmesinden ve karakter ayarlarından düzenlenebilir.',
        'Adımlar öğrencinin iletişim davranışlarından ve sözlerinde geçen ifadelerden izlenir. Öğretim elemanı isterse adımlar oyunda öğrenciye gösterilir; raporda her adımın uygulanıp uygulanmadığı, hangi konuşmada uygulandığı ve önerilen sırayla uyumu yer alır. Hazırla görünümünde senaryo yazılırken de bir yaklaşım seçilebilir; bu durumda dil modeli taslağı yaklaşıma uygun biçimde hazırlar.']],
      ['Duvar, zemin, tavan ve kapılar', [
        'Odanın duvar, zemin ve tavan kaplaması Sahne sekmesindeki oda ayarlarından seçilmektedir. Duvarlar için boyalı sıva, brüt beton, tuğla, boyalı tuğla, briket, ahşap lambri, seramik fayans, ameliyathane paneli, trapez sac ve cam bölme; zeminler için ahşap parke, seramik karo, mozaik, vinil, beton, epoksi, halıfleks, mermer ve düz renk; tavan için sıva, asma tavan ve beton seçenekleri bulunur. Boyalı sıva, boyalı tuğla, fayans, panel, vinil, beton, epoksi ve halıfleks seçilen renkle boyanır.',
        'Tek tek duvarlara farklı kaplama uygulamak için plandaki Kaplama aracını seçiniz, sol panelden kaplamayı belirleyiniz ve duvar hücrelerinin üzerinde sürükleyiniz. Böylece bir ofisin koridora bakan duvarı cam bölme, diğer duvarları boyalı sıva olabilir. Kapı kataloğunda ahşap, camlı ahşap, cam, metal, çift kanatlı ve hermetik sürgülü kapı bulunmaktadır. Yüzey dokuları ambientCG kitaplığındaki CC0 lisanslı, fotoğraf tabanlı dokulardır; mobilyalardaki ahşap damarı, kumaş ve deri ayrıntısı da bu dokulardan üretilmektedir.']],
      ['Ortam şablonları', [
        'Şablonlar sekmesinde üç grupta toplanan on dokuz hazır ortam bulunmaktadır. Sağlık grubunda poliklinik, hasta odası, acil müdahale odası, ameliyathane, hastane koridoru, bekleme salonu ve eczane; eğitim ve kampüs grubunda derslik, amfi, laboratuvar, kütüphane, yurt odası ve görüşme odası; iş yeri, hukuk ve toplum grubunda ofis, toplantı salonu, atölye, duruşma salonu ve ev yer almaktadır. Her şablon, mekâna uygun kaplamalar, kapılar ve eşyalarla gelir; sedye, tekerlekli sandalye, acil müdahale arabası, paravan, danışma bankosu, kürsü, hâkim kürsüsü ve eczane rafı gibi eşyalar katalogda da kullanılabilir.',
        'Olay hazırlanırken dil modeli senaryodaki mekâna en yakın şablonu seçer; mekân senaryoda açıkça adlandırılmışsa ("acil serviste", "kütüphanede") o şablon kullanılır. Karakterler şablondaki yerlere rollerine göre yerleşir: Hasta rolündeki karakter yatağa ya da sedyeye, yakını ve diğer kişiler yatağın yanındaki sandalyeye ya da ayakta durulan yerlere geçer.']],
      ['Deneme ve rapor', [
        'Oyna görünümünde olayı öğrenci gibi deneyiniz. Görüşme bittiğinde Rapor görünümünde açığa çıkan bilgiler, bulunan ipuçları, iletişim davranışları, güven ve gerginlik grafiği, öneriler ve PEARLS çerçevesindeki çözümleme soruları yer alır. Motorun anlamlandıramadığı ifadeler raporun sonunda listelenir. Bu ifadelerde sık geçen sözcükleri ilgili konuların anahtar sözcüklerine eklemek olayı geliştirmektedir.']],
      ['Soruların tanınması', [
        'Öğrencinin yazdığı soru; konuların ve bilgilerin adları, anahtar sözcükleri, örnek soruları ve hazır cümleleriyle karşılaştırılır ve en yakın başlığa bağlanır. Görevler ile raporda görünen bilgiler bu bağa göre belirlenmektedir. Bu nedenle her konu ve bilgi için birbirinden farklı birkaç soru yazınız. "Yalnızca tanımada kullanılan cümleler" alanındaki sorular öğrenciye önerilmez; yalnızca öğrencinin yazdığı sorunun tanınmasında kullanılır.',
        'Test sekmesindeki "Soru denetimi" sayfası, öğrencinin kendi cümleleriyle sorabileceği soruları dener ve yanlış yere ulaşan ya da tanınmayan soruları listeler. "Doğru yere bağla" düğmesi soruyu doğru başlığın tanıma cümlelerine ekler. Kendi sorunuzu yazarak hangi başlığa ulaştığını görebilir ya da dil modelinden değişik sorular isteyebilirsiniz. Olayı öğrencilere vermeden önce bu listede soru kalmadığını kontrol ediniz.']],
      ['Görüşmede dil modeli desteği', [
        'Olay sekmesinin Görüşme sırasında bölümündeki Dil modeli desteği ayarı, öğrencinin yazdığı cümlelerin yorumlanmasında dil modelinin rolünü belirler. Varsayılan seçenekte kural tabanlı motor bir cümleyi açıkça tanıyamadığında dil modeli, cümlenin karakterin hangi konusuna, gizli bilgisine ya da olaya özgü yanıtı olan bir hazır cümlesine yöneldiğini ve iletişim türünü kapalı bir listeden seçer. Karakterin yanıtını, güven ve gerginlik değerlerini yine motor belirlemektedir; modelin eklediği davranış kodlarının etkisi yarıya iner.',
        'Yazılan her cümlede kullanılan destek daha isabetlidir, ancak yanıtları birkaç saniye geciktirir ve sunucuyu daha çok yükler. Model zamanında yanıt vermezse görüşme motorla sürer. Raporun görüşme dökümünde modelin yorumladığı cümleler işaretlenir; Dil modeli desteği kartı yorum istenen ve yanıta yansıyan cümle sayılarını gösterir. Öğrenciler desteği görüşme panelindeki düğmeyle kapatabilir.']],
      ['Konuşmanın akışı', [
        'Karakterler tek tek cümlelerin yanında konuşmanın akışına da yanıt verir. Öğrenci karakterin az önce değindiği bir konuyu "Neden?", "Nasıl yani?" ya da "Peki sonra?" gibi kısa bir soruyla sürdürdüğünde karakter aynı konuda kalır. Henüz anlatmadığı bir bilgiye değinmişse güveni yeterliyse anlatır, değilse çekincesini söyler; anlattığı bir bilgiye yeni bir ayrıntı ekler, anlatacakları tükenince bunu belirtir. Karakter anlatmak istediği bir şey olduğunu sezdirdiğinde öğrencinin kısa onayı ya da güvencesi bilginin anlatılmasını sağlar; öğrenci karşılık vermezse karakter bir kez daha sorar.',
        'Görüş, duygu ve destek soruları ("Sizce ne yapmalıyız?", "Şu an nasıl hissediyorsunuz?", "Size bu konuda yardımcı olabilirim") güvene göre ayrı yanıtlar almaktadır; soru biçimindeki öneriler iş birliği arama olarak kodlanır. Karakter aynı cümleyi kısa aralıkla yinelemez. Bütün bilgilerini anlatan karakter, açık sorulara ve "Başka eklemek istediğiniz bir şey var mı?" davetine bundan sonra ne yapılacağını sorarak yanıt verir. Bu yanıtlar karaktere özgü olarak yazılabilir: Diyaloglar adımında dil modeli "Konuşmanın akışına tepkiler" grubunu karakterin ağzından yazar. Tasarla görünümündeki Test sekmesinin Konuşma akışı bölümü her karakterle bu türden bir görüşme oynar; kısa aralıkla yinelenen yanıtları, anlaşılmayan ifadeleri ve eksik tepkileri gösterir.']],
      ['Dışa aktarma ve yayımlama', [
        'Dosya menüsündeki "Dışa aktar ve yayımla" penceresi beş seçenek sunar. Öğrenci dosyası tek bir HTML dosyasıdır; grafik motoru, modeller ve yazı tipleri dosyanın içindedir ve dosya internet bağlantısı olmadan da açılır. SCORM 1.2 paketi Moodle, Canvas ve Blackboard gibi öğrenme yönetim sistemlerine yüklenir; sisteme yalnızca tamamlanma durumu, süre ve puan iletilir. Web paketi bir sunucuya ya da GitHub Pages gibi bir hizmete yüklenmek üzere hazırlanır. Tasarım dosyası olayı başka bir öğretim elemanıyla düzenlemek, JSON dosyası ise yedeklemek içindir. Pencerede her seçenek için adım adım bir yayımlama rehberi bulunmaktadır.']],
      ['Bağlantıyla paylaşım', [
        'ODAK sunucusunda oturum açtığınızda bir olayı bağlantıyla paylaşabilirsiniz. Gizli paylaşımda bağlantıyı yalnızca adreslerini yazdığınız kişiler ya da seçtiğiniz derslerin öğrencileri oturum açarak kullanabilir. "Bağlantıya sahip olanlar" seçeneğinde oturum gerekmez ve sonuçlar adsız sayılır. Bağlantının süresini belirleyebilir, bağlantıyı yenileyebilir ya da kapatabilirsiniz. Sonuçlar olay listesindeki "Sonuçlar" bölümünde toplanır.']],
      ['İmler', [
        'ODAK ile hazırlanan her ekranda, sanal gerçeklik görüntüsünde ve raporda ODAK ve AIARC imleri bulunur. İmler köşede silik biçimde durur, görüşmeyi engellemez ve kaldırıldığında kendini yeniden kurar.']],
      ['Hesap ve duyurular', [
        'Hesap menüsündeki Hesabım bölümünde hesap bilgileriniz görünür; merkezin duyuru e-postalarını almak isteyip istemediğinizi buradan seçebilirsiniz. Duyuru iletilerinin altındaki bağlantı da aynı tercihi değiştirir. Giriş kodları ve hesabınızla ilgili bildirimler bu tercihten etkilenmez.']],
    ],
    kilavuzOgrenci: [
      ['Ortamda dolaşma', [
        'Masaüstünde W, A, S ve D tuşlarıyla yürüyünüz ve fareyi sürükleyerek bakınız. Bir karakterle konuşmak ya da bir nesneyi incelemek için E tuşuna basınız ya da üzerine tıklayınız. Telefonda ve tablette sol alttaki çubukla yürüyünüz, ekranı sürükleyerek bakınız ve karakterlere ya da nesnelere dokununuz.',
        'Sanal gerçeklik gözlüğünde sol kol çubuğuyla yürüyünüz ya da zemine bakıp tetiğe basarak ışınlanınız. Konuşmak için karaktere tetikle dokununuz ve karşınıza gelen cümlelerden birini seçiniz.']],
      ['Görüşme', [
        'Görüşme panelinde yazarak, mikrofonla ya da hazır cümleleri seçerek konuşabilirsiniz. Hazır cümleler çoğu olayda kademeli olarak gösterilir: Öneri iste düğmesi önce bir strateji ipucu, ardından örnek cümleler getirir ve zorlandığınızda bu destek kendiliğinden de belirir. Güven ve gerginlik göstergeleri, karakterin size ne ölçüde açıldığını gösterir. Açık uçlu sorular, empati ve yansıtma güveni artırır; yargılayıcı ifadeler, suçlayıcı sorular ve erken tavsiye gerginliği yükseltir. Ortamda bulduğunuz ipuçlarını görüşmeye taşımak gizli bilgilerin açılmasını kolaylaştırır. Rehberden alınan her ipucu puanınızdan düşebilir. Olayda dil modeli desteği açıksa yazdığınız cümleler gerektiğinde bir dil modeliyle yorumlanır ve karakterin yanıtı birkaç saniye gecikebilir. Bu desteği görüşme panelinin üst kısmındaki yıldız simgeli düğmeyle kapatabilirsiniz.',
        'Karakterin değindiği bir konuyu "Neden?" ya da "Nasıl yani?" gibi kısa sorularla sürdürebilirsiniz. Karakter anlatmak istediği bir şey olduğunu sezdirdiğinde kısa bir onay ya da güvence vermeniz anlatmasını sağlar. Karakterin görüşünü ve duygusunu sormak ve destek önermek de güven kurmaya yardım eder.']],
      ['Rapor', [
        'Görüşmeyi bitirdiğinizde raporunuz açılır. Raporda puanlarınız, öneriler ve kendi deneyiminizi değerlendirmeniz için sorular yer alır. Raporu HTML olarak indirebilir ve olayı yeniden deneyebilirsiniz. Raporunuzun öğretim elemanıyla paylaşılıp paylaşılmadığı olayın başındaki bilgi kutusunda yazar.']],
      ['Hesap ve duyurular', [
        'Hesap menüsündeki Hesabım bölümünde hesap bilgileriniz görünür; merkezin duyuru e-postalarını almak isteyip istemediğinizi buradan seçebilirsiniz. Duyuru iletilerinin altındaki bağlantı da aynı tercihi değiştirir. Giriş kodları ve hesabınızla ilgili bildirimler bu tercihten etkilenmez.']],
    ],
    temel: [
      ['Deneyimsel öğrenme ve benzetim', [
        'ODAK, öğrenmeyi somut deneyim, bu deneyim üzerine yansıtma, kavramsallaştırma ve yeni durumda deneme döngüsü olarak ele alan deneyimsel öğrenme kuramına dayanmaktadır [1]. Benzetim temelli eğitime ilişkin sistematik derleme, dönüt, tekrarlı uygulama ve farklı güçlük düzeyleri sunan benzetimlerin etkili öğrenmeyle ilişkili olduğunu göstermektedir [2]. Bilgisayar ortamındaki sanal hasta benzetimlerine ilişkin meta-çözümleme, hiç eğitim almayan karşılaştırma gruplarına göre olumlu etkiler raporlamış; ustalaşana kadar tekrar, gelişmiş dönüt ve birbirinden açıkça ayrışan vakalar gibi tasarım özelliklerinin öğrenmeyi iyileştirebileceğini belirtmiştir [3]. Belirli bir beceriye odaklanan, dönüt alınan ve tekrarlanan kasıtlı uygulama da uzmanlaşmanın temel koşullarından biri olarak kabul edilmektedir [4].']],
      ['Etmen tabanlı karakterler', [
        'Karakterler, çevresini algılayan ve kendi iç durumuna göre tepki veren etmenler olarak modellenmiştir [5]. Her karakterin güven ve gerginlik düzeyi, öğrencinin ifadelerinden çıkarılan davranış kodlarına göre değişir; gizli bilgiler güven belirli bir eşiği aştığında açılır. Tanık etmenler başka karakterlerin durumundan etkilenir. Edilgen etmenlerde öğrencinin uyguladığı eylemler ve bunların sırası değerlendirilir.']],
      ['İletişim davranışlarının kodlanması', [
        'Öğrencinin her ifadesi açık ya da kapalı soru, yansıtma ve empati, onaylama, özetleme, yargı, suçlayıcı soru, erken tavsiye, gizlilik güvencesi ve teknik terim gibi kodlara ayrılmaktadır. Bu kodlar motivasyonel görüşme yaklaşımı [6] ve bu yaklaşımın uygulama bütünlüğünü ölçen MITI kodlama sisteminin ölçütleriyle uyumludur [7, 8]. Yansıtma/soru oranı ve açık soru yüzdesi MITI\'deki tanımlarına göre hesaplanır. ODAK\'taki kodlama kural tabanlı ve otomatik olduğundan bu değerler yaklaşık kabul edilmelidir. Kötü haber verme gibi yapılandırılmış görüşmelerde örnek olaylar SPIKES protokolünün adımlarına göre tasarlanmıştır [9]. Kodlama desteklenen on dilin her biri için ayrı sözlük ve kurallarla yapılmaktadır.']],
      ['Bulunuşluk ve bilişsel yük', [
        'Sanal gerçeklik desteği, kullanıcının sanal ortamda bulunma duygusunu güçlendiren sürükleyicilik özelliklerini hedeflemektedir [10]. Arayüz, öğrencinin dikkatini görüşmeye ayırabilmesi için yalın tutulmuş ve gereksiz bilişsel yükten kaçınılmıştır [11]. Rehber etmenin ipuçları genelden özele doğru sıralanır.']],
      ['Ölçme ve çözümleme', [
        'Öğretim elemanı paneli, bir olayın denemelerini klasik test kuramının araçlarıyla çözümler. Her ölçüt için madde güçlüğü (p) ve üst-alt grup yöntemiyle ayırt edicilik (D) hesaplanır [12, 13]; iç tutarlılık KR-20 katsayısıyla ölçülür [14, 15]. Edilgen etmenlerde beklenen ve uygulanan eylem sırası Kendall tau katsayısıyla karşılaştırılır [16, 17]. Aynı öğrencinin ilk ve son denemesi arasındaki değişim etki büyüklüğü olarak raporlanır [18]. Bireysel raporda PEARLS çerçevesine göre tepki, betimleme, çözümleme ve özet aşamalarına ait yansıtma soruları üretilir [19, 20].']],
      ['Sentetik öğrencilerle pilot çözümleme', [
        'Bir olay gerçek öğrencilerle kullanılmadan önce farklı beceri düzeylerindeki sentetik öğrencilerle denenebilir. Sentetik öğrencinin davranışı, madde tepki kuramındaki yetenek parametresine benzer bir parametreye bağlı lojistik olasılıklarla üretilir [21]. Bu pilot çözümleme gerçek öğrenci verisinin yerini tutmaz; olayın güçlüğünü ve ayırt ediciliğini önceden görmek için kullanılır.']],
      ['Dil modelinin rolü', [
        'Dil modeli olay hazırlama aşamasında taslak ve diyalog önermekte, her öğe öğretim elemanının onayından geçmektedir. Görüşmede karakterin sözlerini dil modeli üretmez; karakterler onaylanmış metinlerle yanıt verir. Öğretim elemanı olay ayarlarında izin verdiğinde, kural tabanlı motorun açıkça tanıyamadığı cümlelerde dil modeli yalnızca cümlenin hangi konuya ya da bilgiye yöneldiğini ve iletişim türünü kapalı bir listeden seçer. Güven, gerginlik ve puanlar yine motorca hesaplanır; modelin yorumladığı cümleler raporda işaretlenir. Bu tasarım görüşmeleri denetlenebilir kılarken öğrencinin farklı biçimlerde kurduğu cümlelerin de anlaşılmasını sağlamaktadır.',
        'Kurum sunucusundaki kurulumda dil modeli, açık lisanslı Gemma 4 E2B modelidir (Google, Apache 2.0 lisansı). Model llama.cpp ile sunucunun işlemcisinde çalışır; senaryolar, fotoğraflar ve yorumlanmak üzere gönderilen öğrenci cümleleri kurum dışına çıkmaz, öğrenci cümleleri saklanmaz. claude.ai üzerinde paylaşılan tanıtım sayfası kurum sunucusuna bağlanamadığı için yalnızca o sayfada Claude ya da kural tabanlı ayrıştırıcı kullanılır.']]
    ],
    ykBaslik: 'Pedagojik yaklaşımlar',
    ykGiris: ['Ders ve kurum içi eğitim olaylarında öğretim elemanı kaynaklarla desteklenen bir öğretim yaklaşımı seçebilir. Tasarım sihirbazı yaklaşımın adımlarını, brifing ekini, karakterlere konuşma konularını ve etkileşim önerilerini olaya ekler; öğretim elemanı bunların hepsini düzenleyebilir. Raporda yaklaşıma özgü sorular PEARLS çözümleme bölümüne eklenir [19].',
      'Adımların izlenmesi davranış kodlarına ve anahtar ifadelere dayanır. Bu nedenle raporda gösterilen adım bilgisi öğretim elemanının gözlemini destekleyen bir göstergedir; tek başına bir yeterlik kararı olarak kullanılmamalıdır. Kitaplıktaki yaklaşımlar ve dayandıkları kaynaklar aşağıda verilmiştir.'],
    kaynakca: 'Kaynakça',
    ekipGiris: 'Süleyman Demirel Üniversitesi, Yapay Zeka Uygulama ve Araştırma Merkezi (YAZEM)',
    surum: 'Sürüm'
  },
  en: {
    sekme: {kilavuz: 'User guide', temel: 'Scientific foundations', ekip: 'Developers', kurumlar: 'Institutions'},
    kurumBaslik: 'Institutions', kurumYukleniyor: 'Loading institutions.', kurumYok: 'No institutions are listed yet.',
    alt: 'Event Experience and Intelligent Scenario System', kapat: 'Close', dil: 'Page language',
    giris: 'ODAK is a simulation system in which instructors design interview, practice and orientation scenarios from their own fields in a three-dimensional environment. Students experience these scenarios on a desktop computer, phone, tablet or virtual reality headset. During the student\'s conversation, the characters\' words are not generated by a language model; characters respond with texts approved by the instructor, driven by a state-based engine.',
    ogretim: 'For instructors', ogrenci: 'For students',
    kilavuzOgretim: [
      ['Starting a new scenario', [
        'The Start page offers two ways to begin a new scenario. "Prepare from a script" includes AI support: the instructor describes the scenario in a few sentences, the language model drafts the scenario and its scene, and each item enters the scenario only after approval. "Start from a blank scenario" uses no AI: the instructor chooses the name, type and starting setting of the scenario and adds the characters, topics, information and tasks by hand. The Prepare view, marked with a star and the letters AI, contains the AI support; in the Design view a scenario can be built from start to finish without it.',
        'In a blank scenario, the preparation steps appear at the top of the Scenario tab: environment, characters, conversation, goals, briefing and trial. Completed steps are ticked, and selecting a step opens the page where it is done. The same steps help to spot what is missing in scenarios prepared with AI support.']],
      ['Preparing a scenario', [
        'In the Prepare view, the instructor describes the scenario in a few sentences: the setting, the people and their ages, and the information each character avoids sharing, with the reasons. A language model turns the description into a draft of the scenario and its scene. The setting, the furniture for the scene, the characters and their agent types, hidden information, clue objects, dialogue and interactions between characters, such as one character cutting in on another, arrive as separate items, and each item enters the scenario only after the instructor approves or edits it. Once the scenario is created, the Design view opens on the scene; interaction rules are proposed for approval when the Flow tab is opened for the first time, based on the scene as it stands then.',
        'For counselling and orientation scenarios, what the student will learn should be listed in one sentence, for example "The student will learn how long books can be borrowed, what the late fee is, and how to book a study room." Each item in the list becomes a separate piece of information to learn and, in orientation scenarios, a separate task as well. Such information is not treated as a secret; the character gives it when the student asks the right question.',
        'The scenario can be prepared in Turkish, English, Spanish, French, German, Italian, Chinese, Japanese, Russian or Hindi. Even when the description is written in Turkish, character lines, the briefing and keywords are produced in the selected language. The language model runs locally on the server and does not write the characters\' words in the student\'s conversation.']],
      ['Interface and scenario languages', [
        'On the first visit, the ODAK interface opens in the first of the browser\'s preferred languages that it supports, or in English if there is none. Turkish and English are on the first tab of the language button; Spanish, French, German, Italian, Chinese, Japanese, Russian and Hindi are chosen on the "Other languages" tab of the language button in the top bar. The choice is kept in the browser.',
        'When a scenario is added, it is prepared in the language in which ODAK is being used, and editing continues in that language or in English. Another language can be chosen from the "Other languages" group in the Prepare view and on the Scenario tab. Students see the scenario, the ready-made sentences and their report in the language of the scenario, and their statements are coded with the rules of that language.']],
      ['Environment from a photo', [
        'The environment of a scenario can be prepared from a photo of a real place. The photo is analysed by the local model on the server, and the room type, approximate size, objects matched to the catalogue and colours arrive as a draft. Each item is added after the instructor approves or corrects it. The photo is reduced in size, stripped of file data such as location, sent only for the analysis and not stored. The system warns when people appear in the photo; people are not added to the environment.']],
      ['Designing', [
        'The Design view holds the floor plan, the objects and the characters. Objects are dragged from the catalogue onto the plan, and the rotation, scale, image and clue settings of a selected object open in the properties panel. Each character receives an appearance, a personality, topics, hidden information and an agent type.',
        'The properties panel has four tabs: Scene, Characters, Scenario and Test. Each tab opens with a short list, and selecting a row opens the page of that section. The path at the top of the panel shows which page is open, and the back button returns to the page above. A setting can also be found by name with the search box. On a phone, the Plan, Catalogue and Properties buttons switch between these parts.',
        'New suggestions for the scene of an open scenario come from the Suggest scene button in the top right corner of the plan. The language model reads the scenario text, the characters and the setting and suggests items that are missing from the scene, each with a reason. The suggestions appear as cards above the catalogue and with a dashed outline on the plan. Existing items do not change; only the items the instructor approves are added to the plan.',
        'A conversational agent is a person the student steers through conversation. A witness agent does not talk to the student and is affected by the state of other characters. A passive agent is a person the student acts on and who gives no feedback; expected steps and actions to avoid are defined for this agent. A guide agent gives the student instructions and hints, and the instructor sets how many points each hint deducts.',
        'The interaction flow holds rules of the form "when this happens, do that", for example a character speaking up when an object is picked up, or a notice appearing after an action. Objects missing from the catalogue can be built in the 3D object workshop. Once an administrator approves a new object, it enters everyone\'s catalogue.']],
      ['Teaching approaches', [
        'In course and in-service training scenarios, the "Choose an approach" button on the Scenario tab applies an evidence-based teaching approach. The library offers SPIKES, the Calgary–Cambridge guide, motivational interviewing, teach-back, SBAR, SNAPPS, closed-loop communication and the Surgical Safety Checklist for health professions education; root cause analysis, requirements elicitation interviews and Fine–Kinney risk assessment for engineering education; and problem-based learning, cognitive apprenticeship and deliberate practice for any field.',
        'The wizard adds the steps of the chosen approach, a briefing note, conversation topics for characters and interaction suggestions. Where the approach requires it, the wizard places a character (for example an on-call physician for SBAR) or a document (for example a checklist) in the room. Each of these items can be selected separately in the wizard. Suggestions do not run in the student session until they are approved, and all items can be edited on the Scenario tab and in the character settings.',
        'Steps are tracked from the communication behaviours of the student and the expressions in their sentences. The instructor can show the steps to the student during the scenario; the report shows whether each step was carried out, in which turn, and how closely the order matched the suggested one. An approach can also be chosen while a scenario is written in the Prepare view, so that the language model drafts it accordingly.']],
      ['Walls, floors, ceilings and doors', [
        'The wall, floor and ceiling finishes of the room are chosen in the room settings of the Scene tab. Walls can be painted plaster, exposed concrete, brick, painted brick, concrete block, wood panelling, ceramic tiles, operating room panels, trapezoidal sheet metal or glass partitions. Floors can be wooden parquet, ceramic tiles, terrazzo, vinyl, concrete, epoxy, carpet tiles, marble or a plain colour, and ceilings can be plaster, a suspended ceiling or concrete. Painted plaster, painted brick, tiles, panels, vinyl, concrete, epoxy and carpet take the selected colour.',
        'Individual walls can receive a different finish with the Finish tool on the plan: the finish is chosen in the left panel and applied by dragging over wall cells. The corridor wall of an office can thus be a glass partition while the other walls stay painted. The door catalogue contains wooden doors, wooden doors with a vision panel, glass doors, metal doors, double doors and hermetic sliding doors. Surface textures are CC0, photo-based textures from the ambientCG library; the wood grain, fabric and leather detail on furniture is produced from these textures as well.']],
      ['Room templates', [
        'The Templates tab offers nineteen ready rooms in three groups. Healthcare: outpatient clinic, patient room, emergency treatment room, operating room, hospital corridor, waiting room and pharmacy. Education and campus: classroom, lecture hall, laboratory, library, dormitory room and counselling room. Workplace, law and community: office, meeting room, workshop, courtroom and home. Each template comes with suitable finishes, doors and furniture, and items such as the stretcher, wheelchair, crash cart, privacy screen, reception desk, lectern, judges\' bench and pharmacy shelf are also available in the catalogue.',
        'When a scenario is prepared, the language model chooses the template closest to the setting described. If the setting is named explicitly ("in the emergency department", "in the library"), that template is used. Characters are placed according to their roles: a character in the patient role is placed in a bed or on a stretcher, while relatives and others take the chair beside the bed or a standing position.']],
      ['Trying the scenario and reading the report', [
        'In the Play view, the instructor can go through the scenario as a student would. When the conversation ends, the Report view shows the information uncovered, the clues found, communication behaviours, a trust and tension chart, suggestions and debriefing questions in the PEARLS framework. Statements that the engine could not interpret are listed at the end of the report. Adding their frequent words to the keywords of the related topics improves the scenario.']],
      ['How questions are recognised', [
        'A question typed by the student is compared with the names, keywords, sample questions and ready-made sentences of the topics and pieces of information, and is linked to the closest one. Tasks and the information shown in the report depend on this link. It is therefore worth writing several different questions for each topic and piece of information. Questions in the "Sentences used only for recognition" field are not suggested to the student; they are used only to recognise what the student types.',
        'The "Question check" page on the Test tab tries questions that students might ask in their own words and lists those that go to the wrong place or are not recognised. "Link to the right place" adds the question to the recognition sentences of the right topic. Instructors can type a question of their own to see where it goes, or ask the language model for varied questions. The list should be empty before the scenario is given to students.']],
      ['Language model support in conversations', [
        'The Language model support setting, in the During the conversation section of the Scenario tab, sets the role of the language model in interpreting what the student types. With the default option, when the rule-based engine cannot clearly recognise a sentence, the language model chooses from a closed list which of the character\'s topics, items of hidden information or scenario-specific ready-made sentences the sentence refers to, and what kind of communication it is. The engine still decides the character\'s reply and the trust and tension values; behaviour codes added by the model count at half weight.',
        'Support for every typed sentence is more accurate, but it delays each reply by a few seconds and puts more load on the server. If the model does not answer in time, the conversation continues with the engine. In the report, the conversation transcript marks the sentences that the model interpreted, and the Language model support card shows how many sentences were sent for interpretation and how many shaped the reply. Students can turn the support off with a button in the conversation panel.']],
      ['Conversation flow', [
        'Characters respond to the flow of the conversation as well as to single sentences. When a student follows up on something the character has just mentioned with a short question such as "Why?", "What do you mean?" or "And then?", the character stays on the same subject. If it touched on information not yet told, the character tells it when trust is sufficient and otherwise voices its reluctance; for information already told, it adds a new detail and says so when it has nothing more to tell. When the character hints that there is something it wants to tell, a short agreement or reassurance from the student lets it tell; if the student does not respond, the character asks once more.',
        'Questions about opinions, feelings and support ("What do you think we should do?", "How are you feeling right now?", "I can help you with that") get different replies depending on trust; proposals phrased as questions are coded as seeking collaboration. A character does not repeat the same sentence within a short interval. Once a character has told all its information, it answers open questions and the invitation "Is there anything else you would like to add?" by asking what happens next. These replies can be written for each character: in the Dialogues step the language model writes the "Reactions to the flow of the conversation" group in the character\'s voice. The Conversation flow section of the Test tab in the Design view plays such a conversation with every character and shows replies repeated at short intervals, statements that were not understood and missing reactions.']],
      ['Exporting and publishing', [
        'The "Export and publish" window in the File menu offers five options. The student file is a single HTML file that contains the graphics engine, models and fonts, and it opens without an internet connection. The SCORM 1.2 package uploads to learning management systems such as Moodle, Canvas and Blackboard, and only completion status, time and score are sent to the system. The web package is prepared for a web server or a service such as GitHub Pages. The design file is for editing the scenario with another instructor, and the JSON file is for backups. The window includes a step-by-step publishing guide for each option.']],
      ['Sharing by link', [
        'An instructor signed in to the ODAK server can share a scenario by link. With private sharing, only the people whose addresses are listed, or the students of selected courses, can open the link after signing in. With the "anyone with the link" option, no sign-in is needed and results are counted anonymously. The link can be given an expiry date, renewed or turned off. Results are collected under "Results" in the scenario list.']],
      ['Marks', [
        'Every screen, the virtual reality view and every report produced with ODAK carry the ODAK and AIARC marks. The marks stay faint in a corner, do not block the conversation and restore themselves if removed.']],
      ['Account and announcements', [
        'The My account section in the account menu shows the details of the account and lets the user choose whether to receive announcement e-mails from the Center. The link at the bottom of each announcement changes the same preference. Sign-in codes and account notifications are not affected by this preference.']],
    ],
    kilavuzOgrenci: [
      ['Moving around', [
        'On a desktop, the W, A, S and D keys move the student and dragging the mouse turns the view. The E key, or a click, starts a conversation with a character or opens an object for inspection. On a phone or tablet, the stick at the bottom left moves the student, dragging the screen turns the view, and a tap on a character or object starts the interaction.',
        'In a virtual reality headset, the left thumbstick moves the student, or the student can look at the floor and press the trigger to teleport. To talk, the student points at a character, presses the trigger and chooses one of the sentences that appear.']],
      ['The conversation', [
        'In the conversation panel, the student can type, dictate or choose ready-made sentences. In most scenarios the ready-made sentences appear step by step: the Ask for a suggestion button first gives a strategy hint and then example sentences, and the same support also appears by itself when the student struggles. The trust and tension indicators show how far the character is opening up. Open questions, empathy and reflection raise trust, while judgemental statements, accusatory questions and premature advice raise tension. Bringing clues found in the environment into the conversation helps hidden information come out. Each hint taken from a guide may reduce the score. If language model support is on in the scenario, the student\'s typed sentences are interpreted by a language model when needed, and the character\'s reply may take a few seconds longer. The star-shaped button at the top of the conversation panel turns this support off.',
        'You can follow up on something the character has mentioned with short questions such as "Why?" or "What do you mean?". When the character hints that there is something it wants to tell, a short agreement or reassurance lets it tell. Asking about the character\'s opinion and feelings and offering support also help build trust.']],
      ['The report', [
        'The report opens when the conversation ends. It shows the scores, suggestions and questions that help the student reflect on the experience. The report can be downloaded as an HTML file and the scenario can be tried again. The information box at the start of the scenario states whether the report is shared with the instructor.']],
      ['Account and announcements', [
        'The My account section in the account menu shows the details of the account and lets the user choose whether to receive announcement e-mails from the Center. The link at the bottom of each announcement changes the same preference. Sign-in codes and account notifications are not affected by this preference.']],
    ],
    temel: [
      ['Experiential learning and simulation', [
        'ODAK builds on experiential learning theory, which describes learning as a cycle of concrete experience, reflection on that experience, conceptualisation and experimentation in a new situation [1]. A systematic review of simulation-based education associates effective learning with simulations that offer feedback, repetitive practice and a range of difficulty levels [2]. A meta-analysis of computerised virtual patients reported favourable effects compared with no intervention and suggested that repetition until mastery, enhanced feedback and explicitly contrasting cases can improve learning [3]. Deliberate practice, which focuses on a specific skill with feedback and repetition, is regarded as a key condition for the development of expertise [4].']],
      ['Agent-based characters', [
        'Characters are modelled as agents that perceive their surroundings and respond according to their internal state [5]. The trust and tension level of each character changes with the behaviour codes extracted from the student\'s statements, and hidden information is revealed when trust passes a threshold. Witness agents are affected by the state of other characters. For passive agents, the actions the student carries out and their order are assessed.']],
      ['Coding communication behaviour', [
        'Each statement of the student is split into codes such as open or closed question, reflection and empathy, affirmation, summary, judgement, accusatory question, premature advice, confidentiality and jargon. These codes are aligned with motivational interviewing [6] and with the criteria of the MITI code, which measures the treatment integrity of this approach [7, 8]. The reflection-to-question ratio and the percentage of open questions follow their MITI definitions. Because coding in ODAK is rule-based and automatic, these values should be treated as approximations. Sample scenarios on structured conversations such as breaking bad news follow the steps of the SPIKES protocol [9]. Coding uses separate lexicons and rules for each of the ten supported languages.']],
      ['Presence and cognitive load', [
        'Virtual reality support targets the properties of immersion that strengthen the user\'s sense of presence in a virtual environment [10]. The interface is kept plain so that the student can give attention to the conversation, avoiding unnecessary cognitive load [11]. Hints from a guide agent move from general to specific.']],
      ['Measurement and analysis', [
        'The instructor panel analyses the attempts on a scenario with the tools of classical test theory. For each criterion, item difficulty (p) and discrimination (D) by the upper-lower group method are computed [12, 13], and internal consistency is measured with the KR-20 coefficient [14, 15]. For passive agents, the expected and actual order of actions is compared with Kendall\'s tau [16, 17]. The change between a student\'s first and last attempt is reported as an effect size [18]. The individual report generates reflection questions for the reactions, description, analysis and summary phases of the PEARLS framework [19, 20].']],
      ['Pilot analysis with synthetic students', [
        'Before a scenario is used with real students, it can be tried with synthetic students of different skill levels. The behaviour of a synthetic student is generated with logistic probabilities that depend on a parameter similar to the ability parameter of item response theory [21]. This pilot analysis does not replace data from real students; it gives an early view of the difficulty and discrimination of a scenario.']],
      ['The role of the language model', [
        'The language model proposes drafts and dialogues while a scenario is being prepared, and every item passes through the instructor\'s approval. The model does not write the characters\' words during a conversation; characters answer with approved texts. When the instructor allows it in the scenario settings, the model only chooses from a closed list which topic or item of information a sentence refers to, and its type of communication, for sentences that the rule-based engine cannot clearly recognise. Trust, tension and scores are still calculated by the engine, and the report marks the sentences that the model interpreted. This design keeps conversations auditable while letting the system understand sentences that students phrase in different ways.',
        'In the institutional installation the language model is the openly licensed Gemma 4 E2B model (Google, Apache 2.0 licence). It runs on the server\'s processor with llama.cpp, so scenarios, photos and the student sentences sent for interpretation do not leave the institution, and student sentences are not stored. The demonstration page shared on claude.ai cannot reach the institutional server; only on that page are Claude or the rule-based parser used instead.']]
    ],
    ykBaslik: 'Teaching approaches',
    ykGiris: ['In course and in-service training scenarios the instructor can choose an evidence-based teaching approach. The design wizard adds the steps of the approach, a briefing note, conversation topics for characters and interaction suggestions to the scenario, and the instructor can edit all of them. In the report, questions specific to the approach are added to the analysis phase of PEARLS [19].',
      'Steps are tracked through behaviour codes and key expressions. The step information in the report is therefore an indicator that supports the observation of the instructor and should not be used on its own as a competence decision. The approaches in the library and the sources they are based on are listed below.'],
    kaynakca: 'References',
    ekipGiris: 'Süleyman Demirel University, Artificial Intelligence Application and Research Center (AIARC)',
    surum: 'Version'
  }
};

/* İspanyolca, Fransızca, Almanca, İtalyanca, Çince, Japonca, Rusça ve Hintçe kılavuz metinleri bilgi_diller.js dosyasındadır */
Object.assign(M, VS.KILAVUZ_EK || {});

/* Pedagojik yaklaşımlar kitaplığı: kaynakları kaynakçaya eklenir (aynı kaynak aynı numarayı alır) */
const kaynakNo = k => { let i = KAYNAK.indexOf(k); if (i < 0) { KAYNAK.push(k); i = KAYNAK.length - 1; } return i + 1; };
const YK = VS.pedagoji ? VS.pedagoji.rehberListe(kaynakNo) : [];
if (VS.bilim && VS.bilim.gostergeKaynaklari) VS.bilim.gostergeKaynaklari(kaynakNo);
/* Öğretim elemanı kılavuzunda "Konuşmanın akışı" bölümünden sonra, öğrenci kılavuzunda "Görüşme" bölümünün sonunda yer alan, sözlükten çevrilen bölümler */
const ogretimBolumleri = T => { const l = T.kilavuzOgretim.slice(); if (VS.bilim && VS.bilim.kilavuz) l.splice(12, 0, ...VS.bilim.kilavuz(dil)); return l; };
const ogrenciBolumleri = T => T.kilavuzOgrenci.map(([b, p], i) => [b, i === 1 && VS.bilim && VS.bilim.kilavuzOgrenci ? p.concat([VS.bilim.kilavuzOgrenci(dil)]) : p]);
const yaklasimBolum = T => YK.length ? `<section class="bl-bolum"><h3>${esc(T.ykBaslik)}</h3>${T.ykGiris.map(x => `<p>${atif(x)}</p>`).join('')}
  <ul class="bl-yk">${YK.map(y => `<li><b>${esc(yx(y.ad))}</b> <span>${esc(yx(y.alan))}</span><br>${atif(yx(y.kisa) + ' [' + y.kaynak.join(', ') + ']')}</li>`).join('')}</ul></section>` : '';
/* Yaklaşım adları ve kısa açıklamaları: o dilde yazılmışsa o, değilse çeviri sözlüğü, o da yoksa İngilizcesi */
const yx = o => (dil === 'tr' ? o.tr : (o[dil] || (VS.SOZLUK[dil] || {})[o.tr] || o.en || o.tr));

let dil = 'tr', sekme = 'kilavuz', onceki = null;
const atif = s => esc(s).replace(/\[(\d+(?:,\s*\d+)*)\]/g, (x, l) => '[' + l.split(/,\s*/).map(n => `<a href="#bk-${n}" data-bk="${n}">${n}</a>`).join(', ') + ']');
const bolum = l => l.map(([b, p]) => `<section class="bl-bolum"><h3>${esc(b)}</h3>${p.map(x => `<p>${atif(x)}</p>`).join('')}</section>`).join('');
VS.bilimAtif = atif;
/* Bilimsel temeller: her bölümün ardından şekil, etkileşimli gösterim ve formüller gelir */
const temelBolum = l => l.map(([b, p], i) => `<section class="bl-bolum"><h3>${esc(b)}</h3>${p.map(x => `<p>${atif(x)}</p>`).join('')}${VS.bilim ? VS.bilim.ek(dil, i) : ''}</section>`).join('');
/* Ayrıntılı kılavuz başlıkları açılır kapanır bölümlerdir */
const acilir = l => l.map(([b, p]) => `<details class="bl-acilir"><summary>${esc(b)}</summary>${p.map(x => `<p>${atif(x)}</p>`).join('')}</details>`).join('');
const portre = k => { const a = k.foto && (VS.gomuluUrl && VS.gomuluUrl(k.foto) || (VS.varlikAdresi ? VS.varlikAdresi(k.foto) : k.foto)); return a ? `<img class="bl-portre" src="${esc(a)}" alt="" width="180" height="212" decoding="async" data-bas="${esc(k.bas)}">` : `<div class="bl-bas" aria-hidden="true">${esc(k.bas)}</div>`; };

const kurumAcik = () => !!(VS.sunucu && VS.sunucu.kurumVar && VS.sunucu.kurumVar());
function govde() {
  const T = M[dil], ogr = !!(VS.st && VS.st.ogrenci);
  if (sekme === 'kurumlar') return `<h2 id="bl-kurum-baslik">${esc(T.kurumBaslik)}</h2><div id="bl-kurumlar" aria-busy="true"><p class="not">${esc(T.kurumYukleniyor)}</p></div>`;
  if (sekme === 'temel') {
    return `<h2>${esc(T.sekme.temel)}</h2>${temelBolum(T.temel)}${VS.bilim && VS.bilim.gostergeBolumu ? VS.bilim.gostergeBolumu(dil, kaynakNo, atif, k => (VS.pedagoji.Y[k] ? yx(VS.pedagoji.Y[k].ad) : '')) : ''}${yaklasimBolum(T)}
      <section class="bl-kaynak"><h3>${esc(T.kaynakca)}</h3><ol>${KAYNAK.map((k, i) => `<li id="bk-${i + 1}">${esc(k)}</li>`).join('')}</ol></section>`;
  }
  if (sekme === 'ekip') {
    return `<h2>${esc(T.sekme.ekip)}</h2><p class="bl-giris">${esc(T.ekipGiris)}</p>
      <div class="bl-ekip">${KISILER.map(k => `<article class="bl-kisi">${portre(k)}<div>
        <h3>${esc(k.ad)}</h3><p>${esc(k.rol[dil] || k.rol.en)}</p>
        <div class="bl-bag">${k.bag.map(([a, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(a)}</a>`).join('')}</div></div></article>`).join('')}</div>
      <p class="bl-surum">ODAK ${esc(T.surum.toLocaleLowerCase(VS.DILLER[dil].yerel))} ${esc(VS.SURUM || '')}</p>`;
  }
  return `<h2>${esc(T.sekme.kilavuz)}</h2><p class="bl-giris">${esc(T.giris)}</p>
    ${ogr || !VS.bilim ? '' : VS.bilim.kisaTur(dil)}
    ${ogr ? '' : `<h2 class="bl-ara">${esc(T.ogretim)}</h2>${acilir(ogretimBolumleri(T))}`}
    <h2 class="bl-ara">${esc(T.ogrenci)}</h2>${ogr ? bolum(ogrenciBolumleri(T)) : acilir(ogrenciBolumleri(T))}`;
}
function ciz() {
  const T = M[dil], k = $('#bilgi');
  k.lang = dil;
  const bb = $('#bilgi-baslik'); if (bb && VS.logo && !bb.querySelector('img')) bb.innerHTML = VS.logo('imza');
  $('#bilgi-alt').textContent = T.alt;
  $('#bilgi-kapat').setAttribute('aria-label', T.kapat);
  $('#bilgi-dil').setAttribute('aria-label', T.dil);
  if (sekme === 'kurumlar' && !kurumAcik()) sekme = 'kilavuz';
  for (const b of k.querySelectorAll('[data-bs]')) { b.textContent = T.sekme[b.dataset.bs]; b.setAttribute('aria-selected', String(b.dataset.bs === sekme)); if (b.dataset.bs === 'kurumlar') b.hidden = !kurumAcik(); }
  { const secili = k.querySelector('[data-bs][aria-selected="true"]'), serit = secili && secili.parentElement; if (serit && serit.scrollWidth > serit.clientWidth) serit.scrollLeft = secili.offsetLeft - serit.offsetLeft - (serit.clientWidth - secili.offsetWidth) / 2; }
  const sec = $('#bilgi-dil-sec'); if (sec) sec.value = dil;
  const g = $('#bilgi-govde');
  g.innerHTML = `<div class="bl-ic">${govde()}</div>`;
  g.scrollTop = 0;
  if (VS.bilim) VS.bilim.bagla(g, dil);
  /* Portre yüklenemezse baş harfler gösterilir */
  for (const im of g.querySelectorAll('img.bl-portre')) im.addEventListener('error', () => { const d = document.createElement('div'); d.className = 'bl-bas'; d.setAttribute('aria-hidden', 'true'); d.textContent = im.dataset.bas; im.replaceWith(d); }, {once: true});
  if (sekme === 'kurumlar') kurumlariDoldur();
}
async function kurumlariDoldur() {
  const S = VS.sunucu, T = M[dil], d = await S.kurumlar(), el = $('#bl-kurumlar');
  if (!el || sekme !== 'kurumlar') return;
  el.removeAttribute('aria-busy');
  if (!d.gorunur || !d.kurumlar.length) { el.innerHTML = `<p class="not">${esc(T.kurumYok)}</p>`; return; }
  if (dil === 'tr' && d.baslik) $('#bl-kurum-baslik').textContent = d.baslik;
  el.innerHTML = (dil === 'tr' && d.aciklama ? `<p class="bl-giris">${esc(d.aciklama)}</p>` : '') + S.kurumIzgara(d.kurumlar, dil);
}
/* Açılış dili: tasarım arayüzünde Türkçe, öğrenci görünümünde olayın dili Türkçe değilse İngilizce */
VS.bilgiAc = (s = 'kilavuz') => {
  const k = $('#bilgi');
  if (!k) return;
  sekme = s;
  const hedef = VS.st && (VS.st.ogrenci || VS.st.mod === 'oyna' || VS.st.mod === 'rapor') ? VS.dilEtkin : (VS.cerceveDili ? VS.cerceveDili() : 'tr');
  dil = M[hedef] ? hedef : (hedef === 'tr' ? 'tr' : 'en');
  onceki = document.activeElement;
  ciz();
  k.hidden = false;
  document.body.classList.add('bilgi-acik');
  setTimeout(() => { const b = k.querySelector('[data-bs][aria-selected="true"]'); if (b) b.focus(); }, 30);
};
VS.bilgiKapat = () => {
  const k = $('#bilgi');
  if (!k || k.hidden) return;
  k.hidden = true;
  document.body.classList.remove('bilgi-acik');
  if (onceki && onceki.focus) try { onceki.focus(); } catch (e) { /* odak geri verilemedi */ }
};
VS.bilgiAcikMi = () => { const k = $('#bilgi'); return !!(k && !k.hidden); };

const kap = $('#bilgi');
if (kap) {
  const dilSec = $('#bilgi-dil-sec');
  if (dilSec) dilSec.addEventListener('change', () => { dil = M[dilSec.value] ? dilSec.value : 'en'; ciz(); dilSec.focus(); });
  kap.addEventListener('click', e => {
    const s = e.target.closest('[data-bs]'), d = e.target.closest('[data-bd]'), a = e.target.closest('[data-bk]');
    if (s) { sekme = s.dataset.bs; ciz(); s.focus(); }
    else if (d) { dil = d.dataset.bd; ciz(); }
    else if (a) { e.preventDefault(); const h = document.getElementById('bk-' + a.dataset.bk); if (h) { h.scrollIntoView({block: 'center', behavior: VS.hareketAzalt && VS.hareketAzalt() ? 'auto' : 'smooth'}); h.classList.add('bl-vurgu'); setTimeout(() => h.classList.remove('bl-vurgu'), 1600); } }
    else if (e.target.closest('#bilgi-kapat')) VS.bilgiKapat();
  });
  /* Sekmeler arasında ok tuşlarıyla geçiş; Escape yalnızca bu katmanı kapatır */
  kap.addEventListener('keydown', e => {
    const s = e.target.closest('[data-bs]');
    if (s && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const l = [...kap.querySelectorAll('[data-bs]')], i = l.indexOf(s), y = l[(i + (e.key === 'ArrowRight' ? 1 : l.length - 1)) % l.length];
      sekme = y.dataset.bs; ciz(); y.focus(); e.preventDefault();
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && VS.bilgiAcikMi()) { e.stopPropagation(); e.preventDefault(); VS.bilgiKapat(); } }, true);
}
const dugme = $('#b-bilgi');
if (dugme) dugme.addEventListener('click', () => VS.bilgiAc('kilavuz'));
}
