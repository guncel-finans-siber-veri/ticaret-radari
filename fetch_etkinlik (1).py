import json, os, re, urllib.request, urllib.error
from datetime import datetime, timezone, timedelta

ANAHTAR = os.environ.get("GEMINI_API_KEY", "")
MODELLER = ["gemini-2.5-flash", "gemini-flash-latest", "gemini-2.5-flash-lite"]
SIMDI = datetime.now(timezone.utc)
BUGUN = SIMDI.strftime("%Y-%m-%d")
SON = (SIMDI + timedelta(days=400)).strftime("%Y-%m-%d")
SITE = "https://guncel-finans-siber-veri.github.io/ticaret-radari/"
ALANLAR = ["Uluslararası ticaret", "Finans ve para politikası", "İşletme ve girişimcilik", "Lojistik", "Siber güvenlik", "Veri analizi ve yapay zekâ"]
KAPSAM = ["Türkiye", "Yurt dışı"]
TURLER = ["Çevrim içi", "Yüz yüze"]
TIPLER = ["Akademik", "Sektör ve iş", "Fuar"]
NOT_EKI = " Otomatik bulundu; tarih ve kaydı düzenleyenin sayfasından doğrula."

SISTEM = (
    "Sen etkinlik takvimi hazırlayan titiz bir araştırmacısın. İnternette ARAMA YAP. Yalnızca düzenleyicinin kendi resmî sayfası (ya da "
    "güvenilir bir kurum sayfası) bulunan, gerçekten duyurulmuş etkinlikleri yaz. Tarih, şehir ya da bağlantıyı uydurma ve hatırdan yazma; "
    "emin olmadığın etkinliği listeye koyma. Yanıtın yalnızca bir JSON dizisi olsun, başka metin ekleme."
)


def istem_genel():
    return (
        "Bugün: %s. %s ile %s arasında yapılacak, Türkiye'de ve yurt dışında düzenlenen etkinlikleri bul: ihracat ve uluslararası ticaret, "
        "finans ve para politikası, girişimcilik ve işletme, lojistik ve tedarik zinciri, siber güvenlik, veri analizi ve yapay zekâ konularında "
        "konferans, zirve, fuar, eğitim ve web seminerleri. Her alandan en az 3 etkinlik, toplam en çok 30 etkinlik ver. Üniversite öğrencilerine "
        "uygun, ücretsiz ya da öğrenci dostu olanlara öncelik ver.\n"
        'Her öğe: {"ad":"...","baslangic":"YYYY-AA-GG","bitis":"YYYY-AA-GG","sehir":"şehir, ülke ya da Çevrim içi","kapsam":"Türkiye|Yurt dışı",'
        '"tur":"Çevrim içi|Yüz yüze","alan":"%s","link":"https://...","kaynak":"düzenleyen kurum","not":"en çok 150 karakter, ne olduğu"}'
    ) % (BUGUN, BUGUN, SON, "|".join(ALANLAR))


def istem_yz():
    return (
        "Bugün: %s. %s ile %s arasında yapılacak yapay zekâ ve makine öğrenmesi etkinliklerini bul: akademik konferanslar (NeurIPS, ICML, ICLR, CVPR gibi), "
        "sektör ve iş zirveleri ve fuarlar; Türkiye'dekiler dahil. En çok 15 etkinlik ver.\n"
        'Her öğe: {"ad":"...","baslangic":"YYYY-AA-GG","bitis":"YYYY-AA-GG","sehir":"şehir, ülke","kapsam":"Türkiye|Yurt dışı","tur":"Yüz yüze",'
        '"tip":"%s","link":"https://...","kaynak":"düzenleyen kurum","not":"en çok 150 karakter"}'
    ) % (BUGUN, BUGUN, SON, "|".join(TIPLER))


def indir(url):
    try:
        with urllib.request.urlopen(url, timeout=20) as r:
            return json.loads(r.read())
    except Exception:
        return None


def oku(yol):
    try:
        with open(yol, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None


def sor(model, istem):
    url = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent" % model
    govde = json.dumps({
        "systemInstruction": {"parts": [{"text": SISTEM}]},
        "contents": [{"role": "user", "parts": [{"text": istem}]}],
        "tools": [{"google_search": {}}],
        "generationConfig": {"temperature": 0.1, "maxOutputTokens": 8000},
    }).encode()
    istek = urllib.request.Request(url, data=govde, headers={"Content-Type": "application/json", "x-goog-api-key": ANAHTAR})
    with urllib.request.urlopen(istek, timeout=240) as r:
        c = json.loads(r.read())["candidates"][0]
    ham = "".join(p.get("text", "") for p in c["content"]["parts"])
    return json.loads(ham[ham.find("["):ham.rfind("]") + 1])


def link_var_mi(url):
    """Bağlantı gerçekten var mı? 404/410 ve ulaşılamayan adresleri eler; bot engelini (403 vb.) kabul eder."""
    try:
        istek = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; TicaretRadari/1.0)"})
        with urllib.request.urlopen(istek, timeout=15) as r:
            return r.status < 400
    except urllib.error.HTTPError as e:
        return e.code in (401, 403, 405, 429, 999)
    except Exception:
        return False


def tarih_ok(s):
    try:
        datetime.strptime(s, "%Y-%m-%d")
        return True
    except Exception:
        return False


def anahtar(x):
    return re.sub(r"[^a-z0-9ğüşıöç]", "", x["ad"].lower())[:40] + x["baslangic"]


def temizle(liste, yz):
    out = []
    for x in liste if isinstance(liste, list) else []:
        if not isinstance(x, dict):
            continue
        try:
            y = {k: re.sub(r"\s+", " ", str(x.get(k) or "")).strip() for k in ("ad", "baslangic", "bitis", "sehir", "kapsam", "tur", "link", "kaynak", "not")}
            if yz:
                y["tur"] = "Yüz yüze"
                y["tip"] = str(x.get("tip") or "").strip()
                if y["tip"] not in TIPLER:
                    continue
            else:
                y["alan"] = str(x.get("alan") or "").strip()
                if y["alan"] not in ALANLAR:
                    continue
            if not (5 <= len(y["ad"]) <= 140 and y["kapsam"] in KAPSAM and (y["tur"] in TURLER) and y["sehir"] and y["kaynak"]):
                continue
            if not (tarih_ok(y["baslangic"]) and tarih_ok(y["bitis"]) and y["baslangic"] <= y["bitis"] and BUGUN <= y["baslangic"] <= SON):
                continue
            if not y["link"].startswith("https://"):
                continue
            y["not"] = y["not"][:170].rstrip() + NOT_EKI
            out.append(y)
        except Exception:
            continue
    return out


def isle(adi, istem, yz, elle, onceki):
    yeni, basari = [], False
    if ANAHTAR:
        for model in MODELLER:
            try:
                yeni = temizle(sor(model, istem), yz)
                basari = True
                if yeni:
                    break
            except urllib.error.HTTPError as e:
                print("AI HATA", e.code, model)
                if e.code == 429:
                    break
            except Exception as e:
                print("AI HATA", model, e)
    mevcut = {anahtar(x) for x in elle}
    adlar = {x["ad"].lower() for x in elle}
    sonuc = [x for x in (onceki or []) if x.get("bitis", "") >= BUGUN]
    var = {anahtar(x) for x in sonuc} | mevcut
    kontrol = 0
    for x in yeni:
        if anahtar(x) in var or x["ad"].lower() in adlar:
            continue
        kontrol += 1
        if not link_var_mi(x["link"]):
            print("ATILDI (bağlantı açılmıyor):", x["ad"], x["link"])
            continue
        sonuc.append(x)
        var.add(anahtar(x))
    sonuc.sort(key=lambda z: z["baslangic"])
    print("%s: %d yeni aday, toplam %d otomatik etkinlik" % (adi, kontrol, len(sonuc)))
    return sonuc[:45], basari


def calis(adi, dosya, elle_dosya, istem, yz):
    onceki = indir(SITE + dosya) or oku("site/" + dosya) or {}
    elle = (oku("site/" + elle_dosya) or {}).get("etkinlikler", [])
    sonra = onceki.get("denendi")
    liste = onceki.get("etkinlikler", [])
    basari = bool(onceki.get("basari"))
    try:
        yas = (SIMDI - datetime.fromisoformat(sonra)).total_seconds() if sonra else None
    except Exception:
        yas = None
    taze = yas is not None and yas < (6 * 86400 if basari else 3600) and os.environ.get("ZORLA") != "1"
    if not taze:
        liste, basari = isle(adi, istem, yz, elle, liste)
        sonra = SIMDI.isoformat()
    else:
        liste = [x for x in liste if x.get("bitis", "") >= BUGUN]
        print(adi, ": yakın zamanda denendi; yalnızca süresi geçenler temizlendi.")
    with open("site/" + dosya, "w", encoding="utf-8") as f:
        json.dump({"denendi": sonra, "basari": basari, "etkinlikler": liste}, f, ensure_ascii=False)


if __name__ == "__main__":
    calis("Genel", "etkinlikler-oto.json", "etkinlikler.json", istem_genel(), False)
    calis("Yapay zekâ", "etkinlikler-yz-oto.json", "etkinlikler-yz.json", istem_yz(), True)
