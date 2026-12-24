/* THE OPENING (board 957, decision 30): the mark in fine lines in Studio's colours turns over the window's own ground (theme
 * token) and flies into the band's mark, passing to the solid in the band's ink, with no jump, then the window arrives.
 * Nothing of the UI shows before the landing but the band's ground, under the mark in the flight; one clock with the band's mark.
 * Under reduced motion: no opening; the window shows as soon as the page is ready, its corner mark still.
 * A key, click or wheel ends the opening at once.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./logo.js")(require("./turning.js")));
  } else {
    root.StudioOpening = factory(root.EtiudaLogo);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (logo) {
  "use strict";

  const CORNER_BOX = { x: 14, y: 6.5, w: 25, h: 25 };
  const BIG = 300; // the mark's box in the window's middle, in CSS pixels
  const HOLD_MS = 0; // reduced motion: no opening, no hold

  const TIMING = {
    FADE_IN: 0.45,
    RISE: 0.70,
    GROW: 0.90,
    TURN: 2.05,
    STILL_UNTIL: 2.35,
    LAND: 2.90,
    ARRIVE: 3.25,
    /* THE MARK BECOMES THE CORNER'S BY DEGREES: its colour and what lies under it travel. The band comes in over the flight, and the ink whitens from when it nears
       the band to the arrival, each slow enough that no frame moves its colour by twice what a person just sees; ink and band
       crossing together would meet half way on the light theme. */
    BAND_FROM: 2.35,
    BAND_TO: 2.86,
    WHITEN_FROM: 2.62
  };

  /* THE FIRST DRAWING CAN HOLD THE SCREEN for most of a second, and shows as late frames a few frames in. While the mark is still coming
     up, at most START_LATES gaps over LATE_MS count for one frame each, so the opening is seen from its beginning. */
  const START_MS = 120, LATE_MS = 100, START_LATES = 4;

  const rgb = (c) => "rgb(" + c.join(",") + ")";
  const cl = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => { const u = cl(x); return u * u * (3 - 2 * u); };
  const eo = (x) => 1 - Math.pow(1 - cl(x), 3);
  const eio = (x) => { const u = cl(x); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  /** 0 to 1 at an even pace, eased over its first and last quarters: the steepest frame is a quarter steeper than an even
      pace, where smoothstep's is half as steep again. */
  const glide = (x) => { const u = cl(x), r = 0.25, v = 1 / (1 - r); return u < r ? v * u * u / (2 * r) : u > 1 - r ? 1 - v * (1 - u) * (1 - u) / (2 * r) : v * (u - r / 2); };
  const bandIn = (t) => glide((t - TIMING.BAND_FROM) / (TIMING.BAND_TO - TIMING.BAND_FROM));
  const whitenAt = (t) => glide((t - TIMING.WHITEN_FROM) / (TIMING.ARRIVE - TIMING.WHITEN_FROM));

  const lerpAt = (a, b, f) => ({
    cx: a.cx + (b.cx - a.cx) * f,
    cy: a.cy + (b.cy - a.cy) * f,
    w: a.w * Math.pow(b.w / a.w, f),
    h: a.h * Math.pow(b.h / a.h, f)
  });

  /** Where the band's mark stands. `box` is its box as laid out, when the page has one; CORNER_BOX stands in for it without a page. */
  function cornerTarget(box) {
    const b = box && box.w > 0 ? box : CORNER_BOX;
    return { cx: b.x + b.w / 2, cy: b.y + b.h / 2, w: b.w, h: b.h };
  }

  function bigTarget(W, H) {
    const w = W || 1280, h = H || 880;
    return { cx: w / 2, cy: h / 2 - 10, w: BIG, h: BIG };
  }

  function cornerPhase(t) {
    return logo.TURN_RATE * (t - TIMING.STILL_UNTIL);
  }

  /** The mark's place, size, phase, ground, band and ink across opening time t in seconds. */
  function figureAt(t, W, H, box) {
    const big = bigTarget(W, H), c0 = cornerTarget(box);
    if (t < TIMING.TURN) {
      const grown = big.w * (0.9 + 0.1 * eo(t / TIMING.GROW));
      return { cx: big.cx, cy: big.cy + 18 * (1 - eo(t / TIMING.RISE)), w: grown, h: grown, phi: -Math.PI * 0.85 * (1 - eio(t / TIMING.TURN)),
        ground: 1, band: 0, whiten: 0, alpha: ease(t / TIMING.FADE_IN) };
    }
    if (t < TIMING.STILL_UNTIL) return { cx: big.cx, cy: big.cy, w: big.w, h: big.h, phi: 0, ground: 1, band: 0, whiten: 0, alpha: 1 };
    const phi = cornerPhase(t);
    if (t < TIMING.LAND) {
      const f = eio((t - TIMING.STILL_UNTIL) / (TIMING.LAND - TIMING.STILL_UNTIL)), geom = lerpAt(big, c0, f), arc = Math.sin(Math.PI * f) * 40;
      return { cx: geom.cx - arc * 0.3, cy: geom.cy - arc, w: geom.w, h: geom.h, phi, ground: 1, band: bandIn(t), whiten: whitenAt(t), alpha: 1 };
    }
    /* Landed, the window's ground thins away round the band; the mark goes on whitening on the band. */
    const ground = t < TIMING.ARRIVE ? 1 - ease((t - TIMING.LAND) / (TIMING.ARRIVE - TIMING.LAND) / 0.6) : 0;
    return { cx: c0.cx, cy: c0.cy, w: c0.w, h: c0.h, phi, ground, band: 1, whiten: t < TIMING.ARRIVE ? whitenAt(t) : 1, alpha: 1 };
  }

  function getGroundRgb(doc) {
    if (doc && doc.documentElement && doc.documentElement.dataset && doc.documentElement.dataset.theme === "dark") {
      return [15, 16, 19]; // #0f1013
    }
    return [247, 248, 250]; // #f7f8fa
  }

  /** The opening launch animation run at boot. */
  function openingMark(opts) {
    const o = opts || {};
    const doc = o.doc || (typeof document !== "undefined" ? document : null);
    const win = o.window || (typeof window !== "undefined" ? window : null);
    const body = doc && doc.body;
    const quiet = o.still || (() => (doc && doc.documentElement && doc.documentElement.classList && doc.documentElement.classList.contains("e-still")) || false);
    const isStillMotion = typeof quiet === "function" ? quiet() : !!quiet;

    if (body && body.classList) {
      body.classList.add("e-launch");
    }

    const state = {
      reason: null,
      ended: false,
      ms: 0,
      isStill: isStillMotion,
      holdMs: isStillMotion ? HOLD_MS : 0
    };
    let t0 = (win && win.performance ? win.performance.now() : Date.now());
    let rafId = 0;
    /* THE PAGE IS NEVER LEFT HIDDEN: whatever happens to the frames or to the page's ready, the window is given way 1.5 s after the
       opening would have arrived, on the opening's own clock, or from the launch while no first frame has come. A page shown before
       ready beats one never shown. */
    const FAILSAFE_MS = Math.round(TIMING.ARRIVE * 1000) + 1500;
    let failsafeTimer = 0;
    const setTimer = (win && win.setTimeout) || (typeof setTimeout === "function" ? setTimeout : null);
    const clearTimer = (win && win.clearTimeout) || (typeof clearTimeout === "function" ? clearTimeout : null);
    const armFailsafe = (ms) => {
      if (!setTimer) return;
      if (failsafeTimer && clearTimer) clearTimer(failsafeTimer);
      failsafeTimer = setTimer(() => giveWay("failsafe"), ms);
    };
    let veil = null;
    let canvas = null;
    let ctx = null;

    /* THE MARK IS DRAWN OVER THE VEIL'S GROUND on the opening's canvas: the band comes in under it through that ground, and from
       the landing the window stands under the veil while the ground thins away. It ends as the band's mark stands, in the same
       drawing, ink and device pixels, so the hand-over changes nothing. The flight is held at the corner until ready. */
    let landed = false;
    let playingOut = false;
    let revealed = false;
    let isReady = false;
    function cornerMark() {
      return doc && typeof doc.querySelector === "function" ? doc.querySelector("#band .brand .mark") : null;
    }
    /* A CSS length at the device pixel it is painted from: the browser paints the mark's box and the band's foot on whole
       device pixels, so the flight and the ground round them aim there, or both step at the landing at a fractional scale. */
    function onPixel(v) {
      const dpr = (win && win.devicePixelRatio) || 1;
      return Math.round(v * dpr) / dpr;
    }
    function cornerBox() {
      const m = cornerMark();
      const r = m && typeof m.getBoundingClientRect === "function" ? m.getBoundingClientRect() : null;
      if (!r || !(r.width > 0)) return null;
      const x = onPixel(r.left), y = onPixel(r.top);
      return { x, y, w: onPixel(r.left + r.width) - x, h: onPixel(r.top + r.height) - y };
    }
    let bandShown = false;
    /* The band's own ink, which the mark's colours turn into, read once. */
    let ink = null, markOn = null;
    function drawMark(fig, dpr, gap) {
      if (!ink) { const m = cornerMark(); ink = m && win && win.getComputedStyle ? logo.inkOf(m) : ["#ffffff", "#ffffff"]; }
      if (!markOn) markOn = logo.flightMark("studio");
      markOn(ctx, { x: (fig.cx - fig.w / 2) * dpr, y: (fig.cy - fig.h / 2) * dpr, w: fig.w * dpr, h: fig.h * dpr, turn: fig.phi, alpha: fig.alpha, ink, inked: fig.whiten, ratio: dpr, gap });
    }
    function land() {
      landed = true;
      if (body && body.classList) {
        body.classList.add("e-landed", "e-mark-held");
        body.classList.remove("e-launch");
      }
      if (veil && veil.classList) veil.classList.add("e-landed");
    }
    /** The band shown under the veil, its words and buttons still held back until the landing. */
    function showBand() {
      bandShown = true;
      if (body && body.classList) body.classList.add("e-band-in", "e-mark-held");
      if (veil && veil.classList) veil.classList.add("e-band-in");
    }
    /** The mark's box wholly within the band this frame. */
    function overBand() {
      const fig = currentOpeningFig, br = bandShown ? bandRect() : null;
      return !!fig && !!br && fig.w > 0 && fig.cy + fig.h / 2 <= br.bottom + 1e-6 && fig.cx - fig.w / 2 >= br.left;
    }
    const CUT_MS = 150, FINISH_MS = 600;
    let cutAt = null;
    function bandRect() {
      const b = doc && typeof doc.getElementById === "function" ? doc.getElementById("band") : null;
      const r = b && typeof b.getBoundingClientRect === "function" ? b.getBoundingClientRect() : null;
      if (!r || !(r.width > 0) || !(r.height > 0)) return null;
      const left = onPixel(r.left), top = onPixel(r.top), right = onPixel(r.right), bottom = onPixel(r.bottom);
      return { left, top, right, bottom, width: right - left, height: bottom - top };
    }

    let currentOpeningFig = null;
    let openingMs = 0;
    let lastFrameTime = t0;
    let framed = false, lates = 0;

    let held = "";
    let skipSearchFocus = false;
    let flightDetached = false;
    let keyDetached = false;

    function loose() {
      const a = doc && doc.activeElement;
      return !a || a === body || a === (doc && doc.documentElement);
    }
    function isPrintable(e) {
      const k = e && e.key;
      const graph = !!(e && e.getModifierState && e.getModifierState("AltGraph"));
      return typeof k === "string" && k.length === 1 && !e.isComposing && (graph || !(e.ctrlKey || e.metaKey || e.altKey));
    }
    function detachFlight() {
      if (flightDetached || !win || !win.removeEventListener) return;
      flightDetached = true;
      win.removeEventListener("pointerdown", onPointer, true);
      win.removeEventListener("wheel", onWheel, true);
    }
    function detachKey() {
      if (keyDetached || !win || !win.removeEventListener) return;
      keyDetached = true;
      win.removeEventListener("keydown", onKey, true);
    }
    function onKey(e) {
      /* Held only while focus is still on the page itself. Once #q or another control has it, the key is the field's. */
      if (!keyDetached && !skipSearchFocus && isPrintable(e) && loose()) {
        held += e.key;
        if (typeof e.preventDefault === "function") e.preventDefault();
      }
      if (!state.ended) giveWay("key");
    }
    const PRESSABLE = 'button, a[href], input, select, textarea, label, summary, [data-act], [role="button"]';
    function onPointer(e) {
      /* The down already hit the veil, so the browser will not fire click on the control underneath.
         giveWay takes the veil out of hit-testing first; the control under the point takes focus now and
         is pressed at the release, as a native click is, only if the up is on it: an up elsewhere presses
         nothing, so a drag or a selection begun in the flight stays one.
         The event is not stopped or cancelled; a down that hit a control is left alone. */
      const onVeil = !!(e && veil && (e.target === veil || (veil.contains && veil.contains(e.target))));
      giveWay("click");
      if (!onVeil || !e) return;
      if (e.button != null && e.button !== 0) return;
      let target = null;
      if (doc && typeof doc.elementFromPoint === "function" && e.clientX != null && e.clientY != null) {
        target = doc.elementFromPoint(e.clientX, e.clientY);
      }
      if (!target || target === veil || (veil.contains && veil.contains(target))) return;
      if (target === body || target === (doc && doc.documentElement)) return;
      const control = (target.closest && target.closest(PRESSABLE)) || target;
      if (typeof control.focus === "function") {
        try { control.focus({ preventScroll: true }); } catch (err) {}
      }
      if (!win || !win.addEventListener) return;
      const onUp = (u) => {
        win.removeEventListener("pointerup", onUp, true);
        if (!u || (u.button != null && u.button !== 0)) return;
        const at = doc && typeof doc.elementFromPoint === "function" && u.clientX != null && u.clientY != null
          ? doc.elementFromPoint(u.clientX, u.clientY) : null;
        if (!at || !(at === control || (control.contains && control.contains(at)))) return;
        /* With the release's own modifiers, so a Shift+click in the flight is still a range (app.js reads e.shiftKey). */
        const M = win.MouseEvent;
        try {
          if (typeof M === "function" && control.dispatchEvent) {
            control.dispatchEvent(new M("click", { bubbles: true, cancelable: true, view: win, button: 0, detail: 1,
              clientX: u.clientX, clientY: u.clientY, shiftKey: !!u.shiftKey, ctrlKey: !!u.ctrlKey, altKey: !!u.altKey, metaKey: !!u.metaKey }));
          } else if (typeof control.click === "function") control.click();
        } catch (err) {}
      };
      win.addEventListener("pointerup", onUp, true);
    }
    function onWheel() { giveWay("wheel"); }

    currentOpeningFig = isStillMotion ? { cx: 0, cy: 0, w: 0, h: 0, phi: 0 } : figureAt(0, 1280, 880);

    function giveWay(reason) {
      if (state.ended) return;
      state.ended = true;
      state.reason = reason;
      if (reason === "key" || reason === "click" || reason === "wheel") {
        state.skipped = true;
      }
      if (failsafeTimer && clearTimer) { clearTimer(failsafeTimer); failsafeTimer = 0; }
      const now = (win && win.performance ? win.performance.now() : Date.now());
      state.ms = now - t0;
      /* A press once the mark is wholly over the band, or stands in the corner, lets the rest play out under it on the
         opening's own clock (0.45 s at most), the window taking input at once and standing within CUT_MS: cut there, the
         veil's fade would cross the mark's ink and the ground together and bring the gap back. A press earlier, the mark
         not yet over the band, lands at once, the window and its corner mark coming in within CUT_MS. */
      const cut = !isStillMotion && !!veil && (state.skipped || false);
      const lastStretch = cut && !landed && overBand();
      playingOut = cut && (lastStretch || openingMs >= TIMING.LAND * 1000 - 1)
        && openingMs < TIMING.ARRIVE * 1000 && !!(rafId && win && win.requestAnimationFrame);
      if (cut && !landed && body && body.style && body.style.setProperty) body.style.setProperty("--e-launch-out", CUT_MS / 1000 + "s");
      if (playingOut && !landed) cutAt = now;
      if (!playingOut && rafId && win && win.cancelAnimationFrame) {
        win.cancelAnimationFrame(rafId);
        rafId = 0;
      }

      const finalPhi = isStillMotion
        ? 0
        : (currentOpeningFig ? currentOpeningFig.phi : 0);

      logo.setMarkTurn(finalPhi, isStillMotion ? null : lastFrameTime);
      if (win) win.__lastSetCornerPhase = finalPhi;
      if (typeof o.onHandover === "function") o.onHandover(finalPhi);

      if (playingOut) {
        if (!landed) land();
        if (veil.style) veil.style.pointerEvents = "none";
        /* Frames that stop (a window minimised or hidden) never leave the veil standing: the finish plays 0.45 s at most,
           so FINISH_MS after the press the window is shown whether or not a frame came. */
        if (setTimer) setTimer(() => { if (!playingOut) return; playingOut = false; reveal(); }, FINISH_MS);
      } else reveal();

      if (reason === "click") skipSearchFocus = true;
      detachFlight();
    }

    /** The window shown and the veil going. Landed, the window already stands: the band's own mark is shown and
        the opening's goes in the same frame, since two of them would double the see-through back while the veil fades. */
    function reveal() {
      if (revealed) return;
      revealed = true;
      if (body && body.classList) {
        body.classList.remove("e-mark-held");
        if (!landed) body.classList.add("e-launch-out");
        body.classList.remove("e-launch");
      }
      logo.holdHeader(false);
      if (landed && ctx && ctx.clearRect) {
        if (ctx.setTransform) ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      if (veil) {
        if (veil.classList) veil.classList.add("e-going");
        if (veil.style) veil.style.pointerEvents = "none";
        (setTimer || setTimeout)(() => {
          if (veil.remove) veil.remove();
          if (body && body.classList) {
            body.classList.remove("e-launch-out", "e-landed", "e-band-in");
          }
          if (body && body.style && body.style.removeProperty) body.style.removeProperty("--e-launch-out");
        }, isStillMotion ? 0 : 350);
      } else {
        if (body && body.classList) {
          body.classList.remove("e-launch-out", "e-landed", "e-band-in");
        }
      }
    }

    if (win && win.addEventListener) {
      win.addEventListener("keydown", onKey, true);
      win.addEventListener("pointerdown", onPointer, true);
      win.addEventListener("wheel", onWheel, { passive: true, capture: true });
    }

    if (win) {
      win.__launchOpeningState = () => ({
        get cx() { return currentOpeningFig ? currentOpeningFig.cx : 0; },
        get cy() { return currentOpeningFig ? currentOpeningFig.cy : 0; },
        get size() { return currentOpeningFig ? currentOpeningFig.w : 0; },
        get phase() { return currentOpeningFig ? currentOpeningFig.phi : 0; },
        get skipped() { return !!state.skipped; },
        get ended() { return !!state.ended; },
        get reason() { return state.reason; },
        get isStill() { return state.isStill; },
        get isFlightTurning() { return !state.isStill && !state.ended; },
        get clockMs() { return openingMs; }
      });
    }

    if (doc && doc.createElement && body && body.appendChild) {
      veil = doc.createElement("div");
      veil.className = "e-launch-veil";
      canvas = doc.createElement("canvas");
      canvas.className = "e-opening";
      canvas.setAttribute("aria-hidden", "true");
      veil.appendChild(canvas);
      body.appendChild(veil);
      ctx = canvas.getContext ? canvas.getContext("2d") : null;
    }

    /* #q does not exist until the page is ready. A key pressed before that is held and handed over then,
       and focus moves off the page itself. A click on another control never pulls focus to #q. */
    const waitReady = (win && win.Promise ? win.Promise.resolve(o.ready) : Promise.resolve(o.ready));
    waitReady.then(() => { isReady = true; });
    waitReady.then(() => {
      detachKey();
      if (skipSearchFocus || typeof o.focus !== "function" || !loose()) return;
      try {
        const target = o.focus();
        if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
        if (target && held && ("value" in target)) {
          target.value = (target.value || "") + held;
          held = "";
          const Ev = (win && win.Event) || (typeof Event === "function" ? Event : null);
          if (Ev && typeof target.dispatchEvent === "function") target.dispatchEvent(new Ev("input", { bubbles: true }));
        }
      } catch (err) {}
    });

    if (isStillMotion) {
      /* NO OPENING UNDER REDUCED MOTION (the designer's recommendation): nothing is drawn over the
         window, which shows as soon as the page is ready, the corner mark still. */
      armFailsafe(FAILSAFE_MS);
      waitReady.then(() => giveWay("still"));
      return {
        get reason() { return state.reason; },
        get ended() { return state.ended; },
        get isStill() { return state.isStill; },
        get holdMs() { return state.holdMs; },
        get ms() { return state.ms; },
        get clockMs() { return 0; },
        k: { get ms() { return 0; } },
        giveWay
      };
    }

    function renderFrame(now) {
      try { drawFrame(now); } catch (err) {
        if (!state.ended) giveWay("error");
        else { playingOut = false; reveal(); }
      }
    }
    /* TIME DECIDES THE FRAME: once the first drawing is there each stands where the time does, so a slow computer leaves frames
       out and never plays the opening slower. Time the clock leaves out the failsafe leaves out too. Only a page not ready holds
       the clock later, at the corner. */
    function drawFrame(now) {
      if (state.ended && !playingOut) return;
      const gap = Math.max(0, now - lastFrameTime), waited = !framed || (openingMs < START_MS && gap > LATE_MS && lates++ < START_LATES);
      const dt = waited ? Math.min(gap, 1000 / 60) : gap;
      framed = true;
      lastFrameTime = Math.max(lastFrameTime, now);
      openingMs += dt;
      if (waited) armFailsafe(FAILSAFE_MS - openingMs);
      if (!isReady && !landed && openingMs >= TIMING.LAND * 1000) openingMs = TIMING.LAND * 1000 - 1;
      const t = openingMs / 1000;
      const curW = (win && win.innerWidth) || 1280;
      const curH = (win && win.innerHeight) || 880;
      const aim = cornerBox();
      const fig = figureAt(t, curW, curH, aim);
      /* Cut in the last stretch: the window's ground goes within CUT_MS of the press. */
      if (cutAt != null) fig.ground = Math.min(fig.ground, 1 - ease((now - cutAt) / CUT_MS));
      fig.t = t;
      currentOpeningFig = fig;

      if (t >= TIMING.STILL_UNTIL) {
        logo.setMarkTurn(fig.phi, lastFrameTime);
      }
      if (fig.band > 0 && !bandShown) showBand();
      if (t >= TIMING.LAND && !landed) land();

      if (ctx) {
        const dpr = (win && win.devicePixelRatio) || 1;
        const bw = Math.round(curW * dpr), bh = Math.round(curH * dpr);
        if (canvas.width !== bw || canvas.height !== bh) {
          canvas.width = bw; canvas.height = bh;
          if (!ctx.setTransform && ctx.scale) ctx.scale(dpr, dpr);
        }
        /* Every frame: a Size put on in the flight changes the scale and can leave the canvas's own size as it was. */
        if (ctx.setTransform) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const ground = getGroundRgb(doc);
        if (ctx.clearRect) ctx.clearRect(0, 0, curW, curH);
        /* The band shows through the ground as it comes in. */
        const br = bandShown ? bandRect() : null, bandGround = fig.ground * (1 - (fig.band || 0));
        if (fig.ground > 0 && ctx.fillStyle && ctx.fillRect) {
          ctx.fillStyle = rgb(ground);
          ctx.globalAlpha = fig.ground;
          if (br) {
            ctx.fillRect(0, br.bottom, curW, curH - br.bottom);
            ctx.fillRect(0, 0, br.left, br.bottom);
            ctx.fillRect(br.right, 0, curW - br.right, br.bottom);
            if (bandGround > 0) { ctx.globalAlpha = bandGround; ctx.fillRect(br.left, br.top, br.width, br.bottom - br.top); }
            if (br.top > 0) { ctx.globalAlpha = fig.ground; ctx.fillRect(br.left, 0, br.width, br.top); }
          } else ctx.fillRect(0, 0, curW, curH);
          ctx.globalAlpha = 1;
        }
        drawMark(fig, dpr, dt);
      }

      if (t >= TIMING.ARRIVE && playingOut) {
        reveal();
        return;
      }
      if (t >= TIMING.ARRIVE) {
        const waitReady = (win && win.Promise ? win.Promise.resolve(o.ready) : Promise.resolve(o.ready));
        waitReady.then(() => giveWay("time"));
        return;
      }

      if ((!state.ended || playingOut) && win && win.requestAnimationFrame) {
        rafId = win.requestAnimationFrame(renderFrame);
      }
    }

    armFailsafe(FAILSAFE_MS);
    lastFrameTime = (win && win.performance ? win.performance.now() : Date.now());
    logo.holdHeader(true);
    if (win && !(win.__stubNoFramesAndNeverReady) && win.requestAnimationFrame) {
      rafId = win.requestAnimationFrame(renderFrame);
    }

    return {
      get reason() { return state.reason; },
      get ended() { return state.ended; },
      get isStill() { return state.isStill; },
      get holdMs() { return state.holdMs; },
      get ms() { return state.ms; },
      get clockMs() { return openingMs; },
      k: { get ms() { return openingMs; } },
      giveWay
    };
  }

  return { CORNER_BOX, BIG, HOLD_MS, TIMING, cornerTarget, bigTarget, cornerPhase, figureAt, getGroundRgb, openingMark };
});
