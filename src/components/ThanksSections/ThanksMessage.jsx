import { Link } from "react-router-dom";
import { T_VIEW, T_PATH } from "./arabic";
import "./ThanksMessage.css";

/* the words under the hands. Change the texts here. */
export default function ThanksMessage({
  title = "Brief sent",
  text = "Thank you for trusting me with your project. I read every brief myself and I’ll reply to the email you gave me within 2 days.",
}) {
  return (
    <section className="thm">
      <h1 className="thm__title">
        {title}
        <svg className="thm__ar" viewBox={T_VIEW} role="img" aria-label="شكراً"><path d={T_PATH} fill="currentColor" /></svg>
      </h1>
      <p className="thm__text">{text}</p>
      <div className="thm__btns">
        <Link className="thm__btn thm__btn--solid" to="/projects">See my work</Link>
        <Link className="thm__btn" to="/">Back home</Link>
      </div>
    </section>
  );
}
