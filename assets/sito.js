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
    if (play) { const f = document.createElement("iframe"); f.src = "https://drive.google.com/file/d/" + ids[fmt] + "/preview"; f.allow = "autoplay; fullscreen"; f.allowFullscreen = true; f.title = titles[fmt]; player.append(f); }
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
// apertura: la D si disegna come nel reel, poi compaiono le scritte
(() => {
  const h = document.getElementById("hero"), v = document.getElementById("coinVid"); if (!h || !v) return;
  const steps = ["s1", "s2", "s3", "s4"], at = [5.3, 6.0, 6.6, 7.0];
  const showAll = () => steps.forEach(c => h.classList.add(c));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { v.removeAttribute("autoplay"); v.pause(); showAll(); return; }
  v.addEventListener("timeupdate", () => at.forEach((t, i) => { if (v.currentTime >= t - 0.05) h.classList.add(steps[i]); }));
  v.addEventListener("ended", showAll);
  const p = v.play(); if (p && p.catch) p.catch(showAll);           // autoplay bloccato (es. risparmio energetico): mostra subito tutto
  setTimeout(() => { if (v.paused || v.currentTime < 0.2) showAll(); }, 1500);
  setTimeout(showAll, 9000);                                          // sicurezza
})();
