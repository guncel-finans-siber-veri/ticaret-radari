(function () {
  var L = [["index.html", "Haberler"], ["isletme.html", "İşletme"], ["lojistik.html", "Lojistik"], ["yapayzeka.html", "Yapay zekâ"],
    ["makale.html", "Makaleler"], ["blog.html", "Blog ve etkinlik"], ["piyasa.html", "Piyasalar"], ["ekonomi.html", "Ekonomi ve politika"], ["rapor.html", "Rapor"]];
  var p = location.pathname.split("/").pop() || "index.html";
  if (p.indexOf("yz-") === 0) p = "yapayzeka.html";
  var st = document.createElement("style");
  st.textContent = ".ust{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px}.ust a{border:1px solid var(--line);background:var(--surface);color:var(--text);padding:7px 14px;border-radius:999px;font:600 14px system-ui,sans-serif;text-decoration:none}.ust a.on{background:var(--accent);border-color:var(--accent);color:#fff}";
  document.head.appendChild(st);
  var html = L.map(function (l) { return '<a href="' + l[0] + '"' + (l[0] === p ? ' class="on"' : "") + ">" + l[1] + "</a>"; }).join("");
  var navs = document.querySelectorAll(".ust"), n = navs[0];
  if (!n) {
    n = document.createElement("nav"); n.className = "ust";
    (document.getElementById("orta") || document.querySelector(".wrap")).insertAdjacentElement("afterbegin", n);
  }
  n.innerHTML = html;
  for (var i = 1; i < navs.length; i++) navs[i].remove();
})();
