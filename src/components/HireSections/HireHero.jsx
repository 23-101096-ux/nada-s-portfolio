import { useEffect, useRef } from "react";
import useInView from "../Shared/useInView";
import { WORK_VIEW, WORK_PATH } from "./arabic";
import "./HireHero.css";

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
const LINES = ["Let’s build", "your next thing."];

/*
  The big title: every letter gets bolder the closer your mouse is (variable font weight, Oswald 400 → 700).
  On phones / without a mouse the letters ripple slowly by themselves.
*/
function ProximityTitle({ min = 400, max = 700, radius = 240 }) {
  const root = useRef(null);
  const letters = useRef([]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const spans = letters.current.filter(Boolean);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { spans.forEach((s) => (s.style.fontWeight = 700)); return; }
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const mouse = { x: -9999, y: -9999, on: false };
    const cur = spans.map(() => min);
    let raf = 0, t0 = performance.now();

    const move = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; };
    const leave = () => { mouse.on = false; };
    if (fine) { window.addEventListener("mousemove", move, { passive: true }); document.addEventListener("mouseleave", leave); }

    const loop = (now) => {
      const t = (now - t0) / 1000;
      spans.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        let target = min;
        if (fine && mouse.on) {
          const d = Math.hypot(mouse.x - (r.left + r.width / 2), mouse.y - (r.top + r.height / 2));
          target = min + (max - min) * Math.max(0, 1 - d / radius);
        } else {
          target = min + (max - min) * (0.5 + 0.5 * Math.sin(t * 1.3 - i * 0.45));
        }
        cur[i] += (target - cur[i]) * 0.14;
        s.style.fontWeight = Math.round(cur[i]);
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("mousemove", move); document.removeEventListener("mouseleave", leave); };
  }, [min, max, radius]);

  let n = 0;
  return (
    <span ref={root}>
      {LINES.map((line, li) => (
        <span className="hh__line" key={li} aria-label={line}>
          {line.split(" ").map((w, wi) => (
            <span className="hh__word" key={wi} aria-hidden="true">
              {[...w].map((c) => { const k = n++; return <span className="hh__ch" key={k} ref={(e) => (letters.current[k] = e)}>{c}</span>; })}
              {" "}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

export default function HireHero() {
  const [ref, inView] = useInView({ threshold: 0.1 });
  return (
    <section className={`hh ${inView ? "is-in" : ""}`} ref={ref}>
      <p className="hh__pill hr"><i /> Open for new projects</p>

      <h1 className="hh__title hr" style={{ "--i": 1 }}>
        <ProximityTitle />
        <svg className="hh__ar" viewBox={WORK_VIEW} role="img" aria-label="اشتغل معايا">
          <path d={WORK_PATH} fill="currentColor" />
        </svg>
      </h1>

      <div className="hh__side hr" style={{ "--i": 2 }}>
        <p>I’m a UI/UX designer who also codes. You get the design and the working website from one person, so nothing gets lost between design and development.</p>
        <div className="hh__btns">
          <button type="button" className="hbtn hbtn--solid" onClick={() => go("hire-form")}>Start a project</button>
          <button type="button" className="hbtn" onClick={() => go("hire-offers")}>See packages</button>
        </div>
      </div>
    </section>
  );
}
