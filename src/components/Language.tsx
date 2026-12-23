import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { chooseLang, type Lang, langs, useLang, useTexts } from "../i18n";
import { BrazilFlag, UsFlag } from "./Icons";

const names: Record<Lang, string> = { pt: "Português", en: "English" };
const flags: Record<Lang, typeof BrazilFlag> = { pt: BrazilFlag, en: UsFlag };

/* The flag of the language in use; a click opens the two choices. */
export function LanguagePicker() {
  const lang = useLang();
  const t = useTexts();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const Flag = flags[lang];

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className="lang-picker" ref={box}>
      <button
        type="button"
        className="lang-button"
        aria-label={`${t.language}: ${names[lang]}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Flag width={20} />
        <span>{lang.toUpperCase()}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <div className="lang-menu" role="menu">
          {langs.map((option) => {
            const OptionFlag = flags[option];
            return (
              <button key={option} type="button" role="menuitemradio" aria-checked={option === lang} onClick={() => chooseLang(option)}>
                <OptionFlag width={22} />
                {names[option]}
                {option === lang && <Check size={15} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* The same choice in the phone menu, as two buttons side by side. */
export function LanguageRow() {
  const lang = useLang();
  return (
    <div className="navbar-sheet-row">
      {langs.map((option) => {
        const Flag = flags[option];
        return (
          <button key={option} type="button" className={option === lang ? "is-current" : undefined} onClick={() => chooseLang(option)}>
            <Flag width={20} /> {names[option]}
          </button>
        );
      })}
    </div>
  );
}
