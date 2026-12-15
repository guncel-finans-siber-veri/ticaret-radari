(function () {
  function e(s) { var d = document.createElement("div"); d.textContent = s || ""; return d.innerHTML; }
  var w = document.querySelector(".wrap"), o = document.createElement("div");
  o.id = "orta";
  while (w.firstChild) o.appendChild(w.firstChild);
  var sol = document.createElement("aside"), sag = document.createElement("aside");
  sol.id = "yanSol"; sag.id = "yanSag";
  w.appendChild(sol); w.appendChild(o); w.appendChild(sag);
  document.documentElement.style.setProperty("--accent", "var(--c1)");

  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  function trt(s) { var d = s.split("-"); return +d[2] + " " + AYLAR[d[1] - 1] + " " + d[0]; }
  function aralik(a) { return a.baslangic === a.bitis ? trt(a.baslangic) : trt(a.baslangic) + " – " + trt(a.bitis); }
  var et = [], fK = "hepsi", fT = "hepsi", fP = "hepsi";
  var el = document.getElementById("liste");

  function grup(ad, ozellik, secenekler, secili) {
    return '<div class="row"><span class="muted" style="align-self:center;min-width:46px">' + ad + ":</span>" +
      secenekler.map(function (s) { return '<button class="btn" data-f="' + ozellik + '" data-v="' + e(s[0]) + '" aria-pressed="' + (s[0] === secili) + '">' + e(s[1]) + "</button>"; }).join("") + "</div>";
  }
  function say(liste, alan) {
    var c = {}; liste.forEach(function (x) { c[x[alan]] = (c[x[alan]] || 0) + 1; });
    var m = Math.max.apply(null, Object.keys(c).map(function (k) { return c[k]; }).concat([1]));
    return Object.keys(c).map(function (k) { return '<div class="bar"><b><span>' + e(k) + "</span><span>" + c[k] + '</span></b><div class="track"><div class="fill" style="width:' + (c[k] / m * 100) + '%"></div></div></div>'; }).join("");
  }
  function render() {
    var liste = et.filter(function (x) {
      return (fK === "hepsi" || x.kapsam === fK) && (fT === "hepsi" || x.tur === fT) && (fP === "hepsi" || x.tip === fP);
    });
    el.innerHTML = grup("Yer", "k", [["hepsi", "Tümü"], ["Türkiye", "Türkiye'de"], ["Yurt dışı", "Yurt dışında"]], fK) +
      grup("Tür", "t", [["hepsi", "Tümü"], ["Çevrim içi", "Çevrim içi"], ["Yüz yüze", "Yüz yüze"]], fT) +
      grup("Tip", "p", [["hepsi", "Tümü"], ["Akademik", "Akademik"], ["Sektör ve iş", "Sektör ve iş"], ["Fuar", "Fuar"]], fP) +
      '<div class="row"><a class="btn" href="https://github.com/guncel-finans-siber-veri/ticaret-radari/issues/new?title=Yapay%20zek%C3%A2%20etkinli%C4%9Fi%20%C3%B6nerisi" target="_blank" rel="noopener" style="text-decoration:none">Etkinlik öner</a><span class="muted" style="align-self:center">' + liste.length + " etkinlik</span></div>" +
      (liste.length ? liste.map(function (x) {
        return '<div class="panel"><b>' + e(x.ad) + '</b><div class="muted">' + aralik(x) + " · " + e(x.sehir) + " · " + (x.kapsam === "Türkiye" ? "Türkiye'de" : "Yurt dışında") + " · " + e(x.tur) + " · " + e(x.tip) + "</div>" +
          (x.not ? '<p class="muted" style="margin:6px 0">' + e(x.not) + "</p>" : "") +
          '<a class="btn" href="' + e(x.link) + '" target="_blank" rel="noopener" style="text-decoration:none">Ayrıntı ve kayıt</a> <span class="muted" style="font-size:13px">Kaynak: ' + e(x.kaynak) + "</span></div>";
      }).join("") : "<p>Bu filtrelerle eşleşen etkinlik yok. Filtrelerden birini gevşet.</p>");
    var ilk = et[0], gun = ilk ? Math.ceil((new Date(ilk.baslangic) - new Date()) / 86400000) : 0;
    sol.innerHTML = ilk ? '<div class="yp"><div class="alt" style="margin:0 0 4px">Sıradaki etkinlik</div><h2>' + e(ilk.ad) + '</h2><div class="alt">' + aralik(ilk) + " · " + e(ilk.sehir) + "</div><p>" + (gun > 0 ? gun + " gün kaldı" : "Bugün ya da devam ediyor") + '</p><a class="btn" href="' + e(ilk.link) + '" target="_blank" rel="noopener" style="text-decoration:none">Ayrıntı</a></div>' : "";
    sol.innerHTML += '<div class="yp"><h3 style="margin-top:0">Bilmen gerekenler</h3><p>Akademik konferanslar araştırma makalelerinin sunulduğu yerlerdir. Sektör ve iş zirveleri ürün, yatırım ve uygulama odaklıdır. Fuarlar ürün sergilenen büyük etkinliklerdir.</p></div>';
    sag.innerHTML = '<div class="yp"><h2>Dağılım</h2><h3>Tipe göre</h3>' + say(liste, "tip") + "<h3>Yere göre</h3>" + say(liste, "kapsam") + "<h3>Türe göre</h3>" + say(liste, "tur") + "</div>";
  }
  el.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-f]");
    if (!b) return;
    var f = b.dataset.f, v = b.dataset.v;
    if (f === "k") fK = v; else if (f === "t") fT = v; else fP = v;
    render();
  });
  Promise.all([fetch("etkinlikler-yz.json").then(function (r) { return r.json(); }), fetch("etkinlikler-yz-oto.json").then(function (r) { return r.json(); }).catch(function () { return {}; })]).then(function (rr) {
    var j = { etkinlikler: (rr[0].etkinlikler || []).concat(rr[1].etkinlikler || []) };
    var bugun = new Date().toISOString().slice(0, 10);
    et = (j.etkinlikler || []).filter(function (x) { return x.bitis >= bugun; }).sort(function (a, b) { return a.baslangic < b.baslangic ? -1 : 1; });
    render();
  }).catch(function () { el.innerHTML = "<p>Etkinlikler yüklenemedi.</p>"; });
})();
