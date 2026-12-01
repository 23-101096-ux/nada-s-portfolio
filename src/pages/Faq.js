import FaqHero from "../components/FaqSections/FaqHero";
import FaqList from "../components/FaqSections/FaqList";
import FaqCta from "../components/FaqSections/FaqCta";
import Footer from "../components/Shared/Footer";
import "../components/FaqSections/Faq.css";

/*
  FAQ PAGE  (/faq)
  The questions come from the Supabase table  faq  (question, answer, is_visible, order).
  Hide a question by turning is_visible off in Supabase.
*/
export default function Faq() {
  return (
    <main className="faq">
      <FaqHero />
      <FaqList />
      <FaqCta />
      <Footer />
    </main>
  );
}
