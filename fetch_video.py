# Ders konularıyla ilgili videoları YouTube kanallarının herkese açık RSS akışlarından toplar.
# Anahtar gerekmez. Sonuç: site/videolar.json
# Kanal eklemek istersen ana klasördeki video_kanallari.txt dosyasına bir satır yaz:
#   Kanal adı | @kanaladi | dil (tr ya da en) | isteğe bağlı konular (virgülle)
# @kanaladi yerine UC ile başlayan 24 karakterlik kanal kimliği de yazabilirsin (en sağlam yol).
#
# Bu sürümde:
#  - Kanal kimliği bulunamazsa 3 kez yeniden dener ve başka yollar dener.
#  - Bir kez bulunan kimlik videolar.json içinde saklanır; sonraki çalışmalarda tekrar aranmaz.
#  - O gün okunamayan kanalın eski videoları silinmez, sitede kalır.
#  - Son 5 yıldan eski videolar alınmaz (YIL_SINIRI ile değiştirilebilir).
#  - "support", "passport" gibi sözcükler artık yanlışlıkla "Lojistik" sayılmaz.
import json, os, re, time, html
import urllib.request
import xml.etree.ElementTree as ET

CIKTI = os.path.join("site", "videolar.json")
LISTE = "video_kanallari.txt"
YIL_SINIRI = 5  # Bundan eski videolar siteye alınmaz

# ad | handle | dil | varsayılan konular (anahtar sözcük eşleşmezse kullanılır; boşsa eşleşmeyen video atılır)
VARSAYILAN = [
    ("Economics Explained", "@EconomicsExplained", "en", ["Uluslararası ticaret", "Finans"]),
    ("Wendover Productions", "@Wendoverproductions", "en", ["Lojistik"]),
    ("World Bank", "@worldbank", "en", ["Finans", "Uluslararası ticaret"]),
    ("IMF", "@IMF", "en", ["Finans"]),
    ("World Trade Organization", "@WTO", "en", ["Uluslararası ticaret"]),
    ("IBM Technology", "@IBMTechnology", "en", ["Yapay zekâ", "Siber güvenlik"]),
    ("Computerphile", "@Computerphile", "en", ["Siber güvenlik", "Yapay zekâ"]),
    ("StatQuest", "@statquest", "en", ["Veri analizi"]),
    ("3Blue1Brown", "@3blue1brown", "en", ["Yapay zekâ", "Veri analizi"]),
    ("Khan Academy", "@khanacademy", "en", []),
    ("CrashCourse", "@crashcourse", "en", []),
]

# Anahtar sözcükler kelime başında aranır (ör. "port" -> "port", "ports" eşleşir; "support", "passport" eşleşmez)
KONU = {
    "Uluslararası ticaret": ["trade", "tariff", "export", "import", "customs", "wto", "globali", "free trade",
                             "ticaret", "ihracat", "ithalat", "gümrük", "tarife", "incoterm", "dış ticaret"],
    "Finans": ["financ", "inflation", "interest rate", "central bank", "monetary", "exchange rate", "currency",
               "bank", "stock market", "invest", "debt", "enflasyon", "faiz", "merkez bankası", "döviz",
               "borsa", "finans", "kur "],
    "Lojistik": ["logistic", "supply chain", "shipping", "freight", "container", "port", "ports", "warehouse",
                 "cargo", "tedarik", "lojistik", "konteyner", "navlun", "liman", "kargo"],
    "İşletme": ["business", "entrepreneur", "startup", "management", "marketing", "strategy",
                "işletme", "girişim", "yönetim", "pazarlama"],
    "Siber güvenlik": ["cyber", "security", "hacking", "hacker", "ransomware", "phishing", "encryption",
                       "exploit", "vulnerab", "privacy", "siber", "güvenlik", "fidye"],
    "Veri analizi": ["data analy", "statistic", "regression", "data science", "excel", "forecast",
                     "principal component", "veri analiz", "istatistik", "regresyon", "veri bilim"],
    "Yapay zekâ": ["artificial intelligence", "ai", "machine learning", "neural", "llm", "language model",
                   "chatgpt", "deep learning", "reinforcement learning", "yapay zeka", "yapay zekâ", "makine öğren"],
}
# Tam kelime olarak aranması gerekenler (sonuna ek alamaz)
TAM_KELIME = {"ai", "port", "ports", "bank", "wto"}

NS = {"a": "http://www.w3.org/2005/Atom", "m": "http://search.yahoo.com/mrss/", "y": "http://www.youtube.com/xml/schemas/2015"}
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"


def indir(url, sn=25):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9",
                                               "Cookie": "CONSENT=YES+1; SOCS=CAI"})
    with urllib.request.urlopen(req, timeout=sn) as r:
        return r.read()


def kanallari_oku():
    if not os.path.exists(LISTE):
        return VARSAYILAN
    out = []
    for s in open(LISTE, encoding="utf-8"):
        s = s.strip()
        if not s or s.startswith("#"):
            continue
        p = [x.strip() for x in s.split("|")]
        if len(p) >= 2:
            out.append((p[0], p[1], (p[2] if len(p) > 2 else "en"),
                        [x.strip() for x in p[3].split(",") if x.strip()] if len(p) > 3 else []))
    return VARSAYILAN + out


KIMLIK_KALIPLARI = (
    r'<link rel="canonical" href="https://(?:www|m)\.youtube\.com/channel/(UC[\w-]{22})"',
    r'"externalId":"(UC[\w-]{22})"',
    r'"browseId":"(UC[\w-]{22})"',
    r'"channelId":"(UC[\w-]{22})"',
    r'channel_id=(UC[\w-]{22})',
    r'youtube\.com/channel/(UC[\w-]{22})',
)


def kanal_id(handle, bilinen):
    handle = handle.strip()
    if re.fullmatch(r"UC[\w-]{22}", handle):
        return handle
    h = handle if handle.startswith("@") else "@" + handle
    if h.lower() in bilinen:
        return bilinen[h.lower()]
    adresler = ["https://www.youtube.com/" + h,
                "https://www.youtube.com/" + h + "/about",
                "https://m.youtube.com/" + h]
    for deneme in range(3):
        for adres in adresler:
            try:
                sayfa = indir(adres).decode("utf-8", "ignore")
            except Exception:
                continue
            for kalip in KIMLIK_KALIPLARI:
                m = re.search(kalip, sayfa)
                if m:
                    return m.group(1)
        # Eski tip kullanıcı adıyla RSS denemesi (ör. khanacademy, crashcourse)
        try:
            kok = ET.fromstring(indir("https://www.youtube.com/feeds/videos.xml?user=" + h[1:]))
            cid = kok.findtext("y:channelId", "", NS)
            if cid and re.fullmatch(r"UC[\w-]{22}", cid):
                return cid
        except Exception:
            pass
        time.sleep(4 * (deneme + 1))
    raise ValueError("kanal kimliği bulunamadı")


def temiz(s):
    return re.sub(r"\s+", " ", html.unescape(s or "")).strip()


def konular(metin, varsayilan):
    t = " " + re.sub(r"[^\wçğıöşüâîû%]+", " ", metin.lower()) + " "
    bulunan = []
    for ad, kws in KONU.items():
        for w in kws:
            w = w.strip()
            if w in TAM_KELIME:
                hit = (" " + w + " ") in t
            else:
                hit = (" " + w) in t
            if hit:
                bulunan.append(ad)
                break
    return bulunan or list(varsayilan)


def main():
    eski = {}
    if os.path.exists(CIKTI):
        try:
            eski = json.load(open(CIKTI, encoding="utf-8"))
        except Exception:
            eski = {}

    # Daha önce bulunan kanal kimlikleri (tekrar aramaya gerek kalmasın)
    bilinen = dict((k.lower(), v) for k, v in (eski.get("kimlikler") or {}).items())
    eski_videolar = eski.get("items") or []
    eski_kanallar = {k.get("ad"): k for k in (eski.get("kanallar") or [])}

    items, kanallar, kimlikler = [], [], dict(eski.get("kimlikler") or {})
    for ad, handle, dil, vars_ in kanallari_oku():
        try:
            cid = kanal_id(handle, bilinen)
            if not handle.startswith("UC"):
                kimlikler[handle if handle.startswith("@") else "@" + handle] = cid
            kok = None
            for deneme in range(3):
                try:
                    kok = ET.fromstring(indir("https://www.youtube.com/feeds/videos.xml?channel_id=" + cid))
                    break
                except Exception:
                    time.sleep(4 * (deneme + 1))
            if kok is None:
                raise ValueError("RSS okunamadı")
        except Exception as e:
            print("HATA", ad, handle, repr(e)[:160])
            # Okunamayan kanalın eski videolarını koru
            korunan = [v for v in eski_videolar if v.get("kanal") == ad]
            if korunan:
                items.extend(korunan)
                if ad in eski_kanallar:
                    kanallar.append(eski_kanallar[ad])
                print("  eski videolar korundu:", len(korunan))
            continue
        n = 0
        for e in kok.findall("a:entry", NS):
            vid = (e.findtext("y:videoId", "", NS) or "").strip()
            baslik = temiz(e.findtext("a:title", "", NS))
            if not vid or not baslik:
                continue
            ozet = temiz(e.findtext("m:group/m:description", "", NS))[:260]
            k = konular(baslik + " " + ozet, vars_)
            if not k:
                continue
            items.append({"id": vid, "baslik": baslik, "kanal": ad, "dil": dil,
                          "tarih": (e.findtext("a:published", "", NS) or "")[:10],
                          "konu": k, "ozet": ozet,
                          "link": "https://www.youtube.com/watch?v=" + vid})
            n += 1
        kanallar.append({"ad": ad, "dil": dil, "url": "https://www.youtube.com/channel/" + cid})
        print("OK", ad, n)
        time.sleep(1)

    if not items:
        print("Hiçbir kanal okunamadı; eski veri korunuyor.")
        return
    # Son YIL_SINIRI yıldan eski videoları çıkar
    bugun = time.gmtime()
    sinir = "%04d-%02d-%02d" % (bugun.tm_year - YIL_SINIRI, bugun.tm_mon, bugun.tm_mday)
    # Aynı video iki kez girmesin
    gorulen, tekil = set(), []
    for v in items:
        if not v.get("tarih") or v["tarih"] < sinir:
            continue
        if v["id"] in gorulen:
            continue
        gorulen.add(v["id"])
        tekil.append(v)
    tekil.sort(key=lambda x: x["tarih"], reverse=True)
    json.dump({"updated": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
               "kanallar": kanallar, "kimlikler": kimlikler, "items": tekil[:300]},
              open(CIKTI, "w", encoding="utf-8"), ensure_ascii=False)
    print("Yazıldı:", len(tekil), "video,", len(kanallar), "kanal")


if __name__ == "__main__":
    main()
