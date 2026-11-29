import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./AboutSec4.css";

/*
  ABOUT — SECTION 4  (details list + buttons)
  Each row draws its line, then its text fades up. Edit the rows below
  or pass your own `rows` prop.

  RÉSUMÉ: put the PDF in the /public folder (public/Nada-Aboelnaga-Resume.pdf).
  "View résumé" opens it in a new tab, "Download" saves it straight to the device.
*/
const ROWS = [
  {
    label: "Education",
    title: "Bachelor’s in Informatics & UI/UX",
    text: "University of Informatics in Egypt, Cairo. Expected graduation May 2027.",
  },
  {
    label: "Courses",
    title: "RCC Graphics & Web Design diplomas",
    text: "Graphic design and web design diplomas at RCC, 2023 – 2024.",
  },
  {
    label: "Tools",
    title: "Figma, Adobe XD, Photoshop & Illustrator",
    text: "Prototyping, wireframing, visual design, plus Visual Studio Code and Chrome DevTools.",
  },
  {
    label: "Current interests",
    title: "Interfaces, code, objects & images",
    text: "UI/UX, front-end development, 3D, identity, editorial systems, and motion.",
  },
];

const RESUME_FILE = "/Nada-Aboelnaga-Resume.pdf";

const Arrow = () => (
  <svg className="as4__arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Down = () => (
  <svg className="as4__arr as4__arr--down" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M12 4v14M5 11l7 7 7-7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function AboutSec4({
  rows = ROWS,
  resumeHref = RESUME_FILE,
  resumeLabel = "View résumé",
  downloadLabel = "Download",
  downloadName = "Nada-Aboelnaga-Resume.pdf",
  projectsTo = "/projects",
  projectsLabel = "Selected projects",
}) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className={`as4 ${seen ? "is-in" : ""}`} ref={ref}>
      <div className="as4__list">
        {rows.map((r, i) => (
          <div className="as4__row" key={r.label} style={{ "--i": i }}>
            <p className="as4__label">
              <b>{String(i + 1).padStart(2, "0")}</b>
              {r.label}
            </p>
            <h3 className="as4__title">{r.title}</h3>
            <p className="as4__text">{r.text}</p>
          </div>
        ))}
      </div>

      <div className="as4__actions" style={{ "--i": rows.length }}>
        <a className="as4__btn as4__btn--solid" href={resumeHref} target="_blank" rel="noopener noreferrer">
          <span>{resumeLabel}</span>
          <Arrow />
        </a>
        <a className="as4__btn as4__btn--line" href={resumeHref} download={downloadName}>
          <span>{downloadLabel}</span>
          <Down />
        </a>
        <Link className="as4__btn as4__btn--line" to={projectsTo}>
          <span>{projectsLabel}</span>
          <Arrow />
        </Link>
      </div>
    </section>
  );
}