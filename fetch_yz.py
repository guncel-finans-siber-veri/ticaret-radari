import json, re, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from urllib.parse import urljoin


def gn(q):
    return "https://news.google.com/rss/search?q=%s&hl=tr&gl=TR&ceid=TR:tr" % urllib.parse.quote_plus(q + " when:7d")


# (kaynak adı, adres, yalnızca yapay zekâyla ilgili olanları al)
HABER = [
    ("MIT Technology Review (küresel)", "https://www.technologyreview.com/topic/artificial-intelligence/feed", False),
    ("The Verge – Yapay zekâ (küresel)", "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", False),
    ("TechCrunch – Yapay zekâ (küresel)", "https://techcrunch.com/category/artificial-intelligence/feed/", False),
    ("MIT News – Yapay zekâ (küresel)", "https://news.mit.edu/rss/topic/artificial-intelligence2", False),
    ("The Decoder (küresel)", "https://the-decoder.com/feed/", False),
    ("VentureBeat – Yapay zekâ (küresel)", "https://venturebeat.com/category/ai/feed/", False),
    ("Webrazzi (Türkiye)", "https://webrazzi.com/feed/", True),
    ("Google Haberler – Yapay zekâ (Türkiye)", gn("yapay zeka"), False),
    ("Google Haberler – Yapay zekâ yatırım ve düzenleme (Türkiye)", gn("yapay zeka düzenleme OR yapay zeka yatırım OR yapay zeka yasası"), False),
]
BLOG = [
    ("OpenAI (küresel, resmi)", "https://openai.com/news/rss.xml", False),
    ("Google DeepMind (küresel, resmi)", "https://deepmind.google/blog/rss.xml", False),
    ("Google Research (küresel, resmi)", "https://research.google/blog/rss/", False),
    ("Google AI (küresel, resmi)", "https://blog.google/innovation-and-ai/technology/ai/rss/", False),
    ("Hugging Face (küresel, resmi)", "https://huggingface.co/blog/feed.xml", False),
    ("Mistral AI (küresel, resmi)", "https://mistral.ai/news/rss", False),
]
KONULAR = [
    ("Büyük dil modelleri ve üretken yapay zekâ", "large language models generative AI", "büyük dil modelleri üretken yapay zeka",
     ["language model", "llm", "gpt", "chatgpt", "gemini", "generative", "üretken", "dil modeli"]),
    ("Yapay zekâ ajanları ve otomasyon", "AI agents autonomous agents", "yapay zeka ajanları otomasyon",
     ["agent", "ajan", "agentic", "otomasyon", "automation"]),
    ("Yapay zekâ düzenlemeleri ve etik", "AI regulation ethics governance", "yapay zeka düzenleme etik",
     ["regulation", "ethic", "copyright", "ai act", "düzenleme", "yasa", "etik", "telif"]),
    ("Yapay zekâ güvenliği ve hizalama", "AI safety alignment", "yapay zeka güvenliği",
     ["safety", "alignment", "red team", "güvenlik", "hizalama"]),
    ("Yapay zekâ çipleri ve altyapı", "AI accelerators GPU data center", "yapay zeka donanım işlemci",
     ["chip", "gpu", "nvidia", "data center", "tpu", "çip", "veri merkezi"]),
    ("Makine öğrenmesi yöntemleri", "machine learning deep learning methods", "makine öğrenmesi derin öğrenme",
     ["machine learning", "deep learning", "neural", "makine öğren", "derin öğren"]),
    ("Bilgisayarlı görü ve robotik", "computer vision robotics", "bilgisayarlı görü robotik",
     ["vision", "robot", "autonomous", "görü", "robotik", "otonom"]),
    ("Yapay zekâ ve iş dünyası", "artificial intelligence business adoption productivity", "yapay zeka işletme verimlilik",
     ["enterprise", "business", "productivity", "workforce", "işletme", "iş dünyası", "verimlilik"]),
    ("Yapay zekâ ve finans", "artificial intelligence finance banking", "yapay zeka finans bankacılık",
     ["finance", "bank", "fintech", "trading", "finans", "banka"]),
    ("Açık kaynak modeller", "open source language models", "açık kaynak dil modelleri",
     ["open source", "open-source", "open-weight", "açık kaynak", "hugging face", "llama", "mistral"]),
]
FILTRE = re.compile(r"yapay zek|\bai\b|\bllm\b|gpt|openai|gemini|dil model", re.I)
BASLANGIC = (datetime.now(timezone.utc) - timedelta(days=550)).strftime("%Y-%m-%d")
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


def read_feed(source, url, filtre, n=6):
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
        it = {"title": clean(title.text), "link": urljoin(url, href.strip()), "source": source,
              "summary": clean(desc.text if desc is not None else ""),
              "date": parse_date(when.text if when is not None else "").isoformat()}
        if filtre and not FILTRE.search(it["title"] + " " + it["summary"]):
            continue
        items.append(it)
    items.sort(key=lambda x: x["date"], reverse=True)
    return items[:n]


def tag_for(item):
    text = (item["title"] + " " + item["summary"]).lower()
    for ad, _, _, words in KONULAR:
        if any(w in text for w in words):
            return "Terim: " + ad
    return ""


def topla(kaynaklar):
    out = []
    for source, url, filtre in kaynaklar:
        try:
            got = read_feed(source, url, filtre)
            out += got
            print("OK  ", len(got), source)
        except Exception as e:
            print("HATA", source, "->", e)
    out.sort(key=lambda n: n["date"], reverse=True)
    for h in out:
        h["tag"] = tag_for(h)
        h["tag_sabit"] = h["tag"]
    return out


def openalex(q, dil, konu):
    params = urllib.parse.urlencode({
        "search": q,
        "filter": "language:%s,type:article,has_abstract:true,from_publication_date:%s" % (dil, BASLANGIC),
        "per-page": 6,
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
                    "tag": "Terim: " + konu, "tag_sabit": "Terim: " + konu})
    return out


try:
    with open("site/news.json", encoding="utf-8") as f:
        veri = json.load(f)
except Exception as e:
    print("site/news.json okunamadı, atlandı:", e)
    raise SystemExit(0)

veri["categories"]["yz"] = topla(HABER)[:90]
veri["categories"]["yz_blog"] = topla(BLOG)[:60]

makale, gorulen = [], set()
for konu, en, tr, _ in KONULAR:
    for dil, q in (("en", en), ("tr", tr)):
        try:
            for m in openalex(q, dil, konu):
                if m["link"] not in gorulen:
                    gorulen.add(m["link"])
                    makale.append(m)
            print("OK  ", konu, dil)
        except Exception as e:
            print("HATA", konu, dil, "->", e)
makale.sort(key=lambda n: n["date"], reverse=True)
veri["categories"]["yz_makale"] = makale[:100]

with open("site/news.json", "w", encoding="utf-8") as f:
    json.dump(veri, f, ensure_ascii=False, indent=1)
print("Yapay zekâ bölümü yazıldı")
