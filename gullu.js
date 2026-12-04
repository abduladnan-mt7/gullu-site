// The hero demo: Select, as in Gullu. Tap a photo once to mark Shrink, twice for Delete,
// a third time to clear it. Do It frees the space and Gullu cheers, once, for the real result.
// Gullu's lines follow the app's personality rules: short, plain, with real numbers.
(() => {
  "use strict";
  const PHOTOS = [
    { id: 1043, alt: "Cliffs over a mountain lake", mb: 5.8, save: 2.6 },
    { id: 237, alt: "Black puppy on wooden boards", mb: 3.4, save: 1.4 },
    { id: 1050, alt: "Sea stacks off a rocky coast, video", mb: 132, save: 84, dur: "0:48" },
    { id: 1080, alt: "Strawberries", mb: 4.1, save: 1.8 },
    { id: 433, alt: "Brown bear", mb: 4.6, save: 2.0 },
    { id: 1018, alt: "Green hills and a winding road", mb: 6.4, save: 2.9 },
    { id: 1025, alt: "Pug wrapped in a blanket", mb: 3.1, save: 1.3 },
    { id: 448, alt: "Rooftops of a town", mb: 5.2, save: 2.3 },
    { id: 1039, alt: "Waterfall in a green forest, video", mb: 61, save: 39, dur: "0:22" },
    { id: 999, alt: "Cake and coffee from above", mb: 3.7, save: 1.6 },
    { id: 244, alt: "Pelicans on a pier", mb: 4.4, save: 1.9 },
    { id: 558, alt: "Snowy mountains under a blue sky", mb: 5.5, save: 2.4 },
  ];
  const NEXT = { none: "shrink", shrink: "delete", delete: "none" };
  const WORD = { none: "not marked", shrink: "marked to shrink", delete: "marked to delete" };

  const grid = document.getElementById("grid");
  const tally = document.getElementById("tally");
  const bubble = document.getElementById("bubble");
  const doit = document.getElementById("doit");
  const reset = document.getElementById("reset");
  const gullu = document.getElementById("gullu");
  const pupils = document.getElementById("pupils");
  if (!grid || !gullu) return;

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const marks = PHOTOS.map(() => "none");
  let done = false;

  const fmt = (mb) => {
    if (mb >= 1000) return `${(mb / 1000).toFixed(1)} GB`;
    if (mb >= 10) return `${Math.round(mb)} MB`;
    return `${mb.toFixed(1)} MB`;
  };
  const el = (tag, attrs = {}, html = "") => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (html) n.innerHTML = html;
    return n;
  };

  const ICON_SHRINK = '<svg viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3l-5 5M10 4v4h4M3 15l5-5M8 14v-4H4"/></svg>';
  const ICON_DELETE = '<svg viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 5l8 8M13 5l-8 8"/></svg>';

  const tiles = PHOTOS.map((p, i) => {
    const b = el("button", { type: "button", class: "tile", "data-mark": "none" });
    b.innerHTML =
      `<img src="img/demo/${p.id}.webp" alt="" width="320" height="320" decoding="async">` +
      (p.dur ? `<span class="dur">${p.dur}</span>` : "") +
      `<span class="size">${fmt(p.mb)}</span>` +
      `<span class="badge b-shrink">${ICON_SHRINK}</span><span class="badge b-delete">${ICON_DELETE}</span>`;
    b.setAttribute("aria-label", label(i));
    b.addEventListener("click", () => tap(i));
    grid.appendChild(b);
    return b;
  });

  function label(i) {
    const p = PHOTOS[i];
    return `${p.alt}, ${fmt(p.mb)}, ${WORD[marks[i]]}`;
  }

  function sums() {
    let del = 0, delMB = 0, shr = 0, shrMB = 0;
    marks.forEach((m, i) => {
      if (m === "delete") { del++; delMB += PHOTOS[i].mb; }
      if (m === "shrink") { shr++; shrMB += PHOTOS[i].save; }
    });
    return { del, delMB, shr, shrMB, count: del + shr, free: delMB + shrMB };
  }

  function render() {
    const s = sums();
    const parts = [];
    if (s.del) parts.push(`<span class="del">Delete ${s.del}</span> · ${fmt(s.delMB)}`);
    if (s.shr) parts.push(`<span class="shr">Shrink ${s.shr}</span> · saves about ${fmt(s.shrMB)}`);
    tally.innerHTML = s.count
      ? `${parts.join(" · ")}<span class="free">You'll free about ${fmt(s.free)}</span>`
      : `<span class="hint">Nothing marked yet.</span>`;
    doit.disabled = s.count === 0;
    doit.textContent = s.count ? `Do It · ${s.count} marked` : "Do It";
    if (s.count) say(`I'll free about <b>${fmt(s.free)}</b> when you tap Do It.`, "tidy");
    else say("Tap a photo once to shrink it, twice to delete it.", "idle");
  }

  let lastLine = "";
  function say(html, mood) {
    if (html !== lastLine) { bubble.innerHTML = html; lastLine = html; }
    setMood(mood);
  }

  function setMood(mood) {
    if (gullu.dataset.mood === mood) return;
    gullu.dataset.mood = mood;
    if (still) return;
    gullu.classList.remove("hop", "hop-small");
    void gullu.getBoundingClientRect(); // restart the animation
    gullu.classList.add(mood === "cheer" ? "hop" : "hop-small");
  }
  gullu.addEventListener("animationend", (e) => {
    if (e.animationName === "g-hop" || e.animationName === "g-hop-small") gullu.classList.remove("hop", "hop-small");
  });

  // Gullu looks at the photo you tap, as he looks toward a card being dragged in the app.
  function look(target) {
    if (!pupils || still) return;
    const g = gullu.getBoundingClientRect();
    const t = target.getBoundingClientRect();
    const dx = t.left + t.width / 2 - (g.left + g.width / 2);
    const dy = t.top + t.height / 2 - (g.top + g.height * 0.48);
    const len = Math.hypot(dx, dy) || 1;
    pupils.style.transform = `translate(${((dx / len) * 2.8).toFixed(2)}px, ${((dy / len) * 2.2).toFixed(2)}px)`;
    clearTimeout(look.t);
    look.t = setTimeout(() => { pupils.style.transform = ""; }, 2200);
  }

  function tap(i) {
    if (done) return;
    marks[i] = NEXT[marks[i]];
    tiles[i].dataset.mark = marks[i];
    tiles[i].setAttribute("aria-label", label(i));
    look(tiles[i]);
    render();
  }

  doit.addEventListener("click", () => {
    const s = sums();
    if (!s.count || done) return;
    done = true;
    marks.forEach((m, i) => {
      const t = tiles[i];
      t.disabled = true;
      if (m === "delete") { t.classList.add("gone"); t.setAttribute("aria-label", `${PHOTOS[i].alt}, deleted`); }
      if (m === "shrink") {
        t.classList.add("shrunk"); t.dataset.mark = "none";
        t.querySelector(".size").textContent = fmt(PHOTOS[i].mb - PHOTOS[i].save);
        t.setAttribute("aria-label", `${PHOTOS[i].alt}, shrunk to ${fmt(PHOTOS[i].mb - PHOTOS[i].save)}`);
      }
    });
    tally.innerHTML = `<span class="free">Freed ${fmt(s.free)}</span>Deletes wait 30 days in Recently Deleted. Shrunk originals wait in Review.`;
    bubble.classList.add("done");
    say(`Done! You freed <b>${fmt(s.free)}</b>.`, "cheer");
    doit.hidden = true;
    reset.hidden = false;
    reset.focus();
  });

  reset.addEventListener("click", () => {
    done = false;
    marks.fill("none");
    tiles.forEach((t, i) => {
      t.disabled = false;
      t.classList.remove("gone", "shrunk");
      t.dataset.mark = "none";
      t.querySelector(".size").textContent = fmt(PHOTOS[i].mb);
      t.setAttribute("aria-label", label(i));
    });
    bubble.classList.remove("done");
    doit.hidden = false;
    reset.hidden = true;
    render();
    tiles[0].focus();
  });

  render();
})();
