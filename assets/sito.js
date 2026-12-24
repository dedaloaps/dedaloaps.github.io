// all'apertura la pagina parte sempre dall'inizio (Safari ricordava la posizione o l'ultima ancora)
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
(() => {
  const nav = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0] || {}).type;
  const fromOtherPage = document.referrer && new URL(document.referrer).origin === location.origin && new URL(document.referrer).pathname !== location.pathname;
  if (!(location.hash && fromOtherPage && nav === "navigate")) {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    scrollTo(0, 0); addEventListener("load", () => scrollTo(0, 0)); addEventListener("pageshow", () => scrollTo(0, 0));
  }
})();
// Dedalo · sito: menu, video, interazioni
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const btn = $("#menuBtn"), menu = $("#menu");
  const setMenu = open => {
    btn.setAttribute("aria-expanded", open); btn.querySelector(".lbl").textContent = open ? "Chiudi" : "Menu";
    document.body.classList.toggle("menu-open", open);
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add("on")); }
    else { menu.classList.remove("on"); setTimeout(() => { if (!menu.classList.contains("on")) menu.hidden = true; }, 300); }
  };
  btn.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  // video: carica Drive solo al tocco
  const player = $("#player"), link = $("#vidLink"), poster = player.querySelector(".poster");
  const ids = { v: poster.dataset.v, h: poster.dataset.h }, titles = { v: "Reel di presentazione", h: "Presentazione di Dedalo" };
  let fmt = "v";
  const show = play => {
    player.className = "player " + fmt; link.href = "https://drive.google.com/file/d/" + ids[fmt] + "/view";
    player.textContent = "";
    if (play && fmt === "v") {                       // il reel 9:16 è sul sito: parte anche su iPhone
      const v = document.createElement("video"); v.src = "assets/reel-9x16.mp4?v=audio"; v.poster = "assets/reel-9x16.jpg";
      v.controls = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.title = titles[fmt]; player.append(v); v.play().catch(() => {});
    } else if (play) { const f = document.createElement("iframe"); f.src = "https://drive.google.com/file/d/" + ids[fmt] + "/preview"; f.allow = "autoplay; fullscreen"; f.allowFullscreen = true; f.title = titles[fmt]; player.append(f); }
    else { poster.querySelector(".pt").textContent = titles[fmt]; player.append(poster); }
  };
  poster.addEventListener("click", () => show(true));
  $$(".seg button").forEach(b => b.addEventListener("click", () => {
    $$(".seg button").forEach(x => x.setAttribute("aria-selected", x === b)); fmt = b.dataset.fmt; show(false);
  }));
  if (matchMedia("(min-width:900px)").matches) $('.seg button[data-fmt="h"]').click();

  // schede che si girano
  $$(".card.flip").forEach(c => { const t = () => c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true");
    c.addEventListener("click", t); c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } }); });

  // comparsa allo scorrimento
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  $$(".reveal").forEach(x => io.observe(x));

  // barra di avanzamento, sezione corrente, torna su
  const prog = $("#prog"), top = $("#toTop"), secs = $$("main section[id]"), links = $$(".menu ol a");
  const onScroll = () => {
    const h = document.documentElement, p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    prog.style.width = (p * 100) + "%"; top.hidden = h.scrollTop < 600;
    let cur = "inizio"; secs.forEach(s => { if (s.getBoundingClientRect().top < 120) cur = s.id; });
    links.forEach(a => a.classList.toggle("cur", a.getAttribute("href") === "#" + cur));
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
})();
// rilievi 3D: carica il visualizzatore solo al tocco
(() => {
  let mvLoad = null;
  const load = () => mvLoad || (mvLoad = new Promise((ok, ko) => { const s = document.createElement("script"); s.type = "module"; s.src = "https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js"; s.onload = ok; s.onerror = () => { mvLoad = null; ko(); }; document.head.append(s); }));
  document.querySelectorAll(".mvp").forEach(b => b.addEventListener("click", () => {
    const box = b.parentElement, pt = b.querySelector(".pt"); pt.textContent = "Caricamento…";
    load().then(() => {
      const m = document.createElement("model-viewer");
      m.setAttribute("src", b.dataset.src); m.setAttribute("alt", b.dataset.alt); m.setAttribute("poster", b.querySelector("img").src);
      ["camera-controls", "auto-rotate", "ar"].forEach(a => m.setAttribute(a, ""));
      m.setAttribute("touch-action", "pan-y"); m.setAttribute("shadow-intensity", "0.6"); m.setAttribute("exposure", "1.15"); m.setAttribute("camera-orbit", "35deg 60deg auto");
      box.textContent = ""; box.append(m);
    }).catch(() => { pt.textContent = "Visualizzatore non disponibile: controlla la connessione e riprova."; });
  }));
})();
// apertura: la D si disegna sulla moneta d'oro esattamente come nel reel 9:16 (tempi presi fotogramma per fotogramma), poi compaiono le scritte
(() => {
  const h = document.getElementById("hero"), cv = document.getElementById("sealCv"); if (!h || !cv) return;
  const wrap = cv.parentNode, steps = ["s1", "s2", "s3", "s4"];
  const showAll = () => steps.forEach(c => h.classList.add(c));
  const end = () => { wrap.classList.remove("drawing"); showAll(); };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return showAll();
  (window.dedaloIntro || Promise.resolve(false)).then(seen => { if (seen) return showAll(); draw(); });   // dopo l'intro la moneta è già completa
  function draw() {
  const safety = setTimeout(end, 9000);
  const img = s => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = s; });
  Promise.all(["assets/moneta-base.webp?v=2", "assets/moneta.webp?v=2", "assets/moneta-t.png?v=2"].map(img)).then(([b, f, t]) => {
    const W = cv.width, H = cv.height, x = cv.getContext("2d", { willReadFrequently: true });
    const px = i => { x.clearRect(0, 0, W, H); x.drawImage(i, 0, 0, W, H); return x.getImageData(0, 0, W, H); };
    const full = px(f).data, tm = px(t).data, out = px(b), o = out.data;
    const buckets = Array.from({ length: 256 }, () => []), gold = [];
    for (let i = 0; i < tm.length; i += 4) { if (tm[i]) buckets[tm[i]].push(i); if (tm[i + 1] > 128) gold.push(i); }
    const base = Uint8ClampedArray.from(o);
    x.putImageData(out, 0, 0); wrap.classList.add("drawing");
    const T0 = performance.now() + 300, FPS = 30, GOLD0 = 146 / 30 * 1000, GOLD = 400, at = [5300, 6000, 6600, 7000];
    let done = 0;
    const frame = now => {
      const e = now - T0;
      if (e > 0) {
        const lim = Math.min(255, Math.floor(e / 1000 * FPS) + 1);
        for (; done < lim; ) for (const i of buckets[++done]) { o[i] = full[i]; o[i + 1] = full[i + 1]; o[i + 2] = full[i + 2]; o[i + 3] = full[i + 3]; }
        const g = Math.max(0, Math.min(1, (e - GOLD0) / GOLD));
        if (g > 0) for (const i of gold) for (let k = 0; k < 4; k++) o[i + k] = base[i + k] + (full[i + k] - base[i + k]) * g;
        x.putImageData(out, 0, 0);
        at.forEach((ms, k) => { if (e >= ms) h.classList.add(steps[k]); });
      }
      if (e < at[3]) requestAnimationFrame(frame); else { clearTimeout(safety); end(); }
    };
    requestAnimationFrame(frame);
  }).catch(() => { clearTimeout(safety); end(); });
  }
})();

// auguri: «Buon Natale», dal 1° gennaio «Buon 2027», dopo il 6 gennaio spariscono da soli
(() => {
  const a = document.getElementById("auguri"), t = Date.now(); if (!a || t >= Date.parse("2027-01-07T00:00:00+01:00")) return;
  if (t >= Date.parse("2027-01-01T00:00:00+01:00")) a.firstElementChild.textContent = "Buon 2027";
  a.hidden = false;
})();
