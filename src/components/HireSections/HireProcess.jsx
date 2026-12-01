import { Link } from "react-router-dom";
import useInView from "../Shared/useInView";
import "./HireProcess.css";

const STEPS = [
  { t: "You send a brief", d: "Fill the form below. I reply within 2 days." },
  { t: "We agree on scope", d: "A short call, then a clear price and timeline in writing." },
  { t: "I design, you review", d: "You see real screens early, not at the end." },
  { t: "I build and launch", d: "You get the live site and all the files." },
];

export default function HireProcess({ steps = STEPS }) {
  const [ref, inView] = useInView({ threshold: 0.15 });
  return (
    <section className={`hp ${inView ? "is-in" : ""}`} ref={ref}>
      <div className="hp__head">
        <h2 className="hire-h2 hr">How it works</h2>
        <Link className="hp__faq hr" style={{ "--i": 1 }} to="/faq">Questions? Read the FAQ <span aria-hidden="true">→</span></Link>
      </div>
      <ol className="hp__list">
        {steps.map((s, i) => (
          <li className="hp__step hr" style={{ "--i": i + 1 }} key={s.t}>
            <span className="hp__no">{String(i + 1).padStart(2, "0")}</span>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
