import { Navbar } from "./components/Navbar";
import { Community, Footer, Hero, Library, Start, Tour } from "./components/Sections";
import { type Release, useLatestRelease } from "./useLatestRelease";

export default function App({ initialRelease = null }: { initialRelease?: Release | null }) {
  const release = useLatestRelease(initialRelease);
  return (
    <>
      <Navbar release={release} />
      <main id="conteudo">
        <Hero release={release} />
        <Tour />
        <Library />
        <Start />
        <Community />
      </main>
      <Footer release={release} />
    </>
  );
}
