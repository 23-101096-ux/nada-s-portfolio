import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./SideNav.css";

/*
  SIDE NAV  (the menu of the whole website, on every page)
  A bar that hides on the right edge of the screen. A small lime handle sticks out of it:
    - click the handle, or pull it to the left with the mouse / finger  →  the bar slides in
    - click the handle again, pull it back, press Esc, click outside, or open a page  →  it slides away
  To change the pages, edit PAGES below.
*/
const PAGES = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Skills", to: "/skills" },
  { label: "Projects", to: "/projects" },
  { label: "Gallery", to: "/gallery" },
  { label: "Hire me", to: "/hire" },
  { label: "FAQ", to: "/faq" },
  { label: "Privacy", to: "/privacy" },
  { label: "Contact", to: "/contact" },
];

export default function SideNav({ pages = PAGES }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [drag, setDrag] = useState(null);       // 0..1 while the handle is being pulled, otherwise null
  const [hint, setHint] = useState(false);
  const panel = useRef(null);
  const handle = useRef(null);
  const st = useRef({ x: 0, p0: 0, moved: false, w: 340 });
  const everOpened = useRef(false);

  const p = drag !== null ? drag : open ? 1 : 0;

  const close = useCallback(() => setOpen(false), []);
  useEffect(() => { close(); }, [pathname, close]);
  useEffect(() => { if (open) everOpened.current = true; }, [open]);

  // Esc closes it
  useEffect(() => {
    if (!open) return;
    const k = (e) => { if (e.key === "Escape") { close(); handle.current?.focus(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, close]);

  // a small "pull me" nudge once, a few seconds after the page opens
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = setTimeout(() => { if (!everOpened.current) setHint(true); }, 5200);
    const b = setTimeout(() => setHint(false), 7600);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);

  // pull the handle with mouse or finger
  const down = (e) => {
    st.current = { x: e.clientX, p0: open ? 1 : 0, moved: false, w: panel.current?.offsetWidth || 340 };
    handle.current.setPointerCapture?.(e.pointerId);
    setDrag(st.current.p0);
  };
  const move = (e) => {
    if (drag === null) return;
    const dx = st.current.x - e.clientX;               // pulling left = positive
    if (Math.abs(dx) > 4) st.current.moved = true;
    setDrag(Math.min(1, Math.max(0, st.current.p0 + dx / st.current.w)));
  };
  const up = () => {
    if (drag === null) return;
    const { moved, p0 } = st.current;
    if (!moved) setOpen(!open);                         // just a click
    else setOpen(drag > (p0 ? 0.65 : 0.35));            // a pull: snap open or closed
    setDrag(null);
  };

  return (
    <>
      <div className="sn__back" style={{ opacity: p * 0.7, pointerEvents: open ? "auto" : "none" }} onClick={close} aria-hidden="true" />
      <aside
        id="side-nav"
        ref={panel}
        className={`sn ${p > 0.02 ? "is-peek" : ""} ${open ? "is-open" : ""} ${drag !== null ? "is-drag" : ""} ${hint ? "is-hint" : ""}`}
        style={{ "--p": p }}
        aria-label="Main menu"
      >
        <button
          ref={handle}
          type="button"
          className="sn__handle"
          aria-expanded={open}
          aria-controls="side-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={() => setDrag(null)}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(!open); } }}
        >
          <i /><i /><i />
        </button>

        <div className="sn__inner">
          <p className="sn__eyebrow">Menu</p>
          <nav className="sn__list">
            {pages.map((pg, i) => (
              <Link key={pg.to} to={pg.to} style={{ "--i": i }} className={`sn__link ${pathname === pg.to ? "is-active" : ""}`} tabIndex={open ? 0 : -1}>
                <span className="sn__no">{String(i + 1).padStart(2, "0")}</span>
                <span className="sn__txt">{pg.label}</span>
                <span className="sn__dot" aria-hidden="true" />
              </Link>
            ))}
          </nav>
          <div className="sn__foot">
            <span>ATELIER N · Cairo</span>
            <Link to="/privacy" tabIndex={open ? 0 : -1}>Privacy</Link>
          </div>
        </div>
      </aside>
    </>
  );
}
