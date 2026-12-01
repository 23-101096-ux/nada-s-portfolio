import { useState } from "react";
import HireNote from "../components/HireSections/HireNote";
import HireHero from "../components/HireSections/HireHero";
import HireOffers from "../components/HireSections/HireOffers";
import HireProcess from "../components/HireSections/HireProcess";
import HireForm from "../components/HireSections/HireForm";
import "../components/HireSections/Hire.css";
import Footer from "../components/Shared/Footer";

/*
  HIRE PAGE  (/hire)
  Every section is its own component in components/HireSections.
  The "Ask about this" buttons on the price cards fill the "What do you need" field in the form.
*/
export default function Hire() {
  const [service, setService] = useState("");
  const pick = (s) => {
    setService(s);
    document.getElementById("hire-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <main className="hire">
      <HireNote />
      <HireHero />
      <HireOffers onPick={pick} />
      <HireProcess />
      <HireForm service={service} setService={setService} />
     <Footer />
    </main>
  );
}
