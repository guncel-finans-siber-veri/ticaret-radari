(function () {
  var Y = ALAN_YARDIM, plot = Y.plot, kutu = Y.kutu, NOT = Y.NOT;
  function overfit() {
    var a = [], b = [], x;
    for (x = 0; x <= 10; x += .25) { var t = 9 * Math.exp(-.45 * x) + .5; a.push([x, t]); b.push([x, t + .03 * x * x]); }
    return kutu("Aşırı öğrenme: eğitim ve doğrulama hatası",
      plot({ ad: "Aşırı öğrenme", sx: [0, 10], sy: [0, 10], xe: "model karmaşıklığı", ye: "hata",
        lines: [{ p: a, c: "var(--c1)" }, { p: b, c: "var(--down)" }],
        dots: [{ p: [[5.6, 2.16]], c: "var(--up)", r: 4 }],
        txt: [[0.4, 9.6, "Eğitim", "var(--c1)"], [6.6, 8.2, "Doğrulama", "var(--down)"], [5.9, 1.2, "En iyi nokta", "var(--up)"]] }),
      "Karmaşıklık arttıkça eğitim hatası düşer, doğrulama hatası bir noktadan sonra yükselir. " + NOT);
  }
  function olcek() {
    var p = [], x;
    for (x = 18; x <= 26; x += .25) p.push([x, 1.8 + 6 * Math.pow(10, -.12 * (x - 18))]);
    return kutu("Ölçekleme eğilimi: hesaplama arttıkça kayıp düşer",

      plot({ ad: "Ölçekleme", sx: [18, 26], sy: [1.5, 8], xe: "log10(eğitim hesaplaması)", ye: "kayıp", lines: [{ p: p, c: "var(--c1)" }] }),
      "Kayıp, hesaplamayla yaklaşık bir kuvvet yasası izler ve bir tabana yaklaşır. " + NOT);
  }
  function ajan() {
    return kutu("Ajan döngüsü",
      '<ol style="padding-left:18px;margin:0"><li><b>Hedef:</b> kullanıcı bir görev verir</li><li><b>Planla:</b> görev adımlara bölünür</li><li><b>Araç kullan:</b> arama, kod, yazılım arayüzü</li><li><b>Gözlemle:</b> sonuç okunur</li><li><b>Değerlendir:</b> hedefe ulaşıldı mı, yoksa 2. adıma dön</li></ol>',
      "Her adımda insan onayı ve günlük kaydı riski azaltır. " + NOT);
  }
  ALAN_BASLAT({
    kategori: "yz", ad: "Yapay zekâ", renk: "var(--c1)", sozluk: YZ_SOZLUK,
    grafik: {
      "Makine öğrenmesi yöntemleri": overfit,
      "Büyük dil modelleri ve üretken yapay zekâ": olcek,
      "Yapay zekâ ajanları ve otomasyon": ajan
    }
  });

})();
