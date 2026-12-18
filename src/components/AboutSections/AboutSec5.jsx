import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useSiteLinks from "../../useSiteLinks";
import "./AboutSec5.css";

/*
  ABOUT — SECTION 5 (statement)
  A big centred, stacked statement. Each line rises out of a clean edge, one after the other.
  The lime half-circle at the bottom right: PRESS AND HOLD it, the lime grows until it fills the whole
  screen and then you land on the Skills page (skillsTo). Let go early and it shrinks back.
  A quick click does nothing (it only nudges the circle); the keyboard (Enter) goes straight there.
  Edit the lines, colours (tone: "sage" | "lime") and links below, or pass them as props.
  For an Arabic line set  ar: true  so the right font is used.
*/
const LINES = [
  { text: "CREATING", tone: "sage" },
  { text: "عظمة", tone: "lime", ar: true },
  { text: "SINCE", tone: "sage" },
  { text: "2023", tone: "sage" },
];

const clamp01 = (v) => Math.min(1, Math.max(0, v));

const SOCIALS = [
  {
    name: "GitHub",
    href: "https://github.com/23-101096-ux",
    d: "M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.38 7.86 10.9.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.68 1.25 3.34.95.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/nada-yasser-5a0703323/",
    d: "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z",
  },
  {
    name: "Behance",
    href: "https://www.behance.net/nadayasser70",
    d: "M22 7h-7V5h7v2zm1.73 7c-.1-2.43-1.8-4.1-4.37-4.1-2.7 0-4.36 1.72-4.36 4.6 0 2.9 1.5 4.5 4.4 4.5 2.1 0 3.6-.95 4.17-2.9h-2.2c-.2.5-.8.9-1.85.9-1.4 0-2.1-.65-2.2-2h6.4zm-6.35-1.5c.12-1.1.8-1.75 1.98-1.75 1.1 0 1.8.7 1.9 1.75h-3.88zM7.8 11.6c1.2-.5 1.85-1.4 1.85-2.8 0-2.5-1.8-3.3-4-3.3H0v13h5.9c2.4 0 4.4-1.2 4.4-3.85 0-1.75-.9-2.65-2.5-3.05zM2.7 7.7h2.3c.9 0 1.6.4 1.6 1.4s-.7 1.4-1.6 1.4H2.7V7.7zm2.6 8H2.7v-3.1h2.7c1.1 0 1.9.5 1.9 1.55s-.9 1.55-2 1.55z",
  },
];

const AR_VIEW = "60 -1270 5560 1340";
const AR_PATH = "M1772 -471Q1698 -506 1606 -588L1503 -469Q1376 -500 1323 -602Q1448 -754 1460 -766Q1532 -705 1622 -643L1745 -772Q1864 -674 1923 -631Q1819 -522 1772 -471ZM2857 -104Q2525 -2 1905 -8Q1642 -10 1372 -4Q1069 2 981 2Q836 2 672 -4Q438 -12 264 -23Q143 -41 121 -141Q98 -231 117 -272L119 -279Q125 -285 135 -289Q162 -295 233 -285Q319 -272 756 -246Q879 -238 1200 -236Q1595 -233 1632 -233Q2046 -223 2394 -244Q2605 -256 2693 -266Q2863 -287 2986 -330Q3095 -369 3162 -492Q3166 -502 3178 -502Q3193 -502 3193 -487Q3166 -360 3074 -254Q2978 -141 2857 -104ZM3538 -1094Q3531 -1057 3523 -985Q3515 -893 3513 -731Q3513 -545 3509 -471Q3501 -313 3423 -141Q3408 -109 3396 -109Q3390 -109 3384 -113Q3370 -121 3374 -150Q3390 -205 3400 -426Q3386 -604 3390 -825Q3423 -936 3505 -1100Q3525 -1112 3538 -1094ZM3703 -37Q3666 -29 3582 -14Q3564 -14 3560 -27Q3558 -45 3588 -61Q3666 -111 3744 -160Q3836 -219 3893 -270Q3953 -338 4006 -469Q4045 -580 4084 -690Q4090 -707 4111 -707Q4129 -707 4129 -690Q4133 -651 4096 -512Q4033 -270 3945 -121Q3912 -66 3836 -53Q3769 -45 3703 -37ZM4403 -1140Q4417 -1150 4428 -1133L4424 -1095Q4407 -924 4405 -680Q4403 -479 4415 -408L4419 -387Q4434 -316 4464 -276Q4496 -233 4544 -241L4547 -246L4617 -177V-70L4582 -35Q4550 -3 4541 0Q4454 -2 4399 -58Q4335 -132 4324 -317Q4316 -680 4336 -966Q4357 -1056 4403 -1140ZM4547 -253 4590 -256Q4598 -257 4620 -309Q4650 -375 4685 -504Q4723 -646 4769 -715Q4786 -740 4808 -757Q4879 -809 4955 -779Q4989 -764 5008 -727Q5015 -713 5016 -713Q5018 -713 5033 -734Q5095 -819 5200 -897L5224 -915Q5242 -898 5257 -886Q5262 -882 5262 -861V-840L5244 -823Q5226 -805 5193 -788Q5121 -751 5093 -730Q5089 -727 5099 -726Q5145 -728 5206 -736Q5266 -735 5287 -692Q5307 -631 5276 -537Q5227 -385 5037 -265Q5026 -258 5015 -251Q4901 -186 4789 -160Q4784 -159 4769 -140Q4737 -99 4701 -68Q4633 -11 4547 -6ZM4952 -580Q4944 -642 4874 -651Q4834 -650 4811 -617Q4773 -563 4732 -430L4723 -402L4680 -280Q4682 -279 4708 -291Q4857 -358 4931 -511Q4954 -557 4952 -580ZM5196 -592Q5187 -626 5141 -634Q5107 -635 5075 -611Q5047 -583 5018 -530L4927 -371Q4901 -325 4900 -322Q4899 -320 4906 -322Q5072 -357 5163 -476Q5206 -521 5196 -592ZM5289 -1154 5322 -1220Q5413 -1216 5490 -1180Q5569 -1149 5552 -1046Q5535 -977 5453 -920Q5419 -896 5380 -881Q5331 -863 5257 -819L5230 -803V-913L5242 -921Q5216 -928 5202 -943Q5198 -954 5214 -993Q5236 -1044 5289 -1154Z";

export default function AboutSec5({
  lines = LINES,
  socials: socialsProp = SOCIALS,
  id = "about-statement",
  skillsTo = "/skills", //        page you reach after holding the lime half-circle
  skillsLabel = "Hold for my skills",
  floodText = "مهارات", //       the word that appears while the page fills with lime (drawn from your Jameel Noori font)
  floodTextEn = "SKILLS", //     big English word; the Arabic sits under its right end
  holdMs = 1500, //               how long you have to hold
}) {
  const L = useSiteLinks();
  const socials = socialsProp.map((s) => ({ ...s, href: L[s.name.toLowerCase()] || s.href }));
  const ref = useRef(null);
  const goRef = useRef(null);
  const [seen, setSeen] = useState(false);
  const [holding, setHolding] = useState(false);
  const [nudge, setNudge] = useState(0);
  const navigate = useNavigate();
  const H = useRef({ raf: 0, p: 0, dir: 0, last: 0, el: null, txt: null, done: false });

  /* ---------- press & hold: lime circle grows from the half-circle until it covers the page ---------- */
  const ensureFlood = () => {
    const s = H.current;
    if (s.el) return;
    const el = document.createElement("div");
    el.className = "as5-flood";
    el.setAttribute("aria-hidden", "true");
    const txt = document.createElement("span");
    // "مهاراتي" drawn as a shape from Jamil-nory.ttf, so it looks the same on every device
    txt.innerHTML =
      '<b>'+floodTextEn+'</b>' +
      '<svg viewBox="'+AR_VIEW+'" role="img" aria-label="'+floodText+'"><path d="'+AR_PATH+'"/></svg>';
    el.appendChild(txt);
    document.body.appendChild(el);
    s.el = el;
    s.txt = txt;
  };
  const removeFlood = () => {
    const s = H.current;
    if (s.el) s.el.remove();
    s.el = null;
    s.txt = null;
  };
  const paint = () => {
    const s = H.current;
    const half = goRef.current && goRef.current.querySelector(".as5__half");
    if (!s.el || !half) return;
    const r = half.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const maxR = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy)) + 4;
    const radius = maxR * Math.pow(s.p, 2.1);
    s.el.style.visibility = s.p > 0 ? "visible" : "hidden";
    s.el.style.clipPath = `circle(${radius.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
    s.txt.style.opacity = clamp01((s.p - 0.55) / 0.3);
    s.txt.style.transform = `scale(${(0.9 + 0.1 * clamp01((s.p - 0.55) / 0.45)).toFixed(3)})`;
  };
  const finish = () => {
    const s = H.current;
    s.done = true;
    cancelAnimationFrame(s.raf);
    navigate(skillsTo);
    window.scrollTo(0, 0);
    /* the lime stays for a moment over the new page, then fades away */
    const el = s.el;
    s.el = null;
    s.txt = null;
    if (el) {
      el.style.clipPath = "circle(150% at 50% 50%)";
      setTimeout(() => {
        el.style.transition = "opacity 0.8s ease";
        el.style.opacity = "0";
      }, 350);
      setTimeout(() => el.remove(), 1300);
    }
  };
  const tick = (now) => {
    const s = H.current;
    const dt = Math.min(0.05, (now - s.last) / 1000 || 0.016);
    s.last = now;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = (reduced ? 500 : holdMs) / 1000;
    s.p = clamp01(s.p + (s.dir > 0 ? dt / dur : -dt / 0.38));
    paint();
    if (s.p >= 1) return finish();
    if (s.dir < 0 && s.p <= 0) {
      setHolding(false);
      return removeFlood();
    }
    s.raf = requestAnimationFrame(tick);
  };
  const press = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const s = H.current;
    if (s.done) return;
    ensureFlood();
    s.dir = 1;
    s.last = performance.now();
    setHolding(true);
    goRef.current && goRef.current.setPointerCapture && goRef.current.setPointerCapture(e.pointerId);
    cancelAnimationFrame(s.raf);
    s.raf = requestAnimationFrame(tick);
  };
  const release = () => {
    const s = H.current;
    if (s.done || s.dir <= 0) return;
    s.dir = -1;
    s.last = performance.now();
    cancelAnimationFrame(s.raf);
    s.raf = requestAnimationFrame(tick);
    /* a very quick tap: give the circle a little nudge so people understand they must hold */
    if (s.p < 0.25) setNudge((n) => n + 1);
  };
  const click = (e) => {
    e.preventDefault();
    if (e.detail === 0) navigate(skillsTo); // keyboard (Enter) goes straight there
  };
  useEffect(() => () => {
    const s = H.current;
    cancelAnimationFrame(s.raf);
    if (s.el && !s.done) removeFlood();
  }, []);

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
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id={id} className={`as5 ${seen ? "is-in" : ""}`} ref={ref}>
      <h2 className="as5__text" aria-label={lines.map((l) => l.text).join(" ")}>
        {lines.map((l, i) => (
          <span className="as5__line" key={i} aria-hidden="true">
            <span
              className={`as5__word as5__word--${l.tone || "sage"} ${l.ar ? "as5__word--ar" : ""}`}
              style={{ "--i": i }}
              lang={l.ar ? "ar" : undefined}
            >
              {l.text}
            </span>
          </span>
        ))}
      </h2>

      <ul className="as5__social">
        {socials.map((s, i) => (
          <li key={s.name} style={{ "--i": i }}>
            <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.name}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={s.d} />
              </svg>
            </a>
          </li>
        ))}
      </ul>

      {/* the bobbing half-circle: hold it to dive into the Skills page */}
      <a
        href={skillsTo}
        ref={goRef}
        className={`as5__go ${holding ? "is-holding" : ""}`}
        aria-label={`${skillsLabel}. Press and hold, or press Enter.`}
        onPointerDown={press}
        onPointerUp={release}
        onPointerCancel={release}
        onClick={click}
        onContextMenu={(e) => e.preventDefault()}
        draggable="false"
      >
        <span className="as5__go-txt">{skillsLabel}</span>
        <i className="as5__half" key={nudge} aria-hidden="true" />
      </a>
    </section>
  );
}