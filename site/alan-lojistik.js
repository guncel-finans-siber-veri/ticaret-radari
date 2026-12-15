(function () {
  var Y = window.ALAN_YARDIM, pc = Y.pc, plot = Y.plot, kutu = Y.kutu, NOT = Y.NOT;

  function eoq() {
    Y.sonra = function (el) {
      function h() {
        var D = +el.querySelector("#eD").value || 0, S = +el.querySelector("#eS").value || 0, H = +el.querySelector("#eH").value || 0, o = el.querySelector("#eO");
        if (D <= 0 || S <= 0 || H <= 0) { o.innerHTML = "<p>Üç değer de sıfırdan büyük olmalı.</p>"; return; }
        var Q = Math.sqrt(2 * D * S / H), mx = Q * 2.5, ym = 2.2 * H * Q, a = [], b = [], c = [], i, q, N = 50;
        for (i = 1; i <= N; i++) {
          q = mx * i / N;
          var ho = H * q / 2, or = D / q * S;
          if (ho <= ym) a.push([q, ho]);
          if (or <= ym) b.push([q, or]);
          if (ho + or <= ym) c.push([q, ho + or]);
        }

        o.innerHTML = plot({ ad: "Ekonomik sipariş miktarı", sx: [0, mx], sy: [0, ym], xe: "sipariş miktarı", ye: "yıllık maliyet (₺)",
          lines: [{ p: a, c: "var(--c2)" }, { p: b, c: "var(--c1)" }, { p: c, c: "var(--up)" }], dots: [{ p: [[Q, H * Q]], c: "var(--down)", r: 4 }],
          txt: [[mx * .62, H * mx * .55, "Stok tutma", "var(--c2)"], [mx * .45, ym * .93, "Toplam", "var(--up)"], [mx * .05, ym * .45, "Sipariş", "var(--c1)"]] }) +
          "<p>EOQ: <b>" + pc(Q, 0) + " birim</b> · yılda " + pc(D / Q, 1) + " sipariş · toplam maliyet: <b>" + pc(H * Q, 0) + " ₺</b></p>";
      }
      ["#eD", "#eS", "#eH"].forEach(function (s) { el.querySelector(s).oninput = h; });
      h();
    };
    return kutu("Ekonomik sipariş miktarı (EOQ)",
      '<label>Yıllık talep (birim)</label><input id="eD" type="number" value="12000"><label>Sipariş başına maliyet (₺)</label><input id="eS" type="number" value="200"><label>Birim başına yıllık stok tutma maliyeti (₺)</label><input id="eH" type="number" value="5"><div id="eO"></div>',
      "EOQ = √(2·D·S / H). Toplam maliyet eğrisinin en düşük noktasıdır. " + NOT);
  }
  function modlar() {
    var m = [["Deniz", 1, 1, 5, 1], ["Demiryolu", 2, 2, 4, 2], ["Karayolu", 3, 3, 2, 3], ["Havayolu", 5, 5, 1, 5]], ad = ["Birim maliyet", "Hız", "Kapasite", "Emisyon"];
    return kutu("Taşıma modlarının göreli karşılaştırması",
      m.map(function (r) {

        return "<div style='margin-bottom:8px'><b>" + r[0] + "</b>" + ad.map(function (a, i) {
          return '<div class="bar" style="margin:2px 0"><b style="font-weight:400;font-size:12px"><span>' + a + "</span><span>" + r[i + 1] + '/5</span></b><div class="track" style="height:8px"><div class="fill" style="width:' + r[i + 1] * 20 + '%"></div></div></div>';
        }).join("") + "</div>";
      }).join(""), "Genel eğilimleri gösteren göreli puanlardır (5 en yüksek); gerçek değerler rota ve yüke göre değişir. " + NOT);
  }
  function kamci() {
    var t, s = [[], [], [], []], amp = [1, 1.7, 2.8, 4.2];
    for (t = 0; t <= 20; t += .5) amp.forEach(function (a, i) { s[i].push([t, 10 + a * Math.sin(t * .9)]); });
    return kutu("Kamçı etkisi: talep dalgası zincirde büyür",
      plot({ ad: "Kamçı etkisi", sx: [0, 20], sy: [4, 16], xe: "zaman", ye: "talep / sipariş",
        lines: [{ p: s[0], c: "var(--c1)" }, { p: s[1], c: "var(--c2)" }, { p: s[2], c: "var(--c3)" }, { p: s[3], c: "var(--down)" }],
        txt: [[0.3, 15.4, "Perakende", "var(--c1)"], [5, 15.4, "Toptan", "var(--c2)"], [9.2, 15.4, "Üretici", "var(--c3)"], [13.6, 15.4, "Tedarikçi", "var(--down)"]] }),
      "Zincirde yukarı çıktıkça siparişlerin dalgalanması artar. " + NOT);
  }

  ALAN_BASLAT({

    kategori: "lojistik", ad: "Lojistik", renk: "var(--c3)",
    sozluk: {
      "Tedarik zinciri yönetimi ve dayanıklılık": "Tedarik zinciri, hammaddeden son tüketiciye ürün, bilgi ve para akışlarını yöneten tedarikçi, üretici, taşıyıcı ve perakendeci ağıdır. Dayanıklılık (resilience), kesintilere (pandemi, savaş, liman aksaması) rağmen çalışmayı sürdürme yeteneğidir; çoklu tedarikçi, güvenlik stoku ve yakın kaynak kullanımı (nearshoring) bunun araçlarıdır. Kamçı etkisi (bullwhip), talepteki küçük dalgalanmanın zincirde yukarı çıktıkça büyümesidir ve bilgi paylaşımıyla azaltılır.",
      "Deniz taşımacılığı ve konteyner navlunu": "Dünya ticaretinde hacim olarak en büyük pay denizyolundadır. Konteyner navlunu rota, gemi kapasitesi, yakıt, limanlardaki bekleme ve talep dalgalanmalarına göre değişir; Kızıldeniz ya da Süveyş gibi güzergâh aksamaları yolu uzatıp navlunu artırır. Konşimento, taşıyıcının yükü teslim aldığını gösteren belgedir. FCL tam konteyner, LCL parsiyel yüklemedir; TEU 20 fitlik konteyner birimidir.",
      "Karayolu ve demiryolu taşımacılığı": "Karayolu kapıdan kapıya esneklik ve kısa-orta mesafede hız sağlar, ancak birim yük başına maliyeti ve emisyonu yüksektir. Demiryolu büyük hacimli, düzenli yüklerde ve uzun mesafede maliyet ile emisyon avantajı sunar, fakat ağ ve aktarma sınırlarına bağlıdır. Kombine taşımacılıkta yük aynı birimle (konteyner, kasa) farklı modlar arasında aktarılır. TIR karnesi uluslararası karayolu geçişlerinde gümrük işlemini kolaylaştırır.",
      "Havayolu kargo": "Havayolu kargo yüksek değerli, çabuk bozulan ya da acil yüklerde tercih edilir; hız en büyük avantajı, yüksek birim maliyet ve ağırlık-hacim kısıtı en büyük dezavantajıdır. Ücret, gerçek ağırlık ile hacimsel ağırlıktan büyük olana göre alınır (chargeable weight). Hava konşimentosu (AWB) devredilebilir bir kıymetli evrak değildir ve mal sahipliğini temsil etmez.",
      "Depolama ve stok yönetimi": "Stok, talep belirsizliğine karşı tampon ve ölçek ekonomisi sağlar ama bulundurma maliyeti doğurur. Ekonomik sipariş miktarı EOQ = √(2DS/H), sipariş maliyeti ile stok tutma maliyetinin toplamını en aza indirir (D yıllık talep, S sipariş maliyeti, H birim stok tutma maliyeti). Güvenlik stoku talep ve tedarik süresi belirsizliğini karşılar. ABC analizi ürünleri değerine göre sınıflandırır; JIT stoku asgariye indirir ama kesintiye duyarlıdır.",
      "Liman, terminal ve gümrük operasyonları": "Liman, geminin yanaştığı ve yükün karaya ya da başka moda aktarıldığı terminal sistemidir. Performans gemi bekleme süresi, konteyner kalış (dwell) süresi ve vinç verimliliğiyle ölçülür. Gümrük işlemleri beyanname, gözetim ve gerekirse fiziksel kontrolü içerir; Yetkilendirilmiş Yükümlü (AEO) statüsü güvenilir işletmelere kolaylık sağlar. Demuraj, konteynerin serbest süreyi aşarak terminalde kalması karşılığı ödenen bedeldir.",
      "Son kilometre ve e-ticaret lojistiği": "Son kilometre, ürünün dağıtım merkezinden teslim noktasına ulaştığı son etaptır ve toplam lojistik maliyetin önemli bir kısmını oluşturabilir. E-ticarette hızlı teslimat beklentisi, iade yönetimi (ters lojistik) ve teslimat penceresi planlaması maliyeti artırır. Mikro depolar, kargo dolapları, rota optimizasyonu ve toplu teslimat çözümler arasındadır.",
      "Soğuk zincir ve özel yük": "Soğuk zincir, ilaç, aşı ve taze gıda gibi ürünlerin üretimden tüketime kadar belirli sıcaklık aralığında tutulmasıdır. Sıcaklık sapmaları ürünü kullanılamaz kılabileceğinden izleme sensörleri, kayıt cihazları ve yedek soğutma gerekir. Tehlikeli madde (karayolunda ADR, denizde IMDG, havada IATA DGR) ve aşırı boyutlu yükler özel ambalaj, etiketleme, belge ve eğitimli personel gerektirir.",
      "Lojistikte dijitalleşme ve otomasyon": "Taşıma yönetim sistemleri (TMS), depo yönetim sistemleri (WMS), yük takibi (IoT, GPS) ve rota optimizasyonu görünürlüğü artırır. Elektronik belgeler (e-konşimento) işlem süresini kısaltır; blokzincir ve yapay zekâ ise tahmin ve izlenebilirlikte denenmektedir. Siber saldırılar sistemleri durdurabileceğinden dijitalleşme güvenlik yatırımını da gerektirir."
    },
    grafik: {
      "Depolama ve stok yönetimi": eoq,
      "Deniz taşımacılığı ve konteyner navlunu": modlar,
      "Karayolu ve demiryolu taşımacılığı": modlar,

      "Havayolu kargo": modlar,
      "Tedarik zinciri yönetimi ve dayanıklılık": kamci
    }
  });
})();
