(function () {
  "use strict";
  function esc(s) { var d = document.createElement("div"); d.textContent = s == null ? "" : s; return d.innerHTML; }
  var KONULAR = ["Uluslararası ticaret", "Finans", "Lojistik", "İşletme", "Siber güvenlik", "Veri analizi", "Yapay zekâ"];
  var D = { items: [], kanallar: [] }, fK = "hepsi", fD = "hepsi", q = "";

  var css = document.createElement("style");
  css.textContent =
    ".vk{display:grid;grid-template-columns:200px 1fr;gap:14px;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:12px;color:var(--text);text-decoration:none}" +
    ".vk img{width:200px;height:112px;object-fit:cover;border-radius:10px;background:var(--line)}.vk b{display:block;font-size:16px;margin-bottom:4px}" +
    ".vk .vs{font-size:13px;color:var(--muted)}.vk p{margin:6px 0 0;font-size:13.5px;color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    ".vk:hover b{color:var(--accent)}.rz{display:inline-block;font-size:11.5px;font-weight:600;color:var(--accent);border:1px solid var(--accent);border-radius:999px;padding:0 8px;margin-right:4px}" +
    "@media(max-width:600px){.vk{grid-template-columns:1fr}.vk img{width:100%;height:auto;aspect-ratio:16/9}}";
  document.head.appendChild(css);

  function tr(s) { var d = new Date(s); return isNaN(d) ? "" : d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }); }
  function grup(ad, ozellik, sec, secili) {
    return '<div class="row"><span class="muted" style="align-self:center;min-width:46px">' + ad + ":</span>" + sec.map(function (s) {
      return '<button class="btn" data-f="' + ozellik + '" data-v="' + esc(s[0]) + '" aria-pressed="' + (s[0] === secili) + '">' + esc(s[1]) + "</button>";
    }).join("") + "</div>";
  }
  function filtre() {
    var h = grup("Konu", "k", [["hepsi", "Tümü"]].concat(KONULAR.map(function (k) { return [k, k]; })), fK) +
      grup("Dil", "d", [["hepsi", "Tümü"], ["tr", "Türkçe"], ["en", "İngilizce"]], fD) +
      '<div class="row"><input id="vq" type="search" placeholder="Videolarda ara…" value="' + esc(q) + '" style="width:100%;max-width:340px"></div>';
    document.getElementById("vf").innerHTML = h;
    document.getElementById("vq").oninput = function () { q = this.value; liste(); };
  }
  function liste() {
    var s = q.toLocaleLowerCase("tr").trim();
    var l = D.items.filter(function (x) {
      return (fK === "hepsi" || x.konu.indexOf(fK) >= 0) && (fD === "hepsi" || x.dil === fD) && (!s || (x.baslik + " " + x.kanal + " " + x.ozet).toLocaleLowerCase("tr").indexOf(s) >= 0);
    });
    document.getElementById("vn").textContent = l.length + " video";
    document.getElementById("vl").innerHTML = l.map(function (x) {
      return '<a class="vk" href="' + esc(x.link) + '" target="_blank" rel="noopener"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + esc(x.id) + '/mqdefault.jpg"><div><b>' + esc(x.baslik) + '</b><div class="vs">' + esc(x.kanal) + " · " + tr(x.tarih) + " · " + (x.dil === "tr" ? "Türkçe" : "İngilizce") + "</div><div style=\"margin-top:4px\">" +
        x.konu.map(function (k) { return '<span class="rz">' + esc(k) + "</span>"; }).join("") + "</div>" + (x.ozet ? "<p>" + esc(x.ozet) + "</p>" : "") + "</div></a>";
    }).join("") || "<p>Bu filtrelerle eşleşen video yok. Filtrelerden birini gevşet.</p>";
  }
  document.getElementById("vf").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-f]"); if (!b) return;
    if (b.dataset.f === "k") fK = b.dataset.v; else fD = b.dataset.v;
    var v = document.getElementById("vq") ? q : ""; filtre(); liste();
  });

  fetch("videolar.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (j) {
    if (!j || !j.items) {
      document.getElementById("upd").textContent = "Video listesi henüz hazır değil. Site güncellenince burada görünür.";
      filtre(); return;
    }
    D = j;
    document.getElementById("upd").textContent = "Son güncelleme: " + new Date(j.updated).toLocaleString("tr-TR") + " · " + j.items.length + " video, " + (j.kanallar || []).length + " kanal";
    document.getElementById("vk").innerHTML = (j.kanallar || []).map(function (k) { return '<a class="btn" style="text-decoration:none" href="' + esc(k.url) + '" target="_blank" rel="noopener">' + esc(k.ad) + "</a>"; }).join("");
    filtre(); liste();
  });
})();
