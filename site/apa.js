/* Kaydedilenler panelinde: kayıtlı haber ve makaleleri APA 7 kaynakça olarak kopyala / indir, Zotero'ya aktar (.ris). */
(function () {
  "use strict";
  var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var ONEK = /^(de|da|del|della|der|den|di|dos|du|la|le|van|von|bin|ibn|al|el|ter|ten)$/;
  var SONEK = /^(jr|sr|ii|iii|iv)\.?$/i;

  function kayitlar() {
    try { var r = JSON.parse(localStorage.getItem("radar_kayit_v1") || "null"); return (r && r.haber) || []; } catch (e) { return []; }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function nokta(s) { s = String(s || "").trim(); return /[.!?]$/.test(s) ? s : s + "."; }

  /* ---- Yazar adları ---- */
  function buyukMu(s) { return s.replace(/[^\p{L}]/gu, "").length > 1 && s === s.toLocaleUpperCase("tr") && s !== s.toLocaleLowerCase("tr") && !/\./.test(s); }
  function duzelt(s, dil) {
    // Dergiler soyadını BÜYÜK harfle yazabiliyor: GÜLER -> Güler
    if (!buyukMu(s)) return s;
    var d = dil === "tr" || /[ğĞşŞıİ]/.test(s) ? "tr" : "en";
    return s.toLocaleLowerCase(d).replace(/(^|[-'’])(\p{L})/gu, function (_, a, b) { return a + b.toLocaleUpperCase(d); });
  }
  function ayir(ad, dil) {
    ad = String(ad || "").replace(/\s+/g, " ").trim();
    if (!ad) return null;
    var v = ad.split(",");
    if (v.length === 2 && v[0].trim() && v[1].trim()) return { soy: duzelt(v[0].trim(), dil), ad: v[1].trim(), ek: "" };
    var p = ad.split(" "), ek = "";
    if (p.length > 2 && SONEK.test(p[p.length - 1])) ek = p.pop();
    if (p.length === 1) return { soy: ad, ad: "", ek: "" };
    var i = p.length - 1;
    // "Ayşe KAYA YILMAZ": ilk ad normal yazılmışsa sondaki tüm BÜYÜK sözcükler soyadıdır.
    if (!buyukMu(p[0]) && buyukMu(p[i])) while (i > 1 && buyukMu(p[i - 1])) i--;
    while (i > 1 && ONEK.test(p[i - 1])) i--;
    function d(x) { return duzelt(x, dil); }
    return { soy: p.slice(i).map(d).join(" "), ad: p.slice(0, i).map(d).join(" "), ek: ek };
  }
  function yazarlar(x) {
    var l = x.yazarlar && x.yazarlar.length ? x.yazarlar : (x.yazar && !/ ve ark\.$/.test(x.yazar) ? x.yazar.split(", ") : []);
    return l.map(function (a) { return ayir(a, x.dil); }).filter(Boolean);
  }
  function basHarf(ad) {
    return ad.split(" ").map(function (k) {
      if (/\./.test(k)) return k.replace(/\.(?=\p{L})/gu, ". ").replace(/([^.])$/, "$1.");
      return k.split("-").filter(Boolean).map(function (h) { return Array.from(h)[0].toLocaleUpperCase(/^i/.test(h) ? "tr" : "en") + "."; }).join("-");
    }).join(" ");
  }
  function yazarApa(l) {
    var a = l.map(function (y) { return y.soy + (y.ad ? ", " + basHarf(y.ad) : "") + (y.ek ? ", " + y.ek : ""); });
    if (a.length > 20) return a.slice(0, 19).join(", ") + ", … " + a[a.length - 1];
    if (a.length > 1) return a.slice(0, -1).join(", ") + ", & " + a[a.length - 1];
    return a[0] || "";
  }

  /* ---- APA 7 ---- */
  function tarihApa(s) {
    var d = new Date(s);
    if (!s || isNaN(d) || d.getFullYear() <= 2000) return "(t.y.)";
    return "(" + d.getFullYear() + ", " + d.getDate() + " " + AY[d.getMonth()] + ")";
  }
  function yil(x) { var y = String(x.date || "").slice(0, 4); return /^\d{4}$/.test(y) && +y > 2000 ? y : ""; }
  function adres(x) { return x.doi || x.link || ""; }
  function sayfa(k) { return k.first_page ? k.first_page + (k.last_page && k.last_page !== k.first_page ? "–" + k.last_page : "") : ""; }
  function satir(x, html) {
    function t(s) { return html ? esc(s) : s; }
    function i(s) { return html ? "<i>" + esc(s) + "</i>" : s; }
    var y = yazarlar(x);
    // Yazarı bilinmeyen kayıtta (haberler) APA 7'ye göre başlık başa gelir.
    if (!y.length) return t(nokta(x.title) + " " + tarihApa(x.date) + ". " + nokta(x.source || "Kaynak belirtilmemiş") + " " + adres(x));
    var k = x.kunye || {}, no = "", s = sayfa(k);
    if (k.volume) no = ", " + i(k.volume) + (k.issue ? t("(" + k.issue + ")") : "");
    else if (k.issue) no = t(", (" + k.issue + ")");
    if (s) no += t(", " + s);
    return t(nokta(yazarApa(y)) + " (" + (yil(x) || "t.y.") + "). " + nokta(x.title) + " ") +
      (x.source && x.source !== "Makale" ? i(x.source) + no + ". " : "") + t(adres(x));
  }
  function sirali() {
    return kayitlar().map(function (x) { return { x: x, k: satir(x) }; })
      .sort(function (a, b) { return a.k.localeCompare(b.k, "tr"); }).map(function (o) { return o.x; });
  }
  function duzMetin() { return "Kaynakça\n\n" + sirali().map(function (x) { return satir(x); }).join("\n\n"); }
  function zenginMetin() {
    return "<p>Kaynakça</p>" + sirali().map(function (x) { return '<p style="margin-left:36pt;text-indent:-36pt">' + satir(x, true) + "</p>"; }).join("");
  }

  /* ---- Zotero (RIS) ---- */
  function ris(x) {
    var o = [], y = yazarlar(x), k = x.kunye || {}, g = String(x.date || "").slice(0, 10), makale = y.length || x.doi || /makale/i.test(x.sekme || "");
    function e(a, v) { v = String(v == null ? "" : v).replace(/\s+/g, " ").trim(); if (v) o.push(a + "  - " + v); }
    e("TY", makale ? "JOUR" : "NEWS");
    y.forEach(function (a) { e("AU", a.soy + (a.ad ? ", " + a.ad : "") + (a.ek ? ", " + a.ek : "")); });
    e("TI", x.title);
    if (x.source !== "Makale") e("T2", makale ? x.source : String(x.source || "").replace(/\s*\([^)]*\)\s*$/, ""));
    if (yil(x)) { e("PY", yil(x)); e("DA", g.replace(/-/g, "/")); }
    e("VL", k.volume); e("IS", k.issue); e("SP", k.first_page); e("EP", k.last_page);
    e("DO", String(x.doi || "").replace(/^https?:\/\/(dx\.)?doi\.org\//, ""));
    e("UR", x.link); e("LA", x.dil); e("AB", x.summary);
    o.push("ER  - ");
    return o.join("\r\n");
  }

  /* ---- Düğmeler ---- */
  function eskiKopyala(m) {
    return new Promise(function (ok) {
      var t = document.createElement("textarea"); t.value = m; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); } catch (e) { }
      t.remove(); ok();
    });
  }
  function kopyala() {
    var m = duzMetin(), c = navigator.clipboard;
    function duz() { return c && c.writeText ? c.writeText(m).catch(function () { return eskiKopyala(m); }) : eskiKopyala(m); }
    // Word'e yapıştırınca dergi adları italik gelsin diye biçimli metin de kopyalanır.
    if (c && c.write && window.ClipboardItem) {
      return c.write([new ClipboardItem({
        "text/plain": new Blob([m], { type: "text/plain" }), "text/html": new Blob([zenginMetin()], { type: "text/html" })
      })]).catch(duz);
    }
    return duz();
  }
  function indir(m, ad, tur) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([m], { type: tur + ";charset=utf-8" }));
    a.download = ad;
    document.body.appendChild(a); a.click(); a.remove();
  }
  function dugme(id, yazi, is) {
    var b = document.createElement("button");
    b.className = "f"; b.id = id; b.type = "button"; b.textContent = yazi;
    function de(s) { b.textContent = s; setTimeout(function () { b.textContent = yazi; }, 1800); }
    b.onclick = function () { if (!kayitlar().length) { de("Kayıtlı haber yok"); return; } is(de); };
    return b;
  }
  function ekle() {
    var kyar = document.querySelector("#kayit .kyar");
    if (!kyar || kyar.querySelector("#apaK")) return;
    kyar.appendChild(dugme("apaK", "APA kaynakça kopyala", function (de) { kopyala().then(function () { de("Kopyalandı ✓"); }); }));
    kyar.appendChild(dugme("apaI", "APA kaynakça indir (.txt)", function (de) { indir(duzMetin() + "\n", "kaynakca-apa.txt", "text/plain"); de("İndirildi ✓"); }));
    kyar.appendChild(dugme("apaZ", "Zotero'ya aktar (.ris)", function (de) {
      indir(kayitlar().map(ris).join("\r\n\r\n") + "\r\n", "ticaret-radari.ris", "application/x-research-info-systems"); de("İndirildi ✓");
    }));
    var n = document.createElement("p");
    n.className = "ks"; n.id = "apaN";
    n.textContent = "Kaynakça otomatik oluşur; haberlerde yazar adı yoktur. İki soyadı olan yazarlar ve eksik cilt, sayı ya da sayfa bilgisi için makalenin kendi sayfasını kontrol et. Zotero'ya aktarmak için indirilen .ris dosyasını Zotero'da Dosya → İçe Aktar ile aç.";
    kyar.insertAdjacentElement("afterend", n);
  }
  var z = null;
  function planla() { clearTimeout(z); z = setTimeout(ekle, 100); }
  new MutationObserver(planla).observe(document.body, { childList: true, subtree: true });
  planla();
})();
