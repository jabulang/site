import { BookOpen, Code2, Gauge, Menu, Package, Users, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { site } from "../site";
import type { Release } from "../useLatestRelease";
import { DiscordIcon, GithubIcon, Logo } from "./Icons";
import { ThemeToggle } from "./Theme";
import { LanguagePicker, LanguageRow } from "./Language";
import { useLang, useTexts } from "../i18n";

/* At the top of the page the navbar sits there with the page. Once it has scrolled away, it comes
   back from the top as a floating bar, and it only goes back to normal at the very top. The two
   different limits keep it from blinking. While the phone menu is open the page does not scroll,
   so the bar cannot change under the menu. */
export function Navbar({ release }: { release: Release | null }) {
  const t = useTexts();
  const lang = useLang();
  const links = [
    { href: "/docs/", label: t.nav.docs, Icon: BookOpen },
    { href: "/marketplace/", label: t.nav.packages, Icon: Package },
    { href: "#exemplos", label: t.nav.examples, Icon: Code2 },
    { href: "#desempenho", label: t.nav.performance, Icon: Gauge },
    { href: "#comunidade", label: t.nav.community, Icon: Users },
  ];
  const [open, setOpen] = useState(false);
  const [floating, setFloating] = useState(false);
  const openRef = useRef(false);

  useEffect(() => {
    let isFloating = false;
    const onScroll = () => {
      if (openRef.current) return;
      const y = window.scrollY;
      if (!isFloating && y > 140) isFloating = true;
      else if (isFloating && y < 8) isFloating = false;
      else return;
      setFloating(isFloating);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    openRef.current = open;
    const root = document.documentElement;
    root.classList.toggle("menu-open", open);
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 960) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      root.classList.remove("menu-open");
      openRef.current = false;
      // the page may have jumped to a section while the menu was open: check the bar again
      requestAnimationFrame(() => window.dispatchEvent(new Event("scroll")));
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header className={`navbar navbar-home${floating ? " is-floating" : ""}${open ? " is-open" : ""}`}>
      <a className="skip" href="#conteudo">{t.skip}</a>
      <div className="navbar-bar">
        <div className="navbar-left">
          <a href={`/${lang}/`} className="navbar-logo" aria-label={t.nav.home}>
            <Logo />
          </a>
          {release && (
            <a className="navbar-version" href={release.url} title={t.nav.version}>
              v{release.version}
            </a>
          )}
        </div>

        <nav className="navbar-links" aria-label={t.nav.main}>
          {links.map(({ href, label, Icon }) => (
            <a key={href} href={href}>
              <Icon size={16} aria-hidden="true" />
              {label}
            </a>
          ))}
        </nav>

        <div className="navbar-actions">
          <LanguagePicker />
          <ThemeToggle />
          <a className="navbar-icon navbar-social" href={site.discord} aria-label="Discord da Jabu"><DiscordIcon size={18} /></a>
          <a className="navbar-icon navbar-social" href={site.github} aria-label="Jabu no GitHub"><GithubIcon size={18} /></a>
          <a className="button button-primary navbar-cta" href="#instalar">{t.nav.install}</a>
          <button
            className="navbar-menu"
            type="button"
            aria-label={open ? t.nav.menuClose : t.nav.menuOpen}
            aria-expanded={open}
            aria-controls="menu-celular"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && <button type="button" className="navbar-backdrop" aria-label={t.nav.menuClose} tabIndex={-1} onClick={() => setOpen(false)} />}
      <div id="menu-celular" className="navbar-sheet" hidden={!open}>
        {links.map(({ href, label, Icon }) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            <Icon size={18} aria-hidden="true" />
            {label}
          </a>
        ))}
        <div className="navbar-sheet-row">
          <a href={site.discord}><DiscordIcon size={18} /> Discord</a>
          <a href={site.github}><GithubIcon size={18} /> GitHub</a>
        </div>
        <LanguageRow />
        <a className="button button-primary" href="#instalar" onClick={() => setOpen(false)}>{t.nav.installLong}</a>
      </div>
    </header>
  );
}
