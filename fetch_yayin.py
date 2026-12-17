import json, re, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from urllib.parse import urljoin


def gne(q):
    return "https://news.google.com/rss/search?q=%s&hl=en-US&gl=US&ceid=US:en" % urllib.parse.quote_plus(q + " when:14d")


TCMB = "https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB+TR/Bottom+Menu/Diger/RSS/"
# Her kaynak için adresler sırayla denenir, ilk çalışan kullanılır.
BLOG = [
    ("TCMB – Yayınlar (Türkiye, resmi)", [TCMB + "Yayinlar"]),
    ("TCMB – Basın Duyuruları (Türkiye, resmi)", [TCMB + "Basin+Duyurulari"]),

    ("TCMB – Başkan'ın Konuşmaları (Türkiye, resmi)", [TCMB + "Baskanin+Konusmalari"]),
    ("TCMB – PPK Kararları (Türkiye, resmi)", [TCMB + "PPK+Kararlari"]),
    ("ECB Blog (Avrupa, resmi)", ["https://www.ecb.europa.eu/rss/blog.html"]),
    ("FEDS Notes (ABD, resmi)", ["https://www.federalreserve.gov/feeds/feds_notes.xml"]),
    ("BIS Araştırma Makaleleri (küresel, resmi)", ["https://www.bis.org/doclist/bis_fsi_publs.rss"]),
    ("BIS Yönetim Konuşmaları (küresel, resmi)", ["https://www.bis.org/doclist/mgmtspeeches.rss"]),
    ("BIS Papers (küresel, resmi)", ["https://www.bis.org/doclist/bispapers.rss"]),
    ("IMF Blog (küresel, resmi)", ["https://www.imf.org/en/Blogs/rss?language=eng", gne("site:imf.org blog")]),
    ("Dünya Bankası Blogları (küresel, resmi)", ["https://blogs.worldbank.org/en/rss", gne("site:blogs.worldbank.org")]),
]
ALANLAR = [
    ("Uluslararası ticaret", "international trade export", "ihracat dış ticaret"),
    ("İşletme ve girişimcilik", "business management entrepreneurship", "işletme yönetimi girişimcilik"),
    ("Lojistik ve tedarik zinciri", "logistics supply chain", "lojistik tedarik zinciri"),
    ("Veri analizi ve yapay zekâ", "data analytics machine learning", "veri analizi yapay zeka"),
    ("Siber güvenlik", "cybersecurity", "siber güvenlik"),

    ("Para politikası ve finans", "monetary policy inflation finance", "para politikası enflasyon finans"),
]
BLOG_TAGS = [
    ("Para politikası ve faiz", ["politika faiz", "ppk", "para politikası", "monetary policy", "interest rate", "faiz"]),
    ("Enflasyon ve fiyatlar", ["enflasyon", "inflation", "fiyat"]),
    ("Finansal istikrar ve bankacılık", ["finansal istikrar", "financial stability", "banka", "bank", "kredi"]),
    ("Döviz kuru ve rezervler", ["kur", "rezerv", "exchange rate", "reserves", "döviz"]),
    ("Dış ticaret ve cari işlemler", ["cari", "ödemeler dengesi", "dış ticaret", "current account", "trade"]),
    ("Büyüme ve iktisadi faaliyet", ["büyüme", "growth", "gsyh", "gdp", "iktisadi faaliyet"]),
    ("Ödeme sistemleri ve dijital para", ["ödeme", "payment", "dijital", "digital euro", "cbdc", "stablecoin"]),
    ("Kalkınma ve yoksulluk", ["poverty", "development", "inequality", "jobs", "education", "yoksulluk", "kalkınma"]),
    ("İklim ve enerji", ["climate", "energy", "carbon", "emission", "iklim", "enerji"]),
    ("Kamu maliyesi ve borç", ["fiscal", "public debt", "debt", "tax", "public finance", "borç", "bütçe", "vergi"]),
]
BASLANGIC = (datetime.now(timezone.utc) - timedelta(days=550)).strftime("%Y-%m-%d")
TR_AYLAR = {"oca": 1, "şub": 2, "mar": 3, "nis": 4, "may": 5, "haz": 6, "tem": 7, "ağu": 8, "eyl": 9, "eki": 10, "kas": 11, "ara": 12}

ESKI = datetime(2000, 1, 1, tzinfo=timezone.utc)


def clean(text, n=230):
    text = re.sub(r"<[^>]+>", " ", text or "")
    text = re.sub(r"\s+", " ", text).strip()
    return text[:n] + ("…" if len(text) > n else "")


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
            return datetime(int(m.group(3)), int(m.group(2)), int(m.group(1)), int(m.group(4) or 0), int(m.group(5) or 0), tzinfo=timezone.utc)
        except ValueError:
            pass
    m = re.search(r"(\d{1,2})\s+([a-zçğıöşü]{3,})\s+(\d{4})(?:\D+(\d{1,2}):(\d{2}))?", low)
    if m and m.group(2)[:3] in TR_AYLAR:
        return datetime(int(m.group(3)), TR_AYLAR[m.group(2)[:3]], int(m.group(1)), int(m.group(4) or 0), int(m.group(5) or 0), tzinfo=timezone.utc)
    try:
        return utc(parsedate_to_datetime(text))
    except Exception:
        pass
    try:

        return utc(datetime.fromisoformat(text.replace("Z", "+00:00")))
    except Exception:
        print("TARİH OKUNAMADI:", repr(text))
        return ESKI


def local(t):
    return t.split("}")[-1]


def child(el, *names):
    for c in el:
        if local(c.tag) in names:
            return c
    return None



def read_feed(source, url, n=8):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 ticaret-radari"})
    root = ET.fromstring(urllib.request.urlopen(req, timeout=25).read())
    items = []
    for el in root.iter():
        if local(el.tag) not in ("item", "entry"):
            continue
        title, link = child(el, "title"), child(el, "link")
        desc, when = child(el, "description", "summary"), child(el, "pubDate", "published", "updated", "date")
        href = ((link.get("href") or link.text) if link is not None else "") or ""
        if title is None or not href.strip():
            continue
        items.append({"title": clean(title.text), "link": urljoin(url, href.strip()), "source": source,
                      "summary": clean(desc.text if desc is not None else ""),
                      "date": parse_date(when.text if when is not None else "").isoformat()})

    items.sort(key=lambda x: x["date"], reverse=True)
    return items[:n]


def read_first(source, urls):
    son = None
    for u in urls:
        try:
            got = read_feed(source, u)
            if got:
                print("OK  ", len(got), source, "<-", u[:70])
                return got
            print("BOŞ ", source, "<-", u[:70])
        except Exception as e:
            son = e
            print("HATA", source, "<-", u[:70], "->", e)

    if son:
        print("VAZGEÇİLDİ", source)
    return []


def blog_tag(item):
    text = (item["title"] + " " + item["summary"]).lower()
    for ad, words in BLOG_TAGS:
        if any(w in text for w in words):
            return "Terim: " + ad
    return ""


def openalex(q, dil, alan):
    params = urllib.parse.urlencode({
        "search": q,

        "filter": "language:%s,type:article,has_abstract:true,from_publication_date:%s" % (dil, BASLANGIC),
        "per-page": 8,
        "select": "doi,title,publication_date,language,authorships,primary_location,biblio,abstract_inverted_index",
    })
    req = urllib.request.Request("https://api.openalex.org/works?" + params, headers={"User-Agent": "ticaret-radari (ogrenci projesi)"})
    veri = json.loads(urllib.request.urlopen(req, timeout=30).read())
    out = []
    for w in veri.get("results", []):
        inv = w.get("abstract_inverted_index") or {}
        pos = sorted((p, k) for k, ps in inv.items() for p in ps)
        ozet = clean(" ".join(k for _, k in pos), 600)
        loc = w.get("primary_location") or {}
        link = loc.get("landing_page_url") or w.get("doi")
        if not link or not w.get("title"):
            continue
        kaynak = ((loc.get("source") or {}).get("display_name")) or "Makale"

        yazar = [a["author"]["display_name"] for a in (w.get("authorships") or []) if a.get("author")]
        out.append({"title": clean(w["title"]), "link": link, "source": kaynak, "summary": ozet,
                    "date": (w.get("publication_date") or "2000-01-01") + "T00:00:00+00:00", "dil": dil,
                    "yazar": ", ".join(yazar[:3]) + (" ve ark." if len(yazar) > 3 else ""),
                    "yazarlar": yazar[:100], "doi": w.get("doi") or "", "kunye": w.get("biblio") or {},
                    "tag": "Terim: " + alan, "tag_sabit": "Terim: " + alan})
    return out


try:
    with open("site/news.json", encoding="utf-8") as f:
        veri = json.load(f)
except Exception as e:
    print("site/news.json okunamadı, atlandı:", e)
    raise SystemExit(0)

blog = []

for source, urls in BLOG:
    blog += read_first(source, urls)
blog.sort(key=lambda n: n["date"], reverse=True)
for b in blog:
    b["tag"] = blog_tag(b)
    b["tag_sabit"] = b["tag"]
veri["categories"]["blog"] = blog[:90]

makale, gorulen = [], set()
for alan, en, tr in ALANLAR:
    for dil, q in (("en", en), ("tr", tr)):
        try:
            for m in openalex(q, dil, alan):
                if m["link"] not in gorulen:
                    gorulen.add(m["link"])
                    makale.append(m)

            print("OK  ", alan, dil)
        except Exception as e:
            print("HATA", alan, dil, "->", e)
makale.sort(key=lambda n: n["date"], reverse=True)
veri["categories"]["makale"] = makale[:100]

with open("site/news.json", "w", encoding="utf-8") as f:
    json.dump(veri, f, ensure_ascii=False, indent=1)
print("Makale ve blog yazıldı:", len(makale), len(blog))
