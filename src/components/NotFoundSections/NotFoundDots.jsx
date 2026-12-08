import { useEffect, useRef } from "react";

/*
  The big "404" made of lime dots.
  - the dots start scattered, then fly into the shape of the numbers
  - the mouse (or finger) pushes the dots away and they spring back
  - the dots of the middle "0" shimmer a little more
  Change the dot count with STEP (bigger = fewer dots), the colour with LIME.
*/
const LIME = "214,255,50";
const TEXT = "404";

export default function NotFoundDots() {
  const box = useRef(null);
  const cv = useRef(null);

  useEffect(() => {
    const el = box.current, canvas = cv.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1, raf = 0, dots = [], zero = { x: 0, y: 0, r: 0 }, t0 = performance.now();
    const mouse = { x: -9999, y: -9999 };

    const build = async () => {
      try { await document.fonts.load('300 200px "Jost"'); } catch (e) { /* fall back to the system font */ }
      const r = el.getBoundingClientRect();
      W = Math.floor(r.width); H = Math.floor(r.height); dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // draw the text once, off screen, and read where the pixels are
      const off = document.createElement("canvas");
      off.width = W; off.height = H;
      const o = off.getContext("2d");
      let size = H * 1.25;
      const font = (s) => `300 ${s}px "Jost", "Helvetica Neue", Arial, sans-serif`;
      o.font = font(size);
      const tw = o.measureText(TEXT).width;
      if (tw > W * 1.0) { size *= W / tw; o.font = font(size); }
      o.textBaseline = "alphabetic"; o.textAlign = "left";
      const total = o.measureText(TEXT).width;
      const x0 = (W - total) / 2;
      const m = o.measureText("4"), m0 = o.measureText("40").width;
      const asc = m.actualBoundingBoxAscent;
      const base = H / 2 + asc / 2;
      o.fillStyle = "#fff";
      o.fillText(TEXT, x0, base);
      // the zero lives between these x positions
      const zx0 = x0 + m.width, zx1 = x0 + m0;
      zero = { x: (zx0 + zx1) / 2, y: base - asc / 2, r: (zx1 - zx0) / 2 };

      const img = o.getImageData(0, 0, W, H).data;
      const STEP = Math.max(1.7, Math.min(2.6, W / 470));
      const list = [];
      for (let y = 0; y < H; y += STEP) {
        for (let x = 0; x < W; x += STEP) {
          const px = Math.floor(x + (Math.random() - 0.5) * STEP), py = Math.floor(y + (Math.random() - 0.5) * STEP);
          if (px < 0 || py < 0 || px >= W || py >= H) continue;
          if (img[(py * W + px) * 4 + 3] > 140) {
            const isZero = px > zx0 && px < zx1;
            list.push({ hx: px, hy: py, x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, zero: isZero,
              a: 0.35 + Math.random() * 0.65, s: 0.8 + Math.random() * 1.1, ph: Math.random() * 6.28, d: Math.random() * 700 });
          }
        }
      }
      // the little galaxy inside the zero
      const gc = { x: zero.x - zero.r * 0.35, y: zero.y + zero.r * 0.3 };
      const galaxy = [];
      for (let i = 0; i < 0; i++) {   // the galaxy is switched off (raise 0 to bring it back)
        const rr = Math.pow(Math.random(), 1.8) * zero.r * 0.55;
        const an = Math.random() * 6.28;
        galaxy.push({ gc, rr, an, w: 0.35 / (0.25 + rr / (zero.r * 0.55)), tilt: -0.5, a: 0.3 + Math.random() * 0.7, s: 0.5 + Math.random() * 1, x: gc.x, y: gc.y });
      }
      dots = { list, galaxy };
      if (reduce) { frame(performance.now(), true); }
    };

    const frame = (now, still) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      const L = dots.list || [];
            for (let i = 0; i < L.length; i++) {
        const d = L[i];
        let tx = d.hx, ty = d.hy;
        if (d.zero) {   // the dots of the zero shimmer in small orbits, a little more than the 4s
          const o = zero.r * (0.028 + (d.ph % 2) * 0.014);
          tx += Math.cos(t * 1.1 + d.ph * 3) * o; ty += Math.sin(t * 1.1 + d.ph * 3) * o;
        } else {
          tx += Math.sin(t * 0.8 + d.ph) * 0.8; ty += Math.cos(t * 0.7 + d.ph) * 0.8;
        }
        if (still) { d.x = d.hx; d.y = d.hy; }
        else if ((now - t0) > d.d) {
          d.vx += (tx - d.x) * 0.035; d.vy += (ty - d.y) * 0.035;
          const mx = d.x - mouse.x, my = d.y - mouse.y, md = Math.hypot(mx, my);
          if (md < 90 && md > 0.1) { const f = (1 - md / 90) * 3.2; d.vx += (mx / md) * f; d.vy += (my / md) * f; }
          d.vx *= 0.86; d.vy *= 0.86; d.x += d.vx; d.y += d.vy;
        }
        const tw = 0.75 + 0.25 * Math.sin(t * 1.6 + d.ph);
        ctx.fillStyle = `rgba(${LIME},${(d.a * tw * 0.9).toFixed(3)})`;
        ctx.fillRect(d.x, d.y, d.s, d.s);
      }
      // galaxy
      const G = dots.galaxy || [];
      for (let i = 0; i < G.length; i++) {
        const g = G[i];
        const an = g.an + (still ? 0 : t * g.w);
        const gx = g.gc.x + Math.cos(an) * g.rr, gy = g.gc.y + Math.sin(an) * g.rr * 0.35;
        const c = Math.cos(g.tilt), s = Math.sin(g.tilt);
        const x = g.gc.x + (gx - g.gc.x) * c - (gy - g.gc.y) * s, y = g.gc.y + (gx - g.gc.x) * s + (gy - g.gc.y) * c;
        const fade = Math.min(1, (now - t0) / 1800);
        ctx.fillStyle = `rgba(${LIME},${(g.a * fade * (0.5 + (1 - g.rr / (zero.r * 0.55)) * 0.5)).toFixed(3)})`;
        ctx.fillRect(x, y, g.s, g.s);
      }
      if (!still) raf = requestAnimationFrame(frame);
    };

    const move = (e) => {
      const r = el.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      mouse.x = p.clientX - r.left; mouse.y = p.clientY - r.top;
    };
    const leave = () => { mouse.x = mouse.y = -9999; };

    let alive = true;
    build().then(() => { if (alive && !reduce) raf = requestAnimationFrame(frame); });
    window.addEventListener("pointermove", move);
    window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("pointerleave", leave);
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { cancelAnimationFrame(raf); t0 = performance.now(); build().then(() => { if (alive && !reduce) raf = requestAnimationFrame(frame); }); }, 200); };
    window.addEventListener("resize", onResize);
    return () => { alive = false; cancelAnimationFrame(raf); clearTimeout(rt); window.removeEventListener("pointermove", move); window.removeEventListener("touchmove", move); window.removeEventListener("pointerleave", leave); window.removeEventListener("resize", onResize); };
  }, []);

  return (
    <div className="nf__dots" ref={box} role="img" aria-label="404">
      <canvas ref={cv} />
    </div>
  );
}
