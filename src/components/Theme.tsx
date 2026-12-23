import { Moon, Sun } from "lucide-react";
import { useTexts } from "../i18n";

// The theme is picked before the page paints, by the script in <head>, from what was
// chosen last time or from the system. This button only flips it.
export function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "light" ? "#FBF9FE" : "#120A1C");
  try {
    localStorage.setItem("jabu-tema", next);
  } catch {
    /* private windows can refuse it: the theme still changes for this page */
  }
}

export function ThemeToggle() {
  const t = useTexts();
  return (
    <button type="button" className="navbar-icon theme-toggle" onClick={toggleTheme} aria-label={t.theme}>
      <Sun className="icon-sun" size={18} aria-hidden="true" />
      <Moon className="icon-moon" size={18} aria-hidden="true" />
    </button>
  );
}
