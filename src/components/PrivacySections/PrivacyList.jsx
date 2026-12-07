import Stair from "../FaqSections/Stair";
import "./PrivacyList.css";

const ico = (d) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

/* one row per topic: icon, title, text. Edit the texts here. */
const ITEMS = [
  { title: "Information I Collect", text: "I may collect basic information you provide, such as your name, email, and messages through the contact form.",
    icon: ico(<><circle cx="12" cy="8" r="3.6" /><path d="M5 20c0-3 3-5 7-5s7 2 7 5z" /></>) },
  { title: "How I Use Your Information", text: "I use your information to respond to your messages, collaborate on opportunities, and improve my websites.",
    icon: ico(<><path d="M6 3h10l3 3v13H6z" /><path d="M9 9h7M9 12.5h7M9 16h4" /></>) },
  { title: "Data Protection", text: "I take reasonable steps to keep your information secure and prevent unauthorized access.",
    icon: ico(<><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" /><path d="M12 8.5v5M9.8 9.8l4.4 2.4M14.2 9.8l-4.4 2.4" /></>) },
  { title: "Third Party Links", text: "My portfolio may include links to external websites. I am not responsible for their privacy practices.",
    icon: ico(<><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>) },
  { title: "Privacy Updates", text: "I may update this policy from time to time. Any changes will be reflected on this page.",
    icon: ico(<><path d="M20 11a8 8 0 0 0-14-4L4 9" /><path d="M4 4v5h5" /><path d="M4 13a8 8 0 0 0 14 4l2-2" /><path d="M20 20v-5h-5" /></>) },
];

export default function PrivacyList() {
  return (
    <section className="fl pv">
      <ul className="fl__list">
        {ITEMS.map((it, i) => (
          <Stair as="li" className="pvl__item" delay={Math.min(i, 7) * 110} key={it.title}>
            <div className="pvl__head">
              <span className="pvl__ico">{it.icon}</span>
              <h2 className="pvl__title">{it.title}</h2>
            </div>
            <p className="pvl__text">{it.text}</p>
          </Stair>
        ))}
      </ul>
    </section>
  );
}
