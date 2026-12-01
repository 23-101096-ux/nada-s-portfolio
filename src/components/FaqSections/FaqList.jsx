import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../supabaseClient";
import useInView from "../Shared/useInView";
import "./FaqList.css";

/* shown if Supabase can't be reached */
const FALLBACK = [
  { id: "a", question: "How long does a project take?", answer: "A landing page takes about 1 to 2 weeks, a full website 3 to 5 weeks. I give you a clear timeline before we start." },
  { id: "b", question: "How do I pay?", answer: "Half to start, half when the project is ready to launch." },
  { id: "c", question: "Can you work with my existing brand?", answer: "Yes. Send me your logo, colours and fonts and I build on top of them." },
  { id: "d", question: "Can you work in Arabic?", answer: "Yes. Arabic and RTL layouts are part of how I work." },
];

export default function FaqList() {
  const [ref, inView] = useInView({ threshold: 0.05 });
  const [items, setItems] = useState(FALLBACK);
  const [open, setOpen] = useState(-1);
  const [q, setQ] = useState("");

  useEffect(() => {
    let off = false;
    supabase.from("faq").select("id,question,answer,is_visible,order").eq("is_visible", true).order("order", { ascending: true }).then(({ data, error }) => {
      if (off || error || !data || !data.length) return;
      setItems(data.filter((d) => d.question && d.answer).map((d) => ({ ...d, question: d.question.trim(), answer: d.answer.trim() })));
    });
    return () => { off = true; };
  }, []);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items;
    return items.filter((i) => (i.question + " " + i.answer).toLowerCase().includes(t));
  }, [items, q]);

  return (
    <section className={`fl ${inView ? "is-in" : ""}`} ref={ref}>
      <label className="fl__search fq-reveal">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" strokeLinecap="round" /></svg>
        <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(-1); }} placeholder="Search the questions" aria-label="Search the questions" />
        <span>{shown.length} / {items.length}</span>
      </label>

      <ul className="fl__list">
        {shown.map((it, i) => (
          <li className={`fl__item fq-reveal ${open === i ? "is-open" : ""}`} style={{ "--i": Math.min(i, 8) }} key={it.id}>
            <button type="button" className="fl__q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              <span className="fl__no">{String(i + 1).padStart(2, "0")}</span>
              <span className="fl__text">{it.question}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 4v16M4 12h16" strokeLinecap="round" /></svg>
            </button>
            <div className="fl__a"><p>{it.answer}</p></div>
          </li>
        ))}
      </ul>

      {!shown.length && (
        <p className="fl__none">Nothing matches “{q}”. <Link to="/hire">Ask me directly</Link>.</p>
      )}
    </section>
  );
}
