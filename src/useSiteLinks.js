import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { CONTACT } from "./contact";

/* Your links + phone number come from the Supabase table  site_links  (edit them in the dashboard: Contact & Links).
   If Supabase can't be reached, the values written in  contact.js / About  are used. */
let cache = null;
let pending = null;

const load = () => {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = supabase.from("site_links").select("kind,value,is_visible,order").eq("is_visible", true).order("order", { ascending: true })
      .then(({ data, error }) => { cache = !error && data ? data : []; return cache; })
      .catch(() => { cache = []; return cache; });
  }
  return pending;
};

const digits = (s) => String(s || "").replace(/\D/g, "");
const toIntl = (s) => { const d = digits(s); return d.startsWith("20") && d.length >= 12 ? d : d.startsWith("0") ? "20" + d.slice(1) : d; };
const pretty = (s) => { const d = digits(s); return d.length === 11 && d.startsWith("0") ? `${d.slice(0, 3)} ${d.slice(3, 7)} ${d.slice(7)}` : String(s || ""); };

export function buildLinks(rows) {
  const get = (k) => (rows.find((r) => r.kind === k && r.value) || {}).value;
  const phone = get("phone");
  const wa = get("whatsapp") || phone;
  return {
    github: get("github"), linkedin: get("linkedin"), behance: get("behance"), email: get("email"),
    phoneShow: phone ? pretty(phone) : CONTACT.phoneShow,
    tel: phone ? `tel:+${toIntl(phone)}` : CONTACT.tel,
    whatsapp: wa ? `https://wa.me/${toIntl(wa)}` : CONTACT.whatsapp,
  };
}

export default function useSiteLinks() {
  const [links, setLinks] = useState(() => buildLinks(cache || []));
  useEffect(() => {
    let off = false;
    load().then((rows) => { if (!off) setLinks(buildLinks(rows)); });
    return () => { off = true; };
  }, []);
  return links;
}
