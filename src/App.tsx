import { useCallback, useEffect, useState } from "react";
import { Footer } from "./components/Footer";
import { Gallery } from "./components/Gallery";
import { Intro } from "./components/Intro";
import { Navbar } from "./components/Navbar";
import { SponsorModal } from "./components/SponsorModal";
import { SponsorRow } from "./components/SponsorRow";
import { Steps } from "./components/Steps";
import { SubmitModal } from "./components/SubmitModal";
import { VideoModal } from "./components/VideoModal";
import { videos } from "./data";
import { useSaved } from "./lib/hooks";

type Sheet = "submit" | "sponsor" | null;

export function App() {
  const { saved, toggle } = useSaved();
  const [filmId, setFilmId] = useState(() => new URLSearchParams(location.search).get("film"));
  const [query, setQuery] = useState("");
  const [sheet, setSheet] = useState<Sheet>(null);
  const [slotSite, setSlotSite] = useState("");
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
    <Intro>
      <Navbar query={query} onQuery={setQuery} onSubmit={submit} onSponsor={sponsor} />
      <main>
        <Gallery
          query={query}
          onQuery={setQuery}
          saved={saved}
          onSave={toggle}
          onOpen={setFilmId}
          onSubmit={submit}
          onSlot={(site) => {
            setSlotSite(site);
            sponsor();
          }}
        />
        <SponsorRow onSponsor={sponsor} />
        <Steps onSponsor={sponsor} />
      </main>
      <Footer onSubmit={submit} onSponsor={sponsor} />
      <VideoModal
        video={film}
        saved={film !== null && saved.includes(film.id)}
        onSave={toggle}
        onOpen={setFilmId}
        onClose={() => setFilmId(null)}
      />
      <SubmitModal open={sheet === "submit"} onClose={() => setSheet(null)} />
      <SponsorModal open={sheet === "sponsor"} site={slotSite} onClose={() => setSheet(null)} />
    </Intro>
  );
}
