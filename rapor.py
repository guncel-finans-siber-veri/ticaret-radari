import json, os, re, time, urllib.request, urllib.error
from datetime import datetime, timezone, timedelta

HABER = "site/news.json"
PIYASA = "site/piyasa.json"
CIKTI = "site/rapor.json"
ONCEKI = "https://guncel-finans-siber-veri.github.io/ticaret-radari/rapor.json"
ANAHTAR = os.environ.get("GEMINI_API_KEY", "")
MODELLER = ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.5-flash", "gemini-2.5-flash-lite"]
BOLUMLER = [
    ("ticaret", "Ticaret ve finans", "haber"), ("veri", "Veri analizi", "haber"), ("siber", "Siber güvenlik", "haber"),
    ("isletme", "İşletme", "haber"), ("lojistik", "Lojistik", "haber"), ("yz", "Yapay zekâ haberleri", "haber"),
    ("blog", "Merkez bankası ve kurum analizleri", "haber"), ("yz_blog", "Yapay zekâ blogları", "haber"),
    ("makale", "Makaleler", "makale"), ("yz_makale", "Yapay zekâ makaleleri", "makale"),
]
AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]

SISTEM = (
    "Sen bir üniversite öğrencisi için haftalık rapor hazırlayan bir editörsün. Yalnızca verilen kayıtlara dayan; "
    "bilgi, sayı, tarih ya da isim uydurma, kayıtlarda olmayanı ekleme. Yanıtın yalnızca şu biçimde bir JSON nesnesi olsun: "
    '{"ozet":"3-5 cümlelik Türkçe özet: bu dönemde ne oldu",'
    '"gelismeler":[{"metin":"tek cümlelik gelişme","kaynak_no":[0,2]}],'
    '"dikkat":"öğrenci ya da analist için hangi kavram ve gelişmelerin önemli olduğunu anlatan 1-2 cümle"}. '
    "gelismeler 3 ile 5 madde olsun. kaynak_no yalnızca verilen kayıt numaralarından oluşsun."
)
simdi = datetime.now(timezone.utc)
bugun = simdi.strftime("%Y-%m-%d")
durum = {"modeller": list(MODELLER), "dur": False}


def tarih(s):
    try:
        d = datetime.fromisoformat((s or "").replace("Z", "+00:00"))

        return d if d.tzinfo else d.replace(tzinfo=timezone.utc)
    except Exception:
        return None


def gun_adi(d):
    return "%d %s %d" % (d.day, AYLAR[d.month - 1], d.year)


def konu_adi(t):
    return t.split(" · ")[-1] if " · " in t else t.replace("Terim: ", "")


def sor(model, istem):
    url = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent" % model
    govde = json.dumps({

        "systemInstruction": {"parts": [{"text": SISTEM}]},
        "contents": [{"role": "user", "parts": [{"text": istem}]}],
        "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json", "maxOutputTokens": 3000},
    }).encode()
    istek = urllib.request.Request(url, data=govde, headers={"Content-Type": "application/json", "x-goog-api-key": ANAHTAR})
    with urllib.request.urlopen(istek, timeout=120) as r:
        return json.loads(r.read())["candidates"][0]["content"]["parts"][0]["text"]


def ai_uret(istem):
    if not ANAHTAR:
        return None
    for model in list(durum["modeller"]):
        if durum["dur"]:
            return None
        try:

            metin = sor(model, istem)
            return json.loads(metin[metin.find("{"):metin.rfind("}") + 1])
        except urllib.error.HTTPError as e:
            print("AI HATA", e.code, model)
            if e.code == 429:
                durum["dur"] = True
                return None
            if e.code in (400, 404):
                durum["modeller"].remove(model)
        except Exception as e:
            print("AI HATA", model, e)
    return None


def kayitlar(veri, anahtar, tur, bas, bit):
    liste = veri["categories"].get(anahtar, [])

    if tur == "makale":
        return sorted(liste, key=lambda n: n["date"], reverse=True)[:8]
    out = []
    for n in liste:
        d = tarih(n["date"])
        if d and bas <= d <= bit:
            out.append(n)
    out.sort(key=lambda n: n["date"], reverse=True)
    return out[:40]


def bolum_uret(anahtar, ad, tur, items, bas, bit):
    konular, kaynaklar, gunluk = {}, {}, [0] * 7
    for n in items:
        if n.get("tag"):
            k = konu_adi(n["tag"])

            konular[k] = konular.get(k, 0) + 1
        kaynaklar[n["source"]] = kaynaklar.get(n["source"], 0) + 1
        d = tarih(n["date"])
        if d and tur == "haber":
            fark = (bit.date() - d.date()).days
            if 0 <= fark < 7:
                gunluk[6 - fark] += 1
    b = {"anahtar": anahtar, "ad": ad, "sayi": len(items), "gun": bugun, "ai": False,
         "konular": sorted(konular.items(), key=lambda x: -x[1])[:8],
         "kaynaklar": sorted(kaynaklar.items(), key=lambda x: -x[1])[:6], "gunluk": gunluk,
         "kullanilan": [{"baslik": n["title"], "link": n["link"], "kaynak": n["source"], "tarih": n["date"][:10],
                         "konu": konu_adi(n["tag"]) if n.get("tag") else ""} for n in items[:15]]}
    if not items:
        b.update({"ozet": "Bu dönemde bu bölümde kayıt bulunamadı.", "gelismeler": [], "dikkat": ""})
        return b
    girdi = items[:25]

    satirlar = []
    for i, n in enumerate(girdi):
        ozet = re.sub(r"^Özet \(yapay zekâ\):\s*", "", n.get("summary", ""))[:220]
        satirlar.append("%d) %s | %s | %s | %s" % (i, n["title"], ozet, n["source"], konu_adi(n["tag"]) if n.get("tag") else "-"))
    sonuc = ai_uret("BÖLÜM: %s\n\nKAYITLAR:\n%s" % (ad, "\n".join(satirlar)))
    time.sleep(6)
    if sonuc and isinstance(sonuc.get("ozet"), str) and isinstance(sonuc.get("gelismeler"), list):
        gel = []
        for x in sonuc["gelismeler"][:5]:
            if isinstance(x, dict) and x.get("metin"):
                nos = [i for i in (x.get("kaynak_no") or []) if isinstance(i, int) and 0 <= i < len(girdi)]
                gel.append({"metin": str(x["metin"]).strip(),
                            "kaynaklar": [{"baslik": girdi[i]["title"], "link": girdi[i]["link"], "kaynak": girdi[i]["source"]} for i in nos[:3]]})
        b.update({"ozet": sonuc["ozet"].strip(), "gelismeler": gel, "dikkat": str(sonuc.get("dikkat") or "").strip(), "ai": True})
    else:
        ks = ", ".join(k for k, _ in b["konular"][:3]) or "belirgin konu yok"

        b.update({"ozet": "%d kayıt bulundu; en çok geçen konular: %s. (Yapay zekâ özeti şu an üretilemedi.)" % (len(items), ks),
                  "gelismeler": [{"metin": n["title"], "kaynaklar": [{"baslik": n["title"], "link": n["link"], "kaynak": n["source"]}]} for n in items[:3]],
                  "dikkat": ""})
    return b


def donem_uret(veri, anahtar, ad, bas, bit, eski):
    bolumler = []
    for k, bad, tur in BOLUMLER:
        onceki = None
        if eski:
            onceki = next((b for b in eski["bolumler"] if b["anahtar"] == k and b.get("ai") and b.get("gun") == bugun), None)
        if onceki:
            bolumler.append(onceki)
            continue
        bolumler.append(bolum_uret(k, bad, tur, kayitlar(veri, k, tur, bas, bit), bas, bit))

        print("Rapor bölümü:", ad, "-", bad)
    return {"anahtar": anahtar, "ad": ad, "baslangic": bas.isoformat(), "bitis": bit.isoformat(), "bolumler": bolumler}


def piyasa_haftalik():
    try:
        with open(PIYASA, encoding="utf-8") as f:
            p = json.load(f)
    except Exception:
        return None
    rows = []
    for g in p.get("gruplar", []):
        for v in g["varliklar"]:
            k = v.get("kapanis") or []
            if len(k) < 6 or not k[-6]:
                continue

            rows.append({"ad": v["ad"], "grup": g["ad"], "birim": v["birim"], "fiyat": v["fiyat"],
                         "degisim": round((v["fiyat"] / k[-6] - 1) * 100, 2)})
    rows.sort(key=lambda r: r["degisim"], reverse=True)
    return {"hepsi": rows, "guncelleme": p.get("updated")} if rows else None


def yaklasan_etkinlikler():
    out, gorulen = [], set()
    son = (simdi + timedelta(days=30)).strftime("%Y-%m-%d")
    for f in ("site/etkinlikler.json", "site/etkinlikler-yz.json"):
        try:
            with open(f, encoding="utf-8") as fh:
                liste = json.load(fh).get("etkinlikler", [])
        except Exception:
            continue
        for x in liste:

            anahtar = (x["ad"], x["baslangic"])
            if x["bitis"] >= bugun and x["baslangic"] <= son and anahtar not in gorulen:
                gorulen.add(anahtar)
                out.append({k: x.get(k, "") for k in ("ad", "baslangic", "bitis", "sehir", "tur", "link", "kaynak")})
    out.sort(key=lambda x: x["baslangic"])
    return out


def indir(url):
    try:
        with urllib.request.urlopen(url, timeout=20) as r:
            return json.loads(r.read())
    except Exception as e:
        print("Önceki rapor okunamadı:", e)
        return {"donemler": []}



with open(HABER, encoding="utf-8") as f:
    veri = json.load(f)
eski = {d["anahtar"]: d for d in indir(ONCEKI).get("donemler", [])}

son7 = donem_uret(veri, "son7", "Son 7 gün", simdi - timedelta(days=7), simdi, eski.get("son7"))
son7["piyasa"] = piyasa_haftalik()
son7["etkinlikler"] = yaklasan_etkinlikler()
son7["uretim"] = simdi.isoformat()

hafta_basi = (simdi - timedelta(days=simdi.weekday())).replace(hour=0, minute=0, second=0, microsecond=0)
onc_bas = hafta_basi - timedelta(days=7)
onc_bit = hafta_basi - timedelta(seconds=1)
yil, hafta, _ = onc_bas.isocalendar()
onc_anahtar = "%d-W%02d" % (yil, hafta)
donemler = [son7]

if onc_anahtar not in eski:
    eski[onc_anahtar] = donem_uret(veri, onc_anahtar, "%s – %s" % (gun_adi(onc_bas), gun_adi(onc_bit)), onc_bas, onc_bit, None)
rest = [d for k, d in eski.items() if k != "son7"]
rest.sort(key=lambda d: d["baslangic"], reverse=True)
donemler += rest[:12]

with open(CIKTI, "w", encoding="utf-8") as f:
    json.dump({"uretim": simdi.isoformat(), "donemler": donemler}, f, ensure_ascii=False)
print("Rapor yazıldı:", len(donemler), "dönem")
