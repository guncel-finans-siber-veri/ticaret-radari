import katalog_test
import json, os, time, urllib.request, urllib.error, urllib.parse
NEWS = "site/news.json"
ONCEKI = "https://seyganayse.github.io/ticaret-radari/news.json"
URL = "https://models.github.ai/inference/chat/completions"
MODELLER = ["openai/gpt-4o-mini", "openai/gpt-4.1-mini"]
TOKEN = os.environ.get("GITHUB_TOKEN", "")
PARTI = 8
BEKLEME = 6
YENI_LIMIT = 40

# Konu listelerini kendi ders notlarına göre düzenleyebilirsin.
KONULAR = {
    "ticaret": [
        ("İhracat-İthalat", "Incoterms 2020 ve risk geçişi"),
        ("İhracat-İthalat", "İhracat belgeleri (fatura, konşimento, menşe şahadetnamesi)"),

        ("İhracat-İthalat", "Ödeme yöntemleri (akreditif, vesaik mukabili, açık hesap)"),
        ("İhracat-İthalat", "Gümrük işlemleri ve dış ticaret rejimi"),
        ("Uluslararası Ticaret Teorileri", "Mutlak ve karşılaştırmalı üstünlük"),
        ("Uluslararası Ticaret Teorileri", "Heckscher-Ohlin ve faktör donanımı"),
        ("Uluslararası Ticaret Teorileri", "Yeni ticaret teorileri (ölçek ekonomileri, monopolcü rekabet)"),
        ("Uluslararası Ticaret Teorileri", "Korumacılık ve tarifelerin refah etkisi"),
        ("Uluslararası Ticaret Teorileri", "Ticaret akımları ve ticaret hadleri"),
        ("Ticaret Hukuku", "Ticari işletme ve tacir"),
        ("Ticaret Hukuku", "Kıymetli evrak (çek, poliçe, bono)"),
        ("Ticaret Hukuku", "Şirketler hukuku"),
        ("Ticaret Hukuku", "Taşıma sözleşmeleri"),
        ("Ticaret Hukuku", "İflas ve konkordato"),
    ],
    "veri": [(None, x) for x in [
        "Zaman serisi", "Regresyon", "Veri temizleme", "Makine öğrenmesi",
        "Veri görselleştirme", "Gravity modeli", "Ekonometri"]],

    "siber": [(None, x) for x in [
        "Fidye yazılımı", "Kimlik avı (phishing)", "Tedarik zinciri saldırısı",
        "Sıfırıncı gün (zero-day)", "Zafiyet / CVE", "Yama (patch)", "Veri ihlali",
        "İş e-postası dolandırıcılığı (BEC)", "DDoS", "Kötü amaçlı yazılım"]],
}

SISTEM = (
    "Sen uluslararası ticaret ve finans öğrencisine yardım eden bir asistansın. "
    "Her haber için Türkçe, 1-2 cümlelik sade bir özet yaz. Yalnızca verilen başlık ve özetteki "
    "bilgiye dayan, bilgi uydurma. Haber, verilen konu listesinden birine gerçekten ve doğrudan "
    "bağlıysa o konunun numarasını ver. Bağlantı zayıfsa veya yoksa konu için null yaz, "
    "eşleştirmeyi zorlama. Konu verdiysen 'neden' alanına bağlantıyı açıklayan tek bir Türkçe cümle yaz, "
    "vermediysen boş bırak. Yanıtın yalnızca şu biçimde bir JSON dizisi olsun: "
    '[{"i":0,"ozet":"...","konu":3,"neden":"..."}]'
)



class Yonlendirme(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


OPENER = urllib.request.build_opener(Yonlendirme)


def gonder(url, govde, basliklar, hak=3):
    istek = urllib.request.Request(url, data=govde, headers=basliklar, method="POST")
    try:
        r = OPENER.open(istek, timeout=90)
    except urllib.error.HTTPError as e:
        if e.code in (301, 302, 303, 307, 308) and hak > 0:
            hedef = urllib.parse.urljoin(url, e.headers.get("Location", ""))

            print("AI YÖNLENDİRME:", e.code, hedef)
            host = urllib.parse.urlparse(hedef).hostname or ""
            if host.endswith("github.ai") or host.endswith("github.com"):
                return gonder(hedef, govde, basliklar, hak - 1)
        raise
    with r:
        return r.status, dict(r.headers), r.read()


def etiket(kategori, no):
    if not isinstance(no, int) or not (0 <= no < len(KONULAR[kategori])):
        return ""
    ders, konu = KONULAR[kategori][no]
    return "Ders: %s · %s" % (ders, konu) if ders else "Terim: %s" % konu



def sor(model, mesajlar):
    govde = json.dumps({"model": model, "messages": mesajlar, "temperature": 0.2, "max_tokens": 1800}).encode()
    basliklar = {
        "Authorization": "Bearer " + TOKEN,
        "Content-Type": "application/json",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    durum, yanit_basliklari, ham = gonder(URL, govde, basliklar)
    try:
        return json.loads(ham)["choices"][0]["message"]["content"] or ""
    except Exception:
        secili = {k: v for k, v in yanit_basliklari.items()
                  if k.lower() in ("content-type", "server", "location", "via", "retry-after", "x-ratelimit-remaining")}
        print("AI GÖVDE:", durum, secili, repr(ham[:300]))
        raise



def json_ayikla(metin):
    a, b = metin.find("["), metin.rfind("]")
    return json.loads(metin[a:b + 1])


def parti_isle(kategori, haberler, model):
    liste = "\n".join("%d) %s" % (i, k[1] if k[0] is None else "%s – %s" % (k[0], k[1]))
                      for i, k in enumerate(KONULAR[kategori]))
    metin = "\n".join("%d) Başlık: %s | Özet: %s | Kaynak: %s" % (i, h["title"], h["summary_orig"][:200], h["source"])
                      for i, h in enumerate(haberler))
    cevap = sor(model, [
        {"role": "system", "content": SISTEM},
        {"role": "user", "content": "KONU LİSTESİ:\n%s\n\nHABERLER:\n%s" % (liste, metin)},
    ])

    if "[" not in cevap:
        print("AI CEVAP:", repr(cevap[:300]))
        raise ValueError("cevapta JSON dizisi yok")
    sonuc = {}
    for o in json_ayikla(cevap):
        if isinstance(o.get("i"), int) and o.get("ozet"):
            sonuc[o["i"]] = {
                "ozet": str(o["ozet"]).strip(),
                "etiket": etiket(kategori, o.get("konu")),
                "neden": str(o.get("neden") or "").strip() if o.get("konu") is not None else "",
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
    if not TOKEN:
        print("AI: GITHUB_TOKEN yok, atlandı")
        return
    with open(NEWS, encoding="utf-8") as f:
        veri = json.load(f)
    onceki = {}
    try:
        with urllib.request.urlopen(ONCEKI, timeout=20) as r:

            for liste in json.load(r)["categories"].values():
                for h in liste:
                    if h.get("ai"):
                        onceki[h["link"]] = h["ai"]
    except Exception as e:
        print("AI: önceki sürüm okunamadı:", e)

    model_sirasi = list(MODELLER)
    durdur = False
    ardisik = 0
    for kategori, liste in veri["categories"].items():
        for h in liste:
            h["summary_orig"] = h["summary"]
            if h["link"] in onceki:
                h["ai"] = onceki[h["link"]]
        bekleyen = [h for h in liste if "ai" not in h][:YENI_LIMIT]

        print("AI:", kategori, "- önbellekten", len(liste) - len([h for h in liste if "ai" not in h]),
              "- yeni işlenecek", len(bekleyen))
        for k in range(0, len(bekleyen), PARTI):
            if durdur:
                break
            grup = bekleyen[k:k + PARTI]
            basarili = False
            for model in list(model_sirasi):
                try:
                    sonuc = parti_isle(kategori, grup, model)
                    for i, ai in sonuc.items():
                        if i < len(grup):
                            grup[i]["ai"] = ai
                    basarili = True
                    break
                except urllib.error.HTTPError as e:

                    print("AI HATA", e.code, model, e.read()[:200])
                    if e.code == 429:
                        durdur = True
                        break
                    if e.code in (400, 404):
                        model_sirasi.remove(model)
                except Exception as e:
                    print("AI HATA", model, e)
            ardisik = 0 if basarili else ardisik + 1
            if ardisik >= 3:
                print("AI: üst üste 3 hata, durduruldu")
                durdur = True
            time.sleep(BEKLEME)
        for h in liste:
            if "ai" in h:
                uygula(h)


    with open(NEWS, "w", encoding="utf-8") as f:
        json.dump(veri, f, ensure_ascii=False, indent=1)
    print("AI: bitti")


main()
