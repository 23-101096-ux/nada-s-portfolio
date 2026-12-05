import { createElement, useLayoutEffect, useRef } from "react";

/*
  STAIR REVEAL  (the staircase wipe from the reference video)
  Wrap anything in <Stair> and it appears when you scroll to it:
  the shape is cut into vertical columns, the columns rise from the bottom one after another
  from left to right (so the edge looks like a staircase), and the content goes from blurry to sharp.

    <Stair as="li" delay={120}>…</Stair>

  as        the html tag (default div)
  delay     wait this many ms after it comes into view
  duration  total time in ms
  cols      how many columns (fewer columns on phones automatically)
*/
const hidden = "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)";
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

export default function Stair({ as = "div", delay = 0, duration = 1100, cols, className = "", style, children, ...rest }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const n = cols || (window.innerWidth < 700 ? 12 : 24);
    el.style.clipPath = hidden;
    el.style.webkitClipPath = hidden;
    el.style.willChange = "clip-path, filter";
    let raf = 0, timer = 0, done = false;

    const play = () => {
      const t0 = performance.now();
      const step = (duration * 0.45) / (n - 1);
      const colDur = duration * 0.55;
      const frame = (now) => {
        const t = now - t0;
        let pts = "0 100%";
        for (let i = 0; i < n; i++) {
          const h = easeOut(Math.min(1, Math.max(0, (t - i * step) / colDur)));
          const y = ((1 - h) * 100).toFixed(2) + "%";
          pts += `, ${((i / n) * 100).toFixed(3)}% ${y}, ${(((i + 1) / n) * 100).toFixed(3)}% ${y}`;
        }
        pts += ", 100% 100%";
        const cp = `polygon(${pts})`;
        el.style.clipPath = cp; el.style.webkitClipPath = cp;
        const p = Math.min(1, t / duration);
        el.style.filter = `blur(${((1 - easeOut(p)) * 10).toFixed(2)}px)`;
        if (t < duration) raf = requestAnimationFrame(frame);
        else { el.style.clipPath = ""; el.style.webkitClipPath = ""; el.style.filter = ""; el.style.willChange = ""; done = true; }
      };
      raf = requestAnimationFrame(frame);
    };

    /* "in view" is checked by position (an IntersectionObserver would ignore an element that is clipped away) */
    let started = false;
    const check = () => {
      if (started) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92 && r.bottom > 0) {
        started = true;
        window.removeEventListener("scroll", check);
        window.removeEventListener("resize", check);
        timer = setTimeout(play, delay);
      }
    };
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    check();
    return () => { window.removeEventListener("scroll", check); window.removeEventListener("resize", check); clearTimeout(timer); cancelAnimationFrame(raf); if (!done) { el.style.clipPath = ""; el.style.webkitClipPath = ""; el.style.filter = ""; } };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return createElement(as, { ref, className, style, ...rest }, children);
}
