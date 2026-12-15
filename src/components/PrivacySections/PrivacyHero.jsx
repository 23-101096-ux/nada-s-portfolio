import lock from "../../assets/privacy-lock.webp";
import Stair from "../FaqSections/Stair";
import "../FaqSections/FaqHero.css";

/* Privacy hero: same layout as the FAQ hero (reuses its css). The picture is  src/assets/privacy-lock.png */
export default function PrivacyHero({
  text = "This page explains how I collect, use, and protect your information when you visit my portfolio.",
}) {
  return (
    <section className="fh">
      <div className="fh__text">
        <Stair as="h1" className="fh__title pv__title" duration={1300}>Privacy &amp; Policy</Stair>
        <Stair as="p" className="fh__sub" delay={200}>{text}</Stair>
      </div>
      <Stair className="fh__shot" delay={150} duration={1500}>
        <img className="fh__img" src={lock} alt="A 3D padlock with a shield" draggable="false" />
      </Stair>
    </section>
  );
}
