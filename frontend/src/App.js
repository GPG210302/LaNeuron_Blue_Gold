import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Layout } from "@/components/Layout";
import { Seo } from "@/components/Seo";

import Home from "@/pages/Home";
import WhySteamPage from "@/pages/WhySteamPage";
import Gallery from "@/pages/Gallery";
import Documents from "@/pages/Documents";
import Connect from "@/pages/Connect";
import Feedback from "@/pages/Feedback";
import PricingTemp from "@/pages/PricingTemp";

import { About } from "@/components/sections/About";
import { WhatIsSteam } from "@/components/sections/WhatIsSteam";
import { Programmes } from "@/components/sections/Programmes";
import { Events } from "@/components/sections/Events";
import { Register } from "@/components/sections/Register";
import { Faq } from "@/components/sections/Faq";
import ResearchWorkshop from "@/components/sections/ResearchWorkshop";
import SchoolCollegeCollaboration from "@/pages/SchoolCollegeCollaboration";
import CyclicSteamWorkshops from "./pages/CyclicSteamWorkshops";

// Every page once. Each one gets an English address (/about)
// and a Polish address (/pl/about) automatically.
// New page? Add it here AND in src/seo.js AND in public/sitemap.xml.
const PAGES = [
  ["", <Home />],
  ["about", <About />],
  ["what-is-steam", <WhatIsSteam />],
  ["why-steam", <WhySteamPage />],
  ["programmes", <Programmes />],
  ["thematic-workshops", <Events />],
  ["research-workshop", <ResearchWorkshop />],
  ["school-college-collaboration", <SchoolCollegeCollaboration />],
  ["cyclic-steam-workshops", <CyclicSteamWorkshops />],
  ["gallery", <Gallery />],
  ["documents", <Documents />],
  ["connect", <Connect />],
  ["feedback", <Feedback />],
  ["c", <Connect />],
  ["register", <Register />],
  ["faq", <Faq />],
  ["pricingtempgg", <PricingTemp />],
];

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <ScrollToTop />
        <Seo />
        <Routes>
          <Route element={<Layout />}>
            {PAGES.map(([p, el]) => (
              <Route key={`en-${p}`} path={`/${p}`} element={el} />
            ))}
            {PAGES.map(([p, el]) => (
              <Route key={`pl-${p}`} path={p ? `/pl/${p}` : "/pl"} element={el} />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;