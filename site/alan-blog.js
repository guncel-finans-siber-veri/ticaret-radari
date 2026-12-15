(function () {
  var Y = window.ALAN_YARDIM, e = Y.e, ank = [], et = [], sonuc = {}, tur = "hepsi";
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  function trt(s) { var d = s.split("-"); return +d[2] + " " + AYLAR[d[1] - 1] + " " + d[0]; }
  function aralik(a) { return a.baslangic === a.bitis ? trt(a.baslangic) : trt(a.baslangic) + " – " + trt(a.bitis); }
  function j(u) { return fetch(u).then(function (r) { return r.json(); }).catch(function () { return {}; }); }
  function csv(t) {
    var rows = [], r = [], c = "", q = false, i, ch;
    for (i = 0; i < t.length; i++) {
      ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true;
      else if (ch === ",") { r.push(c); c = ""; }
      else if (ch === "\n") { r.push(c); rows.push(r); r = []; c = ""; }
      else if (ch !== "\r") c += ch;
    }

    if (c || r.length) { r.push(c); rows.push(r); }
    return rows;
  }
  function anketHtml() {
    var h = "<h2>Tahmin anketleri</h2>";
    if (!ank.length) return h + '<p class="alt">Henüz anket yok.</p>';
    ank.forEach(function (a) {
      var s = sonuc[a.id], bars = "";
      if (s && s.toplam) {
        bars = a.secenekler.map(function (o) {
          var n = s.sayim[o] || 0;
          return '<div class="bar"><b><span>' + e(o) + "</span><span>" + n + " (%" + Math.round(n / s.toplam * 100) + ')</span></b><div class="track"><div class="fill" style="width:' + (n / s.toplam * 100) + '%"></div></div></div>';
        }).join("") + '<div class="alt">' + s.toplam + " oy</div>";
      } else bars = "<ul>" + a.secenekler.map(function (o) { return "<li>" + e(o) + "</li>"; }).join("") + "</ul>";
      h += "<h3>" + e(a.soru) + "</h3>" + bars +
        (a.form ? '<p><a class="btn" href="' + e(a.form) + '" target="_blank" rel="noopener">Oy ver</a></p>' : '<p class="alt">Anket henüz açılmadı.</p>') +

        (a.not ? '<div class="alt">' + e(a.not) + "</div>" : "");
    });
    return h;
  }
  function kisa() {
    var h = "<h2>Yaklaşan etkinlikler</h2>";
    if (!et.length) return h + '<p class="alt">Yaklaşan etkinlik yok.</p>';
    return h + "<ul>" + et.slice(0, 4).map(function (x) {
      return '<li><a href="' + e(x.link) + '" target="_blank" rel="noopener">' + e(x.ad) + '</a><div class="alt">' + aralik(x) + " · " + e(x.sehir) + "</div></li>";
    }).join("") + "</ul>";
  }
  function etkinlikHtml() {
    var turler = ["hepsi", "Çevrim içi", "Yüz yüze", "Duyuru"], liste = et.filter(function (x) { return tur === "hepsi" || x.tur === tur; });
    return "<h2>Etkinlikler ve takvim</h2>" +
      '<div class="row">' + turler.map(function (t) { return '<button class="btn" data-tur="' + t + '" aria-pressed="' + (t === tur) + '">' + (t === "hepsi" ? "Tümü" : t) + "</button>"; }).join("") +
      '<a class="btn" href="https://github.com/guncel-finans-siber-veri/ticaret-radari/issues/new?title=Etkinlik%20%C3%B6nerisi&body=Ad%2C%20tarih%2C%20%C5%9Fehir%2C%20ba%C4%9Flant%C4%B1%3A" target="_blank" rel="noopener" style="text-decoration:none">Etkinlik öner</a></div>' +

      (liste.length ? liste.map(function (x) {
        return '<div class="panel"><b>' + e(x.ad) + '</b><div class="muted">' + aralik(x) + " · " + e(x.sehir) + " · " + e(x.tur) + " · " + e(x.alan) + "</div>" +
          (x.not ? '<p class="muted" style="margin:6px 0">' + e(x.not) + "</p>" : "") +
          '<a class="btn" href="' + e(x.link) + '" target="_blank" rel="noopener" style="text-decoration:none">Ayrıntı ve kayıt</a> <span class="muted" style="font-size:13px">Kaynak: ' + e(x.kaynak) + "</span></div>";
      }).join("") : "<p>Bu türde yaklaşan etkinlik yok.</p>");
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
      var b = ev.target.closest("[data-tur]");
      if (b) { tur = b.dataset.tur; el.innerHTML = etkinlikHtml(); }
    });
  }
  Promise.all([j("anketler.json"), j("etkinlikler.json")]).then(function (r) {
    ank = r[0].anketler || [];
    var bugun = new Date().toISOString().slice(0, 10);
    et = (r[1].etkinlikler || []).filter(function (x) { return x.bitis >= bugun; }).sort(function (a, b) { return a.baslangic < b.baslangic ? -1 : 1; });
    return Promise.all(ank.filter(function (a) { return a.csv; }).map(function (a) {
      return fetch(a.csv).then(function (x) { return x.text(); }).then(function (t) {
        var s = { sayim: {}, toplam: 0 };
        csv(t).slice(1).forEach(function (row) { var v = (row[1] || "").trim(); if (v) { s.sayim[v] = (s.sayim[v] || 0) + 1; s.toplam++; } });
        sonuc[a.id] = s;
      }).catch(function () {});
    }));

  }).then(baslat);
})();
