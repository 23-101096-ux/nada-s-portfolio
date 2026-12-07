import PrivacyHero from "../components/PrivacySections/PrivacyHero";
import PrivacyList from "../components/PrivacySections/PrivacyList";
import Footer from "../components/Shared/Footer";
import "../components/FaqSections/Faq.css";

/*
  PRIVACY & POLICY PAGE  (/privacy)
  Same look as the FAQ page: big title + picture, then thin-stroke rows.
  Edit the texts in  components/PrivacySections/PrivacyList.jsx
*/
export default function Privacy() {
  return (
    <main className="faq">
      <PrivacyHero />
      <PrivacyList />
      <Footer />
    </main>
  );
}
