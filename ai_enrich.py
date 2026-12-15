import json, os, time, urllib.request, urllib.error

NEWS = "site/news.json"
ONCEKI = "https://guncel-finans-siber-veri.github.io/ticaret-radari/news.json"
ANAHTAR = os.environ.get("GEMINI_API_KEY", "")
MODELLER = ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.5-flash", "gemini-2.5-flash-lite"]
SURUM = 2
PARTI = 6
BEKLEME = 7
YENI_LIMIT = 40

ALAN_AD = {"ticaret": "uluslararası ticaret ve finans", "veri": "veri analizi", "siber": "siber güvenlik",
           "isletme": "işletme yönetimi", "lojistik": "lojistik ve tedarik zinciri"}

# Konu adları sitedeki terim sözlükleriyle birebir aynı olmalı.
IE, TT, TH = "İhracat-İthalat", "Uluslararası Ticaret Teorileri", "Ticaret Hukuku"

KONULAR = {
    "ticaret": [
        (IE, "Dış ticaret işlemine giriş"),
        (IE, "Belgeler ve işlem akışı"),
        (IE, "Incoterms 2020"),
        (IE, "Uluslararası ticaret hukuku"),
        (TT, "Klasik teoriler: mutlak ve karşılaştırmalı üstünlük"),
        (TT, "Üretim olanakları sınırı ve ticaret hadleri"),
        (TT, "Heckscher-Ohlin teorisi"),
        (TT, "Yeni ticaret teorileri ve ölçek ekonomileri"),
        (TT, "Linder teorisi ve ürün yaşam döngüsü"),
        (TT, "Firmalar, doğrudan yabancı yatırım ve çok uluslu işletmeler"),
        (TT, "Korumacılık ve tarifeler"),
        (TH, "Ticari işletme ve tacir"),
        (TH, "Ticaret şirketleri"),
        (TH, "Kıymetli evrak"),

        (TH, "Taşıma sözleşmeleri"),
    ],
    "veri": [(None, x) for x in [
        "Zaman serisi", "Gravity modeli", "Regresyon",
        "Eksik veri ve veri temizleme", "Veri görselleştirme"]],
    "siber": [(None, x) for x in [
        "Tedarik zinciri saldırısı", "İş e-postası dolandırıcılığı (BEC)", "Kimlik avı (phishing)",
        "Fidye yazılımı", "Yama yönetimi ve sıfırıncı gün", "Zafiyet, CVE ve CVSS",
        "Veri ihlali", "DDoS saldırısı"]],
    "isletme": [(None, x) for x in [
        "Stratejik yönetim ve rekabet", "Girişimcilik ve girişim sermayesi", "Pazarlama ve marka yönetimi",
        "İnsan kaynakları ve liderlik", "İşletme finansmanı ve yatırım kararları", "Dijital dönüşüm ve yapay zekâ",
        "Sürdürülebilirlik ve ESG", "Birleşme ve satın almalar", "Maliyet analizi ve başabaş noktası"]],
    "lojistik": [(None, x) for x in [
        "Tedarik zinciri yönetimi ve dayanıklılık", "Deniz taşımacılığı ve konteyner navlunu",
        "Karayolu ve demiryolu taşımacılığı", "Havayolu kargo", "Depolama ve stok yönetimi",

        "Liman, terminal ve gümrük operasyonları", "Son kilometre ve e-ticaret lojistiği",
        "Soğuk zincir ve özel yük", "Lojistikte dijitalleşme ve otomasyon"]],
}

YZ = [
    "Büyük dil modelleri ve üretken yapay zekâ", "Yapay zekâ ajanları ve otomasyon",
    "Yapay zekâ düzenlemeleri ve etik", "Yapay zekâ güvenliği ve hizalama",
    "Yapay zekâ çipleri ve altyapı", "Makine öğrenmesi yöntemleri",
    "Bilgisayarlı görü ve robotik", "Yapay zekâ ve iş dünyası",
    "Yapay zekâ ve finans", "Açık kaynak modeller"]
for _k in ("yz", "yz_makale", "yz_blog"):
    KONULAR[_k] = [(None, x) for x in YZ]
ALAN_AD["yz"] = "yapay zekâ haberi"
ALAN_AD["yz_makale"] = "yapay zekâ akademik makalesi"
ALAN_AD["yz_blog"] = "yapay zekâ şirket ve araştırma blogu"
SISTEM = (
    "Sen bir üniversite öğrencisine yardım eden bir asistansın. "
    "Her haber için Türkçe, 1-2 cümlelik sade bir özet yaz. Yalnızca verilen başlık ve özetteki "
    "bilgiye dayan, bilgi uydurma. Haber, verilen konu listesinden birine gerçekten ve doğrudan "
    "bağlıysa o konunun numarasını ver. Bağlantı zayıfsa veya yoksa konu için null yaz, "
    "eşleştirmeyi zorlama. Konu verdiysen 'neden' alanına bağlantıyı açıklayan tek bir Türkçe cümle yaz, "
    "vermediysen boş bırak. Konu verdiysen ayrıca o KONUYLA ilgili (haberin kendisiyle değil) bir "
    "öğrencinin sınavında çıkabilecek tek bir çoktan seçmeli soru yaz: 4 şık, tek doğru cevap, kısa açıklama. "
    "Soruyu yalnızca kesin bildiğin genel kavramlara dayandır; emin değilsen 'soru' için null yaz. "
    "Yanıtın yalnızca şu biçimde bir JSON dizisi olsun: "
    '[{"i":0,"ozet":"...","konu":3,"neden":"...","soru":{"s":"...","sik":["A","B","C","D"],"dogru":1,"aciklama":"..."}}]'
)



def etiket(kategori, no):
    if not isinstance(no, int) or not (0 <= no < len(KONULAR[kategori])):
        return ""
    ders, konu = KONULAR[kategori][no]
    return "Ders: %s · %s" % (ders, konu) if ders else "Terim: %s" % konu


def temiz_soru(s):
    if not isinstance(s, dict):
        return None
    sik = s.get("sik")
    d = s.get("dogru")
    if not (isinstance(sik, list) and len(sik) == 4 and all(isinstance(x, str) and x.strip() for x in sik)):
        return None

    if not (isinstance(d, int) and 0 <= d <= 3):
        return None
    if not (isinstance(s.get("s"), str) and s["s"].strip() and isinstance(s.get("aciklama"), str) and s["aciklama"].strip()):
        return None
    return {"s": s["s"].strip(), "sik": [x.strip() for x in sik], "dogru": d, "aciklama": s["aciklama"].strip()}


def sor(model, istem):
    url = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent" % model
    govde = json.dumps({
        "systemInstruction": {"parts": [{"text": SISTEM}]},
        "contents": [{"role": "user", "parts": [{"text": istem}]}],
        "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json", "maxOutputTokens": 7000},
    }).encode()
    istek = urllib.request.Request(url, data=govde, headers={
        "Content-Type": "application/json", "x-goog-api-key": ANAHTAR})

    with urllib.request.urlopen(istek, timeout=120) as r:
        ham = r.read()
    try:
        return json.loads(ham)["candidates"][0]["content"]["parts"][0]["text"]
    except Exception:
        print("AI GÖVDE:", repr(ham[:300]))
        raise


def json_ayikla(metin):
    a, b = metin.find("["), metin.rfind("]")
    return json.loads(metin[a:b + 1])


def parti_isle(kategori, haberler, model):
    liste = "\n".join("%d) %s" % (i, k[1] if k[0] is None else "%s – %s" % (k[0], k[1]))

                      for i, k in enumerate(KONULAR[kategori]))
    metin = "\n".join("%d) Başlık: %s | Özet: %s | Kaynak: %s" % (i, h["title"], h["summary_orig"][:200], h["source"])
                      for i, h in enumerate(haberler))
    cevap = sor(model, "ALAN: %s\n\nKONU LİSTESİ:\n%s\n\nHABERLER:\n%s" % (ALAN_AD.get(kategori, kategori), liste, metin))
    if "[" not in cevap:
        print("AI CEVAP:", repr(cevap[:300]))
        raise ValueError("cevapta JSON dizisi yok")
    sonuc = {}
    for o in json_ayikla(cevap):
        if isinstance(o.get("i"), int) and o.get("ozet"):
            var_konu = o.get("konu") is not None
            sonuc[o["i"]] = {
                "v": SURUM,
                "ozet": str(o["ozet"]).strip(),
                "etiket": etiket(kategori, o.get("konu")),
                "neden": str(o.get("neden") or "").strip() if var_konu else "",

                "soru": temiz_soru(o.get("soru")) if var_konu else None,
            }
    return sonuc


def uygula(haber):
    ai = haber["ai"]
    metin = "Özet (yapay zekâ): " + ai["ozet"]
    if ai["neden"]:
        metin += " Derse bağlantısı: " + ai["neden"]
    haber["summary"] = metin
    haber["tag"] = ai["etiket"]


def main():
    if not ANAHTAR:

        print("AI: GEMINI_API_KEY yok, atlandı")
        return
    with open(NEWS, encoding="utf-8") as f:
        veri = json.load(f)
    onceki = {}
    try:
        with urllib.request.urlopen(ONCEKI, timeout=20) as r:
            for liste in json.load(r)["categories"].values():
                for h in liste:
                    if h.get("ai") and h["ai"].get("v") == SURUM:
                        onceki[h["link"]] = h["ai"]
    except Exception as e:
        print("AI: önceki sürüm okunamadı:", e)

    modeller = list(MODELLER)
    durdur = False

    ardisik = 0
    for kategori, liste in veri["categories"].items():
        if kategori not in KONULAR:
            continue
        for h in liste:
            h["summary_orig"] = h["summary"]
            if h["link"] in onceki:
                h["ai"] = onceki[h["link"]]
        bekleyen = [h for h in liste if "ai" not in h][:YENI_LIMIT]
        print("AI:", kategori, "- önbellekten", len(liste) - len([h for h in liste if "ai" not in h]),
              "- yeni işlenecek", len(bekleyen))
        islenen = 0
        for k in range(0, len(bekleyen), PARTI):
            if durdur or not modeller:
                break
            grup = bekleyen[k:k + PARTI]

            basarili = False
            for model in list(modeller):
                try:
                    sonuc = parti_isle(kategori, grup, model)
                    for i, ai in sonuc.items():
                        if i < len(grup):
                            grup[i]["ai"] = ai
                    islenen += len(sonuc)
                    basarili = True
                    break
                except urllib.error.HTTPError as e:
                    print("AI HATA", e.code, model, e.read()[:200])
                    if e.code in (400, 404, 429):
                        modeller.remove(model)
                    elif e.code in (401, 403):
                        durdur = True

                        break
                except Exception as e:
                    print("AI HATA", model, e)
            ardisik = 0 if basarili else ardisik + 1
            if ardisik >= 3:
                print("AI: üst üste 3 hata, durduruldu")
                durdur = True
            time.sleep(BEKLEME)
        print("AI:", kategori, "-", islenen, "haber özetlendi")
        for h in liste:
            if "ai" in h:
                uygula(h)

    with open(NEWS, "w", encoding="utf-8") as f:
        json.dump(veri, f, ensure_ascii=False, indent=1)
    print("AI: bitti")



main()
