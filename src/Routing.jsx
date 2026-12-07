import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Shared/Header";
import Home from "./pages/Home";
import About from "./pages/About";
import Projects from "./pages/Projects";
import Contact from "./pages/Contact";
import Preloader from "./components/Shared/Preloader";
import Skills from "./pages/Skills";
import Gallery from "./pages/Gallery";
import Hire from "./pages/Hire";
import Faq from "./pages/Faq";
import Privacy from "./pages/Privacy";
import Thanks from "./pages/Thanks";
import ProjectDetailPage from "./pages/ProjectDetail";

// pages that are not built yet
const Soon = ({ name }) => (
  <main
    style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      background: "#000",
      color: "#fff",
      fontFamily: "'Jost', 'Helvetica Neue', Arial, sans-serif",
      letterSpacing: "0.2em",
    }}
  >
    {name} — coming soon
  </main>
);

function Routing() {
  return (
    <BrowserRouter>
     <Preloader />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/hire" element={<Hire />} />
        <Route path="/thanks" element={<Thanks />} />
        <Route path="*" element={<Soon name="404" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default Routing;