import { faWindows } from "@fortawesome/free-brands-svg-icons";
import { siApple, siBun, siC, siDiscord, siGithub, siGo, siLinux, siNodedotjs, siPython } from "simple-icons";

type IconProps = { size?: number; className?: string };

// Brand marks come from icon sets (simple-icons and Font Awesome), as the brands publish them.
function Brand({ path, size = 18, className, title, box = "0 0 24 24" }: IconProps & { path: string; title: string; box?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox={box} fill="currentColor" role="img" aria-label={title}>
      <path d={path} />
    </svg>
  );
}

const windows = faWindows.icon;

export const DiscordIcon = (props: IconProps) => <Brand path={siDiscord.path} title="Discord" {...props} />;
export const GithubIcon = (props: IconProps) => <Brand path={siGithub.path} title="GitHub" {...props} />;
export const LinuxIcon = (props: IconProps) => <Brand path={siLinux.path} title="Linux" {...props} />;
export const AppleIcon = (props: IconProps) => <Brand path={siApple.path} title="macOS" {...props} />;
export const WindowsIcon = (props: IconProps) => (
  <Brand path={String(windows[4])} title="Windows" box={`0 0 ${windows[0]} ${windows[1]}`} {...props} />
);

// The languages of the benchmark, each in its own color.
export const languages = {
  Jabu: { color: "#7a3ce0", path: "" },
  C: { color: "#a8b9cc", path: siC.path },
  Go: { color: "#00add8", path: siGo.path },
  Node: { color: "#5fa04e", path: siNodedotjs.path },
  Bun: { color: "#f9f1e1", path: siBun.path },
  Python: { color: "#3776ab", path: siPython.path },
} as const;

export type Language = keyof typeof languages;

export function LanguageMark({ name, size = 22 }: { name: Language; size?: number }) {
  if (name === "Jabu") return <JabuMark size={size} className="lang-mark" />;
  return <Brand path={languages[name].path} title={name} size={size} className={`lang-mark lang-${name.toLowerCase()}`} />;
}

export function JabuMark({ size = 16, className }: IconProps) {
  return (
    <span className={`jabu-mark ${className ?? ""}`} style={{ width: size, height: size }} aria-hidden="true">
      <img className="for-dark" src="/simbolo.svg" width={size} height={size} alt="" />
      <img className="for-light" src="/simbolo-claro.svg" width={size} height={size} alt="" />
    </span>
  );
}

export function Logo({ width = 76 }: { width?: number }) {
  const height = Math.round((width * 35) / 76);
  return (
    <>
      <img className="for-dark" src="/logo.svg" alt="Jabu" width={width} height={height} />
      <img className="for-light" src="/logo-claro.svg" alt="Jabu" width={width} height={height} />
    </>
  );
}

// The flag of Brazil, drawn by hand: green field, yellow rhombus, blue globe and the white band.
export function BrazilFlag({ width = 28, className }: { width?: number; className?: string }) {
  const height = Math.round((width * 14) / 20);
  return (
    <svg className={className} width={width} height={height} viewBox="0 0 20 14" role="img" aria-label="Bandeira do Brasil">
      <rect width="20" height="14" rx="1.6" fill="#009c3b" />
      <path d="M10 1.4 18.2 7 10 12.6 1.8 7Z" fill="#ffdf00" />
      <circle cx="10" cy="7" r="3.45" fill="#002776" />
      <path d="M6.62 6.35c2.3-.42 4.85.08 6.78 1.47" fill="none" stroke="#fff" strokeWidth=".62" />
    </svg>
  );
}

// The flag of the United States, simplified for 20 pixels: stripes and the blue corner.
export function UsFlag({ width = 28, className }: { width?: number; className?: string }) {
  const height = Math.round((width * 14) / 20);
  const stripes = [0, 2, 4, 6, 8, 10, 12].map((i) => <rect key={i} y={(i * 14) / 13} width="20" height={14 / 13} fill="#b22234" />);
  return (
    <svg className={className} width={width} height={height} viewBox="0 0 20 14" role="img" aria-label="Bandeira dos Estados Unidos">
      <clipPath id="us-flag"><rect width="20" height="14" rx="1.6" /></clipPath>
      <g clipPath="url(#us-flag)">
        <rect width="20" height="14" fill="#fff" />
        {stripes}
        <rect width="8.4" height={(14 * 7) / 13} fill="#3c3b6e" />
      </g>
    </svg>
  );
}
