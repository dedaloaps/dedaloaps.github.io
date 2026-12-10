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
// sigillo: si inclina seguendo il dito, il mouse o il telefono
(() => {
  const w = document.getElementById("seal"); if (!w || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const set = (x, y) => { x = Math.max(-1, Math.min(1, x)); y = Math.max(-1, Math.min(1, y));
    w.style.setProperty("--ry", (x * 16) + "deg"); w.style.setProperty("--rx", (-y * 16) + "deg");
    w.style.setProperty("--gx", (30 + x * 35) + "%"); w.style.setProperty("--gy", (25 + y * 35) + "%"); };
  addEventListener("pointermove", e => { const r = w.getBoundingClientRect(); set((e.clientX - r.left - r.width / 2) / (innerWidth / 2), (e.clientY - r.top - r.height / 2) / (innerHeight / 2)); }, { passive: true });
  addEventListener("deviceorientation", e => { if (e.gamma == null) return; set(e.gamma / 30, (e.beta - 45) / 30); }, { passive: true });
})();
