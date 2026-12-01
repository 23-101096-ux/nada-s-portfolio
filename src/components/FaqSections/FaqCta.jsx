import { Link } from "react-router-dom";
import useInView from "../Shared/useInView";
import "./FaqCta.css";

export default function FaqCta() {
  const [ref, inView] = useInView({ threshold: 0.2 });
  return (
    <section className={`fc ${inView ? "is-in" : ""}`} ref={ref}>
      <p className="fc__eyebrow fq-reveal">Didn’t find your answer?</p>
      <h2 className="fc__title fq-reveal" style={{ "--i": 1 }}>Ask me <b>directly.</b></h2>
      <Link className="fc__btn fq-reveal" style={{ "--i": 2 }} to="/hire"><span>Start a project</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Link>
    </section>
  );
}
