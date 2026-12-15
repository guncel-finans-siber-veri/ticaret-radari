import json, os, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

ONCEKI = "https://guncel-finans-siber-veri.github.io/ticaret-radari/piyasa.json"
CIKTI = "site/piyasa.json"

GRUPLAR = [
    ("Endeksler", [("XU100.IS", "BIST 100", "puan"), ("XU030.IS", "BIST 30", "puan"), ("^GSPC", "S&P 500", "puan"),
                   ("^IXIC", "Nasdaq", "puan"), ("^GDAXI", "DAX", "puan"), ("^N225", "Nikkei 225", "puan")]),
    ("Hisseler", [("THYAO.IS", "THY", "TL"), ("GARAN.IS", "Garanti BBVA", "TL"), ("AKBNK.IS", "Akbank", "TL"),
                  ("ASELS.IS", "Aselsan", "TL"), ("EREGL.IS", "Erdemir", "TL"), ("BIMAS.IS", "BİM", "TL"),
                  ("KCHOL.IS", "Koç Holding", "TL"), ("TUPRS.IS", "Tüpraş", "TL")]),
    ("Döviz", [("TRY=X", "USD/TL", "TL"), ("EURTRY=X", "EUR/TL", "TL"), ("GBPTRY=X", "GBP/TL", "TL"),
               ("EURUSD=X", "EUR/USD", "USD")]),
    ("Altın ve emtia", [("GC=F", "Ons altın", "USD"), ("GRAM", "Gram altın", "TL"),
                        ("SI=F", "Gümüş (ons)", "USD"), ("BZ=F", "Brent petrol", "USD")]),
    ("Kripto ve faiz", [("BTC-USD", "Bitcoin", "USD"), ("ETH-USD", "Ethereum", "USD"),
                        ("^TNX", "ABD 10 yıllık tahvil faizi", "%")]),
]


def yahoo(sembol):
    url = "https://query1.finance.yahoo.com/v8/finance/chart/%s?range=6mo&interval=1d" % urllib.parse.quote(sembol)
    istek = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    son = None
    for _ in range(2):
        try:
            with urllib.request.urlopen(istek, timeout=25) as r:
                veri = json.loads(r.read())
            s = veri["chart"]["result"][0]
            gun = {}
            for t, c in zip(s["timestamp"], s["indicators"]["quote"][0]["close"]):
                if c is not None:
                    gun[datetime.fromtimestamp(t, timezone.utc).strftime("%Y-%m-%d")] = c
            if not gun:
                raise ValueError("veri boş")
            return gun, s["meta"].get("regularMarketPrice")
        except Exception as e:
            son = e
            time.sleep(3)
    raise son


def varlik(kod, ad, birim, gun, fiyat):
    tarihler = sorted(gun)
    kap = [round(gun[d], 4) for d in tarihler]
    son = fiyat if fiyat is not None else kap[-1]
    onc = kap[-2] if len(kap) > 1 else None
    return {"kod": kod, "ad": ad, "birim": birim, "fiyat": round(son, 4), "onceki": onc,
            "degisim": round((son / onc - 1) * 100, 2) if onc else None,
            "tarihler": tarihler, "kapanis": kap, "eski": False}


def tcmb():
    with urllib.request.urlopen(urllib.request.Request("https://www.tcmb.gov.tr/kurlar/today.xml",
                                headers={"User-Agent": "Mozilla/5.0"}), timeout=25) as r:
        kok = ET.fromstring(r.read())
    kurlar = []
    for c in kok.findall("Currency"):
        if c.get("Kod") in ("USD", "EUR", "GBP", "CHF"):
            kurlar.append({"kod": c.get("Kod"), "alis": float(c.findtext("ForexBuying")),
                           "satis": float(c.findtext("ForexSelling"))})
    return {"tarih": kok.get("Tarih"), "kurlar": kurlar}


onceki = {}
try:
    with urllib.request.urlopen(ONCEKI, timeout=20) as r:
        for g in json.load(r)["gruplar"]:
            for v in g["varliklar"]:
                onceki[v["kod"]] = v
except Exception as e:
    print("Önceki piyasa dosyası okunamadı:", e)

seriler, fiyatlar, sonuc = {}, {}, []
for grup, liste in GRUPLAR:
    varliklar = []
    for kod, ad, birim in liste:
        if kod == "GRAM":
            continue
        try:
            gun, fiyat = yahoo(kod)
            seriler[kod], fiyatlar[kod] = gun, fiyat
            varliklar.append(varlik(kod, ad, birim, gun, fiyat))
            print("OK  ", kod, ad)
        except Exception as e:
            print("HATA", kod, ad, "->", e)
            if kod in onceki:
                eski = dict(onceki[kod]); eski["eski"] = True
                varliklar.append(eski)
        time.sleep(0.6)
    sonuc.append({"ad": grup, "varliklar": varliklar})

# Gram altın (TL) = ons altın (USD) x USD/TL / 31,1035
try:
    gc, tr = seriler["GC=F"], seriler["TRY=X"]
    ortak = sorted(set(gc) & set(tr))
    gram = {d: gc[d] * tr[d] / 31.1035 for d in ortak}
    fiy = None
    if fiyatlar.get("GC=F") and fiyatlar.get("TRY=X"):
        fiy = fiyatlar["GC=F"] * fiyatlar["TRY=X"] / 31.1035
    g = varlik("GRAM", "Gram altın", "TL", gram, fiy)
    for grup in sonuc:
        if grup["ad"] == "Altın ve emtia":
            grup["varliklar"].insert(1, g)
    print("OK   GRAM altın")
except Exception as e:
    print("HATA GRAM altın ->", e)
    if "GRAM" in onceki:
        eski = dict(onceki["GRAM"]); eski["eski"] = True
        for grup in sonuc:
            if grup["ad"] == "Altın ve emtia":
                grup["varliklar"].insert(1, eski)

try:
    tc = tcmb()
    print("OK   TCMB kurları")
except Exception as e:
    print("HATA TCMB kurları ->", e)
    tc = None

os.makedirs("site", exist_ok=True)
with open(CIKTI, "w", encoding="utf-8") as f:
    json.dump({"updated": datetime.now(timezone.utc).isoformat(), "gruplar": sonuc, "tcmb": tc},
              f, ensure_ascii=False)
print("Piyasa dosyası yazıldı")
