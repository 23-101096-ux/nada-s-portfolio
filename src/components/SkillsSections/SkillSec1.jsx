import { useEffect, useRef, useState } from "react";
import "./SkillSec1.css";

/*
  SKILLS — SECTION 1  (the brain)
  The section stays pinned while you scroll. A brain made of thousands of dots sits in the back.
  Your skills are small cards that rise one by one from the bottom and stack up.
  Every card lights its own part of the brain in lime (front = UI/UX, top = front-end,
  lower middle = 3D, back = visual practice).

  >>> Edit the 4 skills below. <<<
*/
const SKILLS = [
  {
    title: "UI/UX & Product",
    lead: "I turn complex journeys into clear, expressive interfaces.",
    items: ["User research", "Wireframing", "Prototyping", "Design systems"],
    tags: ["Figma", "Adobe XD"],
    region: 0, // front of the brain
  },
  {
    title: "Front-end",
    lead: "I build what I design, so the details survive the handoff.",
    items: ["HTML & CSS", "React", "Motion & scroll", "Supabase"],
    tags: ["React", "JavaScript", "GitHub"],
    region: 1, // top
  },
  {
    title: "3D Design",
    lead: "Form, light and material, built from scratch in Blender.",
    items: ["Modelling", "Materials", "Lighting", "Rendering"],
    tags: ["Blender"],
    region: 2, // lower middle
  },
  {
    title: "Visual Practice",
    lead: "Graphic, motion and illustration work that gives a brand its voice.",
    items: ["Branding", "Typography", "Illustration", "Motion graphics"],
    tags: ["Photoshop", "Illustrator", "After Effects", "Procreate"],
    region: 3, // back
  },
];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ---------- build the brain: points on a folded, brain-shaped surface ---------- */
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
// wormy "folds": a smooth field made of sines, about -1 … 1
const fold = (x, y, z) =>
  (Math.sin(10 * x + 2.6 * Math.sin(6 * y + 4 * z)) +
    Math.sin(9 * y + 2.6 * Math.sin(5 * z + 4 * x)) +
    Math.sin(11 * z + 2.6 * Math.sin(7 * x + 3 * y))) / 3;

const regionOf = (x, y) => (x > 0.38 ? 0 : x < -0.34 ? 3 : y > 0.02 ? 1 : 2);

function buildBrain(count) {
  const R = rng(7);
  const pts = []; // flat: x,y,z,region,phase
  const push = (x, y, z, reg) => pts.push(x, y, z, reg, R() * 6.283);

  const main = Math.floor(count * 0.8);
  let guard = 0;
  while (pts.length / 5 < main && guard++ < main * 40) {
    // random direction on the sphere
    const u = R() * 2 - 1, th = R() * 6.2832, s = Math.sqrt(1 - u * u);
    const dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
    let r = 1;
    // long fissure between the two halves (top)
    r *= 1 - 0.09 * Math.exp(-Math.pow(dz / 0.07, 2)) * smooth(0.1, 0.6, dy);
    // temporal lobe bulge + the groove above it
    r *= 1 + 0.16 * Math.exp(-Math.pow((dx - 0.3) / 0.42, 2)) * smooth(-0.15, -0.55, dy);
    r *= 1 - 0.06 * Math.exp(-Math.pow((dy + 0.13) / 0.07, 2)) * smooth(-0.5, 0.5, dx);
    const b = dy >= 0 ? 0.74 : 0.5; // flatter underside
    let x = 1.0 * dx * r, y = b * dy * r, z = 0.64 * dz * r;
    const n = fold(x, y, z);
    const k = 1 + 0.075 * n;
    x *= k; y *= k; z *= k;
    // fewer dots inside the grooves, so the folds can be seen
    const keep = 0.14 + 0.86 * smooth(-0.5, 0.35, n);
    if (R() > keep) continue;
    push(x, y, z, regionOf(x, y));
  }
  // cerebellum: small, with fine ridges
  const cb = Math.floor(count * 0.13);
  let g2 = 0, c = 0;
  while (c < cb && g2++ < cb * 40) {
    const u = R() * 2 - 1, th = R() * 6.2832, s = Math.sqrt(1 - u * u);
    const x = -0.56 + 0.3 * s * Math.cos(th), y = -0.4 + 0.16 * u, z = 0.28 * s * Math.sin(th);
    if (Math.sin(60 * y + 2 * Math.sin(8 * z)) < 0.1) continue;
    push(x, y, z, 3); c++;
  }
  // brain stem
  const st = Math.floor(count * 0.04);
  for (let i = 0; i < st; i++) {
    const t = R(), a = R() * 6.2832;
    push(-0.12 + 0.1 * t + 0.07 * Math.cos(a), -0.4 - 0.42 * t, 0.07 * Math.sin(a), 2);
  }
  return new Float32Array(pts);
}

export default function SkillSec1({
  eyebrow = "Skills",
  title = ["WHAT I BRING", "TO EVERY", "PROJECT"],
  sub = "Creativity is not a profession. It is my identity.",
  skills = SKILLS,
}) {
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const cardRefs = useRef([]);
  const prog = useRef(0);
  const act = useRef(-1);
  const mouse = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [active, setActive] = useState(-1);
  const [still, setStill] = useState(false); // reduced motion: no pinning
  const N = skills.length;

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  /* ---------- scroll → cards ---------- */
  useEffect(() => {
    if (still) return;
    const wrap = wrapRef.current;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = wrap.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? clamp(-rect.top / total) : 0;
      prog.current = p;
      const H = stageRef.current ? stageRef.current.clientHeight : window.innerHeight;
      const s = clamp((p - 0.03) / 0.87) * N; // 0 … N
      const e = skills.map((_, i) => easeOut(clamp(s - i)));
      let a = -1;
      e.forEach((v, i) => { if (v > 0.45) a = i; });
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        let d = 0;
        for (let j = i + 1; j < N; j++) d += e[j];
        const ty = (1 - e[i]) * H * 0.95 - d * 20;
        el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${(1 - d * 0.045).toFixed(3)})`;
        el.style.opacity = e[i] < 0.01 ? "0" : String(clamp(1 - (d - 2.2) / 0.8).toFixed(2));
        el.style.setProperty("--d", d.toFixed(2));
      });
      if (a !== act.current) { act.current = a; setActive(a); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [N, skills, still]);

  /* ---------- the dots ---------- */
  useEffect(() => {
    const cv = canvasRef.current, stage = stageRef.current;
    if (!cv || !stage) return;
    const ctx = cv.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1, brain = null, dust = null;
    let raf = 0, visible = true, t0 = performance.now();
    const hi = new Float32Array(4); // how lit each part is (0–1)

    const build = () => {
      const r = stage.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + "px"; cv.style.height = H + "px";
      brain = buildBrain(W < 700 ? 4200 : 8000);
      const R = rng(21), d = [];
      for (let i = 0; i < (W < 700 ? 90 : 220); i++) d.push((R() * 2 - 1) * 1.7, (R() * 2 - 1) * 1.1, (R() * 2 - 1) * 0.8, R() * 6.283, 0.2 + R() * 0.8);
      dust = new Float32Array(d);
    };
    build();
    const ro = new ResizeObserver(() => { build(); if (reduced) frame(performance.now()); });
    ro.observe(stage);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !reduced) raf = requestAnimationFrame(frame);
    }, { threshold: 0 });
    io.observe(stage);

    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      mouse.current.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      mouse.current.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    stage.addEventListener("pointermove", onMove);

    function frame(now) {
      raf = 0;
      if (!visible && !reduced) return;
      const t = (now - t0) / 1000;
      const m = mouse.current;
      m.x += (m.tx - m.x) * 0.05; m.y += (m.ty - m.y) * 0.05;
      const p = prog.current;
      const phone = W < 700;

      // which part is lit
      const a = act.current;
      const want = a >= 0 ? skills[a].region : -1;
      for (let i = 0; i < 4; i++) hi[i] += ((i === want ? 1 : 0) - hi[i]) * 0.08;

      // where the brain lives and how big it is
      const cx = phone ? W * 0.5 : W * 0.62;
      const cy = phone ? H * 0.24 : H * 0.36;
      const size = phone ? Math.min(W * 0.4, H * 0.2) : Math.min(W * 0.24, H * 0.4);
      const yaw = 0.32 * Math.sin(t * 0.22) + m.x * 0.3 + p * 1.1 - 0.2;
      const pitch = 0.08 + m.y * 0.14 + 0.05 * Math.sin(t * 0.17);
      const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const n = brain.length / 5;
      const px = Math.max(1, size / 260); // dot size grows with the brain
      // pass 1: white dots (dimmer where a lime part is lit)
      ctx.fillStyle = "#ecece6";
      for (let i = 0; i < n; i++) {
        const o = i * 5;
        const x = brain[o], y = brain[o + 1], z = brain[o + 2];
        const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
        const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
        const sc = 1 / (1 - z2 * 0.28);
        const reg = brain[o + 3] | 0;
        const lit = hi[reg];
        const tw = 0.75 + 0.25 * Math.sin(t * 1.6 + brain[o + 4]);
        const alpha = clamp(0.18 + 0.5 * (0.5 - z2 * 0.5)) * tw * (1 - lit * 0.75);
        if (alpha < 0.03) continue;
        ctx.globalAlpha = alpha;
        const s = px * (0.9 + 0.7 * sc);
        ctx.fillRect(cx + x1 * size * sc, cy - y2 * size * sc, s, s);
      }
      // pass 2: lime dots of the lit part
      ctx.fillStyle = "#d6ff32";
      for (let i = 0; i < n; i++) {
        const o = i * 5;
        const reg = brain[o + 3] | 0;
        const lit = hi[reg];
        if (lit < 0.03) continue;
        const x = brain[o], y = brain[o + 1], z = brain[o + 2];
        const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
        const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
        const sc = 1 / (1 - z2 * 0.28);
        const pulse = 0.65 + 0.35 * Math.sin(t * 3 + brain[o + 4]);
        ctx.globalAlpha = clamp(lit * (0.35 + 0.55 * (0.5 - z2 * 0.5)) * pulse);
        const s = px * (1.2 + 1.0 * sc);
        ctx.fillRect(cx + x1 * size * sc, cy - y2 * size * sc, s, s);
      }
      // floating dust that drifts away on the right, like sparks
      ctx.fillStyle = "#ecece6";
      for (let i = 0; i < dust.length; i += 5) {
        const ph = dust[i + 3], sp2 = dust[i + 4];
        const life = (t * 0.05 * sp2 + ph) % 1;
        const x = dust[i] + life * 0.9, y = dust[i + 1] - life * 0.25;
        ctx.globalAlpha = Math.sin(life * Math.PI) * 0.35;
        ctx.fillRect(cx + (x * cyw + dust[i + 2] * syw) * size, cy - y * size, px, px);
      }
      ctx.globalAlpha = 1;
      if (!reduced) raf = requestAnimationFrame(frame);
    }
    if (reduced) frame(performance.now()); else raf = requestAnimationFrame(frame);

    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); stage.removeEventListener("pointermove", onMove); };
  }, [skills]);

  const num = (i) => String(i + 1).padStart(2, "0");

  return (
    <section
      className={`sk1 ${still ? "is-still" : ""}`}
      ref={wrapRef}
      style={still ? undefined : { height: `${(N + 1) * 100}vh` }}
    >
      <div className="sk1__stage" ref={stageRef}>
        <canvas className="sk1__canvas" ref={canvasRef} aria-hidden="true" />

        <div className="sk1__head">
          <p className="sk1__eyebrow">{eyebrow}</p>
          <h2 className="sk1__title" aria-label={title.join(" ")}>
            {title.map((l) => <span key={l}>{l}</span>)}
          </h2>
          <p className="sk1__sub">{sub}</p>
          <p className="sk1__count" aria-hidden="true">
            <b>{String(Math.max(active, -1) + 1).padStart(2, "0")}</b> / {String(N).padStart(2, "0")}
          </p>
        </div>

        <div className="sk1__cards">
          {skills.map((s, i) => (
            <article className="sk1__card" key={s.title} ref={(el) => (cardRefs.current[i] = el)} style={{ zIndex: i + 1 }}>
              <header className="sk1__cardhead">
                <span className="sk1__no">{num(i)}</span>
                <h3 className="sk1__name">{s.title}</h3>
              </header>
              <p className="sk1__lead">{s.lead}</p>
              <ul className="sk1__items">
                {s.items.map((t) => <li key={t}>{t}</li>)}
              </ul>
              <ul className="sk1__tags">
                {s.tags.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </article>
          ))}
        </div>

        <p className="sk1__hint" aria-hidden="true">Scroll</p>
      </div>
    </section>
  );
}
