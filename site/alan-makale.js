ALAN_BASLAT({
  kategori: "makale", ad: "Makaleler", renk: "var(--c1)", dilModu: true, ozetPanel: true,
  filtreler: [
    ["hepsi", "Tümü", function () { return true; }],
    ["tr", "Türkçe", function (n) { return n.dil === "tr"; }],
    ["en", "English", function (n) { return n.dil === "en"; }]
  ],
  sozluk: {
    "Uluslararası ticaret": "Ülkeler arasındaki mal, hizmet ve sermaye akımlarını, ticaret teorilerini (karşılaştırmalı üstünlük, gravity modeli), ticaret politikalarını (tarife, kota, serbest ticaret anlaşmaları) ve ticaretin refah, istihdam ve büyüme üzerindeki etkilerini inceleyen alandır.",
    "İşletme ve girişimcilik": "İşletmelerin strateji, pazarlama, insan kaynakları, finansman ve operasyon kararlarını ve yeni girişimlerin kuruluş, finansman ve büyüme süreçlerini inceleyen alandır. Rekabet avantajı, yenilik ve örgütsel performans temel araştırma konularıdır.",
    "Lojistik ve tedarik zinciri": "Hammaddeden son tüketiciye ürün, bilgi ve para akışının planlanması ve yönetimidir. Taşıma modları, depolama, stok yönetimi, tedarik zinciri dayanıklılığı ve dijitalleşme (izlenebilirlik, otomasyon) başlıca konulardır.",
    "Veri analizi ve yapay zekâ": "Verinin toplanması, temizlenmesi, modellenmesi ve yorumlanması ile makine öğrenmesi ve yapay zekâ yöntemlerinin ekonomi, finans ve işletmede tahmin ve karar desteği için kullanımını kapsar. Veri kalitesi, algoritmik yanlılık ve açıklanabilirlik önemli tartışmalardır.",
    "Siber güvenlik": "Bilgi sistemlerini, ağları ve verileri yetkisiz erişime, kesintiye ve zarara karşı koruma alanıdır. Saldırı türleri, savunma mimarisi, risk yönetimi, veri koruma mevzuatı ve siber risklerin ekonomik maliyeti araştırılır.",
    "Para politikası ve finans": "Merkez bankalarının faiz, likidite ve kur araçlarıyla fiyat istikrarı ve finansal istikrarı hedeflemesi ile finansal piyasaların, bankacılığın ve yatırım kararlarının işleyişini inceleyen alandır. Enflasyon beklentileri ve politika iletim mekanizması merkezi kavramlardır."
  }
});
