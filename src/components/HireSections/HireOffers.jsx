import useInView from "../Shared/useInView";
import "./HireOffers.css";

/* edit the packages here. "key" is what gets written in the form's "What do you need" field. */
const OFFERS = [
  { key: "Landing page", title: "Landing page", note: "One focused page that explains your product or yourself.", list: ["Design in Figma", "Built in React, mobile ready", "1 round of changes"], price: "1000" },
  { key: "Full website", title: "Full website", note: "5 to 7 pages with a design that matches your brand.", list: ["UX flow and wireframes", "Design and build", "Animations", "2 rounds of changes"], price: "3000", featured: true },
  { key: "App / product UI", title: "App / Product UI", note: "Screens and a clickable prototype for your app idea.", list: ["Research and user flows", "High-fidelity screens", "Figma prototype"], price: "4000" },
];

export default function HireOffers({ onPick = () => {}, offers = OFFERS }) {
  const [ref, inView] = useInView({ threshold: 0.1 });
  return (
    <section id="hire-offers" className={`ho ${inView ? "is-in" : ""}`} ref={ref}>
      <h2 className="hire-h2 ho__title hr">What you can hire me for</h2>
      <div className="ho__grid">
        {offers.map((o, i) => (
          <article className={`ho__card hr ${o.featured ? "is-featured" : ""}`} style={{ "--i": i + 1 }} key={o.key}>
            <h3 className="ho__name">{o.title}</h3>
            <p className="ho__note">{o.note}</p>
            <ul className="ho__list">{o.list.map((l) => <li key={l}>{l}</li>)}</ul>
            <p className="ho__price"><small>From</small> {o.price} <small>EGP</small></p>
            <button type="button" className="hbtn hbtn--dark ho__btn" onClick={() => onPick(o.key)}>Ask about this</button>
          </article>
        ))}
      </div>
    </section>
  );
}
