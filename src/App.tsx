import { ProBanner } from "./components/ProBanner";
import { useEffect, useState } from "react";
import { Footer } from "./components/Footer";
import { Gallery } from "./components/Gallery";
import { Intro } from "./components/Intro";
import { Navbar } from "./components/Navbar";
import { SponsorRow } from "./components/SponsorRow";
import { Steps } from "./components/Steps";
import { VideoModal } from "./components/VideoModal";
import { videos } from "./data";
import { useSaved } from "./lib/hooks";

export function App() {
  const { saved, toggle } = useSaved();
  const [filmId, setFilmId] = useState(() => new URLSearchParams(location.search).get("film"));
  const [query, setQuery] = useState("");
  const film = videos.find((v) => v.id === filmId) ?? null;

  useEffect(() => {
    const url = new URL(location.href);
    if (film) url.searchParams.set("film", film.id);
    else url.searchParams.delete("film");
    history.replaceState(null, "", url);
  }, [film]);

  return (
    <Intro>
      <Navbar query={query} onQuery={setQuery} />
      <main>
        <Gallery query={query} onQuery={setQuery} saved={saved} onSave={toggle} onOpen={setFilmId} />
        <SponsorRow />
        <Steps />
        <ProBanner />
      </main>
      <Footer />
      <VideoModal
        video={film}
        saved={film !== null && saved.includes(film.id)}
        onSave={toggle}
        onOpen={setFilmId}
        onClose={() => setFilmId(null)}
      />
    </Intro>
  );
}
