/* Sitedeki tüm grafiklerin altına aynı düzende yorum ekler:
   Ne gösteriyor? · Eksenler ve eğriler · Kilit nokta · Değişince ne olur? · Kısa not
   Yeni bir grafik eklersen SEMA'ya (yan panel şemaları, başlığa göre) ya da
   KIMLIK'e (sayfadaki grafikler, kutunun id'sine göre) bir kayıt eklemen yeterli. */
(function () {
  "use strict";
  var css = document.createElement("style");
  css.textContent =
    ".ac{border-left:4px solid var(--accent);padding:6px 0 6px 10px;margin:8px 0 12px;font-size:13px;line-height:1.55;color:var(--text)}" +
    ".ac h4{font-size:13px;margin:8px 0 3px;font-weight:700}.ac h4:first-of-type{margin-top:4px}" +
    ".ac p{margin:0 0 4px;color:var(--text)}.ac ul{margin:2px 0 4px;padding-left:18px}.ac li{margin:0 0 3px}" +
    ".ac .etk{display:inline-block;background:var(--accent);color:#fff;border-radius:999px;padding:1px 9px;font-size:11.5px;font-weight:600;margin-bottom:2px}" +
    ".ac .kn{background:var(--line);border-radius:8px;padding:6px 8px;margin-top:6px;font-size:12.5px}";
  document.head.appendChild(css);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* Her kayıt: konu, ne (tek cümle), bolum: [[başlık, [madde, ...]], ...], not (kısa not) */
  var SEMA = {
    "Arz ve talep: piyasa dengesi": {
      konu: "Dış ticaret işlemine giriş",
      ne: "Bir malın piyasasında fiyat ile alınıp satılan miktarın nasıl belirlendiğini.",
      bolum: [
        ["Eksenler ve eğriler", [
          "<b>Dikey eksen (Price, fiyat):</b> ürünün birim fiyatıdır.",
          "<b>Yatay eksen (Quantity, miktar):</b> piyasada alınıp satılan ürün miktarıdır.",
          "<b>Talep eğrisi (Demand, kırmızı):</b> tüketicilerin farklı fiyatlarda almak istediği miktardır. Fiyat düştükçe talep artar, yükseldikçe azalır (negatif eğimli).",
          "<b>Arz eğrisi (Supply, mavi):</b> üreticilerin farklı fiyatlarda satmak istediği miktardır. Fiyat yükseldikçe arz artar, düştükçe azalır (pozitif eğimli)."]],
        ["Piyasa dengesi (Equilibrium)", [
          "İki eğrinin kesiştiği yeşil nokta denge noktasıdır.",
          "Bu noktada tüketicinin almak istediği miktar ile üreticinin satmak istediği miktar eşittir. Kesikli yatay çizgi denge fiyatını (P*), kesikli dikey çizgi denge miktarını (Q*) verir."]],
        ["Dengeden sapmalarda ne olur?", [
          "<b>Fiyat dengenin üzerindeyse:</b> üreticiler daha çok satmak ister, alıcılar daha az alır. Arz fazlası oluşur ve rekabet fiyatı aşağı çeker.",
          "<b>Fiyat dengenin altındaysa:</b> alıcılar daha çok ister, üreticiler daha az sunar. Talep fazlası (kıtlık) oluşur ve fiyat yukarı baskılanır."]]
      ],
      not: "Grafik, diğer koşullar sabitken fiyat ile miktar arasındaki temel ilişkiyi özetler. Gelir, girdi maliyeti, vergi, gümrük tarifesi ya da beklenti gibi dışsal şoklar eğrinin tamamını sağa veya sola kaydırır ve yeni bir denge oluşur. Örneğin ithal girdiye konan tarife arz eğrisini sola kaydırır: denge fiyatı yükselir, miktar düşer."
    },
    "Üretim olanakları sınırı (1 saatlik emek)": {
      konu: "Klasik teoriler: mutlak ve karşılaştırmalı üstünlük",
      ne: "İki ülkenin bir saatlik emekle üretebileceği kumaş ve şarap bileşimlerini ve hangi ülkenin hangi malda uzmanlaşması gerektiğini.",
      bolum: [
        ["Eksenler ve doğrular", [
          "<b>Yatay eksen:</b> kumaş miktarı. <b>Dikey eksen:</b> şarap miktarı.",
          "<b>Mavi doğru (A ülkesi) ve turuncu doğru (B ülkesi):</b> her ülkenin üretim olanakları sınırıdır. Doğrunun üzerindeki her nokta, tüm emeğin kullanıldığı bir üretim bileşimidir.",
          "<b>Doğrunun eğimi:</b> bir birim kumaş için vazgeçilen şarap miktarı, yani fırsat maliyetidir."]],
        ["Kilit nokta", [
          "Tablodaki fırsat maliyetini karşılaştır: kumaşın fırsat maliyeti A'da 0,67, B'de 2 şaraptır. Fırsat maliyeti düşük olan ülke o malda karşılaştırmalı üstündür.",
          "A kumaşta, B şarapta uzmanlaşıp ticaret yaparsa iki ülke de kendi doğrusunun dışında bir bileşim tüketebilir."]],
        ["Değişince ne olur?", [
          "Bir ülkede verimlilik artarsa doğrusu dışa doğru kayar. Eğim değişirse karşılaştırmalı üstünlük el değiştirebilir.",
          "İki ülkenin eğimi aynı olsaydı fırsat maliyetleri eşit olur, ticaretten kazanç kalmazdı."]]
      ],
      not: "Ricardo modeli emeği tek üretim faktörü ve fırsat maliyetini sabit varsayar; bu yüzden sınırlar düz doğrudur. Mutlak üstünlüğün olmaması ticareti engellemez, belirleyici olan karşılaştırmalı üstünlüktür."
    },
    "Ticaretle üretim olanaklarının dışında tüketim": {
      konu: "Üretim olanakları sınırı ve ticaret hadleri",
      ne: "Bir ülkenin kendi üretim sınırı ile ticaret sayesinde ulaşabildiği tüketim noktasını.",
      bolum: [
        ["Eksenler ve eğriler", [
          "<b>Yatay eksen:</b> X malı. <b>Dikey eksen:</b> Y malı.",
          "<b>Mavi eğri:</b> üretim olanakları sınırıdır. Dışa bükük olması, bir maldan daha çok üretildikçe fırsat maliyetinin arttığını gösterir.",
          "<b>Kesikli doğru:</b> dünya fiyat oranı, yani ticaret hadleridir. Eğimi iki malın göreli fiyatını verir."]],
        ["Kilit nokta", [
          "Mavi nokta üretim noktasıdır: ticaret hadleri doğrusunun eğriye teğet olduğu yerdir.",
          "Yeşil nokta tüketim noktasıdır ve eğrinin dışında kalır. Ülke ticaretle, tek başına üretebileceğinden fazlasını tüketir."]],
        ["Değişince ne olur?", [
          "İhraç malının dünya fiyatı yükselirse (ticaret hadleri iyileşirse) doğru dikleşir, tüketim noktası daha da dışarı çıkar.",
          "Ticaret hadleri kötüleşirse aynı ihracatla daha az ithalat yapılır, refah kazancı küçülür."]]
      ],
      not: "Ticaret hadleri = ihracat fiyatları / ithalat fiyatları. Haberde geçen petrol fiyatı artışı, enerji ithalatçısı bir ülke için ticaret hadlerinin kötüleşmesi demektir."
    },
    "Tarife refah etkisi (küçük ülke)": {
      konu: "Korumacılık ve tarifeler",
      ne: "İthalata konan gümrük vergisinin (tarifenin) kimi kazandırıp kimi kaybettirdiğini.",
      bolum: [
        ["Kaydırıcı ve çubuklar", [
          "<b>Kaydırıcı:</b> tarife oranını %0 ile %50 arasında değiştirir. Üstteki satır iç fiyatı ve kalan ithalat miktarını verir.",
          "<b>Tüketici kaybı (kırmızı):</b> fiyat yükseldiği için tüketicinin kaybettiği refahtır.",
          "<b>Üretici kazancı (mavi) ve devlet geliri (turuncu):</b> tüketici kaybının yerli üreticiye ve hazineye geçen kısmıdır.",
          "<b>Ölü ağırlık kaybı (mor):</b> kimseye geçmeyen, topluma net maliyettir."]],
        ["Kilit nokta", [
          "Tüketici kaybı = üretici kazancı + devlet geliri + ölü ağırlık kaybı. Kırmızı çubuk her zaman diğerlerinden uzundur, bu yüzden küçük ülke için tarife net refah kaybı yaratır."]],
        ["Değişince ne olur?", [
          "Tarife arttıkça iç fiyat yükselir, yerli üretim artar, ithalat azalır. Ölü ağırlık kaybı tarifeyle birlikte hızla büyür.",
          "Tarife ithalatı sıfırlayacak kadar yükselirse (yasaklayıcı tarife) devlet geliri de sıfıra düşer."]]
      ],
      not: "Talep 120 − 4P, arz 4P ve dünya fiyatı 10 varsayılmıştır. Büyük ülkede tarife dünya fiyatını düşürebildiği için ticaret hadleri kazancı oluşabilir; bu şema küçük ülke içindir."
    },
    "Ölçek ekonomisi: pazar büyüdükçe birim maliyet düşer": {
      konu: "Yeni ticaret teorileri ve ölçek ekonomileri",
      ne: "Üretim arttıkça birim başına ortalama maliyetin neden düştüğünü ve ticaretin bunu nasıl kullandığını.",
      bolum: [
        ["Eksenler ve eğri", [
          "<b>Yatay eksen:</b> üretim miktarı. <b>Dikey eksen:</b> ortalama (birim) maliyet.",
          "<b>Mavi eğri:</b> ortalama maliyettir. Sabit maliyet daha çok birime bölündükçe eğri aşağı iner."]],
        ["Kilit nokta", [
          "<b>Kırmızı nokta (dar pazar):</b> az üretim, yüksek birim maliyet.",
          "<b>Yeşil nokta (geniş pazar):</b> ticaretle pazar büyür, aynı firma daha çok üretir ve birim maliyet düşer."]],
        ["Değişince ne olur?", [
          "Sabit maliyet büyükse (ör. otomotiv, uçak, yarı iletken) eğri daha dik iner, ölçeğin önemi artar.",
          "Eğri bir noktadan sonra yataylaşır: ek üretimin maliyet avantajı azalır."]]
      ],
      not: "Ortalama maliyet = 100 / Q + 2 varsayılmıştır. Krugman'ın yeni ticaret teorisi, benzer ülkeler arasındaki endüstri içi ticareti ölçek ekonomileri ve ürün çeşitliliğiyle açıklar."
    },
    "Üretimin yenilikçi ülkeden gelişen ülkeye kayması": {
      konu: "Linder teorisi ve ürün yaşam döngüsü",
      ne: "Bir ürünün yaşam döngüsü boyunca üretimin hangi ülkede yoğunlaştığını (Vernon modeli).",
      bolum: [
        ["Eksenler ve eğriler", [
          "<b>Yatay eksen:</b> zaman; Yenilik, Olgunlaşma ve Standartlaşma evreleri.",
          "<b>Dikey eksen:</b> üretim miktarı.",
          "<b>Mavi eğri:</b> yenilikçi ülkenin üretimi. <b>Turuncu eğri:</b> gelişen ülkenin üretimi."]],
        ["Kilit nokta", [
          "Eğrilerin kesiştiği dönemde üretimde ağırlık yenilikçi ülkeden gelişen ülkeye geçer. Bu noktadan sonra yenilikçi ülke ürünü ithal etmeye başlar."]],
        ["Değişince ne olur?", [
          "Ürün ne kadar çabuk standartlaşırsa üretim o kadar erken düşük maliyetli ülkeye kayar.",
          "Teknoloji koruma (patent, ihracat kontrolü) bu kaymayı geciktirebilir."]]
      ],
      not: "Yeniliğin başında yüksek gelir ve nitelikli emek, sonunda düşük maliyet belirleyicidir. Linder ise ticaretin talep yapısı benzer ülkeler arasında yoğunlaştığını söyler."
    },
    "Satıcının maliyet ve risk kapsamı": {
      konu: "Incoterms 2020",
      ne: "Altı Incoterms teslim şeklinde satıcının hangi aşamaya kadar maliyeti ve riski üstlendiğini.",
      bolum: [
        ["Satırlar ve sütunlar", [
          "<b>Satırlar:</b> teslim şekilleri (EXW, FCA, FOB, CIF, DAP, DDP); satıcının yükü aşağı indikçe artar.",
          "<b>Sütunlar:</b> fabrikadan ithalat gümrüğüne kadar olan aşamalar.",
          "<b>Renkli hücre:</b> o aşamanın maliyetini satıcı öder. <b>R harfi:</b> riskin satıcıdan alıcıya geçtiği noktadır."]],
        ["Kilit nokta", [
          "Maliyet ile risk her zaman aynı yerde el değiştirmez. CIF'te satıcı navlunu ve sigortayı varış limanına kadar öder, ama risk mal gemiye yüklendiğinde alıcıya geçer."]],
        ["Ne zaman hangisi?", [
          "EXW alıcıya en çok, DDP satıcıya en çok yük getirir.",
          "FOB ve CIF yalnızca deniz ve iç su yolu taşımasında kullanılır; konteyner ve çok modlu taşımada FCA ve CIP önerilir."]]
      ],
      not: "Incoterms mülkiyetin geçişini ve ödeme şeklini düzenlemez; bunlar satış sözleşmesi ve ödeme yöntemine (ör. akreditif) bağlıdır."
    },
    "Sermaye/emek oranı ve ihracat": {
      konu: "Heckscher-Ohlin teorisi",
      ne: "Ülkelerin, bol olan üretim faktörünü yoğun kullanan malı ihraç ettiğini.",
      bolum: [
        ["Çubuklar", [
          "<b>Çubuk uzunluğu:</b> sermaye/emek oranıdır (en uzun çubuk 3).",
          "Ülke çubukları faktör bolluğunu, mal çubukları üretimde kullanılan faktör yoğunluğunu gösterir."]],
        ["Kilit nokta", [
          "A ülkesi sermaye bol olduğu için sermaye yoğun X malını, B ülkesi emek bol olduğu için emek yoğun Y malını ihraç eder."]],
        ["Değişince ne olur?", [
          "Ticaret, bol faktörün getirisini artırır, kıt faktörün getirisini düşürür (Stolper-Samuelson).",
          "Bir ülkede sermaye birikirse (Rybczynski) sermaye yoğun malın üretimi artar."]]
      ],
      not: "Leontief Paradoksu: ABD verileri, sermaye bol ABD'nin emek yoğun mal ihraç ettiğini gösterdi. Beşerî sermaye ve teknoloji farkları eklenince paradoks büyük ölçüde açıklanır."
    },
    "Belge ve düzenleyen": {
      konu: "Belgeler ve işlem akışı",
      ne: "Bir dış ticaret işleminde kullanılan temel belgeleri ve kimin düzenlediğini.",
      bolum: [
        ["Tablo", [
          "<b>Sol sütun:</b> belge. <b>Sağ sütun:</b> belgeyi düzenleyen taraf."]],
        ["Kilit nokta", [
          "Akreditifte banka malı değil belgeleri inceler. Fatura, çeki listesi ve konşimentodaki tutar, miktar ve mal tanımı birbiriyle tutarlı olmalıdır."]]
      ],
      not: "Konşimento aynı zamanda mülkiyet belgesidir; asıl nüshayı elinde bulunduran malı teslim alabilir."
    },
    "Trend + mevsimsellik + düzensiz bileşen": {
      konu: "Zaman serisi",
      ne: "Bir zaman serisinin trend, mevsimsellik ve düzensiz bileşene ayrılışını.",
      bolum: [
        ["Eksenler ve çizgiler", [
          "<b>Yatay eksen:</b> zaman (48 ay). <b>Dikey eksen:</b> serinin değeri.",
          "<b>Mavi çizgi:</b> gözlenen seri. <b>Turuncu kesikli çizgi:</b> trend, yani uzun dönem yön."]],
        ["Kilit nokta", [
          "Seri ile trend arasındaki düzenli, her yıl tekrar eden dalgalar mevsimselliktir. Geriye kalan küçük, düzensiz sapmalar rassal bileşendir."]],
        ["Okurken dikkat", [
          "Bir ayın artışı mevsimsel olabilir; bu yüzden enflasyon, ihracat gibi veriler çoğunlukla mevsimsellikten arındırılmış olarak ya da geçen yılın aynı ayıyla karşılaştırılır."]]
      ],
      not: "Trend eğimi pozitifse seri uzun dönemde büyür. Tahmin modelleri (ör. ARIMA) bu bileşenleri ayrı ayrı modelleyerek ileriye uzatır."
    },
    "Dağılım grafiği ve en küçük kareler doğrusu": {
      konu: "Regresyon",
      ne: "İki değişken arasındaki ilişkiyi ve bu ilişkiye en iyi uyan doğruyu.",
      bolum: [
        ["Eksenler, noktalar ve doğru", [
          "<b>Yatay eksen:</b> açıklayıcı değişken (x). <b>Dikey eksen:</b> açıklanan değişken (y).",
          "<b>Mavi noktalar:</b> gözlemler. <b>Turuncu doğru:</b> en küçük kareler doğrusudur; noktaların doğruya dikey uzaklıklarının karelerinin toplamını en aza indirir."]],
        ["Kilit nokta", [
          "Altındaki denklemde eğim, x bir birim artınca y'nin ortalama ne kadar değiştiğini verir.",
          "R² 0 ile 1 arasındadır; y'deki değişimin ne kadarının x ile açıklandığını gösterir."]],
        ["Okurken dikkat", [
          "Noktalar doğrudan uzaklaştıkça R² düşer. Güçlü ilişki nedensellik demek değildir."]]
      ],
      not: "Ekonometride eğimin istatistiksel olarak anlamlı olup olmadığına t testi ve p değeriyle bakılır."
    },
    "ln(ticaret) ve ln(GSYH çarpımı / mesafe)": {
      konu: "Gravity modeli",
      ne: "İki ülke arasındaki ticaretin ekonomik büyüklük ve mesafeyle nasıl ilişkili olduğunu.",
      bolum: [
        ["Eksenler ve doğru", [
          "<b>Yatay eksen:</b> ln(GSYH çarpımı / mesafe). <b>Dikey eksen:</b> ln(ticaret hacmi).",
          "Her nokta bir ülke çiftidir. Turuncu doğru ortalama ilişkiyi gösterir."]],
        ["Kilit nokta", [
          "Doğru yukarı eğimlidir: ülkeler büyüdükçe ve birbirine yaklaştıkça ticaretleri artar. Logaritmik eksende eğim esnekliği verir (≈1 ise GSYH %1 artınca ticaret %1 artar)."]],
        ["Okurken dikkat", [
          "Doğrunun üstündeki çiftler beklenenden fazla ticaret yapar (ortak dil, gümrük birliği, sınır komşuluğu). Altındakiler beklenenden az yapar (yüksek tarife, siyasi gerilim)."]]
      ],
      not: "Türkiye'nin AB ile gümrük birliği, gravity modelinde Türkiye-AB ticaretinin mesafe ve büyüklüğün öngördüğünden yüksek çıkmasının nedenlerinden biridir."
    },
    "Başabaş analizi": {
      konu: "Maliyet analizi ve başabaş noktası",
      ne: "Satış miktarına göre toplam gelirin toplam maliyete nerede eşitlendiğini.",
      bolum: [
        ["Eksenler ve doğrular", [
          "<b>Yatay eksen:</b> satış miktarı. <b>Dikey eksen:</b> tutar (₺).",
          "<b>Mavi doğru (gelir):</b> sıfırdan başlar, eğimi satış fiyatıdır.",
          "<b>Turuncu doğru (toplam maliyet):</b> sabit gider kadar yukarıdan başlar, eğimi birim değişken maliyettir."]],
        ["Kilit nokta", [
          "Yeşil nokta başabaş noktasıdır: gelir = toplam maliyet. Bu miktarın solunda zarar, sağında kâr edilir."]],
        ["Değişince ne olur?", [
          "Sabit gider artarsa turuncu doğru yukarı kayar, başabaş miktarı sağa gider.",
          "Satış fiyatı artarsa ya da birim maliyet düşerse katkı payı büyür, başabaş miktarı sola gelir."]]
      ],
      not: "Başabaş miktarı = sabit gider / (fiyat − birim değişken maliyet). Kutulara kendi rakamlarını yazarak dene."
    },
    "Net bugünkü değer (NPV)": {
      konu: "İşletme finansmanı ve yatırım kararları",
      ne: "Bir yatırımın gelecekteki nakit akışlarının bugünkü değerinin, başlangıç yatırımını karşılayıp karşılamadığını.",
      bolum: [
        ["Eksenler ve çizgiler", [
          "<b>Yatay eksen:</b> yıl. <b>Dikey eksen:</b> kümülatif bugünkü değer (₺).",
          "<b>Mavi çizgi:</b> eksi yatırım tutarından başlar, her yılın iskonto edilmiş nakit akışı eklendikçe yükselir.",
          "<b>Kırmızı kesikli çizgi:</b> sıfır düzeyidir."]],
        ["Kilit nokta", [
          "Mavi çizginin sıfırı kestiği yıl iskontolu geri ödeme süresidir. Son yıldaki değer NPV'dir: pozitifse proje değer yaratır."]],
        ["Değişince ne olur?", [
          "İskonto oranı (faiz) artarsa gelecekteki nakit akışları daha az değerli olur, çizgi aşağı iner ve NPV düşer.",
          "Nakit akışı ya da süre artarsa çizgi daha yükseğe çıkar."]]
      ],
      not: "NPV = −yatırım + Σ nakit akışı / (1 + oran)^yıl. Politika faizinin yükselmesi şirketlerin yatırım iştahını bu yüzden azaltır."
    },
    "Porter'ın Beş Gücü": {
      konu: "Stratejik yönetim ve rekabet",
      ne: "Bir sektörün kârlılığını belirleyen beş rekabet gücünü.",
      bolum: [
        ["Kutular", [
          "<b>Ortadaki kutu, sektör içi rekabet:</b> mevcut firmaların fiyat, kalite ve pazar payı mücadelesi.",
          "<b>Yeni girenlerin tehdidi:</b> sektöre kolay giriliyorsa kârlar aşınır.",
          "<b>Tedarikçilerin pazarlık gücü:</b> tedarikçi az ise girdi fiyatını onlar belirler.",
          "<b>Alıcıların pazarlık gücü:</b> alıcı az ve büyükse fiyatı aşağı çeker.",
          "<b>İkame ürün tehdidi:</b> aynı ihtiyacı başka ürün karşılıyorsa fiyata tavan oluşur."]],
        ["Kilit nokta", [
          "Beş güç ne kadar güçlüyse sektörün kâr potansiyeli o kadar düşüktür. Analizde her gücü düşük, orta, yüksek diye puanla."]]
      ],
      not: "Gümrük tarifesi ya da ithalat kotası yabancı rakiplerin girişini zorlaştırdığı için yerli sektörde yeni girenlerin tehdidini azaltır."
    },
    "Ekonomik sipariş miktarı (EOQ)": {
      konu: "Depolama ve stok yönetimi",
      ne: "Bir seferde ne kadar sipariş verildiğinde yıllık toplam stok maliyetinin en düşük olduğunu.",
      bolum: [
        ["Eksenler ve eğriler", [
          "<b>Yatay eksen:</b> bir seferdeki sipariş miktarı. <b>Dikey eksen:</b> yıllık maliyet (₺).",
          "<b>Turuncu (stok tutma):</b> sipariş büyüdükçe depoda daha çok mal durur, maliyet artar.",
          "<b>Mavi (sipariş):</b> sipariş büyüdükçe yılda daha az sipariş verilir, maliyet düşer.",
          "<b>Yeşil (toplam):</b> ikisinin toplamıdır, U biçimindedir."]],
        ["Kilit nokta", [
          "Kırmızı nokta EOQ'dur: toplam maliyetin en düşük olduğu, iki maliyetin birbirine eşitlendiği miktar."]],
        ["Değişince ne olur?", [
          "Sipariş maliyeti (ör. navlun, gümrük masrafı) artarsa EOQ büyür: daha seyrek ve büyük sipariş verilir.",
          "Stok tutma maliyeti (faiz, depo kirası) artarsa EOQ küçülür."]]
      ],
      not: "EOQ = √(2·D·S / H). Faizlerin yükselmesi stok tutmayı pahalılaştırdığı için firmaları daha küçük partilerle çalışmaya iter."
    },
    "Taşıma modlarının göreli karşılaştırması": {
      konu: "Deniz, karayolu, demiryolu ve havayolu taşımacılığı",
      ne: "Dört taşıma modunu maliyet, hız, kapasite ve emisyon açısından karşılaştırır.",
      bolum: [
        ["Çubuklar", [
          "Her çubuk 1-5 arası göreli puandır (5 en yüksek).",
          "Birim maliyet ve emisyonda yüksek puan kötüdür; hız ve kapasitede yüksek puan iyidir."]],
        ["Kilit nokta", [
          "Deniz yolu en ucuz ve en yüksek kapasiteli ama en yavaş moddur. Hava yolu en hızlı ama en pahalı ve en kirletici moddur. Seçim malın değerine, aciliyetine ve hacmine göre yapılır."]]
      ],
      not: "Puanlar genel eğilimdir; gerçek değerler rota, yük ve döneme göre değişir. Süveyş ya da Kızıldeniz aksamaları deniz yolunun hız ve maliyet puanını kötüleştirir."
    },
    "Kamçı etkisi: talep dalgası zincirde büyür": {
      konu: "Tedarik zinciri yönetimi ve dayanıklılık",
      ne: "Tüketici talebindeki küçük dalgalanmanın tedarik zincirinde yukarı çıktıkça nasıl büyüdüğünü.",
      bolum: [
        ["Eksenler ve çizgiler", [
          "<b>Yatay eksen:</b> zaman. <b>Dikey eksen:</b> talep veya sipariş miktarı.",
          "Her çizgi zincirin bir halkasıdır: perakende (mavi), toptan (turuncu), üretici (mor), tedarikçi (kırmızı)."]],
        ["Kilit nokta", [
          "Zincirde yukarı çıktıkça dalganın genliği büyür. Perakendedeki küçük artış, tedarikçiye çok büyük bir sipariş dalgası olarak ulaşır."]],
        ["Neden olur, nasıl azalır?", [
          "Her halka güvenlik stoku ekleyerek ve toplu sipariş vererek dalgayı büyütür.",
          "Satış verisinin zincirde paylaşılması ve daha sık, küçük siparişler etkiyi azaltır."]]
      ],
      not: "Pandemi döneminde çip ve konteyner kıtlığı, ardından gelen stok fazlası kamçı etkisinin bilinen örneklerindendir."
    },
    "Aşırı öğrenme: eğitim ve doğrulama hatası": {
      konu: "Makine öğrenmesi yöntemleri",
      ne: "Model karmaşıklaştıkça eğitim hatası ile doğrulama hatasının nasıl ayrıştığını.",
      bolum: [
        ["Eksenler ve eğriler", [
          "<b>Yatay eksen:</b> model karmaşıklığı. <b>Dikey eksen:</b> hata.",
          "<b>Mavi (eğitim hatası):</b> model karmaşıklaştıkça sürekli düşer.",
          "<b>Kırmızı (doğrulama hatası):</b> önce düşer, sonra yükselir."]],
        ["Kilit nokta", [
          "Yeşil nokta en iyi karmaşıklıktır: doğrulama hatasının en düşük olduğu yer. Sağında model veriyi ezberler (aşırı öğrenme), solunda ilişkiyi yakalayamaz (eksik öğrenme)."]]
      ],
      not: "Bu yüzden model, eğitimde görmediği ayrı bir veriyle (doğrulama ya da test verisi) değerlendirilir."
    },
    "Ölçekleme eğilimi: hesaplama arttıkça kayıp düşer": {
      konu: "Büyük dil modelleri ve üretken yapay zekâ",
      ne: "Eğitimde kullanılan hesaplama gücü arttıkça modelin hatasının (kaybın) nasıl düştüğünü.",
      bolum: [
        ["Eksenler ve eğri", [
          "<b>Yatay eksen:</b> eğitim hesaplamasının logaritması; her birim 10 kat fazla hesaplama demektir.",
          "<b>Dikey eksen:</b> kayıp, yani modelin hata ölçüsü."]],
        ["Kilit nokta", [
          "Eğri başta hızlı düşer, sonra bir tabana yaklaşır: ek hesaplamanın getirisi azalır."]]
      ],
      not: "Azalan getiri, yapay zekâ şirketlerinin veri merkezi ve çip yatırımlarının neden bu kadar büyüdüğünü açıklar."
    }
  };

  /* Sayfadaki grafik kutuları: id -> açıklama */
  var KIMLIK = {
    enfGraf: {
      ne: "Resmî enflasyon tahmini (OVP) ile piyasa katılımcılarının beklentisini yıl yıl karşılaştırır.",
      bolum: [
        ["Çubuklar", [
          "Her grup bir yılı gösterir. <b>Mavi çubuk:</b> Orta Vadeli Program (OVP) tahmini. <b>Turuncu çubuk:</b> TCMB Piyasa Katılımcıları Anketi beklentisi.",
          "Sağdaki sayı yıllık enflasyon yüzdesidir. Çubuklar her grubun en büyük değerine göre ölçeklenir."]],
        ["Kilit nokta", [
          "Turuncu çubuk maviden uzunsa piyasa, enflasyonun hükümet hedefinden yüksek kalacağını düşünüyor demektir. Aradaki fark politikaya duyulan güvenin bir göstergesidir."]],
        ["Fark açılırsa ne olur?", [
          "Beklenti hedefin üstündeyse fiyat ve ücret artışları yüksek beklentiye göre ayarlanır; Merkez Bankası faizi daha uzun süre yüksek tutmak zorunda kalabilir.",
          "Beklenti hedefe yaklaşırsa faiz indirimine alan açılır."]]
      ],
      not: "Anket her ay yenilenir. Tek bir ayın farkından çok, farkın aylar içinde daralıp daralmadığını izlemek daha bilgilendiricidir."
    },
    faizGraf: {
      ne: "Politika faizini enflasyonla karşılaştırarak reel faizi gösterir.",
      bolum: [
        ["Çubuklar", [
          "<b>Mavi:</b> TCMB politika faizi. <b>Turuncu:</b> gerçekleşen yıllık enflasyon (TÜFE). <b>Mor:</b> 12 ay sonrası enflasyon beklentisi.",
          "<b>Yeşil çubuklar:</b> reel faiz, yani faizin enflasyondan arındırılmış hâli. Biri gerçekleşen enflasyona, diğeri beklentiye göre hesaplanır.",
          "Çubuk uzunluğu %40'a göre ölçeklenir."]],
        ["Kilit nokta", [
          "Mavi çubuk turuncudan uzunsa reel faiz pozitiftir: TL'de tasarruf enflasyona karşı değer kazanır. Kısaysa reel faiz negatiftir."]],
        ["Değişince ne olur?", [
          "Reel faiz yükselirse kredi pahalanır, talep yavaşlar, TL varlıklar cazip hâle gelir; enflasyonun düşmesi beklenir.",
          "Enflasyon faizden hızlı düşerse faiz değişmese bile reel faiz yükselir; buna pasif sıkılaşma denir."]]
      ],
      not: "Yatırım ve tasarruf kararları ileriye dönük olduğu için beklentiye göre hesaplanan reel faiz daha anlamlıdır."
    },
    grafik: {
      ne: "Seçtiğin varlığın kapanış fiyatının zaman içindeki seyrini.",
      bolum: [
        ["Eksenler ve çizgiler", [
          "<b>Dikey eksen:</b> fiyat (₺, $, puan ya da %). <b>Yatay eksen:</b> tarih; başlangıç, orta ve bitiş günü yazar.",
          "<b>Renkli çizgi:</b> günlük kapanış fiyatıdır. Dönem sonundaki fiyat başlangıçtan yüksekse yeşil, düşükse kırmızıdır.",
          "<b>Turuncu kesikli çizgi (açıksa):</b> son 20 günün ortalaması (SMA 20)."]],
        ["Kilit nokta", [
          "Fiyat 20 günlük ortalamanın üzerindeyse kısa vadeli eğilim yukarı, altındaysa aşağı kabul edilir. İmleci grafik üzerinde gezdirerek tek bir günün fiyatını görebilirsin."]],
        ["Okurken dikkat", [
          "Dönem seçimi hikâyeyi değiştirir: aynı varlık 1 ayda düşüşte, 1 yılda yükselişte görünebilir.",
          "Dikey eksen sıfırdan başlamaz; küçük bir değişim büyük görünebilir. Değişim yüzdesine bak."]]
      ],
      not: "Fiyatlar gecikmeli olabilir ve yatırım tavsiyesi değildir. Bir fiyat hareketini yorumlarken aynı günün haberlerine bak: faiz kararı, kur, emtia fiyatı."
    }
  };

  function blok(m) {
    var d = document.createElement("div"); d.className = "ac";
    d.innerHTML = (m.konu ? '<span class="etk">Konu: ' + esc(m.konu) + "</span>" : "") +
      "<h4>Ne gösteriyor?</h4><p>" + m.ne + "</p>" +
      m.bolum.map(function (b) { return "<h4>" + b[0] + "</h4><ul>" + b[1].map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; }).join("") +
      (m.not ? '<div class="kn"><b>Kısa not:</b> ' + m.not + "</div>" : "");
    return d;
  }

  function isle() {
    /* 1. Yan paneldeki şemalar (h3 başlıklı kutular): yorum, kutunun sonuna */
    document.querySelectorAll(".yp h3").forEach(function (h) {
      if (h.getAttribute("data-ac")) return;
      var m = SEMA[h.textContent.trim()];
      if (!m) return;
      h.setAttribute("data-ac", "1");
      var son = h.nextElementSibling, s = son;
      while (s && s.tagName !== "H3") { son = s; s = s.nextElementSibling; }
      var alt = son && son.classList && son.classList.contains("alt") ? son : null;
      if (alt) alt.style.display = "none";
      (son || h).parentNode.insertBefore(blok(m), (son || h).nextSibling);
    });

    /* 2. "Grafikler" başlığı */
    document.querySelectorAll(".yp h2").forEach(function (h) {
      if (h.getAttribute("data-ac") || h.textContent.trim() !== "Grafikler") return;
      h.setAttribute("data-ac", "1");
      var p = document.createElement("div"); p.className = "alt";
      p.style.cssText = "font-size:12.5px;margin:0 0 6px";
      p.innerHTML = "Soldaki kavramı anlatan <b>öğretici şemalar</b>. Gerçek veri değildir, fikri göstermek için varsayılan değerlerle çizilmiştir.";
      h.parentNode.insertBefore(p, h.nextSibling);
    });

    /* 3. Sayfadaki grafikler (id ile) */
    Object.keys(KIMLIK).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || !el.firstChild || el.getAttribute("data-ac")) return;
      el.setAttribute("data-ac", "1");
      var yer = id === "grafik" ? document.getElementById("ist") || el : el;
      yer.parentNode.insertBefore(blok(KIMLIK[id]), yer.nextSibling);
    });
  }

  var z = null;
  function planla() { clearTimeout(z); z = setTimeout(function () { try { isle(); } catch (e) { } }, 120); }
  new MutationObserver(planla).observe(document.body, { childList: true, subtree: true });
  planla();
})();
