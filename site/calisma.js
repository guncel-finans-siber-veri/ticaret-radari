(function () {
  "use strict";
  var p = location.pathname.split("/").pop();
  if (p !== "makale.html" && p !== "yz-makale.html") return;

  var st = document.createElement("style");
  st.textContent =
    ".cp h2{font-size:17px;margin:0 0 4px}.cp .alt{font-size:12.5px;color:var(--muted);margin:0 0 8px}" +
    ".cp .wp{border-top:1px solid var(--line);padding:8px 0}.cp .wp a{font-weight:600;color:var(--text)}" +
    ".cp .wy{font-size:12px;color:var(--muted);margin:2px 0}.cp .rozet{display:inline-block;font-size:11px;font-weight:700;color:#fff;background:var(--accent);border-radius:999px;padding:0 8px;margin-right:6px}" +
    ".cp details{font-size:13px;margin-top:4px}.cp summary{cursor:pointer;color:var(--muted);font-size:12.5px;font-weight:400}.cp details p{margin:4px 0 0;color:var(--text);font-size:12.5px;line-height:1.5}";
  document.head.appendChild(st);

  var VERI = null, YUK = false;
  var DUR = /^(this|that|with|from|their|these|those|which|about|into|using|have|been|more|than|also|study|paper|article|role|between|effects?|analysis|evidence|review)$/;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function sozc(t) { return (t.toLowerCase().match(/[a-z]{4,}/g) || []).filter(function (w) { return !DUR.test(w); }); }

  function secili() {
    var as = document.querySelectorAll("aside"), sol = as[0], sag = as[as.length - 1], baslik = "", konu = "";
    if (sol) sol.querySelectorAll(".yp").forEach(function (b) {
      var a = b.querySelector(".alt"), h = b.querySelector("h2");
      if (!a || !h) return;
      if (/Seçili kayıt/.test(a.textContent)) baslik = h.textContent.trim();
      else if (!konu && !/Grafikler/.test(h.textContent)) konu = h.textContent.trim();
    });
    return { sag: sag, baslik: baslik, konu: konu };
  }

  function sec(s) {
    var tk = sozc(s.baslik), out = [];
    VERI.items.forEach(function (x) {
      var m = (x.baslik + " " + x.ozet).toLowerCase(), pu = 0, i;
      if (s.konu && x.konu && x.konu.indexOf(s.konu) >= 0) pu += 3;
      for (i = 0; i < tk.length; i++) if (m.indexOf(tk[i]) >= 0) pu += 1;
      if (pu > 0) out.push({ x: x, pu: pu });
    });
    out.sort(function (a, b) { return b.pu - a.pu; });
    var say = {}, sec = [];
    out.forEach(function (o) {
      var k = o.x.kaynak; say[k] = (say[k] || 0) + 1;
      if (say[k] <= 3) sec.push(o);
    });
    sec.sort(function (a, b) { return b.pu - a.pu; });
    return sec.slice(0, 6).map(function (o) { return o.x; });
  }

  function ciz() {
    if (!VERI || !VERI.items) return;
    var s = secili(), sag = s.sag;
    if (!sag || sag.querySelector(".cp")) return;
    if (!s.konu && !s.baslik) return;
    var l = sec(s), tarih = (VERI.updated || "").slice(0, 10).split("-").reverse().join(".");
    var d = document.createElement("div"); d.className = "yp cp";
    d.innerHTML = "<h2>Yayınlanması beklenen çalışmalar</h2>" +
      '<div class="alt">' + (s.konu ? "«" + esc(s.konu) + "» konusuyla" : "Seçili kayıtla") + " ilgili, henüz bir dergide yayımlanmamış çalışma taslakları (working paper). Yalnızca başlık ve özet gösterilir, tam metin kaynağındadır." + "</div>" +
      (l.length ? l.map(function (x) {
        return '<div class="wp"><span class="rozet">' + esc(x.kaynak) + '</span><a href="' + esc(x.link) + '" target="_blank" rel="noopener">' + esc(x.baslik) + "</a>" +
          (x.yazar ? '<div class="wy">' + esc(x.yazar) + "</div>" : "") +
          (x.ozet ? "<details><summary>Özeti göster (İngilizce)</summary><p>" + esc(x.ozet) + "</p></details>" : "") + "</div>";
      }).join("") : '<div class="wp">Son yayımlanan çalışmalar arasında bu konuyla eşleşen bulunamadı. Doğrudan bakabilirsin: <a href="https://www.nber.org/papers" target="_blank" rel="noopener">NBER</a>, <a href="https://cepr.org/publications/discussion-papers" target="_blank" rel="noopener">CEPR</a>.</div>') +
      '<div class="alt" style="margin-top:8px">Kaynak: <a href="https://www.nber.org/papers" target="_blank" rel="noopener">NBER</a> ve <a href="https://cepr.org/publications/discussion-papers" target="_blank" rel="noopener">CEPR</a>' + (tarih ? " · son okuma: " + tarih : "") +
      ". Bunlar hakem değerlendirmesinden geçmemiş taslaklardır; bulguları kesin sonuç gibi alma. Eşleştirme başlık ve özetteki anahtar sözcüklere göre otomatik yapılır, hata içerebilir.</div>";
    sag.appendChild(d);
  }

  /* Makale sayfalarında sağ paneldeki "Dil dağılımı" kutusunu kaldır */
  function dilKaldir() {
    document.querySelectorAll("aside .yp").forEach(function (b) {
      var h = b.querySelector("h3");
      if (h && /^Dil dağılımı/.test(h.textContent.trim())) b.parentNode.removeChild(b);
    });
  }
  var z = null;
  function planla() { clearTimeout(z); z = setTimeout(function () { try { dilKaldir(); ciz(); } catch (e) { } }, 100); }
  new MutationObserver(planla).observe(document.body, { childList: true, subtree: true });
  planla();

  fetch("calisma.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j) return;
    VERI = j; YUK = true;
    planla();
  }).catch(function () { });
})();
