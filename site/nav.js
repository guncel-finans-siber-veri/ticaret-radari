(function () {
  var L = [["index.html", "Haberler"], ["isletme.html", "İşletme"], ["lojistik.html", "Lojistik"], ["yapayzeka.html", "Yapay zekâ"],
    ["makale.html", "Makaleler"], ["blog.html", "Blog ve etkinlik"], ["piyasa.html", "Piyasalar"], ["ekonomi.html", "Ekonomi ve politika"], ["rapor.html", "Rapor"], ["kosesi.html", "Çalışma köşesi"], ["videolar.html", "Videolar"]];
  var p = location.pathname.split("/").pop() || "index.html";
  if (p.indexOf("yz-") === 0) p = "yapayzeka.html";
  var st = document.createElement("style");
  st.textContent = ".ust{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px}.ust a{border:1px solid var(--line);background:var(--surface);color:var(--text);padding:7px 14px;border-radius:999px;font:600 14px system-ui,sans-serif;text-decoration:none}.ust a.on{background:var(--accent);border-color:var(--accent);color:#fff}";
  document.head.appendChild(st);
    var fk = document.createElement("link");
  fk.rel = "stylesheet";
  fk.href = "https://fonts.googleapis.com/css2?family=Newsreader:wght@500;700&family=Inter:wght@400;600;700&display=swap";
  document.head.appendChild(fk);
  var fs = document.createElement("style");
  fs.textContent = "*{font-family:Inter,system-ui,'Segoe UI',sans-serif!important}h1,h2,h3,.card h3,.chart h2{font-family:Newsreader,Georgia,'Times New Roman',serif!important}h1{font-weight:700}";
  document.head.appendChild(fs);
    var ga = document.createElement("script");
  ga.src = "grafik-aciklama.js";
  document.body.appendChild(ga);
    var cw = document.createElement("script");
  cw.src = "calisma.js";
  document.body.appendChild(cw);
  var oz = document.createElement("script");
  oz.src = "ozellikler.js";
  document.body.appendChild(oz);
  var html = L.map(function (l) { return '<a href="' + l[0] + '"' + (l[0] === p ? ' class="on"' : "") + ">" + l[1] + "</a>"; }).join("");
  var navs = document.querySelectorAll(".ust"), n = navs[0];
  if (!n) {
    n = document.createElement("nav"); n.className = "ust";
    (document.getElementById("orta") || document.querySelector(".wrap")).insertAdjacentElement("afterbegin", n);
  }
  n.innerHTML = html;
  for (var i = 1; i < navs.length; i++) navs[i].remove();
})();
