(function () {
  "use strict";
  var css = document.createElement("style");
  css.textContent =
    ".ac{border-left:4px solid var(--accent);background:var(--bg,transparent);padding:6px 0 6px 10px;margin:6px 0 10px;font-size:12.5px;line-height:1.5;color:var(--text)}" +
    ".ac b{font-weight:700}.ac div{margin:0 0 3px}.ac ul{margin:3px 0 0;padding-left:16px}.ac li{margin:0 0 2px}" +
    ".ac .etk{display:inline-block;background:var(--accent);color:#fff;border-radius:999px;padding:1px 9px;font-size:11.5px;font-weight:600}" +
    ".col .sy{font-size:10.5px;font-weight:700;color:var(--text);min-height:12px}" +
    ".cols .col i{position:relative}";
  document.head.appendChild(css);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* Sağdaki şemalar: başlık -> konu, ne gösteriyor, nasıl okunur */
  var SEMA = {
    "Üretim olanakları sınırı (1 saatlik emek)": ["Klasik teoriler: mutlak ve karşılaştırmalı üstünlük",
      "İki ülkenin (A ve B), bir saatlik emekle üretebileceği kumaş ve şarap bileşimlerini.",
      ["Yatay eksen kumaş, dikey eksen şarap miktarıdır.", "Her doğru bir ülkenin üretim sınırıdır. Doğrunun eğimi, bir malı üretmek için vazgeçilen diğer malı (fırsat maliyetini) gösterir.", "Tablo bu fırsat maliyetlerini sayıyla verir. Fırsat maliyeti düşük olan ülke o malda karşılaştırmalı üstündür."]],
    "Ticaretle üretim olanaklarının dışında tüketim": ["Üretim olanakları sınırı ve ticaret hadleri",
      "Bir ülkenin kendi üretim sınırı ile ticaretle ulaşabildiği tüketim noktasını.",
      ["Mavi eğri ülkenin üretim sınırıdır. Mavi nokta ülkenin ürettiği bileşimdir.", "Kesikli doğru dünya fiyat oranını (ticaret hadlerini) gösterir. Eğimi ne kadar dikse bir mal o kadar pahalıdır.", "Yeşil nokta eğrinin dışında kalır: ticaret sayesinde ülke kendi üretebileceğinden fazlasını tüketebilir."]],
    "Tarife refah etkisi (küçük ülke)": ["Korumacılık ve tarifeler",
      "İthalata konan bir gümrük vergisinin (tarifenin) kimin kazandığını, kimin kaybettiğini.",
      ["Kaydırıcıyı oynatarak tarife oranını (%0-50) değiştir.", "Tüketici kaybı yüksek fiyattan doğar. Üretici kazancı ve devlet geliri bunun bir kısmını karşılar.", "Karşılanmayan kısım ölü ağırlık kaybıdır: tarifenin topluma net maliyetidir."]],
    "Ölçek ekonomisi: pazar büyüdükçe birim maliyet düşer": ["Yeni ticaret teorileri ve ölçek ekonomileri",
      "Üretim arttıkça birim başına ortalama maliyetin neden düştüğünü.",
      ["Yatay eksen üretim miktarı, dikey eksen ortalama maliyettir.", "Kırmızı nokta dar pazarı (az üretim, yüksek maliyet), yeşil nokta geniş pazarı (çok üretim, düşük maliyet) gösterir.", "Sabit maliyet daha çok birime bölündüğü için eğri sağa doğru aşağı iner. Ticaret pazarı büyüttüğü için maliyeti düşürür."]],
    "Üretimin yenilikçi ülkeden gelişen ülkeye kayması": ["Linder teorisi ve ürün yaşam döngüsü",
      "Bir ürünün yaşam döngüsü boyunca üretimin hangi ülkede yoğunlaştığını (Vernon modeli).",
      ["Yatay eksen zamandır: Yenilik, Olgunlaşma, Standartlaşma.", "Çanın yüksek olduğu dönem, o ülkenin üretimde ağırlığının en fazla olduğu dönemdir.", "Ürün standartlaştıkça üretim yenilikçi ülkeden düşük maliyetli ülkeye kayar."]],
    "Satıcının maliyet ve risk kapsamı": ["Incoterms 2020",
      "Altı Incoterms teslim şeklinde satıcının hangi aşamaya kadar maliyeti üstlendiğini.",
      ["Satırlar teslim şekilleridir (EXW, FCA, FOB, CIF, DAP, DDP), sütunlar fabrikadan ithalat gümrüğüne kadar olan aşamalardır.", "Renkli hücre: o aşamanın maliyetini satıcı öder.", "R harfi riskin satıcıdan alıcıya geçtiği noktayı gösterir. CIF'te maliyet varış limanına kadar, risk ise yüklemede geçer."]],
    "Sermaye/emek oranı ve ihracat": ["Heckscher-Ohlin teorisi",
      "Sermaye bol ülkenin sermaye yoğun malı, emek bol ülkenin emek yoğun malı ihraç ettiğini.",
      ["Çubuk uzunluğu sermaye/emek oranını gösterir; en uzun çubuk 3'e eşittir.", "A ülkesi (sermaye bol) ile sermaye yoğun Mal X, B ülkesi (emek bol) ile emek yoğun Mal Y eşleşir.", "Ülkeler bol olan üretim faktörünü yoğun kullanan malı ihraç eder."]],
    "Belge ve düzenleyen": ["Belgeler ve işlem akışı",
      "Bir dış ticaret işleminde kullanılan temel belgeleri ve onları kimin düzenlediğini.",
      ["Sol sütun belge, sağ sütun belgeyi düzenleyen taraftır (ihracatçı, taşıyıcı, yetkili kurum vb.).", "Haberlerde geçen bir belgeyi bu tabloda bulup kimin sorumlu olduğuna bakabilirsin."]],
    "İşlem akışı": ["Dış ticaret işlemine giriş",
      "Bir ihracat işleminin sözleşmeden gümrük işlemlerine kadar sırasını.",
      ["Sıra numaraları adımların gerçek sırasıdır.", "Bir haber akışta bir aşamayı ilgilendiriyorsa (ör. akreditif, konşimento), o adımın işlemin neresinde olduğunu buradan görebilirsin."]],
    "Trend + mevsimsellik + düzensiz bileşen": ["Zaman serisi",
      "Bir zaman serisinin üç parçaya ayrılışını: trend, mevsimsellik ve düzensiz bileşen.",
      ["Yatay eksen aydır (48 ay), dikey eksen serinin değeridir.", "Kesikli çizgi trenddir (uzun dönem yön). Mavi çizgi gerçek seridir.", "İkisi arasındaki düzenli dalgalar mevsimselliği, küçük sapmalar düzensiz bileşeni gösterir."]],
    "Dağılım grafiği ve en küçük kareler doğrusu": ["Regresyon",
      "İki değişken arasındaki ilişkiyi ve en iyi uyan doğruyu.",
      ["Her nokta bir gözlemdir (x ve y değerleri).", "Doğru, noktalara en küçük kareler yöntemiyle uydurulur. Altındaki satır doğrunun denklemini ve R² değerini verir.", "R² 1'e yaklaştıkça x, y'yi daha iyi açıklar."]],
    "ln(ticaret) ve ln(GSYH çarpımı / mesafe)": ["Gravity modeli",
      "İki ülke arasındaki ticaretin, ekonomik büyüklük ve mesafeyle nasıl ilişkili olduğunu.",
      ["Yatay eksen ln(GSYH çarpımı / mesafe), dikey eksen ln(ticaret) değeridir.", "Doğru yukarı doğruysa ekonomi büyüdükçe ve mesafe azaldıkça ticaret artar."]],
    "Başabaş analizi": ["Maliyet analizi ve başabaş noktası",
      "Satış miktarına göre toplam gelir ile toplam maliyetin nerede eşitlendiğini.",
      ["Sabit maliyet, birim fiyat ve birim değişken maliyeti kutulara yaz.", "Gelir doğrusu maliyet doğrusunu hangi miktarda keserse orası başabaş noktasıdır.", "Bu miktarın altında zarar, üstünde kâr edilir."]],
    "Net bugünkü değer (NPV)": ["İşletme finansmanı ve yatırım kararları",
      "Bir yatırımın gelecekteki nakit akışlarının bugünkü değerinin başlangıç yatırımından büyük olup olmadığını.",
      ["Yatırım tutarı, yıllık nakit akışı, yıl sayısı ve iskonto oranını gir.", "NPV pozitifse yatırım değer yaratır, negatifse yaratmaz.", "İskonto oranı arttıkça NPV düşer: gelecekteki paranın bugünkü değeri azalır."]],
    "Porter'ın Beş Gücü": ["Stratejik yönetim ve rekabet",
      "Bir sektörün kârlılığını belirleyen beş rekabet gücünü.",
      ["<b>Sektör içi rekabet (ortadaki kutu):</b> mevcut firmaların birbiriyle fiyat, kalite, pazar payı mücadelesi.", "<b>Yeni girenlerin tehdidi:</b> sektöre kolay girilebiliyorsa kârlar aşınır.", "<b>Tedarikçilerin pazarlık gücü:</b> az sayıda tedarikçi varsa girdi fiyatını onlar belirler.", "<b>Alıcıların pazarlık gücü:</b> alıcı az ya da büyükse fiyatı aşağı çeker.", "<b>İkame ürün tehdidi:</b> aynı ihtiyacı başka ürün karşılıyorsa fiyat tavanı oluşur.", "Güçler ne kadar yüksekse sektörün kâr potansiyeli o kadar düşer."]],
    "Ekonomik sipariş miktarı (EOQ)": ["Depolama ve stok yönetimi",
      "Bir seferde ne kadar sipariş verildiğinde yıllık toplam stok maliyetinin en düşük olduğunu.",
      ["Yatay eksen sipariş miktarı, dikey eksen yıllık maliyettir (₺).", "Stok tutma maliyeti miktar arttıkça yükselir, sipariş maliyeti düşer; toplam eğri ikisinin toplamıdır.", "Kırmızı nokta toplam maliyetin en düşük olduğu EOQ miktarıdır."]],
    "Taşıma modlarının göreli karşılaştırması": ["Deniz, karayolu, demiryolu ve havayolu taşımacılığı",
      "Dört taşıma modunu maliyet, hız, kapasite ve emisyon açısından karşılaştırır.",
      ["Her çubuk 1-5 arası göreli puandır (5 en yüksek).", "Maliyet ve emisyon puanı yükseldikçe mod daha pahalı ve daha kirleticidir. Hız ve kapasite puanı yükseldikçe daha hızlı ve daha büyük hacimlidir.", "Puanlar genel eğilimdir; gerçek değerler rotaya ve yüke göre değişir."]],
    "Kamçı etkisi: talep dalgası zincirde büyür": ["Tedarik zinciri yönetimi ve dayanıklılık",
      "Tüketici talebindeki küçük dalgalanmanın tedarik zincirinde yukarı çıktıkça nasıl büyüdüğünü.",
      ["Her çizgi zincirin bir halkasıdır: perakende, toptan, üretici, tedarikçi.", "Çizgi zincirde yukarı çıktıkça dalgalanmanın genliği artar.", "Bu yüzden zincirdeki bilgi paylaşımı stok ve sipariş hatalarını azaltır."]],
    "Aşırı öğrenme: eğitim ve doğrulama hatası": ["Makine öğrenmesi yöntemleri",
      "Model karmaşıklaştıkça eğitim ve doğrulama hatasının nasıl ayrıştığını.",
      ["Yatay eksen model karmaşıklığı, dikey eksen hatadır.", "Eğitim hatası sürekli düşer. Doğrulama hatası bir noktadan sonra yükselir: model ezberlemeye başlamıştır (aşırı öğrenme).", "Yeşil nokta iki hatanın dengelendiği en iyi noktadır."]],
    "Ölçekleme eğilimi: hesaplama arttıkça kayıp düşer": ["Büyük dil modelleri ve üretken yapay zekâ",
      "Modelin eğitiminde kullanılan hesaplama gücü arttıkça kaybın (hatanın) nasıl düştüğünü.",
      ["Yatay eksen hesaplama miktarının logaritmasıdır, dikey eksen kayıptır.", "Eğri başta hızlı düşer, sonra bir tabana yaklaşır: ek hesaplamanın getirisi azalır."]],
    "Ajan döngüsü": ["Yapay zekâ ajanları ve otomasyon",
      "Bir yapay zekâ ajanının bir görevi tamamlarken izlediği adımları.",
      ["Numaralar adımların sırasıdır: hedef, plan, araç kullanımı, gözlem, değerlendirme.", "Hedefe ulaşılmadıysa döngü 2. adıma dönerek tekrar eder."]]
  };

  var GEN = {
    "Son 14 gün": {
      ne: function (k) { return (k ? "«" + k + "» konusuyla eşleşen" : "Bu sayfadaki") + " haberlerin son 14 günde her gün kaç tane yayımlandığını."; },
      oku: ["Her çubuk bir gündür. Altındaki sayı ayın gününü gösterir (ör. 15 = ayın 15'i). En sağdaki çubuk bugündür.", "Çubuğun üstündeki sayı o günkü haber adedidir. Çubuk boyu, 14 günün en yoğun gününe göre ölçeklenir."]
    },
    "Kaynak dağılımı": {
      ne: function (k) { return (k ? "«" + k + "» konusundaki" : "Bu sayfadaki") + " haberlerin hangi kaynak grubundan geldiğini."; },
      oku: ["<b>Türkiye:</b> Türkiye merkezli kaynaklar. <b>Küresel:</b> yurt dışı kaynaklar. İkisinin toplamı toplam haber sayısını verir.", "<b>Resmi kurum:</b> ayrı bir sayımdır; resmî kurumdan gelen haberler Türkiye veya Küresel içinde de sayılır.", "Çubuk uzunluğu en yüksek değere göre ölçeklenir, yüzde göstermez. Sağdaki sayı haber adedidir."]
    },
    "Dil dağılımı": {
      ne: function (k) { return (k ? "«" + k + "» konusundaki" : "Bu sayfadaki") + " kayıtların Türkçe ve İngilizce dağılımını."; },
      oku: ["Çubuk uzunluğu en yüksek değere göre ölçeklenir. Sağdaki sayı kayıt adedidir."]
    },
    "En çok geçen konular": {
      ne: function () { return "Bu sayfadaki haberlerde en sık geçen ders konularını."; },
      oku: ["Her çubuk bir konudur (en çok geçen 6 konu). Çubuk ne kadar uzunsa o konuyla eşleşen haber o kadar çoktur.", "Sağdaki sayı eşleşen haber adedidir."]
    },
    "Derslere göre haber": {
      ne: function () { return "Haberlerin üç ders arasında nasıl dağıldığını."; },
      oku: ["Çubuk uzunluğu en çok haber alan derse göre ölçeklenir. Sağdaki sayı o derse eşleşen haber adedidir."]
    }
  };

  function konu() {
    var as = document.querySelectorAll("aside .yp"), i, a, h;
    for (i = 0; i < as.length; i++) {
      a = as[i].querySelector(".alt"); h = as[i].querySelector("h2");
      if (a && h && !/Seçili kayıt/.test(a.textContent) && !/Grafikler/.test(h.textContent)) return h.textContent.trim();
    }
    return "";
  }

  function blok(ne, oku, k) {
    var d = document.createElement("div"); d.className = "ac";
    d.innerHTML = (k ? '<div><span class="etk">Temsil ettiği konu: ' + esc(k) + "</span></div>" : "") +
      "<div><b>Ne gösteriyor?</b> " + ne + "</div><div><b>Nasıl okunur?</b></div><ul>" + oku.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
    return d;
  }

  function sayilar(cols) {
    var v = [], g = [];
    cols.querySelectorAll(".col").forEach(function (c) {
      var i = c.querySelector("i"), s = c.querySelector("span:not(.sy)"), n = i ? +i.getAttribute("title") || 0 : 0;
      v.push(n); g.push(s ? s.textContent : "");
      if (!c.querySelector(".sy")) { var t = document.createElement("span"); t.className = "sy"; t.textContent = n ? n : ""; c.insertBefore(t, c.firstChild); }
    });
    return { v: v, g: g };
  }

  function ozetSatiri(cols, ad) {
    var s = sayilar(cols), top = 0, mx = 0, i;
    s.v.forEach(function (x, j) { top += x; if (x > mx) { mx = x; i = j; } });
    var d = document.createElement("div"); d.className = "alt";
    d.style.cssText = "font-size:12.5px;margin-top:6px";
    d.innerHTML = "<b>Bu grafikte:</b> son 14 günde toplam <b>" + top + "</b> " + ad + "." + (mx ? " En yoğun gün ayın <b>" + esc(s.g[i]) + "</b>. günü (" + mx + ")." : " Bu dönemde kayıt yok.");
    return d;
  }

  function isle() {
    var k = konu();

    /* 1. Sağ paneldeki şemalar (h3 başlıklı kutular) */
    document.querySelectorAll(".yp h3").forEach(function (h) {
      if (h.getAttribute("data-ac")) return;
      var t = h.textContent.trim(), m = SEMA[t];
      if (m) { h.setAttribute("data-ac", "1"); h.parentNode.insertBefore(blok(m[1], m[2], m[0]), h.nextSibling); return; }
      if (/^Son 14 gün/.test(t)) {
        h.setAttribute("data-ac", "1");
        h.textContent = k ? "Son 14 gün: «" + k + "» haberleri" : "Son 14 gün: haber sayısı";
        var cols = h.parentNode.querySelector(".cols"), g = GEN["Son 14 gün"];
        h.parentNode.insertBefore(blok(g.ne(k), g.oku), h.nextSibling);
        if (cols) cols.parentNode.insertBefore(ozetSatiri(cols, "haber"), cols.nextSibling);
        return;
      }
      if (/^(Kaynak|Dil) dağılımı/.test(t)) {
        h.setAttribute("data-ac", "1");
        var g2 = GEN[/^Dil/.test(t) ? "Dil dağılımı" : "Kaynak dağılımı"];
        h.parentNode.insertBefore(blok(g2.ne(k), g2.oku), h.nextSibling);
      }
    });

    /* 2. "Grafikler" başlığı: şemaların gerçek veri olmadığını belirt */
    document.querySelectorAll(".yp h2").forEach(function (h) {
      if (h.getAttribute("data-ac") || h.textContent.trim() !== "Grafikler") return;
      h.setAttribute("data-ac", "1");
      var p = document.createElement("div"); p.className = "alt";
      p.style.cssText = "font-size:12.5px;margin:0 0 6px";
      p.innerHTML = "Soldaki kavramı görselleştiren <b>öğretici şemalar</b>. Gerçek veri değildir, fikri anlatmak için varsayılan değerlerle çizilmiştir.";
      h.parentNode.insertBefore(p, h.nextSibling);
    });

    /* 3. Sayfanın üstündeki grafik kutuları (h2 başlıklı) */
    document.querySelectorAll(".chart h2").forEach(function (h) {
      if (h.getAttribute("data-ac")) return;
      var t = h.textContent.trim(), g = GEN[t];
      if (!g) return;
      h.setAttribute("data-ac", "1");
      var box = h.parentNode, p = box.querySelector("p"), b = blok(g.ne(""), g.oku);
      box.insertBefore(b, p ? p.nextSibling : h.nextSibling);
      if (t === "Son 14 gün") {
        var cols = box.querySelector(".cols");
        if (cols) cols.parentNode.insertBefore(ozetSatiri(cols, "haber"), cols.nextSibling);
      }
    });
  }

  var z = null;
  function planla() { clearTimeout(z); z = setTimeout(function () { try { isle(); } catch (e) { } }, 120); }
  new MutationObserver(planla).observe(document.body, { childList: true, subtree: true });
  planla();
})();
