/* Etkinlik kartlarına "Takvime ekle" (Google Takvim bağlantısı ve .ics dosyası) düğmeleri ekler. */
(function () {
  "use strict";
  var VERI = {}, hazir = false;
  function j(u) { return fetch(u, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function ymd(s) { return String(s || "").replace(/-/g, ""); }
  function gunEkle(s, n) { var d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function ics(x) {
    function k(t) { return String(t || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
    var s = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ticaret Radari//TR", "BEGIN:VEVENT",
      "UID:" + ymd(x.baslangic) + "-" + encodeURIComponent(x.ad).slice(0, 40) + "@ticaret-radari",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
      "DTSTART;VALUE=DATE:" + ymd(x.baslangic), "DTEND;VALUE=DATE:" + ymd(gunEkle(x.bitis || x.baslangic, 1)),
      "SUMMARY:" + k(x.ad), "LOCATION:" + k(x.sehir), "DESCRIPTION:" + k((x.not ? x.not + "\n" : "") + (x.link || "")), "URL:" + (x.link || ""),
      "END:VEVENT", "END:VCALENDAR"];
    return s.join("\r\n");
  }
  function gLink(x) {
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(x.ad) +
      "&dates=" + ymd(x.baslangic) + "/" + ymd(gunEkle(x.bitis || x.baslangic, 1)) +
      "&details=" + encodeURIComponent((x.not ? x.not + "\n" : "") + (x.link || "")) + "&location=" + encodeURIComponent(x.sehir || "");
  }
  function dugmeler(x) {
    var r = document.createElement("div");
    r.className = "row"; r.style.marginTop = "8px"; r.style.marginBottom = "0";
    var g = document.createElement("a");
    g.className = "btn"; g.style.textDecoration = "none"; g.target = "_blank"; g.rel = "noopener"; g.href = gLink(x); g.textContent = "Google Takvim'e ekle";
    var i = document.createElement("button");
    i.className = "btn"; i.type = "button"; i.textContent = "Takvim dosyası (.ics)";
    i.onclick = function () {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([ics(x)], { type: "text/calendar;charset=utf-8" }));
      a.download = "etkinlik.ics";
      document.body.appendChild(a); a.click(); a.remove();
    };
    r.appendChild(g); r.appendChild(i);
    return r;
  }
  function isle() {
    if (!hazir) return;
    document.querySelectorAll(".panel").forEach(function (p) {
      if (p.getAttribute("data-tk")) return;
      var b = p.querySelector("b");
      if (!b) return;
      var x = VERI[b.textContent.trim()];
      if (!x) return;
      p.setAttribute("data-tk", "1");
      p.appendChild(dugmeler(x));
    });
    /* Yan panellerdeki "Yaklaşan etkinlikler" listesi */
    document.querySelectorAll(".yp li").forEach(function (li) {
      if (li.getAttribute("data-tk")) return;
      var a = li.querySelector("a");
      if (!a) return;
      var x = VERI[a.textContent.trim()];
      if (!x) return;
      li.setAttribute("data-tk", "1");
      li.appendChild(dugmeler(x));
    });
  }
  Promise.all([j("etkinlikler.json"), j("etkinlikler-oto.json"), j("etkinlikler-yz.json"), j("etkinlikler-yz-oto.json")]).then(function (r) {
    r.forEach(function (b) { ((b && b.etkinlikler) || []).forEach(function (x) { if (x.ad && x.baslangic) VERI[x.ad.trim()] = x; }); });
    hazir = true; isle();
  });
  var z = null;
  new MutationObserver(function () { clearTimeout(z); z = setTimeout(isle, 120); }).observe(document.body, { childList: true, subtree: true });
})();
