import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../supabaseClient";
import useInView from "../Shared/useInView";
import { NAME_VIEW, NAME_PATH } from "./arabic";
import "./HireForm.css";

/*
  The brief form. It saves to Supabase, table  contact_messages:
    name, email, service ("What do you need"), timeline ("When do you need it"), message ("Tell me more"),
    subject = "Hire request", status = "new".
  Anyone can send, only you can read them (RLS is already set).
*/
const SERVICES = ["Landing page", "Full website", "App / product UI", "Branding", "3D illustration"];
const TIMES = ["Under 2 weeks", "1 month", "Flexible"];

export default function HireForm({ service, setService }) {
  const navigate = useNavigate();
  const [ref, inView] = useInView({ threshold: 0.1 });
  const [v, setV] = useState({ name: "", email: "", timeline: "", message: "", website: "" });
  const [errs, setErrs] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    const er = {};
    if (!v.name.trim()) er.name = "Tell me your name";
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) er.email = "That email doesn’t look right";
    if (!v.message.trim()) er.message = "Tell me a little about the project";
    setErrs(er);
    if (Object.keys(er).length) return;
    if (v.website) { navigate("/thanks"); return; } // hidden field: only bots fill it

    setStatus("sending");
    const { error } = await supabase.from("contact_messages").insert({
      name: v.name.trim().slice(0, 120),
      email: v.email.trim().slice(0, 200),
      service: service.trim().slice(0, 200) || null,
      timeline: v.timeline.trim().slice(0, 200) || null,
      subject: "Hire request",
      message: v.message.trim().slice(0, 5000),
      status: "new",
    });
    if (error) { console.error("contact_messages insert failed:", error.message); setStatus("error"); return; }
    setStatus("sent");
    navigate("/thanks"); // the thank-you page with the two hands
  }

  return (
    <section id="hire-form" className={`hfm ${inView ? "is-in" : ""}`} ref={ref}>
      <svg className="hfm__ghost" viewBox={NAME_VIEW} aria-hidden="true"><path d={NAME_PATH} fill="currentColor" /></svg>
      <h2 className="hire-h2 hr">Tell me about your project</h2>

      {status === "sent" ? (
        <div className="hfm__done" role="status">
          <h3>Got it. Thank you!</h3>
          <p>Your brief is with me. I’ll reply within 2 days.</p>
        </div>
      ) : (
        <form className="hfm__form" onSubmit={submit} noValidate>
          <label className="hfm__f hr" style={{ "--i": 1 }}>
            <span>01 / Your name</span>
            <input value={v.name} onChange={set("name")} placeholder="Your name" autoComplete="name" maxLength={120} />
            {errs.name && <em>{errs.name}</em>}
          </label>
          <label className="hfm__f hr" style={{ "--i": 2 }}>
            <span>02 / Email</span>
            <input type="email" value={v.email} onChange={set("email")} placeholder="Your email" autoComplete="email" maxLength={200} />
            {errs.email && <em>{errs.email}</em>}
          </label>

          <div className="hfm__f hr" style={{ "--i": 3 }}>
            <span>03 / What do you need</span>
            <input value={service} onChange={(e) => setService(e.target.value)} placeholder="Landing page, full website, app UI…" maxLength={200} aria-label="What do you need" />
            <div className="hfm__chips">
              {SERVICES.map((s) => <button type="button" key={s} className={service === s ? "is-on" : ""} onClick={() => setService(s)}>{s}</button>)}
            </div>
          </div>
          <div className="hfm__f hr" style={{ "--i": 4 }}>
            <span>04 / When do you need it</span>
            <input value={v.timeline} onChange={set("timeline")} placeholder="Under 2 weeks, 1 month, flexible" maxLength={200} aria-label="When do you need it" />
            <div className="hfm__chips">
              {TIMES.map((s) => <button type="button" key={s} className={v.timeline === s ? "is-on" : ""} onClick={() => setV((x) => ({ ...x, timeline: s }))}>{s}</button>)}
            </div>
          </div>

          <label className="hfm__f hfm__f--wide hr" style={{ "--i": 5 }}>
            <span>05 / Tell me more</span>
            <textarea rows={4} value={v.message} onChange={set("message")} placeholder="What is it, who is it for, anything I should know." maxLength={5000} />
            {errs.message && <em>{errs.message}</em>}
          </label>

          <input className="hfm__hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={v.website} onChange={set("website")} name="website" />

          <div className="hfm__send hr" style={{ "--i": 6 }}>
            {status === "error" && <p className="hfm__err" role="alert">Something went wrong. Please try again in a moment.</p>}
            <button type="submit" className="hbtn hbtn--solid" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send brief"}</button>
          </div>
        </form>
      )}
    </section>
  );
}
