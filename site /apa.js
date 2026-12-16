/* Kaydedilenler panelinde: kayıtlı haber ve makaleleri APA 7 kaynakça biçiminde kopyala / indir. */
(function () {
  "use strict";
  var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

  function kayitlar() {
    try { var r = JSON.parse(localStorage.getItem("radar_kayit_v1") || "null"); return (r && r.haber) || []; } catch (e) { return []; }
  }
  function tarihApa(s) {
    var d = new Date(s);
    if (!s || isNaN(d) || d.getFullYear() <= 2000) return "(t.y.)";
    return "(" + d.getFullYear() + ", " + d.getDate() + " " + AY[d.getMonth()] + ")";
  }
  function nokta(s) { s = String(s || "").trim(); return /[.!?]$/.test(s) ? s : s + "."; }
  function satir(x) {
    // Yazar bilinmediği için APA 7'ye göre başlık başa gelir.
    return nokta(x.title) + " " + tarihApa(x.date) + " " + nokta(x.source || "Kaynak belirtilmemiş") + " " + (x.link || "");
  }
  function liste() {
    return kayitlar().slice().sort(function (a, b) { return String(a.title).localeCompare(String(b.title), "tr"); }).map(satir);
  }
  function kopyala(m) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(m);
    return new Promise(function (ok) {
      var t = document.createElement("textarea"); t.value = m; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); } catch (e) { }
      t.remove(); ok();
    });
  }

  function ekle() {
    var kyar = document.querySelector("#kayit .kyar");
    if (!kyar || kyar.querySelector("#apaK")) return;
    var b1 = document.createElement("button");
    b1.className = "f"; b1.id = "apaK"; b1.type = "button"; b1.textContent = "APA kaynakça kopyala";
    var b2 = document.createElement("button");
    b2.className = "f"; b2.id = "apaI"; b2.type = "button"; b2.textContent = "APA kaynakça indir (.txt)";
    var n = document.createElement("p");
    n.className = "ks"; n.id = "apaN";
    n.textContent = "Kaynakça, kayıtlı haber ve makalelerin başlık, kaynak ve tarihinden otomatik oluşur; yazar adı yoktur. Ödevde kullanmadan önce bağlantıyı açıp yazarı ve tarihi kontrol et.";
    kyar.appendChild(b1); kyar.appendChild(b2); kyar.insertAdjacentElement("afterend", n);
    b1.onclick = function () {
      var l = liste();
      if (!l.length) { b1.textContent = "Kayıtlı haber yok"; setTimeout(function () { b1.textContent = "APA kaynakça kopyala"; }, 1800); return; }
      kopyala("Kaynakça\n\n" + l.join("\n\n")).then(function () { b1.textContent = "Kopyalandı ✓"; setTimeout(function () { b1.textContent = "APA kaynakça kopyala"; }, 1800); });
    };
    b2.onclick = function () {
      var l = liste(); if (!l.length) return;
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["Kaynakça\n\n" + l.join("\n\n") + "\n"], { type: "text/plain;charset=utf-8" }));
      a.download = "kaynakca-apa.txt";
      document.body.appendChild(a); a.click(); a.remove();
    };
  }
  var z = null;
  function planla() { clearTimeout(z); z = setTimeout(ekle, 100); }
  new MutationObserver(planla).observe(document.body, { childList: true, subtree: true });
  planla();
})();
