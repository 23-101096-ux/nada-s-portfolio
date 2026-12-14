import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../../supabaseClient";
import StatusImg from "../Shared/StatusImg";
import "./ProjectsStack.css";

/*
  PROJECTS STACK — "all my work" under the 3D carousel
  Every project is a big card that sticks to the screen. When you scroll, the next card slides up
  over it while the old one shrinks and goes dark, like a deck of cards being dealt.

  Everything comes from Supabase, table  projects :
    title, description, thumbnail_url (the picture), project_url (where "View" goes),
    and the categories of the project (tables project_categories + categories).
  Add a project in Supabase and it appears here by itself.

  If a project has no category in Supabase yet, the tags below (FALLBACK_TAGS, by project id) are used.
*/
const FALLBACK_TAGS = {
  8: ["Web Design", "UI/UX Design"],
  9: ["Web Development", "UI/UX Design", "3D"],
  10: ["Branding", "Graphic Design", "Web Design"],
  11: ["Web Design", "UI/UX Design"],
  12: ["3D Design", "Exhibition"],
  13: ["3D Design", "Product Visualization"],
  14: ["Web Development", "3D Design"],
  15: ["3D Design", "Game Assets"],
  16: ["Game Design", "UI/UX Design"],
  17: ["Game Design", "UI/UX Design"],
  18: ["Graphic Design", "Poster"],
  19: ["Graphic Design", "Logo"],
  20: ["Digital Illustration"],
  21: ["Digital Illustration"],
  22: ["UI/UX Design", "Web Design"],
  23: ["UI/UX Design", "Product Design"],
};

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const shorten = (s = "", n = 230) => {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  return t.slice(0, n).replace(/\s+\S*$/, "") + "…";
};

async function loadProjects() {
  let { data, error } = await supabase
    .from("projects")
    .select("id,title,description,thumbnail_url,project_url,client,project_categories(categories(category_name))")
    .order("id", { ascending: true });
  if (error) {
    /* maybe the link to categories is not readable: ask for the projects alone */
    ({ data, error } = await supabase
      .from("projects")
      .select("id,title,description,thumbnail_url,project_url,client")
      .order("id", { ascending: true }));
  }
  if (error) throw error;
  return (data || [])
    .filter((p) => p.thumbnail_url)
    .map((p, i) => {
      const fromDb = (p.project_categories || [])
        .map((pc) => pc.categories && pc.categories.category_name)
        .filter(Boolean);
      return { ...p, idx: i + 1, tags: fromDb.length ? fromDb : FALLBACK_TAGS[p.id] || [] };
    });
}

export default function ProjectsStack({
  eyebrow = "Index",
  title = "ALL WORK",
  intro = "A few things I have designed, built and imagined so far.",
  viewLabel = "View",
}) {
  const [all, setAll] = useState(null); // null = loading
  const [failed, setFailed] = useState(false);
  const [cat, setCat] = useState("All");
  const cardRefs = useRef([]);
  const curRef = useRef(null);

  useEffect(() => {
    let alive = true;
    loadProjects()
      .then((d) => alive && setAll(d))
      .catch((e) => {
        console.error("projects could not be loaded:", e.message || e);
        if (alive) { setFailed(true); setAll([]); }
      });
    return () => { alive = false; };
  }, []);

  const cats = useMemo(() => {
    if (!all) return ["All"];
    return ["All", ...Array.from(new Set(all.flatMap((p) => p.tags.slice(0, 1))))];
  }, [all]);
  const shown = !all ? [] : cat === "All" ? all : all.filter((p) => p.tags[0] === cat);

  /* ---------- the deck effect: the card under the next one shrinks and dims ---------- */
  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean);
    if (!cards.length) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        let p = 0;
        if (next && !reduced) {
          const top = parseFloat(getComputedStyle(card).top) || 0;
          const h = card.offsetHeight || 1;
          p = clamp((top + h - next.getBoundingClientRect().top) / h);
        }
        card.style.setProperty("--p", p.toFixed(3));
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [shown.length, cat]);

  /* ---------- the lime "VIEW" circle follows the mouse over a picture (computers only) ---------- */
  useEffect(() => {
    const cur = curRef.current;
    if (!cur) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const t = { x: 0, y: 0 };
    const c = { x: 0, y: 0, ready: false };
    let raf = 0;
    const tick = () => {
      raf = 0;
      if (!c.ready) { c.x = t.x; c.y = t.y; c.ready = true; }
      c.x += (t.x - c.x) * 0.2;
      c.y += (t.y - c.y) * 0.2;
      cur.style.transform = `translate3d(${c.x}px, ${c.y}px, 0) translate(-50%, -50%)`;
      if (Math.abs(t.x - c.x) + Math.abs(t.y - c.y) > 0.3) raf = requestAnimationFrame(tick);
    };
    const move = (e) => {
      t.x = e.clientX;
      t.y = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  const showCur = () => curRef.current && curRef.current.classList.add("is-on");
  const hideCur = () => curRef.current && curRef.current.classList.remove("is-on");

  return (
    <section className="ps" id="all-work">
      <header className="ps__head">
        <div>
          <p className="ps__eyebrow">{eyebrow}</p>
          <h2 className="ps__title">
            {title} <sup>({String(shown.length || (all ? 0 : 0)).padStart(2, "0")})</sup>
          </h2>
        </div>
        <p className="ps__intro">{intro}</p>
      </header>

      {cats.length > 2 && (
        <div className="ps__chips" role="tablist" aria-label="Filter projects by category">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={cat === c}
              className={`ps__chip ${cat === c ? "is-on" : ""}`}
              onClick={() => { setCat(c); window.scrollTo({ top: document.getElementById("all-work").offsetTop - 20, behavior: "smooth" }); }}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {all === null && <p className="ps__state">Loading projects…</p>}
      {failed && <p className="ps__state">The projects could not be loaded right now. Please refresh in a moment.</p>}

      <div className="ps__list" key={cat}>
        {shown.map((p, i) => (
          <article
            className="ps__card"
            key={p.id}
            ref={(el) => (cardRefs.current[i] = el)}
            style={{ "--i": i }}
          >
            <a
              className="ps__media"
              href={p.project_url || "#"}
              target={p.project_url ? "_blank" : undefined}
              rel="noopener noreferrer"
              onClick={(e) => !p.project_url && e.preventDefault()}
              onPointerEnter={showCur}
              onPointerLeave={hideCur}
              aria-label={`${viewLabel} ${p.title}`}
              draggable="false"
            >
              <StatusImg src={p.thumbnail_url} alt={p.title} loading={i < 2 ? "eager" : "lazy"} decoding="async" draggable="false" />
            </a>

            <div className="ps__info">
              <p className="ps__no">({String(p.idx).padStart(2, "0")})</p>
              <h3 className="ps__name">{p.title}</h3>
              <p className="ps__desc">{shorten(p.description)}</p>

              <div className="ps__foot">
                {p.tags.length > 0 && (
                  <ul className="ps__tags">
                    {p.tags.slice(0, 3).map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
                {p.project_url && (
                  <a className="ps__btn" href={p.project_url} target="_blank" rel="noopener noreferrer">
                    <span>{viewLabel} project</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                )}
              </div>
            </div>

            <i className="ps__dim" aria-hidden="true" />
          </article>
        ))}
      </div>

      <span className="ps__cursor" ref={curRef} aria-hidden="true">
        {viewLabel}
      </span>
    </section>
  );
}