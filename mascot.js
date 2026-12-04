// Gullu, alive. One rig for every page, moved the way the app moves him (App/Design/Mascot.swift):
// a gentle bob at rest (2.5% of his size, 1.5 s each way), and on a mood change a hop with
// squash and stretch: 0.08 s of anticipation, a snappy rise, a bouncy landing. Cheer hops 16% of
// his height. On top of that, the small things that make a character feel alive: eyes that follow
// you, a lean toward what he looks at, blinks at uneven intervals, an ear flick now and then.
// Personality rules: at most one Gullu moment per screen; he celebrates real outcomes only.
// Reduce Motion: a still pose. Decorative: hidden from assistive tech.
(() => {
  "use strict";
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SPARK = "M0-12C1.6-2.4 2.4-1.6 12 0C2.4 1.6 1.6 2.4 0 12C-1.6 2.4-2.4 1.6-12 0C-2.4-1.6-1.6-2.4 0-12Z";
  const H = 210; // rig height in viewBox units
  const HOP = { cheer: 0.16, wake: 0.03 };

  const RIG = `
<ellipse class="g-shadow" cx="100" cy="197" rx="56" ry="6"/>
<g class="g-rig"><g class="g-lean"><g class="g-figure">
  <g class="arm arm-l"><ellipse class="ink" cx="32" cy="96" rx="12" ry="24" transform="rotate(-34 32 96)"/></g>
  <g class="arm arm-r"><ellipse class="ink" cx="168" cy="96" rx="12" ry="24" transform="rotate(34 168 96)"/></g>
  <g class="ear-l"><circle class="ink" cx="58" cy="62" r="22"/></g>
  <g class="ear-r"><circle class="ink" cx="142" cy="62" r="22"/></g>
  <path class="ink" d="M100 50C150 50 176 92 178 140C180 172 168 187 140 187L60 187C32 187 20 172 22 140C24 92 50 50 100 50Z"/>
  <ellipse class="cream" cx="100" cy="108" rx="60" ry="44" transform="rotate(-3 100 108)"/>
  <ellipse class="ink" cx="76" cy="103" rx="18" ry="14" transform="rotate(-22 76 103)"/>
  <ellipse class="ink" cx="124" cy="103" rx="18" ry="14" transform="rotate(22 124 103)"/>
  <g class="fx-blush"><ellipse class="blush" cx="57" cy="124" rx="8" ry="4"/><ellipse class="blush" cx="143" cy="124" rx="8" ry="4"/></g>
  <g class="g-eyes">
    <g class="eyes-open">
      <circle class="white" cx="77" cy="101" r="7.2"/><circle class="white" cx="123" cy="101" r="7.2"/>
      <g class="pupils">
        <circle class="ink" cx="77" cy="101.5" r="3.9"/><circle class="ink" cx="123" cy="101.5" r="3.9"/>
        <circle class="white" cx="78.6" cy="99.6" r="1.3"/><circle class="white" cx="124.6" cy="99.6" r="1.3"/>
      </g>
    </g>
    <path class="eyes-happy stroke-white" d="M70 104Q77 95 84 104M116 104Q123 95 130 104"/>
    <path class="eyes-squint stroke-white" d="M71 97L82 102L71 107M129 97L118 102L129 107"/>
    <path class="eyes-closed stroke-white" d="M70 101Q77 107 84 101M116 101Q123 107 130 101"/>
  </g>
  <path class="mouth-smile stroke-ink" d="M92 122Q100 130 108 122"/>
  <g class="mouth-grin"><path class="mouth-dark" d="M90 119Q100 136 110 119Z"/><ellipse class="tongue" cx="100" cy="128.5" rx="5" ry="2.6"/></g>
  <ellipse class="mouth-o mouth-dark" cx="100" cy="125" rx="3.6" ry="3"/>
  <g class="paws">
    <g class="paw-l"><g transform="rotate(-22 76 104)"><ellipse class="ink paw" cx="76" cy="104" rx="22.5" ry="18"/><ellipse class="pad" cx="76" cy="110.5" rx="6.6" ry="4.8"/><circle class="pad" cx="68.5" cy="102.5" r="2.5"/><circle class="pad" cx="76" cy="99.5" r="2.6"/><circle class="pad" cx="83.5" cy="102.5" r="2.5"/></g></g>
    <g class="paw-r"><g transform="rotate(22 124 104)"><ellipse class="ink paw" cx="124" cy="104" rx="22.5" ry="18"/><ellipse class="pad" cx="124" cy="110.5" rx="6.6" ry="4.8"/><circle class="pad" cx="116.5" cy="102.5" r="2.5"/><circle class="pad" cx="124" cy="99.5" r="2.6"/><circle class="pad" cx="131.5" cy="102.5" r="2.5"/></g></g>
  </g>
</g></g></g>
<g class="g-spark"><path class="spark" transform="translate(171 44)" d="${SPARK}"/></g>
<g class="fx-stars">
  <path class="spark" transform="translate(30 60) scale(.6)" d="${SPARK}"/>
  <path class="spark" transform="translate(178 112) scale(.5)" d="${SPARK}"/>
  <path class="spark" transform="translate(22 130) scale(.45)" d="${SPARK}"/>
</g>
<path class="fx-ticks ticks" d="M36 40L42 48M50 30L52 40M24 54L33 57"/>
<g class="fx-zzz"><text class="z z1" x="150" y="46">z</text><text class="z z2" x="164" y="30">z</text><text class="z z3" x="178" y="14">Z</text></g>`;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const easeOut = (t) => 1 - (1 - t) ** 3;
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const back = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; // ease out with overshoot

  // A damped spring, for anything that follows a moving target (eyes, lean).
  class Spring {
    constructor(k, d) { this.k = k; this.d = d; this.x = 0; this.v = 0; this.t = 0; }
    step(dt) { this.v += (-this.k * (this.x - this.t) - this.d * this.v) * dt; this.x += this.v * dt; }
  }

  // The app's hop, as a function of time: anticipation, snappy rise, fall, bouncy landing.
  function hopAt(t, h) {
    if (t < 0.08) { const k = easeOut(t / 0.08); return { y: 0, sx: 1 + 0.08 * k, sy: 1 - 0.1 * k }; }
    if (t < 0.3) { // rise: stretch peaks early, back to round at the top
      const k = (t - 0.08) / 0.22, y = -h * easeOut(k);
      if (k < 0.35) { const u = easeOut(k / 0.35); return { y, sx: 1.08 - 0.12 * u, sy: 0.9 + 0.16 * u }; }
      const u = easeInOut((k - 0.35) / 0.65); return { y, sx: 0.96 + 0.04 * u, sy: 1.06 - 0.06 * u };
    }
    if (t < 0.48) { const k = (t - 0.3) / 0.18; return { y: -h * (1 - k * k), sx: 1 - 0.03 * k, sy: 1 + 0.04 * k }; }
    const k = t - 0.48; // landing: squash, then a bouncy settle
    const w = Math.exp(-9 * k) * Math.cos(2 * Math.PI * 4.2 * k);
    return { y: 0, sx: 1 + 0.08 * w, sy: 1 - 0.1 * w, done: k > 0.6 };
  }
  // A small acknowledgement: a quick squash and recover, no hop.
  function nodAt(t) {
    const w = Math.exp(-10 * t) * Math.sin(2 * Math.PI * 3.2 * t);
    return { sx: 1 + 0.045 * w, sy: 1 - 0.055 * w, done: t > 0.55 };
  }
  // Squeeze: he shrinks, holds, and springs back, every detail intact.
  function squeezeAt(t) {
    if (t < 0.16) { const k = easeOut(t / 0.16); return { sx: 1 + 0.16 * k, sy: 1 - 0.24 * k }; }
    if (t < 0.36) return { sx: 1.16, sy: 0.76 };
    const k = t - 0.36, w = Math.exp(-7 * k) * Math.cos(2 * Math.PI * 3 * k);
    return { sx: 1 + 0.16 * w, sy: 1 - 0.24 * w, done: k > 0.8 };
  }

  function build() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 200 210");
    svg.setAttribute("class", "gullu");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML = RIG;
    return svg;
  }

  function mount(slot, opts = {}) {
    const svg = build();
    const mood0 = opts.mood || slot.dataset.mood || "idle";
    svg.dataset.mood = mood0;
    slot.replaceChildren(svg);
    const q = (s) => svg.querySelector(s);
    const P = {
      rig: q(".g-rig"), lean: q(".g-lean"), eyes: q(".g-eyes"), pupils: q(".pupils"), shadow: q(".g-shadow"),
      armL: q(".arm-l"), armR: q(".arm-r"), earL: q(".ear-l"), earR: q(".ear-r"), pawL: q(".paw-l"), pawR: q(".paw-r"),
    };
    const set = (el, v) => el && el.setAttribute("transform", v);
    const greet = "greet" in slot.dataset;
    const sleepAfter = Number(slot.dataset.sleep || 0) * 1000;
    const poke = slot.dataset.poke || "";

    const born = performance.now();
    const s = {
      mood: mood0, anim: null, wave: null, ear: null, blink: null, peek: null,
      blinkAt: born + rand(900, 2600), earAt: born + rand(3000, 7000), glanceAt: 0, peekAt: born + 1600,
      lookUntil: 0, pointerAt: 0, lastInput: born, cheerAt: born, inView: false, visible: false, greeted: false, t0: born, last: 0,
    };
    const px = new Spring(150, 17), py = new Spring(150, 17), lean = new Spring(80, 13);

    // ---- Where to look ----
    function aimAt(x, y) {
      const r = svg.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * 0.48);
      const d = Math.hypot(dx, dy) || 1, reach = clamp(d / (r.width * 0.55), 0, 1);
      px.t = (dx / d) * 2.8 * reach;
      py.t = (dy / d) * 2.2 * reach;
      lean.t = clamp(dx / (innerWidth * 0.45), -1, 1) * 3.2;
    }
    function lookAt(target, ms = 2200) {
      const r = target.getBoundingClientRect ? target.getBoundingClientRect() : null;
      if (r) aimAt(r.left + r.width / 2, r.top + r.height / 2); else aimAt(target.x, target.y);
      s.lookUntil = performance.now() + ms;
    }

    // ---- Moods ----
    function setMood(mood) {
      if (mood === s.mood) return;
      const was = s.mood;
      s.mood = mood;
      svg.dataset.mood = mood;
      if (mood === "cheer") s.cheerAt = performance.now();
      if (STILL) return;
      if (HOP[mood]) s.anim = { kind: "hop", t: 0, h: HOP[mood] * H };
      else if (was === "sleep") s.anim = { kind: "hop", t: 0, h: HOP.wake * H };
      if (mood !== "sleep") s.blink = { t: 0, n: 1 }; // a blink sells the change of expression
    }
    const nod = () => { if (!STILL && !s.anim) s.anim = { kind: "nod", t: 0 }; };
    const squeeze = () => { if (!STILL) s.anim = { kind: "squeeze", t: 0 }; };
    const wave = () => { if (!STILL) s.wave = { t: 0 }; };
    const peek = () => { if (!STILL && s.mood === "peek" && !s.peek) s.peek = { t: 0 }; };
    function wake() {
      if (s.mood === "sleep") setMood(slot.dataset.mood || "idle");
    }

    // ---- Input: track the pointer, wake up, stay awake ----
    const input = () => { s.lastInput = performance.now(); wake(); };
    addEventListener("pointermove", (e) => {
      input();
      s.pointerAt = performance.now();
      if (performance.now() > s.lookUntil) aimAt(e.clientX, e.clientY);
      if (s.mood === "peek") {
        const r = svg.getBoundingClientRect();
        if (Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.width * 1.1) peek();
      }
    }, { passive: true });
    addEventListener("pointerdown", (e) => { input(); aimAt(e.clientX, e.clientY); s.pointerAt = performance.now(); }, { passive: true });
    ["keydown", "scroll", "wheel"].forEach((ev) => addEventListener(ev, input, { passive: true }));
    if (poke) {
      svg.classList.add("pokeable");
      svg.addEventListener("click", () => {
        if (poke === "squeeze") squeeze();
        else if (poke === "peek") peek();
        else { nod(); s.blink = { t: 0, n: 2 }; }
      });
    }

    // ---- The frame ----
    function frame(now) {
      if (!s.visible) { s.raf = 0; return; }
      const dt = Math.min(0.034, (now - (s.last || now)) / 1000);
      s.last = now;
      const t = (now - s.t0) / 1000;
      const asleep = s.mood === "sleep";

      // Idle eyes: if the pointer has been still for a while, glance around now and then.
      if (now > s.lookUntil && now - s.pointerAt > 2600 && now > s.glanceAt) {
        if (asleep) { px.t = 0; py.t = 1.2; lean.t = 4; }
        else if (Math.random() < 0.35) { px.t = 0; py.t = 0; lean.t = 0; }
        else { px.t = rand(-2.6, 2.6); py.t = rand(-1.6, 1.8); lean.t = px.t * 0.7; }
        s.glanceAt = now + rand(1400, 3600);
      }
      px.step(dt); py.step(dt); lean.step(dt);

      // Bob and breathe. Asleep: slower and deeper.
      const period = asleep ? 4.6 : 3;
      const phase = easeInOut((1 - Math.cos((2 * Math.PI * t) / period)) / 2);
      let y = -H * (asleep ? 0.012 : 0.025) * phase;
      let sx = 1 + 0.006 * phase, sy = 1 + (asleep ? 0.03 : 0.014) * phase;

      // One-shot body animations.
      if (s.anim) {
        s.anim.t += dt;
        const a = s.anim.kind === "hop" ? hopAt(s.anim.t, s.anim.h) : s.anim.kind === "nod" ? nodAt(s.anim.t) : squeezeAt(s.anim.t);
        y += a.y || 0; sx *= a.sx; sy *= a.sy;
        if (a.done) s.anim = null;
      }
      set(P.rig, `translate(100 188) translate(0 ${y.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-100 -188)`);
      set(P.lean, `rotate(${lean.x.toFixed(2)} 100 188)`);
      const air = clamp(-y / (H * 0.16), 0, 1);
      set(P.shadow, `translate(100 197) scale(${(1 - 0.38 * air).toFixed(3)} 1) translate(-100 -197)`);
      P.shadow.style.opacity = (0.13 * (1 - 0.5 * air)).toFixed(3);
      set(P.pupils, `translate(${px.x.toFixed(2)} ${py.x.toFixed(2)})`);

      // Blinks: uneven intervals, sometimes a double blink. Not while asleep.
      if (!asleep && !s.blink && now > s.blinkAt) { s.blink = { t: 0, n: Math.random() < 0.18 ? 2 : 1 }; }
      let open = 1;
      if (s.blink) {
        s.blink.t += dt;
        const d = 0.15, k = s.blink.t / d;
        open = 1 - 0.92 * Math.sin(Math.PI * Math.min(1, k % 1));
        if (k >= s.blink.n) { s.blink = null; open = 1; s.blinkAt = now + rand(2200, 6000); }
      }
      set(P.eyes, `translate(0 101) scale(1 ${open.toFixed(3)}) translate(0 -101)`);

      // An ear flick now and then: a quick twitch that settles.
      if (!s.ear && now > s.earAt) s.ear = { t: 0, right: Math.random() < 0.65 };
      if (s.ear) {
        s.ear.t += dt;
        const k = s.ear.t / 0.55;
        const a = 12 * Math.sin(2 * Math.PI * 1.5 * k) * Math.exp(-4 * k);
        set(s.ear.right ? P.earR : P.earL, s.ear.right ? `rotate(${a.toFixed(2)} 130 78)` : `rotate(${(-a).toFixed(2)} 70 78)`);
        if (k >= 1) { set(P.earL, ""); set(P.earR, ""); s.ear = null; s.earAt = now + rand(5000, 11000); }
      }

      // Arms: a wave on hello; both up while cheering.
      let aL = { s: 0, r: 0 }, aR = { s: 0, r: 0 };
      if (s.mood === "cheer") { // arms up for the moment, then down again; the grin stays
        const ct = (now - s.cheerAt) / 1000;
        const calm = ct < 2.4 ? 1 : 1 - easeInOut(Math.min(1, (ct - 2.4) / 0.4));
        if (calm > 0) {
          const w = Math.sin((2 * Math.PI * t) / 1.2) * 12;
          const pop = s.anim && s.anim.kind === "hop" ? back(clamp(s.anim.t / 0.3, 0, 1)) : 1;
          aL = { s: pop * calm, r: -w }; aR = { s: pop * calm, r: w };
        }
      }
      if (s.wave) {
        s.wave.t += dt;
        const k = s.wave.t, len = 1.9;
        const sc = k < 0.22 ? back(k / 0.22) : k > len - 0.22 ? Math.max(0, (len - k) / 0.22) : 1;
        aR = { s: sc, r: Math.sin(2 * Math.PI * k / 0.55) * 18 };
        if (k >= len) s.wave = null;
      }
      const arm = (el, a, x) => set(el, a.s > 0.001 ? `translate(${x} 122) rotate(${a.r.toFixed(2)}) scale(${a.s.toFixed(3)}) translate(${-x} -122)` : "scale(0)");
      arm(P.armL, aL, 50); arm(P.armR, aR, 150);

      // Peek: the right paw slides down to show one eye, then covers it again.
      if (s.mood === "peek") {
        if (!s.peek && now > s.peekAt) s.peek = { t: 0 };
        let drop = 0;
        if (s.peek) {
          s.peek.t += dt;
          const k = s.peek.t;
          drop = k < 0.28 ? easeOut(k / 0.28) : k < 1.4 ? 1 : k < 1.75 ? 1 - easeInOut((k - 1.4) / 0.35) : 0;
          if (k >= 1.75) { s.peek = null; s.peekAt = now + rand(3200, 6000); }
        }
        set(P.pawR, `translate(0 ${(drop * 17).toFixed(2)})`);
        set(P.pawL, `translate(0 ${(Math.sin(t * 2.1) * 0.6).toFixed(2)})`);
      }

      // Doze off when nobody's around, if this Gullu is allowed to.
      if (sleepAfter && s.mood === (slot.dataset.mood || "idle") && now - s.lastInput > sleepAfter) setMood("sleep");

      // Hello, once, the first time he's on screen.
      if (greet && !s.greeted && t > 0.6) { s.greeted = true; wave(); }

      s.raf = requestAnimationFrame(frame);
    }

    // Run only while he's on screen and the tab is showing.
    const update = () => {
      s.visible = s.inView && !document.hidden;
      if (s.visible && !STILL && !s.raf) { s.last = 0; s.raf = requestAnimationFrame(frame); }
    };
    set(P.armL, "scale(0)"); set(P.armR, "scale(0)");
    if (!STILL) {
      new IntersectionObserver(([e]) => {
        s.inView = e.isIntersecting;
        if (s.inView && !s.greeted) s.t0 = performance.now();
        update();
      }, { threshold: 0.15 }).observe(svg);
      document.addEventListener("visibilitychange", update);
    }

    const api = { el: svg, setMood, lookAt, nod, squeeze, wave, peek, get mood() { return s.mood; } };
    slot.gullu = api;
    return api;
  }

  window.Gullu = { mount };
  document.querySelectorAll(".gullu-slot").forEach((slot) => mount(slot));
})();
