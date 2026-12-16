/* Yeni özelliklerin hepsini tek yerden yükler. nav.js bu dosyayı çağırır. */
(function () {
  ["mobil.js", "arama.js", "apa.js", "takvim.js"].forEach(function (f) {
    var s = document.createElement("script");
    s.src = f;
    document.body.appendChild(s);
  });
})();
