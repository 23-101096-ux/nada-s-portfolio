import { useState } from "react";
import Hero from "../components/HomeSections/Hero1";
import HomeHero from "../components/HomeSections/Homehero";
import HomeSec2 from "../components/HomeSections/Homesec2";
import HomeSec3 from "../components/HomeSections/Homesec3";
import HomeSec4 from "../components/HomeSections/Homesec4";

import "./home.css";
import Footer from "../components/Shared/Footer";

export default function Home() {
  const [play, setPlay] = useState(false); // starts the hero animation

  return (
    <main className="home">
      <HomeHero onReveal={() => setPlay(true)}>
        <Hero play={play} />

      </HomeHero>

      <HomeSec2 />

      <HomeSec3 />

      <HomeSec4 />

      <Footer />
    </main>
  );
}