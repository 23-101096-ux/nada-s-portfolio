import { useRef } from "react";
import { Link } from "react-router-dom";
import useInView from "../Shared/useInView";
import "./SkillSec4.css";

/*
  SKILLS — LAST SECTION
  A big sentence rises word by word, and a round button (leans toward the mouse,
  fills lime on hover) takes you to the projects.
*/
export default function SkillSec4({
  eyebrow = "From skills to work",
  lines = ["SEE HOW THE", "SKILLS BECOME", "PROJECTS."],
  to = "/projects",
  ring = "EXPLORE ALL PROJECTS · ",
}) {
  const [ref, inView] = useInView({ threshold: 0.3 });
  const btn = useRef(null);

  const lean = (e) => {
    const b = btn.current;
    if (!b || !window.matchMedia("(hover: hover)").matches) return;
    const r = b.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
    const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
    b.style.setProperty("--tx", `${(dx * 22).toFixed(1)}px`);
    b.style.setProperty("--ty", `${(dy * 22).toFixed(1)}px`);
  };
  const reset = () => {
    const b = btn.current;
    if (b) { b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); }
  };

  return (
    <section className={`skc ${inView ? "is-in" : ""}`} ref={ref}>
      <p className="skc__eyebrow">{eyebrow}</p>
      <div className="skc__row">
        <h2 className="skc__title" aria-label={lines.join(" ")}>
          {lines.map((l, i) => (
            <span className="skc__mask" key={l} aria-hidden="true">
              <span style={{ "--i": i }}>{l}</span>
            </span>
          ))}
        </h2>

        <Link
          to={to}
          ref={btn}
          className="skc__btn"
          onPointerMove={lean}
          onPointerLeave={reset}
          aria-label="Explore all projects"
        >
          <svg className="skc__ring" viewBox="0 0 200 200" aria-hidden="true">
            <defs><path id="skc-circ" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" /></defs>
            <text><textPath href="#skc-circ" startOffset="0">{ring.repeat(2)}</textPath></text>
          </svg>
          <svg className="skc__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M6 18L18 6M9 6h9v9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
    </section>
  );
}