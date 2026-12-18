import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./Footer.css";
import useSiteLinks from "../../useSiteLinks";

/* The background picture: drop your image in src/assets and name it
   footer.png (or .jpg / .jpeg / .webp / .avif) - it is picked up automatically.
   You can also pass a different one with the `bg` prop. */
let assetBg = null;
// ASSETS-BG-START
try {
  const ctx = require.context("../../assets", true, /\.(png|jpe?g|webp|avif)$/i);
  const key = ctx.keys().find((k) => /footer/i.test(k));
  if (key) {
    const m = ctx(key);
    assetBg = typeof m === "string" ? m : m.default;
  }
} catch (e) {
  /* no assets folder / no picture: the dark fallback background is used */
}
// ASSETS-BG-END

export default function Footer({
  bg = assetBg,
  contactTo = "/contact", // the page the Contact button opens
  nameEn = "Nada Aboelnaga",
  nameAr = "ندى أبوالنجا",
  role = "UI/UX Designer & creative developer",
}) {
  const CONTACT = useSiteLinks();
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  /* ---------- entrance when the footer reaches the screen ---------- */
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* ---------- background drifts slower than the page (parallax) ---------- */
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      /* -1 .. 1 while the footer crosses the screen */
      const t = (r.top + r.height / 2 - window.innerHeight / 2) / (window.innerHeight / 2 + r.height / 2);
      el.style.setProperty("--py", `${(-t * r.height * 0.07).toFixed(1)}px`);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* ---------- a soft spotlight follows the mouse (desktop) ---------- */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = { x: 0, y: 0 };
    const c = { x: 0, y: 0, ready: false };
    let raf = 0;
    let running = false;
    const tick = () => {
      if (!c.ready) {
        c.x = t.x;
        c.y = t.y;
        c.ready = true;
      }
      c.x += (t.x - c.x) * 0.12;
      c.y += (t.y - c.y) * 0.12;
      el.style.setProperty("--mx", `${c.x.toFixed(1)}px`);
      el.style.setProperty("--my", `${c.y.toFixed(1)}px`);
      if (running) raf = requestAnimationFrame(tick);
    };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      t.x = e.clientX - r.left;
      t.y = e.clientY - r.top;
      if (!running) {
        running = true;
        el.classList.add("is-lit");
        raf = requestAnimationFrame(tick);
      }
    };
    const leave = () => {
      running = false;
      c.ready = false;
      cancelAnimationFrame(raf);
      el.classList.remove("is-lit");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <footer ref={ref} className={`ft${inView ? " is-in" : ""}${bg ? "" : " ft--noimg"}`}>
      <div className="ft__bgwrap" aria-hidden="true">
        {bg && <img className="ft__bg" src={bg} alt="" draggable={false} />}
      </div>
      <div className="ft__shade" aria-hidden="true" />
      <div className="ft__spot" aria-hidden="true" />

      <h2 className="ft__title">
        <span className="ft__line" style={{ "--d": 0 }}>
          <span className="ft__g">LET&rsquo;S MAKE</span>
        </span>
        <span className="ft__line" style={{ "--d": 1 }}>
          <span className="ft__g">SOMETHING</span>
        </span>
        <span className="ft__line" style={{ "--d": 2 }}>
          <span className="ft__lime">MATTER.</span>
        </span>
      </h2>

      <div className="ft__side">
        <div className="ft__who">
          <p className="ft__ar" lang="ar" dir="rtl">
            {nameAr}
          </p>
          <p className="ft__en">{nameEn}</p>
          <p className="ft__role">{role}</p>
          <div className="ft__reach">
            <a className="ft__ico" href={CONTACT.tel} aria-label={`Call ${CONTACT.phoneShow}`} title={`Call ${CONTACT.phoneShow}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.1 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
              </svg>
            </a>
            <a className="ft__ico" href={CONTACT.whatsapp} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" title="Chat on WhatsApp">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.38A9.9 9.9 0 1 0 12.04 2zm0 1.8a8.1 8.1 0 1 1-4.2 15.03l-.3-.18-3.1.82.83-3.03-.2-.31A8.1 8.1 0 0 1 12.04 3.8zM8.7 7.6c-.2 0-.5.07-.75.35-.25.28-.98.96-.98 2.34s1 2.7 1.14 2.9c.14.18 1.96 3.1 4.84 4.2 2.4.94 2.88.75 3.4.7.52-.05 1.68-.69 1.92-1.35.24-.67.24-1.24.17-1.36-.07-.12-.26-.19-.54-.33-.28-.14-1.68-.83-1.94-.92-.26-.1-.45-.14-.64.14-.19.28-.73.92-.9 1.11-.16.19-.33.21-.61.07-.28-.14-1.2-.44-2.28-1.4-.84-.75-1.41-1.68-1.58-1.96-.16-.28-.02-.43.12-.57.13-.13.28-.33.42-.5.14-.16.19-.28.28-.47.1-.19.05-.35-.02-.5-.07-.14-.64-1.55-.88-2.12-.23-.55-.47-.48-.64-.49z" />
              </svg>
            </a>
          </div>
        </div>

        <Link className="ft__btn" to={contactTo}>
          <span className="ft__btn-txt">Contact</span>
          <svg className="ft__btn-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
    </footer>
  );
}