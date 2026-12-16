/* Site içi arama: haber, makale, etkinlik, sözlük terimi ve sayfalar. Kısayol: / tuşu */
(function () {
  "use strict";
  var KAT = { ticaret: "Ticaret ve finans", veri: "Veri analizi", siber: "Siber güvenlik", isletme: "İşletme", lojistik: "Lojistik", yz: "Yapay zekâ", makale: "Makale", blog: "Blog", yzmakale: "Yapay zekâ makalesi", yzblog: "Yapay zekâ blogu" };
  var SAYFA = [
    ["index.html", "Haberler", "ticaret finans veri analizi siber güvenlik haberleri soru terim"],
    ["isletme.html", "İşletme", "işletme girişimcilik strateji maliyet Porter başabaş"],
    ["lojistik.html", "Lojistik", "lojistik tedarik zinciri depolama navlun konteyner"],
    ["yapayzeka.html", "Yapay zekâ", "yapay zekâ makine öğrenmesi büyük dil modeli"],
    ["makale.html", "Makaleler", "akademik makale çalışma taslağı NBER CEPR"],
    ["blog.html", "Blog ve etkinlik", "blog etkinlik takvim anket oy"],
    ["piyasa.html", "Piyasalar", "kur dolar euro altın borsa piyasa"],
    ["ekonomi.html", "Ekonomi ve politika", "enflasyon faiz asgari ücret vergi hesaplayıcı"],
    ["rapor.html", "Rapor", "haftalık rapor özet"],
    ["kosesi.html", "Çalışma köşesi", "tekrar kartları sözlük hesaplayıcı"],
    ["videolar.html", "Videolar", "video youtube ders konu"]
  ];
  var idx = null, yukleniyor = false;

  function katla(s) {
    return String(s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u");
  }
  function esc(s) { var d = document.createElement("div"); d.textContent = s || ""; return d.innerHTML; }
  function j(u) { return fetch(u, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }

  function kur() {
    if (idx || yukleniyor) return Promise.resolve();
    yukleniyor = true;
    return Promise.all([j("news.json"), j("etkinlikler.json"), j("etkinlikler-oto.json"), j("etkinlikler-yz.json"), j("etkinlikler-yz-oto.json"), j("sozluk.json")]).then(function (r) {
      var L = [];
      SAYFA.forEach(function (s) { L.push({ g: "Sayfalar", t: s[1], d: s[2], l: s[0], ext: false }); });
      var n = r[0] && r[0].categories;
      if (n) Object.keys(n).forEach(function (k) {
        (n[k] || []).forEach(function (x) {
          if (!x || !x.title || !x.link) return;
          L.push({ g: "Haberler ve makaleler", t: x.title, d: (x.summary || "") + " " + (x.tag || ""), l: x.link, ext: true, e: (KAT[k] || k) + " · " + (x.source || "") });
        });
      });
      [r[1], r[2], r[3], r[4]].forEach(function (b) {
        ((b && b.etkinlikler) || []).forEach(function (x) {
          L.push({ g: "Etkinlikler", t: x.ad, d: (x.sehir || "") + " " + (x.alan || "") + " " + (x.not || ""), l: x.link, ext: true, e: (x.baslangic || "") + " · " + (x.sehir || "") });
        });
      });
      ((r[5] && r[5].terimler) || []).forEach(function (x) {
        L.push({ g: "Sözlük", t: x.tr + " / " + x.en, d: x.tanim, l: "kosesi.html#sozluk", ext: false, e: x.alan });
      });
      L.forEach(function (x) { x.k = katla(x.t); x.kd = katla(x.d); });
      idx = L;
    });
  }

  function ara(q) {
    var w = katla(q).split(/\s+/).filter(function (x) { return x.length > 1; });
    if (!w.length || !idx) return [];
    var o = [];
    idx.forEach(function (x) {
      var p = 0, i;
      for (i = 0; i < w.length; i++) {
        if (x.k.indexOf(w[i]) >= 0) p += 3;
        else if (x.kd.indexOf(w[i]) >= 0) p += 1;
        else return;
      }
      o.push({ x: x, p: p });
    });
    o.sort(function (a, b) { return b.p - a.p; });
    return o.map(function (a) { return a.x; });
  }

  var css = document.createElement("style");
  css.textContent =
    ".arbtn{margin-left:auto;border:1px solid var(--line);background:var(--surface);color:var(--text);border-radius:999px;padding:7px 14px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}" +
    "#arov{position:fixed;inset:0;background:rgba(10,12,30,.55);z-index:9999;display:none;align-items:flex-start;justify-content:center;padding:6vh 14px 14px}" +
    "#arov.ac{display:flex}#arkut{background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:16px;width:min(720px,100%);max-height:84vh;display:flex;flex-direction:column;overflow:hidden}" +
    "#arkut input{border:0;border-bottom:1px solid var(--line);border-radius:0;padding:16px 18px;font-size:17px;background:var(--surface);color:var(--text);outline:none}" +
    "#arsn{overflow:auto;padding:6px 18px 16px}#arsn h3{font-size:13px;color:var(--muted);margin:14px 0 4px;text-transform:uppercase;letter-spacing:.04em;font-family:Inter,system-ui,sans-serif!important}" +
    "#arsn a{display:block;padding:7px 0;border-bottom:1px solid var(--line);color:var(--text);text-decoration:none;font-weight:600;font-size:15px}#arsn a small{display:block;font-weight:400;color:var(--muted);font-size:12.5px}" +
    "#arsn a:hover,#arsn a:focus{color:var(--accent)}#arip{padding:8px 18px;font-size:12.5px;color:var(--muted);border-top:1px solid var(--line)}";
  document.head.appendChild(css);

  var ov = document.createElement("div");
  ov.id = "arov";
  ov.innerHTML = '<div id="arkut" role="dialog" aria-label="Site içi arama"><input id="arin" type="search" placeholder="Ara: haber, makale, etkinlik, terim… (Esc ile kapat)" autocomplete="off"><div id="arsn"></div><div id="arip">İpucu: birden fazla sözcük yazarsan hepsini içeren sonuçlar çıkar. Kısayol: / tuşu.</div></div>';
  document.body.appendChild(ov);
  var inp = ov.querySelector("#arin"), sn = ov.querySelector("#arsn");

  function ciz() {
    var q = inp.value.trim();
    if (q.length < 2) { sn.innerHTML = '<p style="color:var(--muted)">En az 2 harf yaz.</p>'; return; }
    if (!idx) { sn.innerHTML = '<p style="color:var(--muted)">Yükleniyor…</p>'; return; }
    var r = ara(q);
    if (!r.length) { sn.innerHTML = '<p style="color:var(--muted)">Eşleşen sonuç yok. Daha kısa ya da farklı bir sözcük dene.</p>'; return; }
    var gr = {}, sira = [];
    r.forEach(function (x) { if (!gr[x.g]) { gr[x.g] = []; sira.push(x.g); } gr[x.g].push(x); });
    sn.innerHTML = sira.map(function (g) {
      return "<h3>" + esc(g) + " (" + gr[g].length + ")</h3>" + gr[g].slice(0, 8).map(function (x) {
        return '<a href="' + esc(x.l) + '"' + (x.ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(x.t) + (x.e ? "<small>" + esc(x.e) + "</small>" : "") + "</a>";
      }).join("");
    }).join("");
  }
  function ac() { ov.classList.add("ac"); inp.focus(); kur().then(ciz); ciz(); }
  function kapat() { ov.classList.remove("ac"); }
  inp.addEventListener("input", ciz);
  ov.addEventListener("click", function (e) { if (e.target === ov) kapat(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") kapat();
    var t = (e.target && e.target.tagName) || "";
    if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(t) && !ov.classList.contains("ac")) { e.preventDefault(); ac(); }
  });

  function dugme() {
    var n = document.querySelector(".ust");
    if (!n) return false;
    if (!n.querySelector(".arbtn")) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "arbtn"; b.textContent = "🔍 Ara";
      b.onclick = ac;
      n.appendChild(b);
    }
    return true;
  }
  var z = null;
  function planla() { clearTimeout(z); z = setTimeout(dugme, 100); }
  new MutationObserver(planla).observe(document.body, { childList: true, subtree: true });
  planla();
})();
