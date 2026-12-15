(function () {
  var L = [["yapayzeka.html", "Haberler"], ["yz-makale.html", "Makaleler"], ["yz-blog.html", "Blog"], ["yz-etkinlik.html", "Etkinlikler"]];
  var p = location.pathname.split("/").pop();
  var n = document.createElement("nav");
  n.className = "ust";
  n.innerHTML = '<span class="muted" style="align-self:center;font-weight:600">Yapay zekâ:</span>' +
    L.map(function (l) { return '<a href="' + l[0] + '"' + (l[0] === p ? ' class="on"' : "") + ">" + l[1] + "</a>"; }).join("");
  var first = document.querySelector(".ust");
  if (first) first.insertAdjacentElement("afterend", n);
  else (document.getElementById("orta") || document.querySelector(".wrap")).insertAdjacentElement("afterbegin", n);
})();
