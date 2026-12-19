(function () {
  var st = document.createElement("style");
  st.textContent =
    "#yanSol,#yanSag{display:none}" +
    "@media(min-width:1100px){.wrap{max-width:1560px;display:grid;grid-template-columns:minmax(230px,320px) minmax(0,900px) minmax(240px,340px);gap:20px;justify-content:center}" +
    "#yanSol,#yanSag{display:block;position:sticky;top:12px;align-self:start;max-height:calc(100vh - 24px);overflow:auto}}" +
    ".yp{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin-bottom:12px;font-size:14.5px}" +
    ".yp h2{font-size:17px;margin:0 0 6px}.yp h3{font-size:14px;margin:12px 0 4px;color:var(--muted)}.yp p{margin:0 0 8px;color:var(--muted)}" +
    ".yp .alt{font-size:12.5px;color:var(--muted);margin-top:4px}.yp .bag{border-left:4px solid var(--accent);padding:4px 0 4px 10px;margin:8px 0;color:var(--text)}" +
    ".yp ul{margin:0;padding-left:18px}.yp li{margin-bottom:5px}.yp a{color:var(--text)}" +
    ".yp table{width:100%;border-collapse:collapse;font-size:12.5px}.yp th,.yp td{padding:4px 6px;border-bottom:1px solid var(--line);text-align:left}" +
    ".yp input[type=range]{width:100%}.yp .cell{display:inline-block;min-width:34px;text-align:center;border-radius:4px;padding:2px 3px;font-size:11px;background:var(--line)}" +
    ".yp .cell.s{background:var(--accent);color:#fff}.yp ol.ak{padding-left:18px;margin:0}.yp ol.ak li{margin-bottom:3px}";
  document.head.appendChild(st);

  var w = document.querySelector(".wrap"), o = document.createElement("div");

  o.id = "orta";
  while (w.firstChild) o.appendChild(w.firstChild);
  var sol = document.createElement("aside"), sag = document.createElement("aside");
  sol.id = "yanSol"; sag.id = "yanSag";
  w.appendChild(sol); w.appendChild(o); w.appendChild(sag);

  function e(s) { var d = document.createElement("div"); d.textContent = s || ""; return d.innerHTML; }
  function ak(t) { return t.indexOf(" · ") > 0 ? t.split(" · ").slice(1).join(" · ") : t.replace(/^Terim: /, ""); }
  function pc(x, d) { return x.toLocaleString("tr-TR", { maximumFractionDigits: d == null ? 2 : d }); }
  function bul(l) { for (var i = 0; i < ALL.length; i++) if (ALL[i].link === l) return ALL[i]; return null; }
  function ogeler() { return [].slice.call(document.querySelectorAll("#news .card")); }
  function itemOf(c) { var a = c.querySelector("h3 a"); return a ? bul(a.getAttribute("href")) : null; }
  function keyOf(n) { return n && n.tag ? ak(n.tag) : ""; }

  function plot(o) {
    var W = 320, H = 190, L = 30, R = 8, T = 10, B = 24;

    function X(v) { return L + (v - o.sx[0]) / (o.sx[1] - o.sx[0]) * (W - L - R); }
    function Y(v) { return T + (1 - (v - o.sy[0]) / (o.sy[1] - o.sy[0])) * (H - T - B); }
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="' + e(o.ad) + '">' +
      '<line x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '" stroke="currentColor" opacity=".4"/>' +
      '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (H - B) + '" stroke="currentColor" opacity=".4"/>';
    (o.lines || []).forEach(function (l) {
      s += '<polyline fill="none" stroke-width="2.2"' + (l.d ? ' stroke-dasharray="5 4"' : "") + ' style="stroke:' + l.c + '" points="' +
        l.p.map(function (p) { return X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join(" ") + '"/>';
    });
    (o.dots || []).forEach(function (d) {
      d.p.forEach(function (p) { s += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="' + (d.r || 2.6) + '" style="fill:' + d.c + '"/>'; });
    });
    (o.txt || []).forEach(function (t) {
      s += '<text x="' + X(t[0]).toFixed(1) + '" y="' + Y(t[1]).toFixed(1) + '" font-size="10.5" style="fill:' + (t[3] || "currentColor") + '" text-anchor="' + (t[4] || "start") + '">' + t[2] + "</text>";
    });
    return s + '<text x="' + (W - R) + '" y="' + (H - 6) + '" font-size="10.5" text-anchor="end" fill="currentColor" opacity=".7">' + o.xe + '</text><text x="4" y="' + (T + 8) + '" font-size="10.5" fill="currentColor" opacity=".7">' + o.ye + "</text></svg>";

  }
  function kutu(b, h, a) { return "<h3>" + b + "</h3>" + h + (a ? '<div class="alt">' + a + "</div>" : ""); }
  var NOT = "Şematik örnektir, gerçek veri değildir.";

  function tarifHtml(t) {
    var P0 = 10, P1 = P0 * (1 + t / 100), Qd0 = 80, Qs0 = 40, Qd1 = 120 - 4 * P1, Qs1 = 4 * P1, d = P1 - P0;
    var cs = (Qd0 + Qd1) / 2 * d, ps = (Qs0 + Qs1) / 2 * d, gel = d * (Qd1 - Qs1), dwl = .5 * d * ((Qs1 - Qs0) + (Qd0 - Qd1));
    var m = Math.max(cs, 1);
    function b(ad, v, r) { return '<div class="bar"><b><span>' + ad + "</span><span>" + pc(v) + '</span></b><div class="track"><div class="fill" style="width:' + (v / m * 100) + "%;background:" + r + '"></div></div></div>'; }
    return "<p>Tarife: <b>%" + pc(t, 0) + "</b> · iç fiyat " + pc(P1) + " · ithalat " + pc(Qd1 - Qs1) + " birim</p>" +
      b("Tüketici kaybı", cs, "var(--down)") + b("Üretici kazancı", ps, "var(--c1)") + b("Devlet geliri", gel, "var(--c2)") + b("Ölü ağırlık kaybı", dwl, "var(--c3)");
  }
  function dagilim(xe, ye, egim, kesen, ad) {
    var P = [], i, r, y;
    for (i = 1; i <= 20; i++) { r = Math.sin(i * 12.9898) * 43758.5453; r = r - Math.floor(r) - .5; P.push([i, kesen + egim * i + r * 6]); }
    var n = P.length, sx = 0, sy = 0, sxy = 0, sxx = 0;

    P.forEach(function (p) { sx += p[0]; sy += p[1]; sxy += p[0] * p[1]; sxx += p[0] * p[0]; });
    var b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n, ym = sy / n, sst = 0, sse = 0;
    P.forEach(function (p) { sst += Math.pow(p[1] - ym, 2); sse += Math.pow(p[1] - (a + b * p[0]), 2); });
    var ys = P.map(function (p) { return p[1]; });
    return plot({ ad: ad, sx: [0, 21], sy: [Math.min.apply(0, ys) - 1, Math.max.apply(0, ys) + 1], xe: xe, ye: ye, dots: [{ p: P, c: "var(--c1)" }],
      lines: [{ p: [[1, a + b], [20, a + b * 20]], c: "var(--c2)" }] }) +
      "<p>Doğru: y = " + pc(a) + " + " + pc(b) + "·x · R² = " + pc(1 - sse / sst) + "</p>";
  }

  var KONU = {
    "Klasik teoriler: mutlak ve karşılaştırmalı üstünlük": function () {
      return kutu("Üretim olanakları sınırı (1 saatlik emek)",
        plot({ ad: "ÜOS", sx: [0, 7], sy: [0, 5], xe: "kumaş", ye: "şarap",
          lines: [{ p: [[0, 4], [6, 0]], c: "var(--c1)" }, { p: [[0, 2], [1, 0]], c: "var(--c2)" }],
          txt: [[2.4, 3.3, "A ülkesi", "var(--c1)"], [1.2, 2.2, "B ülkesi", "var(--c2)"]] }) +
        '<table><tr><th>Fırsat maliyeti</th><th>A</th><th>B</th></tr><tr><td>1 kumaş = ? şarap</td><td>0,67</td><td>2</td></tr><tr><td>1 şarap = ? kumaş</td><td>1,5</td><td>0,5</td></tr></table>',

        "A kumaşta, B şarapta karşılaştırmalı üstündür (fırsat maliyeti düşük). " + NOT);
    },
    "Üretim olanakları sınırı ve ticaret hadleri": function () {
      var p = [], i;
      for (i = 0; i <= 40; i++) { var a = i / 40 * Math.PI / 2; p.push([8 * Math.cos(a), 8 * Math.sin(a)]); }
      return kutu("Ticaretle üretim olanaklarının dışında tüketim",
        plot({ ad: "ÜOS ve ticaret hadleri", sx: [0, 12], sy: [0, 12], xe: "mal X", ye: "mal Y",
          lines: [{ p: p, c: "var(--c1)" }, { p: [[0, 11.31], [11.31, 0]], c: "var(--c2)", d: 1 }],
          dots: [{ p: [[5.66, 5.66]], c: "var(--c1)", r: 4 }, { p: [[7, 4.31]], c: "var(--up)", r: 4 }],
          txt: [[3.6, 6.6, "Üretim", "var(--c1)"], [7.3, 5.0, "Tüketim (ticaretle)", "var(--up)"], [8, 9.6, "Ticaret hadleri", "var(--c2)"]] }),
        "Eğimi 1 olan kesikli çizgi dünya fiyat oranıdır; üretim noktası eğrinin, tüketim noktası dışında kalır. " + NOT);
    },
    "Korumacılık ve tarifeler": function () {
      return kutu("Tarife refah etkisi (küçük ülke)", '<input type="range" id="tarf" min="0" max="50" value="20" aria-label="Tarife oranı"><div id="tarfS">' + tarifHtml(20) + "</div>",
        "Talep 120 − 4P, arz 4P, dünya fiyatı 10 varsayılmıştır. Tüketici kaybı = üretici kazancı + devlet geliri + ölü ağırlık kaybı. " + NOT);
    },

    "Yeni ticaret teorileri ve ölçek ekonomileri": function () {
      var p = [], q;
      for (q = 10; q <= 100; q += 2) p.push([q, Math.min(12, 100 / q + 2)]);
      return kutu("Ölçek ekonomisi: pazar büyüdükçe birim maliyet düşer",
        plot({ ad: "Ortalama maliyet", sx: [0, 100], sy: [0, 12], xe: "üretim miktarı", ye: "ort. maliyet",
          lines: [{ p: p, c: "var(--c1)" }], dots: [{ p: [[20, 7]], c: "var(--down)", r: 4 }, { p: [[60, 3.67]], c: "var(--up)", r: 4 }],
          txt: [[22, 8.2, "Dar pazar", "var(--down)"], [62, 5, "Geniş pazar", "var(--up)"]] }),
        "Ortalama maliyet = sabit maliyet / miktar + birim maliyet (100/Q + 2). " + NOT);
    },
    "Linder teorisi ve ürün yaşam döngüsü": function () {
      var a = [], b = [], t;
      for (t = 0; t <= 10; t += .25) { a.push([t, 10 * Math.exp(-Math.pow(t - 3, 2) / 6)]); b.push([t, 10 * Math.exp(-Math.pow(t - 7.5, 2) / 8)]); }
      return kutu("Üretimin yenilikçi ülkeden gelişen ülkeye kayması",
        plot({ ad: "Ürün yaşam döngüsü", sx: [0, 10], sy: [0, 11], xe: "zaman", ye: "üretim",
          lines: [{ p: a, c: "var(--c1)" }, { p: b, c: "var(--c2)" }],
          txt: [[0.2, 10.5, "Yenilik", "currentColor"], [3.7, 10.5, "Olgunlaşma", "currentColor"], [7.5, 10.5, "Standartlaşma", "currentColor"], [3.4, 8.2, "Yenilikçi ülke", "var(--c1)"], [7.2, 8.2, "Gelişen ülke", "var(--c2)"]] }),

        "Vernon: ürün standartlaştıkça üretim düşük maliyetli ülkeye kayar. " + NOT);
    },
    "Incoterms 2020": function () {
      var ad = ["Fabrika", "İhr. gümr.", "Yükleme", "Deniz", "Varış lim.", "Depoya", "İthal. gümr."];
      var t = [["EXW", 0, 0], ["FCA", 1, 1], ["FOB", 2, 2], ["CIF", 4, 2], ["DAP", 5, 5], ["DDP", 6, 6]];
      var h = '<div class="tw" style="overflow-x:auto"><table><tr><th></th>' + ad.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr>";
      t.forEach(function (r) {
        h += "<tr><td><b>" + r[0] + "</b></td>" + ad.map(function (_, i) { return "<td>" + '<span class="cell' + (i <= r[1] ? " s" : "") + '">' + (i === r[2] ? "R" : "&nbsp;") + "</span></td>"; }).join("") + "</tr>";
      });
      return kutu("Satıcının maliyet ve risk kapsamı", h + "</table></div>", "Dolu hücre: satıcı maliyeti öder. R: risk satıcıdan alıcıya geçer. CIF'te maliyet varış limanına, risk yüklemeye kadar. " + NOT);
    },
    "Heckscher-Ohlin teorisi": function () {
      function b(ad, v) { return '<div class="bar"><b><span>' + ad + "</span><span>" + v + '</span></b><div class="track"><div class="fill" style="width:' + (v / 3 * 100) + '%"></div></div></div>'; }
      return kutu("Sermaye/emek oranı ve ihracat", b("A ülkesi (sermaye bol)", 3) + b("Mal X (sermaye yoğun)", 2) + b("B ülkesi (emek bol)", 1) + b("Mal Y (emek yoğun)", 0.5),
        "A, sermaye yoğun X'i; B, emek yoğun Y'yi ihraç eder. " + NOT);
    },

    "Belgeler ve işlem akışı": function () {
      return kutu("Belge ve düzenleyen", '<table><tr><th>Belge</th><th>Düzenleyen</th></tr><tr><td>Ticari fatura</td><td>İhracatçı</td></tr><tr><td>Çeki listesi</td><td>İhracatçı</td></tr><tr><td>Konşimento</td><td>Taşıyıcı</td></tr><tr><td>Menşe şahadetnamesi</td><td>Yetkili oda / kurum</td></tr><tr><td>Sigorta poliçesi</td><td>Sigortacı</td></tr></table>', "Akreditifte bu belgeler tutarlı olmalıdır. " + NOT);
    },
    "Dış ticaret işlemine giriş": function () {
      return kutu("Arz ve talep: piyasa dengesi",
        plot({ ad: "Arz ve talep", sx: [0, 100], sy: [0, 11], xe: "miktar (Quantity)", ye: "fiyat (Price)",
          lines: [{ p: [[0, 10], [100, 0]], c: "var(--down)" }, { p: [[0, 2], [100, 8.67]], c: "var(--c1)" },
            { p: [[0, 5.2], [48, 5.2]], c: "currentColor", d: 1 }, { p: [[48, 0], [48, 5.2]], c: "currentColor", d: 1 }],
          dots: [{ p: [[48, 5.2]], c: "var(--up)", r: 4 }],
          txt: [[82, 2.6, "Talep (D)", "var(--down)"], [80, 8.9, "Arz (S)", "var(--c1)"], [51, 6, "Denge (E)", "var(--up)"], [2, 5.5, "P*", "currentColor"], [49, 0.4, "Q*", "currentColor"]] }),
        "Talep: P = 10 − Q/10, arz: P = 2 + Q/15. Denge: Q* = 48, P* = 5,2. " + NOT);
    },
    "Zaman serisi": function () {
      var s = [], tr = [], t;
      for (t = 0; t < 48; t++) { var T = 100 + 1.2 * t; tr.push([t, T]); s.push([t, T + 8 * Math.sin(2 * Math.PI * t / 12) + 2 * Math.sin(t * 7.3)]); }
      return kutu("Trend + mevsimsellik + düzensiz bileşen", plot({ ad: "Zaman serisi", sx: [0, 47], sy: [85, 175], xe: "ay", ye: "değer",
        lines: [{ p: s, c: "var(--c1)" }, { p: tr, c: "var(--c2)", d: 1 }], txt: [[1, 170, "Seri", "var(--c1)"], [14, 170, "Trend", "var(--c2)"]] }), NOT);
    },
    "Regresyon": function () { return kutu("Dağılım grafiği ve en küçük kareler doğrusu", dagilim("x", "y", 0.8, 2, "Regresyon"), NOT); },
    "Gravity modeli": function () { return kutu("ln(ticaret) ve ln(GSYH çarpımı / mesafe)", dagilim("ln(GSYHi·GSYHj/d)", "ln(ticaret)", 1.0, 1, "Gravity"), NOT); }
  };


  function genel(items) {
    var gun = [], i, d;
    for (i = 13; i >= 0; i--) { d = new Date(); d.setDate(d.getDate() - i); gun.push(d.toISOString().slice(0, 10)); }
    var c = gun.map(function (g) { return items.filter(function (n) { return n.date.slice(0, 10) === g; }).length; }), m = Math.max.apply(null, c.concat([1]));
    var tr = 0, kr = 0, rs = 0;
    items.forEach(function (n) { if (/Türkiye/.test(n.source)) tr++; else kr++; if (/resmi/.test(n.source)) rs++; });
    function b(a, v) { var mm = Math.max(tr, kr, rs, 1); return '<div class="bar"><b><span>' + a + "</span><span>" + v + '</span></b><div class="track"><div class="fill" style="width:' + (v / mm * 100) + '%"></div></div></div>'; }
    return "<h3 style='margin-top:0'>Son 14 gün: bu konudaki haberler</h3>" + '<div class="cols">' + c.map(function (v, j) {
      return '<div class="col"><i style="height:' + (v / m * 70) + 'px" title="' + v + '"></i><span>' + gun[j].slice(8) + "</span></div>";
    }).join("") + "</div><h3>Kaynak dağılımı</h3>" + b("Türkiye", tr) + b("Küresel", kr) + b("Resmi kurum", rs);
  }

  var aktif = null;
  function ciz() {
    if (!aktif) { sol.innerHTML = ""; sag.innerHTML = ""; return; }
    var k = aktif.key, n = aktif.n, items = ALL.filter(function (x) { return x.tag && ak(x.tag) === k; });

    var ders = n && n.tag && n.tag.indexOf("Ders: ") === 0 ? n.tag.slice(6).split(" · ")[0] : "";
    var bag = n && n.ai && n.ai.neden ? '<div class="bag"><b>Bu haberle bağlantı</b><br>' + e(n.ai.neden) + "</div>" : "";
    sol.innerHTML = '<div class="yp"><div class="alt" style="margin:0 0 4px">' + (ders ? e(ders) : "Terim") + "</div><h2>" + e(k) + "</h2>" + bag + "<p>" + GX[k] + "</p></div>" +
      '<div class="yp"><h3 style="margin-top:0">Bu konudaki haberler (' + items.length + ")</h3><ul>" + items.slice(0, 6).map(function (x) {
        return '<li><a href="' + e(x.link) + '" target="_blank" rel="noopener">' + e(x.title) + "</a></li>";
      }).join("") + "</ul></div>";
    var f = KONU[k];
    sag.innerHTML = '<div class="yp"><h2>Grafikler</h2>' + (f ? f() : '<p>Bu kavram için ayrı bir şema yok.</p>') + "</div>";
    var r = sag.querySelector("#tarf");
    if (r) r.oninput = function () { sag.querySelector("#tarfS").innerHTML = tarifHtml(+r.value); };
  }
  function sec(k, n) {
    if (!k || !GX[k]) return;
    if (aktif && aktif.key === k && aktif.n === n) return;
    aktif = { key: k, n: n }; ciz();
  }


  var io = null, zaman = null;
  function varsayilan() {
    var c = {}, ilk = {}, best = "", i;
    ogeler().forEach(function (card) { var n = itemOf(card), k = keyOf(n); if (k && GX[k]) { c[k] = (c[k] || 0) + 1; if (!ilk[k]) ilk[k] = n; } });
    for (i in c) if (!best || c[i] > c[best]) best = i;
    aktif = null;
    if (best) { aktif = { key: best, n: ilk[best] }; }
    ciz();
  }
  function bagla() {
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { var n = itemOf(x.target); sec(keyOf(n), n); } });
    }, { rootMargin: "-15% 0px -75% 0px" });
    ogeler().forEach(function (c) { io.observe(c); });

  }
  new MutationObserver(function () {
    clearTimeout(zaman);
    zaman = setTimeout(function () { varsayilan(); bagla(); }, 80);
  }).observe(document.getElementById("news"), { childList: true });
  document.getElementById("news").addEventListener("click", function (ev) {
    var b = ev.target.closest(".chip[data-t]");
    if (b) { var n = itemOf(b.closest(".card")); sec(keyOf(n), n); }
  });
  varsayilan(); bagla();
})();
