import useInView from "../Shared/useInView";
import { Q_VIEW, Q_PATH } from "./arabic";
import "./FaqHero.css";

export default function FaqHero({ count }) {
  const [ref, inView] = useInView({ threshold: 0.1 });
  return (
    <section className={`fh ${inView ? "is-in" : ""}`} ref={ref}>
      <p className="fh__eyebrow fq-reveal">Everything people usually ask me</p>
      <h1 className="fh__title fq-reveal" style={{ "--i": 1 }}>
        <span>Got</span>
        <span>questions<b>?</b></span>
        <svg className="fh__ar" viewBox={Q_VIEW} role="img" aria-label="أسئلة"><path d={Q_PATH} fill="currentColor" /></svg>
      </h1>
    </section>
  );
}
