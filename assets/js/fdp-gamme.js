/* =========================================================
   Flux de Passion — « La gamme » en affiches pastel
   Une affiche par gamme : fond pastel, titre Anton bleu nuit,
   produits détourés posés en éventail.
   <div class="fdp-bento" data-fdp-bento></div>
   + assets/data/produits.js (window.LN_PRODUITS)
   ========================================================= */
(() => {
  const root = document.querySelector("[data-fdp-bento]");
  const DATA = window.LN_PRODUITS || [];
  if (!root || !DATA.length) return;

  // Gammes affichées, dans l'ordre (seules celles qui ont des photos détourées)
  const GAMMES = [
    { g: "Déodorant Ultimate Edition", label: "Déodorants Ultimate",     bg: "#F2A7B8" },
    { g: "Eau de Cologne",             label: "Eaux de Cologne",         bg: "#DCCBFA" },
    { g: "Roll-on",                    label: "Roll\u2011on",            bg: "#C1E0BC" },
    { g: "Shampooing",                 label: "Shampooings",             bg: "#CFE9F8" },
    { g: "Masque capillaire",          label: "Masques capillaires",     bg: "#FBD7B8" },
    { g: "Roll-on Ultimate",           label: "Roll\u2011on Ultimate",   bg: "#EFE6DE" },
  ];
  // Photos détourées disponibles dans assets/img/cut/
  const CUT = new Set([238,239,240,241,242,243,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,299,300,301,302,303,304,305,313,315,317,319,321,323].map(n => `fdp-${n}`));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const key = p => (p.i.match(/(fdp-\d+)\./) || [])[1];
  const cut = p => `assets/img/cut/${key(p)}.webp?v=2`;

  root.innerHTML = GAMMES.map((x, i) => {
    const all = DATA.filter(p => p.b === "flux-de-passion" && p.g === x.g);
    const shots = all.filter(p => p.i && CUT.has(key(p))).slice(0, 5);
    if (!shots.length) return "";
    const unit = /cologne/i.test(x.g) ? "parfums" : "références";
    const names = all.slice(0, 5).map(p => esc(p.n)).join(", ") + (all.length > 5 ? "…" : ".");
    return `<a class="fdp-tile fdp-tile--${i}" href="produits.html?marque=flux-de-passion&q=${encodeURIComponent(x.g)}" style="--bg:${x.bg}">
      <span class="fdp-tile-count">${all.length} ${unit}</span>
      <h3 class="fdp-tile-title">${esc(x.label)}</h3>
      <p class="fdp-tile-names">${names}</p>
      <span class="fdp-tile-shelf">
        ${shots.map((p, k) => `<img src="${cut(p)}" alt="${esc(x.label)} ${esc(p.n)}" loading="lazy" decoding="async" style="--k:${k - (shots.length - 1) / 2}">`).join("")}
      </span>
      <span class="fdp-tile-cta">Voir la gamme</span>
    </a>`;
  }).join("");

  // Entrée en cascade : chaque affiche se dévoile par un masque (clip-path), sans flou
  const items = [...root.querySelectorAll(".fdp-tile")];
  if (window.gsap && window.ScrollTrigger && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.fromTo(items, { opacity: 0, clipPath: "inset(14% 0% 0% 0%)" },
      { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.out", stagger: 0.08,
        scrollTrigger: { trigger: root, start: "top 82%" },
        onComplete: () => gsap.set(items, { clearProps: "clipPath" }) });
  }
})();
