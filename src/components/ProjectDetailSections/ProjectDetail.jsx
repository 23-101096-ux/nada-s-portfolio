import { useEffect, useRef, useState } from "react";
import StatusImg from "../Shared/StatusImg";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../../supabaseClient";
import Stair from "../FaqSections/Stair";
import Footer from "../Shared/Footer";
import ProjectDetail3D from "./ProjectDetail3D";
import Preloader from "../Shared/Preloader";
import "./ProjectDetail.css";

/*
  PROJECT DETAILS  (/projects/:id)
  Everything comes from the Supabase table  projects :
    title, description, client, role, tools, project_date, project_url (live website),
    video_url (YouTube link of the walkthrough), thumbnail_url (cover), gallery (list of picture links),
    objectives, deliverables (one point per line)
  Paste a YouTube link into  video_url  in Supabase and the walkthrough appears by itself.
*/
const ytId = (u) => {
  if (!u) return null;
  const m = String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
};
const lines = (t) =>
  String(t || "").split("\n").map((s) => s.replace(/^[-•\s]+/, "").trim()).filter(Boolean);
const host = (u) => { try { return new URL(u).host.replace(/^www\./, ""); } catch (e) { return u; } };

function Shot({ src, alt, n, total, plain }) {
  const wrap = useRef(null);
  const img = useRef(null);
  /* the picture moves a little slower than the scroll */
  useEffect(() => {
    if (plain || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const w = wrap.current, i = img.current;
      if (!w || !i) return;
      const r = w.getBoundingClientRect();
      const c = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      i.style.transform = `translateY(${(c * -6).toFixed(2)}%) scale(1.12)`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <Stair className={`pd__shot${plain ? " pd__shot--plain" : ""}`} duration={1300}>
      <div ref={wrap} style={{ overflow: "hidden" }}>
        <StatusImg imgRef={img} src={src} alt={alt} loading="lazy" draggable="false" />
      </div>
      <span className="pd__count">{String(n).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
    </Stair>
  );
}

function Video({ url, cover, title }) {
  const id = ytId(url);
  const [on, setOn] = useState(false);
  if (!id)
    return <div className="pd__video pd__video--empty" style={{ cursor: "default" }}>Walkthrough video coming soon</div>;
  if (on)
    return (
      <div className="pd__video" style={{ cursor: "default" }}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
          title={`${title} walkthrough`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  return (
    <button type="button" className="pd__video" onClick={() => setOn(true)} aria-label={`Play the ${title} walkthrough`}>
      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" onError={(e) => { if (cover) e.currentTarget.src = cover; }} />
      <span className="pd__play" />
      <span className="pd__vlabel">Play walkthrough</span>
    </button>
  );
}

export default function ProjectDetail() {
  const { id } = useParams();
  const [p, setP] = useState(null); // null = loading, false = not found
  const [next, setNext] = useState(null);
  const [open, setOpen] = useState(false);
  const [mr, setMr] = useState(0);
  const [pg, setPg] = useState(0);
  /* your preloader covers the page while it loads (skipped when the site-wide one is still running) */
  const [usePl, setUsePl] = useState(() => !window.__plRunning);
  const [plDone, setPlDone] = useState(() => !!window.__plRunning);
  const [r3, setR3] = useState(false);

  useEffect(() => {
    let alive = true;
    setP(null); setOpen(false); setNext(null); setR3(false);
    { const use = !window.__plRunning; setUsePl(use); setPlDone(!use); }
    window.scrollTo(0, 0);
    (async () => {
      const { data, error } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
      if (!alive) return;
      if (error || !data) { setP(false); return; }
      setP(data);
      const { data: all } = await supabase.from("projects").select("id,title").order("id", { ascending: true });
      if (!alive || !all || all.length < 2) return;
      const i = all.findIndex((x) => x.id === data.id);
      setNext(all[(i + 1) % all.length]);
    })();
    return () => { alive = false; };
  }, [id]);

  /* header buttons stay readable over any project colour */
  useEffect(() => {
    document.body.classList.add("pd-page");
    return () => document.body.classList.remove("pd-page");
  }, []);

  /* the cover starts full screen, then the page "opens": the picture slides left and the info comes in */
  useEffect(() => {
    if (!p || !plDone) return;
    const t = setTimeout(() => setOpen(true), 650);
    return () => clearTimeout(t);
  }, [p, plDone]);

  /* scroll animation (like the reference): the pictures bend away like a barrel as they leave the middle of the screen.
     Only transform + opacity are touched. Change MAX to bend more/less, or set it to 0 to switch it off. */
  useEffect(() => {
    if (!p || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const MAX = window.innerWidth < 900 ? 12 : 24;
    const SEL = ".pd__media .pd__shot--cover, .pd__media .pd__gal > *, .pd__media .pd__vwrap, .pd__media .pd__xshot, .pd__media .pd__vrect, .pd__media .pd__duo, .pv__show > *";
    let raf = 0;
    const run = () => {
      raf = 0;
      const vh = window.innerHeight, vc = vh / 2;
      document.querySelectorAll(SEL).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh * 0.2 || r.top > vh * 1.2) return;
        const raw = ((r.top + r.bottom) / 2 - vc) / (vh * 0.9);
        const b = Math.max(-1, Math.min(1, raw));
        const m = Math.pow(Math.abs(b), 1.4);
        el.style.transformOrigin = b < 0 ? "50% 100%" : "50% 0%";
        el.style.transform = `perspective(1100px) rotateX(${(-Math.sign(b) * m * MAX).toFixed(2)}deg) scale(${(1 - m * 0.07).toFixed(4)})`;
        el.style.opacity = (1 - m * 0.45).toFixed(3);
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    const t = setTimeout(on, 400);
    on();
    return () => {
      window.removeEventListener("scroll", on); window.removeEventListener("resize", on); clearTimeout(t); cancelAnimationFrame(raf);
      document.querySelectorAll(SEL).forEach((el) => { el.style.transform = ""; el.style.opacity = ""; el.style.transformOrigin = ""; });
    };
  }, [p, plDone, id]);

  const pl = usePl ? (
    <Preloader key={id} minTime={3400} ready={p !== null && (!p || !p.model_url || r3)} onDone={() => setPlDone(true)} />
  ) : null;

  if (p === null) return <>{pl}<main className="pd" /></>;
  if (p === false)
    return (
      <>{pl}<main className="pd">
        <div className="pd__state"><div style={{ textAlign: "center" }}>
          <p>Project not found</p><br /><Link to="/projects" style={{ color: "#d6ff32" }}>← All projects</Link>
        </div></div>
      </main></>
    );

  const pics = [p.thumbnail_url, ...(p.gallery || [])].filter(Boolean).filter((u, i, a) => a.indexOf(u) === i);
  const year = p.project_date ? new Date(p.project_date).getFullYear() : null;
  const objectives = lines(p.objectives);
  const deliverables = lines(p.deliverables);
  const clientName = p.client ? p.client.split(/\s[–—-]\s/)[0] : null;
  const has = !!p.project_url;
  const th = p.theme || {};
  const themeStyle = {};
  if (th.bg) themeStyle["--bg"] = th.bg;
  if (th.panel) themeStyle["--panel"] = th.panel;
  if (th.fg) themeStyle["--fg"] = th.fg;
  if (th.accent) themeStyle["--lime"] = th.accent;
  if (th.ink) themeStyle["--ink"] = th.ink;
  if (th.light) { themeStyle["--light"] = th.light; themeStyle["--lfg"] = th.lfg || th.ink || "#111"; themeStyle["--lacc"] = th.lacc || th.ink || "#111"; }
  themeStyle["--rot"] = `${th.rotate || 0}deg`;
  themeStyle["--sx"] = th.flip ? -1 : 1;
  themeStyle["--z"] = th.zoom || (th.rotate ? 1.2 : 1);
  if (p.pattern_url) themeStyle["--pat"] = `url(${p.pattern_url})`;
  if (p.model_url) return <>{pl}<ProjectDetail3D p={p} next={next} themeStyle={themeStyle} onReady={() => setR3(true)} /></>;
  const xs = (Array.isArray(p.extras) ? p.extras : []).filter((x) => x && x.image);
  const total = (has ? 4 : 3) + xs.length;
  const pad = (n) => String(n).padStart(2, "0");
  const wires = Array.isArray(p.wireframes) && p.wireframes.length ? p.wireframes : p.wireframe_url ? [p.wireframe_url] : [];
  const designs = Array.isArray(p.gallery) ? p.gallery : [];
  const pages = wires.length && designs.length ? Math.min(wires.length, designs.length) : 0;
  const labels = Array.isArray(p.page_labels) ? p.page_labels : [];
  const pair = pages > 0 ? [wires[0], designs[0]] : null;
  const meta = [
    ["Year", year],
    ["Client", clientName],
    ["Role", p.role],
    ["Tools", p.tools],
    ["Website", has ? host(p.project_url) : null],
  ].filter((m) => m[1]);

  /* ---------- "visual" layout: logos, posters, illustrations, game UI ---------- */
  if (th.layout === "visual") {
    const shots = [...xs.map((x) => x.image), ...(Array.isArray(p.gallery) ? p.gallery : [])].filter((u, i, a) => u && a.indexOf(u) === i);
    const showTotal = shots.length;
    return (
      <>
      {pl}
      <main className={`pd pd--visual ${open ? "is-open" : ""}`} style={themeStyle}>
        <section className="pv__hero">
          {pics[0] && <img className="pv__bg" src={pics[0]} alt={p.title} draggable="false" />}
          <div className="pv__shade" />
          <Link to="/projects" className="pv__back">← All projects</Link>
          <div className="pv__head">
            <p className="pv__eyebrow">Case study</p>
            <h1 className="pv__title" aria-label={p.title}>
              {(() => {
                let k = 0;
                return p.title.split(" ").map((w, wi, arr) => (
                  <span key={wi} className="pv__word">
                    {w.split("").map((c) => (<span key={k} style={{ "--i": k++ }} aria-hidden="true">{c}</span>))}
                    {wi < arr.length - 1 ? " " : ""}
                  </span>
                ));
              })()}
            </h1>
          </div>
          <span className="pv__scroll">Scroll<i /></span>
        </section>

        <section className="pv__info">
          <Stair className="pv__lead" duration={1200}>
            <p>{p.description}</p>
            {has && (
              <a className="pv__cta" href={p.project_url} target="_blank" rel="noopener noreferrer">
                <span>Visit live website</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </a>
            )}
          </Stair>
          <Stair className="pv__meta" duration={1200} delay={120}>
            {meta.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
          </Stair>
        </section>

        {shots.length > 0 && (
          <section className={`pv__show${shots.length === 3 ? " pv__show--mix" : ""}${th.frame ? " pv__show--framed" : ""}`}>
            {shots.map((u, i) => (
              <Shot key={u} src={u} alt={`${p.title} ${i + 1}`} n={i + 1} total={showTotal} plain />
            ))}
          </section>
        )}

        {p.video_url && (
          <section className="pv__video">
            <p className="pd__vhead">Project walkthrough</p>
            <Video url={p.video_url} cover={pics[0]} title={p.title} />
          </section>
        )}

        {(objectives.length > 0 || deliverables.length > 0) && (
          <section className="pd__more">
            {objectives.length > 0 && (
              <div>
                <Stair as="h2">Objectives<sup>({String(Math.min(4, objectives.length)).padStart(2, "0")})</sup></Stair>
                <ol>{objectives.slice(0, 4).map((t, i) => (<Stair as="li" key={i} delay={(i % 3) * 70}>{t}</Stair>))}</ol>
              </div>
            )}
            {deliverables.length > 0 && (
              <div>
                <Stair as="h2">Deliverables<sup>({String(Math.min(4, deliverables.length)).padStart(2, "0")})</sup></Stair>
                <ol>{deliverables.slice(0, 4).map((t, i) => (<Stair as="li" key={i} delay={(i % 3) * 70}>{t}</Stair>))}</ol>
              </div>
            )}
          </section>
        )}

        {next && (
          <Link to={`/projects/${next.id}`} className="pd__next">
            <small>Next project →</small>
            <b>{next.title}</b>
          </Link>
        )}
        <Footer />
      </main>
      </>
    );
  }

  return (
    <>
    {pl}
    <main className={`pd ${open ? "is-open" : ""} ${th.light ? "pd--lightinfo" : ""} ${th.flip || th.rotate ? "pd--flip" : ""}`} style={themeStyle}>
      <div className="pd__split">
        {pair ? (
          <div className="pd__media pd__media--pair">
            <div className="pd__shot pd__shot--first">
              <img src={p.thumbnail_url} alt={p.title} draggable="false" onLoad={(e) => setMr(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)} />
              <span className="pd__count">01 / {pad(total)}</span>
              <span className="pd__scroll">Scroll<i /></span>
            </div>
            {pages > 1 ? (
              <Stair className="pd__duo pd__duo--pages" duration={1400} style={{ aspectRatio: mr || 1.5 }}>
                <div className="pd__tabs" role="tablist">
                  {Array.from({ length: pages }).map((_, i) => (
                    <button key={i} type="button" role="tab" aria-selected={pg === i} className={pg === i ? "is-on" : ""} onClick={() => setPg(i)}>
                      {labels[i] || `Page ${i + 1}`}
                    </button>
                  ))}
                </div>
                <div className="pd__pscroll" key={pg}>
                  <figure className="pd__fig pd__fig--wire"><StatusImg src={wires[pg]} alt={`${p.title} wireframe`} draggable="false" /><figcaption>Wireframe</figcaption></figure>
                  <figure className="pd__fig"><StatusImg src={designs[pg]} alt={`${p.title} final design`} draggable="false" /><figcaption>Final design</figcaption></figure>
                </div>
                <span className="pd__phint">Scroll inside ↕</span>
                <span className="pd__count">02 / {pad(total)}</span>
              </Stair>
            ) : (
            <Stair className="pd__duo" duration={1400} style={{ aspectRatio: mr || 1.5 }}>
              <figure className="pd__fig pd__fig--wire"><StatusImg src={pair[0]} alt={`${p.title} wireframe`} draggable="false" /><figcaption>Wireframe</figcaption></figure>
              <figure className="pd__fig"><StatusImg src={pair[1]} alt={`${p.title} final design`} draggable="false" /><figcaption>Final design</figcaption></figure>
              <span className="pd__count">02 / {pad(total)}</span>
            </Stair>
            )}
            {xs.map((x, i) => (
              <Stair className="pd__xshot" key={x.image} duration={1400}>
                <StatusImg src={x.image} alt={`${p.title} ${x.title}`} loading="lazy" draggable="false" />
                <span className="pd__xtag">{x.title}</span>
                <span className="pd__count">{pad(3 + i)} / {pad(total)}</span>
              </Stair>
            ))}
            <Stair className="pd__vrect" duration={1400}>
              <p className="pd__vhead">Project walkthrough</p>
              <Video url={p.video_url} cover={p.thumbnail_url} title={p.title} />
              <span className="pd__count">{pad(3 + xs.length)} / {pad(total)}</span>
            </Stair>
            {has && (
            <Stair className="pd__live" duration={1300}>
                <small>{pad(total)} / {pad(total)}</small>
                <h2>Want to see it live?</h2>
                <a href={has ? p.project_url : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!has}>
                  {has ? host(p.project_url) : "Not online yet"} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </a>
              </Stair>
            )}
          </div>
        ) : (
        <div className="pd__media">
          <div className="pd__shot pd__shot--cover">
            {pics[0] && <img src={pics[0]} alt={p.title} draggable="false" />}
            <span className="pd__count">01 / {String(pics.length + xs.length).padStart(2, "0")}</span>
            {pics.length + xs.length > 1 && <span className="pd__scroll">Scroll<i /></span>}
          </div>
          <div className="pd__gal">
            {pics.slice(1).map((u, i) => (
              <Shot key={u} src={u} alt={`${p.title} ${i + 2}`} n={i + 2} total={pics.length + xs.length} />
            ))}
          </div>
          {p.video_url && (
            <Stair className="pd__vwrap" duration={1300}>
              <p className="pd__vhead">Project walkthrough</p>
              <Video url={p.video_url} cover={pics[0]} title={p.title} />
            </Stair>
          )}
          {xs.length > 0 && (
            <div className="pd__gal">
              {xs.map((x, i) => (
                <Shot key={x.image} src={x.image} alt={`${p.title} ${x.title || i + 1}`} n={pics.length + i + 1} total={pics.length + xs.length} plain />
              ))}
            </div>
          )}
        </div>
        )}

        <aside className="pd__info">
          <Link to="/projects" className="pd__back">← All projects</Link>
          <p className="pd__eyebrow">Case study</p>
          <h1 className="pd__title" aria-label={p.title}>
            {(() => {
              let k = 0;
              return p.title.split(" ").map((w, wi, arr) => (
                <span key={wi} style={{ display: "inline-block", whiteSpace: "nowrap", transform: "none", transition: "none" }}>
                  {w.split("").map((c) => (
                    <span key={k} style={{ "--i": k++ }} aria-hidden="true">{c}</span>
                  ))}
                  {wi < arr.length - 1 ? "\u00a0" : ""}
                </span>
              ));
            })()}
          </h1>
          <p className="pd__lead">{p.description}</p>
          {meta.length > 0 && (
            <dl className="pd__meta">
              {meta.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
            </dl>
          )}
          {pair ? (
            <div className="pd__mini">
              {objectives.length > 0 && (<div><h3>Objectives</h3><ul>{objectives.slice(0, 3).map((t, i) => (<li key={i}>{t}</li>))}</ul></div>)}
              {deliverables.length > 0 && (<div><h3>Deliverables</h3><ul>{deliverables.slice(0, 3).map((t, i) => (<li key={i}>{t}</li>))}</ul></div>)}
            </div>
          ) : null}
          {Array.isArray(p.extras) && p.extras.some((x) => x && x.title) && (
            <div className="pd__extras">
              <h3>Also part of this project</h3>
              {p.extras.filter((x) => x && x.title).map((x, i) => (
                <div className="pd__extra" key={i}>
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <div><strong>{x.title}</strong><span>{x.text}</span></div>
                </div>
              ))}
            </div>
          )}
          {has && (
          <a className="pd__cta" href={has ? p.project_url : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!has}>
              <span>{has ? "Visit live website" : "No live website"}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </a>
          )}
        </aside>
      </div>

      {!pair && (objectives.length > 0 || deliverables.length > 0) && (
        <section className="pd__more">
          {objectives.length > 0 && (
            <div>
              <Stair as="h2">Objectives<sup>({String(Math.min(4, objectives.length)).padStart(2, "0")})</sup></Stair>
              <ol>{objectives.slice(0, 4).map((t, i) => (<Stair as="li" key={i} delay={(i % 3) * 70}>{t}</Stair>))}</ol>
            </div>
          )}
          {deliverables.length > 0 && (
            <div>
              <Stair as="h2">Deliverables<sup>({String(Math.min(4, deliverables.length)).padStart(2, "0")})</sup></Stair>
              <ol>{deliverables.slice(0, 4).map((t, i) => (<Stair as="li" key={i} delay={(i % 3) * 70}>{t}</Stair>))}</ol>
            </div>
          )}
        </section>
      )}

      {next && (
        <Link to={`/projects/${next.id}`} className="pd__next">
          <small>Next project →</small>
          <b>{next.title}</b>
        </Link>
      )}
      <Footer />
    </main>
    </>
  );
}
