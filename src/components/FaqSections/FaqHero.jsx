import monitor from "../../assets/faq-monitor.webp";
import Stair from "./Stair";
import "./FaqHero.css";

/*
  FAQ hero: the big "FAQ" title with one line under it on the left, the retro monitor on the right.
  The monitor picture is  src/assets/faq-monitor.png  (replace the file to change it).
*/
export default function FaqHero({
  title = "FAQ",
  text = "Quick answers to common questions about my work and how we can collaborate.",
}) {
  return (
    <section className="fh">
      <div className="fh__text">
        <Stair as="h1" className="fh__title" duration={1300}>{title}</Stair>
        <Stair as="p" className="fh__sub" delay={200}>{text}</Stair>
      </div>
      <Stair className="fh__shot" delay={150} duration={1500}>
        <img className="fh__img" src={monitor} alt="A retro monitor showing a question mark" draggable="false" />
      </Stair>
    </section>
  );
}
