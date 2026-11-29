import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../../supabaseClient";
import "./ProjectsGrid.css";

/*
  PROJECTS GRID — "all work" under the 3D carousel
  • every project is a small card with a very thin stroke (picture + number, title, category)
  • each picture is shown WHOLE, in its own proportions: nothing is cut off or stretched.
    Cards are laid out in columns (masonry): 4 columns on computers, 3 and 2 on tablets, 1 on phones.
  • the picture is black & white; on hover it gets its colours, the stroke turns lime,
    the picture grows a tiny bit and a small arrow appears. That is all, on purpose.
  • chips on top filter by category

  Everything comes from Supabase, table  projects :
    title, thumbnail_url (the picture), project_url (where the card opens), categories
  Add or change a project in Supabase and it changes here by itself.
  If a project has no category in Supabase yet, FALLBACK_TAGS below (by project id) is used.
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

async function loadProjects() {
  let { data, error } = await supabase
    .from("projects")
    .select("id,title,thumbnail_url,project_url,project_categories(categories(category_name))")
    .order("id", { ascending: true });
  if (error) {
    // the link to categories could not be read: ask for the projects alone
    ({ data, error } = await supabase
      .from("projects")
      .select("id,title,thumbnail_url,project_url")
      .order("id", { ascending: true }));
  }
  if (error) throw error;
  return (data || [])
    .filter((p) => p.thumbnail_url)
    .map((p, i) => {
      const fromDb = (p.project_categories || [])
        .map((pc) => pc.categories && pc.categories.category_name)
        .filter(Boolean);
      const tags = fromDb.length ? fromDb : FALLBACK_TAGS[p.id] || [];
      return { ...p, idx: i + 1, cat: tags[0] || "Project" };
    });
}

/* find the real shape of every picture first, so cards can have the right height */
function loadRatio(url) {
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => resolve(im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 4 / 3);
    im.onerror = () => resolve(4 / 3);
    im.src = url;
  });
}
const colsFor = (w) => (w < 640 ? 1 : w < 900 ? 2 : w < 1200 ? 3 : 4);

function Card({ p, i }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) { setSeen(true); io.disconnect(); }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const has = !!p.project_url;
  return (
    <a
      ref={ref}
      className={`pg__card ${seen ? "is-in" : ""}`}
      href={has ? p.project_url : "#"}
      target={has ? "_blank" : undefined}
      rel="noopener noreferrer"
      onClick={(e) => !has && e.preventDefault()}
      style={{ "--d": `${(i % 4) * 80}ms` }}
      draggable="false"
    >
      <span className="pg__media">
        <img
          src={p.thumbnail_url}
          alt={p.title}
          loading="lazy"
          decoding="async"
          draggable="false"
          style={{ aspectRatio: p.ratio }}
        />
      </span>
      <span className="pg__cap">
        <b>
          <i>{String(p.idx).padStart(2, "0")}</i>
          {p.title}
        </b>
        <em>{p.cat}</em>
      </span>
      <svg className="pg__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

export default function ProjectsGrid({
  eyebrow = "Index",
  title = "ALL WORK",
  intro = "A few things I have designed, built and imagined so far.",
}) {
  const [all, setAll] = useState(null); // null = loading
  const [failed, setFailed] = useState(false);
  const [cat, setCat] = useState("All");
  const [n, setN] = useState(3); // number of columns
  const gridRef = useRef(null);

  useEffect(() => {
    let alive = true;
    loadProjects()
      .then((d) => Promise.all(d.map((p) => loadRatio(p.thumbnail_url).then((ratio) => ({ ...p, ratio })))))
      .then((d) => alive && setAll(d))
      .catch((e) => {
        console.error("projects could not be loaded:", e.message || e);
        if (alive) { setFailed(true); setAll([]); }
      });
    return () => { alive = false; };
  }, []);

  // how many columns fit
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const set = () => setN(colsFor(el.clientWidth));
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const items = all || [];
  const cats = useMemo(() => ["All", ...Array.from(new Set(items.map((p) => p.cat)))], [items]);
  const shown = cat === "All" ? items : items.filter((p) => p.cat === cat);

  // put every card in the shortest column, so the columns end at about the same height
  const columns = useMemo(() => {
    const cols = Array.from({ length: n }, () => ({ h: 0, list: [] }));
    shown.forEach((p, i) => {
      const c = cols.reduce((a, b) => (b.h < a.h - 0.001 ? b : a));
      c.list.push({ p, i });
      c.h += 1 / p.ratio + 0.16; // picture height (width = 1) + caption
    });
    return cols;
  }, [shown, n]);

  return (
    <section className="pg" id="all-work">
      <header className="pg__head">
        <div>
          <p className="pg__eyebrow">{eyebrow}</p>
          <h2 className="pg__title">
            {title} <sup>({String(shown.length).padStart(2, "0")})</sup>
          </h2>
        </div>
        <p className="pg__intro">{intro}</p>
      </header>

      {cats.length > 2 && (
        <div className="pg__chips" role="tablist" aria-label="Filter projects by category">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={cat === c}
              className={`pg__chip ${cat === c ? "is-on" : ""}`}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {all === null && <p className="pg__state">Loading projects…</p>}
      {failed && <p className="pg__state">The projects could not be loaded right now. Please refresh in a moment.</p>}

      <div className="pg__grid" key={cat} ref={gridRef}>
        {columns.map((c, k) => (
          <div className="pg__col" key={k}>
            {c.list.map(({ p, i }) => (
              <Card key={p.id} p={p} i={i} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
