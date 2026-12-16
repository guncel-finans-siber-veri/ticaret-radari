/* Telefon ve tablet: yan paneller sayfanın altında, açılır kutu olarak görünür. */
(function () {
  "use strict";
  var css = document.createElement("style");
  css.textContent =
    "@media(max-width:1099px){.wrap{display:flex!important;flex-direction:column}.wrap>#orta{order:1;min-width:0;width:100%}" +
    "details.mobyan{margin:14px 0 0;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:2px 14px}" +
    "details.mobyan.sol{order:2}details.mobyan.sag{order:3}" +
    "details.mobyan>summary{cursor:pointer;font-weight:700;font-size:15px;padding:12px 0;margin:0}" +
    "details.mobyan>aside{display:block!important;position:static!important;max-height:none!important;overflow:visible!important;padding-bottom:10px}}";
  document.head.appendChild(css);

  var mq = window.matchMedia("(max-width:1099px)");

  function uygula() {
    var w = document.querySelector(".wrap");
    var sol = document.getElementById("yanSol"), sag = document.getElementById("yanSag"), orta = document.getElementById("orta");
    if (!w || !sol || !sag || !orta) return;
    if (mq.matches) {
      [[sol, "Konu paneli: kavram açıklaması ve ilgili haberler", "sol"], [sag, "Grafikler ve dağılımlar", "sag"]].forEach(function (x) {
        if (x[0].parentNode.classList.contains("mobyan")) return;
        var d = document.createElement("details");
        d.className = "mobyan " + x[2];
        var s = document.createElement("summary");
        s.textContent = x[1];
        d.appendChild(s);
        x[0].parentNode.insertBefore(d, x[0]);
        d.appendChild(x[0]);
      });
    } else {
      [sol, sag].forEach(function (a) {
        var d = a.parentNode;
        if (d && d.classList && d.classList.contains("mobyan")) {
          d.parentNode.insertBefore(a, d);
          d.parentNode.removeChild(d);
        }
      });
      if (sol.parentNode === w && sol.nextSibling !== orta) w.insertBefore(sol, orta);
      if (sag.parentNode === w && w.lastChild !== sag) w.appendChild(sag);
    }
  }

  var z = null;
  function planla() { clearTimeout(z); z = setTimeout(uygula, 80); }
  try { mq.addEventListener("change", planla); } catch (e) { mq.addListener(planla); }
  var w = document.querySelector(".wrap");
  if (w) new MutationObserver(planla).observe(w, { childList: true });
  planla();
})();
