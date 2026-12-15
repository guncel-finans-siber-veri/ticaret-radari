(function () {
  var st = document.createElement("style");
  st.textContent =
    ".adm{display:block;width:100%;text-align:left;border:1px solid var(--line);background:var(--bg);color:var(--text);border-radius:8px;padding:6px 10px;margin:0 0 4px;font:14px system-ui,sans-serif;cursor:pointer}" +
    ".adm[aria-pressed=true]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,transparent);font-weight:700}" +
    "#admGraf{margin-top:12px;border-top:1px solid var(--line);padding-top:4px}" +
    ".adz{display:flex;gap:2px;height:28px;margin:6px 0}.adg{background:var(--line);border-radius:4px;text-align:center;line-height:28px;font-size:11px}.adg.on{background:var(--accent);color:#fff}" +
    ".adb{margin-bottom:10px}.adb .r{display:flex;align-items:center;gap:6px;font-size:12px}.adb .r span{width:74px;color:var(--muted)}" +
    ".adb .t{flex:1;height:10px;background:var(--line);border-radius:5px;overflow:hidden}.adb .f{height:100%}" +
    ".gst{display:flex;height:22px;border-radius:6px;overflow:hidden;margin:8px 0}.gst i{display:block}" +
    "#admGraf label{display:block;font-size:12.5px;color:var(--muted);margin:8px 0 2px}";
  document.head.appendChild(st);

  var NOT = "Şematik örnektir, gerçek veri değildir.", secili = 0;
  function pc(x, d) { return x.toLocaleString("tr-TR", { maximumFractionDigits: d == null ? 2 : d }); }
  function k(b, h, a) { return "<h3>" + b + "</h3>" + h + (a ? '<div class="alt">' + a + "</div>" : ""); }


  function zaman(vur) {
    var a = [["Sözleşme", 5], ["Üretim", 30], ["Yükleme", 3], ["Deniz taşıması", 20], ["Gümrük", 4], ["Teslim", 2]];
    return '<div class="adz">' + a.map(function (x) {
      return '<div class="adg' + (x[0] === vur ? " on" : "") + '" style="flex:' + x[1] + '" title="' + x[0] + ": " + x[1] + ' gün">' + (x[1] >= 5 ? x[1] : "") + "</div>";
    }).join("") + '</div><div class="alt">' + a.map(function (x) {
      return x[0] === vur ? "<b>" + x[0] + " " + x[1] + "</b>" : x[0] + " " + x[1];
    }).join(" · ") + " (gün, toplam 64)</div>";
  }
  function kutu(x, y, w, h, s, on) {
    var t = s.map(function (l, i) { return '<text x="' + (x + w / 2) + '" y="' + (y + 16 + i * 13) + '" font-size="10.5" text-anchor="middle" fill="currentColor">' + l + "</text>"; }).join("");
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" style="fill:var(--surface);stroke:' + (on || "var(--line)") + ';stroke-width:1.6"/>' + t;
  }
  function ok(x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="currentColor" stroke-width="1.6" marker-end="url(#ok)"/>'; }
  var DEFS = '<defs><marker id="ok" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8z" fill="currentColor"/></marker></defs>';


  function incoterms() {
    var ad = ["Fabrika", "İhr. gümr.", "Yükleme", "Deniz", "Varış lim.", "Depoya", "İthal. gümr."];
    var t = [["EXW", 0, 0], ["FCA", 1, 1], ["FOB", 2, 2], ["CIF", 4, 2], ["DAP", 5, 5], ["DDP", 6, 6]];
    var h = '<div style="overflow-x:auto"><table><tr><th></th>' + ad.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr>";
    t.forEach(function (r) {
      h += "<tr><td><b>" + r[0] + "</b></td>" + ad.map(function (_, i) {
        return '<td><span class="cell' + (i <= r[1] ? " s" : "") + '">' + (i === r[2] ? "R" : "&nbsp;") + "</span></td>";
      }).join("") + "</tr>";
    });
    return k("Sözleşmede seçilen teslim şekli maliyeti ve riski belirler", h + "</table></div>", "Dolu hücre: satıcı maliyeti öder. R: risk geçer. " + NOT);
  }
  function odeme() {
    var m = [["Peşin ödeme", 1, 5], ["Akreditif", 2, 3], ["Vesaik mukabili", 3, 3], ["Açık hesap", 5, 1]];
    return k("Ödeme yöntemine göre göreli risk", m.map(function (x) {
      return '<div class="adb"><b>' + x[0] + '</b><div class="r"><span>Satıcı riski</span><div class="t"><div class="f" style="width:' + x[1] * 20 + '%;background:var(--c1)"></div></div></div>' +
        '<div class="r"><span>Alıcı riski</span><div class="t"><div class="f" style="width:' + x[2] * 20 + '%;background:var(--c2)"></div></div></div></div>';

    }).join(""), "Kavramsal karşılaştırma (1 düşük, 5 yüksek). Gerçek risk ülkeye, bankaya ve belge şartlarına göre değişir.");
  }
  function belgeKontrol() {
    return k("Belge kontrolü ve sonuç", '<svg viewBox="0 0 320 170" width="100%" role="img" aria-label="Belge kontrol akışı">' + DEFS +
      kutu(6, 62, 88, 44, ["İhracatçı", "belgeleri sunar"]) + kutu(118, 62, 84, 44, ["Banka belge", "kontrolü"], "var(--accent)") +
      kutu(228, 12, 86, 48, ["Uyumlu:", "ödeme yapılır"], "var(--up)") + kutu(228, 108, 86, 54, ["Uyumsuz:", "ret, düzeltme", "ya da feragat"], "var(--down)") +
      ok(94, 84, 118, 84) + ok(202, 74, 228, 42) + ok(202, 94, 228, 128) + "</svg>", "Bankalar mala değil belgelere bakar. " + NOT);
  }
  function odemeAkis() {
    return k("Akreditifte belge ve ödeme yönü", '<svg viewBox="0 0 320 170" width="100%" role="img" aria-label="Akreditif akışı">' + DEFS +
      kutu(4, 62, 68, 46, ["İhracatçı"]) + kutu(84, 62, 68, 46, ["İhracatçı", "bankası"]) + kutu(168, 62, 68, 46, ["İthalatçı", "bankası"]) + kutu(248, 62, 68, 46, ["İthalatçı"]) +
      ok(280, 48, 36, 48) + '<text x="160" y="40" font-size="10.5" text-anchor="middle" fill="currentColor">1. Akreditif açılır ve bildirilir</text>' +
      ok(36, 124, 280, 124) + '<text x="160" y="146" font-size="10.5" text-anchor="middle" fill="currentColor">2. Belgeler sunulur, 3. ödeme ters yönde yapılır</text></svg>', NOT);
  }
  function gumruk() {
    return k("Ithalatta maliyetin oluşumu (basitleştirilmiş)",

      '<label for="gcif">Gümrük kıymeti (CIF, ₺)</label><input type="number" id="gcif" value="1000" min="0">' +
      '<label for="gtar">Gümrük vergisi oranı: <b id="gtarS">10</b> %</label><input type="range" id="gtar" min="0" max="30" value="10">' +
      '<label for="gkdv">KDV oranı</label><select id="gkdv"><option value="20">%20</option><option value="10">%10</option><option value="1">%1</option></select><div id="gS"></div>',
      "KDV matrahı = gümrük kıymeti + gümrük vergisi. ÖTV ve diğer fonlar dahil değildir. " + NOT);
  }
  function gHes() {
    var cif = +document.getElementById("gcif").value || 0, t = +document.getElementById("gtar").value, kd = +document.getElementById("gkdv").value;
    document.getElementById("gtarS").textContent = t;
    var gv = cif * t / 100, kdv = (cif + gv) * kd / 100, top = (cif + gv + kdv) || 1;
    document.getElementById("gS").innerHTML = '<div class="gst"><i style="width:' + cif / top * 100 + '%;background:var(--c1)"></i><i style="width:' + gv / top * 100 + '%;background:var(--c2)"></i><i style="width:' + kdv / top * 100 + '%;background:var(--c3)"></i></div>' +
      '<table><tr><td>Gümrük kıymeti</td><td>' + pc(cif) + " ₺</td></tr><tr><td>Gümrük vergisi</td><td>" + pc(gv) + " ₺</td></tr><tr><td>KDV</td><td>" + pc(kdv) + " ₺</td></tr><tr><th>Toplam maliyet</th><th>" + pc(top) + " ₺</th></tr></table>";
  }

  var ADIM = [
    incoterms, odeme,
    function () { return k("Teslim süresi içinde üretimin yeri", zaman("Üretim"), NOT); },

    function () {
      return k("Yükleme ve konşimento", zaman("Yükleme") + "<ul><li>Taşıyıcının eşyayı teslim aldığını gösteren makbuz</li><li>Taşıma sözleşmesinin kanıtı</li><li>Teslim hakkını temsil eden kıymetli evrak</li></ul>", NOT);
    },
    belgeKontrol, odemeAkis, gumruk
  ];

  function goster(i) {
    secili = i;
    var g = document.getElementById("admGraf");
    if (!g) return;
    [].forEach.call(document.querySelectorAll("#yanSag .adm"), function (b, j) { b.setAttribute("aria-pressed", j === i); });
    g.innerHTML = ADIM[i]();
    if (i === 6) {
      [].forEach.call(g.querySelectorAll("input,select"), function (el) { el.oninput = gHes; });
      gHes();
    }

  }
  function yukle() {
    var ol = document.querySelector("#yanSag ol.ak");
    if (!ol || ol.dataset.hazir) return;
    ol.dataset.hazir = "1";
    ol.style.listStyle = "none"; ol.style.paddingLeft = "0";
    [].forEach.call(ol.children, function (li, i) {
      var t = li.textContent;
      li.innerHTML = '<button type="button" class="adm" data-i="' + i + '" aria-pressed="false">' + (i + 1) + ". " + t + "</button>";
    });
    var g = document.createElement("div");
    g.id = "admGraf";
    ol.insertAdjacentElement("afterend", g);
    ol.addEventListener("click", function (e) { var b = e.target.closest(".adm"); if (b) goster(+b.dataset.i); });
    goster(secili);
  }


  var sag = document.getElementById("yanSag");
  if (sag) { new MutationObserver(yukle).observe(sag, { childList: true, subtree: true }); yukle(); }
})();
