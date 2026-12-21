import { Navbar } from "./components/Navbar";
import { Community, Example, Features, Footer, Hero, Steps } from "./components/Sections";
import { type Release, useLatestRelease } from "./useLatestRelease";

export default function App({ initialRelease = null }: { initialRelease?: Release | null }) {
  const release = useLatestRelease(initialRelease);
  return (
    <>
      <Navbar release={release} />
      <main id="conteudo">
        <Hero release={release} />
        <Example />
        <Features />
        <Steps />
        <Community />
      </main>
      <Footer release={release} />
    </>
  );
}
