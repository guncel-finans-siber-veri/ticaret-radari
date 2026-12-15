(function () {
  var Y = window.ALAN_YARDIM, pc = Y.pc, plot = Y.plot, kutu = Y.kutu, NOT = Y.NOT;

  function bep() {
    Y.sonra = function (el) {
      function h() {
        var F = +el.querySelector("#bF").value || 0, P = +el.querySelector("#bP").value || 0, V = +el.querySelector("#bV").value || 0, o = el.querySelector("#bS");
        if (P <= V) { o.innerHTML = "<p>Satış fiyatı birim değişken maliyetten yüksek olmalı; aksi halde başabaş noktası yoktur.</p>"; return; }
        var Q = F / (P - V), mx = Math.max(Q * 2, 10), R = P * mx, Cc = F + V * mx, ym = Math.max(R, Cc);
        o.innerHTML = plot({ ad: "Başabaş", sx: [0, mx], sy: [0, ym], xe: "miktar", ye: "₺",
          lines: [{ p: [[0, 0], [mx, R]], c: "var(--c1)" }, { p: [[0, F], [mx, Cc]], c: "var(--c2)" }], dots: [{ p: [[Q, P * Q]], c: "var(--up)", r: 4 }],
          txt: [[mx * .55, R * .96, "Gelir", "var(--c1)"], [mx * .04, F * 1.15 + ym * .04, "Toplam maliyet", "var(--c2)"]] }) +
          "<p>Başabaş miktarı: <b>" + pc(Q, 0) + " birim</b> · ciro: <b>" + pc(Q * P, 0) + " ₺</b> · katkı payı: " + pc(P - V) + " ₺/birim</p>";
      }
      ["#bF", "#bP", "#bV"].forEach(function (s) { el.querySelector(s).oninput = h; });
      h();

    };
    return kutu("Başabaş analizi",
      '<label>Sabit gider (₺)</label><input id="bF" type="number" value="50000"><label>Satış fiyatı (₺/birim)</label><input id="bP" type="number" value="100"><label>Birim değişken maliyet (₺)</label><input id="bV" type="number" value="60"><div id="bS"></div>',
      "Başabaş miktarı = sabit gider / (fiyat − birim değişken maliyet). " + NOT);
  }
  function npv() {
    Y.sonra = function (el) {
      function h() {
        var I = +el.querySelector("#nI").value || 0, CF = +el.querySelector("#nC").value || 0, n = Math.max(1, Math.min(15, Math.round(+el.querySelector("#nN").value || 1))),
          r = (+el.querySelector("#nR").value || 0) / 100, cum = [[0, -I]], s = -I, t;
        for (t = 1; t <= n; t++) { s += CF / Math.pow(1 + r, t); cum.push([t, s]); }
        var ys = cum.map(function (p) { return p[1]; }), mn = Math.min.apply(0, ys.concat([0])), mx = Math.max.apply(0, ys.concat([1]));
        el.querySelector("#nS").innerHTML = plot({ ad: "Kümülatif bugünkü değer", sx: [0, n], sy: [mn * 1.1, mx * 1.1], xe: "yıl", ye: "₺",
          lines: [{ p: cum, c: "var(--c1)" }, { p: [[0, 0], [n, 0]], c: "var(--down)", d: 1 }] }) +
          '<p>NPV: <b class="' + (s >= 0 ? "up" : "down") + '">' + pc(s, 0) + " ₺</b> · " + (s >= 0 ? "proje iskonto oranının üzerinde değer yaratır." : "proje bu iskonto oranında değer yok eder.") + "</p>";
      }

      ["#nI", "#nC", "#nN", "#nR"].forEach(function (s) { el.querySelector(s).oninput = h; });
      h();
    };
    return kutu("Net bugünkü değer (NPV)",
      '<label>İlk yatırım (₺)</label><input id="nI" type="number" value="100000"><label>Yıllık nakit akışı (₺)</label><input id="nC" type="number" value="35000"><label>Süre (yıl, en çok 15)</label><input id="nN" type="number" value="4"><label>İskonto oranı (%)</label><input id="nR" type="number" value="12"><div id="nS"></div>',
      "NPV = −yatırım + Σ nakit akışı / (1 + oran)^yıl. " + NOT);
  }
  function porter() {
    function b(t, m) { return '<div style="border:1px solid ' + (m ? "var(--accent)" : "var(--line)") + ";border-radius:8px;padding:8px 4px;" + (m ? "background:var(--line);font-weight:700" : "") + '">' + t + "</div>"; }
    return kutu("Porter'ın Beş Gücü",
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;text-align:center;font-size:12.5px"><div></div>' + b("Yeni girenlerin tehdidi") + "<div></div>" +
      b("Tedarikçilerin pazarlık gücü") + b("Sektör içi rekabet", 1) + b("Alıcıların pazarlık gücü") + "<div></div>" + b("İkame ürün tehdidi") + "<div></div></div>",
      "Güçler ne kadar yüksekse sektörün kârlılık potansiyeli o kadar düşüktür. " + NOT);
  }

  ALAN_BASLAT({

    kategori: "isletme", ad: "İşletme", renk: "var(--c2)",
    sozluk: {
      "Stratejik yönetim ve rekabet": "Stratejik yönetim, işletmenin uzun dönem hedeflerini, kaynaklarını ve çevresini birlikte değerlendirerek rekabet avantajı kurma sürecidir. Porter'ın Beş Güç modeli sektör çekiciliğini yeni girenlerin tehdidi, ikame ürünler, tedarikçilerin ve alıcıların pazarlık gücü ile mevcut rakipler arasındaki rekabet üzerinden analiz eder. Porter genel stratejileri maliyet liderliği, farklılaştırma ve odaklanma olarak sınıflar. SWOT analizi ise iç güçlü ve zayıf yönleri ile dış fırsat ve tehditleri birleştirir.",
      "Girişimcilik ve girişim sermayesi": "Girişimci, yeni bir ürün ya da iş modeliyle belirsizlik ve risk altında değer yaratan kişidir. Büyüme potansiyeli yüksek yeni şirketler melek yatırımcılardan ve girişim sermayesi fonlarından tohum, Seri A, Seri B gibi turlarla hisse karşılığında finansman alır. Değerleme, yatırım öncesi ve sonrası şirket değeri ile mevcut ortakların payının seyrelmesi (dilution) kavramlarıyla ifade edilir. Başarı oranı düşük, getiri dağılımı çarpıktır: az sayıda büyük başarı çok sayıda başarısızlığı telafi eder.",
      "Pazarlama ve marka yönetimi": "Pazarlama karması (4P) ürün, fiyat, dağıtım ve tutundurmadan oluşur; hizmetlerde insan, süreç ve fiziksel kanıt eklenerek 7P'ye genişler. Pazar bölümleme, hedefleme ve konumlandırma (STP) işletmenin kime ve nasıl değer sunacağını belirler. Marka değeri müşterinin markaya yüklediği farkındalık, algılanan kalite ve sadakatten oluşur. Müşteri yaşam boyu değeri (CLV), müşteriyle kurulan ilişkiden beklenen toplam katkıyı ölçer.",
      "İnsan kaynakları ve liderlik": "İnsan kaynakları yönetimi işe alım, eğitim, performans değerlendirme, ücret ve çalışan bağlılığını kapsar. Motivasyon kuramları arasında Maslow'un ihtiyaçlar hiyerarşisi, Herzberg'in iki faktör kuramı ve Vroom'un beklenti kuramı sayılır. Dönüşümcü liderlik vizyon ve ilham yoluyla, işlemsel liderlik ödül ve ceza yoluyla etki eder. Personel devir hızı ve çalışan memnuniyeti sık kullanılan göstergelerdir.",
      "İşletme finansmanı ve yatırım kararları": "İşletme finansmanı, kaynak sağlama (borç ve özkaynak) ile yatırım seçimlerini değer yaratma amacıyla yönetir. Projeler net bugünkü değer (NPV), iç verim oranı (IRR) ve geri ödeme süresiyle değerlendirilir; NPV pozitifse proje iskonto oranını, yani sermaye maliyetini aşan değer yaratır. Ağırlıklı ortalama sermaye maliyeti (WACC) borç ve özkaynak maliyetlerinin ağırlıklı ortalamasıdır. Borç vergi kalkanı sağlar ama finansal risk getirir.",
      "Dijital dönüşüm ve yapay zekâ": "Dijital dönüşüm, teknolojinin yalnızca araç olarak değil iş modelini, süreçleri ve müşteri deneyimini yeniden tasarlamak için kullanılmasıdır. Yapay zekâ ve veri analitiği talep tahmini, fiyatlama, müşteri hizmetleri ve karar desteğinde verimlilik sağlar; veri kalitesi, algoritmik yanlılık, kişisel veri koruma (KVKK, GDPR) ve çalışan uyumu başarıyı belirleyen risklerdir. Bulut hizmetleri sabit yatırım maliyetini değişken gidere çevirir.",
      "Sürdürülebilirlik ve ESG": "ESG, çevresel (E), sosyal (S) ve yönetişim (G) ölçütlerinin işletme performansı ve yatırım kararlarına dahil edilmesidir. Karbon ayak izi doğrudan (Kapsam 1), satın alınan enerji (Kapsam 2) ve değer zinciri (Kapsam 3) emisyonları olarak raporlanır. AB Sınırda Karbon Düzenleme Mekanizması (CBAM) gibi düzenlemeler ihracatçı işletmeler için sürdürülebilirliği ticari bir uyum konusuna dönüştürmüştür.",
      "Birleşme ve satın almalar": "Birleşme (merger) iki şirketin birleşip tek tüzel kişi olmasıdır; satın alma (acquisition) bir şirketin diğerinin kontrolünü ele geçirmesidir. Gerekçeler arasında ölçek ve kapsam ekonomileri, yeni pazara giriş, teknoloji edinimi ve sinerji sayılır. Değerleme genellikle iskonto edilmiş nakit akışı ve benzer şirket çarpanlarıyla yapılır. Başarısızlıkların başlıca nedenleri sinerjinin abartılması ve kurum kültürü uyuşmazlığıdır. Rekabet kurumları pazar gücünü artıran işlemleri izne bağlayabilir.",
      "Maliyet analizi ve başabaş noktası": "Maliyetler üretimle değişmeyen sabit giderler ve miktarla orantılı değişken giderler olarak ayrılır. Başabaş noktası toplam gelirin toplam maliyete eşit olduğu üretim miktarıdır: Q = sabit gider / (birim fiyat − birim değişken maliyet). Fiyat ile birim değişken maliyet farkı katkı payıdır. Güvenlik marjı, gerçek satışların başabaşın ne kadar üzerinde olduğunu gösterir. Sabit gider payı yüksekse satış düşüşü kârı daha hızlı eritir."
    },
    grafik: {
      "Maliyet analizi ve başabaş noktası": bep,
      "İşletme finansmanı ve yatırım kararları": npv,
      "Stratejik yönetim ve rekabet": porter

    }
  });
})();
