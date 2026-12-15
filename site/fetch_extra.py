import json, re, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import urljoin


def gn(q):
    return "https://news.google.com/rss/search?q=%s&hl=tr&gl=TR&ceid=TR:tr" % urllib.parse.quote_plus(q + " when:7d")


FEEDS = {
    "isletme": [
        ("Harvard Business Review (küresel)", "https://feeds.hbr.org/harvardbusiness"),
        ("Entrepreneur (küresel)", "https://www.entrepreneur.com/latest.rss"),
        ("Fast Company (küresel)", "https://www.fastcompany.com/latest/rss"),

        ("Inc. (küresel)", "https://www.inc.com/rss"),
        ("Business Insider (küresel)", "https://feeds.businessinsider.com/custom/all"),
        ("Forbes Business (küresel)", "https://www.forbes.com/business/feed/"),
        ("Webrazzi (Türkiye)", "https://webrazzi.com/feed/"),
        ("egirisim (Türkiye)", "https://egirisim.com/feed/"),
        ("Google Haberler – Girişimcilik (Türkiye)", gn("girişimcilik OR girişim yatırımı OR şirket satın alma")),
        ("Google Haberler – İşletme (Türkiye)", gn("işletme yönetimi OR halka arz OR şirket birleşme")),
    ],
    "lojistik": [
        ("FreightWaves (küresel)", "https://www.freightwaves.com/news/feed"),
        ("Supply Chain Dive (küresel)", "https://www.supplychaindive.com/feeds/news/"),
        ("Splash247 (küresel)", "https://splash247.com/feed/"),
        ("gCaptain (küresel)", "https://gcaptain.com/feed/"),
        ("The Loadstar (küresel)", "https://theloadstar.com/feed/"),
        ("Lojiport (Türkiye)", "https://www.lojiport.com/feed/"),
        ("Google Haberler – Lojistik (Türkiye)", gn("lojistik OR konteyner navlunu OR liman")),

        ("Google Haberler – Taşımacılık (Türkiye)", gn("tedarik zinciri OR karayolu taşımacılığı OR hava kargo")),
    ],
}

PER_SOURCE = 5
PER_CATEGORY = 80

# Yapay zekâ özetleyemediğinde kullanılacak yedek anahtar kelime etiketleri.
TAGS = {
    "isletme": [
        ("Birleşme ve satın almalar", ["merger", "acquisition", "acquire", "takeover", "buyout", "birleşme", "satın alma", "devralma"]),
        ("Girişimcilik ve girişim sermayesi", ["startup", "venture", "funding round", "seed round", "series a", "girişim", "yatırım turu", "melek yatırımcı", "halka arz"]),
        ("Dijital dönüşüm ve yapay zekâ", ["artificial intelligence", "digital transformation", "automation", "yapay zeka", "yapay zekâ", "dijital dönüşüm", "otomasyon"]),
        ("Sürdürülebilirlik ve ESG", ["esg", "sustainab", "carbon", "climate", "emission", "sürdürülebilir", "karbon", "iklim"]),
        ("Pazarlama ve marka yönetimi", ["marketing", "brand", "advertis", "pazarlama", "marka", "reklam"]),
        ("İnsan kaynakları ve liderlik", ["employee", "hiring", "layoff", "leadership", "workplace", "çalışan", "işe alım", "işten çıkar", "liderlik"]),

        ("İşletme finansmanı ve yatırım kararları", ["capital", "investment", "financing", "earnings", "dividend", "sermaye", "yatırım", "temettü", "finansman"]),
        ("Maliyet analizi ve başabaş noktası", ["cost", "profit margin", "pricing", "break-even", "maliyet", "kâr marjı", "fiyatlama"]),
        ("Stratejik yönetim ve rekabet", ["strategy", "competitive", "competition", "market share", "strateji", "rekabet", "rakip"]),
    ],
    "lojistik": [
        ("Havayolu kargo", ["air cargo", "air freight", "hava kargo", "havayolu kargo"]),
        ("Soğuk zincir ve özel yük", ["cold chain", "refrigerated", "reefer", "dangerous goods", "soğuk zincir"]),
        ("Son kilometre ve e-ticaret lojistiği", ["last mile", "last-mile", "courier", "e-commerce", "son kilometre", "kurye", "teslimat", "e-ticaret"]),
        ("Deniz taşımacılığı ve konteyner navlunu", ["container", "freight rate", "ocean", "shipping line", "vessel", "red sea", "suez", "konteyner", "navlun", "gemi"]),
        ("Liman, terminal ve gümrük operasyonları", ["port ", "terminal", "customs", "congestion", "liman", "gümrük"]),
        ("Karayolu ve demiryolu taşımacılığı", ["truck", "rail", "road freight", "tır ", "kamyon", "demiryolu", "karayolu"]),
        ("Depolama ve stok yönetimi", ["warehouse", "inventory", "fulfillment", "depo", "stok"]),
        ("Lojistikte dijitalleşme ve otomasyon", ["tms", "wms", "robot", "blockchain", "digitaliz", "otomasyon", "dijital"]),
        ("Tedarik zinciri yönetimi ve dayanıklılık", ["supply chain", "resilience", "disruption", "tedarik zinciri"]),
    ],
}


ESKI = datetime(2000, 1, 1, tzinfo=timezone.utc)


def local(t):
    return t.split("}")[-1]


def child(el, *names):
    for c in el:
        if local(c.tag) in names:
            return c
    return None


def utc(d):

    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)


def parse_date(text):
    text = " ".join((text or "").split())
    if not text:
        return ESKI
    try:
        return utc(parsedate_to_datetime(text))
    except Exception:
        pass
    try:
        return utc(datetime.fromisoformat(text.replace("Z", "+00:00")))
    except Exception:
        print("TARİH OKUNAMADI:", repr(text))
        return ESKI



def clean(text):
    text = re.sub(r"<[^>]+>", " ", text or "")
    text = re.sub(r"\s+", " ", text).strip()
    return text[:230] + ("…" if len(text) > 230 else "")


def read_feed(source, url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 ticaret-radari"})
    root = ET.fromstring(urllib.request.urlopen(req, timeout=25).read())
    items = []
    for el in root.iter():
        if local(el.tag) not in ("item", "entry"):
            continue
        title = child(el, "title")

        link = child(el, "link")
        desc = child(el, "description", "summary")
        when = child(el, "pubDate", "published", "updated", "date")
        href = ((link.get("href") or link.text) if link is not None else "") or ""
        if title is None or not href.strip():
            continue
        items.append({
            "title": clean(title.text), "link": urljoin(url, href.strip()), "source": source,
            "summary": clean(desc.text if desc is not None else ""),
            "date": parse_date(when.text if when is not None else "").isoformat(),
        })
    items.sort(key=lambda n: n["date"], reverse=True)
    return items[:PER_SOURCE]


def tag_for(kategori, item):

    text = (item["title"] + " " + item["summary"]).lower()
    for ad, words in TAGS[kategori]:
        if any(w in text for w in words):
            return "Terim: " + ad
    return ""


try:
    with open("site/news.json", encoding="utf-8") as f:
        veri = json.load(f)
except Exception as e:
    print("site/news.json okunamadı, atlandı:", e)
    raise SystemExit(0)

for kategori, feeds in FEEDS.items():
    haberler = []

    for source, url in feeds:
        try:
            got = read_feed(source, url)
            haberler += got
            print("OK  ", len(got), source)
        except Exception as e:
            print("HATA", source, "->", e)
    haberler.sort(key=lambda n: n["date"], reverse=True)
    haberler = haberler[:PER_CATEGORY]
    for h in haberler:
        h["tag"] = tag_for(kategori, h)
    veri["categories"][kategori] = haberler

with open("site/news.json", "w", encoding="utf-8") as f:
    json.dump(veri, f, ensure_ascii=False, indent=1)
print("Ek alanlar yazıldı")
