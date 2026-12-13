import json, os, re, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

FEEDS = {
    "ticaret": [
        ("BBC Business", "https://feeds.bbci.co.uk/news/business/rss.xml"),
        ("WTO", "https://www.wto.org/library/rss/latest_news_e.xml"),
        ("CNBC", "https://www.cnbc.com/id/100003114/device/rss/rss.html"),
        ("The Economist", "https://www.economist.com/finance-and-economics/rss.xml"),
    ],
    "veri": [
        ("Towards Data Science", "https://towardsdatascience.com/feed"),
        ("KDnuggets", "https://www.kdnuggets.com/feed"),
        ("FlowingData", "https://flowingdata.com/feed"),
    ],
    "siber": [
        ("CISA", "https://www.cisa.gov/cybersecurity-advisories/all.xml"),
        ("BleepingComputer", "https://www.bleepingcomputer.com/feed/"),
        ("The Hacker News", "https://feeds.feedburner.com/TheHackersNews"),
        ("Krebs on Security", "https://krebsonsecurity.com/feed/"),
    ],
}

# Haberin hangi derse / terime bağlanacağını anahtar kelimeler belirler.
TAGS = {
    "ticaret": [
        ("Ders: İhracat-İthalat · Incoterms", ["shipping", "freight", "container", "suez", "red sea", "incoterm", "vessel"]),
        ("Ders: İhracat-İthalat · Ödeme yöntemleri", ["letter of credit", "trade finance", "swift", "payments"]),
        ("Ders: Uluslararası Ticaret Teorileri · Korumacılık", ["tariff", "duties", "protectionis", "sanction", "export control", "quota"]),
        ("Ders: Uluslararası Ticaret Teorileri · Ticaret akımları", ["trade deficit", "trade surplus", "exports", "imports", "trade data"]),
    ],
    "veri": [
        ("Terim: Zaman serisi", ["time series", "forecast"]),
        ("Terim: Regresyon", ["regression", "statistical", "statistics"]),
        ("Terim: Veri temizleme", ["data cleaning", "missing data", "clean data"]),
    ],
    "siber": [
        ("Terim: Fidye yazılımı", ["ransomware"]),
        ("Terim: Kimlik avı (phishing)", ["phishing"]),
        ("Terim: Tedarik zinciri saldırısı", ["supply chain", "supply-chain"]),
        ("Terim: Sıfırıncı gün (zero-day)", ["zero-day", "zero day"]),
        ("Terim: Zafiyet / CVE", ["vulnerability", "cve-"]),
        ("Terim: Yama (patch)", ["patch"]),
        ("Terim: Veri ihlali", ["breach", "data leak"]),
    ],
}


def local(tag):
    return tag.split("}")[-1]


def child(el, name):
    for c in el:
        if local(c.tag) == name:
            return c
    return None


def parse_date(text):
    try:
        return parsedate_to_datetime(text)
    except Exception:
        try:
            return datetime.fromisoformat(text.replace("Z", "+00:00"))
        except Exception:
            return datetime(2000, 1, 1, tzinfo=timezone.utc)


def clean(text):
    text = re.sub(r"<[^>]+>", " ", text or "")
    text = re.sub(r"\s+", " ", text).strip()
    return text[:230] + ("…" if len(text) > 230 else "")


def read_feed(source, url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 ticaret-radari"})
    data = urllib.request.urlopen(req, timeout=20).read()
    root = ET.fromstring(data)
    items = []
    for el in root.iter():
        if local(el.tag) not in ("item", "entry"):
            continue
        title = child(el, "title")
        link = child(el, "link")
        desc = child(el, "description") or child(el, "summary")
        when = child(el, "pubDate") or child(el, "published") or child(el, "updated")
        href = (link.get("href") or link.text) if link is not None else ""
        if title is None or not href:
            continue
        items.append({
            "title": clean(title.text),
            "link": href.strip(),
            "source": source,
            "summary": clean(desc.text if desc is not None else ""),
            "date": parse_date(when.text if when is not None else "").isoformat(),
        })
    return items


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
            news += read_feed(source, url)
            print("OK  ", source)
        except Exception as e:
            print("HATA", source, e)
    news.sort(key=lambda n: n["date"], reverse=True)
    news = news[:15]
    for n in news:
        n["tag"] = tag_for(category, n)
    out["categories"][category] = news

os.makedirs("site", exist_ok=True)
with open("site/news.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=1)

