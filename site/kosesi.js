(function () {
  "use strict";
  function esc(s) { var d = document.createElement("div"); d.textContent = s == null ? "" : s; return d.innerHTML; }
  function $(id) { return document.getElementById(id); }
  function pc(x, d) { return Number(x).toLocaleString("tr-TR", { minimumFractionDigits: d == null ? 2 : d, maximumFractionDigits: d == null ? 2 : d }); }
  function say(el) { var v = parseFloat(String(el.value).replace(",", ".")); return isNaN(v) ? 0 : v; }

  var CSS = document.createElement("style");
  CSS.textContent =
    ".kk{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:22px 22px;min-height:160px}" +
    ".kk .on{font-size:13px;color:var(--muted);margin-bottom:8px}.kk .ys{font:700 26px/1.25 Newsreader,Georgia,serif;margin:6px 0 12px}" +
    ".kk .ar{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}.kk ol{margin:8px 0 0;padding-left:22px}.kk li.d{font-weight:700;color:var(--up)}" +
    ".hs{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 18px;margin-bottom:14px}.hs h3{margin:0 0 10px}" +
    ".hs label{display:block;font-size:13.5px;color:var(--muted);margin:8px 0 2px}.hs input{width:100%;max-width:260px}" +
    ".hg{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:0 14px}.hsn{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}.hsn b{font-size:18px}" +
    "#sozA{width:100%;max-width:420px}";
  document.head.appendChild(CSS);

  /* ---------- sekmeler ---------- */
  var sek = $("sek");
  function sekme(s) {
    ["kartlar", "sozluk", "hesap"].forEach(function (k) { $(k).hidden = k !== s; });
    [].forEach.call(sek.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.s === s)); });
    try { history.replaceState(null, "", "#" + s); } catch (e) { }
  }
  sek.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) sekme(b.dataset.s); });

  var SOZ = [];
  var KAYIT = { haber: [], terim: [], soru: [] };
  try { var r = JSON.parse(localStorage.getItem("radar_kayit_v1") || "null"); if (r) KAYIT = r; } catch (e) { }

  /* ---------- sözlük ---------- */
  function sozluk() {
    var al = {}; SOZ.forEach(function (x) { al[x.alan] = 1; });
    $("sozluk").innerHTML = '<div class="row"><input id="sozA" type="search" placeholder="Türkçe ya da İngilizce ara…"><select id="sozF"><option value="">Tüm alanlar</option>' +
      Object.keys(al).map(function (a) { return "<option>" + esc(a) + "</option>"; }).join("") + '</select><span class="muted" id="sozN" style="align-self:center"></span></div><div class="tw"><table><thead><tr><th>Türkçe</th><th>İngilizce</th><th>Alan</th><th>Tanım</th></tr></thead><tbody id="sozT"></tbody></table></div>';
    function ciz() {
      var q = $("sozA").value.toLocaleLowerCase("tr").trim(), f = $("sozF").value;
      var l = SOZ.filter(function (x) {
        return (!f || x.alan === f) && (!q || (x.tr + " " + x.en + " " + x.tanim).toLocaleLowerCase("tr").indexOf(q) >= 0);
      });
      $("sozN").textContent = l.length + " terim";
      $("sozT").innerHTML = l.map(function (x) { return "<tr><td><b>" + esc(x.tr) + "</b></td><td>" + esc(x.en) + "</td><td>" + esc(x.alan) + "</td><td>" + esc(x.tanim) + "</td></tr>"; }).join("") || '<tr><td colspan="4">Eşleşen terim yok.</td></tr>';
    }
    $("sozA").oninput = ciz; $("sozF").onchange = ciz; ciz();
  }

  /* ---------- tekrar kartları (Leitner: 1, 3, 7, 14, 30 gün) ---------- */
  var KEY = "radar_tekrar_v1", DURUM = {};
  try { DURUM = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { DURUM = {}; }
  function sakla() { try { localStorage.setItem(KEY, JSON.stringify(DURUM)); } catch (e) { } }
  var ARALIK = [0, 1, 3, 7, 14, 30], GUN = 86400000;

  var ayar = { deste: "soz", yon: "tr", alan: "" }, kuyruk = [], simdi = null, acik = false;

  function kartlar() {
    var h = [];
    if (ayar.deste === "soz") {
      SOZ.forEach(function (x) {
        if (ayar.alan && x.alan !== ayar.alan) return;
        h.push({ id: "s:" + x.tr, tur: "terim", on: ayar.yon === "tr" ? x.tr : x.en, arka: (ayar.yon === "tr" ? x.en : x.tr) + " — " + x.tanim, etiket: x.alan });
      });
    } else if (ayar.deste === "terim") {
      (KAYIT.terim || []).forEach(function (x) { h.push({ id: "t:" + x.id, tur: "terim", on: x.key, arka: String(x.text || "").replace(/<[^>]+>/g, ""), etiket: "Kaydettiğim terim" }); });
    } else {
      (KAYIT.soru || []).forEach(function (x) { h.push({ id: "q:" + x.id, tur: "soru", on: x.s, sik: x.sik, dogru: x.dogru, arka: x.aciklama || "", etiket: "Kaydettiğim soru" }); });
    }
    return h;
  }
  function vadeli(c) { var d = DURUM[c.id]; return !d || d.due <= Date.now(); }
  function kur() {
    var tum = kartlar();
    kuyruk = tum.filter(vadeli);
    kuyruk.sort(function () { return Math.random() - 0.5; });
    return tum.length;
  }
  function kartlarCiz() {
    var el = $("kartlar"), alanlar = {}; SOZ.forEach(function (x) { alanlar[x.alan] = 1; });
    var tum = kur();
    var ust = '<div class="row"><select id="kD"><option value="soz"' + (ayar.deste === "soz" ? " selected" : "") + ">Sözlük kartları (" + SOZ.length + ')</option><option value="terim"' + (ayar.deste === "terim" ? " selected" : "") + ">Kaydettiğim terimler (" + (KAYIT.terim || []).length + ')</option><option value="soru"' + (ayar.deste === "soru" ? " selected" : "") + ">Kaydettiğim sorular (" + (KAYIT.soru || []).length + ")</option></select>" +
      (ayar.deste === "soz" ? '<select id="kA"><option value="">Tüm alanlar</option>' + Object.keys(alanlar).map(function (a) { return "<option" + (a === ayar.alan ? " selected" : "") + ">" + esc(a) + "</option>"; }).join("") + '</select><select id="kY"><option value="tr"' + (ayar.yon === "tr" ? " selected" : "") + '>Türkçe → İngilizce</option><option value="en"' + (ayar.yon === "en" ? " selected" : "") + ">İngilizce → Türkçe</option></select>" : "") +
      '<button class="btn" id="kS">İlerlemeyi sıfırla</button></div>';
    var c = kuyruk[0], g;
    if (!tum) {
      g = '<div class="kk"><p>Bu destede kart yok. Haberler sayfasında terim ve soruların altındaki <b>☆ Kaydet</b> düğmesiyle kayıt yapabilirsin, ya da <b>Sözlük kartları</b>nı seç.</p></div>';
    } else if (!c) {
      g = '<div class="kk"><div class="ys">Bugünlük bu kadar 🎉</div><p>Bu destedeki ' + tum + " kartın hepsi tekrar edildi. Yeni kartlar tekrar vakti gelince burada çıkar.</p></div>";
    } else {
      g = '<div class="kk"><div class="on">' + esc(c.etiket) + " · bugün kalan " + kuyruk.length + " kart</div><div class=\"ys\">" + esc(c.on) + "</div>";
      if (c.tur === "soru" && c.sik) g += "<ol type=A>" + c.sik.map(function (o, i) { return "<li" + (acik && i === c.dogru ? ' class="d"' : "") + ">" + esc(o) + "</li>"; }).join("") + "</ol>";
      if (acik) g += '<div class="ar"><p>' + esc(c.arka) + '</p><div class="row"><button class="btn" id="kB">Biliyordum</button><button class="btn" id="kN">Bilemedim</button></div></div>';
      else g += '<div class="row" style="margin-top:12px"><button class="btn" id="kG">Cevabı göster</button></div>';
      g += "</div>";
    }
    el.innerHTML = ust + g;
    simdi = c || null;
    $("kD").onchange = function () { ayar.deste = this.value; acik = false; kartlarCiz(); };
    if ($("kA")) $("kA").onchange = function () { ayar.alan = this.value; acik = false; kartlarCiz(); };
    if ($("kY")) $("kY").onchange = function () { ayar.yon = this.value; acik = false; kartlarCiz(); };
    $("kS").onclick = function () { if (confirm("Tekrar kartlarındaki ilerleme sıfırlansın mı?")) { DURUM = {}; sakla(); acik = false; kartlarCiz(); } };
    if ($("kG")) $("kG").onclick = function () { acik = true; kartlarCiz(); };
    function ilerle(bildi) {
      var d = DURUM[simdi.id] || { kutu: 0 };
      d.kutu = bildi ? Math.min(d.kutu + 1, 5) : 0;
      d.due = Date.now() + (bildi ? ARALIK[d.kutu] * GUN : 10 * 60 * 1000);
      DURUM[simdi.id] = d; sakla(); acik = false; kartlarCiz();
    }
    if ($("kB")) $("kB").onclick = function () { ilerle(true); };
    if ($("kN")) $("kN").onclick = function () { ilerle(false); };
  }

  /* ---------- hesaplayıcılar ---------- */
  function hesap() {
    $("hesap").innerHTML =
      '<div class="hs" id="h1"><h3>İthalat maliyeti (gümrük ve KDV dahil)</h3><div class="hg">' +
      '<div><label>FOB bedel</label><input id="a1" value="10000"></div><div><label>Navlun</label><input id="a2" value="800"></div><div><label>Sigorta (FOB %)</label><input id="a3" value="0,3"></div>' +
      '<div><label>Gümrük vergisi %</label><input id="a4" value="10"></div><div><label>İlave gümrük vergisi %</label><input id="a5" value="0"></div><div><label>KDV %</label><input id="a6" value="20"></div></div><div class="hsn" id="r1"></div>' +
      '<p class="muted" style="font-size:13px;margin:8px 0 0">CIF = FOB + navlun + sigorta. Gümrük vergisi CIF üzerinden, KDV ise CIF + vergiler üzerinden hesaplanır. ÖTV ve diğer masraflar dahil değildir; KDV genelde indirilebilir.</p></div>' +

      '<div class="hs" id="h2"><h3>Reel faiz (Fisher)</h3><div class="hg"><div><label>Nominal faiz %</label><input id="b1" value="40"></div><div><label>Beklenen enflasyon %</label><input id="b2" value="30"></div></div><div class="hsn" id="r2"></div></div>' +

      '<div class="hs" id="h3"><h3>Kur değişiminin ihracat geliri etkisi</h3><div class="hg"><div><label>İhracat bedeli (döviz)</label><input id="c1" value="100000"></div><div><label>Mevcut kur</label><input id="c2" value="42"></div><div><label>Yeni kur</label><input id="c3" value="45"></div></div><div class="hsn" id="r3"></div></div>' +

      '<div class="hs" id="h4"><h3>Karşılaştırmalı üstünlük (fırsat maliyeti)</h3><p class="muted" style="margin:0 0 6px;font-size:13px">Her ülkenin bir saatlik emekle ürettiği miktarı yaz.</p><div class="hg">' +
      '<div><label>A ülkesi: kumaş</label><input id="d1" value="4"></div><div><label>A ülkesi: şarap</label><input id="d2" value="2"></div><div><label>B ülkesi: kumaş</label><input id="d3" value="1"></div><div><label>B ülkesi: şarap</label><input id="d4" value="1"></div></div><div class="hsn" id="r4"></div></div>';

    function h1() {
      var fob = say($("a1")), nav = say($("a2")), sig = fob * say($("a3")) / 100, cif = fob + nav + sig;
      var gv = cif * say($("a4")) / 100, igv = cif * say($("a5")) / 100, kdv = (cif + gv + igv) * say($("a6")) / 100, top = cif + gv + igv + kdv;
      $("r1").innerHTML = "Sigorta: <b>" + pc(sig) + "</b> · CIF: <b>" + pc(cif) + "</b><br>Gümrük vergisi: <b>" + pc(gv) + "</b> · İlave gümrük vergisi: <b>" + pc(igv) + "</b> · KDV: <b>" + pc(kdv) + "</b><br>Toplam maliyet: <b>" + pc(top) + "</b> (FOB'un " + pc(fob ? top / fob : 0) + " katı)";
    }
    function h2() {
      var i = say($("b1")) / 100, p = say($("b2")) / 100, reel = (1 + i) / (1 + p) - 1;
      $("r2").innerHTML = "Reel faiz (tam formül): <b>%" + pc(reel * 100) + "</b> · Yaklaşık (nominal − enflasyon): <b>%" + pc((i - p) * 100) + "</b><br>" + (reel > 0 ? "Reel faiz pozitif: tasarrufun alım gücü artar." : "Reel faiz negatif: enflasyon faizi aşıyor, alım gücü azalır.");
    }
    function h3() {
      var d = say($("c1")), k1 = say($("c2")), k2 = say($("c3")), a = d * k1, b = d * k2;
      $("r3").innerHTML = "Mevcut kurda: <b>" + pc(a) + "</b> TL · Yeni kurda: <b>" + pc(b) + "</b> TL<br>Fark: <b>" + pc(b - a) + "</b> TL (%" + pc(a ? (b / a - 1) * 100 : 0) + "). Yerli paranın değer kaybı, ihracatçının TL geliri artırır ama ithal girdi maliyetini de yükseltir.";
    }
    function h4() {
      var ak = say($("d1")), as = say($("d2")), bk = say($("d3")), bs = say($("d4"));
      if (!ak || !as || !bk || !bs) { $("r4").textContent = "Dört değeri de sıfırdan büyük yaz."; return; }
      var aK = as / ak, bK = bs / bk, aS = ak / as, bS = bk / bs;
      var m = "A'da 1 kumaşın fırsat maliyeti: <b>" + pc(aK) + "</b> şarap · B'de: <b>" + pc(bK) + "</b> şarap<br>A'da 1 şarabın fırsat maliyeti: <b>" + pc(aS) + "</b> kumaş · B'de: <b>" + pc(bS) + "</b> kumaş<br>";
      if (aK === bK) m += "İki ülkenin fırsat maliyetleri eşit, ticaretten kazanç yok.";
      else m += "Kumaşta karşılaştırmalı üstünlük: <b>" + (aK < bK ? "A" : "B") + "</b> · Şarapta karşılaştırmalı üstünlük: <b>" + (aK < bK ? "B" : "A") + "</b>. Her ülke üstünlüğü olan malda uzmanlaşırsa ticaretten kazanç doğar.";
      $("r4").innerHTML = m;
    }
    [["h1", h1], ["h2", h2], ["h3", h3], ["h4", h4]].forEach(function (p) {
      $(p[0]).addEventListener("input", p[1]); p[1]();
    });
  }

  fetch("sozluk.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : { terimler: [] }; }).catch(function () { return { terimler: [] }; }).then(function (j) {
    SOZ = j.terimler || [];
    kartlarCiz(); sozluk(); hesap();
    var h = (location.hash || "").slice(1); if (h === "sozluk" || h === "hesap" || h === "kartlar") sekme(h);
  });
})();
