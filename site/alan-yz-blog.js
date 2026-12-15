ALAN_BASLAT({
  kategori: "yz_blog", ad: "Yapay zekâ blogları", renk: "var(--c3)", ozetPanel: true, sozluk: YZ_SOZLUK,
  filtreler: [
    ["hepsi", "Tümü", function () { return true; }],
    ["openai", "OpenAI", function (n) { return /^OpenAI/.test(n.source); }],
    ["google", "Google (DeepMind, Research, AI)", function (n) { return /^Google/.test(n.source); }],
    ["acik", "Hugging Face ve Mistral", function (n) { return /^(Hugging|Mistral)/.test(n.source); }]
  ]
});
