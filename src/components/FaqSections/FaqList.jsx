import { useEffect, useState } from "react";
import { supabase } from "../../supabaseClient";
import Stair from "./Stair";
import "./FaqList.css";

/* shown if Supabase can't be reached */
const FALLBACK = [
  { id: "a", question: "What do you do ?", answer: "I’m a UI/UX designer and front-end developer passionate about creating user-centered digital experiences and bringing ideas to life through modern, responsive, and visually engaging interfaces." },
  { id: "b", question: "What services do you offer?", answer: "UI/UX design, website design and development, responsive interfaces, branding, graphic design, and 3D design." },
  { id: "c", question: "Do you work on freelance projects?", answer: "Yes! I’m open to freelance projects and creative collaborations." },
];

/* the questions come from the Supabase table  faq  (question, answer, is_visible, order) */
export default function FaqList() {
  const [items, setItems] = useState(FALLBACK);
  const [open, setOpen] = useState(0);

  useEffect(() => {
    let off = false;
    supabase.from("faq").select("id,question,answer,is_visible,order").eq("is_visible", true).order("order", { ascending: true }).then(({ data, error }) => {
      if (off || error || !data || !data.length) return;
      setItems(data.filter((d) => d.question && d.answer).map((d) => ({ ...d, question: d.question.trim(), answer: d.answer.trim() })));
    });
    return () => { off = true; };
  }, []);

  return (
    <section className="fl">
      <ul className="fl__list">
        {items.map((it, i) => (
          <Stair as="li" className={`fl__item ${open === i ? "is-open" : ""}`} delay={Math.min(i, 7) * 110} key={it.id}>
            <button type="button" className="fl__q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{it.question}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <div className="fl__a"><div><p>{it.answer}</p></div></div>
          </Stair>
        ))}
      </ul>
    </section>
  );
}
