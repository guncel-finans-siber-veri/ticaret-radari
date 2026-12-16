# NBER ve CEPR'in herkese acik RSS akislarindan henuz dergide yayimlanmamis calismalarin
# (working paper) baslik, yazar ve ozetlerini toplar. Sonuc: site/calisma.json
import json, os, re, sys, time, html
import urllib.request
import xml.etree.ElementTree as ET

KAYNAKLAR = [
    ("NBER", "https://www.nber.org/papers.rss", "https://www.nber.org/papers"),
    ("NBER", "https://www.nber.org/rss/new.xml", "https://www.nber.org/papers"),
    ("NBER", "https://back.nber.org/rss/new.xml", "https://www.nber.org/papers"),
    ("CEPR", "https://cepr.org/rss/discussion-paper", "https://cepr.org/publications/discussion-papers"),
]
# NBER akislari acilmazsa yedek: RePEc/EconPapers'in NBER listesi (baslik ve yazar; ozet yok)
NBER_YEDEK = "https://econpapers.repec.org/paper/nbrnberwo/default.htm"
CIKTI = os.path.join("site", "calisma.json")

# Site konusu -> Ingilizce anahtar sozcukler (kucuk harf, sozcuk basi eslesir)
KONU = {
    "Uluslararası ticaret": ["trade", "tariff", "export", "import", "customs", "gravity", "wto", "globali", "protectionis", "free trade"],
    "İşletme ve girişimcilik": ["firm", "entrepreneur", "startup", "start-up", "management", "corporate", "business", "venture capital", "small and medium", "sme", "innovation"],
    "Lojistik ve tedarik zinciri": ["supply chain", "logistic", "shipping", " port ", "freight", "container", "inventory", "transport", "warehouse"],
    "Veri analizi ve yapay zekâ": ["artificial intelligence", "machine learning", "algorithm", "big data", "generative", "chatbot", "language model", "llm", "automation", "neural", "data science", "forecast"],
    "Siber güvenlik": ["cyber", "ransomware", "data breach", "hacking", "privacy", "fraud", "security breach", "information security"],
    "Para politikası ve finans": ["monetary", "inflation", "interest rate", "central bank", "bank", "credit", "financial", "stock", "asset pric", "debt", "exchange rate", "mortgage"],
    "Büyük dil modelleri ve üretken yapay zekâ": ["language model", "llm", "generative", "chatgpt", "chatbot", "gpt"],
    "Yapay zekâ ajanları ve otomasyon": ["agent", "automation", "autonomous", "robot"],
    "Yapay zekâ düzenlemeleri ve etik": ["regulat", "ethic", "bias", "fairness", "governance"],
    "Yapay zekâ güvenliği ve hizalama": ["safety", "alignment", "risk", "misuse"],
    "Yapay zekâ çipleri ve altyapı": ["chip", "semiconductor", "compute", "data center", "gpu"],
    "Makine öğrenmesi yöntemleri": ["machine learning", "neural", "deep learning", "prediction", "random forest", "causal forest"],
    "Bilgisayarlı görü ve robotik": ["computer vision", "image", "robot"],
    "Yapay zekâ ve iş dünyası": ["artificial intelligence", " ai ", "firm", "productivity", "workers", "labor"],
    "Yapay zekâ ve finans": ["artificial intelligence", " ai ", "machine learning", "financial", "bank", "trading", "credit"],
    "Açık kaynak modeller": ["open source", "open-source", "open weights"],
}


def indir(url, sn=25):
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        "Accept": "application/rss+xml, application/xml, text/xml, text/html;q=0.8, */*;q=0.5",
        "Accept-Language": "en-US,en;q=0.9"})
    with urllib.request.urlopen(req, timeout=sn) as r:
        return r.read()


def nber_yedek():
    h = indir(NBER_YEDEK, 30).decode("utf-8", "ignore")
    out = []
    for m in re.finditer(r'href="[^"]*?/paper/nbrnberwo/(\d+)\.htm"[^>]*>([^<]{5,300})</a>(?=(.{0,500}))', h, re.S):
        no, baslik, devam = m.group(1), temiz(m.group(2)), m.group(3)
        ya = re.search(r"<i>([^<]{2,300})</i>", devam)
        if baslik.lower() in ("downloads", "download"):
            continue
        out.append({"baslik": baslik, "yazar": temiz(ya.group(1)) if ya else "", "ozet": "",
                    "link": "https://www.nber.org/papers/w" + no, "kaynak": "NBER", "tarih": "",
                    "konu": konular(baslik)})
        if len(out) >= 60:
            break
    return out


def temiz(s):
    s = html.unescape(re.sub(r"<[^>]+>", " ", s or ""))
    return re.sub(r"\s+", " ", s).strip()


def ayir(baslik):
    # NBER: "Baslik -- by Yazar1, Yazar2"
    m = re.split(r"\s+--\s+by\s+", baslik, maxsplit=1)
    return m[0].strip(), (m[1].strip() if len(m) > 1 else "")


def konular(metin):
    t = " " + metin.lower() + " "
    return [k for k, kws in KONU.items() if any(w in t for w in kws)]


def oku(ad, url, ana):
    kok = ET.fromstring(indir(url))
    out = []
    for it in kok.iter("item"):
        d = {c.tag.split("}")[-1]: (c.text or "") for c in it}
        baslik, yazar = ayir(temiz(d.get("title", "")))
        if not yazar:
            yazar = temiz(d.get("creator", "") or d.get("author", ""))
        ozet = temiz(d.get("description", "") or d.get("encoded", ""))
        link = (d.get("link") or d.get("guid") or "").strip()
        if not baslik or not link.startswith("http"):
            continue
        link = link.replace("#fromrss", "")
        out.append({
            "baslik": baslik, "yazar": yazar, "ozet": ozet[:700], "link": link,
            "kaynak": ad, "tarih": (d.get("pubDate") or "")[:16],
            "konu": konular(baslik + " " + ozet),
        })
    return out


def main():
    eski = {}
    if os.path.exists(CIKTI):
        try:
            eski = json.load(open(CIKTI, encoding="utf-8"))
        except Exception:
            eski = {}
    tum, kaynak_durum, alinan = [], {}, set()
    for ad, url, ana in KAYNAKLAR:
        if ad in alinan:
            continue
        try:
            x = oku(ad, url, ana)
            if x:
                tum += x
                alinan.add(ad)
                kaynak_durum[ad] = "%d çalışma" % len(x)
                print("OK", ad, len(x))
        except Exception as e:
            print("HATA", ad, url, repr(e)[:200])
    if "NBER" not in alinan:
        try:
            y = nber_yedek()
            if y:
                tum += y
                alinan.add("NBER")
                kaynak_durum["NBER"] = "%d çalışma (yedek liste)" % len(y)
                print("OK NBER yedek", len(y))
        except Exception as e:
            print("HATA NBER yedek", repr(e)[:200])
    if not tum:
        print("Hicbir kaynak okunamadi; eski veri korunuyor.")
        return
    # Daha once okunup bu sefer akistan cikan kaynaklarin kayitlarini koru
    for ad in ("NBER", "CEPR"):
        if ad not in alinan:
            tum += [x for x in eski.get("items", []) if x.get("kaynak") == ad]
    gor, sonuc = set(), []
    for x in tum:
        if x["link"] not in gor:
            gor.add(x["link"])
            sonuc.append(x)
    json.dump({"updated": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "items": sonuc[:200]},
              open(CIKTI, "w", encoding="utf-8"), ensure_ascii=False)
    print("Yazildi:", len(sonuc), kaynak_durum)


if __name__ == "__main__":
    main()
    try:
        import fetch_video
        fetch_video.main()
    except Exception as e:
        print("VIDEO HATA", repr(e)[:200])
