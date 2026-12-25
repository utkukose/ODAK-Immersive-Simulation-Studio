/* ODAK: kural tabanlı senaryo ayrıştırıcı. Öğretim elemanının birkaç cümlelik anlatımından dil modeli kullanmadan olay taslağı çıkarır;
   taslağı olaya dönüştüren yardımcıları da içerir. Dil modeliyle hazırlama ve onay akışı hazirla.js dosyasındadır. */
{
const VS = globalThis.VS, $ = VS.$, esc = VS.esc;
const S = VS.sihirbaz = {};
const HARF = 'a-zçğıöşüâîû';
const kucuk = s => String(s || '').toLocaleLowerCase('tr-TR');
const kelime = govde => new RegExp('(?<![' + HARF + '])(' + govde + ')(?![' + HARF + '])', 'g');
const kelime1 = govde => new RegExp('(?<![' + HARF + '])(' + govde + ')(?![' + HARF + '])');
const say = (metin, govde) => (metin.match(kelime(govde)) || []).length;
const ORTAM_KISI = {poliklinik: ['Hasta', 50], ameliyathane: ['Hasta', 52], hastaodasi: ['Hasta', 64], acil: ['Hasta', 47], koridor: ['Hasta yakını', 45], bekleme: ['Hasta yakını', 42], eczane: ['Hasta', 58], amfi: ['Öğrenci', 20], kutuphane: ['Öğrenci', 22], yurt: ['Öğrenci', 19], toplanti: ['Çalışan', 41], durusma: ['Tanık', 36], sinif: ['Öğrenci', 21], atolye: ['Çalışan', 32], ev: ['Danışan', 38], ofis: ['Çalışan', 34], laboratuvar: ['Araştırma görevlisi', 28], gorusme: ['Danışan', 24], bos: ['Danışan', 35]};
const ilkBuyuk = s => s ? s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1) : s;

/* Ortamlar: anahtar sözcükler, alan, öğrencinin varsayılan rolü, terimler, karakter yuvaları */
const ORTAM = {
  poliklinik: {sozcuk: ['hastane\\S*', 'poliklini\\S*', 'klini\\S*', 'muayene\\S*', 'doktor\\S*', 'hekim\\S*', 'hasta', 'hastanın', 'hastayı', 'hastaya', 'acil', 'tedavi\\S*', 'ilaç\\S*', 'tansiyon\\S*', 'diyabet\\S*', 'şeker hasta\\S*', 'ağrı\\S*', 'reçete\\S*', 'sağlık'],
    alan: 'Sağlık', rol: 'Hekim', jargon: 'anamnez, etiyoloji, semptom, prognoz, medikasyon, komorbidite',
    acilis: 'Merhaba. Bir süredir kendimi iyi hissetmiyorum.'},
  sinif: {sozcuk: ['derslik\\S*', 'amfi\\S*', 'sınıf\\S*', 'öğrenci\\S*', 'ders\\S*', 'ödev\\S*', 'sınav\\S*', 'fakülte\\S*', 'akademik danışman\\S*', 'öğretim üyesi\\S*'],
    alan: 'Eğitim bilimleri', rol: 'Akademik danışman', jargon: 'akademik performans, motivasyon düşüklüğü, uyum güçlüğü',
    acilis: 'Merhaba hocam, beni çağırmışsınız.'},
  laboratuvar: {sozcuk: ['laboratuvar\\S*', 'deney\\S*', 'ölçüm\\S*', 'numune\\S*', 'kalibrasyon\\S*', 'cihaz\\S*', 'analiz\\S*', 'araştırma görevlisi\\S*', 'laborant\\S*', 'spektrofotometre\\S*'],
    alan: 'Fen ve mühendislik bilimleri', rol: 'Proje yürütücüsü', jargon: '',
    acilis: 'Merhaba hocam. Buyurun, ne konuşmak istersiniz?'},
  gorusme: {sozcuk: ['danışma merkez\\S*', 'psikolojik danış\\S*', 'psikolog\\S*', 'terapi\\S*', 'görüşme odası\\S*', 'kariyer merkez\\S*'],
    alan: 'Psikolojik danışmanlık', rol: 'Psikolojik danışman', jargon: 'anksiyete, uyku hijyeni, bilişsel çarpıtma, akademik erteleme',
    acilis: 'Merhaba. Aslında buraya gelmeli miydim, emin değilim.'},
  atolye: {sozcuk: ['atölye\\S*', 'fabrika\\S*', 'makine\\S*', 'tezgâh\\S*', 'tezgah\\S*', 'üretim\\S*', 'usta\\S*', 'işçi\\S*', 'teknisyen\\S*', 'arıza\\S*', 'iş güvenliği', 'vardiya\\S*', 'montaj\\S*', 'şantiye\\S*'],
    alan: 'Mühendislik', rol: 'Mühendis', jargon: 'kök neden analizi, OEE, risk matrisi, kilitleme etiketleme',
    acilis: 'Hoş geldiniz. Ne öğrenmek istiyorsanız sorabilirsiniz.'},
  ev: {sozcuk: ['ev', 'evde', 'evi', 'evin', 'aile\\S*', 'anne\\S*', 'baba\\S*', 'çocuk\\S*', 'kardeş\\S*', 'ziyaret\\S*', 'sosyal hizmet', 'komşu\\S*', 'ihmal\\S*'],
    alan: 'Sosyal hizmet', rol: 'Sosyal hizmet uzmanı', jargon: 'psikososyal, müdahale planı, vaka yönetimi, risk değerlendirmesi',
    acilis: 'Hoş geldiniz. Buyurun, oturun.'},
  ofis: {sozcuk: ['ofis\\S*', 'şirket\\S*', 'müdür\\S*', 'yönetici\\S*', 'çalışan\\S*', 'iş yeri\\S*', 'toplantı\\S*', 'müşteri\\S*', 'performans\\S*', 'personel\\S*', 'insan kaynakları', 'proje\\S*'],
    alan: 'Yönetim', rol: 'Yönetici', jargon: 'performans göstergesi, iş akışı, paydaş, kapasite planlaması',
    acilis: 'Merhaba, buyurun. Beni çağırmışsınız.'},
  /* 1.3 ortamları: daha özgül sözcüklerle tanınır; ağırlık, genel ortamlarla eşit puanda kalmamaları içindir */
  ameliyathane: {sozcuk: ['ameliyathane\\S*', 'ameliyat salon\\S*', 'cerrahi ekip\\S*', 'anestezi\\S*'], agirlik: 2,
    alan: 'Sağlık', rol: 'Hekim', jargon: 'asepsi, premedikasyon, anestezi indüksiyonu, cerrahi güvenlik kontrol listesi',
    acilis: 'Merhaba. Biraz endişeliyim açıkçası.'},
  hastaodasi: {sozcuk: ['hasta odas\\S*', 'yatan hasta\\S*', 'yatırıl\\S*', 'refakatçi\\S*', 'vizit\\S*', 'taburcu\\S*'], agirlik: 2,
    alan: 'Sağlık', rol: 'Hemşire', jargon: 'mobilizasyon, sıvı dengesi, vital bulgular, taburculuk eğitimi',
    acilis: 'Merhaba. Gece pek uyuyamadım.'},
  acil: {sozcuk: ['acil servis\\S*', 'acile', 'acilde', 'acil müdahale\\S*', 'triyaj\\S*', 'ambulans\\S*', 'resüsitasyon\\S*', 'travma\\S*', 'sedye\\S*'], agirlik: 2,
    alan: 'Sağlık', rol: 'Hekim', jargon: 'triyaj, resüsitasyon, Glasgow koma skalası, hemodinami',
    acilis: 'Lütfen yardım edin, çok kötüyüm.'},
  koridor: {sozcuk: ['hastane koridor\\S*', 'servis koridor\\S*'], agirlik: 2,
    alan: 'Sağlık', rol: 'Hekim', jargon: 'hasta hakları, mahremiyet, bilgilendirilmiş onam',
    acilis: 'Pardon, bakar mısınız? Biraz bilgi alabilir miyim?'},
  bekleme: {sozcuk: ['bekleme salon\\S*', 'bekleme alan\\S*', 'bekleme odas\\S*', 'danışma bankos\\S*', 'kayıt bankos\\S*', 'sıra numaras\\S*'], agirlik: 2,
    alan: 'Sağlık', rol: 'Sağlık çalışanı', jargon: 'hasta hakları, şikâyet yönetimi, randevu sistemi',
    acilis: 'Bakar mısınız? Daha ne kadar bekleyeceğiz?'},
  eczane: {sozcuk: ['eczane\\S*', 'eczacı\\S*', 'reçeteli', 'reçetesiz', 'ilaç danışmanlı\\S*'], agirlik: 2,
    alan: 'Eczacılık', rol: 'Eczacı', jargon: 'farmakokinetik, ilaç etkileşimi, biyoyararlanım, advers etki',
    acilis: 'Merhaba, reçetemi getirdim.'},
  amfi: {sozcuk: ['amfi\\S*', 'anfi\\S*', 'konferans salon\\S*'], agirlik: 2,
    alan: 'Eğitim bilimleri', rol: 'Öğretim elemanı', jargon: 'öğrenme çıktısı, ölçme ve değerlendirme, akademik dürüstlük',
    acilis: 'Hocam, ders bitti ama size bir şey sormak istiyordum.'},
  kutuphane: {sozcuk: ['kütüphane\\S*', 'okuma salon\\S*', 'kütüphaneci\\S*'], agirlik: 2,
    alan: 'Eğitim bilimleri', rol: 'Akademik danışman', jargon: 'akademik dürüstlük, intihal, kaynak gösterme',
    acilis: 'Merhaba hocam, burada çalışıyordum.'},
  yurt: {sozcuk: ['yurt odas\\S*', 'öğrenci yurd\\S*', 'yurdu', 'yurdun\\S*', 'yurtta', 'yurda', 'yurttaki', 'oda arkadaş\\S*'], agirlik: 2,
    alan: 'Öğrenci yaşamı', rol: 'Yurt yöneticisi', jargon: 'uyum, sosyal destek, akran ilişkileri',
    acilis: 'Merhaba, buyurun içeri.'},
  toplanti: {sozcuk: ['toplantı salon\\S*', 'toplantı odas\\S*', 'yönetim kurulu\\S*', 'kurul toplantı\\S*'], agirlik: 2,
    alan: 'Yönetim', rol: 'Yönetici', jargon: 'paydaş, gündem, karar tutanağı, kapasite planlaması',
    acilis: 'Toplantıya geçmeden önce konuşmak istediğiniz bir şey var mı?'},
  durusma: {sozcuk: ['duruşma\\S*', 'mahkeme\\S*', 'hâkim\\S*', 'hakim bey', 'hakim hanım', 'savcı\\S*', 'sanık\\S*', 'müvekkil\\S*', 'avukat\\S*', 'celse\\S*'], agirlik: 2,
    alan: 'Hukuk', rol: 'Avukat', jargon: 'usul, delil, beyan, çapraz sorgu',
    acilis: 'Söyleyeceklerimi daha önce de söyledim.'}
};
const ROL_OZEL = [
  [/hemşirelik|hemşire olarak|hemşire rolünde/, 'Hemşire', 'Hemşirelik'], [/psikolojik danışma|psikolog/, 'Psikolojik danışman', 'Psikolojik danışmanlık', 'gorusme'],
  [/proje yürütücü/, 'Proje yürütücüsü', 'Fen ve mühendislik bilimleri'], [/akademik danışman/, 'Akademik danışman', 'Eğitim bilimleri'],
  [/eczacı/, 'Eczacı', 'Eczacılık'], [/diş hekim/, 'Diş hekimi', 'Diş hekimliği'], [/fizyoterapist/, 'Fizyoterapist', 'Fizyoterapi'],
  [/avukat|hukuk/, 'Avukat', 'Hukuk'], [/iş güvenliği uzman/, 'İş güvenliği uzmanı', 'İş sağlığı ve güvenliği'], [/ebe(lik)?[ ,.]/, 'Ebe', 'Ebelik']
];

/* Kişiler: rol sözcükleri, cinsiyet ve varsayılan yaş */
const KISI = [
  ['hasta|hastanın|hastayı|hastaya|hastayla', 'Hasta', null, 50],
  ['anne|annesi|annesiyle|annesinin|anneye', 'Anne', 'kadin', 40],
  ['baba|babası|babasıyla|babasının|babaya', 'Baba', 'erkek', 44],
  ['kızı|kızıyla|kız çocuğu|kızının', 'Kızı', 'kadin', 15],
  ['oğlu|oğluyla|erkek çocuğu|oğlunun', 'Oğlu', 'erkek', 15],
  ['eşi|eşiyle|eşinin|eşine', 'Eşi', null, 46],
  ['araştırma görevlisi|araştırma görevlisiyle', 'Araştırma görevlisi', null, 28],
  ['doktora öğrencisi|doktora öğrencisiyle|doktora öğrencisinin|doktora öğrencisine', 'Doktora öğrencisi', null, 28],
  ['laborant|laborantı|laborantla|laborantın|tekniker', 'Laborant', null, 42],
  ['öğrenci|öğrencisi|öğrenciyle|öğrencinin', 'Öğrenci', null, 21],
  ['öğretmen|öğretmeni|öğretmeniyle', 'Öğretmen', null, 38],
  ['usta|ustası|ustayla|atölye şefi', 'Atölye şefi', 'erkek', 50],
  ['teknisyen|teknisyeni|teknisyenle', 'Teknisyen', null, 27],
  ['işçi|işçiyle|çalışanı|personel', 'Çalışan', null, 32],
  ['müdür|müdürü|yönetici|yöneticisi|şef', 'Yönetici', null, 48],
  ['danışan|danışanla', 'Danışan', null, 32],
  ['müşteri|müşteriyle', 'Müşteri', null, 40],
  ['kardeşi|kardeşiyle|kardeş', 'Kardeşi', null, 11],
  ['çocuk|çocuğu|çocukla|çocuğun|çocuğa', 'Çocuk', null, 9],
  ['dede|dedesi|dedesiyle', 'Dedesi', 'erkek', 72],
  ['nine|ninesi|babaanne\\S*|anneanne\\S*', 'Büyükannesi', 'kadin', 70],
  ['sorumlu uzman hekim|sorumlu hekim|nöbetçi uzman|uzman hekim', 'Sorumlu hekim', null, 42],
  ['eğitmen|eğitmeni|eğitmenle', 'Eğitmen', null, 40],
  ['görevli|görevlisi|görevliyle', 'Görevli', null, 40],
  ['hemşire|hemşireyle', 'Hemşire', 'kadin', 34],
  ['refakatçi\\S*', 'Refakatçi', null, 40],
  ['veli|velisi|veliyle', 'Veli', null, 42],
  ['komşu|komşusu', 'Komşu', null, 55]
];
const AD_K = ['Aysel', 'Songül', 'Nurcan', 'Gülay', 'Selma', 'Sevim', 'Aslı', 'Damla', 'Gizem', 'Ceren', 'Buse', 'Beyza', 'Sude', 'Ebru', 'Didem', 'Hande', 'Şule', 'Ayşe', 'Fatma', 'Emine', 'Hatice', 'Zeynep', 'Elif', 'Meryem', 'Selin', 'Ece', 'Defne', 'Zehra', 'Esra', 'Merve', 'Büşra', 'Sevgi', 'Gülsüm', 'Ayten', 'Nermin', 'Hülya', 'Derya', 'Seda', 'Gamze', 'Melek', 'Sultan', 'Hacer', 'Nur', 'İrem', 'Yasemin', 'Asya', 'Eylül', 'Ela', 'Leyla', 'Sibel', 'Filiz', 'Canan', 'Duygu', 'Pınar', 'Burcu', 'Tuğba', 'Özge'];
const AD_E = ['Hakan', 'Serdar', 'Gökhan', 'Sinan', 'Levent', 'Tuncay', 'Kadir', 'Yasin', 'Bülent', 'Engin', 'Mehmet', 'Mustafa', 'Ahmet', 'Ali', 'Hüseyin', 'Hasan', 'İbrahim', 'Murat', 'Ömer', 'Yusuf', 'Kemal', 'Can', 'Emre', 'Burak', 'Mert', 'Kerem', 'Eren', 'Arda', 'Efe', 'Deniz', 'Kaan', 'Onur', 'Serkan', 'Cem', 'Okan', 'Tolga', 'Halil', 'Recep', 'Osman', 'Ramazan', 'Selim', 'Umut', 'Utku', 'Zafer', 'Volkan', 'Barış', 'Oğuz', 'Erkan', 'Tarık', 'Furkan'];
const GENC_K = ['Elif', 'Zeynep', 'Defne', 'Ece', 'Asya', 'Eylül', 'Ela', 'Duru', 'Nehir', 'Ada', 'Selin', 'İrem', 'Beren', 'Melis', 'Sude'];
const GENC_E = ['Kerem', 'Eren', 'Arda', 'Efe', 'Kaan', 'Mert', 'Can', 'Emir', 'Yusuf', 'Ömer', 'Alp', 'Berk', 'Doruk', 'Ege', 'Batu'];
const AD_HER = new Set(['Deniz', 'Umut', 'Ekin', 'Derin', 'Ozan']);

/* Gizlilik işaretleri ve bilgi türleri */
const GIZLI = 'gizli\\S*|gizle\\S*|saklı\\S*|sakla\\S*|söylemez\\S*|anlatmaz\\S*|bahsetmez\\S*|belli etme\\S*|söyleme(?!kte)\\S*|anlatma(?!kta)\\S*|bahsetme(?!kte)\\S*|paylaşma(?!kta)\\S*|söylemi\\S*|söylemek istemi\\S*|söyleyeme\\S*|anlatmı\\S*|anlatama\\S*|bahsetmi\\S*|aslında|farkında değil|utanı\\S*|çekini\\S*|itiraf\\S*|sır|sırrı|kimseye|haberi yok|bilmiyor|bilmemesi|örtbas\\S*|bildirme(?!kte)\\S*';
const BILIYOR = /[a-zçğıöşü]+[dt][ıiuü]ğ[ıiuü]n[ıiuü] (da |de )?bil(iyor|ir|mektedir)/;
const GENITIF = /(babası|annesi|eşi|oğlu|kızı|kardeşi|dedesi|ninesi)n[ıiuü]n/;
const FAKT = [
  {id: 'ilacFazla', k: ['ağrı kesici\\S*', 'kesici\\S*', 'ila[çc]\\S*', 'hap\\S*'], ek: ['her gün', 'fazla', 'sürekli', 'bağımlı\\S*', 'kullandığı\\S*', 'içtiği\\S*', 'aldığı\\S*'], baslik: 'İlacı fazla kullanıyor', cumle: 'Doğrusu ilacı söylediğimden çok daha sık kullanıyorum. Bazen günde birkaç tane içiyorum.', devam: 'İçmezsem ağrı daha da artıyor gibi geliyor.', anahtar: 'ilaç, ağrı kesici, hap, kaç tane, ne kullanıyor, her gün', ipucu: 'ilac'},
  {id: 'ilac', k: ['ila[çc]\\S*', 'hap\\S*', 'tedavi\\S*'], ek: ['kullanma\\S*', 'içme\\S*', 'bırak\\S*', 'aksat\\S*', 'düzenli', 'almıyor', 'almadığı\\S*', 'karıştır\\S*'], baslik: 'İlaçlarını düzenli kullanmıyor', cumle: 'Doğrusu ilaçlarımı düzenli kullanmıyorum. Bazı günler hiç almıyorum.', devam: 'Kendimi iyi hissedince gerek yok diye düşündüm.', anahtar: 'ilaç, hap, tedavi, düzenli, kullanıyor musunuz, aksat', ipucu: 'ilac'},
  {id: 'olcumTekrar', k: ['tekrarla\\S*', 'tekrar\\S*'], ek: ['ölçüm\\S*', 'deney\\S*', 'analiz\\S*', 'veri\\S*'], baslik: 'Ölçümler tekrarlanmadı', cumle: 'Doğrusu ölçümleri tekrarlayamadım. Rapora tek ölçümün sonuçlarını yazdım.', devam: 'Zaman yetişmeyince tekrar ölçümleri sonraya bıraktım.', anahtar: 'tekrar, ölçüm, kaç kez, ham veri, deney, seri', ipucu: 'defter'},
  {id: 'kalibrasyon', k: ['kalibrasyon\\S*', 'kalibre\\S*'], baslik: 'Cihaz kalibrasyonu geçmiş', cumle: 'Cihazın kalibrasyon süresi dolmuştu ama ölçümleri yine de aldım.', devam: 'Referans ölçümü yapsaydım sapmayı görürdüm.', anahtar: 'kalibrasyon, cihaz, sertifika, referans, doğrulama', ipucu: 'bakimdefter'},
  {id: 'numune', k: ['numune\\S*', 'buzdolab\\S*', 'soğuk zincir\\S*'], ek: ['arıza\\S*', 'bozul\\S*', 'sıcaklı\\S*', 'bildirme\\S*', 'sakla\\S*'], baslik: 'Numune saklama sorunu', cumle: 'Numunelerin saklandığı buzdolabı bir süre arızalı kaldı. Bunu bildirmedim.', devam: 'Sıcaklık kayıtları o günler için boş kaldı.', anahtar: 'numune, buzdolabı, sıcaklık, saklama, arıza', ipucu: 'belge'},
  {id: 'dusme', k: ['düştü\\S*', 'düşme\\S*', 'düşerek'], baslik: 'Evde düştü', cumle: 'Geçenlerde evde düştüm ama kimseye söylemedim.', devam: 'Kolumda hâlâ morluk var.', anahtar: 'düş, düştü, kaza, morluk, banyo, merdiven', ipucu: 'ilkyardim'},
  {id: 'geceIs', k: ['gece\\S*', 'vardiya\\S*', 'yarı zamanlı'], ek: ['çalış\\S*', 'depo\\S*', 'iş\\S*'], baslik: 'Gece işinde çalışıyor', cumle: 'Aslında geceleri çalışıyorum. Bunu ailem bilmiyor.', devam: 'Vardiyadan çıkıp doğrudan derse geliyorum.', anahtar: 'iş, çalış, gece, vardiya, para, burs', ipucu: 'canta'},
  {id: 'sinavKaygisi', k: ['sınav\\S*'], ek: ['kaygı\\S*', 'panik\\S*', 'korku\\S*', 'unut\\S*'], baslik: 'Sınav kaygısı', cumle: 'Sınavlarda kalbim çarpıyor, bildiklerimi unutuyorum.', devam: 'Geçen sınavın yarısında çıkıp gittim.', anahtar: 'sınav, kaygı, panik, gergin, unut', ipucu: null},
  {id: 'maddi', k: ['maddi', 'para\\S*', 'borç\\S*', 'kira\\S*', 'fatura\\S*', 'geçim\\S*', 'işsiz\\S*', 'maaş\\S*', 'ekonomik', 'yoksul\\S*', 'işini kaybet\\S*', 'işten çıkar\\S*', 'masraf\\S*', 'burs\\S*'], baslik: 'Maddi sıkıntı', cumle: 'Maddi olarak çok zorlanıyoruz. Bazı masrafları karşılayamıyorum.', devam: 'Faturalar birikti, kimseden de yardım isteyemiyorum.', anahtar: 'para, maddi, geçim, borç, kira, fatura, ödeme, ekonomik', ipucu: 'fatura'},
  {id: 'alkol', k: ['alkol\\S*', 'içki\\S*', 'sarhoş\\S*', 'şişe\\S*'], baslik: 'Alkol kullanımı', cumle: 'Son zamanlarda içkiyi fazla kaçırıyorum. Bunu kimseye söylemedim.', devam: 'Akşamları içmeden duramıyorum artık.', anahtar: 'alkol, içki, içiyor, şişe', ipucu: 'sise'},
  {id: 'sigara', k: ['sigara\\S*', 'tütün\\S*'], baslik: 'Sigara kullanımı', cumle: 'Sigarayı aslında bırakmadım. Günde bir paketi buluyor.', devam: 'Bırakmayı denedim ama olmadı.', anahtar: 'sigara, tütün, içiyor musunuz', ipucu: null},
  {id: 'catisma', k: ['kavga\\S*', 'tartış\\S*', 'şiddet\\S*', 'bağır\\S*', 'dövü\\S*', 'döv\\S*'], baslik: 'Evde çatışma', cumle: 'Evde sık sık tartışmalar oluyor. Bazen sesler çok yükseliyor.', devam: 'Geceleri sesler gelince uyuyamıyorum.', anahtar: 'ev, evde, aile, tartış, kavga, sorun, güvende', ipucu: null},
  {id: 'zorbalik', k: ['zorba\\S*', 'dalga', 'alay\\S*', 'dışla\\S*', 'lakap\\S*'], baslik: 'Akran zorbalığı', cumle: 'Okulda bazıları benimle dalga geçiyor. Kimseye söyleyemedim.', devam: 'Defterime de bir şeyler yazıyorlar.', anahtar: 'arkadaş, zorba, dalga, alay, okulda, rahatsız', ipucu: 'defter'},
  {id: 'bakim', k: ['bakıyor', 'bakmak', 'bakmakta', 'baktığı\\S*', 'bakar', 'bakım yükü', 'bakması', 'ilgileniyor'], baslik: 'Bakım yükü', cumle: 'Evde birine bakmak zorunda kalıyorum. Kendime hiç vakit kalmıyor.', devam: 'Başka bakacak kimse yok.', anahtar: 'bakım, bakıyor, kim bakıyor, kardeş, gündüz', ipucu: 'oyuncak'},
  {id: 'uyku', k: ['uyku\\S*', 'uyuyam\\S*', 'uykusuz\\S*'], baslik: 'Uyku sorunu', cumle: 'Geceleri uyuyamıyorum. Sabahları çok yorgun kalkıyorum.', devam: 'Kafam hep bir şeylerle meşgul.', anahtar: 'uyku, uyu, gece, yorgun', ipucu: null},
  {id: 'kaza', k: ['kaza\\S*', 'yaralan\\S*', 'kesil\\S*', 'yara\\S*'], baslik: 'Bildirilmemiş kaza', cumle: 'Geçenlerde küçük bir kaza oldu. Sorun çıkmasın diye kimseye bildirmedim.', devam: 'Elim hâlâ biraz acıyor.', anahtar: 'kaza, yara, yaralan, kesil, bildir, ramak kala', ipucu: 'ilkyardim'},
  {id: 'guvenlik', k: ['koruyucu\\S*', 'güvenlik önlem\\S*', 'kapağ\\S*', 'kapak\\S*', 'kask\\S*', 'baret\\S*', 'eldiven\\S*', 'önlem\\S*'], baslik: 'Güvenlik önlemi atlandı', cumle: 'Hız kazanmak için bazı güvenlik önlemlerini atladık. Riskini biliyorum.', devam: 'Siparişler yetişmeyince böyle bir yol seçtik.', anahtar: 'güvenlik, koruyucu, önlem, kapak, kask, baret', ipucu: 'kapak'},
  {id: 'bakimAksama', k: ['bakımı yapıl\\S*', 'bakım yapılma\\S*', 'periyodik', 'servis\\S*', 'yağla\\S*', 'bakım kayd\\S*'], baslik: 'Bakım aksadı', cumle: 'Makinenin bakımı epeydir yapılmadı. Kayıtlar da boş kaldı.', devam: 'Yoğunluktan fırsat olmadı.', anahtar: 'bakım, servis, kayıt, yağ, periyodik', ipucu: 'bakimdefter'},
  {id: 'isYuku', k: ['stres\\S*', 'iş yükü', 'mesai\\S*', 'yetişe\\S*', 'baskı\\S*', 'tüken\\S*'], baslik: 'İş yükü ve baskı', cumle: 'Son zamanlarda iş yükü çok arttı. Yetişemiyorum ama bunu söylemeye çekiniyorum.', devam: 'Akşamları da eve iş götürüyorum.', anahtar: 'iş yükü, stres, mesai, baskı, yorgun, yetiş', ipucu: null},
  {id: 'gorme', k: ['göremi\\S*', 'görme\\S*', 'gözlü\\S*', 'tahtayı'], baslik: 'Görme sorunu', cumle: 'Aslında bazı şeyleri net göremiyorum. Gözlüğüm de kırıldı.', devam: 'Arkadan tahtayı okuyamıyorum.', anahtar: 'görme, göz, gözlük, tahta, net, bulanık', ipucu: 'gozluk'},
  {id: 'ihmal', k: ['ihmal\\S*', 'yalnız bırak\\S*', 'yalnız kal\\S*', 'aç kal\\S*', 'bakılmı\\S*'], baslik: 'Bakım eksikliği', cumle: 'Çoğu zaman evde yalnız kalıyorum. Yemeği de kendim ayarlıyorum.', devam: 'Annem geç geliyor.', anahtar: 'yalnız, yemek, kim bakıyor, evde kimse', ipucu: null},
  {id: 'duygu', k: ['mutsuz\\S*', 'umutsuz\\S*', 'depresi\\S*', 'yalnız\\S*', 'içine kapan\\S*', 'ağlı\\S*', 'kaygı\\S*', 'endişe\\S*'], baslik: 'Duygusal zorlanma', cumle: 'Son zamanlarda kendimi çok yalnız ve mutsuz hissediyorum.', devam: 'Bunu kimseye anlatamadım.', anahtar: 'mutsuz, üzgün, yalnız, nasıl hissediyor, duygu, kaygı', ipucu: null},
  {id: 'kayip', k: ['vefat\\S*', 'kaybett\\S*', 'kaybı', 'ölüm\\S*', 'yas'], baslik: 'Yakın bir kayıp', cumle: 'Kısa süre önce çok sevdiğim birini kaybettim. Hâlâ toparlanamadım.', devam: 'Ondan sonra hiçbir şey eskisi gibi olmadı.', anahtar: 'kayıp, vefat, ölüm, yas, özlüyor', ipucu: null},
  {id: 'ayrilik', k: ['boşan\\S*', 'ayrıldı\\S*', 'ayrılık\\S*', 'evi terk\\S*'], baslik: 'Ailede ayrılık', cumle: 'Aile olarak zor bir dönemden geçiyoruz. Eşimle ayrıldık.', devam: 'Bunu henüz kimseye söyleyemedim.', anahtar: 'eş, boşan, ayrıl, evlilik, aile', ipucu: null},
  {id: 'beslenme', k: ['diyet\\S*', 'beslen\\S*', 'tatlı\\S*', 'egzersiz\\S*', 'spor\\S*', 'kilo\\S*'], baslik: 'Beslenme ve yaşam alışkanlıkları', cumle: 'Diyetime pek uymuyorum. Tatlıyı ve hamur işini bırakamadım.', devam: 'Yürüyüşe de çıkmıyorum.', anahtar: 'diyet, beslenme, yemek, şeker, kilo, egzersiz', ipucu: null},
  {id: 'hata', k: ['hata\\S*', 'yanlış kayıt\\S*', 'sahte\\S*', 'eksik rapor\\S*'], baslik: 'Bildirilmemiş hata', cumle: 'Geçen ay bir hata yaptım. Düzeltirim diye kimseye söylemedim.', devam: 'Şimdi işler büyüdü, ne yapacağımı bilmiyorum.', anahtar: 'hata, yanlış, rapor, kayıt, bildir', ipucu: 'belge'},
  {id: 'ayrilmak', k: ['istifa\\S*', 'iş değiştir\\S*', 'teklif\\S*', 'ayrılmayı'], baslik: 'Ayrılmayı düşünüyor', cumle: 'Aslında başka bir yerden teklif aldım. Ayrılmayı düşünüyorum.', devam: 'Burada kendimi değerli hissetmiyorum.', anahtar: 'istifa, ayrıl, teklif, gelecek, memnun', ipucu: null},
  {id: 'madde', k: ['uyuşturucu\\S*', 'madde kullan\\S*', 'esrar\\S*'], baslik: 'Madde kullanımı', cumle: 'Bazı maddeler denedim. Ailem bunu bilmiyor.', devam: 'Arkadaşlarla başladı.', anahtar: 'madde, uyuşturucu, arkadaş, deneme', ipucu: null}
];
const ORNEK_SORU = {
  ilacFazla: 'Ağrınız için neler kullanıyorsunuz?\nGünde kaç tane ilaç alıyorsunuz?', ilac: 'İlaçlarınızı nasıl kullanıyorsunuz?\nTedavinizi aksattığınız oluyor mu?',
  maddi: 'Geçiminizi nasıl sağlıyorsunuz?\nMasraflarınızı karşılamakta zorlanıyor musunuz?', alkol: 'Alkol kullanıyor musunuz?\nAkşamları içki içtiğiniz oluyor mu?',
  sigara: 'Sigara kullanıyor musunuz?', catisma: 'Evde işler nasıl gidiyor?\nEvde tartışmalar oluyor mu?', zorbalik: 'Arkadaşlarınla aran nasıl?\nOkulda seni rahatsız eden biri var mı?',
  bakim: 'Gün içinde kimlerle ilgileniyorsun?\nEvde kime kim bakıyor?', uyku: 'Uykularınız nasıl?\nGeceleri uyuyabiliyor musunuz?', kaza: 'Son zamanlarda bir kaza ya da yaralanma oldu mu?',
  guvenlik: 'Güvenlik önlemleri nasıl uygulanıyor?\nKoruyucu donanım kullanılıyor mu?', bakimAksama: 'Makinenin bakımı en son ne zaman yapıldı?', isYuku: 'İş yükünüz nasıl?\nMesailer nasıl geçiyor?',
  gorme: 'Tahtayı görebiliyor musun?\nGözlerinde bir sorun var mı?', duygu: 'Son zamanlarda kendinizi nasıl hissediyorsunuz?', kayip: 'Son zamanlarda hayatınızda bir kayıp yaşadınız mı?',
  ayrilik: 'Aile hayatınız nasıl gidiyor?', ihmal: 'Okuldan sonra evde kimler oluyor?\nYemeklerini kim hazırlıyor?', beslenme: 'Beslenmenize nasıl dikkat ediyorsunuz?',
  hata: 'İşlerde aksayan bir şey oldu mu?', ayrilmak: 'Buradaki geleceğinizi nasıl görüyorsunuz?', madde: 'Arkadaş ortamında neler kullanılıyor?'
};
const UCUNCU = {
  ilacFazla: '{X} ilacı çok sık kullanıyor. Çantasında hep kutular var.', ilac: '{X} ilaçlarını düzenli kullanmıyor. Bunu doktoruna da söylemedi.',
  maddi: '{X} maddi olarak çok zorlanıyor ama bunu kimseye belli etmiyor.', alkol: '{X} son zamanlarda çok içiyor. Hepimiz endişeliyiz.',
  sigara: '{X} sigarayı aslında bırakmadı.', catisma: 'Evde sık sık tartışmalar oluyor. {X} de bundan çok etkileniyor.',
  zorbalik: '{X} okulda zorbalığa uğruyor. Bunu bana bir kez anlattı.', bakim: '{X} evde bakım işlerini tek başına üstleniyor.',
  uyku: '{X} geceleri uyuyamıyor.', kaza: '{X} geçenlerde bir kaza geçirdi ama bunu bildirmedi.', guvenlik: 'Bazı güvenlik önlemleri atlanıyor. {X} de bunu biliyor.',
  isYuku: '{X} iş yükü yüzünden çok yıpranıyor.', gorme: '{X} bazı şeyleri net göremiyor.', duygu: '{X} son zamanlarda çok mutsuz.',
  ihmal: '{X} çoğu zaman evde yalnız kalıyor.', beslenme: '{X} diyetine hiç uymuyor.', hata: '{X} bir hata yaptı ve bunu sakladı.', madde: '{X} bazı maddeler kullanıyor.'
};
const UCUNCU_AD = {Babam: 'Babası', Annem: 'Annesi', 'Eşim': 'Eşi', 'Oğlum': 'Oğlu', 'Kızım': 'Kızı', 'Kardeşim': 'Kardeşi', Dedem: 'Dedesi', 'Büyükannem': 'Büyükannesi'};
const YAKIN = [['baba\\S*', 'Babam'], ['anne\\S*', 'Annem'], ['eşi\\S*', 'Eşim'], ['oğlu\\S*', 'Oğlum'], ['kızı\\S*', 'Kızım'], ['kardeş\\S*', 'Kardeşim'], ['dede\\S*', 'Dedem'], ['nine\\S*|babaanne\\S*|anneanne\\S*', 'Büyükannem']];
const IPUCU = {
  ilac: ['İlaç kutuları', 'Birkaç ilaç kutusu var. Bazılarının ambalajı hiç açılmamış.'],
  fatura: ['Ödenmemiş faturalar', 'Üst üste duran faturaların birinde "son ödeme tarihi geçti" uyarısı var.'],
  sise: ['Boş şişeler', 'Köşede birkaç boş şişe duruyor.'],
  defter: ['Defter', 'Defterin kapağına alaycı sözler karalanmış, birkaç sayfası yırtılmış.'],
  oyuncak: ['Oyuncaklar', 'Küçük bir çocuğa ait oyuncaklar ve yarısı dolu bir mama kabı.'],
  ilkyardim: ['Açık ilk yardım çantası', 'Bandajların bir kısmı kullanılmış.'],
  kapak: ['Sökülmüş koruyucu kapak', 'Makinenin koruyucu kapağı sökülüp kenara bırakılmış. Üzeri toz tutmuş.'],
  bakimdefter: ['Bakım defteri', 'Son bakım kaydı aylar öncesine ait. Sonraki sayfalar boş.'],
  gozluk: ['Boş gözlük kutusu', 'İçi boş, menteşesi kırık bir gözlük kutusu.'],
  belge: ['Belge', 'Üzerinde düzeltme izleri olan bir belge.']
};
const KONU = {
  poliklinik: [['Başvuru nedeni', 'şikayet, şikâyet, neden geldiniz, sorun, ne oldu, nasılsınız', 'Bir süredir kendimi iyi hissetmiyorum, o yüzden geldim.', 'Şikâyetlerim son birkaç haftada arttı. Artık günlük işlerimi yapmakta zorlanıyorum.'],
    ['Günlük yaşam', 'günlük, iş, çalış, ev, gününüz', 'İdare ediyoruz.', 'Günlerim genelde aynı geçiyor. Eskisi kadar dışarı çıkamıyorum.'],
    ['Aile ve destek', 'aile, eş, çocuk, destek, yalnız', 'Ailem yanımda.', 'Eşim ve çocuklarım var. Ama herkes kendi derdinde.']],
  sinif: [['Dersler', 'ders, ödev, sınav, not, ortalama, vize, final', 'Dersler işte, idare ediyor.', 'Bazı derslerde zorlanıyorum, özellikle proje ve rapor teslimlerine yetişemiyorum.'],
    ['Kampüs yaşamı', 'kampüs, yurt, arkadaş, kulüp, sosyal', 'İdare ediyor.', 'Yurtta kalıyorum, kulüp etkinliklerine pek katılamıyorum.'],
    ['Gelecek planları', 'gelecek, kariyer, staj, mezun, iş', 'Bilmiyorum.', 'Staj yapmak istiyorum ama nereden başlayacağımı bilmiyorum.']],
  laboratuvar: [['Deney süreci', 'deney, ölçüm, yöntem, protokol, numune', 'Protokole göre çalışıyoruz.', 'Ölçümleri haftalık seriler hâlinde alıyoruz; numune hazırlığı bir gün sürüyor.'],
    ['İş bölümü', 'ekip, kim, sorumlu, iş bölümü, rezervasyon', 'Herkes işini yapıyor.', 'Ölçümler ve kayıtlar farklı kişilerde. Cihaz rezervasyonu da sıkışık.'],
    ['Takvim ve teslimler', 'rapor, teslim, tarih, takvim, yetiş', 'Takvim sıkışık.', 'Ara rapor için son haftalar çok yoğun geçti.']],
  gorusme: [['Başvuru nedeni', 'neden geldin, başvuru, ne oldu, sorun, nasılsın', 'Bilmiyorum, bir arkadaşım önerdi.', 'Son zamanlarda her şey üst üste geldi, bir şeyleri değiştirmem gerekiyor.'],
    ['Dersler', 'ders, sınav, not, ortalama, bölüm', 'Dersler zor.', 'Bu dönem birkaç dersten kaldım, yetişemiyorum.'],
    ['Destek kaynakları', 'aile, arkadaş, destek, kimse, yalnız', 'Arkadaşlarım var.', 'Ailem uzakta, arkadaşlarla da eskisi kadar görüşmüyorum.']],
  atolye: [['İşin akışı', 'iş, üretim, sipariş, makine, akış', 'İşler yoğun.', 'Bu ay siparişler arttı. Herkes yetişmeye çalışıyor.'],
    ['Ekip', 'ekip, kaç kişi, vardiya, personel', 'Birkaç kişiyiz burada.', 'Az kişiyiz, fazla mesaiye kaldığımız oluyor.'],
    ['Eğitim', 'eğitim, kurs, sertifika, öğren', 'Ne öğrendiysek onu yapıyoruz.', 'İş güvenliği eğitimini işe girerken bir kez aldım.']],
  ev: [['Aile', 'aile, kaç kişi, kimlerle, evde kim', 'Ailemle yaşıyorum.', 'Evde kalabalığız. Herkesin ayrı bir derdi var.'],
    ['Günlük yaşam', 'gün, sabah, akşam, ev işleri, nasıl geçiyor', 'Her gün birbirine benziyor.', 'Sabahtan akşama koşturuyoruz. Kendimize vakit kalmıyor.'],
    ['Gelecek', 'gelecek, plan, hayal, umut', 'Bilmiyorum.', 'Her şeyin biraz düzelmesini istiyorum.']],
  hastaodasi: [['Hastanın durumu', 'nasılsınız, ağrı, şikâyet, durum, iyi misiniz, uyku', 'Biraz daha iyiyim galiba.', 'Dün geceden beri ağrım arttı, pek uyuyamadım.'],
    ['Tedavi süreci', 'tedavi, ilaç, serum, ameliyat, taburcu, doktor', 'Doktorlar ne derse.', 'Kaç gün daha yatacağımı bilmiyorum, bu belirsizlik beni yoruyor.'],
    ['Aile ve refakat', 'aile, refakatçi, ziyaret, eş, çocuk', 'Ailem gelip gidiyor.', 'Eşim geceleri burada kalıyor ama o da çok yoruldu.']],
  acil: [['Başvuru nedeni', 'ne oldu, şikâyet, neden geldiniz, ağrı, kaza, ne zaman', 'Birden kötüleştim.', 'Yarım saat önce göğsümde bir sıkışma başladı, sonra kolum uyuştu.'],
    ['Önceki hastalıklar', 'hastalık, ilaç, tansiyon, şeker, alerji, kullandığınız', 'Bildiğim bir hastalığım yok.', 'Tansiyon ilacı kullanıyorum ama son günlerde düzenli içmedim.'],
    ['Yakınlar', 'aile, yakın, kim getirdi, haber, eşiniz', 'Oğlum getirdi.', 'Oğlum dışarıda bekliyor, ona haber verirseniz sevinirim.']],
  bekleme: [['Bekleme süresi', 'bekleme, sıra, ne zaman, saat, randevu, gecikme', 'Epeydir bekliyoruz.', 'İki saattir buradayız, kimse bir açıklama yapmıyor.'],
    ['Başvuru nedeni', 'neden geldiniz, şikâyet, sorun, kimin için', 'Kontrol için geldik.', 'Annemin tahlil sonuçları için geldik ama doktor hâlâ çağırmadı.'],
    ['Bilgilendirme', 'bilgi, açıklama, görevli, kime sordunuz', 'Bilgi veren yok.', 'Bankodaki görevliye sordum, beklemem gerektiğini söyledi, o kadar.']],
  eczane: [['Reçete ve ilaçlar', 'reçete, ilaç, kutu, doz, kullanım, doktor', 'Reçetem burada.', 'Doktorun yazdığı ilaçlardan birini daha önce de kullanmıştım, midemi bozmuştu.'],
    ['Kullanım alışkanlıkları', 'nasıl kullanıyorsunuz, saat, aç, tok, unutma, düzenli', 'Söylendiği gibi içiyorum.', 'Bazen sabah dozunu unutuyorum, akşam iki tane birden içiyorum.'],
    ['Diğer ürünler', 'başka ilaç, bitkisel, vitamin, takviye, çay', 'Başka bir şey kullanmıyorum.', 'Bir de komşunun önerdiği bir bitki çayını her gün içiyorum.']],
  kutuphane: [['Çalışma düzeni', 'ders, çalışma, sınav, ödev, proje', 'Ders çalışıyorum.', 'Finallere hazırlanıyorum ama bir türlü odaklanamıyorum.'],
    ['Kaynaklar', 'kitap, makale, kaynak, kaynakça, alıntı, internet', 'Kaynakları buldum.', 'Ödevde kullandığım bazı bölümleri internette hazır buldum aslında.'],
    ['Kampüs yaşamı', 'yurt, arkadaş, kampüs, sosyal, ev', 'İdare ediyor.', 'Yurtta gürültü olduğu için buraya geliyorum.']],
  yurt: [['Yurt yaşamı', 'yurt, oda, oda arkadaşı, kural, gürültü, uyku', 'Fena değil.', 'Oda arkadaşımla son zamanlarda pek anlaşamıyoruz.'],
    ['Dersler', 'ders, sınav, not, devamsızlık, ödev', 'Dersler idare ediyor.', 'Bu dönem derslere pek gidemedim.'],
    ['Aile', 'aile, ev, memleket, telefon, para, harçlık', 'Ailem memlekette.', 'Ailemle her gün konuşuyoruz ama onlara her şeyi anlatmıyorum.']],
  durusma: [['Olayın anlatımı', 'ne oldu, olay, anlatın, gün, saat, gördünüz', 'Olanları daha önce anlattım.', 'O akşam eve dönerken bağırış sesleri duydum, sonra koşarak uzaklaşan birini gördüm.'],
    ['Taraflarla ilişki', 'tanıyor musunuz, ilişki, akraba, komşu, arkadaş', 'Pek tanımam.', 'Sanığı mahalleden tanırım, birkaç kez selamlaşmışlığımız var.'],
    ['Beyanın tutarlılığı', 'ifade, karakol, daha önce, çelişki, emin misiniz', 'Ne gördüysem onu söylüyorum.', 'Karakoldaki ifademde saati yanlış söylemiş olabilirim, o gün çok heyecanlıydım.']],
  ofis: [['İş yükü', 'iş, proje, yük, yoğun, görev', 'Yoğunuz.', 'Son projeyle birlikte işler çok arttı.'],
    ['Ekip', 'ekip, arkadaş, iletişim, toplantı', 'Ekip iyi.', 'Ekiple aram iyi ama iletişimde sorunlar yaşıyoruz.'],
    ['Gelişim', 'gelişim, eğitim, kariyer, hedef', 'Bakacağız.', 'Kendimi geliştirmek istiyorum ama zaman bulamıyorum.']]
};

/* Metni cümlelere ve yan cümlelere ayırır */
function cumleler(t) {
  /* Unvan kısaltmalarından (Dr., Prof., Doç., Öğr., Gör., Arş., Uzm.) sonra cümle bölünmez */
  return String(t || '').replace(/\s+/g, ' ').split(/(?<!(?:^|\s)(?:Dr|Prof|Doç|Öğr|Gör|Arş|Uzm|Hem|Av|Müh|Sn)\.)(?<=[.!?;])\s+|\n+/).map(s => s.trim()).filter(Boolean);
}
function ortamBul(t) {
  let en = 'ev', ep = 0;
  for (const [k, o] of Object.entries(ORTAM)) {
    const p = o.sozcuk.reduce((a, w) => a + say(t, w), 0) * (o.agirlik || 1);
    if (p > ep) { ep = p; en = k; }
  }
  return ep ? en : 'bos';
}
/* Mekânın senaryoda açıkça geçtiği durumlar: "laboratuvarda", "polikliniğe", "atölyesinde", "danışma merkezine", "ev ziyaretinde" */
const ACIK_ORTAM = [['ameliyathane', /ameliyathane|ameliyat salonu|operating (room|theatre)|quirófano/], ['acil', /acil servis|acil müdahale odas|emergency (room|department)|urgencias/],
  ['hastaodasi', /hasta odas|hasta yatağında|patient'?s? room|hospital ward|habitación del paciente/], ['koridor', /hastane koridor|hospital corridor|pasillo del hospital/],
  ['bekleme', /bekleme salon|bekleme alan|waiting (room|area)|sala de espera/], ['eczane', /eczane|\bpharmacy\b|\bfarmacia\b/], ['laboratuvar', /laboratuvar|\blaborator(y|io)\b/],
  ['poliklinik', /poliklini[kğ]|muayene odas|outpatient clinic|consultorio/], ['atolye', /atölye/], ['gorusme', /danışma merkez|görüşme odas|psikolojik danışma|counsel+ing (room|cent(re|er))/],
  ['ev', /ev ziyaret|evinde|evine|home visit|visita domiciliaria/], ['amfi', /amfi|anfi|lecture hall|lecture theatre|auditorium|aula magna/], ['kutuphane', /kütüphane|\blibrary\b|\bbiblioteca\b/],
  ['yurt', /yurt odas|öğrenci yurd|dormitory|residencia (de estudiantes|universitaria)/], ['toplanti', /toplantı salon|toplantı odas|meeting room|conference room|sala de reuniones/],
  ['durusma', /duruşma|mahkeme salon|courtroom|sala de audiencias/], ['sinif', /derslik|classroom|\baula\b/],
  ['ofis', /ofis(te|in|e|i)(?![\p{L}])|makam odas|(başkan|müdür|dekan|rektör|yönetici|yürütücü|hoca)[\p{L}]* odas|\boffice\b|\boficina\b/u]];
/* Öğrencinin rolü senaryoda açıkça yazılmışsa o kullanılır: "etik kurul üyesi rolündeki öğrenci", "öğrenci sosyal hizmet uzmanı rolündedir" */
const ROL_SOZ = [/((?:[\p{L}'’]+\s+){0,3}[\p{L}'’]+)\s+rolündeki\s+(?:bir\s+)?(?:öğrenci|katılımcı|kullanıcı)/iu, /öğrenci(?:ler)?,?\s+((?:[\p{L}'’]+\s+){0,3}[\p{L}'’]+)\s+rol(?:ündedir|ündeler|ünü)/iu];
const rolMetni = metin => {
  for (const re of ROL_SOZ) {
    const m = re.exec(String(metin || ''));
    if (!m) continue;
    let w = m[1].trim().split(/\s+/);
    /* "Bu görüşmede sosyal hizmet uzmanı" → "sosyal hizmet uzmanı" */
    while (w.length > 1 && /^(bu|o|şu|ise|ve|bir|burada)$|[dt][ea]$/iu.test(w[0])) w = w.slice(1);
    const r = w.join(' ');
    return r.length > 2 ? r[0].toLocaleUpperCase('tr-TR') + r.slice(1) : null;
  }
  return null;
};
S.rolAcik = metin => { const t = kucuk(metin); const r = ROL_OZEL.find(([re]) => re.test(t)); return rolMetni(metin) || (r ? r[1] : null); };
/* Senaryoda açıkça adlandırılan mekânlar, metinde ilk geçtikleri sıraya göre */
S.ortamlarAcik = metin => {
  const t = kucuk(metin), l = [];
  for (const [k, re] of ACIK_ORTAM) { const m = re.exec(t); if (m && !l.some(x => x.k === k)) l.push({k, i: m.index}); }
  return l.sort((a, b) => a.i - b.i).map(x => x.k);
};
S.ortamAcik = metin => S.ortamlarAcik(metin)[0] || null;
function adlar(t) {
  const l = [];
  const re = /(?<![A-Za-zÇĞİÖŞÜçğıöşü])([A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,})(\s+(Bey|Hanım|Usta))?/g;
  let m;
  while ((m = re.exec(t))) {
    const ad = m[1];
    const bilinen = AD_K.includes(ad) || AD_E.includes(ad) || AD_HER.has(ad);
    if (bilinen || m[3]) l.push({ad: ad + (m[3] ? ' ' + m[3] : ''), yalin: ad, konum: m.index, cins: AD_K.includes(ad) ? 'kadin' : AD_E.includes(ad) && !AD_HER.has(ad) ? 'erkek' : (m[3] === 'Hanım' ? 'kadin' : m[3] === 'Bey' ? 'erkek' : null)});
  }
  return l;
}

/* Senaryoda öğrencinin öğreneceği yazılan maddeler: "Öğrenci A'yı, B'yi ve C'yi öğrenecektir" → [A, B, C]. Maddeler başlık biçiminde döner
   ("geciken kitaplar için uygulanan cezayı" → "Geciken kitaplar için uygulanan ceza"). */
const HEDEF_CUMLE = {tr: /^(.+?)\s+(?:öğren(?:ecek|meli|ir|iyor|mekte|mesi)[\p{L}]*|bilgi al(?:acak|malı|ır)[\p{L}]*)(?:\s+(?:gerek|bekle|iste)[\p{L}]*)?\s*[.;!]?$/iu,
  en: /^(?:.*?\b(?:students?|they|newcomer|participant)\b\s+)?(?:will|should|must|needs?\s+to|has\s+to|have\s+to|is\s+to)\s+(?:learn|find\s+out)\s+(?:about\s+)?(.+?)\s*[.;!]?$/i};
const yalinHal = x => {
  const m = /^(.*?)([\p{L}]+)$/u.exec(x);
  if (!m) return x;
  let w = m[2];
  if (/[^aeıioöuü][ıiuü]n[ıiuü]$/.test(w) || /[aeıioöuü]s[ıiuü]n[ıiuü]$/.test(w)) w = w.slice(0, -2);
  else if (/[aeıioöuü]y[ıiuü]$/.test(w)) w = w.slice(0, -2);
  else if (/ğ[ıiuü]$/.test(w)) w = w.slice(0, -2) + 'k';
  else if (/^.{2,}[^aeıioöuü][ıiuü]$/.test(w)) w = w.slice(0, -1).replace(/b$/, 'p').replace(/c$/, 'ç');
  return m[1] + w;
};
S.hedefler = (metin, dil = 'tr') => {
  const re = HEDEF_CUMLE[dil];
  if (!re) return [];
  const tr = dil === 'tr', l = [];
  for (const c of cumleler(metin)) {
    const m = re.exec(c);
    if (!m) continue;
    let g = m[1].trim();
    /* Özne ve görüşmeyi anlatan yan cümle maddelere girmez */
    if (tr) g = g.replace(/^(?:[\p{L}\s]{0,40}?(?:öğrenci(?:ler|si|leri)?|personel|katılımcı(?:lar)?|çalışan(?:lar)?|aday(?:lar)?))\s*[;:,]?\s+/iu, '').replace(/^.*?(?:görüşerek|konuşarak|sorarak|inceleyerek)\s+/iu, '').replace(/^(?:burada|bu görüşmede|görüşmede|ofiste|sonunda)\s+/iu, '');
    const son = tr ? /^(.*)\s+ve\s+(.+)$/iu : /^(.*?),?\s+and\s+(.+)$/i, belirtme = x => !tr || /[ıiuü]$/.test(x.trim());
    let p = g.split(/\s*,\s*/).filter(Boolean);
    const s = son.exec(p[p.length - 1] || '');
    if (s && belirtme(s[1]) && belirtme(s[2]) && s[2].trim().split(/\s+/).length > 1) p = p.slice(0, -1).concat([s[1], s[2]]);
    p = p.map(x => x.trim()).filter(x => x && belirtme(x) && x.split(/\s+/).length <= 14);
    p = tr ? p.map(x => { const s2 = son.exec(x); return s2 && belirtme(s2[1]) ? yalinHal(s2[1]) + ' ve ' + yalinHal(s2[2]) : yalinHal(x); }) : p.map(x => x.replace(/^and\s+/i, ''));
    for (const x of p) { const y = x[0].toLocaleUpperCase(tr ? 'tr-TR' : 'en-US') + x.slice(1); if (y.length > 5 && !l.includes(y)) l.push(y); }
  }
  return l.slice(0, 6);
};
/* Saklanan ya da ancak sorulunca anlatılan yan cümle: "Orhan Bey, belgelerini eksik verenlerin stajının sayılmadığını yalnızca doğru sorulursa söyler"
   → {baslik: 'Belgelerini eksik verenlerin stajının sayılmadığı'}. Başlık, cümlenin öznesi ve bağlaçları ayıklanarak kurulur. */
const YAN_CUMLE = /^(.*[\p{L}](?:[dt][ıiuü]ğ[ıiuü]|(?:ac|ec)ağ[ıi]|eceğ[ıi])n[ıiuü])\s+(.+)$/u;
const KOSULLU = /(^|\s)(yalnızca|sadece|ancak)?\s*(\p{L}+\s+){0,2}(sorulursa|sorulunca|sorulduğunda|sorulmadıkça|sorulmadan)(\s|$)/u;
function yanCumle(c, ad = '') {
  const ck = kucuk(c), m = YAN_CUMLE.exec(ck);
  if (!m) return '';
  let x = c.slice(0, m[1].length);
  const i = ad ? ck.lastIndexOf(kucuk(ad.split(' ')[0]), m[1].length) : -1;
  if (i >= 0) x = c.slice(i, m[1].length).replace(/^[^\s,]+(\s+(Bey|Hanım|Usta|Hoca)[\p{L}'’]*)?\s*,?\s*/u, '');
  x = x.replace(/^.*?,\s+(?=\S+\s+\S+\s+\S)/u, y => (/[dt][ıiuü]\s*,/u.test(y) ? '' : y)).replace(/^(ayrıca|ancak|fakat|ama|aslında|üstelik|ve|ise|da|de)\s+/iu, '').trim();
  const b = yalinHal(x);
  return b.split(/\s+/).length >= 2 && b.length <= 90 ? b[0].toLocaleUpperCase('tr-TR') + b.slice(1) : '';
}
/* Bir cümlede sıralanan bilgiler ayrı ayrı döner: "peşin ödeme yaptığını, parayı geç aldığını ve kira artışını sakladığını anlatmaktan çekinir" */
const YAN_AYIR = /((?:[dt][ıiuü]ğ[ıiuü]|(?:ac|ec)ağ[ıi]|eceğ[ıi])n[ıiuü])(?:\s*,\s*(?:ve\s+)?|\s+ve\s+)/u;
S.cumleler = cumleler;
S.sakliYan = metin => cumleler(metin).map(c => {
  const m = YAN_CUMLE.exec(kucuk(c));
  if (!m || !(KOSULLU.test(m[2]) || kelime(GIZLI).test(m[2]))) return null;
  const l = []; let x = c.slice(0, m[1].length), y;
  while ((y = YAN_AYIR.exec(x))) { l.push(x.slice(0, y.index + y[1].length)); x = x.slice(y.index + y[0].length); }
  l.push(x);
  return {cumle: c, basliklar: ad => l.map(z => yanCumle(z + ' .', ad)).filter(Boolean)};
}).filter(Boolean);
S.ayristir = metin => {
  const ham = String(metin || '').trim();
  const t = kucuk(ham);
  let ortam = ortamBul(t);
  let O = ORTAM[ortam] || {alan: '', rol: 'Uzman', jargon: '', acilis: 'Merhaba.'};
  let ogrRol = O.rol, alan = O.alan;
  let rolBelli = false;
  for (const [re, r, a, o] of ROL_OZEL) if (re.test(t)) { ogrRol = r; alan = a; rolBelli = true; if (o && ORTAM[o]) { ortam = o; O = ORTAM[o]; } break; }
  const rolYazili = rolMetni(ham);
  if (rolYazili) { ogrRol = rolYazili; rolBelli = true; }
  /* Mekân senaryoda açıkça adlandırılmışsa ("acil serviste", "kütüphanede") sözcük sayımının yerine o kullanılır */
  const acik = S.ortamAcik(ham);
  if (acik && acik !== ortam && VS.SABLONLAR && VS.SABLONLAR[acik]) {
    ortam = acik;
    if (ORTAM[acik]) { O = ORTAM[acik]; if (!rolBelli) { ogrRol = O.rol; alan = O.alan; } }
  }
  const cs = cumleler(ham), csk = cs.map(kucuk);
  /* Kişiler: rol sözcükleri ve adlar */
  const kisiler = [];
  const BAS = /^(okulda|evde|atölyede|fabrikada|polikliniğe|hastanede|ofiste|bir|bu|son|geçen|ayrıca|ancak|fakat|aslında)$/i;
  let ofset = 0;
  const VARLIK = /ile görüş|yanında|birlikte|eşliğinde|(de|da) var|(de|da) bulunu|katılı|refakat|başvur|getir|bekl(er|iyor|emekte|eyen)|gözet|yol göster|yatmakta|yatıyor/;
  cs.forEach((c, ci) => {
    const ck = csk[ci];
    for (const [govde, rol, cins, yas0] of KISI) {
      const re = kelime(govde);
      let m;
      while ((m = re.exec(ck))) {
        if (rol === 'Öğrenci' && /öğrenci(ler)?\s+(olarak|rolünde)|öğrencilerimiz|öğrencilerin|öğrenciler/.test(ck.slice(Math.max(0, m.index - 2), m.index + 30))) continue;
        if (rol === 'Öğrenci' && /(doktora|rolündeki)\s+$/.test(ck.slice(Math.max(0, m.index - 10), m.index))) continue;
        /* "araştırma görevlisi" ayrıca bir görevli değildir; "doktora öğrencisi araştırma görevlisi Burak" tek kişidir */
        if (rol === 'Görevli' && /araştırma\s+$/.test(ck.slice(Math.max(0, m.index - 11), m.index))) continue;
        if (rol === 'Doktora öğrencisi' && /^\s+araştırma görevlisi/.test(ck.slice(m.index + m[0].length))) continue;
        let k = kisiler.find(x => x.rol === rol);
        if (!k) { k = {rol, cinsiyet: cins, yas: yas0, yasBelli: false, ad: '', sahne: false, ilk: ofset + m.index, iyelik: true}; kisiler.push(k); }
        if (!/(sı|si|su|sü)(nın|nin|nun|nün|yla|yle|na|ne|nı|ni)?$/.test(m[0]) || /^(hasta|öğrenci|danışan|müşteri|teknisyen|usta|hemşire|öğretmen)/.test(m[0])) k.iyelik = false;
        const yasM = ck.slice(Math.max(0, m.index - 28), m.index + 40).match(/(\d{1,2})\s*yaş/);
        if (yasM && !k.yasBelli) { k.yas = +yasM[1]; k.yasBelli = true; }
        if (VARLIK.test(ck)) k.sahne = true;
        /* rol sözcüğünden hemen sonra gelen büyük harfli sözcük ad kabul edilir: "teknisyen Hakan" */
        const sonra = c.slice(m.index + m[0].length).match(/^\s+([A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,})(\s+(Bey|Hanım|Usta))?/);
        if (sonra && !k.ad && !BAS.test(sonra[1])) { k.ad = sonra[1] + (sonra[3] ? ' ' + sonra[3] : ''); if (!k.cinsiyet) k.cinsiyet = AD_K.includes(sonra[1]) || sonra[3] === 'Hanım' ? 'kadin' : (AD_E.includes(sonra[1]) || sonra[3] ? 'erkek' : null); }
      }
    }
    ofset += c.length + 1;
  });
  /* Bilinen adlar ve Bey/Hanım/Usta ekli adlar: aynı cümledeki en yakın role bağlanır */
  const adListe = adlar(ham).filter(a => !kisiler.some(k => k.ad && k.ad.split(' ')[0] === a.yalin));
  let ofs2 = 0;
  cs.forEach((c, ci) => {
    const ck = csk[ci];
    for (const a of adListe) {
      if (a.konum < ofs2 || a.konum >= ofs2 + c.length) continue;
      let en = null, ed = 1e9;
      for (const k of kisiler) {
        if (k.ad) continue;
        for (const [govde, rol] of KISI) {
          if (rol !== k.rol) continue;
          const re = kelime(govde); let m;
          while ((m = re.exec(ck))) { const d = Math.abs(m.index - (a.konum - ofs2)); if (d < ed) { ed = d; en = k; } }
        }
      }
      if (en && ed < 40) { en.ad = a.ad; if (a.cins && !en.cinsiyet) en.cinsiyet = a.cins; en.iyelik = false; }
      else if (!kisiler.some(k => k.ad === a.ad)) {
        const yasM = ck.slice(Math.max(0, a.konum - ofs2 - 28), a.konum - ofs2 + 40).match(/(\d{1,2})\s*yaş/);
        const [vr, vy] = ORTAM_KISI[ortam] || ORTAM_KISI.bos;
        kisiler.push({rol: vr, cinsiyet: a.cins, yas: yasM ? +yasM[1] : vy, yasBelli: !!yasM, ad: a.ad, sahne: false, ilk: a.konum, iyelik: false, tahmini: true});
      }
    }
    ofs2 += c.length + 1;
  });
  /* Akrabalık eşgönderimi: hasta varken "babası/annesi" ayrı kişi sayılmaz */
  const hasta = kisiler.find(k => k.rol === 'Hasta' || k.rol === 'Danışan' || k.rol === 'Öğrenci');
  if (hasta) {
    for (const r of ['Baba', 'Anne']) {
      const i2 = kisiler.findIndex(k => k.rol === r && !k.ad && k.iyelik);
      if (i2 >= 0 && kisiler.some(k => k.rol === 'Kızı' || k.rol === 'Oğlu')) {
        if (!hasta.cinsiyet) hasta.cinsiyet = r === 'Baba' ? 'erkek' : 'kadin';
        kisiler.splice(i2, 1);
      }
    }
  }
  if (!kisiler.length) { const [vr, vy] = ORTAM_KISI[ortam] || ORTAM_KISI.bos; kisiler.push({rol: vr, cinsiyet: null, yas: vy, ad: '', sahne: true, ilk: 0}); }
  kisiler.sort((a, b) => a.ilk - b.ilk);
  kisiler[0].sahne = true;
  /* "Çocuk" sözcüğü var olan oğul ya da kız karakterine bağlanır */
  const cocuk = kisiler.findIndex(k => k.rol === 'Çocuk' && !k.ad);
  const evlat = kisiler.find(k => k.rol === 'Oğlu' || k.rol === 'Kızı');
  if (cocuk >= 0 && evlat) { evlat.ek = 'çocuk|çocuğu|çocukla|çocuğun|çocuğa'; kisiler.splice(cocuk, 1); }
  /* Gizli bilgilerin sahibi: işaret sözcüğünün geçtiği yan cümlenin öznesi; özne yoksa konuşmanın konusu olan kişi */
  const fiilVar = c => /(yor|yorlar|dı|di|du|dü|tı|ti|tu|tü|mış|miş|muş|müş|acak|ecek|maz|mez|dir|dır)([\s.,;!?]|$)/.test(c);
  /* Çıkma durumundaki kişi özne değildir: "eşi Cemal Bey'den gizlemektedir" cümlesinde bilgiyi gizleyen eş değildir */
  const cikma = (q, i) => /^[^\s,.;]*(?:(?:\s+[^\s,.;]+)?\s+(?:bey|hanım))?['’]?(?:den|dan|ten|tan)(?=[\s.,;!?]|$)/.test(q.slice(i));
  const anilan = (q, enBas) => {
    let en = null, ei = enBas ? 13 : -1;
    for (const k of kisiler) {
      const govdeler = KISI.filter(x => x[1] === k.rol).map(x => x[0]).concat(k.ek ? [k.ek] : []);
      for (const g of govdeler) {
        const re = kelime(g); let m;
        while ((m = re.exec(q))) {
          if (k.iyelik && /(sı|si|su|sü)(nın|nin|nun|nün)$/.test(m[0]) || cikma(q, m.index)) continue;
          if (enBas ? m.index < ei : m.index > ei) { ei = m.index; en = k; }
        }
      }
      if (k.ad) { const re = kelime(kucuk(k.ad.split(' ')[0])); let m; while ((m = re.exec(q))) if (!cikma(q, m.index) && (enBas ? m.index < ei : m.index > ei)) { ei = m.index; en = k; } }
    }
    return en;
  };
  const temizle = q => q.replace(/^(ayrıca|ancak|fakat|ama|aslında|üstelik|bu arada|ve|evde|okulda|işte|sınıfta)\s+/g, '').replace(/^(ayrıca|ancak|fakat|ama|aslında|evde|okulda)\s+/g, '');
  const ozne = q => { q = temizle(q.trim()); return fiilVar(q) ? anilan(q, true) : (anilan(q, false) || anilan(q, true)); };
  const sahibiBul = (ck, onceki) => {
    const parca = ck.split(/\s*,\s*/);
    const ci = parca.findIndex(p => kelime(GIZLI).test(p) || BILIYOR.test(p));
    if (ci >= 0) {
      const s1 = ozne(parca[ci]); if (s1) return s1;
      if (ci > 0 && !fiilVar(parca[ci - 1])) { const s2 = ozne(parca[ci - 1]); if (s2) return s2; }
    }
    return onceki || ozne(ck) || kisiler[0];
  };
  const yakinAd = (ck, sahip) => { for (const [g, ad] of YAKIN) { const m = ck.match(kelime1(g)); if (m && !KISI.some(x => x[1] === sahip.rol && kelime1(x[0]).test(m[0]))) return ad; } return null; };
  const bilgiler = [], adSoz = new Set(kisiler.flatMap(k => kucuk(k.ad || '').split(' ')).concat(['hanım', 'hanımın', 'beyin']));
  let sonSahip = null;
  csk.forEach((ck, ci) => {
    const gizliMi = kelime(GIZLI).test(ck) || BILIYOR.test(ck);
    if (!gizliMi) { const o = ozne(ck.split(/\s*,\s*/)[0]); if (o) sonSahip = o; return; }
    const sahip = sahibiBul(ck, sonSahip);
    sonSahip = sahip;
    const baskasi = GENITIF.test(ck) && BILIYOR.test(ck) ? yakinAd(ck, sahip) : null;
    const parcalar = ck.split(/\s*,?\s*(?:çünkü|zira|bu yüzden|bu nedenle|ayrıca)\s*/);
    parcalar.forEach((p, pi) => {
      const tur = FAKT.find(f => f.k.some(w => kelime(w).test(p)) && (!f.ek || f.ek.some(w => kelime(w).test(p))));
      const derin = pi > 0 || /asla|kesinlikle|çok utan|hiç kimseye/.test(p);
      if (tur && bilgiler.some(b => b.tur === tur.id && b.sahip === sahip)) return;
      if (tur) {
        sahip.sahne = true;
        const acilis = baskasi ? (UCUNCU[tur.id] || '{X} hakkında size söylemem gereken bir şey var.').replace('{X}', baskasi) : tur.cumle;
        bilgiler.push({tur: tur.id, ornek: ORNEK_SORU[tur.id] || '', sahip, baslik: baskasi ? (UCUNCU_AD[baskasi] || baskasi) + ': ' + kucuk(tur.baslik) : tur.baslik, acilis, devam: baskasi ? '' : tur.devam, anahtar: tur.anahtar, esik: derin ? 65 : 55, ipucuTip: tur.ipucu, kaynak: cs[ci]});
      } else if (pi === 0) {
        const icerik = p.replace(kelime(GIZLI), ' ').replace(/\s+/g, ' ').trim();
        const sozcukler = icerik.split(/[^a-zçğıöşüâîû]+/).filter(w => w.length >= 4 && !/^(ancak|fakat|ama|çünkü|bunu|şunu|onun|onunla|kendi|daha|olan|olarak|gibi|için|kadar|sonra|önce|hasta|hastanın|annesi|babası|eşi|kızı|oğlu|biliyor)$/.test(w) && !adSoz.has(w));
        if (sozcukler.length < 2) return;
        sahip.sahne = true;
        bilgiler.push({tur: 'diger', sahip, baslik: yanCumle(cs[ci], sahip.ad) || ilkBuyuk(sozcukler.slice(0, 5).join(' ')), acilis: '', devam: '', anahtar: [...new Set(sozcukler.map(w => w.slice(0, 6)))].slice(0, 6).join(', '), esik: derin ? 65 : 55, ipucuTip: null, kaynak: cs[ci], eksik: true});
      }
    });
  });
  /* Senaryoda rolüyle ve adıyla anılan kişiler de sahneye önerilir ("eşi Cemal Bey"); yaşamını yitirdiği ya da başka yerde olduğu belirtilenler dışında kalır */
  const YOK = /vefat|ölüm|ölen|öldü|ölmüş|merhum|rahmetli|hayatını kaybe|yaşamını yitir|(yurt|şehir) dışında|boşan/;
  for (const k of kisiler) if (!k.sahne && k.ad && !k.tahmini) { const re = kelime1(kucuk(k.ad.split(' ')[0])), l = csk.filter(c => re.test(c)); if (l.length && !l.some(c => YOK.test(c))) k.sahne = true; }
  const sahne = kisiler.filter(k => k.sahne).slice(0, 4);
  bilgiler.forEach(b => { if (!sahne.includes(b.sahip)) b.sahip = sahne[0]; });
  /* Ad, cinsiyet ve yaş tamamlama */
  const kullanilan = new Set(sahne.filter(k => k.ad).map(k => k.ad.split(' ')[0]));
  const ebeveyn = sahne.find(k => k.yasBelli && k.yas >= 40 && !/Kızı|Oğlu|Kardeşi/.test(k.rol));
  sahne.forEach((k, i) => {
    if (/Kızı|Oğlu/.test(k.rol) && !k.yasBelli && ebeveyn) k.yas = Math.max(8, ebeveyn.yas - 27);
    if (!k.cinsiyet) k.cinsiyet = i % 2 ? 'erkek' : 'kadin';
    if (!k.ad) {
      const l = (k.yas < 25 ? (k.cinsiyet === 'kadin' ? GENC_K : GENC_E) : (k.cinsiyet === 'kadin' ? AD_K : AD_E)).filter(a => !kullanilan.has(a) && !AD_HER.has(a));
      const a = l[Math.floor(Math.random() * Math.min(l.length, 30))] || 'Ayşe';
      k.ad = k.yas >= 35 ? a + (k.cinsiyet === 'kadin' ? ' Hanım' : ' Bey') : a;
    }
    kullanilan.add(k.ad.split(' ')[0]);
    k.uslup = k.yas < 18 ? 'genc' : 'yetiskin';
  });
  /* Brifing: gizli bilgi içermeyen cümlelerden */
  const acikCumleler = cs.filter((c, i) => !kelime(GIZLI).test(csk[i]) && !FAKT.some(f => f.k.some(w => kelime(w).test(csk[i])))), acikCumle = acikCumleler.slice(0, 2);
  const veListe = l => (l.length > 2 ? l.slice(0, -1).join(', ') + ' ve ' + l[l.length - 1] : l.join(' ve '));
  const adlarMetin = veListe(sahne.map(k => k.ad + (k.rol && !/Danışan/.test(k.rol) ? ' (' + kucuk(k.rol) + ')' : '')));
  S.adlarMetin = adlarMetin;
  const brifing = (acikCumle.join(' ') + ' ').trim() + (acikCumle.length ? ' ' : '') + adlarMetin + ' ile görüşerek durumu anlamaya çalışınız. Görüşmeden önce ortamı inceleyiniz ve ipuçlarını gözden kaçırmayınız.';
  const BASLIK = {poliklinik: 'Poliklinikte görüşme', sinif: 'Derslikte görüşme', atolye: 'Atölyede görüşme', ev: 'Ev ziyareti', ofis: 'İş yerinde görüşme', laboratuvar: 'Laboratuvarda görüşme', gorusme: 'Danışma görüşmesi', bos: 'Görüşme', ameliyathane: 'Ameliyathanede görüşme', hastaodasi: 'Hasta odasında görüşme', acil: 'Acil serviste görüşme', koridor: 'Hastane koridorunda görüşme', bekleme: 'Bekleme salonunda görüşme', eczane: 'Eczanede görüşme', amfi: 'Amfide görüşme', kutuphane: 'Kütüphanede görüşme', yurt: 'Yurt odasında görüşme', toplanti: 'Toplantı salonunda görüşme', durusma: 'Duruşma salonunda görüşme'};
  const adOn = BASLIK[ortam] || 'Görüşme', ad = adOn + ': ' + veListe(sahne.map(k => kucuk(k.rol)));
  return {ortam, alan, ogrRol, jargon: O.jargon, acilis: O.acilis, ad, brifing, karakterler: sahne, bilgiler, konular: (KONU[ortam] || KONU.ev), metin: ham, acikCumleler, adOn};
};

/* Taslağı olaya dönüştürür */
const YUVA = {
  laboratuvar: [[7, 7, 3, 'ayakta'], [12, 3, 3, 'ayakta'], [4, 8, 0, 'ayakta'], [10, 8, 2, 'oturuyor']],
  gorusme: [[7, 3, 3, 'oturuyor'], [3, 3, 1, 'oturuyor'], [6, 6, 0, 'ayakta'], [8, 5, 3, 'ayakta']],
  ev: [[3, 2, 2, 'oturuyor'], [9, 8, 3, 'ayakta'], [11, 5, 2, 'oturuyor'], [11, 8, 0, 'oturuyor']],
  poliklinik: [[6, 4, 0, 'oturuyor'], [8, 4, 0, 'oturuyor'], [4, 6, 1, 'ayakta'], [9, 7, 3, 'ayakta']],
  sinif: [[8, 12, 0, 'oturuyor'], [3, 9, 0, 'oturuyor'], [13, 6, 0, 'oturuyor'], [14, 4, 3, 'ayakta']],
  atolye: [[11, 7, 3, 'ayakta'], [8, 9, 0, 'ayakta'], [4, 10, 1, 'ayakta'], [15, 10, 3, 'ayakta']],
  ofis: [[5, 6, 0, 'oturuyor'], [7, 6, 0, 'oturuyor'], [6, 2, 2, 'oturuyor'], [3, 7, 1, 'ayakta']],
  ameliyathane: [[6, 7, 0, 'ayakta'], [9, 4, 3, 'ayakta'], [3, 6, 1, 'ayakta'], [9, 7, 3, 'ayakta']],
  hastaodasi: [[4, 2, 0, 'yatiyor'], [2, 3, 1, 'oturuyor'], [10, 2, 0, 'yatiyor'], [6, 7, 3, 'ayakta']],
  acil: [[4, 2, 0, 'yatiyor'], [6, 3, 3, 'ayakta'], [11, 2, 0, 'yatiyor'], [8, 6, 3, 'ayakta']],
  koridor: [[8, 4, 3, 'ayakta'], [7, 7, 0, 'oturuyor'], [24, 7, 0, 'ayakta'], [14, 2, 2, 'yatiyor']],
  bekleme: [[9, 11, 3, 'ayakta'], [13, 14, 0, 'ayakta'], [9, 8, 0, 'oturuyor'], [6, 5, 0, 'oturuyor']],
  eczane: [[5, 6, 0, 'ayakta'], [10, 3, 2, 'ayakta'], [14, 7, 3, 'oturuyor'], [4, 8, 1, 'ayakta']],
  amfi: [[10, 12, 0, 'oturuyor'], [12, 6, 2, 'ayakta'], [18, 15, 0, 'oturuyor'], [13, 13, 3, 'ayakta']],
  kutuphane: [[11, 12, 0, 'oturuyor'], [3, 8, 2, 'ayakta'], [14, 9, 2, 'oturuyor'], [7, 7, 3, 'ayakta']],
  yurt: [[2, 3, 1, 'oturuyor'], [5, 8, 0, 'ayakta'], [7, 3, 3, 'oturuyor'], [4, 7, 2, 'ayakta']],
  toplanti: [[8, 3, 2, 'oturuyor'], [10, 7, 0, 'oturuyor'], [12, 5, 3, 'oturuyor'], [6, 3, 2, 'oturuyor']],
  durusma: [[10, 1, 2, 'oturuyor'], [9, 8, 0, 'ayakta'], [3, 1, 2, 'oturuyor'], [17, 10, 0, 'oturuyor']],
  bos: [[7, 5, 3, 'ayakta'], [9, 6, 3, 'ayakta'], [7, 7, 3, 'ayakta'], [9, 4, 3, 'ayakta']]
};
/* Karakterlerin yerleri: hasta rolündeki karakterler şablonun yatak yuvalarına, edilgen etmenler boş kalan yatak ya da sedyeye,
   diğerleri ayakta ya da oturan yuvalara yerleşir. Dönen dizi kisiler dizisiyle aynı sıradadır: [x, y, yön, duruş] */
const YATAK_RE = /ameliyatmasasi|yatak|muayene|sedye/;
const hastaMi = k => { const r = kucuk(k.rol || ''); return /(^|[^a-zçğıöşü])(hasta|patient|paciente|yaralı|kazazede)([^a-zçğıöşü]|$)/.test(r) && !/yakın|refakat|bakıcı|relative|familiar|acompañante|caregiver/.test(r); };
S.yuvaAta = (v, kisiler, yuva) => {
  const ustunde = (s, n) => { const [fw, fd] = VS.ayak(n); return s[0] >= n.x && s[0] < n.x + fw && s[1] >= n.y && s[1] < n.y + fd; };
  const yataklar = v.nesneler.filter(n => YATAK_RE.test(n.tip)), dolu = new Set();
  const yatan = yuva.filter(s => s[3] === 'yatiyor'), diger = yuva.filter(s => s[3] !== 'yatiyor');
  const sonuc = new Array(kisiler.length).fill(null);
  let yi = 0;
  kisiler.forEach((k, i) => {
    if (k.etmen === 'edilgen' || !hastaMi(k) || yi >= yatan.length) return;
    const s = yatan[yi++];
    sonuc[i] = s.slice();
    const b = yataklar.find(n => ustunde(s, n));
    if (b) dolu.add(b);
  });
  kisiler.forEach((k, i) => {
    if (sonuc[i] || k.etmen !== 'edilgen') return;
    const b = yataklar.find(n => !dolu.has(n));
    if (!b) { sonuc[i] = [4, 4, 0, 'yatiyor']; return; }
    dolu.add(b);
    const [fw, fd] = VS.ayak(b);
    sonuc[i] = [b.x + Math.floor(fw / 2), b.y + Math.floor(fd / 2), 0, 'yatiyor'];
  });
  const l = diger.length ? diger : yuva;
  let di = 0;
  kisiler.forEach((k, i) => { if (!sonuc[i]) sonuc[i] = l.length ? l[di++ % l.length].slice() : [1, 1, 2, 'ayakta']; });
  return sonuc;
};
S.hastaMi = hastaMi;
function ipucuYeri(v, sahip, kucukMu) {
  const dolu = new Set();
  for (const n of v.nesneler) { if (!VS.tur(n.tip).kucuk) continue; const [fw, fd] = VS.ayak(n); for (let i = 0; i < fw; i++) for (let j = 0; j < fd; j++) dolu.add((n.x + i) + ',' + (n.y + j)); }
  const aday = [];
  if (kucukMu) for (const n of v.nesneler) {
    const k = VS.tur(n.tip);
    if (!k.yuzey || k.oturak || k.kucuk) continue;
    const [fw, fd] = VS.ayak(n);
    for (let i = 0; i < fw; i++) for (let j = 0; j < fd; j++) aday.push([n.x + i, n.y + j]);
  }
  if (!aday.length) {
    const engel = new Set();
    for (const n of v.nesneler) { const k = VS.tur(n.tip); if (!k.engel || k.kucuk) continue; const [fw, fd] = VS.ayak(n); for (let i = 0; i < fw; i++) for (let j = 0; j < fd; j++) engel.add((n.x + i) + ',' + (n.y + j)); }
    for (let y = 1; y < v.oda.h - 1; y++) for (let x = 1; x < v.oda.w - 1; x++) if ((v.oda.duvar[y] || '')[x] !== '1' && !engel.has(x + ',' + y)) aday.push([x, y]);
  }
  const kisiler = new Set(v.karakterler.map(c => c.x + ',' + c.y));
  const uygun = aday.filter(([x, y]) => !dolu.has(x + ',' + y) && !kisiler.has(x + ',' + y));
  const sx = sahip ? sahip.x : v.oda.w / 2, sy = sahip ? sahip.y : v.oda.h / 2;
  uygun.sort((a, b) => Math.hypot(a[0] - sx, a[1] - sy) - Math.hypot(b[0] - sx, b[1] - sy));
  return uygun[0] || null;
}
S.uygula = d => {
  const sablon = VS.SABLONLAR[d.ortam] ? d.ortam : 'bos';
  const v = VS.bosVaka(sablon);
  v.meta = Object.assign(v.meta, {ad: d.ad || 'Yeni senaryo', alan: d.alan, ogrenciRolu: d.ogrRol, brifing: d.brifing, jargon: d.jargon, sureDk: 15, kaynakMetin: d.metin, dil: 'tr'});
  const yuva = YUVA[sablon] || YUVA.bos;
  const kalan = d.karakterler.filter(k => !k.atla);
  if (!kalan.length) kalan.push(d.karakterler[0]);
  const yerler = S.yuvaAta(v, kalan.map(k => ({rol: k.rolMetin || k.rol, etmen: k.etmen || 'muhatap'})), yuva);
  kalan.forEach((k, i) => {
    const [x, y, rot, durus] = yerler[i];
    const c = VS.yeniKarakter({id: 'k' + (i + 1), ad: k.ad, rol: k.rolMetin || (k.rol + (k.yasBelli ? ', ' + k.yas + ' yaşında' : '')), yas: k.yas, uslup: k.uslup || (k.yas < 18 ? 'genc' : 'yetiskin'), x, y, rot, durus,
      ses: k.cinsiyet === 'kadin' ? (k.yas < 25 ? 'airy' : 'glassy') : (k.yas < 25 ? 'airy' : 'rounded'), beden: {cinsiyet: k.cinsiyet, kilo: 0, kas: 0, boy: 0},
      kisilik: {guven: 40, gerginlik: 38, hassasiyet: 1.1, savunma: 1.1}, acilis: k.acilis || d.acilis});
    c.konular = (k.konular || d.konular).map((t, j) => Array.isArray(t) ? {id: 't' + (i * 10 + j + 1), ad: t[0], anahtar: t[1], temkinli: k.uslup === 'genc' ? t[2] : t[2], acik: t[3]} : Object.assign({id: 't' + (i * 10 + j + 1)}, t));
    k._c = c;
    v.karakterler.push(c);
  });
  let bi = 0;
  for (const b of d.bilgiler) {
    if (b.atla) continue;
    const k = kalan.includes(b.sahip) ? b.sahip : kalan[0];
    if (!k || !k._c) continue;
    const c = k._c;
    const bilgi = {id: 'b' + (++bi), baslik: b.baslik, anahtar: b.anahtar, esik: b.esik, acilis: b.acilis || 'Aslında bununla ilgili size söylemediğim bir şey var.',
      ornek: b.ornek || '', kacamak: b.kacamak || (c.uslup === 'genc' ? 'Bilmem... Bir şey yok.' : 'Bu konuda söylenecek pek bir şey yok.'), ima: b.ima || (c.uslup === 'genc' ? 'Bazı şeyler pek iyi gitmiyor aslında.' : 'Her şey göründüğü gibi değil aslında.'), devam: b.devam || '', ipucu: [], kendiliginden: false};
    if (b.ipucuTip && IPUCU[b.ipucuTip] && VS.KATALOG[b.ipucuTip]) {
      const yer = ipucuYeri(v, c, !!VS.KATALOG[b.ipucuTip].kucuk);
      if (yer) {
        const id = 'n_ip' + bi;
        v.nesneler.push({id, tip: b.ipucuTip, x: yer[0], y: yer[1], rot: 0, olcek: 1, ipucu: {acik: true, baslik: IPUCU[b.ipucuTip][0], aciklama: IPUCU[b.ipucuTip][1], anahtar: b.anahtar, gorsel: null}});
        bilgi.ipucu.push(id);
      }
    }
    c.bilgiler.push(bilgi);
  }
  d.karakterler.forEach(k => { delete k._c; });
  return v;
};

if (!KONU.ameliyathane && KONU.poliklinik) KONU.ameliyathane = KONU.poliklinik;
/* Kendi konu kalıbı olmayan ortamlar en yakın ortamın kalıplarını kullanır */
for (const [k, b] of [['koridor', 'poliklinik'], ['amfi', 'sinif'], ['toplanti', 'ofis']]) if (!KONU[k] && KONU[b]) KONU[k] = KONU[b];
S.IPUCU = IPUCU; S.KONU = KONU; S.ORTAM = ORTAM; S.YUVA = YUVA; S.ORNEK_SORU = ORNEK_SORU; S.ipucuYeri = ipucuYeri; S.AD_K = AD_K; S.AD_E = AD_E; S.GENC_K = GENC_K; S.GENC_E = GENC_E;
S.ac = () => VS.hazirla.yeniAc();
}
