// intro del logo a tutto schermo, verticale 9:16 o orizzontale 16:9 secondo lo schermo, all'apertura. window.dedaloIntro si risolve con true se l'intro è stata vista o saltata,
// con false se non è partita: in quel caso la pagina usa l'animazione della moneta.
window.dedaloIntro = new Promise(done => {
  const inner = document.referrer && new URL(document.referrer).origin === location.origin && new URL(document.referrer).pathname !== location.pathname;
  if (inner) return done(false);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement, box = document.createElement("div"), v = document.createElement("video");
  box.className = "introv"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Intro di Dedalo");
  const pick = (ext = ".mp4") => "assets/intro-" + (innerHeight >= innerWidth ? "9x16" : "16x9") + ext + "?v=2";
  v.src = pick(); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = calm ? "none" : "auto";
  v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
  const mk = (c, t) => { const b = document.createElement("button"); b.type = "button"; b.className = c; b.textContent = t; return b; };
  const snd = mk("introv-b snd", "Attiva audio"), skip = mk("introv-b skip", "Salta");
  box.append(v, snd, skip); document.body.prepend(box); root.classList.add("introv-on");
  let over = false, started = false, swap = false, still = null, stillEnd = 0;
  const close = ok => {
    if (over) return; over = true; clearTimeout(wait); clearTimeout(max); clearTimeout(stillEnd); clearTimeout(slow);
    root.classList.remove("introv-on"); box.classList.add("out"); done(ok);
    removeEventListener("keydown", esc); removeEventListener("resize", turn); setTimeout(() => { v.pause(); v.removeAttribute("src"); v.load(); box.remove(); }, ok ? 800 : 250);
  };
  // se il telefono viene ruotato, continua dallo stesso punto con l'altro formato
  const turn = () => { const u = pick(); if (over || still || v.getAttribute("src") === u) return; const t = v.currentTime; started = false; swap = true; v.src = u;
    v.addEventListener("loadedmetadata", () => { v.currentTime = t; const q = v.play(); if (q) q.catch(() => {}); swap = false; }, { once: true }); };
  addEventListener("resize", turn);
  const esc = e => { if (e.key === "Escape") close(true); };
  let slow = 0, wait = 0, max = 0;
  // schermata d'ingresso: compare quando l'intro non può partire da sola (o con «Riduci movimento»); un tocco la avvia con la musica
  const gate = () => {
    if (over || box.classList.contains("gate")) return;
    [wait, slow, max, stillEnd].forEach(clearTimeout); box.classList.add("gate");
    const g = document.createElement("div"), m = new Image(), t = document.createElement("p"), go = mk("btn", "Entra nel Labirinto");
    g.className = "introv-gate"; m.src = "assets/moneta.webp?v=2"; m.alt = ""; t.textContent = "DEDALO"; g.append(m, t, go); box.append(g);
    go.addEventListener("click", e => { e.stopPropagation(); g.remove(); box.classList.remove("gate"); max = setTimeout(() => close(true), 25000); sound(); });
  };
  v.addEventListener("playing", () => { if (still && v.muted) return v.pause(); started = true; clearTimeout(slow); if (still) { still.remove(); still = null; } });
  v.addEventListener("ended", () => close(true)); v.addEventListener("error", () => { if (over || !v.getAttribute("src")) return; if (started) close(true); else animated(); });
  skip.addEventListener("click", () => close(true)); addEventListener("keydown", esc);
  // un tocco in qualsiasi punto (o su «Attiva audio») fa ripartire l'intro con la musica
  const sound = () => { clearTimeout(stillEnd); clearTimeout(wait); v.muted = false; v.currentTime = 0; snd.textContent = "Togli audio"; v.play().catch(() => close(true)); };
  snd.addEventListener("click", e => { e.stopPropagation(); if (v.muted) sound(); else { v.muted = true; snd.textContent = "Attiva audio"; } });
  skip.addEventListener("click", e => e.stopPropagation());
  box.addEventListener("click", () => { if (!over && v.muted && !box.classList.contains("gate")) sound(); });
  // con il risparmio energetico l'iPhone blocca i video automatici ma non le immagini animate: l'intro parte lo stesso, muta
  const animated = () => {
    if (over || still) return;
    still = new Image(); still.alt = ""; still.className = "introv-still";
    still.onload = () => { if (over || !still || box.classList.contains("gate")) return; started = true; box.prepend(still); stillEnd = setTimeout(() => close(true), 6200); };
    still.onerror = gate; still.src = pick(".webp");
  };
  if (calm) return gate();
  wait = setTimeout(() => { if (!started) gate(); }, 9000); max = setTimeout(() => { if (!box.classList.contains("gate")) close(true); }, 25000);
  const p = v.play(); if (p) p.catch(() => { if (!swap) animated(); });
  // a volte l'iPhone non blocca il video ma nemmeno lo avvia: dopo poco si passa comunque all'immagine animata
  slow = setTimeout(() => { if (!started) animated(); }, 1500);
});
