import { useEffect, useRef, useState } from "react";
import { supabase } from "../../supabaseClient";
import { LAND } from "./GlobeData";
import "./Contact.css";
import useSiteLinks from "../../useSiteLinks";

/*
  CONTACT PAGE
  - "LET'S TALK": the letters get bolder the closer your mouse is (variable font weight).
    On phones / without a mouse they ripple slowly by themselves.
  - The form saves to Supabase, table  contact_messages  (name, email, subject, message, status).
    Anyone can send, only you can read them (RLS policies are already set in Supabase).
  - The globe is drawn with code (no image needed): it sways gently around Cairo, you can drag it to turn it,
    the lime marker is Cairo, and a pulse leaves from Cairo when a message is sent.
*/

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const RAD = Math.PI / 180;

/* ====================================================== proximity title */
function ProximityTitle({ text = "LET’S TALK", min = 330, max = 700, radius = 260 }) {
  const wrap = useRef(null);
  const letters = useRef([]);

  useEffect(() => {
    const root = wrap.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -9999, y: -9999, active: false };
    const cur = letters.current.map(() => min);
    let raf = 0;
    let visible = true;
    let last = 0;

    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      const rootRect = root.getBoundingClientRect();
      const R = Math.max(140, Math.min(radius, rootRect.width * 0.32));
      letters.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        let target;
        if (mouse.active) {
          const dx = mouse.x - (r.left + r.width / 2);
          const dy = mouse.y - (r.top + r.height / 2);
          const k = Math.exp(-((dx * dx + dy * dy) / (2 * (R * 0.55) ** 2)));
          target = min + (max - min) * k;
        } else {
          /* idle: a slow wave runs through the word */
          const w = 0.5 + 0.5 * Math.sin(t / 900 - i * 0.7);
          target = min + (max - min) * 0.7 * w;
        }
        cur[i] += (target - cur[i]) * Math.min(1, dt * 9);
        el.style.fontVariationSettings = `"wght" ${cur[i].toFixed(0)}`;
      });
    };

    const move = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const leave = () => (mouse.active = false);
    const up = (e) => e.pointerType !== "mouse" && leave();

    if (!reduced) {
      raf = requestAnimationFrame(tick);
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerleave", leave);
      document.addEventListener("mouseleave", leave);
      /* a finger on the screen works like the mouse, and lifting it goes back to the wave */
      window.addEventListener("pointerup", up);
    } else {
      letters.current.forEach((el) => el && (el.style.fontVariationSettings = `"wght" ${max}`));
    }
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerup", up);
      document.removeEventListener("mouseleave", leave);
    };
  }, [min, max, radius]);

  let n = -1;
  return (
    <h1 className="ct__title" ref={wrap} aria-label={text}>
      {text.split(" ").map((word, wi, arr) => (
        <span className="ct__word" key={wi} aria-hidden="true">
          {[...word].map((ch) => {
            n += 1;
            const i = n;
            return (
              <span className="ct__ch" key={i} ref={(el) => (letters.current[i] = el)} style={{ "--i": i }}>
                {ch}
              </span>
            );
          })}
          {wi < arr.length - 1 && <span className="ct__sp"> </span>}
        </span>
      ))}
    </h1>
  );
}

/* ====================================================== globe (canvas) */
const CAIRO = { lon: 31.2, lat: 30.0 };
const ORBITS = [
  { r: 1.2, a: 24, b: 68, speed: 0.55, phase: 0 },
  { r: 1.32, a: -38, b: 40, speed: -0.38, phase: 2 },
  { r: 1.12, a: 70, b: 18, speed: 0.7, phase: 4 },
];

function Globe({ pulseKey }) {
  const canvasRef = useRef(null);
  const state = useRef({ yaw: CAIRO.lon * RAD, vel: 0, free: 99, drag: false, lastX: 0, pulses: [], tilt: 24 * RAD });

  useEffect(() => {
    if (pulseKey) {
      state.current.pulses.push({ t: 0 });
      state.current.free = 99; // turn back so Cairo faces you
    }
  }, [pulseKey]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const S = state.current;
    let W = 0, H = 0, dpr = 1, raf = 0, last = 0, visible = true, time = 0;

    const resize = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(() => { resize(); if (reduced) draw(0); });
    ro.observe(cv);
    resize();

    /* world -> screen */
    const rot = (lon, lat, yaw, tilt) => {
      const lam = lon * RAD - yaw, phi = lat * RAD;
      const x = Math.cos(phi) * Math.sin(lam), y = Math.sin(phi), z = Math.cos(phi) * Math.cos(lam);
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      return [x, y * ct - z * st, y * st + z * ct];
    };

    const draw = (dt) => {
      time += dt;
      const R = Math.min(W, H) * 0.34;
      const cx = W / 2, cy = H / 2;
      ctx.clearRect(0, 0, W, H);

      /* sphere body + soft rim */
      const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      g.addColorStop(0, "rgba(70,70,70,0.55)");
      g.addColorStop(0.7, "rgba(18,18,18,0.9)");
      g.addColorStop(1, "rgba(0,0,0,1)");
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      const rim = ctx.createRadialGradient(cx, cy, R * 0.86, cx, cy, R * 1.08);
      rim.addColorStop(0, "rgba(214,255,50,0)");
      rim.addColorStop(0.55, "rgba(214,255,50,0.10)");
      rim.addColorStop(1, "rgba(214,255,50,0)");
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.08, 0, Math.PI * 2); ctx.fillStyle = rim; ctx.fill();

      /* orbits behind the globe */
      const orbit = (front) => {
        ORBITS.forEach((o, oi) => {
          const ca = Math.cos(o.a * RAD), sa = Math.sin(o.a * RAD);
          const cb = Math.cos(o.b * RAD), sb = Math.sin(o.b * RAD);
          const pt = (th) => {
            let x = Math.cos(th) * o.r, y = 0, z = Math.sin(th) * o.r;
            /* tilt the ring (around X then Z), then tilt like the globe */
            let y1 = y * cb - z * sb, z1 = y * sb + z * cb;
            let x2 = x * ca - y1 * sa, y2 = x * sa + y1 * ca;
            const ct = Math.cos(S.tilt), st = Math.sin(S.tilt);
            return [x2, y2 * ct - z1 * st, y2 * st + z1 * ct];
          };
          const STEPS = 90;
          ctx.lineWidth = 1;
          let prev = null;
          for (let s = 0; s <= STEPS; s++) {
            const th = (s / STEPS) * Math.PI * 2 + time * o.speed * 0.15;
            const p = pt(th);
            if (prev) {
              const isFront = (p[2] + prev[2]) / 2 > 0;
              const hidden = !isFront && Math.hypot((p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2) < 1;
              if (isFront === front && !hidden) {
                ctx.strokeStyle = `rgba(214,255,50,${front ? 0.5 : 0.22})`;
                ctx.beginPath();
                ctx.moveTo(cx + prev[0] * R, cy - prev[1] * R);
                ctx.lineTo(cx + p[0] * R, cy - p[1] * R);
                ctx.stroke();
              }
            }
            prev = p;
          }
          /* the glowing dot that travels along the ring */
          const th = time * o.speed + o.phase;
          const p = pt(th);
          const isFront = p[2] > 0;
          const hidden = !isFront && Math.hypot(p[0], p[1]) < 1;
          if (isFront === front && !hidden) {
            const x = cx + p[0] * R, y = cy - p[1] * R;
            const gg = ctx.createRadialGradient(x, y, 0, x, y, R * 0.09);
            gg.addColorStop(0, "rgba(214,255,50,0.9)");
            gg.addColorStop(1, "rgba(214,255,50,0)");
            ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, R * 0.09, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, Math.max(1.6, R * 0.012), 0, Math.PI * 2); ctx.fill();
          }
        });
      };
      orbit(false);

      /* land dots */
      const dot = Math.max(0.9, R * 0.0085);
      for (let i = 0; i < LAND.length; i += 2) {
        const p = rot(LAND[i], LAND[i + 1], S.yaw, S.tilt);
        const front = p[2] > 0;
        const a = front ? 0.35 + 0.65 * p[2] : 0.08;
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        const s = front ? dot * (0.7 + 0.5 * p[2]) : dot * 0.6;
        ctx.fillRect(cx + p[0] * R - s / 2, cy - p[1] * R - s / 2, s, s);
      }

      /* Cairo marker + pulses */
      const c = rot(CAIRO.lon, CAIRO.lat, S.yaw, S.tilt);
      if (c[2] > 0) {
        const x = cx + c[0] * R, y = cy - c[1] * R;
        const beat = 0.5 + 0.5 * Math.sin(time * 2.4);
        const gg = ctx.createRadialGradient(x, y, 0, x, y, R * (0.07 + 0.03 * beat));
        gg.addColorStop(0, "rgba(214,255,50,0.95)");
        gg.addColorStop(1, "rgba(214,255,50,0)");
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, R * (0.07 + 0.03 * beat), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#d6ff32"; ctx.beginPath(); ctx.arc(x, y, Math.max(2.2, R * 0.016), 0, Math.PI * 2); ctx.fill();
        /* label: a thin line going up from the marker, with the words on top */
        const fa = clamp((c[2] + 0.05) / 0.4); // fades out only when Cairo turns away
        if (fa > 0) {
          const fs = Math.max(11, R * 0.085);
          const small = fs * 0.62;
          const ly = y - R * 0.2;
          ctx.save();
          ctx.globalAlpha = fa;
          ctx.strokeStyle = "rgba(214,255,50,0.8)";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x, y - R * 0.03); ctx.lineTo(x, ly + fs * 0.4); ctx.stroke();
          ctx.textAlign = "center";
          ctx.textBaseline = "alphabetic";
          if ("letterSpacing" in ctx) ctx.letterSpacing = `${fs * 0.22}px`;
          ctx.font = `500 ${fs}px Jost, Arial, sans-serif`;
          ctx.fillStyle = "#d6ff32";
          ctx.fillText("CAIRO", x + (fs * 0.22) / 2, ly);
          if ("letterSpacing" in ctx) ctx.letterSpacing = `${small * 0.2}px`;
          ctx.font = `400 ${small}px Jost, Arial, sans-serif`;
          ctx.fillStyle = "rgba(255,255,255,0.85)";
          ctx.fillText("MY LOCATION", x + (small * 0.2) / 2, ly - fs * 1.15);
          ctx.restore();
        }
        S.pulses.forEach((pu) => {
          const k = clamp(pu.t / 2.2);
          ctx.strokeStyle = `rgba(214,255,50,${(1 - k) * 0.9})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(x, y, R * (0.03 + 0.6 * k), 0, Math.PI * 2); ctx.stroke();
        });
      }
      S.pulses = S.pulses.filter((p) => (p.t += dt) < 2.2);

      orbit(true);
    };

    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      if (!visible) { last = t; return; }
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      if (!S.drag) {
        if (S.free < 2.2) {
          /* just let go: keep spinning a little, then slow down */
          S.free += dt;
          S.yaw += S.vel * dt;
          S.vel *= Math.pow(0.04, dt);
        } else {
          /* idle: sway gently left and right around Cairo, so it is always in view */
          const target = CAIRO.lon * RAD + 0.5 * Math.sin(time * 0.3);
          let d = target - S.yaw;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          S.yaw += d * Math.min(1, dt * 1.6);
        }
      }
      draw(dt);
    };

    if (reduced) draw(0);
    else raf = requestAnimationFrame(tick);

    const down = (e) => { S.drag = true; S.lastX = e.clientX; cv.setPointerCapture?.(e.pointerId); cv.classList.add("is-drag"); };
    const move = (e) => {
      if (!S.drag) return;
      const dx = e.clientX - S.lastX;
      S.lastX = e.clientX;
      S.yaw -= dx * 0.006;
      S.vel = -dx * 0.006 * 60 * 0.5;
    };
    const up = () => { if (S.drag) S.free = 0; S.drag = false; cv.classList.remove("is-drag"); };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
    };
  }, []);

  return <canvas ref={canvasRef} className="ct__globe" aria-hidden="true" />;
}

/* ====================================================== Arabic "للتواصل" (Jameel Noori, as a shape) */
const AR_VIEW = "40 -1760 5520 2060";
const AR_PATH =
  "M3491.0 -1130.0Q3350.0 -977.0 3149.0 -977.0Q3032.0 -977.0 2962.0 -1024.0Q2958.0 -1026.0 2944.0 -1036.0Q2682.0 -887.0 2330.0 -797.0Q2100.0 -739.0 1730.0 -727.0Q1318.0 -713.0 1136.0 -860.0Q1134.0 -799.0 1123.0 -705.0Q1089.0 -305.0 863.0 8.0Q675.0 268.0 394.0 264.0Q304.0 262.0 224.0 200.5Q144.0 139.0 116.0 53.0Q83.0 -41.0 83.0 -154.0Q83.0 -365.0 202.0 -664.0Q208.0 -678.0 224.0 -688.0Q245.0 -694.0 247.0 -676.0Q224.0 -580.0 202.0 -483.0Q175.0 -369.0 175.0 -289.0Q175.0 -94.0 296.0 -29.0Q376.0 12.0 470.0 12.0Q654.0 12.0 810.0 -123.0Q1037.0 -322.0 1037.0 -680.0V-784.0L1025.0 -1247.0Q1023.0 -1346.0 1023.0 -1389.0Q1027.0 -1468.0 1041.0 -1524.0Q1086.0 -1645.0 1129.0 -1714.0Q1136.0 -1718.0 1140.0 -1718.0Q1160.0 -1718.0 1156.0 -1671.0Q1123.0 -1495.0 1134.0 -1196.0Q1162.0 -1079.0 1228.0 -1053.0Q1383.0 -958.0 1730.0 -954.0Q2029.0 -952.0 2305.0 -991.0Q2491.0 -1018.0 2643.0 -1063.0Q2768.0 -1100.0 2782.0 -1104.0Q2872.0 -1135.0 2911.0 -1167.0Q2938.0 -1190.0 2993.0 -1274.0Q3008.0 -1278.0 3035.5 -1261.5Q3063.0 -1245.0 3069.0 -1243.0Q3122.0 -1217.0 3149.0 -1223.0Q3184.0 -1251.0 3300.0 -1395.0Q3393.0 -1503.0 3474.0 -1534.0Q3563.0 -1554.0 3612.0 -1513.0Q3644.0 -1485.0 3644.0 -1430.0Q3644.0 -1403.0 3636.0 -1376.0Q3601.0 -1251.0 3491.0 -1130.0ZM3427.0 -1411.0Q3376.0 -1384.0 3280.0 -1274.0Q3253.0 -1243.0 3223.0 -1214.0Q3249.0 -1212.0 3276.0 -1212.0Q3423.0 -1212.0 3524.0 -1300.0Q3556.0 -1331.0 3556.0 -1366.0Q3556.0 -1378.0 3552.0 -1391.0Q3536.0 -1425.0 3489.0 -1425.0Q3458.0 -1425.0 3427.0 -1411.0ZM3931.0 -1094.0Q3924.0 -1057.0 3916.0 -985.0Q3908.0 -893.0 3906.0 -731.0Q3906.0 -545.0 3902.0 -471.0Q3894.0 -313.0 3816.0 -141.0Q3801.0 -109.0 3789.0 -109.0Q3783.0 -109.0 3777.0 -113.0Q3763.0 -121.0 3767.0 -150.0Q3783.0 -205.0 3793.0 -426.0Q3779.0 -604.0 3783.0 -825.0Q3816.0 -936.0 3898.0 -1100.0Q3918.0 -1112.0 3931.0 -1094.0ZM4967.0 -1126.0Q4901.0 -1034.0 4842.0 -977.0Q4834.0 -973.0 4823.0 -973.0Q4813.0 -973.0 4760.0 -1001.0Q4717.0 -1032.0 4664.0 -1094.0H4658.0Q4619.0 -1042.0 4555.0 -975.0Q4518.0 -975.0 4457.0 -1022.0Q4426.0 -1044.0 4383.0 -1096.0V-1104.0Q4418.0 -1147.0 4518.0 -1264.0H4531.0Q4588.0 -1208.0 4686.0 -1141.0H4701.0L4793.0 -1257.0Q4803.0 -1268.0 4813.0 -1257.0Q4852.0 -1225.0 4967.0 -1141.0ZM5510.0 -1485.0Q5508.0 -1321.0 5499.0 -1014.0Q5497.0 -969.0 5495.0 -922.0Q5483.0 -770.0 5411.0 -588.0Q5325.0 -371.0 5206.0 -385.0Q5139.0 -393.0 5108.0 -465.0Q5098.0 -489.0 5071.0 -592.0H5067.0Q5049.0 -532.0 4987.5 -476.0Q4926.0 -420.0 4869.0 -422.0Q4840.0 -424.0 4764.0 -471.0Q4756.0 -473.0 4748.0 -469.0Q4627.0 -352.0 4529.0 -334.0Q4520.0 -287.0 4500.0 -225.0Q4486.0 -178.0 4461.0 -127.0Q4432.0 -63.0 4408.5 -35.5Q4385.0 -8.0 4070.0 49.0Q4051.0 49.0 4049.0 37.0Q4043.0 18.0 4078.0 0.0Q4162.0 -41.0 4375.0 -156.0Q4447.0 -195.0 4447.0 -242.0Q4449.0 -297.0 4418.0 -313.0Q4330.0 -313.0 4330.0 -313.0Q4273.0 -324.0 4266.0 -377.0Q4260.0 -424.0 4287.0 -500.0Q4303.0 -553.0 4324.0 -621.0Q4346.0 -676.0 4395.0 -682.0Q4449.0 -688.0 4492.0 -621.0Q4529.0 -561.0 4531.0 -459.0Q4613.0 -451.0 4703.0 -514.0Q4787.0 -573.0 4813.0 -573.0Q4823.0 -573.0 4836.0 -569.0Q4840.0 -569.0 4877.0 -547.0Q4905.0 -524.0 4922.0 -524.0Q4955.0 -524.0 4985.0 -561.0Q5008.0 -590.0 5020.0 -635.0Q5053.0 -752.0 5055.0 -944.0Q5059.0 -1159.0 5057.0 -1223.0Q5057.0 -1268.0 5088.0 -1333.0Q5122.0 -1411.0 5129.0 -1438.0Q5131.0 -1446.0 5143.0 -1446.0Q5155.0 -1448.0 5157.0 -1438.0Q5157.0 -1405.0 5151.0 -1350.0Q5145.0 -1288.0 5145.0 -1264.0Q5133.0 -973.0 5135.0 -915.0Q5135.0 -823.0 5155.0 -741.0Q5180.0 -637.0 5278.0 -627.0Q5333.0 -623.0 5374.0 -688.0Q5397.0 -725.0 5403.0 -807.0Q5405.0 -856.0 5405.0 -909.0Q5405.0 -1260.0 5407.0 -1284.0Q5407.0 -1294.0 5424.0 -1331.0Q5440.0 -1376.0 5473.0 -1464.0Q5479.0 -1483.0 5487.0 -1489.0Q5495.0 -1495.0 5503.0 -1489.0Q5510.0 -1489.0 5510.0 -1485.0Z";

/* ====================================================== page */
const FIELDS = [
  { name: "name", label: "Your name", ph: "Your Name", type: "text", auto: "name" },
  { name: "email", label: "Email", ph: "Your Email", type: "email", auto: "email" },
  { name: "subject", label: "Subject", ph: "Project / subject / collaboration", type: "text", auto: "off" },
  { name: "message", label: "Message", ph: "Your Message", type: "textarea" },
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Contact({ email: emailProp = "yassernada46@gmail.com", arabic = "للتواصل" }) {
  const CONTACT = useSiteLinks();
  const email = CONTACT.email || emailProp;
  const [vals, setVals] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [errs, setErrs] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [pulse, setPulse] = useState(0);
  const [seen, setSeen] = useState(false);
  const areaRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setSeen(true), 120);
    return () => clearTimeout(t);
  }, []);

  const set = (k) => (e) => {
    setVals((v) => ({ ...v, [k]: e.target.value }));
    if (errs[k]) setErrs((x) => ({ ...x, [k]: undefined }));
    if (k === "message" && areaRef.current) {
      areaRef.current.style.height = "auto";
      areaRef.current.style.height = Math.min(areaRef.current.scrollHeight, 260) + "px";
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const er = {};
    if (!vals.name.trim()) er.name = "Please tell me your name.";
    if (!EMAIL_RE.test(vals.email.trim())) er.email = "That email does not look right.";
    if (!vals.message.trim()) er.message = "Write me a few words.";
    setErrs(er);
    if (Object.keys(er).length) return;

    /* hidden field: real people never fill it, spam bots do */
    if (vals.website) { setStatus("sent"); return; }

    setStatus("sending");
    const { error } = await supabase.from("contact_messages").insert({
      name: vals.name.trim().slice(0, 120),
      email: vals.email.trim().slice(0, 200),
      subject: vals.subject.trim().slice(0, 200) || null,
      message: vals.message.trim().slice(0, 5000),
      status: "new",
    });
    if (error) {
      console.error("contact_messages insert failed:", error.message);
      setStatus("error");
      return;
    }
    setStatus("sent");
    setPulse((p) => p + 1);
    setVals({ name: "", email: "", subject: "", message: "", website: "" });
    if (areaRef.current) areaRef.current.style.height = "";
  };

  return (
    <main className={`ct ${seen ? "is-in" : ""}`}>
      <header className="ct__head">
        <ProximityTitle />
        <p className="ct__ar" role="img" aria-label={arabic} lang="ar">
          <span>
            <svg viewBox={AR_VIEW} aria-hidden="true">
              <path d={AR_PATH} />
            </svg>
          </span>
        </p>
      </header>

      <div className="ct__body">
        <form className="ct__form" onSubmit={submit} noValidate>
          {FIELDS.map((f, i) => (
            <div className={`ct__field ${errs[f.name] ? "has-err" : ""}`} key={f.name} style={{ "--i": i }}>
              <label htmlFor={`ct-${f.name}`}>
                <b>{String(i + 1).padStart(2, "0")}</b> / {f.label}
              </label>
              {f.type === "textarea" ? (
                <textarea
                  id="ct-message"
                  ref={areaRef}
                  rows={1}
                  placeholder={f.ph}
                  value={vals.message}
                  onChange={set("message")}
                  maxLength={5000}
                />
              ) : (
                <input
                  id={`ct-${f.name}`}
                  type={f.type}
                  placeholder={f.ph}
                  autoComplete={f.auto}
                  value={vals[f.name]}
                  onChange={set(f.name)}
                  maxLength={200}
                />
              )}
              {errs[f.name] && <em className="ct__err">{errs[f.name]}</em>}
            </div>
          ))}

          {/* honeypot */}
          <input className="ct__hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={vals.website} onChange={set("website")} />

          <div className="ct__send" style={{ "--i": FIELDS.length }}>
            <button type="submit" className={`ct__btn ${status === "sent" ? "is-sent" : ""}`} disabled={status === "sending"}>
              <span>{status === "sending" ? "Sending…" : status === "sent" ? "Sent ✓" : "Send message"}</span>
            </button>
            <p className="ct__note" role="status" aria-live="polite">
              {status === "sent" && "Thank you! Your message reached me, I will reply soon."}
              {status === "error" && "Something went wrong. Please try again, or write to me directly."}
              {(status === "idle" || status === "sending") && (
                <>
                  or write to <a href={`mailto:${email}`}>{email}</a>
                  {" · "}
                  <a href={CONTACT.tel}>call</a>
                  {" · "}
                  <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
                </>
              )}
            </p>
          </div>
        </form>

        <div className="ct__visual">
          <Globe pulseKey={pulse} />
        </div>
      </div>
    </main>
  );
}