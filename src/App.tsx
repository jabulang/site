import { useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { Bench, Brasil, Community, Footer, Hero, Library, Start, Tour, Why } from "./components/Sections";
import { type Release, useLatestRelease } from "./useLatestRelease";
import { type Lang, LangProvider } from "./i18n";

// Sections slide in once, as they come into view. Without JavaScript they are just there.
function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-in"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
}

// A wave that starts where you clicked a button. The same code runs on the docs (scripts/layout.mjs).
function useRipple() {
  useEffect(() => {
    const onDown = (event: PointerEvent) => {
      const button = (event.target as Element | null)?.closest?.(".button");
      if (!(button instanceof HTMLElement)) return;
      const box = button.getBoundingClientRect();
      const size = Math.max(box.width, box.height) * 2;
      const wave = document.createElement("span");
      wave.className = "ripple";
      wave.style.width = wave.style.height = `${size}px`;
      wave.style.left = `${event.clientX - box.left - size / 2}px`;
      wave.style.top = `${event.clientY - box.top - size / 2}px`;
      button.append(wave);
      wave.addEventListener("animationend", () => wave.remove());
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);
}

export default function App({ initialRelease = null, lang }: { initialRelease?: Release | null; lang: Lang }) {
  const release = useLatestRelease(initialRelease);
  useReveal();
  useRipple();
  return (
    <LangProvider value={lang}>
      <Navbar release={release} />
      <main id="conteudo">
        <Hero />
        <Why />
        <Bench />
        <Tour />
        <Library />
        <Brasil />
        <Start />
        <Community />
      </main>
      <Footer release={release} />
    </LangProvider>
  );
}
