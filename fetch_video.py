# Ders konularıyla ilgili videoları YouTube kanallarının herkese açık RSS akışlarından toplar.
# Anahtar gerekmez. Sonuç: site/videolar.json
# Kanal eklemek istersen ana klasördeki video_kanallari.txt dosyasına bir satır yaz:
#   Kanal adı | @kanaladi | dil (tr ya da en) | isteğe bağlı konular (virgülle)
import json, os, re, time, html
import urllib.request
import xml.etree.ElementTree as ET

CIKTI = os.path.join("site", "videolar.json")
LISTE = "video_kanallari.txt"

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

KONU = {
    "Uluslararası ticaret": ["trade", "tariff", "export", "import", "customs", "wto", "globali", "ticaret", "ihracat", "ithalat", "gümrük", "tarife", "incoterm"],
    "Finans": ["financ", "inflation", "interest rate", "central bank", "monetary", "exchange rate", "currency", "bank", "stock market", "invest", "enflasyon", "faiz", "merkez bankası", "döviz", "borsa", "finans"],
    "Lojistik": ["logistic", "supply chain", "shipping", "freight", "container", "port ", "warehouse", "tedarik", "lojistik", "konteyner", "navlun"],
    "İşletme": ["business", "entrepreneur", "startup", "management", "marketing", "strategy", "işletme", "girişim", "yönetim", "pazarlama"],
    "Siber güvenlik": ["cyber", "security", "hacking", "ransomware", "phishing", "encryption", "privacy", "siber", "güvenlik", "fidye"],
    "Veri analizi": ["data analy", "statistic", "regression", "data science", "excel", "forecast", "veri analiz", "istatistik", "regresyon"],
    "Yapay zekâ": ["artificial intelligence", " ai ", "machine learning", "neural", "llm", "language model", "chatgpt", "deep learning", "yapay zeka", "yapay zekâ", "makine öğren"],
}

NS = {"a": "http://www.w3.org/2005/Atom", "m": "http://search.yahoo.com/mrss/", "y": "http://www.youtube.com/xml/schemas/2015"}
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"


def indir(url, sn=25):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", "Cookie": "CONSENT=YES+1; SOCS=CAI"})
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
            out.append((p[0], p[1], (p[2] if len(p) > 2 else "en"), [x.strip() for x in p[3].split(",") if x.strip()] if len(p) > 3 else []))
    return VARSAYILAN + out


def kanal_id(handle):
    if re.fullmatch(r"UC[\w-]{22}", handle):
        return handle
    h = handle if handle.startswith("@") else "@" + handle
    sayfa = indir("https://www.youtube.com/" + h).decode("utf-8", "ignore")
    for kalip in (r'<link rel="canonical" href="https://www\.youtube\.com/channel/(UC[\w-]{22})"',
                  r'"externalId":"(UC[\w-]{22})"', r'"channelId":"(UC[\w-]{22})"', r'channel_id=(UC[\w-]{22})'):
        m = re.search(kalip, sayfa)
        if m:
            return m.group(1)
    raise ValueError("kanal kimliği bulunamadı")


def temiz(s):
    return re.sub(r"\s+", " ", html.unescape(s or "")).strip()


def konular(metin, varsayilan):
    t = " " + metin.lower() + " "
    k = [ad for ad, kws in KONU.items() if any(w in t for w in kws)]
    return k or list(varsayilan)


def main():
    eski = {}
    if os.path.exists(CIKTI):
        try:
            eski = json.load(open(CIKTI, encoding="utf-8"))
        except Exception:
            eski = {}
    items, kanallar = [], []
    for ad, handle, dil, vars_ in kanallari_oku():
        try:
            cid = kanal_id(handle)
            kok = ET.fromstring(indir("https://www.youtube.com/feeds/videos.xml?channel_id=" + cid))
        except Exception as e:
            print("HATA", ad, handle, repr(e)[:160])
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
            items.append({"id": vid, "baslik": baslik, "kanal": ad, "dil": dil, "tarih": (e.findtext("a:published", "", NS) or "")[:10],
                          "konu": k, "ozet": ozet, "link": "https://www.youtube.com/watch?v=" + vid})
            n += 1
        kanallar.append({"ad": ad, "dil": dil, "url": "https://www.youtube.com/channel/" + cid})
        print("OK", ad, n)
    if not items:
        print("Hiçbir kanal okunamadı; eski veri korunuyor.")
        return
    items.sort(key=lambda x: x["tarih"], reverse=True)
    json.dump({"updated": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "kanallar": kanallar, "items": items[:240]},
              open(CIKTI, "w", encoding="utf-8"), ensure_ascii=False)
    print("Yazıldı:", len(items), "video,", len(kanallar), "kanal")


if __name__ == "__main__":
    main()
