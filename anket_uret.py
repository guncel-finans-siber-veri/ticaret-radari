import json, os, urllib.request, urllib.error
from datetime import datetime, timezone, timedelta

ANAHTAR = os.environ.get("GEMINI_API_KEY", "")
MODELLER = ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.5-flash", "gemini-2.5-flash-lite"]
ONCEKI = "https://guncel-finans-siber-veri.github.io/ticaret-radari/anketler-ai.json"
CIKTI = "site/anketler-ai.json"
simdi = datetime.now(timezone.utc)
yil, hafta, _ = simdi.isocalendar()
HAFTA = "%d-W%02d" % (yil, hafta)

SISTEM = (
    "Üniversite öğrencileri için haftalık tahmin anketi soruları hazırlıyorsun. YALNIZCA verilen bağlama dayan; "
    "bağlamda olmayan sayı, tarih ya da olay uydurma. Tam olarak 3 soru yaz: (1) bağlamda yaklaşan bir TCMB PPK kararı varsa onun hakkında, "
    "yoksa bir makroekonomik gösterge hakkında; (2) bağlamdaki bir piyasa fiyatının yaklaşık 1 ay sonraki seviyesi hakkında, seçenekler güncel fiyatı kapsayan aralıklar olsun; "
    "(3) bağlamdaki başka bir göstergeye ya da gelişmeye dair bir soru. Her soruda 3 ile 5 seçenek olsun; seçenekler birbirini dışlasın ve tüm olasılıkları kapsasın; "

    "seçenekler kısa olsun (en çok 45 karakter). Yatırım tavsiyesi verme, 'almalı mı' diye sorma. "
    "Yanıtın yalnızca şu biçimde bir JSON dizisi olsun: "
    '[{"soru":"...","secenekler":["...","..."],"not":"bağlamdan kısa referans bilgi"}]'
)


def oku(yol):
    try:
        with open(yol, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None


def indir(url):
    try:

        with urllib.request.urlopen(url, timeout=20) as r:
            return json.loads(r.read())
    except Exception as e:
        print("Önceki anketler okunamadı:", e)
        return None


def baglam():
    satirlar = []
    ref = oku("site/referans.json") or {}
    for k, v in ref.items():
        satirlar.append("%s: %s" % (k, v))
    p = oku("site/piyasa.json") or {}
    for g in p.get("gruplar", []):
        for v in g["varliklar"]:
            if v["ad"] in ("USD/TL", "EUR/TL", "BIST 100", "Gram altın", "Ons altın", "Brent petrol", "Bitcoin"):

                k = v.get("kapanis") or []
                hd = ""
                if len(k) > 5 and k[-6]:
                    hd = ", son 5 işlem günü %+.1f%%" % ((v["fiyat"] / k[-6] - 1) * 100)
                satirlar.append("Piyasa %s: %s %s%s" % (v["ad"], v["fiyat"], v["birim"], hd))
    bugun = simdi.strftime("%Y-%m-%d")
    son = (simdi + timedelta(days=45)).strftime("%Y-%m-%d")
    for f in ("site/etkinlikler.json",):
        for x in (oku(f) or {}).get("etkinlikler", []):
            if x.get("tur") == "Duyuru" and bugun <= x["baslangic"] <= son:
                satirlar.append("Takvim: %s (%s)" % (x["ad"], x["baslangic"]))
    satirlar.append("Bugün: " + bugun)
    return "\n".join(satirlar)


def sor(model, istem):

    url = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent" % model
    govde = json.dumps({
        "systemInstruction": {"parts": [{"text": SISTEM}]},
        "contents": [{"role": "user", "parts": [{"text": istem}]}],
        "generationConfig": {"temperature": 0.4, "responseMimeType": "application/json", "maxOutputTokens": 2000},
    }).encode()
    istek = urllib.request.Request(url, data=govde, headers={"Content-Type": "application/json", "x-goog-api-key": ANAHTAR})
    with urllib.request.urlopen(istek, timeout=120) as r:
        return json.loads(r.read())["candidates"][0]["content"]["parts"][0]["text"]


def temiz(liste):
    out = []
    for i, a in enumerate(liste[:3], 1):
        if not isinstance(a, dict):
            continue

        soru = str(a.get("soru") or "").strip()
        sec = [str(s).strip() for s in (a.get("secenekler") or []) if str(s).strip()]
        if not (10 <= len(soru) <= 160 and 3 <= len(sec) <= 5 and len(set(sec)) == len(sec) and all(len(s) <= 60 for s in sec)):
            continue
        out.append({"id": "ai-%s-%d" % (HAFTA, i), "soru": soru, "secenekler": sec,
                    "not": str(a.get("not") or "").strip()[:200], "yz": True})
    return out


onceki = indir(ONCEKI)
if onceki and onceki.get("hafta") == HAFTA and onceki.get("anketler"):
    yaz = onceki
    print("Bu haftanın soruları zaten var, korunuyor.")
else:
    yeni = []
    if ANAHTAR:

        for model in MODELLER:
            try:
                metin = sor(model, "BAĞLAM:\n" + baglam())
                yeni = temiz(json.loads(metin[metin.find("["):metin.rfind("]") + 1]))
                if yeni:
                    break
            except urllib.error.HTTPError as e:
                print("AI HATA", e.code, model)
                if e.code == 429:
                    break
            except Exception as e:
                print("AI HATA", model, e)
    if yeni:
        yaz = {"hafta": HAFTA, "uretim": simdi.isoformat(), "anketler": yeni}
        print("Yeni sorular üretildi:", len(yeni))
    else:

        yaz = onceki or {"hafta": HAFTA, "uretim": simdi.isoformat(), "anketler": []}
        print("Yeni soru üretilemedi; önceki hafta korunuyor.")

with open(CIKTI, "w", encoding="utf-8") as f:
    json.dump(yaz, f, ensure_ascii=False)
