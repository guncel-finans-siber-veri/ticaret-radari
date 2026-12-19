(function () {
  var KEY = "radar_kayit_v1", S = { haber: [], terim: [], soru: [] };
  try { var r = JSON.parse(localStorage.getItem(KEY) || "null"); if (r && r.haber && r.terim && r.soru) S = r; } catch (e) {}

  var st = document.createElement("style");
  st.textContent =
    ".ust{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px}.ust a{border:1px solid var(--line);background:var(--surface);color:var(--text);padding:7px 14px;border-radius:999px;font:600 14px system-ui,sans-serif;text-decoration:none}.ust a.on{background:var(--accent);border-color:var(--accent);color:#fff}" +
    ".kyd{margin:10px 0 0;border:1px solid var(--line);background:var(--surface);color:var(--text);border-radius:8px;padding:5px 12px;font:600 13px system-ui,sans-serif;cursor:pointer}" +
    ".kyd.on{border-color:var(--accent);color:var(--accent)}" +
    "#kayit{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 18px;margin-bottom:18px}" +
    "#kayit h2{margin:0 0 10px}#kayit h3{margin:18px 0 8px;font-size:17px}.kyar{display:flex;gap:10px;flex-wrap:wrap}" +
    ".kitem{border-top:1px solid var(--line);padding:10px 0;font-size:15px}.kitem a{font-weight:700;color:var(--text)}.ks{font-size:13px;color:var(--muted)}" +
    ".kdel{margin-top:6px;border:1px solid var(--line);background:var(--bg);color:var(--text);border-radius:8px;padding:3px 10px;font:13px system-ui,sans-serif;cursor:pointer}" +
    ".kitem summary{cursor:pointer;font-weight:600;font-size:15px}.kitem li.d{font-weight:700;color:var(--ok)}";
  document.head.appendChild(st);


  var nav = document.createElement("nav");
  nav.className = "ust";
  nav.innerHTML = '<a href="index.html" class="on">Haberler</a><a href="piyasa.html">Piyasalar</a><a href="ekonomi.html">Ekonomi ve politika</a>';
  document.querySelector(".wrap").insertAdjacentElement("afterbegin", nav);

  function esc(s) { var d = document.createElement("div"); d.textContent = s || ""; return d.innerHTML; }
  function tarih(s) { var d = new Date(s); return d.getFullYear() <= 2000 ? "tarih yok" : d.toLocaleDateString("tr-TR"); }
  function varMi(t, id) { return S[t].some(function (x) { return x.id === id; }); }
  function yaz() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { alert("Tarayıcı kaydetmeye izin vermiyor (gizli pencere olabilir)."); }
    guncelle();
  }
  function ekle(t, o) { if (!varMi(t, o.id)) { S[t].unshift(o); yaz(); } }
  function sil(t, id) { S[t] = S[t].filter(function (x) { return x.id !== id; }); yaz(); }
  function bul(link) { for (var i = 0; i < ALL.length; i++) if (ALL[i].link === link) return ALL[i]; return null; }


  function dugme(t, id, yap) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "kyd"; b.dataset.t = t; b.dataset.id = id;
    b.textContent = varMi(t, id) ? "★ Kaydedildi" : "☆ Kaydet";
    b.onclick = function () { if (varMi(t, id)) sil(t, id); else ekle(t, yap()); };
    return b;
  }

  var satir = document.createElement("div");
  satir.className = "filters";
  var ac = document.createElement("button");
  ac.className = "f"; ac.type = "button";
  satir.appendChild(ac);
  var panel = document.createElement("div");
  panel.id = "kayit"; panel.hidden = true;

  var tabs = document.querySelector(".tabs");
  tabs.insertAdjacentElement("beforebegin", satir);
  tabs.insertAdjacentElement("beforebegin", panel);
  ac.onclick = function () { panel.hidden = !panel.hidden; if (!panel.hidden) ciz(); };

  /* Yazar bilgisi olmadan kaydedilmiş eski makaleleri, sayfada hâlâ listeleniyorsa tamamlar. */
  function tamamla() {
    if (typeof ALL === "undefined") return;
    var degisti = false;
    S.haber.forEach(function (x) {
      if (x.yazarlar && x.yazarlar.length) return;
      var n = bul(x.link); if (!n || !n.yazarlar || !n.yazarlar.length) return;
      ["yazar", "yazarlar", "doi", "kunye", "dil"].forEach(function (k) { if (n[k]) x[k] = n[k]; });
      degisti = true;
    });
    if (degisti) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (!panel.hidden) ciz(); }
  }

  function enhance() {
    tamamla();
    var eklenen = 0;
    [].forEach.call(document.querySelectorAll("#news .card"), function (c) {
      if (c.querySelector(".kyd")) return;
      var a = c.querySelector("h3 a"); if (!a) return;
      var n = bul(a.getAttribute("href")); if (!n) return;
      c.appendChild(dugme("haber", n.link, function () {
        return { id: n.link, title: n.title, link: n.link, source: n.source, date: n.date, summary: n.summary, tag: n.tag || "", sekme: T[cur][1],
          yazar: n.yazar || "", yazarlar: n.yazarlar || [], doi: n.doi || "", kunye: n.kunye || {}, dil: n.dil || "" };
      }));
      eklenen++;
    });

    [].forEach.call(document.querySelectorAll("#gl .term, #news .it"), function (c) {
      if (c.querySelector(".kyd")) return;
      var b = c.querySelector("b"); if (!b) return;
      var key = b.textContent;
      c.appendChild(dugme("terim", key, function () { return { id: key, key: key, text: GX[key] || "" }; }));
      eklenen++;
    });
    [].forEach.call(document.querySelectorAll("#quiz .q"), function (q) {
      if (q.querySelector(".kyd")) return;
      var n = Q[+q.dataset.q]; if (!n || !n.ai || !n.ai.soru) return;
      var s = n.ai.soru, id = n.link + "|" + s.s;
      q.appendChild(dugme("soru", id, function () {
        return { id: id, s: s.s, sik: s.sik, dogru: s.dogru, aciklama: s.aciklama, link: n.link };
      }));
      eklenen++;
    });

    if (eklenen) guncelle();
  }

  function bolum(baslik, liste) {
    return "<h3>" + baslik + " (" + liste.length + ")</h3>" + (liste.length ? liste.join("") : '<p class="ks">Henüz yok.</p>');
  }
  function sb(t, i) { return '<button class="kdel" data-t="' + t + '" data-i="' + i + '">Kaldır</button>'; }

  function ciz() {
    var h = '<h2>Kaydedilenler</h2><div class="kyar"><button class="f" id="kDisa">Metin olarak indir</button><button class="f" id="kHepsi">Hepsini sil</button></div>';
    h += bolum("Haberler", S.haber.map(function (x, i) {
      return '<div class="kitem"><a href="' + esc(x.link) + '" target="_blank" rel="noopener">' + esc(x.title) + '</a><div class="ks">' + esc(x.source) + " · " + tarih(x.date) + (x.yazar ? " · " + esc(x.yazar) : "") + "</div><div>" + esc(x.summary) + "</div>" + (x.tag ? '<div class="ks">' + esc(x.tag) + "</div>" : "") + sb("haber", i) + "</div>";
    }));
    h += bolum("Terimler", S.terim.map(function (x, i) {
      return '<div class="kitem"><b>' + esc(x.key) + "</b><div>" + x.text + "</div>" + sb("terim", i) + "</div>";
    }));

    h += bolum("Sorular", S.soru.map(function (x, i) {
      return '<div class="kitem"><details><summary>' + esc(x.s) + "</summary><ol type=A>" + x.sik.map(function (o, j) {
        return "<li" + (j === x.dogru ? ' class="d"' : "") + ">" + esc(o) + (j === x.dogru ? " (doğru)" : "") + "</li>";
      }).join("") + "</ol><div>" + esc(x.aciklama) + '</div><a href="' + esc(x.link) + '" target="_blank" rel="noopener">İlgili haber</a></details>' + sb("soru", i) + "</div>";
    }));
    panel.innerHTML = h;
  }

  panel.addEventListener("click", function (e) {
    var d = e.target.closest(".kdel");
    if (d) { S[d.dataset.t].splice(+d.dataset.i, 1); yaz(); return; }
    if (e.target.id === "kHepsi" && confirm("Kaydedilen her şey silinsin mi?")) { S = { haber: [], terim: [], soru: [] }; yaz(); }
    if (e.target.id === "kDisa") indir();
  });

  function indir() {

    var m = "TİCARET RADARI KAYITLARI\n" + new Date().toLocaleString("tr-TR") + "\n\n== HABERLER ==\n";
    S.haber.forEach(function (x) { m += "\n- " + x.title + "\n  " + (x.yazar ? x.yazar + "\n  " : "") + x.source + " · " + tarih(x.date) + "\n  " + x.summary + "\n  " + x.link + "\n"; });
    m += "\n== TERİMLER ==\n";
    S.terim.forEach(function (x) { m += "\n- " + x.key + "\n  " + x.text.replace(/<[^>]+>/g, "") + "\n"; });
    m += "\n== SORULAR ==\n";
    S.soru.forEach(function (x, i) {
      m += "\n" + (i + 1) + ") " + x.s + "\n";
      x.sik.forEach(function (o, j) { m += "   " + "ABCD"[j] + ") " + o + "\n"; });
      m += "   Doğru: " + "ABCD"[x.dogru] + " — " + x.aciklama + "\n";
    });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([m], { type: "text/plain;charset=utf-8" }));
    a.download = "ticaret-radari-kayitlar.txt";
    document.body.appendChild(a); a.click(); a.remove();
  }


  function guncelle() {
    var y = "★ Kaydedilenler (" + (S.haber.length + S.terim.length + S.soru.length) + ")";
    if (ac.textContent !== y) ac.textContent = y;
    [].forEach.call(document.querySelectorAll(".kyd"), function (b) {
      var on = varMi(b.dataset.t, b.dataset.id), t = on ? "★ Kaydedildi" : "☆ Kaydet";
      if (b.textContent !== t) b.textContent = t;
      if (b.classList.contains("on") !== on) b.classList.toggle("on", on);
    });
    if (!panel.hidden) ciz();
  }

  guncelle();
  var mo = new MutationObserver(enhance);
  ["news", "quiz", "gl"].forEach(function (i) {
    var el = document.getElementById(i);
    if (el) mo.observe(el, { childList: true, subtree: true });
  });

  enhance();
})();
