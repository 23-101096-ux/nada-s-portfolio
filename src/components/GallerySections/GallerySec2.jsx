import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import "./GallerySec2.css";

/*
  GALLERY — SECTION 2  (the tilted reels)
  Your pictures sit on a tilted plane, in rows. Every row glides sideways, in opposite
  directions, as you scroll (with a little inertia) and drifts slowly by itself.
  Hover a picture: it comes forward and the others dim. Click: it opens big (arrows / Esc work).

  Pictures: every image inside  src/assets/work  and  src/assets/vertical-gallery  is used.
  Each one keeps its own shape (nothing is cut off).
*/
const ctx = require.context("../../assets", true, /(work|vertical-gallery)\/[^/]+\.(png|jpe?g|webp|avif)$/i);
const DEFAULT_IMAGES = ctx.keys().sort().map((k) => ({
  src: ctx(k),
  alt: k.split("/").pop().replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "),
}));

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mod = (n, m) => ((n % m) + m) % m;

function loadRatio(src) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => res(im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 1.4);
    im.onerror = () => res(1.4);
    im.src = src;
  });
}

export default function GallerySec2({ images = DEFAULT_IMAGES }) {
  const stageRef = useRef(null);
  const planeRef = useRef(null);
  const rowRefs = useRef([]);
  const [W, setW] = useState(0);
  const [list, setList] = useState(null); // images with ratio
  const [inView, setInView] = useState(false);
  const [open, setOpen] = useState(-1);

  // real shape of every picture
  useEffect(() => {
    let alive = true;
    Promise.all(images.map((im) => loadRatio(im.src).then((r) => ({ ...im, ratio: clamp(r, 0.68, 1.8) })))).then(
      (l) => alive && setList(l)
    );
    return () => { alive = false; };
  }, [images]);

  // size of the stage
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const set = () => setW(el.clientWidth);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.12 });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  // build the rows
  const layout = useMemo(() => {
    if (!list || !W) return null;
    const rowH = clamp(W * 0.105, 84, 190);
    const gap = rowH * 0.11;
    const nRows = W < 700 ? 4 : 5;
    const planeW = W * 1.6;
    const rows = [];
    for (let r = 0; r < nRows; r++) {
      const start = (r * 5) % list.length;
      const seq = [];
      let w = 0;
      let k = 0;
      while (w < planeW || seq.length < 6) {
        const im = list[(start + k * 1) % list.length];
        // a different order on every row so the same picture is never above another one
        const tw = rowH * im.ratio;
        seq.push({ im, tw });
        w += tw + gap;
        k++;
        if (k > 200) break;
      }
      rows.push({ seq, setW: w, dir: r % 2 ? 1 : -1, speed: 0.8 + (r % 3) * 0.18 });
    }
    return { rowH, gap, rows };
  }, [list, W]);

  // motion: scroll → sideways glide, with inertia, plus a slow drift
  const st = useRef({ pos: [], vel: 0, lastY: 0, raf: 0, t: 0 });
  useEffect(() => {
    if (!layout) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = st.current;
    s.pos = layout.rows.map((_, i) => s.pos[i] || i * 120);
    s.lastY = window.scrollY;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !s.raf) { s.t = performance.now(); s.raf = requestAnimationFrame(frame); }
    }, { threshold: 0 });
    io.observe(stageRef.current);

    function frame(now) {
      s.raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - s.t) / 1000 || 0.016);
      s.t = now;
      const y = window.scrollY;
      const dy = y - s.lastY;
      s.lastY = y;
      s.vel = s.vel * 0.93 + dy * 0.16; // inertia
      layout.rows.forEach((row, i) => {
        const drift = reduced ? 0 : 16 * row.speed;
        s.pos[i] += (reduced ? 0 : s.vel * row.speed * 1.4) + drift * dt;
        const x = -mod(row.dir * s.pos[i], row.setW);
        const el = rowRefs.current[i];
        if (el) el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      });
      s.raf = requestAnimationFrame(frame);
    }
    s.raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(s.raf); s.raf = 0; io.disconnect(); };
  }, [layout]);

  // hover: the others dim
  const onOver = (e) => {
    const plane = planeRef.current;
    if (plane) plane.classList.toggle("is-hover", !!e.target.closest(".gl2__tile"));
  };
  const onLeave = () => planeRef.current && planeRef.current.classList.remove("is-hover");

  // lightbox
  const idxOf = (src) => list.findIndex((l) => l.src === src);
  const close = useCallback(() => setOpen(-1), []);
  const step = useCallback((d) => setOpen((o) => (o < 0 || !list ? o : mod(o + d, list.length))), [list]);
  useEffect(() => {
    if (open < 0) return;
    const key = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = prev; };
  }, [open, close, step]);

  return (
    <section className={`gl2 ${inView ? "is-in" : ""}`}>
      <div className="gl2__stage" ref={stageRef} onPointerOver={onOver} onPointerLeave={onLeave}>
        {layout && (
          <div className="gl2__plane" ref={planeRef} style={{ "--gap": `${layout.gap}px`, "--h": `${layout.rowH}px` }}>
            {layout.rows.map((row, r) => (
              <div className="gl2__row" key={r} style={{ "--r": r }}>
                <div className="gl2__track" ref={(el) => (rowRefs.current[r] = el)}>
                  {[0, 1].map((copy) =>
                    row.seq.map(({ im, tw }, k) => (
                      <button
                        type="button"
                        className="gl2__tile"
                        key={`${copy}-${k}`}
                        style={{ width: tw, height: layout.rowH }}
                        onClick={() => setOpen(idxOf(im.src))}
                        aria-label={`Open ${im.alt}`}
                        tabIndex={copy ? -1 : 0}
                        aria-hidden={copy ? true : undefined}
                      >
                        <img src={im.src} alt={copy ? "" : im.alt} draggable="false" loading="lazy" decoding="async" />
                      </button>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {open >= 0 && list && (
        <div className="gl2__lb" role="dialog" aria-modal="true" aria-label={list[open].alt} onClick={close}>
          <img src={list[open].src} alt={list[open].alt} onClick={(e) => e.stopPropagation()} draggable="false" />
          <button type="button" className="gl2__x" onClick={close} aria-label="Close">×</button>
          <button type="button" className="gl2__nav gl2__nav--l" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous">←</button>
          <button type="button" className="gl2__nav gl2__nav--r" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next">→</button>
          <p className="gl2__count">{String(open + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}</p>
        </div>
      )}
    </section>
  );
}
