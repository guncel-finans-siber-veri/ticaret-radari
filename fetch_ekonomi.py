import json, os, re, urllib.request, urllib.error
from datetime import datetime, timezone

CIKTI = "site/ekonomi.json"
ONCEKI = "https://guncel-finans-siber-veri.github.io/ticaret-radari/ekonomi.json"
ANAHTAR = os.environ.get("GEMINI_API_KEY", "")
MODELLER = ["gemini-flash-lite-latest", "gemini-2.5-flash-lite", "gemini-flash-latest"]
SIMDI = datetime.now(timezone.utc)
AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
RESMI = ("tcmb.gov.tr", "tuik.gov.tr", "resmigazete.gov.tr", "sbb.gov.tr", "hmb.gov.tr", "csgb.gov.tr", "gib.gov.tr", "sgk.gov.tr")

SISTEM = (
    "Sen Türkiye makroekonomisi için çalışan titiz bir veri editörüsün. İnternette ARAMA YAP ve yalnızca resmî kaynaklarda "
    "(TCMB, TÜİK, Çalışma Bakanlığı, Hazine ve Maliye Bakanlığı, Resmî Gazete) yayımlanmış EN SON açıklanan değerleri bul. "
    "Hiçbir sayıyı tahmin etme ya da hatırdan yazma; bulamadığın alan için null yaz. Sayıları yüzde işareti olmadan, ondalık için nokta kullanarak ver. "
    "Yanıtın yalnızca tek bir JSON nesnesi olsun, başka metin ekleme."
)


def istem(bugun):
    return (
        "Bugün: @BUGUN@.\nAşağıdaki JSON şemasını en güncel resmî verilerle doldur.\n"
        "{\n"
        ' "faiz": TCMB bir hafta vadeli repo ihale faizi (politika faizi, %),\n'
        ' "gv": TCMB gecelik borç verme faizi (%),\n'
        ' "gb": TCMB gecelik borçlanma faizi (%),\n'
        ' "faizTarih": "son faiz kararının tarihi, örn. 10 Aralık 2026",\n'
        ' "tufeY": TÜİK en son açıklanan yıllık TÜFE (%),\n'
        ' "tufeA": aynı ayın aylık TÜFE değişimi (%),\n'
        ' "tufeDonem": "TÜFE verisinin ayı, örn. Kasım 2026",\n'
        ' "ort12": 12 aylık ortalama TÜFE değişimi (%),\n'
        ' "ufe": Yİ-ÜFE yıllık değişim (%),\n'
        ' "cekirdek": çekirdek enflasyon (C endeksi) yıllık değişim (%),\n'
        ' "anketAy": "TCMB Piyasa Katılımcıları Anketinin ayı, örn. Aralık 2026",\n'
        ' "anketYil": anketteki "yıl sonu" beklentisinin ait olduğu yıl (sayı),\n'
        ' "ys": anketteki yıl sonu TÜFE beklentisi (%),\n'
        ' "a12": anketteki 12 ay sonrası TÜFE beklentisi (%),\n'
        ' "a24": anketteki 24 ay sonrası TÜFE beklentisi (%),\n'
        ' "y5": anketteki 5 yıl sonrası TÜFE beklentisi (%),\n'
        ' "dolar12": anketteki 12 ay sonrası dolar/TL beklentisi (TL),\n'
        ' "asgBrut": yürürlükteki aylık brüt asgari ücret (TL),\n'
        ' "asgNet": yürürlükteki aylık net asgari ücret (TL),\n'
        ' "asgYil": asgari ücretin geçerli olduğu yıl (sayı),\n'
        ' "yenideger": en son yeniden değerleme oranı (%),\n'
        ' "tablo": [ tam olarak 5 satır: {"alan":"Para politikası (TCMB faizi)","simdi":"...","beklenen":"...","zaman":"..."}, '
        'alanlar sırasıyla: "Para politikası (TCMB faizi)", "Likidite ve fonlama", "Maliye politikası", "Gelir politikası", "Büyüme ve istihdam (OVP)"; '
        'her hücre en çok 2 cümle; yalnızca aradığın kaynaklarda bulduğun bilgiler; beklentiyi karar gibi yazma; bulamadığını yazma ]\n'
        "}"
  ).replace("@BUGUN@", bugun)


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
        print("Önceki ekonomi verisi okunamadı:", e)
        return None


def sor(model, metin):
    url = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent" % model
    govde = json.dumps({
        "systemInstruction": {"parts": [{"text": SISTEM}]},
        "contents": [{"role": "user", "parts": [{"text": metin}]}],
        "tools": [{"google_search": {}}],
        "generationConfig": {"temperature": 0.1, "maxOutputTokens": 4000},
    }).encode()
    istek = urllib.request.Request(url, data=govde, headers={"Content-Type": "application/json", "x-goog-api-key": ANAHTAR})
    with urllib.request.urlopen(istek, timeout=180) as r:
        return json.loads(r.read())["candidates"][0]


def sayi(x, lo, hi):
    try:
        v = float(str(x).replace(",", "."))
    except Exception:
        return None
    return v if lo <= v <= hi else None


def dogrula(yeni, eski):
    """Yeni değerleri sınırlara ve önceki değerlere göre denetler; geçemeyeni atar."""
    ev = eski.get("V", {})
    ea = ev.get("anket", {})
    V = {}
    sinir = [("faiz", 0, 100, ev.get("faiz"), 12), ("gv", 0, 120, ev.get("gv"), 12), ("gb", 0, 100, ev.get("gb"), 12),
             ("tufeY", -5, 250, ev.get("tufeY"), 10), ("tufeA", -10, 30, None, 0), ("ort12", 0, 250, ev.get("ort12"), 8),
             ("ufe", -20, 250, ev.get("ufe"), 12), ("cekirdek", 0, 250, ev.get("cekirdek"), 10)]
    for k, lo, hi, onc, fark in sinir:
        v = sayi(yeni.get(k), lo, hi)
        if v is not None and onc is not None and abs(v - onc) > fark:
            print("REDDEDİLDİ (önceki değerden çok farklı):", k, v, "önceki", onc)
            v = None
        if v is not None:
            V[k] = v
    anket = {}
    for k, lo, hi in (("ys", 0, 200), ("a12", 0, 200), ("a24", 0, 200), ("y5", 0, 200)):
        v = sayi(yeni.get(k), lo, hi)
        onc = ea.get({"ys": "ys"}.get(k, k))
        if v is not None and onc is not None and abs(v - onc) > 10:
            print("REDDEDİLDİ (anket):", k, v, "önceki", onc)
            v = None
        if v is not None:
            anket[k] = v
    d12 = sayi(yeni.get("dolar12"), 1, 1000)
    if d12 is not None and ev.get("dolar12") and abs(d12 / ev["dolar12"] - 1) > 0.35:
        print("REDDEDİLDİ: dolar12", d12)
        d12 = None
    asgb, asgn = sayi(yeni.get("asgBrut"), 1000, 10 ** 7), sayi(yeni.get("asgNet"), 1000, 10 ** 7)
    if asgb and asgn and asgn < asgb and ev.get("asgBrut") and asgb >= ev["asgBrut"] * 0.99 and asgb <= ev["asgBrut"] * 2:
        V["asgBrut"], V["asgNet"] = asgb, asgn
    yd = sayi(yeni.get("yenideger"), 0, 200)
    if yd is not None:
        V["yenideger"] = yd
    if d12 is not None:
        V["dolar12"] = d12
    if anket:
        V["anket"] = anket
    return V


def metin(x, n=300):
    return re.sub(r"\s+", " ", str(x or "")).strip()[:n]


def tablo_temiz(t, eski):
    alanlar = ["Para politikası (TCMB faizi)", "Likidite ve fonlama", "Maliye politikası", "Gelir politikası", "Büyüme ve istihdam (OVP)"]
    if not isinstance(t, list) or len(t) != 5:
        return eski
    out = []
    for a, r in zip(alanlar, t):
        if not isinstance(r, dict):
            return eski
        s, b, z = metin(r.get("simdi")), metin(r.get("beklenen")), metin(r.get("zaman"), 120)
        if len(s) < 10 or len(b) < 10:
            return eski
        out.append({"alan": a, "simdi": s, "beklenen": b, "zaman": z or "-"})
    return out


def main():
    eski = indir(ONCEKI) or oku(CIKTI) or {}
    if not eski.get("V"):
        eski = oku(CIKTI) or eski
    son = eski.get("denendi")
    if son and os.environ.get("ZORLA") != "1":
        try:
            yas = (SIMDI - datetime.fromisoformat(son)).total_seconds()
            if yas < (20 * 3600 if eski.get("basari") else 3600):
                print("Ekonomi verisi yakın zamanda denendi (%s); atlanıyor." % ("başarılı" if eski.get("basari") else "başarısız, 1 saat sonra yeniden denenecek"))
                yaz(eski)
                return
        except Exception:
            pass
    if not ANAHTAR or not eski.get("V"):
        print("Anahtar ya da başlangıç verisi yok; önceki değer korunuyor.")
        yaz(eski)
        return
    bugun = "%d %s %d" % (SIMDI.day, AYLAR[SIMDI.month - 1], SIMDI.year)
    sonuc, kaynaklar = None, []
    for model in MODELLER:
        try:
            c = sor(model, istem(bugun))
            gm = (c.get("groundingMetadata") or {}).get("groundingChunks") or []
            kaynaklar = [(g.get("web") or {}).get("title", "") for g in gm]
            resmi = [k for k in kaynaklar if any(r in k for r in RESMI)]
            ham = "".join(p.get("text", "") for p in c["content"]["parts"])
            sonuc = json.loads(ham[ham.find("{"):ham.rfind("}") + 1])
            if not resmi:
                print("REDDEDİLDİ: yanıt resmî bir kaynağa dayanmıyor. Kaynaklar:", kaynaklar[:6])
                sonuc = None
                continue
            break
        except urllib.error.HTTPError as e:
                        print("AI HATA", e.code, model, e.read()[:300])
        except Exception as e:
            print("AI HATA", model, e)
    eski["denendi"] = SIMDI.isoformat()
    eski["basari"] = False
    if sonuc:
        V = dogrula(sonuc, eski)
        if V:
            ev = eski["V"]
            for k, v in V.items():
                if k == "anket":
                    ev.setdefault("anket", {}).update(v)
                else:
                    ev[k] = v
            et = eski.setdefault("etiket", {})
            for k_json, k_et in (("faizTarih", "faiz"), ("tufeDonem", "tufe"), ("anketAy", "anket")):
                s = metin(sonuc.get(k_json), 40)
                if s:
                    et[k_et] = s
            ay = sayi(sonuc.get("asgYil"), 2000, 2100)
            if ay:
                et["asg"] = str(int(ay))
            ya = sayi(sonuc.get("anketYil"), 2000, 2100)
            if ya:
                eski["anketYil"] = int(ya)
            eski["tablo"] = tablo_temiz(sonuc.get("tablo"), eski.get("tablo", []))
            eski["guncelleme"] = SIMDI.isoformat()
            eski["tarih"] = bugun
            eski["kaynaklar"] = sorted({k for k in kaynaklar if k})[:12]
            eski["basari"] = True
            print("Ekonomi verisi güncellendi:", ", ".join(sorted(V)))
        else:
            print("Geçerli değer bulunamadı; önceki veriler korunuyor.")
    yaz(eski)


def yaz(d):
    with open(CIKTI, "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False)


if __name__ == "__main__":
    main()
