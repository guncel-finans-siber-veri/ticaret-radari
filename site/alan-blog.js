(function () {
  var Y = window.ALAN_YARDIM, e = Y.e, D = {}, ank = [], oyUrl = "", sonuc = {}, benim = {}, et = [], fAlan = "hepsi", fKapsam = "hepsi", fTur = "hepsi";
  try { benim = JSON.parse(localStorage.getItem("radar_oy") || "{}"); } catch (x) {}
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var ALANLAR = ["Uluslararası ticaret", "Finans ve para politikası", "İşletme ve girişimcilik", "Lojistik", "Siber güvenlik", "Veri analizi ve yapay zekâ"];
  function trt(s) { var d = s.split("-"); return +d[2] + " " + AYLAR[d[1] - 1] + " " + d[0]; }
  function aralik(a) { return a.baslangic === a.bitis ? trt(a.baslangic) : trt(a.baslangic) + " – " + trt(a.bitis); }
  function j(u) { return fetch(u).then(function (r) { return r.json(); }).catch(function () { return {}; }); }

  function soruHtml(a) {
    var s = sonuc[a.id] || {}, top = 0, k;
    for (k in s) top += s[k];
    var h = '<div class="ank" data-id="' + e(a.id) + '"><h3>' + e(a.soru) + "</h3>" + (a.yz ? '<div class="alt">Yapay zekâ önerdi</div>' : "");
    if (!oyUrl) {
      h += "<ul>" + a.secenekler.map(function (o) { return "<li>" + e(o) + "</li>"; }).join("") + '</ul><div class="alt">Oy sistemi henüz kurulmadı.</div>';
    } else if (!benim[a.id]) {

      h += a.secenekler.map(function (o, i) {
        return '<button class="btn" style="display:block;width:100%;text-align:left;margin:0 0 6px" data-oy="' + i + '">' + e(o) + "</button>";
      }).join("") + '<div class="alt">' + (top ? top + " oy · " : "") + "Oy verince sonuçlar görünür.</div>";
    } else {
      h += a.secenekler.map(function (o) {
        var n = s[o] || 0;
        return '<div class="bar"><b><span>' + e(o) + "</span><span>" + n + (top ? " (%" + Math.round(n / top * 100) + ")" : "") + '</span></b><div class="track"><div class="fill" style="width:' + (top ? n / top * 100 : 0) + '%"></div></div></div>';
      }).join("") + '<div class="alt">' + top + " oy · senin oyun: " + e(benim[a.id]) + "</div>";
    }
    return h + (a.not ? '<div class="alt">' + e(a.not) + "</div>" : "") + "</div>";
  }
  function anketHtml() {
    var h = "<h2>Tahmin anketleri</h2>";
    if (!ank.length) return h + '<p class="alt">Henüz anket yok.</p>';
    return h + ank.map(soruHtml).join("") + '<div class="alt" style="margin-top:8px">Anket sonuçları bilimsel değildir; herkes birden çok kez oy verebilir. Tahmin ya da yatırım tavsiyesi değildir.</div>';
  }

  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-oy]");
    if (!b || !oyUrl) return;
    var box = b.closest(".ank");
    var a = ank.filter(function (x) { return x.id === box.dataset.id; })[0];
    if (!a) return;
    var o = a.secenekler[+b.dataset.oy];
    fetch(oyUrl + "?id=" + encodeURIComponent(a.id) + "&secenek=" + encodeURIComponent(o)).catch(function () {});
    sonuc[a.id] = sonuc[a.id] || {};
    sonuc[a.id][o] = (sonuc[a.id][o] || 0) + 1;
    benim[a.id] = o;
    try { localStorage.setItem("radar_oy", JSON.stringify(benim)); } catch (x) {}
    box.outerHTML = soruHtml(a);
  });

  function kisa() {

    var h = "<h2>Yaklaşan etkinlikler</h2>";
    if (!et.length) return h + '<p class="alt">Yaklaşan etkinlik yok.</p>';
    return h + "<ul>" + et.slice(0, 4).map(function (x) {
      return '<li><a href="' + e(x.link) + '" target="_blank" rel="noopener">' + e(x.ad) + '</a><div class="alt">' + aralik(x) + " · " + e(x.sehir) + "</div></li>";
    }).join("") + "</ul>";
  }
  function grup(ad, ozellik, secenekler, secili) {
    return '<div class="row"><span class="muted" style="align-self:center;min-width:46px">' + ad + ":</span>" +
      secenekler.map(function (s) {
        return '<button class="btn" data-f="' + ozellik + '" data-v="' + e(s[0]) + '" aria-pressed="' + (s[0] === secili) + '">' + e(s[1]) + "</button>";
      }).join("") + "</div>";
  }
  function etkinlikHtml() {
    var liste = et.filter(function (x) {
      return (fAlan === "hepsi" || x.alan === fAlan) && (fKapsam === "hepsi" || x.kapsam === fKapsam) && (fTur === "hepsi" || x.tur === fTur);
    });

    return "<h2>Etkinlikler ve takvim</h2>" +
      grup("Alan", "alan", [["hepsi", "Tümü"]].concat(ALANLAR.map(function (a) { return [a, a]; })), fAlan) +
      grup("Yer", "kapsam", [["hepsi", "Tümü"], ["Türkiye", "Türkiye'de"], ["Yurt dışı", "Yurt dışında"]], fKapsam) +
      grup("Tür", "tur", [["hepsi", "Tümü"], ["Çevrim içi", "Çevrim içi"], ["Yüz yüze", "Yüz yüze"], ["Duyuru", "Duyuru"]], fTur) +
      '<div class="row"><a class="btn" href="https://github.com/guncel-finans-siber-veri/ticaret-radari/issues/new?title=Etkinlik%20%C3%B6nerisi&body=Ad%2C%20tarih%2C%20%C5%9Fehir%2C%20ba%C4%9Flant%C4%B1%3A" target="_blank" rel="noopener" style="text-decoration:none">Etkinlik öner</a><span class="muted" style="align-self:center">' + liste.length + " etkinlik</span></div>" +
      (liste.length ? liste.map(function (x) {
        return '<div class="panel"><b>' + e(x.ad) + '</b><div class="muted">' + aralik(x) + " · " + e(x.sehir) + " · " + (x.kapsam === "Türkiye" ? "Türkiye'de" : "Yurt dışında") + " · " + e(x.tur) + " · " + e(x.alan) + "</div>" +
          (x.not ? '<p class="muted" style="margin:6px 0">' + e(x.not) + "</p>" : "") +
          '<a class="btn" href="' + e(x.link) + '" target="_blank" rel="noopener" style="text-decoration:none">Ayrıntı ve kayıt</a> <span class="muted" style="font-size:13px">Kaynak: ' + e(x.kaynak) + "</span></div>";
      }).join("") : "<p>Bu filtrelerle eşleşen etkinlik yok. Filtrelerden birini gevşet.</p>");
  }
  function baslat() {
    ALAN_BASLAT({
      kategori: "blog", ad: "Blog", renk: "var(--c3)", ozetPanel: true,
      filtreler: [
        ["hepsi", "Tümü", function () { return true; }],

        ["tcmb", "TCMB", function (n) { return /^TCMB/.test(n.source); }],
        ["mb", "ECB, Fed ve BIS", function (n) { return /^(ECB|FEDS|BIS)/.test(n.source); }],
        ["ulus", "IMF ve Dünya Bankası", function (n) { return /^(IMF|Dünya Bankası)/.test(n.source); }]
      ],
      sagEk: anketHtml, solEk: kisa,
      sozluk: {
        "Para politikası ve faiz": "Merkez bankası politika faizi, faiz koridoru ve likidite araçlarıyla kredi koşullarını, talebi ve enflasyon beklentilerini etkiler. Karar toplantıları önceden açıklanan takvimle yapılır; kararın etkisi genellikle aylar içinde ekonomiye yansır.",
        "Enflasyon ve fiyatlar": "Genel fiyat düzeyindeki sürekli artıştır; TÜFE ve ÜFE ile ölçülür. Merkez bankaları enflasyon raporlarıyla tahmin ve hedeflerini, enflasyon beklentileri anketleriyle de piyasanın beklentisini izler.",
        "Finansal istikrar ve bankacılık": "Finansal sistemin şoklara rağmen işlemeyi sürdürmesidir. Bankaların sermaye yeterliliği, kredi kalitesi, likidite ve makroihtiyati tedbirler (kredi büyüme sınırları, zorunlu karşılıklar) bu çerçevede izlenir.",
        "Döviz kuru ve rezervler": "Kur, bir para biriminin diğerine göre fiyatıdır. Merkez bankası rezervleri kur oynaklığını yönetme ve dış şoklara karşı tampon sağlama kapasitesini belirler. Kur geçişkenliği, kurun enflasyona yansımasını ifade eder.",
        "Dış ticaret ve cari işlemler": "Cari işlemler dengesi mal ve hizmet ticareti, gelir ve transferleri kapsar. Cari açık dış finansman gerektirir; enerji ithalatı ve turizm gelirleri Türkiye için belirleyici kalemlerdir.",
        "Büyüme ve iktisadi faaliyet": "GSYH büyümesi, sanayi üretimi ve talep göstergeleriyle izlenir. Para politikası sıkılığı ve küresel talep büyümeyi etkiler; merkez bankaları büyüme ile enflasyon arasındaki dengeyi değerlendirir.",
        "Ödeme sistemleri ve dijital para": "Ödemelerin yapıldığı altyapı (hızlı ödeme sistemleri, kartlar) ve merkez bankası dijital parası (CBDC), stablecoin gibi yeni araçlar finansal istikrar ve para politikası açısından düzenleyicilerin izlediği konulardır.",
        "Kalkınma ve yoksulluk": "Ülkelerin gelir, istihdam, eğitim, sağlık ve altyapı alanlarında ilerlemesi ile yoksulluk ve eşitsizliğin azaltılması konularıdır. Dünya Bankası ve IMF kişi başı gelir, kalkınma finansmanı ve sosyal koruma politikalarını analiz eder.",
        "İklim ve enerji": "İklim değişikliği ve enerji dönüşümünün ekonomik etkileridir: karbon fiyatlaması, yenilenebilir enerji yatırımları, enerji ithalatı bağımlılığı ve iklim riskinin finansal sistem üzerindeki etkisi. Merkez bankaları ve uluslararası kuruluşlar iklim riskini finansal istikrar çerçevesinde değerlendirir.",
        "Kamu maliyesi ve borç": "Devletin gelir (vergi), gider ve borçlanma dengesini kapsar. Bütçe açığı borç stokunu artırır; borç sürdürülebilirliği faiz, büyüme ve faiz dışı denge ile belirlenir. IMF kamu borcu ve mali kuralları sıkça analiz eden başlıca kurumdur."

      }
    });
    document.getElementById("gl").insertAdjacentHTML("beforebegin", '<div id="etkinlik"></div>');
    var el = document.getElementById("etkinlik");
    el.innerHTML = etkinlikHtml();
    el.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-f]");
      if (!b) return;
      var f = b.dataset.f, v = b.dataset.v;
      if (f === "alan") fAlan = v; else if (f === "kapsam") fKapsam = v; else fTur = v;
      el.innerHTML = etkinlikHtml();
    });
  }
  Promise.all([j("anketler.json"), j("anketler-ai.json"), j("etkinlikler.json"), j("etkinlikler-oto.json")]).then(function (r) {
    D = r[0]; oyUrl = D.oy || "";
    ank = (r[1].anketler || []).concat(D.anketler || []);

    var bugun = new Date().toISOString().slice(0, 10);
    et = (r[2].etkinlikler || []).concat(r[3].etkinlikler || []).filter(function (x) { return x.bitis >= bugun; }).sort(function (a, b) { return a.baslangic < b.baslangic ? -1 : 1; });
    if (!oyUrl) return;
    return fetch(oyUrl).then(function (x) { return x.json(); }).then(function (s) { sonuc = s || {}; }).catch(function () {});
  }).then(baslat);
})();
