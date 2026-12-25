/* ODAK: ekran rehberleri. Oturum açmış kullanıcılara her görünümde ve panel bölümünde adım adım bir rehber gösterilir.
   Rehber bir oturumda her ekran için bir kez kendiliğinden açılır; "Bu rehberi bir daha gösterme" işaretlenirse o ekranda
   kendiliğinden açılmaz. Üst çubuktaki rehber düğmesi açık ekranın rehberini her zaman yeniden açar.
   Metinler Türkçe yazılır ve arayüz dilinde gösterilir; T() yalnızca çeviri anahtarlarını işaretler. */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const T = s => s;
const t = (s, p) => (VS.t ? VS.t(s, p) : s);
const S = () => VS.sunucu || {};
const ogretim = () => !!(VS.st && VS.st.studyo) || (S().ben && S().ben.rol !== 'ogrenci');
const yonetici = () => !!(S().ben && S().ben.rol === 'yonetici');

/* Adım: [hedef seçiciler (ilk görünen kullanılır; boşsa ortada), başlık, metin, koşul] */
const R = {
  ana: {ad: T('Başlangıç'), adimlar: [
    ['', T('Başlangıç ekranı'), T('ODAK\'ta her çalışma bu ekrandan başlar. Bu rehber ekranın bölümlerini sırasıyla tanıtır. Rehberi istediğiniz an kapatabilir, üst çubuktaki rehber düğmesiyle yeniden açabilirsiniz.')],
    ['.modlar, #alt-nav', T('Görünümler'), T('YZ işareti taşıyan Hazırla görünümü, yapay zekâ desteğiyle senaryodan olay taslağı çıkarır. Tasarla görünümünde ortam, nesneler ve karakterler elle kurulur ve düzenlenir; bu görünüm yapay zekâ olmadan da kullanılır. Oyna görünümünde olayı öğrenci gibi denersiniz; Rapor görünümü denemenin sonucunu gösterir. Son sekme panele açılır; olaylarınız, dersleriniz ve kütüphaneler bu paneldedir.')],
    ['.yollar', T('Yeni olayın iki yolu'), T('Senaryodan hazırla seçeneğinde olayı birkaç cümleyle anlatırsınız; dil modeli sahneyi, karakterleri ve diyalogları önerir ve her öğe sizin onayınızla olaya girer. Boş olaydan başla seçeneğinde yapay zekâ kullanılmaz: olayın adını, türünü ve başlangıç ortamını seçer, karakterleri ve diyalogları kendiniz yazarsınız.')],
    ['.gs-dugmeler', T('Diğer seçenekler'), T('Tasarıma devam et düğmesi, üzerinde çalıştığınız bir olay varsa kaldığınız yeri açar. Örnek olaylar düğmesi sayfayı hazır olaylara taşır. Fotoğraftan ortam düğmesi bir mekânın fotoğrafından ortam taslağı hazırlar. Olay dosyası aç düğmesi daha önce kaydettiğiniz dosyayı yükler.')],
    ['section[aria-labelledby="ana-calisma"]', T('Üzerinde çalışılan olay'), T('Kaydedilmemiş bir olayınız varsa bu bölümde görünür. Tasarıma devam et düğmesiyle kaldığınız yerden sürdürebilir, Oyna düğmesiyle olayı hemen deneyebilirsiniz. Taslak bu tarayıcıda saklanmaktadır.'), 'varsa'],
    ['#ana-ornek-bolum', T('Örnek olaylar'), T('Örnekler on dilde hazırlanmıştır ve önce arayüz dilindeki örnekler listelenir. Dil ve alan süzgeçleriyle başka örneklere geçebilirsiniz. Bir örneğe tıkladığınızda temel tanımları açılır; örneği tasarımda açabilir ya da doğrudan oynayabilirsiniz.')],
    ['#b-dosya', T('Dosya menüsü'), T('Olayın dosyaya kaydedilmesi, dosyadan açılması, dışa aktarılması ve yayımlanması bu menüdedir. Dışa aktarma penceresi öğrenci dosyası, SCORM paketi ve web paketi gibi seçenekler sunar.')],
    ['#b-dil', T('Arayüz dili'), T('Arayüz on dilde kullanılabilir. İlk ziyarette arayüz tarayıcınızın diliyle, bu dil desteklenmiyorsa İngilizceyle açılır. Türkçe ve İngilizce ilk sekmede, diğer diller açılan pencerenin Diğer diller sekmesindedir. Seçtiğiniz dil bu tarayıcıda saklanır.')],
    ['#b-hesap', T('Hesap menüsü'), T('Hesap menüsünden Hesabım bölümüne ve panele ulaşabilir, oturumunuzu kapatabilirsiniz.')],
    ['#b-rehber', T('Ekran rehberleri'), T('Her görünümün ve panel bölümünün kendi rehberi vardır. Kapattığınız bir rehberi bu düğmeyle yeniden açabilirsiniz. Bir rehberde "Bu rehberi bir daha gösterme" kutusunu işaretlerseniz o rehber kendiliğinden açılmaz.')]
  ]},
  hazirla: {once: () => { const a = $('.hz-ayar'); if (!a || a.open) return null; a.open = true; return () => { const b = $('.hz-ayar'); if (b) b.open = false; }; }, ad: T('Hazırla'), adimlar: [
    ['', T('Senaryodan olay hazırlama'), T('Hazırla görünümü dört adımdan oluşur: Senaryo, taslak onayı, diyaloglar ve deneme. Dil modeli her adımda öneri getirir; olaya yalnızca sizin onayladığınız ya da düzelttiğiniz öğeler girer.')],
    ['.hz-yan-yol', T('Yapay zekâ olmadan ilerleme'), T('Dil modeli kullanmak istemezseniz Boş olaydan başla düğmesiyle ortamı seçip Tasarla görünümüne geçebilirsiniz. Orada kurduğunuz olay da aynı biçimde oynatılır, kaydedilir ve paylaşılır.'), 'varsa'],
    ['.hz-gorunum', T('Yeni olay ve açık olay'), T('Bir olay açıkken bu seçenekle senaryodan yeni olay hazırlama ile açık olayın bütün ayrıntılarını gösteren görünüm arasında geçebilirsiniz.'), 'varsa'],
    ['.adimlar', T('Adımlar'), T('Bu şerit hangi adımda olduğunuzu gösterir. Tamamladığınız adımlara geri dönüp değişiklik yapabilirsiniz.')],
    ['.hz-tur', T('Olay türü'), T('Olay türü; ders, danışmanlık, oryantasyon ve kurum içi eğitim gibi kullanım amacını belirler. Türe göre öğrencinin olaya bir uzman olarak mı yoksa kendisi olarak mı katılacağı ve raporda hangi bölümlerin yer alacağı değişir.')],
    ['#hz-metin', T('Senaryo metni'), T('Olayı birkaç cümleyle anlatınız. Ortamı, kişileri ve yaşlarını, karakterlerin söylemekten kaçındığı bilgileri ve bunun nedenlerini yazmanız yeterlidir. Danışmanlık ve oryantasyonda öğrencinin öğreneceği konuları tek cümlede sıralayınız; her konu ayrı bir bilgi, oryantasyonda ayrı bir görev olur. Örnek senaryo düğmeleri hazır bir metni bu alana yerleştirir.')],
    ['.hz-ayar > summary', T('Diğer ayarlar'), T('Ortam, zorluk, süre, öğretim yaklaşımı, dil ve kullanım biçimi bu bölümdedir. Bölüm kapalıyken geçerli değerler başlığın yanında görünür; değiştirmezseniz bu değerler kullanılır.')],
    ['[data-g="ortam"]', T('Ortam, zorluk ve süre'), T('Ortam senaryodan belirlenebilir ya da listeden seçilebilir. Zorluk, karakterlerin başlangıç güvenini ve gizli bilgilerin açılma eşiğini belirler. Süre, öğrenciye gösterilen görüşme süresidir.')],
    ['[data-hz="foto"]', T('Fotoğraftan ortam'), T('Bir mekânın fotoğrafını yüklerseniz oda türü, yaklaşık boyutlar ve nesneler fotoğraftan çıkarılır. Her öğeyi onaylayarak ortama eklersiniz; fotoğraf saklanmaz.')],
    ['[data-g="yaklasim"]', T('Pedagojik yaklaşım'), T('Bir öğretim yaklaşımı seçerseniz dil modeli taslağı o yaklaşımın adımlarına uygun biçimde hazırlar. Yaklaşımı daha sonra Tasarla görünümündeki Olay sekmesinden de ekleyebilirsiniz.'), 'varsa'],
    ['.hz-olcut', T('Değerlendirme ölçütleri'), T('Olayda hangi becerileri değerlendirmek istediğinizi işaretleyebilirsiniz. Karakterlerin göstergeleri seçtiğiniz ölçütlere ve öğretim yaklaşımına uygun olarak önerilir.'), 'varsa'],
    ['[data-g="dil"]', T('Olayın dili'), T('Senaryoyu Türkçe yazabilirsiniz. Karakter konuşmaları, brifing ve anahtar sözcükler seçtiğiniz olay dilinde üretilir; öğrenci olayı ve raporunu bu dilde görür.')],
    ['.hz-kullanim', T('Kullanım biçimi'), T('Olayın masaüstünde, telefon ve tablette ya da sanal gerçeklik gözlüğünde kullanılacağını seçiniz. Sanal gerçeklikte öğrenci yazı yazmadan seçeneklerden konuştuğu için dil modeli daha çok örnek cümle hazırlar.')],
    ['.hz-yan', T('Dil modelinin durumu'), T('Bu bölüm dil modelinin durumunu ve senaryodan neleri çıkaracağını gösterir. Dil modeli kurum sunucusunda yerel olarak çalışır; senaryonuz kurum dışına çıkmaz. Model kullanılamadığında kural tabanlı ayrıştırıcı daha sade bir taslak çıkarır.')],
    ['[data-hz="taslak"]', T('Olay ve sahne taslağı'), T('Bu düğme olay ve sahne taslağını birlikte hazırlatır: Olay bilgileri, karakterler, gizli bilgiler ve sahneye konacak eşyalar onayınıza gelir. İşlem modelin hızına göre birkaç dakika sürebilir. Bu sürede ekrandaki bütün düzenlemeler kapanır; ilerleme üstteki kartta görünür ve işlemi Durdur düğmesiyle sonlandırabilirsiniz.')]
  ]},
  'hazirla-acik': {ad: T('Açık olay'), adimlar: [
    ['', T('Açık olay'), T('Bu görünüm açık olaya tanımlanmış bütün ayrıntıları gösterir: Olay bilgileri, her karakterin kişiliği, göstergeleri, konuları, gizli bilgileri, tepkileri ve hazır cümleleri, sahnedeki nesneler ve etkileşimler. Örnek olaylar açıldığında da aynı ayrıntılar yer alır.')],
    ['.hz-gorunum', T('Yeni olay ve açık olay'), T('Bir olay açıkken bu seçenekle senaryodan yeni olay hazırlama ile açık olayın bütün ayrıntılarını gösteren görünüm arasında geçebilirsiniz.'), 'varsa'],
    ['.ay-ust nav', T('Bölümler arasında geçiş'), T('Bu düğmeler olay bilgilerine, karakterlere, sahneye ve etkileşim akışına götürür.'), 'varsa'],
    ['[data-ay="duzenle"]', T('Yerinde düzenleme'), T('Düzenle düğmesi bölümü olduğu yerde düzenlemeye açar, Bitir düğmesi kapatır. Değişiklikler Tasarla ve Oyna görünümlerinde de geçerlidir. Geri al düğmesi son değişikliği geri alır.'), 'varsa'],
    ['#hz-ic [data-islem="gs-kitaplik"]', T('Karakter göstergeleri'), T('Kitaplıktan seç düğmesi göstergeleri öğretim yaklaşımına ve değerlendirme ölçütüne göre süzerek gösterir. Her karaktere olaydaki durumuna uygun ve diğer karakterlerden farklı göstergeler ekleyebilirsiniz.'), 'varsa'],
    ['[data-hz="acik-tasarla"]', T('Tasarla\'da düzenleme'), T('Bu düğme karakteri Tasarla görünümünde seçili olarak açar; aynı ayarlara karakter panelinden de ulaşabilirsiniz.'), 'varsa'],
    ['[data-hz="acik-zengin"]', T('Diyalogların zenginleştirilmesi'), T('Bu düğme karakterin diyalogları için dil modelinden yeni söyleyişler ve eksik tepkiler ister. Öneriler onayınıza gelir; onayladıklarınız karaktere eklenir.'), 'varsa']
  ]},
  'hazirla-taslak': {ad: T('Taslak onayı'), adimlar: [
    ['', T('Taslak onayı'), T('Dil modelinin senaryodan çıkardığı öğeler bu adımda kartlar hâlinde gelir: Olay bilgileri, karakterler, karakter göstergeleri, gizli bilgiler ve sahne eşyaları. Her kartı onaylamanız, düzeltmeniz ya da çıkarmanız gerekir.')],
    ['.oge [data-hz="onayla"], [data-hz="onayla"]', T('Onaylama'), T('Onayla düğmesi öğeyi olduğu gibi kabul eder. Onaylanan bir öğeyi Onayı kaldır düğmesiyle yeniden bekleyen duruma alabilirsiniz.')],
    ['[data-hz="duzenle"]', T('Düzenleme'), T('Düzenle düğmesi kartı açar. Değişikliklerinizi yaptıktan sonra Kaydet ve onayla düğmesine basınız; hazırlama kaydında bu öğe düzenlenmiş olarak görünür.')],
    ['[data-hz="cikar"]', T('Çıkarma'), T('Olaya girmesini istemediğiniz öğeyi Çıkar düğmesiyle dışarıda bırakınız. Bir karakteri çıkarırsanız o karaktere bağlı gizli bilgiler de olaya girmez.')],
    ['.hz-gosterge-bolum', T('Karakter göstergeleri'), T('Dil modeli her karakter için güven ve gerginliğin yanında izlenecek göstergeler önerir ve nedenini yazar. Göstergeyi, başlangıç değerini ve hedefi Düzenle düğmesiyle değiştirebilir, Gösterge ekle düğmesiyle yenisini ekleyebilirsiniz.'), 'varsa'],
    ['.hz-sahne-bolum', T('Sahne'), T('Sahne duvar, kapı ve pencerelerle başlar. Dil modeli seçiliyse ortam şablonundaki eşyalardan olaya uyanları seçer ve katalogdaki eksik eşyaları gerekçeleriyle önerir; model kullanılmadığında şablonun eşyaları önerilir. Yalnızca onayladığınız eşyalar plana yerleşir.'), 'varsa'],
    ['#hz-sayac, .hz-yan', T('Onay durumu'), T('Sayaçlar onaylanan, bekleyen ve çıkarılan öğelerin sayısını gösterir. Bekleyen öğe kalmadığında ve en az bir karakter onaylandığında sonraki adıma geçebilirsiniz.')],
    ['#hz-ileri', T('Sonraki adım'), T('Bu düğme diyalog adımına geçer. Dil modeli onayladığınız karakterler için konuşma konularını ve söyleyiş seçeneklerini hazırlar.')]
  ]},
  'hazirla-diyalog': {ad: T('Diyaloglar'), adimlar: [
    ['', T('Diyaloglar'), T('Bu adımda her karakterin açılış sözleri, konuşma konuları ve gizli bilgilerin söyleyiş biçimleri hazırlanır. Karakterler öğrencinin görüşmesinde dil modeli olmadan, burada onaylanan metinlerle konuşur.')],
    ['[data-hz="diyalog"]', T('Diyalog üretimi'), T('Diyalogları oluştur düğmesi seçili karakterin diyaloglarını hazırlar. Bütün karakterlerin diyaloglarını tek seferde de oluşturabilirsiniz.')],
    ['.hz-bolum', T('Söyleyiş seçenekleri'), T('Her konu için temkinli ve açık söyleyişler yazılır. Karakter, güveni düşükken temkinli söyleyişi, güven arttığında açık söyleyişi kullanır. Gizli bilgilerin kaçamak yanıtları ve imaları da burada yer alır.')],
    ['.hz-tanima', T('Tanımada kullanılan sorular'), T('Dil modeli her konu ve bilgi için öğrencinin yazabileceği değişik sorular da hazırlar. Bu sorular öğrenciye önerilmez; öğrencinin kendi cümlesinin doğru konuya bağlanmasını sağlar. Listeyi kartın düzenleme görünümünde değiştirebilirsiniz.'), 'varsa'],
    ['', T('Konuşmanın akışına tepkiler'), T('Dil modeli her karakter için konuşmanın akışına verilecek tepkileri de yazar: Görüş, duygu ve destek sorularına güvene göre verilecek yanıtlar, ima edilen bir bilgi üstelendiğinde söylenecekler ve anlatacakları tükendiğinde açık sorulara ve empatiye verilecek yanıtlar. Bu tepkiler yazılmadığında genel yanıtlar kullanılır.')],
    ['#hz-ileri, [data-hz="ileri"]', T('Deneme adımı'), T('Diyalogları onayladıktan sonra deneme adımına geçiniz. Olay oluşturulmadan önce görüşme bir deneme senaryosuyla sınanır.')]
  ]},
  'hazirla-deneme': {ad: T('Deneme ve oluşturma'), adimlar: [
    ['[data-hz="deneme"]', T('Deneme görüşmesi'), T('Deneme görüşmesi, hazır bir öğrenci senaryosunu öğrencinin görüşmesinde kullanılacak durum motorundan geçirir. Karakter yanıtları, davranış kodları ve açılan bilgiler satır satır görünür.')],
    ['.hz-yan', T('Oluşturulacak olay'), T('Bu bölüm olayın karakter, gizli bilgi ve konu sayılarını ve hazırlama kaydını özetler. Hazırlama kaydı olay bilgilerinde ve öğrencinin brifinginde yer alır.')],
    ['#hz-akis', T('Etkileşim önerileri'), T('Bu kutu işaretliyse Tasarla görünümünün Akış sekmesi ilk açıldığında etkileşim akışı için kurallar önerilir. Öneriler onayınıza gelir; onaylanmayan kural öğrencinin oturumunda çalışmaz.')],
    ['[data-hz="olustur"]', T('Olayın ve sahnenin oluşturulması'), T('Olayı ve sahneyi oluştur düğmesi onaylanan öğelerden olayı kurar ve Tasarla görünümünü sahneyle açar. Onaylanan eşyalar plana yerleşir; karakterler ve ipucu nesneleri uygun yerlere yerleştirilir. Sahneyi düzenledikten sonra Akış ve Matris sekmelerine geçebilirsiniz.')]
  ]},
  tasarla: {ad: T('Tasarla'), adimlar: [
    ['', T('Tasarım görünümü'), T('Tasarla görünümünde olayın ortamı, nesneleri, karakterleri ve kuralları düzenlenir. Solda katalog, ortada plan, sağda seçili öğenin özellikleri yer alır. Telefonda bu bölümler üstteki Plan, Katalog ve Özellikler düğmeleriyle açılır. Değişiklikler kendiliğinden kaydedilir.')],
    ['#sol .sekmeler, #dar-sekme', T('Katalog'), T('Nesneler sekmesinde mobilya, ipucu nesneleri ve cihazlar gruplar hâlinde listelenir. Şablonlar sekmesi hazır ortamları, Görseller sekmesi ise nesnelere ve duvarlara eklenebilecek görselleri içerir.')],
    ['#sol-ic', T('Nesne yerleştirme'), T('Bir nesneyi katalogdan plana sürükleyiniz ya da nesneye tıklayıp plandaki bir hücreye bırakınız. Katalogda bulunmayan nesneler için katalogun sonundaki 3B nesne atölyesini kullanabilirsiniz.')],
    ['#b-sahne', T('Sahne önerileri'), T('Sahne öner düğmesi açık olayın metnine, karakterlerine ve ortamına göre sahnede bulunmayan eşyaları önerir. Öneriler katalogun üstünde gerekçeleriyle, planda kesik çizgili çerçeveyle görünür. Sahnedeki eşyalar değişmez; yalnızca onayladığınız eşyalar plana eklenir.')],
    ['#orta-gor', T('Plan, akış ve matris'), T('Bu düğmeler orta alanı değiştirir. Tasarla görünümü Plan ile açılır ve ortamı üstten gösterir. Sahne hazır olduğunda Akış sekmesinde etkileşim kurallarını, Matris sekmesinde ise nesnelerin karakterlere gösterilmesinin sonuçlarını düzenleyebilirsiniz.')],
    ['#araclar', T('Plan araçları'), T('Seç aracıyla nesneleri ve karakterleri taşıyabilirsiniz. Duvar çiz ve Duvar sil araçları odanın biçimini değiştirir. Kaplama aracıyla tek tek duvarlara farklı kaplama uygulanır.')],
    ['#b-dondur', T('Döndürme, çoğaltma ve silme'), T('Seçili nesneyi döndürmek, çoğaltmak ya da silmek için bu düğmeleri ya da R, Ctrl+D ve Delete tuşlarını kullanınız.')],
    ['#plan', T('Ortam planı'), T('Planda bir nesneye ya da karaktere tıkladığınızda ayarları özellikler panelinde açılır. Fare tekerleğiyle ya da iki parmakla yakınlaştırabilir, boş alanı sürükleyerek planı kaydırabilirsiniz. Telefonda seçtiğiniz öğenin adı ve en sık kullanılan işlemleri planın altında görünür.')],
    ['#sag .sekmeler, #dar-sekme', T('Özellikler paneli'), T('Sahne sekmesi oda ayarlarını ve seçtiğiniz nesnenin ayarlarını, Karakterler sekmesi karakterleri, Olay sekmesi olayın genel ayarlarını gösterir. Test sekmesinde soru denetimi, metin provası ve sentetik öğrencilerle pilot uygulama bulunur.')],
    ['#sag-ic', T('Ayar sayfaları'), T('Ayarlar başlıklar hâlinde listelenir. Bir başlığa dokunduğunuzda yalnızca o ayarların sayfası açılır; üstteki geri düğmesi önceki sayfaya döndürür. Seyrek kullanılan ayarlar sayfanın sonundaki Diğer ayarlar bölümündedir.')],
    ['#oz-ara-ac', T('Ayarlarda arama'), T('Büyüteç düğmesiyle bütün ayarlarda ve olayın metinlerinde arama yapabilirsiniz. Sonuca dokunduğunuzda ilgili alan açılır.')],
    ['', T('Nesnelere verilen tepkiler'), T('Bir nesneyi seçtiğinizde özellikler panelindeki Karakter tepkisi sayfasında, öğrenci bu nesneyle ilgilendiğinde hangi karakterin ne söyleyeceğini ve hangi göstergesinin değişeceğini tanımlayabilirsiniz.')],
    ['#b-oyna2, #alt-nav [data-mod="oyna"], .modlar [data-mod="oyna"]', T('Olayın denenmesi'), T('Oyna düğmesi olayı öğrencinin göreceği biçimde açar. Görüşmeyi bitirdiğinizde rapor görünümüne geçilir ve Tasarıma dön düğmesiyle buraya dönersiniz.')],
    ['#b-geri', T('Geri alma'), T('Yaptığınız değişiklikleri Geri al düğmesiyle ya da Ctrl+Z tuşlarıyla geri alabilirsiniz.'), 'varsa']
  ]},
  'tasarla-karakter': {ad: T('Karakterler'), adimlar: [
    ['#sag-ic', T('Karakter listesi'), T('Olaydaki karakterler bu listede görünür. Karakter ekle düğmesiyle yeni bir karakter oluşturulur ve plan üzerinde sürükleyerek yerleştirilir. Bir karaktere dokunduğunuzda ayarları aynı panelde açılır.')],
    ['', T('Etmen türleri'), T('Her karakterin bir etmen türü vardır. Muhatap etmen öğrencinin konuşarak yönlendirdiği kişidir. Tanık etmen konuşmaz ve diğer karakterlerin hâlinden etkilenir. Edilgen etmen üzerinde işlem yapılan ama dönüt vermeyen kişidir. Rehber etmen öğrenciye yönerge ve ipucu verir.')],
    ['', T('Kimlik, görünüm ve kişilik'), T('Kimlik sayfasında ad, yaş ve rol; Görünüm sayfasında saç, giysi ve renkler belirlenir. Kişilik ve başlangıç durumu sayfasında başlangıç güveni, gerginlik, hassasiyet ve savunma düzeyi ayarlanır.')],
    ['', T('Karakter göstergeleri'), T('Karakter göstergeleri bölümünde güven ve gerginliğin yanına kaygı, ağrı, umut, öz yeterlik ya da risk farkındalığı gibi durumlar eklenir. Kitaplık, göstergeleri öğretim yaklaşımına ve değerlendirme ölçütüne göre süzer. Başlangıç değeri, hedef ve göstergeyi etkileyen davranışlar bu bölümde belirlenir.')],
    ['', T('Konular ve gizli bilgiler'), T('Konular karakterin konuşmaya hazır olduğu başlıklardır. Gizli bilgiler ise karakterin söylemekten kaçındığı bilgilerdir; her birinin bir açılma eşiği vardır. Öğrencinin kazandığı güven eşiği aştığında bilgi açılır. Danışmanlık ve oryantasyonda bu bölüm Öğrenilecek bilgiler adını alır; bu bilgilerin eşiği başlangıç güveninin altında tutulursa öğrenci doğru soruyu sorduğunda yanıtı hemen alır.')],
    ['', T('Anahtar sözcükler ve örnek sorular'), T('Öğrencinin yazdığı sorunun hangi başlığa ait olduğu; başlığın adı, anahtar sözcükleri, örnek soruları, hazır cümleleri ve görev adları birlikte değerlendirilerek belirlenir. Yalnızca tek bir başlıkta geçen sözcük daha ağır basar. Diğer ayarlar bölümündeki tanıma cümleleri öğrenciye önerilmez, yalnızca bu değerlendirmede kullanılır.')],
    ['', T('Araya girme ve etkilenme'), T('Araya girme bölümünde bir karakterin belirli koşullarda söze girmesi tanımlanır. Tanık etmenlerin etkilenme bağları, başka bir karakterin güven ve gerginlik değişimlerinin bu karaktere hangi oranda ve hangi yönde yansıyacağını belirler.')],
    ['', T('Eylemler ve rehberlik'), T('Edilgen etmenlerde öğrencinin uygulayacağı eylemler, beklenen sıraları ve kaçınılması gereken eylemler tanımlanır. Rehber etmende ipuçları ve her ipucunun puandan düşüreceği değer belirlenir.')]
  ]},
  'tasarla-olay': {ad: T('Olay ayarları'), adimlar: [
    ['#sag-ic', T('Olay sekmesi'), T('Bu sekmede olayın adı, türü, alanı, dili, kullanım biçimleri ve öğrencinin olaydaki konumu düzenlenir. Kendi olaylarınızda sekmenin başındaki hazırlık adımları yapılacakları sırayla gösterir; bir adıma dokunduğunuzda ilgili sayfa açılır.')],
    ['', T('Brifing'), T('Brifing, öğrenciye olayın başında gösterilen metindir. Öğrencinin rolünü, ortamı ve görevini kısa ve açık biçimde yazınız; gizli bilgileri brifinge yazmayınız.')],
    ['', T('Pedagojik yaklaşım'), T('Yaklaşım seç düğmesi kaynaklarla desteklenen bir öğretim yaklaşımı uygular. Sihirbaz yaklaşımın adımlarını, brifing ekini, konuşma konularını, karakter göstergelerini ve etkileşim önerilerini olaya ekler; hangi öğelerin ekleneceğini tek tek seçebilirsiniz.')],
    ['', T('Görevler ve değerlendirme'), T('Görevler öğrencinin oyunda gördüğü yapılacaklardır. Değerlendirme biçimi puanlı, görev temelli ya da yalnızca yansıtma olarak seçilebilir. Puan ağırlıkları bilgi, ipucu, iletişim ve uygulama bileşenlerinin toplam puandaki payını belirler.')],
    ['', T('Değerlendirme ölçütleri ve gösterge hedefleri'), T('Olayın değerlendirme ölçütlerini bu sekmede işaretleyebilirsiniz. Hedef konan karakter göstergeleri puana Gösterge hedefleri bileşeniyle katılır; raporda her ölçütün sonucu, dayandığı göstergelerle birlikte verilir.')],
    ['', T('Dil modeli desteği'), T('Görüşme sırasında sayfasındaki Dil modeli desteği ayarı, öğrencinin yazdığı cümleleri kural tabanlı motor tanıyamadığında dil modelinin yorumlayıp yorumlamayacağını belirler. Model yalnızca cümlenin hangi konuya ya da bilgiye yöneldiğini ve iletişim türünü seçer; karakterin yanıtını ve puanları motor belirler. Yazılan her cümlede kullanılan destek daha isabetlidir, ancak yanıtları yavaşlatır.')]
  ]},
  'tasarla-test': {ad: T('Test'), adimlar: [
    ['#sag-ic', T('Soru denetimi'), T('Soru denetimi, öğrencinin kendi cümleleriyle sorabileceği soruları dener ve yanlış yere ulaşanları gösterir. Bir soruyu tek dokunuşla doğru konuya bağlayabilir, kendi sorunuzu yazarak deneyebilir ya da dil modeline değişik sorular yazdırabilirsiniz.')],
    ['#sag-ic', T('Metin provası'), T('Metin provasında bir karaktere öğrenci gibi yazarak tek tek cümleler denenir. Her cümlenin davranış kodları, güven ve gerginlik değişimi ve açılan bilgi hemen görünür.')],
    ['', T('Sentetik öğrencilerle pilot uygulama'), T('Sentetik sınıf, farklı beceri düzeylerindeki sanal öğrencilerin olayı nasıl tamamlayacağını kestirir. Sonuçlarda bilgilerin açılma oranı, madde güçlüğü ve ayırt edicilik görünür. Bu sonuçlar gerçek öğrenci verisinin yerini tutmaz.')],
    ['.test-akis', T('Konuşma akışı'), T('Bu bölümde motor her karakterle takip soruları, görüş, duygu ve destek soruları içeren bir görüşme daha oynar. Tabloda kısa aralıkla yinelenen yanıtlar, anlaşılmayan ifadeler ve karaktere özgü tepkilerin bulunup bulunmadığı görünür.'), 'varsa']
  ]},
  akis: {ad: T('Etkileşim akışı'), adimlar: [
    ['#akis-kap', T('Etkileşim akışı'), T('Akış görünümünde "bu olduğunda şunu yap" biçiminde kurallar yazılır. Bir nesne alındığında bir karakterin söze girmesi ya da belirli bir süre sonra bir bildirimin çıkması bu tür kurallardır.')],
    ['.ak-pano', T('Şeritler'), T('Kurallar başlangıç, görüşme sırası ve bitiş gibi şeritlerde toplanır. Kartlar arasındaki çizgiler bir kuralın başka bir kuralı tetiklediğini gösterir.')],
    ['', T('Kural düzenleme'), T('Bir karta tıkladığınızda sağda düzenleme çekmecesi açılır. Tetik, koşullar ve etkiler bu çekmecede seçilir. Dil modelinin önerdiği kurallar onaylanana kadar öğrencinin oturumunda çalışmaz.')],
    ['', T('Kendiliğinden gelen öneriler'), T('Hazırla görünümünde oluşturulan olayda öneriler, bu sekme ilk açıldığında sahnenin son hâline göre hazırlanır. Etkileşimi bulunmayan başka bir olay açıldığında kural tabanlı öneriler kendiliğinden gelir. Dil modeliyle öner düğmesi karakterlerin nesnelere, beklenmedik gelişmelere ve kendi göstergelerindeki değişime vereceği sözleri olaya özgü biçimde yazar; bu öneriler aynı tetiği kullanan kural tabanlı önerilerin yerini alır.')],
    ['', T('Öneriler hazırlanırken'), T('Dil modeli önerileri hazırlarken ekrandaki bütün düzenlemeler kapanır; işlemi Durdur düğmesiyle sonlandırabilirsiniz. Bu sırada başka bir bölüme geçmek isterseniz işlemin durdurulup durdurulmayacağı sorulur.')]
  ]},
  matris: {ad: T('Gösterme matrisi'), adimlar: [
    ['#matris-kap', T('Gösterme matrisi'), T('Matrisin satırlarında nesneler, sütunlarında karakterler yer alır. Bir hücreye tıklayarak öğrencinin o nesneyi o karaktere gösterdiğinde neler olacağını tanımlarsınız.')],
    ['', T('Hücre etkileri'), T('Bir gösterme karakterin güvenini ya da gerginliğini değiştirebilir, bir gizli bilgiyi açabilir ya da karakterin bir söz söylemesini sağlayabilir. Boş hücrelerde karakter nesneyi görür ama tepki vermez.')]
  ]},
  oyna: {ad: T('Oyna'), adimlar: [
    ['', T('Olayın oynanması'), T('Oyna görünümü olayı öğrencinin göreceği biçimde açar. Ortamda dolaşarak ipuçlarını inceler, karakterlerle görüşür ve görevleri tamamlarsınız.')],
    ['#sahne', T('Ortamda dolaşma'), T('Masaüstünde W, A, S ve D tuşlarıyla yürüyünüz ve fareyi sürükleyerek bakınız. Telefonda ve tablette sol alttaki çubuğu kullanınız. Bir karakterle konuşmak ya da bir nesneyi incelemek için E tuşuna basınız ya da üzerine tıklayınız.')],
    ['#hud-ust', T('Üst bilgi'), T('Üst bölümde olayın adı, rolünüz, incelenen ipucu ve geçen süre yer alır. Tam ekran düğmesi görünümü genişletir.')],
    ['#sohbet', T('Görüşme paneli'), T('Bir karaktere yaklaştığınızda görüşme paneli açılır. Yazarak, mikrofonla ya da hazır cümleleri seçerek konuşabilirsiniz. Öneri iste düğmesi önce bir strateji ipucu, ardından örnek cümleler getirir; zorlandığınızda bu destek kendiliğinden de belirir. Güven ve gerginlik göstergeleri karakterin size ne ölçüde açıldığını, karaktere özgü göstergeler ise söylediklerinizin onu nasıl etkilediğini gösterir.')],
    ['', T('Karakterlerin tepkileri'), T('Karakterler ortamda neyle ilgilendiğinizi fark eder. Bir nesneyi incelediğinizde söze girebilir, gerilebilir ya da rahatlayabilirler; bu tepkiler görüşmeye konu açar.')],
    ['#s-yorum', T('Dil modeli desteği'), T('Bu düğme görüşmede dil modeli desteğini açar ya da kapatır. Destek açıkken motorun tanıyamadığı cümleler dil modeliyle yorumlanır ve karakterin yanıtı birkaç saniye gecikebilir. Kapalıyken cümleleri yalnızca kural tabanlı motor yorumlar.')],
    ['#canta, #gorev-hud', T('Çanta ve görevler'), T('İncelediğiniz nesneler çantaya girer. Çantadaki bir nesneyi görüşme sırasında bir karaktere gösterebilirsiniz. Görevler listesi tamamlanması beklenen işleri gösterir.')],
    ['#b-bitir', T('Görüşmenin bitirilmesi'), T('Görüşmeyi bitir düğmesi oturumu kapatır ve rapor görünümüne geçer.')],
    ['#b-geri-oyun', T('Tasarıma dönüş'), T('Bu düğme denemeyi bırakıp Tasarla görünümüne döner.'), ogretim]
  ]},
  rapor: {ad: T('Rapor'), adimlar: [
    ['#rapor-ic', T('Rapor'), T('Rapor, denemenin sonucunu ayrıntılı biçimde gösterir: Puan, açığa çıkan bilgiler, bulunan ipuçları, güven ve gerginlik grafiği ve öneriler.')],
    ['.r-kart', T('Rapor kartları'), T('Her kart bir bileşeni anlatır. İletişim davranışları kartı ifadelerin hangi kodlara ayrıldığını, görüşme dökümü ise her sözün karakterde yarattığı değişimi gösterir.')],
    ['.r-gosterge', T('Karakter göstergeleri'), T('Bu kart her karakterin göstergelerinin başlangıç ve son değerini, hedefe ulaşıp ulaşmadığını ve değeri en çok etkileyen davranışları gösterir. Değerlendirme ölçütleri kartı bu sonuçları olay için seçilen ölçütlere göre toplar.'), 'varsa'],
    ['', T('Bilimsel göstergeler'), T('Bilimsel göstergeler bölümünde yansıtma/soru oranı, açık soru yüzdesi ve uygulama sırası gibi ölçüler ile PEARLS çerçevesindeki çözümleme soruları yer alır.')],
    ['', T('Anlamlandırılamayan ifadeler'), T('Motorun anlamlandıramadığı ifadeler raporun sonunda listelenir. Bu ifadelerde sık geçen sözcükleri ilgili konuların anahtar sözcüklerine eklemek olayı geliştirmektedir.'), ogretim],
    ['[data-r="html"]', T('Raporun indirilmesi'), T('Raporu HTML dosyası, verileri ise JSON dosyası olarak indirebilirsiniz. Yeniden oyna düğmesi olayı baştan başlatır.')]
  ]},
  'panel-olaylar': {ad: T('Olaylarım'), adimlar: [
    ['.pn-ust', T('Olaylarım'), T('Sunucuda saklanan olaylarınız burada listelenir. Açtığınız olay tasarım görünümüne yüklenir ve değişiklikler kendiliğinden kaydedilir.')],
    ['.pn-nav', T('Panel bölümleri'), T('Soldaki menü panelin bölümlerini rolünüze göre gruplar. Öğretim grubunda olaylarınız, kütüphaneler ve dersleriniz; Hesap grubunda hesap bilgileriniz bulunur.')],
    ['[data-pa="olay-kaydet"]', T('Sunucuya kaydetme'), T('Tasarım görünümünde üzerinde çalıştığınız olay henüz sunucuda değilse bu düğmeyle sunucuya kaydedilir. Kaydedilen olaya başka bir bilgisayardan da ulaşabilirsiniz.'), 'varsa'],
    ['[data-pa="olay-ac"]', T('Olay kartı'), T('Aç düğmesi olayı tasarıma yükler. Sil düğmesi olayı sunucudan kaldırır.')],
    ['[data-pa="olay-paylas"]', T('Bağlantıyla paylaşım'), T('Bağlantı oluştur düğmesi olay için gizli ya da herkese açık bir bağlantı hazırlar. Gizli bağlantıyı yalnızca seçtiğiniz kişiler ve derslerin öğrencileri oturum açarak kullanabilir. Sonuçlar düğmesi bağlantı üzerinden yapılan denemeleri gösterir.')],
    ['[data-pa="olay-odev"]', T('Ödev verme'), T('Ödev ver düğmesi Derslerim bölümüne geçer. Bir dersi açıp olayı, son günü ve deneme hakkını seçerek ödev verirsiniz.')],
    ['[data-pa="olay-kutuphane"], [data-pa="olay-acik"]', T('Kütüphane ve açık olay'), T('Kütüphaneye gönder düğmesi olayı yönetici incelemesinden sonra diğer öğretim elemanlarıyla paylaşır. Yayımlama isteği düğmesi ise olayı derse kayıt gerekmeden bütün öğrencilere açılacak olaylar arasına önerir.')]
  ]},
  'panel-dersler': {ad: T('Derslerim'), adimlar: [
    ['.pn-ust', T('Derslerim'), T('Her ders için öğrencilerle paylaşacağınız bir katılım kodu oluşturulur. Öğrenciler kodla ve üniversite e-posta adresleriyle derse katılır.')],
    ['[data-pf="ders-ekle"]', T('Ders oluşturma'), T('Ders adını ve dönemi yazıp Ders oluştur düğmesine basınız. Ders oluşturulduğunda katılım kodu ekranda görünür.')],
    ['.pn-izgara, .ders-kod', T('Ders ayrıntısı'), T('Bir dersi açtığınızda katılım kodu, ödevler ve öğrenciler sekmeleri görünür. Kodu kopyalayabilir, yeni kod üretebilir ve katılımı açıp kapatabilirsiniz.')],
    ['', T('Ödev ve sonuçlar'), T('Ödevler sekmesinde bir olay, son gün ve deneme hakkı seçerek ödev verilir. Sonuçlar düğmesi öğrencilerin puanlarını, raporlarını ve Çözümleme sekmesinde madde çözümlemesini, güvenirlik katsayısını ve iyileştirme önerilerini gösterir.')]
  ]},
  'panel-kutuphane': {ad: T('Olay kütüphanesi'), adimlar: [
    ['.pn-ust', T('Olay kütüphanesi'), T('Kütüphanede öğretim elemanlarının paylaştığı ve yöneticinin incelediği olaylar yer alır.')],
    ['[data-pa="kutuphane-kopyala"]', T('Olayın kopyalanması'), T('Kopyala ve aç düğmesi olayın bir kopyasını sizin olaylarınıza ekler ve tasarımda açar. Özgün olay değişmez; kopyayı dilediğiniz gibi düzenleyebilirsiniz.')]
  ]},
  'panel-nkutuphane': {ad: T('Nesne kütüphanesi'), adimlar: [
    ['.pn-ust', T('Nesne kütüphanesi'), T('3B nesne atölyesinde hazırlanan ve ortak kullanıma açılan nesneler burada listelenir. Yönetici onayından sonra nesne bütün öğretim elemanlarının kataloğuna girer.')],
    ['[data-pa="nk-ekle"]', T('Nesnenin olaya eklenmesi'), T('Açık olaya ekle düğmesi nesneyi tasarımda açık olan olayın kataloğuna ekler.')],
    ['[data-pa="nk-sil"]', T('Gönderimin yönetilmesi'), T('Kendi gönderdiğiniz nesneyi kütüphaneden kaldırabilir ya da incelemedeki gönderimi geri çekebilirsiniz.'), 'varsa']
  ]},
  'panel-acik': {ad: T('Açık olaylar'), adimlar: [
    ['.pn-ust', T('Açık olaylar'), T('Açık olaylar, bir derse bağlı olmadan deneyimlenebilen danışmanlık, oryantasyon ve eğitim olaylarıdır. Her olayın raporunun kiminle paylaşılacağı kartında yazılıdır.')],
    ['[data-pa="acik-basla"]', T('Olaya başlama'), T('Başla düğmesi olayı açar. Görüşmeyi bitirdiğinizde raporunuz görünür; olayı yeniden yapabilirsiniz.')]
  ]},
  'panel-odevler': {ad: T('Ödevlerim'), adimlar: [
    ['.pn-ust', T('Ödevlerim'), T('Öğretim elemanlarınızın verdiği olaylar burada listelenir. Görüşmeyi bitirdiğinizde raporunuz öğretim elemanınıza otomatik olarak iletilir.')],
    ['[data-pa="derse-katil"]', T('Derse katılım'), T('Derse katıl düğmesine basıp öğretim elemanınızın verdiği katılım kodunu yazınız. Katıldığınız dersin ödevleri bu listeye eklenir.')],
    ['[data-pa="odev-basla"]', T('Ödevin yapılması'), T('Her kartta son gün, deneme hakkınız ve en yüksek puanınız görünür. Başla düğmesi olayı açar.')]
  ]},
  'panel-hesabim': {ad: T('Hesabım'), adimlar: [
    ['.pn-ust', T('Hesabım'), T('Bu bölümde hesap bilgileriniz ve e-posta tercihiniz yer alır.')],
    ['[data-pa="duyuru-tercih"]', T('Duyuru e-postaları'), T('Merkezin duyuru e-postalarını almak isteyip istemediğinizi buradan seçebilirsiniz. Giriş kodları ve hesabınızla ilgili bildirimler bu tercihten etkilenmez.')],
    ['[data-pa="rehber-sifirla"]', T('Ekran rehberleri'), T('Kapattığınız bütün rehberleri bu düğmeyle yeniden etkinleştirebilirsiniz.')]
  ]},
  'panel-ozet': {ad: T('Özet'), adimlar: [
    ['.pn-ust', T('Yönetim özeti'), T('Özet bölümü sistemin genel durumunu, son iki haftanın etkinliğini ve dikkat isteyen konuları gösterir.')],
    ['.pn-nav', T('Yönetim bölümleri'), T('Yönetim grubunda başvurular, kullanıcılar, istekler, paylaşım bağlantıları, kurumlar, dil modeli, e-posta, ayarlar ve kayıtlar yer alır. Bekleyen işler bölüm adlarının yanında sayıyla gösterilir.')]
  ]},
  'panel-basvurular': {ad: T('Başvurular'), adimlar: [
    ['.pn-ust', T('Başvurular'), T('Öğretim elemanlarının hesap başvuruları burada incelenir. Başvuruyu kimin yaptığını doğrulama işaretleriyle değerlendiriniz.')],
    ['[data-pa="bas-karar"]', T('Başvuru kararı'), T('Onaylanan başvuru sahibine ilk giriş kodu e-postayla gönderilir. Bilgi iste düğmesi başvuru sahibinden ek bilgi ister; iç not yalnızca yöneticilere görünür.')]
  ]},
  'panel-kullanicilar': {ad: T('Kullanıcılar'), adimlar: [
    ['.pn-ust', T('Kullanıcılar'), T('Rolleri, hesap durumunu ve kişisel dil modeli kotalarını bu bölümden yönetirsiniz.')],
    ['[data-pa="kul-ekle"]', T('Kullanıcı ekleme'), T('Kullanıcı ekle penceresinde giriş yöntemi seçilir. E-posta koduyla girilen hesaplar için e-posta adresi, kullanıcı adı ve parolayla girilen hesaplar için kullanıcı adı ve parola yazılır. Parola yalnızca bir kez gösterilir.')],
    ['[data-pa="kul-rol"]', T('Rol ve durum'), T('Her satırda kullanıcının rolünü değiştirebilir, hesabı askıya alabilir ya da açık oturumlarını kapatabilirsiniz. Ana kullanıcının rolü, durumu ve parolası .env dosyasından yönetilir.')],
    ['[data-pa="kul-sil"]', T('Verilerin silinmesi'), T('Verileri sil düğmesi kullanıcının hesabını ve kişisel verilerini kalıcı olarak siler. İşlem geri alınamaz ve denetim kaydına işlenir.')]
  ]},
  'panel-istek': {ad: T('İstekler'), adimlar: [
    ['.pn-ust', T('İnceleme istekleri'), T('Öğretim elemanlarının kütüphaneye ya da açık olaylara gönderdiği olaylar ve ortak kütüphaneye gönderdiği nesneler bu bölümlerde incelenir.')],
    ['[data-pa="kut-onizle"]', T('İçeriğin incelenmesi'), T('İçeriği incele düğmesi olayı ya da nesneyi açmadan ayrıntılarını gösterir. Olay metni gönderim sırasında gerçek kişisel veriler için taranır; uyarıları dikkate alınız.')],
    ['', T('Yayımlama kararı'), T('Yayımlanan sürüm onay anındaki hâlidir. Sahibinin sonraki değişiklikleri yeniden onaylanınca yayına girer. Yayındaki bir içeriği daha sonra yayından kaldırabilirsiniz.')]
  ]},
  'panel-paylasimlar': {ad: T('Paylaşım bağlantıları'), adimlar: [
    ['.pn-ust', T('Paylaşım bağlantıları'), T('Öğretim elemanlarının oluşturduğu gizli ve herkese açık olay bağlantıları burada listelenir. Bağlantı adresleri yöneticiye gösterilmez; gerektiğinde bir paylaşımı Kapat düğmesiyle sonlandırabilirsiniz.')]
  ]},
  'panel-kurumlar': {ad: T('Kurumlar'), adimlar: [
    ['.pn-ust', T('Kurumlar'), T('ODAK\'ı kullanan kurumlar Hakkında sayfasının Kurumlar sekmesinde logolarıyla listelenir.')],
    ['[data-pa="kr-ekle"]', T('Kurum ekleme'), T('Kurum ekle düğmesiyle ad, bağlantı ve logo girilir. Listede kutusu kurumun sayfada görünüp görünmeyeceğini, oklar ise sırasını belirler.')]
  ]},
  'panel-model': {ad: T('Dil modeli'), adimlar: [
    ['.pn-ust', T('Dil modeli'), T('Bu bölüm, senaryodan taslak ve diyalog üreten, görüşmelerde de öğrencinin yazdığı cümleleri yorumlayan yerel modelin durumunu gösterir.')],
    ['', T('Model sunucuları'), T('Tablo her model sunucusunun durumunu, çalışan istekleri ve yuva sayısını gösterir. Birden çok sunucu tanımlandığında istekler boş yuvası olan, en az yüklü sunucuya gider; yanıt vermeyen sunucu bir süre atlanır. Toplam yuva sayısı en az ikiyse bir yuva görüşme yorumlarına ayrılır.')],
    ['', T('Görüşmelerde dil modeli desteği'), T('Bu bölüm günün görüşme yorumu isteklerini gösterir: Yanıtlanan istekler, boş yuva bulunamadığı için yanıtsız kalanlar ve zaman aşımına uğrayanlar. Yanıtsız kalan isteklerde görüşme kural tabanlı motorla sürer.')]
  ]},
  'panel-eposta': {ad: T('E-posta'), adimlar: [
    ['.pn-ust', T('E-posta'), T('Kayıtlı kullanıcılara duyuru e-postası gönderebilir ve sistemin gönderdiği iletileri izleyebilirsiniz.')],
    ['[data-pa="tp-yeni"]', T('Duyuru gönderimi'), T('Yeni e-posta düğmesiyle alıcıları seçer, iletiyi yazarsınız. Göndermeden önce kendinize bir deneme iletisi gönderiniz. Duyuru e-postalarını kapatan kişilere ileti gönderilmez.')],
    ['[data-pa="eposta-dene"]', T('Sunucu denemesi'), T('Deneme iletisi gönder düğmesi e-posta sunucusu ayarlarının çalışıp çalışmadığını sınar.')]
  ]},
  'panel-ayarlar': {ad: T('Ayarlar'), adimlar: [
    ['.pn-ust', T('Ayarlar'), T('Ayarlardaki değişiklikler kaydedildiği anda bütün kullanıcılar için geçerli olur ve denetim kaydına işlenir.')],
    ['', T('Görüşmelerde dil modeli'), T('Bu bölümden görüşmelerde dil modeli desteği bütün olaylar için ya da yalnızca oturum açmamış ziyaretçiler için kapatılabilir. Destek kapatıldığında modelin bütün yuvaları olay hazırlamaya açılır.')]
  ]},
  'panel-denetim': {ad: T('Kayıtlar'), adimlar: [
    ['.pn-ust', T('Kayıtlar'), T('Girişler, başvuru kararları, rol ve ayar değişiklikleri, e-posta gönderimleri, silme ve yedekleme işlemleri değiştirilemez biçimde kaydedilir.')],
    ['.pn-sekmeler, [data-pa="kay-sekme"]', T('Kayıt türleri'), T('Sekmeler işlem kayıtları, giriş kodu kayıtları ve ziyaret kayıtları arasında geçiş sağlar. Tabloyu CSV dosyası olarak indirebilirsiniz.')]
  ]}
};
const PANEL_ESLE = {olaylar: 'panel-olaylar', dersler: 'panel-dersler', kutuphane: 'panel-kutuphane', nkutuphane: 'panel-nkutuphane', acik: 'panel-acik', odevler: 'panel-odevler', hesabim: 'panel-hesabim',
  ozet: 'panel-ozet', basvurular: 'panel-basvurular', kullanicilar: 'panel-kullanicilar', kistek: 'panel-istek', aistek: 'panel-istek', nistek: 'panel-istek', paylasimlar: 'panel-paylasimlar',
  kurumlar: 'panel-kurumlar', model: 'panel-model', eposta: 'panel-eposta', ayarlar: 'panel-ayarlar', denetim: 'panel-denetim'};

/* ---------- Saklama ---------- */
const oku = (d, a) => { try { return JSON.parse(d.getItem(a) || '[]'); } catch (e) { return []; } };
const yaz = (d, a, l) => { try { d.setItem(a, JSON.stringify(l)); } catch (e) { /* saklanamazsa yalnızca bu oturumda geçerli */ } };
const KAPALI = 'vs-rehber-kapali', GOSTERILDI = 'vs-rehber-gosterildi';
const kapali = () => oku(localStorage, KAPALI);
const otomatikAcik = () => { try { return localStorage.getItem('vs-rehber-otomatik') !== '0'; } catch (e) { return true; } };

/* ---------- Bağlam: açık ekranın rehberi ---------- */
const yetkili = () => !!VS.st && !VS.st.ogrenci && (!!VS.st.studyo || !!S().ben);
function baglam() {
  if (!yetkili()) return null;
  const m = VS.st.mod;
  if (m === 'ana') return 'ana';
  if (m === 'hazirla') {
    const H = VS.hazirla && VS.hazirla.durum ? VS.hazirla.durum() : null;
    if (H && H.hedef) return 'hazirla-diyalog';
    if (VS.hazirla.gorunum && VS.hazirla.gorunum() === 'acik') return 'hazirla-acik';
    return ({1: 'hazirla', 2: 'hazirla-taslak', 3: 'hazirla-diyalog', 4: 'hazirla-deneme'})[H ? H.adim : 1] || 'hazirla';
  }
  if (m === 'tasarla') {
    if (VS.st.orta === 'akis') return 'akis';
    if (VS.st.orta === 'matris') return 'matris';
    return ({karakter: 'tasarla-karakter', vaka: 'tasarla-olay', test: 'tasarla-test'})[VS.st.sag] || 'tasarla';
  }
  if (m === 'oyna') return 'oyna';
  if (m === 'rapor') return 'rapor';
  if (m === 'panel') { const b = VS.panel ? VS.panel.bolum : null; return PANEL_ESLE[b] || null; }
  return null;
}
const engelli = () => {
  const md = $('#modal');
  return (VS.kilit && !!VS.kilit.is) || (md && !md.hidden) || (VS.bilgiAcikMi && VS.bilgiAcikMi()) || !!document.querySelector('#hesap:not([hidden]), .menu:not([hidden])');
};

/* ---------- Görünür hedef ---------- */
const gorunur = el => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const s = getComputedStyle(el);
  return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05;
};
const hedefBul = sec => {
  if (!sec) return null;
  for (const p of sec.split(',').map(x => x.trim()).filter(Boolean)) {
    for (const el of document.querySelectorAll(p)) if (gorunur(el)) return el;
  }
  return null;
};

/* Ekranda sabit duran öğe (gezinme çubuğu, alttaki düğme satırı) kaydırılmaz */
const sabit = el => { for (let e = el, i = 0; e && e !== document.body && i < 5; e = e.parentElement, i++) if (/fixed|sticky/.test(getComputedStyle(e).position)) return true; return false; };

/* ---------- Katman ---------- */
let D = null;
function kur() {
  if ($('#rh-katman')) return;
  const k = document.createElement('div');
  k.id = 'rh-katman'; k.hidden = true;
  k.innerHTML = `<div class="rh-kalkan"></div><div class="rh-isik" aria-hidden="true"></div>
    <div class="rh-kart" role="dialog" aria-modal="true" aria-labelledby="rh-baslik" aria-describedby="rh-metin" tabindex="-1">
      <div class="rh-ust"><span class="rh-ad"></span><span class="rh-sayac"></span><button type="button" class="rh-kapat" data-rh="kapat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
      <h2 id="rh-baslik"></h2><p id="rh-metin"></p>
      <div class="rh-cubuk" aria-hidden="true"><i></i></div>
      <div class="rh-alt"><label class="rh-gizle"><input type="checkbox" id="rh-gizle"><span></span></label>
        <div class="rh-dugmeler"><button type="button" class="d" data-rh="geri"></button><button type="button" class="d ana" data-rh="ileri"></button></div></div>
    </div>`;
  document.body.appendChild(k);
  k.addEventListener('click', e => {
    const b = e.target.closest('[data-rh]');
    if (!b || !D) return;
    const a = b.dataset.rh;
    if (a === 'kapat') kapat();
    else if (a === 'geri') git(D.i - 1);
    else if (a === 'ileri') { if (D.i >= D.l.length - 1) kapat(); else git(D.i + 1); }
  });
  /* Rehber açıkken ok tuşları, Enter ve Escape yalnızca rehberi yönetir */
  document.addEventListener('keydown', e => {
    if (!D || k.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(); }
    else if (e.key === 'ArrowRight' && !e.target.closest('input,textarea,select')) { e.preventDefault(); e.stopPropagation(); if (D.i < D.l.length - 1) git(D.i + 1); }
    else if (e.key === 'ArrowLeft' && !e.target.closest('input,textarea,select')) { e.preventDefault(); e.stopPropagation(); if (D.i > 0) git(D.i - 1); }
    else if (e.key === 'Tab') {
      const l = [...k.querySelectorAll('.rh-kart button:not([disabled]), .rh-kart input')], i = l.indexOf(document.activeElement);
      if (l.length) { e.preventDefault(); l[(i + (e.shiftKey ? l.length - 1 : 1)) % l.length].focus(); }
    }
    else if (/^[a-zA-Z ]$/.test(e.key) && !e.target.closest('input,textarea,select')) e.stopPropagation();
  }, true);
  let bekle = 0;
  const yeniden = () => { if (!D || k.hidden || bekle) return; bekle = requestAnimationFrame(() => { bekle = 0; konumla(); }); };
  addEventListener('resize', yeniden);
  addEventListener('scroll', yeniden, true);
}
function git(i) {
  if (!D) return;
  D.i = Math.max(0, Math.min(D.l.length - 1, i));
  const [sec, baslik, metin] = D.l[D.i], k = $('#rh-katman');
  k.querySelector('.rh-ad').textContent = t('Rehber: {ad}', {ad: t(D.r.ad)});
  k.querySelector('.rh-sayac').textContent = t('{i} / {n}', {i: D.i + 1, n: D.l.length});
  k.querySelector('#rh-baslik').textContent = t(baslik);
  k.querySelector('#rh-metin').textContent = t(metin);
  k.querySelector('.rh-cubuk i').style.width = ((D.i + 1) / D.l.length * 100).toFixed(1) + '%';
  k.querySelector('.rh-kapat').setAttribute('aria-label', t('Rehberi kapat'));
  k.querySelector('.rh-gizle span').textContent = t('Bu rehberi bir daha gösterme');
  const geri = k.querySelector('[data-rh="geri"]'), ileri = k.querySelector('[data-rh="ileri"]');
  geri.textContent = t('Geri'); geri.hidden = D.i === 0;
  ileri.textContent = D.i >= D.l.length - 1 ? t('Bitir') : t('İleri');
  /* Telefonda Tasarla bölümleri tek tek görünür; rehber anlattığı bölümü kendisi açar */
  if (sec && VS.st.mod === 'tasarla' && VS.ekran && VS.ekran.tek()) {
    const b = /^#sol/.test(sec) ? 'nesne' : /^#(sag|oz-ara)/.test(sec) ? 'ayar' : 'plan';
    if ($('#v-tasarla').dataset.dar !== b) VS.darSekme(b);
  }
  const el = hedefBul(sec);
  D.el = el;
  if (el) {
    const r = el.getBoundingClientRect(), dar = innerWidth < 640, ust = 70, alt = innerHeight - (dar ? k.querySelector('.rh-kart').offsetHeight + 84 : 40), davran = VS.hareketAzalt && VS.hareketAzalt() ? 'auto' : 'smooth';
    /* Dikey telefonda kart ekranın altını kaplar; anlatılan öğe kartın üstünde kalan alana kaydırılır */
    if (dar) { if ((r.top < ust || r.bottom > alt) && !sabit(el)) { el.style.scrollMarginTop = '14px'; el.scrollIntoView({block: 'start', inline: 'nearest', behavior: davran}); el.style.scrollMarginTop = ''; } }
    else if (r.height > (alt - ust) * 0.8) { if (r.top < ust - 2 || r.top > innerHeight * 0.45) el.scrollIntoView({block: 'start', inline: 'nearest', behavior: davran}); }
    else if (r.top < ust || r.bottom > alt) el.scrollIntoView({block: 'center', inline: 'nearest', behavior: davran});
  }
  konumla();
  setTimeout(konumla, 320);
  const kart = k.querySelector('.rh-kart');
  if (!kart.contains(document.activeElement)) kart.focus({preventScroll: true});
}
function konumla() {
  if (!D) return;
  const k = $('#rh-katman'), isik = k.querySelector('.rh-isik'), kart = k.querySelector('.rh-kart');
  const el = D.el && D.el.isConnected && gorunur(D.el) ? D.el : null, dar = innerWidth < 640;
  k.classList.toggle('rh-ortada', !el);
  if (el) {
    const r = el.getBoundingClientRect(), p = 6;
    const x = Math.max(4, r.left - p), y = Math.max(4, r.top - p), w = Math.min(innerWidth - 8, r.right + p) - x, h = Math.min(innerHeight - 8, r.bottom + p) - y;
    Object.assign(isik.style, {left: x + 'px', top: y + 'px', width: Math.max(0, w) + 'px', height: Math.max(0, h) + 'px'});
  } else Object.assign(isik.style, {left: innerWidth / 2 + 'px', top: innerHeight / 2 + 'px', width: '0px', height: '0px'});
  if (dar) {
    kart.style.left = kart.style.top = ''; kart.classList.add('rh-dar');
    /* Kart altta durur; anlatılan öğenin başı kartın üstünde kalan alana sığmıyorsa üste geçer */
    const r = el && el.getBoundingClientRect(), kh = kart.offsetHeight;
    kart.classList.toggle('rh-yukari', !!r && Math.min(r.bottom, innerHeight - 74 - kh) - Math.max(r.top, 62) < Math.min(90, r.height / 2));
    return;
  }
  kart.classList.remove('rh-dar', 'rh-yukari');
  const kw = kart.offsetWidth, kh = kart.offsetHeight, m = 14;
  let x, y;
  if (!el) { x = (innerWidth - kw) / 2; y = (innerHeight - kh) / 2; }
  else {
    const r = el.getBoundingClientRect();
    const altta = innerHeight - r.bottom, ustte = r.top, sagda = innerWidth - r.right, solda = r.left;
    if (altta >= kh + m * 2) { y = r.bottom + m; x = r.left + r.width / 2 - kw / 2; }
    else if (ustte >= kh + m * 2) { y = r.top - m - kh; x = r.left + r.width / 2 - kw / 2; }
    else if (sagda >= kw + m * 2) { x = r.right + m; y = r.top + r.height / 2 - kh / 2; }
    else if (solda >= kw + m * 2) { x = r.left - m - kw; y = r.top + r.height / 2 - kh / 2; }
    else { x = innerWidth - kw - m * 2; y = innerHeight - kh - m * 2; }
  }
  x = Math.max(m, Math.min(innerWidth - kw - m, x)); y = Math.max(m, Math.min(innerHeight - kh - m, y));
  kart.style.left = Math.round(x) + 'px'; kart.style.top = Math.round(y) + 'px';
}
function ac(id, otomatik = false) {
  const r = R[id];
  if (!r) return false;
  /* Anlatılan öğeler kapalı bir bölümdeyse bölüm rehber boyunca açılır */
  if (D) kapat(true);
  const geriAl = r.once ? r.once() : null;
  const l = r.adimlar.filter(a => !a[3] || (a[3] === 'varsa' ? !!hedefBul(a[0]) : a[3]()));
  if (!l.length) { if (geriAl) geriAl(); return false; }
  kur();
  D = {geriAl, id, r, l, i: 0, onceki: document.activeElement, otomatik, dar: VS.st.mod === 'tasarla' ? $('#v-tasarla').dataset.dar : ''};
  const k = $('#rh-katman');
  k.querySelector('#rh-gizle').checked = kapali().includes(id);
  k.hidden = false;
  document.body.classList.add('rh-acik');
  const g = oku(sessionStorage, GOSTERILDI); if (!g.includes(id)) { g.push(id); yaz(sessionStorage, GOSTERILDI, g); }
  git(0);
  return true;
}
function kapat(sessiz) {
  if (!D) return;
  const k = $('#rh-katman'), id = D.id, gizle = k.querySelector('#rh-gizle').checked, l = kapali();
  if (gizle && !l.includes(id)) { l.push(id); yaz(localStorage, KAPALI, l); }
  if (!gizle && l.includes(id)) yaz(localStorage, KAPALI, l.filter(x => x !== id));
  const onceki = D.onceki, dar = D.dar, geriAl = D.geriAl;
  D = null;
  if (geriAl) geriAl();
  if (dar && VS.st.mod === 'tasarla' && VS.ekran && VS.ekran.tek() && $('#v-tasarla').dataset.dar !== dar) VS.darSekme(dar);
  k.hidden = true;
  document.body.classList.remove('rh-acik');
  if (!sessiz && onceki && onceki.focus && onceki.isConnected) try { onceki.focus({preventScroll: true}); } catch (e) { /* odak geri verilemedi */ }
  dugmeGuncelle();
}

/* ---------- Kendiliğinden açılma ve rehber düğmesi ---------- */
let zaman = 0;
function kontrol() {
  dugmeGuncelle();
  clearTimeout(zaman);
  zaman = setTimeout(() => {
    dugmeGuncelle();
    if (D || !otomatikAcik() || engelli()) return;
    const id = baglam();
    if (!id || kapali().includes(id) || oku(sessionStorage, GOSTERILDI).includes(id)) return;
    if (id === 'oyna') { const b = $('#brifing'); if (b && !b.hidden) return; }
    ac(id, true);
  }, 900);
}
function dugmeGuncelle() {
  const b = $('#b-rehber');
  if (!b) return;
  const id = baglam();
  b.hidden = !id;
  b.setAttribute('aria-label', t('Bu ekranın rehberi'));
  b.title = t('Bu ekranın rehberi');
}
const dugme = $('#b-rehber');
if (dugme) dugme.addEventListener('click', () => { const id = baglam(); if (id) ac(id); });
document.addEventListener('odak:oturum', kontrol);
/* Oyunda brifing kapanınca rehber açılabilir */
document.addEventListener('click', e => { if (e.target.closest('#br-basla')) kontrol(); });

VS.rehber = {
  ac, kapat: () => kapat(), kontrol, baglam, acikMi: () => !!D,
  sifirla() { yaz(localStorage, KAPALI, []); yaz(sessionStorage, GOSTERILDI, []); },
  liste: () => Object.keys(R), adimlar: id => (R[id] ? R[id].adimlar.map(a => [a[1], a[2]]) : []), ad: id => (R[id] ? R[id].ad : '')
};
}
