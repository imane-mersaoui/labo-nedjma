/* =========================================================
   Page « Le Groupe » — animations (gx)
   GSAP 3 + ScrollTrigger + Lenis (chargés par CDN dans la page).
   Règles : on n'anime que transform, opacity et clip-path ; mesures au refresh
   seulement ; prefers-reduced-motion = tout est à sa place, sans mouvement.
   ========================================================= */
(() => {
  const root = document.getElementById("gx");
  if (!root) return;
  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = matchMedia("(pointer: coarse)").matches;

  /* ---------- Marques : le panneau survolé (ou touché au clavier) s'ouvre ---------- */
  const panels = $$(".gx-panel");
  panels.forEach(p => {
    const open = () => panels.forEach(x => x.classList.toggle("is-open", x === p));
    p.addEventListener("mouseenter", open);
    p.addEventListener("focus", open);
  });

  /* ---------- Ouverture : les photos se remplacent toutes les 4,5 s (balayage latéral) ---------- */
  const media = $(".gx-hero-media");
  if (media && !reduce) {
    const imgs = $$(":scope > img", media), dots = $$(".gx-hero-dots i", media);
    let cur = 0;
    setInterval(() => {
      if (document.hidden) return;
      const next = (cur + 1) % imgs.length, el = imgs[next];
      el.style.transition = "none"; el.style.clipPath = "inset(0 0 0 100%)"; el.style.zIndex = 2;
      imgs[cur].style.zIndex = 1;
      void el.offsetWidth;
      el.style.transition = "clip-path 1.2s cubic-bezier(.77,0,.18,1)";
      el.style.clipPath = "inset(0 0 0 0)";
      dots.forEach((d, i) => d.classList.toggle("is-on", i === next));
      cur = next;
    }, 4500);
  }

  if (!window.gsap || !window.ScrollTrigger || reduce) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const EASE = "expo.out";

  let lenis = null;
  if (window.Lenis && !isTouch) {
    document.documentElement.style.scrollBehavior = "auto";
    lenis = new Lenis({ lerp: 0.14, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll("[data-drawer], [data-search], .mega").forEach(el => el.setAttribute("data-lenis-prevent", ""));
  }
  const SCRUB = lenis ? true : 0.6;

  /* ---------- Titres ligne par ligne (le masque est retiré à la fin : rien n'est coupé) ---------- */
  $$("[data-lines]").forEach(h => {
    gsap.fromTo(h.querySelectorAll(".ln > span"), { clipPath: "inset(-25% -5% 100% -5%)", yPercent: 60 },
      { clipPath: "inset(-25% -5% -35% -5%)", yPercent: 0, clearProps: "clipPath", duration: 1.3, ease: EASE, stagger: 0.1,
        scrollTrigger: { trigger: h, start: "top 88%", once: true } });
  });
  /* ---------- Ouverture : les photos s'ouvrent l'une après l'autre, puis dézooment doucement au scroll ---------- */
  gsap.from(".gx-top-kicker, .gx-top-side", { opacity: 0, duration: 1.2, stagger: 0.15, delay: 0.4 });
  const cards = $$(".gx-card");
  if (cards.length) {
    gsap.fromTo(cards, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", stagger: 0.1, delay: 0.25, clearProps: "clipPath" });
    gsap.from($$(".gx-card figcaption"), { opacity: 0, duration: 1, stagger: 0.1, delay: 1.2 });
    cards.forEach((c, i) => gsap.fromTo(c.querySelector("img"), { scale: 1.18 }, { scale: 1, ease: "none",
      scrollTrigger: { trigger: ".gx-top", start: "top top", end: "bottom top", scrub: SCRUB } }));
  }

  /* ---------- Manifeste : les mots s'allument au fil du scroll ---------- */
  const kar = $("[data-karaoke]");
  if (kar) {
    kar.innerHTML = kar.textContent.trim().split(/\s+/).map(w => `<span class="k">${w}</span>`).join(" ");
    gsap.to(kar.querySelectorAll(".k"), { opacity: 1, stagger: 0.1, ease: "none",
      scrollTrigger: { trigger: kar, start: "top 78%", end: "bottom 45%", scrub: SCRUB } });
  }

  /* ---------- Chiffres : chaque ligne s'ouvre, le nombre défile jusqu'à sa valeur ---------- */
  $$(".gx-num").forEach((row, i) => {
    const n = row.querySelector("[data-gx-count]"), end = +n.dataset.gxCount;
    n.textContent = "0";
    gsap.from(row.querySelector("p"), { opacity: 0, duration: 1, scrollTrigger: { trigger: row, start: "top 85%", once: true } });
    gsap.fromTo(row.querySelector("strong"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.2, ease: "expo.inOut", clearProps: "clipPath",
      scrollTrigger: { trigger: row, start: "top 85%", once: true,
        onEnter: () => { const o = { v: 0 }; gsap.to(o, { v: end, duration: 1.8, ease: "power3.out", onUpdate: () => (n.textContent = Math.round(o.v)) }); } } });
  });

  /* ---------- Histoire : le trait doré se dessine, l'année à gauche suit l'étape en cours ---------- */
  const steps = $(".gx-steps");
  if (steps) {
    const yearEl = $(".gx-hist-year");
    ScrollTrigger.create({ trigger: steps, start: "top 60%", end: "bottom 60%",
      onUpdate: self => steps.style.setProperty("--p", self.progress.toFixed(3)) });
    $$(".gx-step", steps).forEach(st => {
      ScrollTrigger.create({ trigger: st, start: "top 62%", end: "bottom 62%",
        onToggle: self => {
          if (!self.isActive) return;
          st.classList.add("is-on");
          if (yearEl && yearEl.textContent !== st.dataset.year) {
            gsap.fromTo(yearEl, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" });
            yearEl.textContent = st.dataset.year;
          }
        } });
      gsap.from(st.querySelectorAll("h3, p, img"), { opacity: 0, x: 24, duration: 1, ease: "power3.out", stagger: 0.06,
        scrollTrigger: { trigger: st, start: "top 82%", once: true } });
    });
  }

  /* ---------- Savoir-faire : la photo s'ouvre et glisse doucement dans son cadre ---------- */
  const lab = $(".gx-lab-photo");
  if (lab) {
    gsap.fromTo(lab, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut",
      scrollTrigger: { trigger: lab, start: "top 80%", once: true } });
    const shots = $$("img", lab);
    lab.classList.add("is-ready"); shots[0].classList.add("is-on");
    $$(".gx-lab-item").forEach((it, i) => ScrollTrigger.create({ trigger: it, start: "top 60%", end: "bottom 60%",
      onToggle: self => { if (self.isActive) shots.forEach((im, j) => im.classList.toggle("is-on", j === Math.min(i, shots.length - 1))); } }));
    $$(".gx-lab-item").forEach(it => gsap.from(it.children, { opacity: 0, x: 24, duration: 1, stagger: 0.07, ease: "power3.out",
      scrollTrigger: { trigger: it, start: "top 85%", once: true } }));
  }

  /* ---------- Marques : les lignes s'ouvrent l'une après l'autre ---------- */
  gsap.fromTo(".gx-panel", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.4, ease: "expo.inOut", stagger: 0.12, clearProps: "clipPath",
    scrollTrigger: { trigger: ".gx-panels", start: "top 85%", once: true } });

  /* ---------- Photos du manifeste : elles s'ouvrent de gauche à droite, l'image dézoome dans son cadre ---------- */
  const shotsM = $$(".gx-shot");
  if (shotsM.length) {
    gsap.set(shotsM, { clipPath: "inset(0% 100% 0% 0%)" });
    ScrollTrigger.batch(shotsM, { start: "top 88%", once: true, onEnter: batch => {
      gsap.to(batch, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", stagger: 0.14 });
      gsap.fromTo(batch.map(x => x.querySelector("img")), { scale: 1.25 }, { scale: 1, duration: 1.9, ease: "expo.out", stagger: 0.14, clearProps: "transform" });
    } });
  }
  /* ---------- Chiffres : la photo de chaque ligne s'ouvre ---------- */
  $$(".gx-num img").forEach(im => gsap.fromTo(im, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", duration: 1.3, ease: "expo.inOut",
    scrollTrigger: { trigger: im, start: "top 88%", once: true } }));
  /* ---------- Export : la grande photo s'élargit au scroll ---------- */
  const ep = $(".gx-export-photo");
  if (ep) gsap.timeline({ scrollTrigger: { trigger: ep, start: "top 90%", end: "center 55%", scrub: SCRUB } })
    .fromTo(ep, { clipPath: "inset(0% 12% 0% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, 0)
    .fromTo(ep.querySelector("img"), { scale: 1.2, yPercent: -8 }, { scale: 1, yPercent: 0, ease: "none" }, 0);

  /* ---------- Export : les zones puis la carte ---------- */
  gsap.from(".gx-zone", { opacity: 0, x: 24, duration: 1, stagger: 0.1, ease: "power3.out",
    scrollTrigger: { trigger: ".gx-zones", start: "top 85%", once: true } });
  gsap.fromTo(".gx-map", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.8, ease: "expo.inOut",
    scrollTrigger: { trigger: ".gx-map", start: "top 82%", once: true } });

  /* ---------- Fin : traits des engagements, titre qui se remplit d'or ---------- */
  gsap.from(".gx-values li", { opacity: 0, x: 24, duration: 1, stagger: 0.12, ease: "power3.out",
    scrollTrigger: { trigger: ".gx-values", start: "top 85%", once: true } });
  gsap.fromTo(".gx-fill-top", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "none",
    scrollTrigger: { trigger: ".gx-cta", start: "top 80%", end: "center 50%", scrub: SCRUB } });

  let timer;
  const refresh = () => { clearTimeout(timer); timer = setTimeout(() => ScrollTrigger.refresh(), 150); };
  addEventListener("load", refresh);
  if (document.fonts) document.fonts.ready.then(refresh);
})();
