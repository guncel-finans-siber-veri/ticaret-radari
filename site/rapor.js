(function () {
  function e(s) { var d = document.createElement("div"); d.textContent = s || ""; return d.innerHTML; }
  var w = document.querySelector(".wrap"), o = document.createElement("div");
  o.id = "orta";
  while (w.firstChild) o.appendChild(w.firstChild);
  var sol = document.createElement("aside"), sag = document.createElement("aside");
  sol.id = "yanSol"; sag.id = "yanSag";
  w.appendChild(sol); w.appendChild(o); w.appendChild(sag);
  document.documentElement.style.setProperty("--accent", "var(--c3)");

  var el = document.getElementById("liste"), D = null, dk = "son7", fB = "hepsi", fK = "";
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  function trt(s) { var d = new Date(s); return d.getDate() + " " + AYLAR[d.getMonth()] + " " + d.getFullYear(); }
  function pc(x) { return x.toLocaleString("tr-TR", { maximumFractionDigits: 2 }); }
  function bars(rows) {
    var m = 1; rows.forEach(function (r) { if (r[1] > m) m = r[1]; });

    return rows.map(function (r) { return '<div class="bar"><b><span>' + e(r[0]) + "</span><span>" + r[1] + '</span></b><div class="track"><div class="fill" style="width:' + (r[1] / m * 100) + '%"></div></div></div>'; }).join("");
  }
  function donem() { return D.donemler.filter(function (x) { return x.anahtar === dk; })[0] || D.donemler[0]; }

  function bolumHtml(b) {
    var ks = (b.kullanilan || []).filter(function (x) { return !fK || x.konu === fK; });
    return '<div class="panel"><h2 style="margin:0 0 4px;font-size:20px">' + e(b.ad) + ' <span class="muted" style="font-size:14px;font-weight:400">(' + b.sayi + " kayıt" + (b.ai ? " · yapay zekâ özeti" : "") + ")</span></h2>" +
      '<p style="margin:6px 0">' + e(b.ozet) + "</p>" +
      ((b.gelismeler || []).length ? "<h3>Öne çıkan gelişmeler</h3><ul>" + b.gelismeler.map(function (g) {
        return "<li>" + e(g.metin) + " " + (g.kaynaklar || []).map(function (k) { return '<a href="' + e(k.link) + '" target="_blank" rel="noopener" style="font-size:13px">[' + e(k.kaynak) + "]</a>"; }).join(" ") + "</li>";
      }).join("") + "</ul>" : "") +
      (b.dikkat ? "<h3>Dikkat etmen gerekenler</h3><p class=\"muted\" style=\"margin:0\">" + e(b.dikkat) + "</p>" : "") +
      ((b.konular || []).length ? "<h3>En çok geçen konular</h3>" + bars(b.konular.slice(0, 5)) : "") +
      '<details class="acc" style="margin-top:12px"><summary>Kullanılan kayıtlar (' + ks.length + ')</summary><ul>' + ks.map(function (x) {
        return '<li><a href="' + e(x.link) + '" target="_blank" rel="noopener">' + e(x.baslik) + '</a> <span class="muted" style="font-size:13px">' + e(x.kaynak) + (x.tarih ? " · " + x.tarih : "") + "</span></li>";
      }).join("") + "</ul></details></div>";

  }
  function piyasaHtml(p) {
    var r = p.hepsi, yuk = r.slice(0, 5), dus = r.slice(-5).reverse();
    function tablo(l) { return "<table>" + l.map(function (x) { return "<tr><td>" + e(x.ad) + '</td><td class="' + (x.degisim >= 0 ? "up" : "down") + '">' + (x.degisim >= 0 ? "+" : "") + pc(x.degisim) + " %</td></tr>"; }).join("") + "</table>"; }
    return '<div class="panel"><h2 style="margin:0 0 4px;font-size:20px">Piyasalar</h2><p class="muted" style="margin:6px 0">Yaklaşık son 5 işlem gününe göre değişim (kodla hesaplanır, kripto için 5 gün). Piyasa verisi gecikmeli olabilir.</p>' +
      "<h3>En çok yükselenler</h3>" + tablo(yuk) + "<h3>En çok düşenler</h3>" + tablo(dus) + "</div>";
  }
  function etkinlikHtml(l) {
    return '<div class="panel"><h2 style="margin:0 0 4px;font-size:20px">Önümüzdeki 30 günün etkinlikleri</h2>' +
      (l.length ? "<ul>" + l.map(function (x) { return '<li><a href="' + e(x.link) + '" target="_blank" rel="noopener">' + e(x.ad) + '</a> <span class="muted" style="font-size:13px">' + trt(x.baslangic) + " · " + e(x.sehir) + " · " + e(x.tur) + "</span></li>"; }).join("") + "</ul>" : "<p>Bu dönemde listelenen etkinlik yok.</p>") + "</div>";
  }
  function render() {
    var d = donem(), konular = {};
    d.bolumler.forEach(function (b) { (b.konular || []).forEach(function (k) { konular[k[0]] = (konular[k[0]] || 0) + k[1]; }); });
    var dugmeler = [["hepsi", "Tümü"]].concat(d.bolumler.map(function (b) { return [b.anahtar, b.ad]; }));
    if (d.piyasa) dugmeler.push(["piyasa", "Piyasalar"]);

    if (d.etkinlikler) dugmeler.push(["etkinlik", "Etkinlikler"]);
    var h = '<div class="row"><select id="donemSec" aria-label="Dönem">' + D.donemler.map(function (x) { return '<option value="' + e(x.anahtar) + '"' + (x.anahtar === dk ? " selected" : "") + ">" + e(x.ad) + "</option>"; }).join("") + "</select>" +
      '<select id="konuSec" aria-label="Konu"><option value="">Tüm konular</option>' + Object.keys(konular).sort().map(function (k) { return '<option value="' + e(k) + '"' + (k === fK ? " selected" : "") + ">" + e(k) + "</option>"; }).join("") + "</select>" +
      '<button class="btn" id="yazdir">Yazdır</button></div>' +
      '<div class="row">' + dugmeler.map(function (x) { return '<button class="btn" data-b="' + e(x[0]) + '" aria-pressed="' + (x[0] === fB) + '">' + e(x[1]) + "</button>"; }).join("") + "</div>";
    var cards = d.bolumler.filter(function (b) { return (fB === "hepsi" || fB === b.anahtar) && (!fK || (b.konular || []).some(function (k) { return k[0] === fK; })); }).map(bolumHtml);
    if (d.piyasa && (fB === "hepsi" || fB === "piyasa") && !fK) cards.push(piyasaHtml(d.piyasa));
    if (d.etkinlikler && (fB === "hepsi" || fB === "etkinlik") && !fK) cards.push(etkinlikHtml(d.etkinlikler));
    el.innerHTML = h + (cards.length ? cards.join("") : "<p>Bu filtrelerle eşleşen bölüm yok. Filtrelerden birini gevşet.</p>");

    var toplam = 0, enHareketli = d.bolumler[0], kaynakSayisi = 0, kullanilan = 0;
    d.bolumler.forEach(function (b) { toplam += b.sayi; kullanilan += (b.kullanilan || []).length; kaynakSayisi += (b.kaynaklar || []).length; if (b.sayi > enHareketli.sayi) enHareketli = b; });
    sol.innerHTML = '<div class="yp"><div class="alt" style="margin:0 0 4px">Dönem</div><h2>' + e(d.ad) + '</h2><p>' + (d.baslangic ? trt(d.baslangic) + " – " + trt(d.bitis) : "") + '</p><h3>Özet</h3><ul><li><b>' + toplam + "</b> kayıt tarandı</li><li><b>" + d.bolumler.length + "</b> bölüm</li><li>En hareketli: <b>" + e(enHareketli.ad) + "</b> (" + enHareketli.sayi + ")</li><li>Rapora <b>" + kullanilan + "</b> kayıt girdi</li></ul>" +
      '<div class="alt">Son üretim: ' + new Date(D.uretim).toLocaleString("tr-TR") + "</div></div>" +
      '<div class="yp"><h3 style="margin-top:0">Nasıl hazırlanıyor?</h3><p>Betik her sabah bölümlerdeki kayıtları toplar, sayar, en çok geçen konuları bulur. Yapay zekâ yalnızca verilen başlıklara bakarak özet yazar. Piyasa değişimleri kodla hesaplanır. Her gelişmenin yanındaki köşeli parantez kaynağını gösterir.</p></div>';
    var piy = d.piyasa ? d.piyasa.hepsi : [];

    sag.innerHTML = '<div class="yp"><h2>Bölümlere göre kayıt</h2>' + bars(d.bolumler.map(function (b) { return [b.ad, b.sayi]; })) + "</div>" +
      '<div class="yp"><h2>En çok geçen konular</h2>' + bars(Object.keys(konular).map(function (k) { return [k, konular[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8)) + "</div>" +
      (piy.length ? '<div class="yp"><h2>Piyasa hareketi</h2><h3>Yükselen</h3>' + piy.slice(0, 3).map(function (x) { return '<div class="bar"><b><span>' + e(x.ad) + '</span><span class="up">+' + pc(x.degisim) + " %</span></b></div>"; }).join("") + "<h3>Düşen</h3>" +
        piy.slice(-3).reverse().map(function (x) { return '<div class="bar"><b><span>' + e(x.ad) + '</span><span class="down">' + pc(x.degisim) + " %</span></b></div>"; }).join("") + "</div>" : "");
  }
  el.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-b]");
    if (b) { fB = b.dataset.b; render(); }
    if (ev.target.id === "yazdir") window.print();
  });
  el.addEventListener("change", function (ev) {
    if (ev.target.id === "donemSec") { dk = ev.target.value; fB = "hepsi"; fK = ""; render(); }
    if (ev.target.id === "konuSec") { fK = ev.target.value; render(); }
  });
  fetch("rapor.json").then(function (r) { return r.json(); }).then(function (j) {
    D = j;

    document.getElementById("upd").textContent = "Son üretim: " + new Date(j.uretim).toLocaleString("tr-TR") + " · her sabah güncellenir";
    render();
  }).catch(function () { document.getElementById("upd").textContent = "Rapor henüz oluşmadı. İlk otomatik çalışmadan sonra görünecek."; });
})();
