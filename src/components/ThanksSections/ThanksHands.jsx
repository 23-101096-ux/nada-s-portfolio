import { useEffect, useRef } from "react";
import handshake from "../../assets/handshake.webp";
import "./ThanksHands.css";

/*
  A REAL HANDSHAKE MADE OF LIME DOTS
  The photo (src/assets/handshake.png, cut out on a transparent background) is read pixel by pixel
  and turned into thousands of dots: brighter parts of the skin get more / bigger dots, shadows and the
  gaps between fingers get fewer, and the outline is drawn sharper. So you see the real hands.
    1. The dots fly in from everywhere, the two arms slide in and meet in the middle.
    2. The clasped hands shake up and down a few times, calm down, and shake again every few seconds.
    3. Move the mouse over the dots and they scatter, then return.
  Change the look in the settings below.
*/
const W = 1000, H = 520;           // size of the drawing (the photo is cropped to the hands)
const PHOTO_H = 704, CROP_Y = 150; // the photo is 1000 x 704, we keep the part from y=150 down
const LIME = [214, 255, 50];
const IN_TIME = 2.6;               // seconds the hands take to travel from far away and meet
const SHAKE_EVERY = 6;             // seconds between handshakes
const SHAKE_SIZE = 26;             // how far the clasp moves up and down (px in the drawing)
const EDGE = 8;                    // how far from the border counts as "outline"

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function buildPoints(img, step) {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, -CROP_Y, W, PHOTO_H);
  const d = ctx.getImageData(0, 0, W, H).data;
  const A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : d[((y | 0) * W + (x | 0)) * 4 + 3]);
  const L = (x, y) => { const i = ((y | 0) * W + (x | 0)) * 4; return (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255; };
  const isEdge = (x, y) => A(x + EDGE, y) < 140 || A(x - EDGE, y) < 140 || A(x, y + EDGE) < 140 || A(x, y - EDGE) < 140;
  const out = [];
  for (let y = 1; y < H; y += step) for (let x = 1; x < W; x += step) {
    const jx = x + (Math.random() - 0.5) * step, jy = y + (Math.random() - 0.5) * step;
    if (A(jx, jy) < 140) continue;
    const l = clamp((L(jx, jy) - 0.12) / 0.6);          // 0 = shadow, 1 = highlight
    const fade = clamp(Math.min(jx, W - jx) / (W * 0.14));   // the arms fade out at the two ends
    if (Math.random() > (0.3 + 0.7 * l) * fade) continue;   // fewer dots in the shadows
    out.push({ hx: jx, hy: jy, a: 0.35 + 0.6 * l, s: 1.3 + 1.9 * l, edge: false });
  }
  const es = Math.max(3, Math.round(step * 0.5));
  for (let y = 1; y < H; y += es) for (let x = 1; x < W; x += es) {
    const jx = x + (Math.random() - 0.5) * es, jy = y + (Math.random() - 0.5) * es;
    if (A(jx, jy) >= 140 && jx > W * 0.03 && jx < W * 0.97 && isEdge(jx, jy) && Math.random() < clamp(Math.min(jx, W - jx) / (W * 0.14))) out.push({ hx: jx, hy: jy, a: 0.85, s: 2.2 + Math.random() * 1.2, edge: true });
  }
  return out;
}

export default function ThanksHands() {
  const wrap = useRef(null);
  const cv = useRef(null);

  useEffect(() => {
    const canvas = cv.current, box = wrap.current;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 700;
    let raf = 0, dead = false, scale = 1;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = box.getBoundingClientRect();
      canvas.width = r.width * dpr; canvas.height = r.height * dpr;
      scale = (r.width * dpr) / W;
    };
    const move = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * W; mouse.y = ((e.clientY - r.top) / r.height) * H;
    };
    const leave = () => { mouse.x = mouse.y = -9999; };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerleave", leave);

    const img = new Image();
    img.onload = () => {
      if (dead) return;
      const pts = buildPoints(img, small ? 7 : 5).map((p) => ({
        ...p, x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0,
        k: 0.035 + Math.random() * 0.05, ph: Math.random() * 6.28,
      }));
      const t0 = performance.now();
      const cx = W / 2;
      const loop = (now) => {
        const t = reduced ? 99 : (now - t0) / 1000;
        const arrive = easeOut(Math.min(t / IN_TIME, 1));
        const far = (1 - arrive) * W * 0.95;       // how far apart the arms still are
        const sc = 0.45 + 0.55 * arrive;           // they look small and far, then grow as they come close
        const cy = H / 2;
        const ts = t - IN_TIME;
        let swing = 0;
        if (ts > 0 && !reduced) { const c = ts % SHAKE_EVERY; swing = Math.sin(c * 10) * Math.exp(-c * 1.3) * SHAKE_SIZE; }

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);

        for (const p of pts) {
          const w = (p.hx - cx) / (W * 0.5);                       // -1 (left end) … 1 (right end)
          const bump = Math.max(0, 1 - Math.pow(Math.abs(w), 1.5)); // 1 in the clasp, 0 at the arm ends
          const tx = cx + (p.hx - cx + (w < 0 ? -1 : 1) * far) * sc;
          const ty = cy + (p.hy - cy) * sc + swing * bump;
          p.vx += (tx - p.x) * p.k; p.vy += (ty - p.y) * p.k;
          const mx = p.x - mouse.x, my = p.y - mouse.y, md = Math.hypot(mx, my);
          if (md < 80) { const f = (1 - md / 80) * 5; p.vx += (mx / (md || 1)) * f; p.vy += (my / (md || 1)) * f; }
          p.vx *= 0.8; p.vy *= 0.8; p.x += p.vx; p.y += p.vy;
          const tw = 0.8 + 0.2 * Math.sin(t * 2 + p.ph);
          ctx.fillStyle = `rgba(${LIME[0]},${LIME[1]},${LIME[2]},${(p.a * tw * (0.35 + 0.65 * arrive)).toFixed(2)})`;
          const sz = p.s * (0.6 + 0.4 * arrive);
          ctx.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz);
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    };
    img.src = handshake;

    return () => { dead = true; cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", move); window.removeEventListener("pointerleave", leave); };
  }, []);

  return (
    <div className="thh" ref={wrap} role="img" aria-label="Two hands shaking">
      <canvas ref={cv} />
    </div>
  );
}
