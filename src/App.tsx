import { useCallback, useEffect, useState } from "react";
import { Footer } from "./components/Footer";
import { Gallery } from "./components/Gallery";
import { Hero } from "./components/Hero";
import { Navbar } from "./components/Navbar";
import { SponsorModal } from "./components/SponsorModal";
import { SponsorStrip } from "./components/SponsorStrip";
import { Steps } from "./components/Steps";
import { SubmitModal } from "./components/SubmitModal";
import { VideoModal } from "./components/VideoModal";
import { videos } from "./data";
import { useSaved } from "./lib/hooks";

type Sheet = "submit" | "sponsor" | null;

export function App() {
  const { saved, toggle } = useSaved();
  const [filmId, setFilmId] = useState(() => new URLSearchParams(location.search).get("film"));
  const [sheet, setSheet] = useState<Sheet>(null);
  const film = videos.find((v) => v.id === filmId) ?? null;

  useEffect(() => {
    const url = new URL(location.href);
    if (film) url.searchParams.set("film", film.id);
    else url.searchParams.delete("film");
    history.replaceState(null, "", url);
  }, [film]);

  const openSheet = useCallback((next: Sheet) => {
    setFilmId(null);
    setSheet(next);
  }, []);
  const submit = () => openSheet("submit");
  const sponsor = () => openSheet("sponsor");

  return (
    <div className="px-3 sm:px-8">
      <div className="mx-auto max-w-[1160px] border-x border-line">
        <Navbar onSubmit={submit} onSponsor={sponsor} />
        <main>
          <Hero onSubmit={submit} />
          <SponsorStrip onSponsor={sponsor} />
          <Gallery saved={saved} onSave={toggle} onOpen={setFilmId} onSubmit={submit} onSponsor={sponsor} />
          <Steps onSubmit={submit} />
        </main>
        <Footer onSubmit={submit} onSponsor={sponsor} />
      </div>
      <VideoModal
        video={film}
        saved={film !== null && saved.includes(film.id)}
        onSave={toggle}
        onOpen={setFilmId}
        onClose={() => setFilmId(null)}
      />
      <SubmitModal open={sheet === "submit"} onClose={() => setSheet(null)} />
      <SponsorModal open={sheet === "sponsor"} onClose={() => setSheet(null)} />
    </div>
  );
}
