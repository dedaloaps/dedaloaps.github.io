// intro del logo a tutto schermo, verticale 9:16 o orizzontale 16:9 secondo lo schermo.
// All'apertura parte da sola, muta; toccando il sigillo in home parte con la musica e poi porta al video.
// window.dedaloIntro si risolve con true se l'intro è stata vista o saltata, con false se non è partita: in quel caso la pagina usa l'animazione della moneta.
const dedaloApri = tap => new Promise(done => {
  let inner = false; try { const r = new URL(document.referrer); inner = r.origin === location.origin && r.pathname !== location.pathname; } catch (e) { /* nessuna pagina di provenienza */ }
  if (!tap && inner) return done(false);
  // con «Riduci movimento» l'intro non parte da sola: schermata ferma con il sigillo, decide chi guarda
  if (!tap && matchMedia("(prefers-reduced-motion: reduce)").matches) return dedaloIngresso(done);
  if (document.querySelector(".introv")) return;
  const root = document.documentElement, box = document.createElement("div"), v = document.createElement("video");
  box.className = "introv"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Intro di Dedalo");
  const pick = (ext = ".mp4") => "assets/intro-" + (innerHeight >= innerWidth ? "9x16" : "16x9") + ext + "?v=2";
  v.src = pick(); v.muted = !tap; v.defaultMuted = !tap; v.playsInline = true; v.preload = "auto";
  if (!tap) v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
  const mk = (c, t) => { const b = document.createElement("button"); b.type = "button"; b.className = c; b.textContent = t; return b; };
  const snd = mk("introv-b snd", tap ? "Togli audio" : "Attiva audio"), skip = mk("introv-b skip", "Salta");
  box.append(v, snd, skip); document.body.prepend(box); root.classList.add("introv-on");
  let over = false, started = false, swap = false, still = null, stillEnd = 0;
  const close = (ok, keep) => {
    if (over) return; over = true; clearTimeout(wait); clearTimeout(max); clearTimeout(stillEnd); clearTimeout(slow);
    root.classList.remove("introv-on"); box.classList.add("out"); if (!keep) done(ok);
    removeEventListener("keydown", esc); removeEventListener("resize", turn); setTimeout(() => { v.pause(); v.removeAttribute("src"); v.load(); box.remove(); }, ok ? 800 : 250);
  };
  // se non parte in nessun modo: da sola si passa alla schermata ferma, dopo un tocco si va avanti
  const fail = () => { if (over) return; if (tap) return close(false); close(false, true); dedaloIngresso(done); };
  // se il telefono viene ruotato, continua dallo stesso punto con l'altro formato
  const turn = () => { const u = pick(); if (over || still || v.getAttribute("src") === u) return; const t = v.currentTime; started = false; swap = true; v.src = u;
    v.addEventListener("loadedmetadata", () => { v.currentTime = t; const q = v.play(); if (q) q.catch(() => {}); swap = false; }, { once: true }); };
  addEventListener("resize", turn);
  const esc = e => { if (e.key === "Escape") close(true); };
  let wanted = false, slow = 0, wait = setTimeout(() => { if (!started) fail(); }, 9000), max = setTimeout(() => close(true), 25000);
  v.addEventListener("playing", () => { if (still && !wanted) return v.pause(); started = true; clearTimeout(slow); if (still) { still.remove(); still = null; } });
  v.addEventListener("ended", () => close(true)); v.addEventListener("error", () => started ? close(true) : fail());
  skip.addEventListener("click", () => close(true)); addEventListener("keydown", esc);
  // un tocco in qualsiasi punto (o su «Attiva audio») fa ripartire l'intro con la musica
  const sound = () => { wanted = true; clearTimeout(stillEnd); clearTimeout(wait); v.muted = false; v.currentTime = 0; snd.textContent = "Togli audio"; v.play().catch(() => close(true)); };
  snd.addEventListener("click", e => { e.stopPropagation(); if (v.muted || still) sound(); else { v.muted = true; snd.textContent = "Attiva audio"; } });
  skip.addEventListener("click", e => e.stopPropagation());
  box.addEventListener("click", () => { if (!over && (v.muted || still)) sound(); });
  // con il risparmio energetico l'iPhone blocca i video automatici ma non le immagini animate: l'intro parte lo stesso, muta
  const animated = () => {
    if (over || still) return;
    still = new Image(); still.alt = ""; still.className = "introv-still";
    still.onload = () => { if (over || !still) return; started = true; box.prepend(still); stillEnd = setTimeout(() => close(true), 6200); };
    still.onerror = () => fail(); still.src = pick(".webp");
  };
  const p = v.play(); if (p) p.catch(() => { if (!swap) animated(); });
  // a volte l'iPhone non blocca il video ma nemmeno lo avvia: dopo poco si passa comunque all'immagine animata
  slow = setTimeout(() => { if (!started) animated(); }, 1500);
});

// schermata d'ingresso senza movimento: tocco sul sigillo = intro con la musica
function dedaloIngresso(done) {
  const root = document.documentElement, box = document.createElement("div");
  box.className = "introv ingresso"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Ingresso al sito di Dedalo");
  box.innerHTML = '<button type="button" class="ing-go"><img src="assets/moneta.webp?v=2" alt="" width="220" height="220"><b>DEDALO</b><span class="pill">▶\uFE0E Tocca per iniziare</span></button><button type="button" class="introv-b skip">Vai al sito</button>';
  document.body.prepend(box); root.classList.add("introv-on");
  const end = () => { removeEventListener("keydown", esc); root.classList.remove("introv-on"); box.remove(); };
  const esc = e => { if (e.key === "Escape") { end(); done(false); } };
  addEventListener("keydown", esc);
  box.querySelector(".skip").addEventListener("click", () => { end(); done(false); });
  box.querySelector(".ing-go").addEventListener("click", () => { end(); dedaloApri(true).then(done); });
}

window.dedaloIntro = dedaloApri(false);

document.addEventListener("DOMContentLoaded", () => {
  const b = document.getElementById("sealBtn"), to = document.getElementById("video"); if (!b || !to) return;
  b.addEventListener("click", () => dedaloApri(true).then(() => to.scrollIntoView({ behavior: "instant", block: "start" })));
});
