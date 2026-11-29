import useInView from "../Shared/useInView";
import "./SkillSec2.css";

/*
  SKILLS — TOOLKIT (rows)
  The rows write themselves in one after another as you scroll. On hover a row fills with lime
  and its tools slide in. Edit the list below.
*/
const TOOLKIT = [
  { name: ["Design &", "Prototyping"], tools: ["Figma", "Adobe XD"] },
  { name: ["Front-end", "Environment"], tools: ["Visual Studio Code", "Chrome DevTools"] },
  { name: ["Creative", "Development"], tools: ["HTML / CSS", "React", "TypeScript"] },
  { name: ["Visual", "Design"], tools: ["Adobe Photoshop", "Adobe Illustrator"] },
  { name: ["3D", "Practice"], tools: ["Blender", "Materials", "Lighting", "Rendering"] },
];

export default function SkillSec2({ rows = TOOLKIT, label = "Toolkit", note = "What I open every day, and what I do with it." }) {
  const [ref, inView] = useInView({ threshold: 0.15 });
  return (
    <section className={`skt ${inView ? "is-in" : ""}`} ref={ref}>
      <header className="skt__head">
        <p className="skt__label"><span>(02)</span> {label}</p>
        <h2 className="skt__title">THE<br />TOOLKIT</h2>
        <p className="skt__note">{note}</p>
      </header>

      <ul className="skt__list">
        {rows.map((r, i) => (
          <li className="skt__row" key={r.name.join(" ")} style={{ "--i": i }} tabIndex={0}>
            <span className="skt__no">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="skt__name">
              {r.name.map((l) => <span key={l}>{l}</span>)}
            </h3>
            <p className="skt__tools">
              {r.tools.map((t) => <span key={t}>{t}</span>)}
            </p>
            <svg className="skt__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </li>
        ))}
      </ul>
    </section>
  );
}