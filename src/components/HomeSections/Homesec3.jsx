import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./Homesec3.css";

/*
  HOMESEC3 — "Selected work"
  A big SELECTED WORK sits pinned in the background. As you scroll, every project card rises from
  the bottom and lands on top of the text; the cards underneath shrink a little, dim and stay as a
  strip at the top, like a deck of cards being dealt. (Scroll-driven with a little inertia.)

  Images are found automatically by file name anywhere inside  src/assets/
  (pizzapino, fastlane, eldahan). Upper/lower case does not matter.
  To change what is shown, edit the PROJECTS list below, or pass `projects`.
*/
const ctx = require.context("../../assets", true, /\.(png|jpe?g|webp|avif)$/i);
const ENTRIES = ctx.keys().map((k) => [k, ctx(k)]);

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const BY_NAME = {};
ENTRIES.forEach(([key, url]) => {
  const base = slug(key.split("/").pop().replace(/\.[^.]+$/, ""));
  if (!(base in BY_NAME)) BY_NAME[base] = url;
});

const PROJECTS = [
  { name: "pizzapino", title: "Pizzapino", tag: "Web Design · UI/UX", href: "/projects/8" },
  { name: "fastlane", title: "FastLane", tag: "Web Development · 3D", href: "/projects/9" },
  { name: "eldahan", title: "Eldahan", tag: "Branding · Web Design", href: "/projects/10" },
];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const LEAD = 0.35; // scroll "units" where only the big text is visible before the first card rises

export default function HomeSec3({
  projects = PROJECTS,
  allLabel = "All projects",
  allHref = "/projects",
  eyebrow = "Featured work",
}) {
  // card shape follows your images (width / height), so nothing gets cropped
  const [ratio, setRatio] = useState(1.6);
  useEffect(() => {
    const srcs = projects.map((p) => BY_NAME[slug(p.name)]).filter(Boolean);
    let alive = true;
    Promise.all(
      srcs.map(
        (src) =>
          new Promise((res) => {
            const im = new Image();
            im.onload = () => res(im.naturalWidth / im.naturalHeight);
            im.onerror = () => res(null);
            im.src = src;
          })
      )
    ).then((list) => {
      const r = list.filter(Boolean).sort((a, b) => a - b);
      if (alive && r.length) setRatio(Math.min(2, Math.max(1.2, r[Math.floor(r.length / 2)])));
    });
    return () => { alive = false; };
  }, [projects]);

  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStill(reduced);
    const cards = [...root.querySelectorAll(".sec3__card")];
    const bg = root.querySelector(".sec3__bg");
    const all = root.querySelector(".sec3__all");
    const N = cards.length;
    let cur = reduced ? 1 : -1; // what is drawn; -1 = not drawn yet
    let raf = 0;

    const target = () => {
      if (reduced) return 1;
      const r = track.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      return clamp(-r.top / span);
    };

    const draw = (p) => {
      const vh = window.innerHeight;
      const step = Math.min(Math.max(vh * 0.05, 30), 54); // the strip of a covered card
      const s = p * (N + LEAD) - LEAD; // goes from -LEAD to N
      const e = cards.map((_, i) => clamp(s - i));
      cards.forEach((card, i) => {
        let d = 0; // how many cards are on top of this one (fractions while they rise)
        for (let j = i + 1; j < N; j++) d += easeOut(e[j]);
        const rise = 1 - easeOut(e[i]);
        const y = rise * vh * 1.1 - d * step;
        const sc = 1 - d * 0.045;
        const tilt = rise * 3; // a tiny tilt while it rises
        card.style.transform = `translate3d(-50%, ${y.toFixed(1)}px, 0) rotate(${(-tilt).toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        card.style.setProperty("--dim", Math.min(0.62, d * 0.34).toFixed(3));
        card.style.visibility = e[i] <= 0 ? "hidden" : "visible";
        card.style.zIndex = String(i + 2);
      });
      if (bg) {
        const cover = clamp(s / Math.max(1, N - 0.4));
        bg.style.transform = `translate3d(0, ${(-cover * 7).toFixed(2)}vh, 0) scale(${(1 + cover * 0.05).toFixed(4)})`;
        bg.style.opacity = String((1 - cover * 0.55).toFixed(3));
      }
      if (all) {
        const k = clamp((s - (N - 0.55)) / 0.5);
        all.style.opacity = String(k.toFixed(3));
        all.style.transform = `translate3d(-50%, ${((1 - k) * 24).toFixed(1)}px, 0)`;
        all.style.pointerEvents = k > 0.6 ? "auto" : "none";
      }
    };

    const loop = () => {
      raf = 0;
      const t = target();
      cur = cur < 0 ? t : cur + (t - cur) * 0.14; // a little inertia
      draw(cur);
      if (Math.abs(t - cur) > 0.0004) raf = requestAnimationFrame(loop);
      else { cur = t; draw(cur); }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

    draw(target());
    cur = target();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(raf);
    };
  }, [projects, ratio]);

  return (
    <section className="sec3" ref={rootRef} style={{ "--ratio": ratio, "--n": projects.length }} aria-label="Selected work">
      <div className={`sec3__track ${still ? "is-still" : ""}`} ref={trackRef}>
        <div className="sec3__stage">
          <p className="sec3__eyebrow"><span>(01)</span> {eyebrow}</p>
          <h2 className="sec3__bg" aria-label="Selected work">
            <span className="sec3__line sec3__line--a" aria-hidden="true">SELECTED</span>
            <span className="sec3__line sec3__line--b" aria-hidden="true">WORK</span>
          </h2>

          {projects.map((p, i) => {
            const src = BY_NAME[slug(p.name)];
            if (!src) console.warn(`[HomeSec3] no image named "${p.name}" found in src/assets`);
            return (
              <Link className="sec3__card" key={p.name} to={p.href || "/projects"} aria-label={`${p.title} project`}>
                {src ? (
                  <img src={src} alt={`${p.title} project`} draggable="false" />
                ) : (
                  <span className="sec3__missing">Add {p.name}.png to src/assets/work</span>
                )}
                <span className="sec3__shade" aria-hidden="true" />
                <span className="sec3__cap">
                  <span className="sec3__no">{String(i + 1).padStart(2, "0")}</span>
                  <span className="sec3__ttl">{p.title}</span>
                  {p.tag && <span className="sec3__tag">{p.tag}</span>}
                </span>
                <span className="sec3__go" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M9 7h8v8" /></svg>
                </span>
              </Link>
            );
          })}

          <Link className="sec3__all" to={allHref}>
            <span>{allLabel}</span>
            <svg className="sec3__arrow" viewBox="0 0 36 24" aria-hidden="true">
              <path d="M2 12 H33 M23 3 L33.5 12 L23 21" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
