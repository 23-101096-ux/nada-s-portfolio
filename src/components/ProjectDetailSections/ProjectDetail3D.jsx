import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Stair from "../FaqSections/Stair";
import Footer from "../Shared/Footer";
import "./ProjectDetail3D.css";

/*
  3D PROJECT PAGE  — used automatically when a project has  model_url  (a .glb file) in Supabase.
  - the model turns by itself, you can drag it, and scrolling flies the camera through the views
  - views / captions come from  p.stages  = [{ "title": "...", "text": "..." }, ...]  (up to 4)
*/
const ytId = (u) => {
  const m = String(u || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
};
const lines = (t) => String(t || "").split("\n").map((s) => s.replace(/^[-•\s]+/, "").trim()).filter(Boolean);
const host = (u) => { try { return new URL(u).host.replace(/^www\./, ""); } catch (e) { return u; } };
const pad = (n) => String(n).padStart(2, "0");

/* camera views: azimuth (deg), elevation (deg), distance, look-at height factor */
const VIEWS = [
  { az: 38, el: 17, d: 1.75, ty: 0.0 },
  { az: -32, el: 12, d: 1.62, ty: -0.06 },
  { az: 8, el: 58, d: 1.65, ty: -0.1 },
  { az: 122, el: 22, d: 1.7, ty: 0.0 },
];
const ease = (t) => t * t * (3 - 2 * t);

export default function ProjectDetail3D({ p, next, themeStyle, onReady }) {
  const trackRef = useRef(null);
  const hostRef = useRef(null);
  const titleRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pct, setPct] = useState(0);
  useEffect(() => { if ((ready || failed) && onReady) onReady(); }, [ready, failed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [stage, setStage] = useState(0);
  const [vid, setVid] = useState(false);

  const stages = (Array.isArray(p.stages) && p.stages.length ? p.stages : [{ title: "Overview", text: "" }]).slice(0, VIEWS.length);
  const N = stages.length;
  const parts = String(p.title).split(/\s[—–-]\s/);
  const main = parts[0];
  const sub = parts.slice(1).join(" — ");
  const objectives = lines(p.objectives);
  const deliverables = lines(p.deliverables);
  const year = p.project_date ? new Date(p.project_date).getFullYear() : null;
  const client = p.client ? p.client.split(/\s[–—-]\s/)[0] : null;
  const has = !!p.project_url;
  const id = ytId(p.video_url);

  useEffect(() => {
    let dead = false, raf = 0, cleanup = () => {};
    (async () => {
      try {
        const THREE = await import("three");
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const { MeshoptDecoder } = await import("three/examples/jsm/libs/meshopt_decoder.module.js");
        const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
        if (dead) return;
        const host = hostRef.current;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        host.appendChild(renderer.domElement);
        renderer.domElement.className = "p3__canvas";

        const scene = new THREE.Scene();
        const pm = new THREE.PMREMGenerator(renderer);
        scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
        const key = new THREE.DirectionalLight(0xfff1dd, 2.0);
        key.castShadow = true;
        key.shadow.mapSize.set(2048, 2048);
        key.shadow.bias = -0.0004;
        scene.add(key, key.target);
        const warm = new THREE.PointLight(0xffa860, 22, 30, 2);
        scene.add(warm);

        const model = new THREE.Group();
        scene.add(model);
        const loader = new GLTFLoader();
        loader.setMeshoptDecoder(MeshoptDecoder);
        const center = new THREE.Vector3();
        const size = new THREE.Vector3();
        let R = 10;
        await new Promise((res, rej) => {
          loader.load(p.model_url, (g) => {
            const T = p.theme || {};
            if (T.light3d) warm.color.set(T.light3d);
            g.scene.traverse((o) => {
              if (!o.isMesh) return;
              o.castShadow = true; o.receiveShadow = true;
              if (T.glass) {
                o.material = new THREE.MeshPhysicalMaterial({
                  color: new THREE.Color(T.glass), transmission: 1, thickness: 0.9, ior: 1.45, roughness: 0.04, metalness: 0,
                  attenuationColor: new THREE.Color(T.glassDeep || T.glass), attenuationDistance: 1.1,
                  specularIntensity: 1, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.03,
                });
                o.castShadow = false;
              }
            });
            model.add(g.scene);
            const b = new THREE.Box3().setFromObject(g.scene);
            b.getCenter(center); b.getSize(size);
            R = Math.max(size.x, size.z) * 0.5 + size.y * 0.35;
            key.position.set(center.x + size.x * 0.9, center.y + size.y * 2.2, center.z + size.z * 0.8);
            key.target.position.copy(center);
            const s = Math.max(size.x, size.z) * 0.9;
            key.shadow.camera.left = -s; key.shadow.camera.right = s; key.shadow.camera.top = s; key.shadow.camera.bottom = -s;
            key.shadow.camera.near = 0.5; key.shadow.camera.far = size.y * 6 + size.x * 2;
            key.shadow.camera.updateProjectionMatrix();
            warm.position.set(center.x, center.y + size.y * 0.35, center.z + size.z * 0.1);
            res();
          }, (e) => { if (e.total) setPct(Math.round((e.loaded / e.total) * 100)); }, rej);
        });
        if (dead) return;

        /* ---- state ---- */
        const st = { az: 0, el: 0, d: 0, ty: 0, auto: 0, drag: 0, vel: 0, down: false, lastX: 0, first: true, t: performance.now() };
        const portrait = () => host.clientWidth / host.clientHeight < 0.9;
        const resize = () => {
          const w = host.clientWidth, h = host.clientHeight;
          renderer.setSize(w, h);
          camera.aspect = w / h;
          camera.setViewOffset(w, h, 0, -h * (w / h > 0.9 ? 0.12 : 0.1), w, h);
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(host);

        const onDown = (e) => { st.down = true; st.lastX = e.clientX; st.vel = 0; try { renderer.domElement.setPointerCapture(e.pointerId); } catch (_) {} };
        const onMove = (e) => {
          if (!st.down) return;
          const dx = e.clientX - st.lastX; st.lastX = e.clientX;
          st.drag += dx * 0.0085; st.vel = dx * 0.0085;
        };
        const onUp = () => { st.down = false; };
        const el = renderer.domElement;
        el.addEventListener("pointerdown", onDown);
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerup", onUp);
        el.addEventListener("pointercancel", onUp);

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let lastStage = -1;
        const loop = () => {
          raf = requestAnimationFrame(loop);
          const now = performance.now();
          const dt = Math.min((now - st.t) / 1000, 0.05); st.t = now;
          const tr = trackRef.current;
          if (!tr) return;
          const r = tr.getBoundingClientRect();
          const total = Math.max(1, r.height - window.innerHeight);
          const prog = Math.min(1, Math.max(0, -r.top / total));
          const f = prog * (N - 1);
          const i0 = Math.min(N - 1, Math.floor(f)), i1 = Math.min(N - 1, i0 + 1);
          const k = ease(f - i0);
          const a = VIEWS[i0], b = VIEWS[i1];
          const tgt = {
            az: a.az + (b.az - a.az) * k, el: a.el + (b.el - a.el) * k,
            d: a.d + (b.d - a.d) * k, ty: a.ty + (b.ty - a.ty) * k,
          };
          if (!st.down) { st.drag += st.vel; st.vel *= 0.94; }
          if (!reduce && !st.down) st.auto += dt * 0.16;
          const az = tgt.az * Math.PI / 180 + st.drag + st.auto;
          const dist = tgt.d * R * (portrait() ? 2.5 : 1) * 1.95 * ((p.theme && p.theme.dist) || 1);
          const k2 = st.first ? 1 : 1 - Math.pow(0.0015, dt);
          st.az += (az - st.az) * k2; st.el += (tgt.el - st.el) * k2; st.d += (dist - st.d) * k2; st.ty += (tgt.ty - st.ty) * k2;
          st.first = false;
          const el = st.el * Math.PI / 180;
          const ty = center.y + st.ty * size.y;
          camera.position.set(center.x + st.d * Math.cos(el) * Math.sin(st.az), ty + st.d * Math.sin(el), center.z + st.d * Math.cos(el) * Math.cos(st.az));
          camera.lookAt(center.x, ty, center.z);
          renderer.render(scene, camera);

          const s = Math.min(N - 1, Math.round(f));
          if (s !== lastStage) { lastStage = s; setStage(s); }
          if (titleRef.current) titleRef.current.style.transform = `translate3d(${(-prog * 14).toFixed(2)}vw,0,0)`;
        };
        loop();
        setReady(true);

        cleanup = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          el.removeEventListener("pointerdown", onDown);
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerup", onUp);
          el.removeEventListener("pointercancel", onUp);
          scene.traverse((o) => {
            if (o.isMesh) {
              o.geometry && o.geometry.dispose();
              const ms = Array.isArray(o.material) ? o.material : [o.material];
              ms.forEach((m) => { if (!m) return; Object.keys(m).forEach((k) => { if (m[k] && m[k].isTexture) m[k].dispose(); }); m.dispose(); });
            }
          });
          pm.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
        };
      } catch (e) {
        if (!dead) setFailed(true);
      }
    })();
    return () => { dead = true; cleanup(); };
  }, [p.model_url, N]);

  const go = (i) => {
    const tr = trackRef.current;
    if (!tr) return;
    const total = tr.offsetHeight - window.innerHeight;
    const top = tr.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (N > 1 ? (i / (N - 1)) * total : 0), behavior: "smooth" });
  };

  return (
    <main className="p3" style={themeStyle}>
      <div className="p3__track" ref={trackRef} style={{ height: `${Math.max(2, N) * 115}vh` }}>
        <div className="p3__stage">
          <div className="p3__glow" />
          <div className="p3__title" ref={titleRef} aria-hidden="true">{main}</div>
          <div className="p3__host" ref={hostRef} />
          {failed && p.thumbnail_url && <img className="p3__fallback" src={p.thumbnail_url} alt={p.title} />}

          <div className={`p3__hud ${ready || failed ? "is-on" : ""}`}>
            <Link to="/projects" className="p3__back">← All projects</Link>

            <div className="p3__head">
              <small>Case study · 3D</small>
              <h1>{main}</h1>
              {sub && <p>{sub}</p>}
              <dl className="p3__meta">
              {year && <div><dt>Year</dt><dd>{year}</dd></div>}
              {client && <div><dt>Client</dt><dd>{client}</dd></div>}
              {p.role && <div><dt>Role</dt><dd>{p.role}</dd></div>}
              {p.tools && <div><dt>Tools</dt><dd>{p.tools}</dd></div>}
            </dl>
            </div>


            <ol className="p3__steps">
              {stages.map((s, i) => (
                <li key={i}><button type="button" className={stage === i ? "is-on" : ""} onClick={() => go(i)} aria-label={s.title}><i>{pad(i + 1)}</i><span>{s.title}</span></button></li>
              ))}
            </ol>

            <div className="p3__caption">
              {stages.map((s, i) => (
                <div key={i} className={stage === i ? "is-on" : ""}>
                  <b>{pad(i + 1)}</b><h2>{s.title}</h2><p>{s.text}</p>
                </div>
              ))}
            </div>

            <div className="p3__hint"><span /> Drag to rotate · scroll to fly around</div>
          </div>
        </div>
      </div>

      <section className="p3__info">
        <Stair as="div" className="p3__lead" duration={1200}>
          <small>About the project</small>
          <p>{p.description}</p>
          <div className="p3__links">
            <a className="p3__cta" href={has ? p.project_url : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!has}>
              {has ? `Visit ${host(p.project_url)}` : "Concept project"} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </a>
          </div>
        </Stair>

        <div className="p3__cols">
          {objectives.length > 0 && (
            <div>
              <Stair as="h3">Objectives</Stair>
              <ol>{objectives.map((t, i) => (<Stair as="li" key={i} delay={(i % 3) * 70}>{t}</Stair>))}</ol>
            </div>
          )}
          {deliverables.length > 0 && (
            <div>
              <Stair as="h3">Deliverables</Stair>
              <ol>{deliverables.map((t, i) => (<Stair as="li" key={i} delay={(i % 3) * 70}>{t}</Stair>))}</ol>
            </div>
          )}
        </div>

        {id && (
          <Stair as="div" className="p3__video" duration={1300}>
            <small>Walkthrough</small>
            {vid ? (
              <div className="p3__vbox"><iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title="walkthrough" allow="autoplay; encrypted-media; fullscreen" allowFullScreen /></div>
            ) : (
              <button type="button" className="p3__vbox" onClick={() => setVid(true)} aria-label="Play walkthrough"><img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" /><span /></button>
            )}
          </Stair>
        )}
      </section>

      {next && (
        <Link to={`/projects/${next.id}`} className="p3__next">
          <small>Next project →</small>
          <b>{next.title}</b>
        </Link>
      )}
      <Footer />
    </main>
  );
}
