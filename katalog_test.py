import json, os, urllib.request

token = os.environ.get("GITHUB_TOKEN", "")
print("TOKEN VAR:", bool(token))
print("PROXY AYARLARI:", [k for k in os.environ if "proxy" in k.lower()])
istek = urllib.request.Request("https://models.github.ai/catalog/models", headers={
    "Authorization": "Bearer " + token,
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
})
try:
    with urllib.request.urlopen(istek, timeout=30) as r:
        ham = r.read()
        print("KATALOG:", r.status, r.headers.get("Content-Type"), repr(ham[:150]))
        try:
            veri = json.loads(ham)
            idler = [m.get("id") for m in veri] if isinstance(veri, list) else []
            print("MODELLER:", idler[:40])
        except Exception as e:
            print("KATALOG JSON DEGIL:", e)
except Exception as e:
    print("KATALOG HATA:", e)
