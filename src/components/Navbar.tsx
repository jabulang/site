import { useEffect, useState } from "react";
import { site } from "../site";
import type { Release } from "../useLatestRelease";
import { CloseIcon, DiscordIcon, GithubIcon, MenuIcon } from "./Icons";

const links = [
  { href: "/docs/", label: "Documentação" },
  { href: "/marketplace/", label: "Pacotes" },
  { href: "#exemplos", label: "Exemplos" },
  { href: "#recursos", label: "O que tem" },
  { href: "#comunidade", label: "Comunidade" },
];

export function Navbar({ release }: { release: Release | null }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className="navbar">
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <div className="navbar-bar">
        <div className="navbar-left">
          <a href="/" className="navbar-logo" aria-label="Jabu, ir para o início">
            <img src="/logo.svg" alt="Jabu" width="76" height="35" />
          </a>
          {release && (
            <a className="navbar-version" href={release.url} title="Ver o que mudou nesta versão">
              v{release.version}
            </a>
          )}
        </div>

        <nav className="navbar-links" aria-label="Principal">
          {links.map((link) => (
            <a key={link.href} href={link.href}>{link.label}</a>
          ))}
        </nav>

        <div className="navbar-actions">
          <a className="navbar-icon" href={site.discord} aria-label="Discord da Jabu"><DiscordIcon size={19} /></a>
          <a className="navbar-icon" href={site.github} aria-label="Jabu no GitHub"><GithubIcon size={19} /></a>
          <a className="button button-primary navbar-cta" href="#instalar">Instalar</a>
          <button
            className="navbar-menu"
            type="button"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls="menu-celular"
            onClick={() => setOpen(!open)}
          >
            {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
          </button>
        </div>
      </div>

      <div id="menu-celular" className={`navbar-sheet${open ? " is-open" : ""}`} hidden={!open}>
        {links.map((link) => (
          <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>
        ))}
        <div className="navbar-sheet-row">
          <a href={site.discord}><DiscordIcon size={18} /> Discord</a>
          <a href={site.github}><GithubIcon size={18} /> GitHub</a>
        </div>
        <a className="button button-primary" href="#instalar" onClick={() => setOpen(false)}>Instalar a Jabu</a>
      </div>
    </header>
  );
}
