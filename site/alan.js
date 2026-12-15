(function () {
  var Y = window.ALAN_YARDIM = {};
  function e(s) { var d = document.createElement("div"); d.textContent = s || ""; return d.innerHTML; }
  function pc(x, d) { return x.toLocaleString("tr-TR", { maximumFractionDigits: d == null ? 2 : d }); }
  function plot(o) {
    var W = 320, H = 190, L = 30, R = 8, T = 10, B = 24;
    function X(v) { return L + (v - o.sx[0]) / (o.sx[1] - o.sx[0]) * (W - L - R); }
    function Yy(v) { return T + (1 - (v - o.sy[0]) / (o.sy[1] - o.sy[0])) * (H - T - B); }
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="' + e(o.ad) + '">' +
      '<line x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '" stroke="currentColor" opacity=".4"/>' +
      '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (H - B) + '" stroke="currentColor" opacity=".4"/>';
    (o.lines || []).forEach(function (l) {
      s += '<polyline fill="none" stroke-width="2.2"' + (l.d ? ' stroke-dasharray="5 4"' : "") + ' style="stroke:' + l.c + '" points="' +
        l.p.map(function (p) { return X(p[0]).toFixed(1) + "," + Yy(p[1]).toFixed(1); }).join(" ") + '"/>';
    });
    (o.dots || []).forEach(function (d) {
      d.p.forEach(function (p) { s += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Yy(p[1]).toFixed(1) + '" r="' + (d.r || 2.6) + '" style="fill:' + d.c + '"/>'; });
    });
    (o.txt || []).forEach(function (t) {
      s += '<text x="' + X(t[0]).toFixed(1) + '" y="' + Yy(t[1]).toFixed(1) + '" font-size="10.5" style="fill:' + (t[3] || "currentColor") + '" text-anchor="' + (t[4] || "start") + '">' + t[2] + "</text>";
    });
    return s + '<text x="' + (W - R) + '" y="' + (H - 6) + '" font-size="10.5" text-anchor="end" fill="currentColor" opacity=".7">' + o.xe + '</text><text x="4" y="' + (T + 8) + '" font-size="10.5" fill="currentColor" opacity=".7">' + o.ye + "</text></svg>";
  }
  function kutu(b, h, a) { return "<h3>" + b + "</h3>" + h + (a ? '<div class="alt">' + a + "</div>" : ""); }
  Y.e = e; Y.pc = pc; Y.plot = plot; Y.kutu = kutu; Y.NOT = "Şematik örnektir, gerçek veri değildir."; Y.sonra = null;

  window.ALAN_BASLAT = function (C) {
    window.T = [[C.kategori, C.ad, C.renk]]; window.cur = 0; window.ALL = []; window.Q = []; window.GX = C.sozluk;
    var flt = "hepsi", konu = "", aktif = null, io = null, zaman = null;
    var FL = C.filtreler || [
      ["hepsi", "Tümü", function () { return true; }],
      ["tr", "Türkiye", function (n) { return /Türkiye/.test(n.source); }],
      ["kuresel", "Küresel", function (n) { return !/Türkiye/.test(n.source); }],
      ["resmi", "Resmi kurum", function (n) { return /resmi/.test(n.source); }]
    ];

    var w = document.querySelector(".wrap"), o = document.createElement("div");
    o.id = "orta";
    while (w.firstChild) o.appendChild(w.firstChild);
    var sol = document.createElement("aside"), sag = document.createElement("aside");
    sol.id = "yanSol"; sag.id = "yanSag";
    w.appendChild(sol); w.appendChild(o); w.appendChild(sag);

    var tabs = document.getElementById("tabs"), filters = document.getElementById("filters"),
      news = document.getElementById("news"), quizEl = document.getElementById("quiz");
    document.documentElement.style.setProperty("--accent", C.renk);
    var tb = document.createElement("button");
    tb.className = "tab"; tb.style.setProperty("--tc", C.renk); tb.setAttribute("aria-selected", "true"); tb.textContent = C.ad;
    tabs.appendChild(tb);
    FL.forEach(function (f) {
      var b = document.createElement("button");
      b.className = "f"; b.textContent = f[1];
      b.onclick = function () { flt = f[0]; render(); };
      filters.appendChild(b);
    });
    var sel = document.createElement("select");
    sel.className = "f"; sel.setAttribute("aria-label", "Konu filtresi");
    sel.onchange = function () { konu = sel.value; render(); };
    filters.appendChild(sel);

    function pass(n) {
      var f = FL.filter(function (x) { return x[0] === flt; })[0];
      return (!f || f[2](n)) && (!konu || (n.tag && ak(n.tag) === konu));
    }
    function fmt(s) { var d = new Date(s); return d.getFullYear() <= 2000 ? "tarih yok" : d.toLocaleDateString("tr-TR"); }
    function ak(t) { return t.indexOf(" · ") > 0 ? t.split(" · ").slice(1).join(" · ") : t.replace(/^Terim: /, ""); }
    function barRows(r) {
      var m = 0; r.forEach(function (x) { if (x[1] > m) m = x[1]; });
      return r.map(function (x) { return '<div class="bar"><b><span>' + e(x[0]) + "</span><span>" + x[1] + '</span></b><div class="track"><div class="fill" style="width:' + (m ? x[1] / m * 100 : 0) + '%"></div></div></div>'; }).join("");
    }
    function box(h, p, b) { return '<div class="chart"><h2>' + h + "</h2><p>" + p + "</p>" + b + "</div>"; }
    function gunluk(items) {
      var g = [], i, d;
      for (i = 13; i >= 0; i--) { d = new Date(); d.setDate(d.getDate() - i); g.push(d.toISOString().slice(0, 10)); }
      var c = g.map(function (x) { return items.filter(function (n) { return n.date.slice(0, 10) === x; }).length; }), m = Math.max.apply(null, c.concat([1]));
      return '<div class="cols">' + c.map(function (v, j) { return '<div class="col"><i style="height:' + (v / m * 80) + 'px" title="' + v + '"></i><span>' + g[j].slice(8) + "</span></div>"; }).join("") + "</div>";
    }
    function dagilim(items) {
      if (C.dilModu) {
        var tr = 0, en = 0;
        items.forEach(function (n) { if (n.dil === "tr") tr++; else en++; });
        return barRows([["Türkçe", tr], ["English", en]]);
      }
      var k = { tr: 0, kuresel: 0, resmi: 0 };
      items.forEach(function (n) { if (/Türkiye/.test(n.source)) k.tr++; else k.kuresel++; if (/resmi/.test(n.source)) k.resmi++; });
      return barRows([["Türkiye", k.tr], ["Küresel", k.kuresel], ["Resmi kurum", k.resmi]]);
    }
    function charts(all) {
      var t = {};
      all.forEach(function (n) { if (n.tag) { var x = ak(n.tag); t[x] = (t[x] || 0) + 1; } });
      var top = Object.keys(t).sort(function (a, b) { return t[b] - t[a]; }).slice(0, 6).map(function (x) { return [x, t[x]]; });
      return '<div class="charts">' + box("En çok geçen konular", "Bu sayfadaki kayıtlarda", top.length ? barRows(top) : "Henüz eşleşen kayıt yok.") +
        box(C.dilModu ? "Dil dağılımı" : "Kaynak dağılımı", "Kayıt sayısına göre", dagilim(all)) +
        (C.dilModu ? "" : box("Son 14 gün", "Günlük haber sayısı", gunluk(all))) + "</div>";
    }
    function quiz(all) {
      window.Q = all.filter(function (n) { return n.ai && n.ai.soru; }).sort(function () { return Math.random() - .5; }).slice(0, 5);
      var h = '<div class="chart"><h2>Sınav soruları</h2><p>Yapay zekâ üretti; doğruluğunu ders notlarınla ve kaynaklarla karşılaştır.</p>';
      if (!window.Q.length) return h + "Bu sayfada henüz soru yok. Sorular her güncellemede birikir.</div>";
      return h + window.Q.map(function (n, qi) {
        var s = n.ai.soru;
        return '<div class="q" data-q="' + qi + '"><p><b>' + (qi + 1) + ". " + e(s.s) + "</b></p>" + s.sik.map(function (x, oi) { return '<button class="opt" data-o="' + oi + '">' + e(x) + "</button>"; }).join("") + '<div class="ans" hidden></div></div>';
      }).join("") + '<button class="f" id="yeni">Yeni sorular</button></div>';
    }
    function card(n) {
      var k = n.tag ? ak(n.tag) : "", g = C.sozluk[k], chip = "";
      if (n.tag) chip = g ? '<button class="chip" data-t="1" aria-expanded="false">' + e(n.tag) + ' ▾</button><div class="it" hidden><b>' + e(k) + "</b>" + g + "</div>" : '<span class="chip">' + e(n.tag) + "</span>";
      var dil = n.dil ? " · " + (n.dil === "tr" ? "Türkçe" : "English") : "";
      return '<article class="card"><div class="src">' + e(n.source) + dil + " · " + fmt(n.date) + "</div>" + '<h3><a href="' + e(n.link) + '" target="_blank" rel="noopener">' + e(n.title) + "</a></h3>" +
        (n.yazar ? '<div class="src">' + e(n.yazar) + "</div>" : "") + "<p>" + e(n.summary) + "</p>" + chip + "</article>";
    }
    function render() {
      [].forEach.call(filters.querySelectorAll("button"), function (b, j) { b.setAttribute("aria-pressed", FL[j][0] === flt); });
      var all = window.ALL, ks = {};
      all.forEach(function (n) { if (n.tag) ks[ak(n.tag)] = 1; });
      var opts = '<option value="">Tüm konular</option>' + Object.keys(ks).sort().map(function (k) { return '<option value="' + e(k) + '"' + (k === konu ? " selected" : "") + ">" + e(k) + "</option>"; }).join("");
      if (sel.innerHTML !== opts) sel.innerHTML = opts;
      var list = all.filter(pass);
      document.getElementById("charts").innerHTML = charts(all);
      quizEl.innerHTML = quiz(all);
      document.getElementById("count").textContent = list.length + " kayıt";
      news.innerHTML = list.length ? list.map(card).join("") : "<p>Bu filtrede kayıt bulunamadı.</p>";
      document.getElementById("gl").innerHTML = '<details><summary>Bu sayfanın tüm konu açıklamaları</summary><div class="terms">' +
        Object.keys(C.sozluk).map(function (k) { return '<div class="term"><b>' + e(k) + "</b>" + C.sozluk[k] + "</div>"; }).join("") + "</div></details>";
    }
    news.addEventListener("click", function (ev) {
      var b = ev.target.closest(".chip[data-t]");
      if (b) { var p = b.nextElementSibling; p.hidden = !p.hidden; b.setAttribute("aria-expanded", String(!p.hidden)); var n = itemOf(b.closest(".card")); sec(keyOf(n), n); }
    });
    quizEl.addEventListener("click", function (ev) {
      if (ev.target.id === "yeni") { quizEl.innerHTML = quiz(window.ALL); return; }
      var op = ev.target.closest(".opt"); if (!op) return;
      var q = op.closest(".q"), n = window.Q[+q.dataset.q], s = n.ai.soru, pick = +op.dataset.o;
      [].forEach.call(q.querySelectorAll(".opt"), function (b, i) { b.disabled = true; if (i === s.dogru) b.classList.add("ok"); else if (i === pick) b.classList.add("bad"); });
      var a = q.querySelector(".ans"); a.hidden = false;
      a.innerHTML = "<b>" + (pick === s.dogru ? "Doğru. " : "Yanlış. ") + "</b>" + e(s.aciklama) + ' <a href="' + e(n.link) + '" target="_blank" rel="noopener">İlgili kayıt</a>';
    });

    function bul(l) { for (var i = 0; i < window.ALL.length; i++) if (window.ALL[i].link === l) return window.ALL[i]; return null; }
    function ogeler() { return [].slice.call(document.querySelectorAll("#news .card")); }
    function itemOf(c) { var a = c && c.querySelector("h3 a"); return a ? bul(a.getAttribute("href")) : null; }
    function keyOf(n) { return n && n.tag ? ak(n.tag) : ""; }
    function ciz() {
      if (!aktif) { sol.innerHTML = ""; sag.innerHTML = C.sagEk ? '<div class="yp">' + C.sagEk() + "</div>" : ""; return; }
      var k = aktif.key, n = aktif.n, items = k ? window.ALL.filter(function (x) { return x.tag && ak(x.tag) === k; }) : [];
      var bag = n && n.ai && n.ai.neden ? '<div class="bag"><b>Bağlantı</b><br>' + e(n.ai.neden) + "</div>" : "";
      var ozet = C.ozetPanel && n ? '<div class="yp"><div class="alt" style="margin:0 0 4px">Seçili kayıt</div><h2><a href="' + e(n.link) + '" target="_blank" rel="noopener">' + e(n.title) + "</a></h2>" +
        '<div class="alt">' + e(n.source) + " · " + fmt(n.date) + (n.yazar ? " · " + e(n.yazar) : "") + '</div><p style="margin-top:8px">' + e(n.summary) + "</p></div>" : "";
      var kav = k && C.sozluk[k] ? '<div class="yp"><div class="alt" style="margin:0 0 4px">Konu</div><h2>' + e(k) + "</h2>" + bag + "<p>" + C.sozluk[k] + "</p></div>" : "";
      var diger = k ? '<div class="yp"><h3 style="margin-top:0">Bu konudaki kayıtlar (' + items.length + ")</h3><ul>" + items.slice(0, 6).map(function (x) {
        return '<li><a href="' + e(x.link) + '" target="_blank" rel="noopener">' + e(x.title) + "</a></li>";
      }).join("") + "</ul></div>" : "";
      sol.innerHTML = ozet + kav + diger + (C.solEk ? '<div class="yp">' + C.solEk() + "</div>" : "");
      Y.sonra = null;
      var f = C.grafik && C.grafik[k];
      var gen = k ? '<div class="yp">' + (C.dilModu ? "" : '<h3 style="margin-top:0">Son 14 gün: bu konudaki kayıtlar</h3>' + gunluk(items)) + "<h3>" + (C.dilModu ? "Dil" : "Kaynak") + " dağılımı</h3>" + dagilim(items) + "</div>" : "";
      sag.innerHTML = (C.sagEk ? '<div class="yp">' + C.sagEk() + "</div>" : "") +
        (f ? '<div class="yp"><h2>Grafikler</h2>' + f() + "</div>" : "") + gen;
      if (Y.sonra) { var s = Y.sonra; Y.sonra = null; s(sag); }
    }
    function sec(k, n) {
      if (!n) return;
      if (!C.ozetPanel && (!k || !C.sozluk[k])) return;
      if (aktif && aktif.key === k && aktif.n === n) return;
      aktif = { key: k, n: n }; ciz();
    }
    function varsayilan() {
      var c = {}, ilk = {}, best = "", i, ilkN = null;
      ogeler().forEach(function (card) { var n = itemOf(card), k = keyOf(n); if (!ilkN) ilkN = n; if (k && C.sozluk[k]) { c[k] = (c[k] || 0) + 1; if (!ilk[k]) ilk[k] = n; } });
      for (i in c) if (!best || c[i] > c[best]) best = i;
      aktif = best ? { key: best, n: ilk[best] } : (C.ozetPanel && ilkN ? { key: "", n: ilkN } : null);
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
    }).observe(news, { childList: true });

    fetch("news.json").then(function (r) { return r.json(); }).then(function (j) {
      window.ALL = j.categories[C.kategori] || [];
      document.getElementById("upd").textContent = "Son güncelleme: " + new Date(j.updated).toLocaleString("tr-TR") + (window.ALL.length ? "" : " · bu bölüm için henüz kayıt yok, ilk otomatik çalışmadan sonra dolacak");
      render();
    }).catch(function () { document.getElementById("upd").textContent = "Veriler yüklenemedi."; render(); });
  };
})();
