import json, os, re, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import urljoin

TCMB = "https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB+TR/Bottom+Menu/Diger/RSS/"

FEEDS = {
    "ticaret": [
        ("TCMB – Basın Duyuruları (Türkiye, resmi)", TCMB + "Basin+Duyurulari"),
        ("TCMB – Başkan'ın Konuşmaları (Türkiye, resmi)", TCMB + "Baskanin+Konusmalari"),
        ("TCMB – Yayınlar (Türkiye, resmi)", TCMB + "Yayinlar"),
        ("Anadolu Ajansı – Ekonomi (Türkiye)", "https://www.aa.com.tr/tr/rss/default?cat=ekonomi"),
        ("Habertürk Ekonomi (Türkiye)", "https://www.haberturk.com/rss/ekonomi.xml"),
        ("Bloomberg HT (Türkiye)", "https://www.bloomberght.com/rss"),

        ("ECB (Avrupa, resmi)", "https://www.ecb.europa.eu/rss/press.html"),
        ("Federal Reserve (ABD, resmi)", "https://www.federalreserve.gov/feeds/press_all.xml"),
        ("WTO (küresel, resmi)", "https://www.wto.org/library/rss/latest_news_e.xml"),
        ("BBC Business (küresel)", "https://feeds.bbci.co.uk/news/business/rss.xml"),
        ("CNBC (küresel)", "https://www.cnbc.com/id/100003114/device/rss/rss.html"),
        ("The Economist (küresel)", "https://www.economist.com/finance-and-economics/rss.xml"),
        ("The Guardian Business (küresel)", "https://www.theguardian.com/business/rss"),
        ("Wall Street Journal (küresel)", "https://feeds.content.dowjones.io/public/rss/socialeconomyfeed"),
        ("Financial Times (küresel)", "https://www.ft.com/global-economy?format=rss"),
        ("Bloomberg Economics (küresel)", "https://www.bloomberg.com/feeds/economics/news.rss"),
    ],
    "veri": [
        ("Towards Data Science (küresel)", "https://towardsdatascience.com/feed"),
        ("KDnuggets (küresel)", "https://www.kdnuggets.com/feed"),
        ("FlowingData (küresel)", "https://flowingdata.com/feed"),
        ("Webrazzi (Türkiye)", "https://webrazzi.com/feed/"),

        ("TCMB – Yayınlar (Türkiye, resmi)", TCMB + "Yayinlar"),
        ("TCMB – Veriler (Türkiye, resmi)", TCMB + "Veriler"),
    ],
    "siber": [
        ("Google Haberler – Siber güvenlik (Türkiye)", "https://news.google.com/rss/search?q=siber+g%C3%BCvenlik+when:7d&hl=tr&gl=TR&ceid=TR:tr"),
        ("Google Haberler – Siber saldırı (Türkiye)", "https://news.google.com/rss/search?q=siber+sald%C4%B1r%C4%B1+when:7d&hl=tr&gl=TR&ceid=TR:tr"),
        ("ÇözümPark (Türkiye)", "https://www.cozumpark.com/feed/"),
        ("CISA (ABD, resmi)", "https://www.cisa.gov/cybersecurity-advisories/all.xml"),
        ("NCSC (İngiltere, resmi)", "https://www.ncsc.gov.uk/api/1/services/v1/all-rss-feed.xml"),
        ("BleepingComputer (küresel)", "https://www.bleepingcomputer.com/feed/"),
        ("The Hacker News (küresel)", "https://feeds.feedburner.com/TheHackersNews"),
        ("Krebs on Security (küresel)", "https://krebsonsecurity.com/feed/"),
    ],
}

PER_SOURCE = 5

PER_CATEGORY = 120

TAGS = {
    "ticaret": [
        ("Ders: İhracat-İthalat · Incoterms", ["shipping", "freight", "container", "suez", "red sea", "incoterm", "vessel", "navlun", "konteyner", "lojistik"]),
        ("Ders: İhracat-İthalat · Ödeme yöntemleri", ["letter of credit", "trade finance", "swift", "payments", "akreditif", "ödeme sistem"]),
        ("Ders: Uluslararası Ticaret Teorileri · Korumacılık", ["tariff", "duties", "protectionis", "sanction", "export control", "quota", "gümrük vergi", "tarife", "yaptırım", "kota"]),
        ("Ders: Uluslararası Ticaret Teorileri · Ticaret akımları", ["trade deficit", "trade surplus", "exports", "imports", "trade data", "hracat", "thalat", "dış ticaret", "cari açık", "ödemeler dengesi"]),
        ("Ders: Ticaret Hukuku · Sözleşme ve mevzuat", ["contract", "regulation", "legislation", "lawsuit", "court", "bankruptcy", "sözleşme", "mevzuat", "kanun", "mahkeme", "iflas", "konkordato", "yönetmelik"]),
    ],
    "veri": [
        ("Terim: Zaman serisi", ["time series", "forecast", "zaman serisi", "tahmin"]),
        ("Terim: Regresyon", ["regression", "statistical", "statistics", "regresyon", "istatistik"]),
        ("Terim: Veri temizleme", ["data cleaning", "missing data", "clean data", "veri temizle"]),
    ],
    "siber": [

        ("Terim: Fidye yazılımı", ["ransomware", "fidye"]),
        ("Terim: Kimlik avı (phishing)", ["phishing", "kimlik avı", "oltalama"]),
        ("Terim: Tedarik zinciri saldırısı", ["supply chain", "supply-chain", "tedarik zinciri"]),
        ("Terim: Sıfırıncı gün (zero-day)", ["zero-day", "zero day"]),
        ("Terim: Zafiyet / CVE", ["vulnerability", "cve-", "zafiyet", "güvenlik açığı"]),
        ("Terim: Yama (patch)", ["patch", "yama"]),
        ("Terim: Veri ihlali", ["breach", "data leak", "veri ihlal", "veri sızıntı"]),
    ],
}

TR_AYLAR = {"oca": 1, "şub": 2, "mar": 3, "nis": 4, "may": 5, "haz": 6,
            "tem": 7, "ağu": 8, "eyl": 9, "eki": 10, "kas": 11, "ara": 12}
EN_AYLAR = {"jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
            "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12}
ESKI = datetime(2000, 1, 1, tzinfo=timezone.utc)



def local(tag):
    return tag.split("}")[-1]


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
    low = text.lower()
    m = re.search(r"(\d{1,2})[./](\d{1,2})[./](\d{4})(?:\D+(\d{1,2}):(\d{2}))?", text)
    if m:
        try:
            return datetime(int(m.group(3)), int(m.group(2)), int(m.group(1)),
                            int(m.group(4) or 0), int(m.group(5) or 0), tzinfo=timezone.utc)
        except ValueError:
            pass
    m = re.search(r"(\d{1,2})\s+([a-zçğıöşü]{3,})\s+(\d{4})(?:\D+(\d{1,2}):(\d{2}))?", low)
    if m and m.group(2)[:3] in TR_AYLAR:
        return datetime(int(m.group(3)), TR_AYLAR[m.group(2)[:3]], int(m.group(1)),
                        int(m.group(4) or 0), int(m.group(5) or 0), tzinfo=timezone.utc)

    m = re.search(r"([a-z]{3})[a-z]*\s+(\d{1,2}),\s+(\d{4})(?:,\s+(\d{1,2}):(\d{2}):\d{2}\s+(am|pm))?", low)
    if m and m.group(1) in EN_AYLAR:
        hour = int(m.group(4) or 0) % 12 + (12 if m.group(6) == "pm" else 0)
        return datetime(int(m.group(3)), EN_AYLAR[m.group(1)], int(m.group(2)),
                        hour, int(m.group(5) or 0), tzinfo=timezone.utc)
    try:
        return utc(parsedate_to_datetime(text))
    except Exception:
        pass
    try:
        return utc(datetime.fromisoformat(text.replace("Z", "+00:00")))
    except Exception:
        pass
    print("TARİH OKUNAMADI:", repr(text))
    return ESKI



def clean(text):
    text = re.sub(r"<[^>]+>", " ", text or "")
    text = re.sub(r"\s+", " ", text).strip()
    return text[:230] + ("…" if len(text) > 230 else "")


def read_feed(source, url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 ticaret-radari"})
    data = urllib.request.urlopen(req, timeout=25).read()
    root = ET.fromstring(data)
    items = []
    for el in root.iter():
        if local(el.tag) not in ("item", "entry"):
            continue
        title = child(el, "title")

        link = child(el, "link")
        desc = child(el, "description", "summary")
        when = child(el, "pubDate", "published", "updated", "date", "pubdate")
        href = ((link.get("href") or link.text) if link is not None else "") or ""
        if title is None or not href.strip():
            continue
        items.append({
            "title": clean(title.text),
            "link": urljoin(url, href.strip()),
            "source": source,
            "summary": clean(desc.text if desc is not None else ""),
            "date": parse_date(when.text if when is not None else "").isoformat(),
        })
    items.sort(key=lambda n: n["date"], reverse=True)
    return items[:PER_SOURCE]



def tag_for(category, item):
    text = (item["title"] + " " + item["summary"]).lower()
    for label, words in TAGS[category]:
        if any(w in text for w in words):
            return label
    return ""


out = {"updated": datetime.now(timezone.utc).isoformat(), "categories": {}}
for category, feeds in FEEDS.items():
    news = []
    for source, url in feeds:
        try:
            got = read_feed(source, url)
            news += got

            print("OK  ", len(got), source)
        except Exception as e:
            print("HATA", source, "->", e)
    news.sort(key=lambda n: n["date"], reverse=True)
    news = news[:PER_CATEGORY]
    for n in news:
        n["tag"] = tag_for(category, n)
    out["categories"][category] = news

os.makedirs("site", exist_ok=True)
with open("site/news.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
