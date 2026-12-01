import { Link } from "react-router-dom";
import useInView from "../Shared/useInView";
import { NAME_VIEW, NAME_PATH } from "./arabic";
import "./HireCta.css";

export default function HireCta() {
  const [ref, inView] = useInView({ threshold: 0.15 });
  return (
    <section className={`hc ${inView ? "is-in" : ""}`} ref={ref}>
      <h2 className="hc__title hr">
        <span>Let’s make</span>
        <span>something</span>
        <span className="hc__lime">matter.</span>
      </h2>
      <div className="hc__side hr" style={{ "--i": 2 }}>
        <svg className="hc__ar" viewBox={NAME_VIEW} role="img" aria-label="ندى أبو النجا"><path d={NAME_PATH} fill="currentColor" /></svg>
        <p>Nada Aboelnaga<br />UI/UX Designer &amp; creative developer</p>
      </div>
      <Link className="hbtn hbtn--solid hc__btn hr" style={{ "--i": 3 }} to="/contact">Have a project in mind? Let’s talk.</Link>
    </section>
  );
}
