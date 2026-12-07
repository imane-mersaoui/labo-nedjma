/* Labo Nedjma — Catalogue produits
   Données : assets/data/produits.js (window.LN_PRODUITS) */
(() => {
  const DATA = window.LN_PRODUITS || [];
  const BRANDS = {
    "flux-care": { name: "Flux Care", logo: "assets/logos/flux-care.png" },
    "flux-care-men": { name: "Flux Care Men Edition", logo: "assets/logos/flux-care-men.png" },
    "flux-de-passion": { name: "Flux de Passion", logo: "assets/logos/flux-de-passion.png" },
    "flux-de-passion-homme": { name: "Flux de Passion Homme", logo: "assets/logos/flux-de-passion-homme.png" },
    "dakkar": { name: "Dakkar", logo: "assets/logos/dakkar.png" }
  };
  const UNIVERS = ["Cheveux", "Visage", "Bain & douche", "Déodorants", "Crèmes & soins corps", "Parfums & brumes", "Savons", "Hygiène intime", "Homme"];
  const inU = (p, u) => u === "Homme" ? p.h : p.u === u;
  const CAT = { cheveux: "Cheveux", visage: "Visage", corps: "Bain & douche", deodorants: "Déodorants", parfum: "Parfums & brumes", savons: "Savons", homme: "Homme" };
  const PAGE = 24;

  const $ = (s, r = document) => r.querySelector(s);
  const grid = $("[data-pc-grid]");
  if (!grid) return;
  const brandWrap = $("[data-pc-brands]"), chipWrap = $("[data-pc-chips]"), search = $("[data-pc-search]"),
        sortSel = $("[data-pc-sort]"), countEl = $("[data-pc-count]"), more = $("[data-pc-more]"),
        moreBtn = $("[data-pc-more-btn]"), moreTxt = $("[data-pc-more-txt]"), bar = $("[data-pc-progress]"),
        empty = $("[data-pc-empty]"), dlg = $("[data-pdx]");

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  DATA.forEach(p => { p._s = norm([BRANDS[p.b].name, p.g, p.n, p.f, p.u, p.d, p.v].join(" ")); });

  const state = { b: "all", u: "all", q: "", sort: "default", shown: PAGE };
  let list = [];

  /* ---- lecture / écriture de l'URL ---- */
  const readUrl = () => {
    const sp = new URLSearchParams(location.search);
    if (sp.get("marque") && BRANDS[sp.get("marque")]) state.b = sp.get("marque");
    if (sp.get("univers") && UNIVERS.includes(sp.get("univers"))) state.u = sp.get("univers");
    if (CAT[sp.get("cat")]) state.u = CAT[sp.get("cat")];
    if (sp.get("q")) state.q = sp.get("q");
  };
  const writeUrl = () => {
    const sp = new URLSearchParams();
    if (state.b !== "all") sp.set("marque", state.b);
    if (state.u !== "all") sp.set("univers", state.u);
    if (state.q) sp.set("q", state.q);
    const qs = sp.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
  };

  /* ---- visuel ou placeholder ---- */
  const visual = (p, cls = "") => p.i
    ? `<img src="${esc(p.i)}" alt="${esc(BRANDS[p.b].name + " — " + p.g + " " + p.n)}" loading="lazy" decoding="async"${cls}>`
    : `<div class="pc-ph"><img src="${BRANDS[p.b].logo}" alt="" loading="lazy"><span>${esc(p.f)}</span></div>`;

  /* ---- filtres ---- */
  const matches = (p, ignore) => (ignore === "b" || state.b === "all" || p.b === state.b)
    && (ignore === "u" || state.u === "all" || inU(p, state.u))
    && (!state.q || norm(state.q).split(/\s+/).every(w => p._s.includes(w)));

  const renderBrands = () => {
    const c = b => DATA.filter(p => (b === "all" || p.b === b) && matches(p, "b")).length;
    brandWrap.innerHTML = `<button type="button" class="pc-brand${state.b === "all" ? " is-active" : ""}" data-b="all"><span class="cb-all">Toutes</span><small>${c("all")} produits</small></button>` +
      Object.entries(BRANDS).map(([k, v]) => `<button type="button" class="pc-brand${state.b === k ? " is-active" : ""}" data-b="${k}" aria-label="${esc(v.name)}"><img src="${v.logo}" alt="${esc(v.name)}"><small>${c(k)} produits</small></button>`).join("");
  };
  const renderChips = () => {
    const c = u => DATA.filter(p => (u === "all" || inU(p, u)) && matches(p, "u")).length;
    chipWrap.innerHTML = [["all", "Tout"], ...UNIVERS.map(u => [u, u])]
      .filter(([u]) => u === "all" || c(u) > 0 || state.u === u)
      .map(([u, l]) => `<button type="button" class="chip${state.u === u ? " is-active" : ""}" data-u="${esc(u)}">${esc(l)}<em>${c(u)}</em></button>`).join("");
  };

  const card = (p, i) => `<a href="#${p.id}" class="pc-card" data-id="${p.id}" data-b="${p.b}" style="animation-delay:${Math.min(i % PAGE, 12) * 35}ms">
      <div class="pc-media"><span class="pc-tag">${esc(p.f)}</span>${visual(p)}<span class="pc-view">Voir la fiche</span></div>
      <div class="pc-body"><span class="pc-brandname">${esc(BRANDS[p.b].name)}</span><h3>${esc(p.n)}</h3><p class="pc-line">${esc(p.g)}</p></div>
    </a>`;

  const apply = (reset = true) => {
    if (reset) state.shown = PAGE;
    list = DATA.filter(p => matches(p));
    if (state.sort === "default") list = [...list].sort((a, b) => (b.i ? 1 : 0) - (a.i ? 1 : 0));
    if (state.sort === "az") list = [...list].sort((a, b) => a.n.localeCompare(b.n, "fr"));
    if (state.sort === "gamme") list = [...list].sort((a, b) => (a.g + a.n).localeCompare(b.g + b.n, "fr"));
    const vis = list.slice(0, state.shown);
    grid.innerHTML = vis.map(card).join("");
    countEl.innerHTML = `<strong>${list.length}</strong> produit${list.length > 1 ? "s" : ""}`;
    empty.hidden = list.length > 0;
    more.hidden = list.length <= PAGE && vis.length === list.length;
    moreBtn.hidden = vis.length >= list.length;
    moreTxt.textContent = `${vis.length} sur ${list.length} produits affichés`;
    bar.style.width = (list.length ? vis.length / list.length * 100 : 0) + "%";
    renderBrands(); renderChips(); writeUrl();
  };

  brandWrap.addEventListener("click", e => { const b = e.target.closest("[data-b]"); if (!b) return; state.b = b.dataset.b; apply(); });
  chipWrap.addEventListener("click", e => { const c = e.target.closest("[data-u]"); if (!c) return; state.u = c.dataset.u; apply(); });
  let t; search.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { state.q = search.value.trim(); apply(); }, 180); });
  sortSel.addEventListener("change", () => { state.sort = sortSel.value; apply(); });
  moreBtn.addEventListener("click", () => {
    const from = state.shown; state.shown += PAGE;
    grid.insertAdjacentHTML("beforeend", list.slice(from, state.shown).map(card).join(""));
    const vis = Math.min(state.shown, list.length);
    moreBtn.hidden = vis >= list.length;
    moreTxt.textContent = `${vis} sur ${list.length} produits affichés`;
    bar.style.width = vis / list.length * 100 + "%";
  });
  $("[data-pc-reset]")?.addEventListener("click", () => { Object.assign(state, { b: "all", u: "all", q: "" }); search.value = ""; apply(); });

  /* ---- fiche produit ---- */
  let current = null;
  const open = (id, push = true) => {
    const p = DATA.find(x => x.id === id); if (!p) return;
    current = p;
    const br = BRANDS[p.b];
    const same = DATA.filter(x => x.b === p.b && x.g === p.g && x.id !== p.id).slice(0, 12);
    const idx = list.indexOf(p);
    dlg.innerHTML = `<div class="pdx-inner">
      <div class="pdx-media">${visual(p)}
        <div class="pdx-nav"><button type="button" data-nav="-1" aria-label="Produit précédent" ${idx <= 0 ? "disabled" : ""}>←</button><button type="button" data-nav="1" aria-label="Produit suivant" ${idx < 0 || idx >= list.length - 1 ? "disabled" : ""}>→</button></div>
      </div>
      <div class="pdx-content">
        <img class="pdx-logo" src="${br.logo}" alt="${esc(br.name)}">
        <p class="pdx-eyebrow">${esc(p.g)}</p>
        <h2 id="pdx-title">${esc(p.n)}</h2>
        <div class="pdx-tags"><span>${esc(p.u)}</span>${p.u.startsWith(p.f) ? "" : `<span>${esc(p.f)}</span>`}${p.h ? "<span>Homme</span>" : ""}</div>
        ${p.d ? `<p class="pdx-desc">${esc(p.d)}</p>` : `<p class="pdx-desc">${esc(br.name)} — ${esc(p.g)}, parfum ${esc(p.n)}. Formulé et fabriqué par Labo Nedjma en Algérie.</p>`}
        ${p.v ? `<div class="pdx-format">◆ ${esc(p.v)}</div>` : ""}
        <div class="pdx-actions">
          <a href="contact.html#b2b" class="btn btn-primary">Devenir distributeur</a>
          <a href="contact.html" class="btn btn-ghost">Où le trouver ?</a>
        </div>
        ${same.length ? `<div class="pdx-related"><h4>Dans la même gamme</h4><div class="pdx-rel">${same.map(s => `<button type="button" data-rel="${s.id}"><div class="rel-img">${visual(s)}</div><small>${esc(s.n)}</small></button>`).join("")}</div></div>` : ""}
      </div>
      <button type="button" class="pdx-close" data-close aria-label="Fermer" autofocus><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 2l12 12M14 2L2 14"/></svg></button>
    </div>`;
    dlg.setAttribute("aria-labelledby", "pdx-title");
    if (!dlg.open) { dlg.showModal(); document.body.classList.add("pdx-open"); }
    dlg.querySelector(".pdx-content").scrollTop = 0; dlg.querySelector(".pdx-inner").scrollTop = 0;
    if (push) history.replaceState(null, "", location.pathname + location.search + "#" + p.id);
    document.title = `${p.n} — ${br.name} | Labo Nedjma`;
  };
  const close = () => { if (dlg.open) dlg.close(); };
  dlg.addEventListener("close", () => {
    document.body.classList.remove("pdx-open");
    history.replaceState(null, "", location.pathname + location.search);
    document.title = "Produits — Labo Nedjma";
    const c = current && grid.querySelector(`[data-id="${current.id}"]`); c?.focus({ preventScroll: true });
  });
  dlg.addEventListener("click", e => {
    if (e.target === dlg || e.target.closest("[data-close]")) return close();
    const r = e.target.closest("[data-rel]"); if (r) return open(r.dataset.rel);
    const n = e.target.closest("[data-nav]");
    if (n) { const i = list.indexOf(current) + +n.dataset.nav; if (list[i]) open(list[i].id); }
  });
  document.addEventListener("keydown", e => {
    if (!dlg.open) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const i = list.indexOf(current) + (e.key === "ArrowRight" ? 1 : -1); if (list[i]) open(list[i].id); }
  });
  grid.addEventListener("click", e => { const c = e.target.closest(".pc-card"); if (c) { e.preventDefault(); open(c.dataset.id); } });

  readUrl();
  search.value = state.q;
  apply();
  if (location.hash.length > 1) open(decodeURIComponent(location.hash.slice(1)), false);
})();
