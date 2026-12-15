ALAN_BASLAT({
  kategori: "yz_makale", ad: "Yapay zekâ makaleleri", renk: "var(--c1)", dilModu: true, ozetPanel: true, sozluk: YZ_SOZLUK,
  filtreler: [
    ["hepsi", "Tümü", function () { return true; }],
    ["tr", "Türkçe", function (n) { return n.dil === "tr"; }],
    ["en", "English", function (n) { return n.dil === "en"; }]
  ]
});
