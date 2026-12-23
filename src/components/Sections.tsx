import {
  ArrowRight,
  BookOpen,
  Braces,
  Check,
  Clock,
  Code2,
  Container,
  Cpu,
  Download,
  Feather,
  FolderOpen,
  Globe,
  Heart,
  KeyRound,
  Minus,
  MoveHorizontal,
  Package,
  PenLine,
  Play,
  Radio,
  Recycle,
  Rocket,
  Scale,
  ShieldCheck,
  SquareTerminal,
  Type,
  Users,
  Zap,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { bench, examples, library } from "../examples";
import { site } from "../site";
import type { Release } from "../useLatestRelease";
import { highlight } from "./highlight";
import { BrazilFlag, DiscordIcon, GithubIcon, type Language, LanguageMark, Logo } from "./Icons";
import { Install } from "./Install";
import { useLang, useTexts } from "../i18n";

function CodeWindow({ file, code, command, output }: { file: string; code: string; command?: string; output?: string }) {
  return (
    <figure className="code-window">
      <figcaption className="code-window-bar">
        <span className="code-window-dots" aria-hidden="true"><i /><i /><i /></span>
        <span>{file}</span>
      </figcaption>
      <pre className="code-window-code"><code>{highlight(code)}</code></pre>
      {command && (
        <pre className="code-window-run"><code><span className="tk-dollar">$</span> {command}{"\n"}<span className="code-window-output">{output}</span></code></pre>
      )}
    </figure>
  );
}

export function Hero() {
  const t = useTexts();
  return (
    <section className="hero" id="topo">
      <h1 className="reveal">
        {t.hero.title}
      </h1>
      <p className="hero-lead reveal">
        {t.hero.lead}
      </p>
      <div className="hero-buttons reveal">
        <a className="button button-primary button-big" href="/docs/comecando/">
          <Rocket size={18} aria-hidden="true" /> {t.hero.start}
        </a>
        <a className="button button-ghost button-big" href={site.docs}>
          <BookOpen size={18} aria-hidden="true" /> {t.hero.docs}
        </a>
      </div>
      <div className="hero-install reveal">
        <Install />
      </div>
      <ul className="hero-platforms reveal">
        <li><Scale size={15} aria-hidden="true" /> {t.hero.points[0]}</li>
        <li><Feather size={15} aria-hidden="true" /> {t.hero.points[1]}</li>
        <li><Cpu size={15} aria-hidden="true" /> {t.hero.points[2]}</li>
      </ul>
    </section>
  );
}

/* Why Jabu: what happens to your code, then how it compares with what people already use. */
type Cell = true | false | string;
type Words = { verbose: string; needsPython: string; needsNode: string; about2mb: string };
const compare: ((w: Words) => [Cell, Cell, Cell, Cell])[] = [
  (w) => [true, true, true, w.verbose],
  () => [true, false, false, true],
  () => [true, false, false, true],
  () => [true, false, false, false],
  () => ["1,2 ms", "15 ms", "30 ms", "1,4 ms"],
  () => ["1,4 MB", "11 MB", "39 MB", "1,8 MB"],
  (w) => ["17 KB", w.needsPython, w.needsNode, w.about2mb],
];
const compareLanguages: Language[] = ["Jabu", "Python", "Node", "Go"];

function CompareCell({ value }: { value: Cell }) {
  const t = useTexts();
  if (value === true) return <span className="compare-yes"><Check size={18} aria-label={t.why.yes} /></span>;
  if (value === false) return <span className="compare-no"><Minus size={18} aria-label={t.why.no} /></span>;
  return <span className="compare-text">{value}</span>;
}

export function Why() {
  const t = useTexts();
  const lang = useLang();
  const steps = [
    { Icon: PenLine, file: "main.jabu", ...t.why.steps[0] },
    { Icon: ShieldCheck, file: "main.c", ...t.why.steps[1] },
    { Icon: Zap, file: "main", ...t.why.steps[2] },
  ];
  return (
    <section className="section why" id="porque">
      <div className="section-head reveal">
        <p className="section-kicker">{t.why.kicker}</p>
        <h2>{t.why.title}</h2>
        <p>{t.why.text}</p>
      </div>

      <ol className="flow reveal">
        {steps.map(({ Icon, file, title, text }) => (
          <li key={file} className="flow-step">
            <span className="flow-icon"><Icon size={20} aria-hidden="true" /></span>
            <span className="flow-body">
              <span className="flow-title">{title} <code>{file}</code></span>
              <span className="flow-text">{text}</span>
            </span>
          </li>
        ))}
      </ol>

      <p className="compare-hint"><MoveHorizontal size={15} aria-hidden="true" /> {t.why.hint}</p>
      <div className="compare reveal" role="region" aria-label={t.why.region} tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col"><span className="visually-hidden">{t.why.whatMatters}</span></th>
              {compareLanguages.map((name) => (
                <th key={name} scope="col" className={name === "Jabu" ? "is-jabu" : undefined}>
                  <span className="compare-lang"><LanguageMark name={name} size={20} />{name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compare.map((cells, r) => (
              <tr key={t.why.rows[r]}>
                <th scope="row">{t.why.rows[r]}</th>
                {cells(t.why).map((cell) => (typeof cell === "string" && lang === "en" ? cell.replace(/(\d),(\d)/, "$1.$2") : cell)).map((cell, i) => (
                  <td key={compareLanguages[i]} className={i === 0 ? "is-jabu" : undefined}><CompareCell value={cell} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="compare-note reveal">{t.why.note}</p>
    </section>
  );
}

const locale = { pt: "pt-BR", en: "en-US" } as const;

function formatMs(ms: number, lang: "pt" | "en") {
  return ms < 10 ? `${ms.toLocaleString(locale[lang])} ms` : `${Math.round(ms).toLocaleString(locale[lang])} ms`;
}

export function Bench() {
  const t = useTexts();
  const lang = useLang();
  const [current, setCurrent] = useState(bench[0].id);
  const test = bench.find((t) => t.id === current) ?? bench[0];
  const fastest = Math.min(...test.rows.map((r) => r.ms));
  const fib = bench[0].rows;
  const ms = (name: string) => fib.find((r) => r.name === name)?.ms ?? 1;
  const mb = (name: string) => fib.find((r) => r.name === name)?.mb ?? 1;
  const stats = [
    { big: `${Math.round(ms("Python") / ms("Jabu"))}x`, text: t.bench.stats[0] },
    { big: `${(ms("Node") / ms("Jabu")).toLocaleString(locale[lang], { maximumFractionDigits: 1 })}x`, text: t.bench.stats[1] },
    { big: `${Math.round(mb("Node") / mb("Jabu"))}x`, text: t.bench.stats[2] },
  ];
  return (
    <section className="section bench" id="desempenho">
      <div className="section-head reveal">
        <p className="section-kicker">{t.bench.kicker}</p>
        <h2>{t.bench.title}</h2>
        <p>{t.bench.text}</p>
      </div>

      <div className="bench-layout">
        <ul className="bench-stats reveal">
          {stats.map((s) => (
            <li key={s.text}><strong>{s.big}</strong><span>{s.text}</span></li>
          ))}
        </ul>

        <div className="bench-chart reveal">
          <div className="bench-tabs" role="tablist" aria-label={t.bench.tests}>
            {bench.map((b) => (
              <button key={b.id} type="button" role="tab" aria-selected={b.id === current} className="bench-tab" onClick={() => setCurrent(b.id)}>
                {b.label[lang]}
              </button>
            ))}
          </div>
          <p className="bench-about">{test.about[lang]}</p>
          <ul className="bench-rows" role="tabpanel">
            {test.rows.map((row) => (
              <li key={row.label?.en ?? row.name} className={`bench-row bench-${row.name.toLowerCase()}`}>
                <span className="bench-name"><LanguageMark name={row.name} size={18} />{row.label?.[lang] ?? row.name}</span>
                <span className="bench-track">
                  <span className="bench-bar" style={{ width: `${Math.max(1.5, (fastest / row.ms) * 100)}%` }} />
                </span>
                <span className="bench-value">{formatMs(row.ms, lang)}</span>
                <span className="bench-memory">{row.mb.toLocaleString(locale[lang])} MB</span>
              </li>
            ))}
          </ul>
          <p className="bench-explain">{test.note[lang]}</p>
        </div>
      </div>

      <details className="bench-faq reveal">
        <summary>{t.bench.question}</summary>
        <p>{t.bench.answer}</p>
      </details>

      <p className="bench-note reveal">
        {t.bench.note}{" "}
        <a href="/docs/guias/desempenho/">{t.bench.more} <ArrowRight size={14} aria-hidden="true" /></a>
      </p>
    </section>
  );
}

export function Tour() {
  const t = useTexts();
  const lang = useLang();
  const [current, setCurrent] = useState(examples[0].id);
  const example = examples.find((e) => e.id === current) ?? examples[0];
  return (
    <section className="section" id="exemplos">
      <div className="section-head reveal">
        <p className="section-kicker">{t.tour.kicker}</p>
        <h2>{t.tour.title}</h2>
      </div>
      <div className="tour reveal">
        <div className="tour-tabs" role="tablist" aria-label={t.tour.tabs}>
          {examples.map((e) => (
            <button key={e.id} type="button" role="tab" aria-selected={e.id === current} className="tour-tab" onClick={() => setCurrent(e.id)}>
              {e.label[lang]}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="tour-panel">
          <CodeWindow file={example.file} code={example.code} command={`jabu run ${example.file}`} output={example.output} />
        </div>
      </div>
    </section>
  );
}

const featureIcons = {
  globe: Globe,
  shield: ShieldCheck,
  braces: Braces,
  folder: FolderOpen,
  radio: Radio,
  key: KeyRound,
  terminal: SquareTerminal,
  clock: Clock,
  package: Package,
  recycle: Recycle,
  editor: Code2,
  type: Type,
  docker: Container,
} as const;

export function Library() {
  const t = useTexts();
  const lang = useLang();
  return (
    <section className="section" id="recursos">
      <div className="section-head reveal">
        <p className="section-kicker">{t.library.kicker}</p>
        <h2>{t.library.title}</h2>
        <p>{t.library.text}</p>
      </div>
      <ul className="features">
        {library.map((item, i) => {
          const Icon = featureIcons[item.icon as keyof typeof featureIcons] ?? Package;
          return (
            <li key={item.title.pt} className={`feature reveal${item.wide ? " feature-wide" : ""}`} style={{ transitionDelay: `${(i % 4) * 60}ms` }}>
              <a href={item.href}>
                <span className="feature-head">
                  <span className="feature-icon"><Icon size={20} aria-hidden="true" /></span>
                  <strong>{item.title[lang]}</strong>
                </span>
                <span className="feature-text">{item.text[lang]}</span>
                {item.code && <pre className="feature-code"><code>{item.plain ? item.code : highlight(item.code)}</code></pre>}
                <span className="feature-more" aria-hidden="true">{t.library.more} <ArrowRight size={14} /></span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const brasilCode = `fn main() {
    let cidade = "São Paulo"
    let ações = ["ler", "escrever", "rodar"]
    print("Olá de {cidade}!")
    for ação in ações {
        print("- {ação}")
    }
}`;

export function Brasil() {
  const t = useTexts();
  const points: { Icon: typeof BookOpen; text: ReactNode }[] = [
    { Icon: BookOpen, text: t.brasil.points[0] },
    { Icon: Users, text: t.brasil.points[1] },
    { Icon: Type, text: t.brasil.points[2] },
  ];
  return (
    <section className="section" id="brasil">
      <div className="brasil reveal">
        <div className="brasil-text">
          <p className="brasil-kicker"><BrazilFlag width={26} /> {t.brasil.kicker}</p>
          <h2>{t.brasil.title}</h2>
          <p>{t.brasil.text}</p>
          <ul className="brasil-points">
            {points.map(({ Icon, text }, i) => (
              <li key={i}><Icon size={18} aria-hidden="true" /><span>{text}</span></li>
            ))}
          </ul>
        </div>
        <div className="brasil-visual">
          <div className="brasil-flag" aria-hidden="true"><BrazilFlag width={260} /></div>
          <div className="brasil-code">
            <CodeWindow file="ola.jabu" code={brasilCode} command="jabu run ola.jabu" output={"Olá de São Paulo!\n- ler\n- escrever\n- rodar"} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Start() {
  const t = useTexts();
  const steps = [
    { Icon: Download, ...t.start.steps[0] },
    { Icon: PenLine, ...t.start.steps[1] },
    { Icon: Play, ...t.start.steps[2] },
  ];
  return (
    <section className="section" id="comecar">
      <div className="section-head reveal">
        <p className="section-kicker">{t.start.kicker}</p>
        <h2>{t.start.title}</h2>
      </div>
      <ol className="start">
        {steps.map(({ Icon, title, body }, i) => (
          <li key={title} className="reveal" style={{ transitionDelay: `${i * 80}ms` }}>
            <span className="start-icon"><Icon size={20} aria-hidden="true" /></span>
            <span className="start-body">
              <strong><span className="start-number">{i + 1}.</span> {title}</strong>
              <span>{body}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="start-more reveal">
        {t.start.more}
      </p>
    </section>
  );
}

export function Community() {
  const t = useTexts();
  return (
    <section className="section" id="comunidade">
      <div className="community reveal">
        <h2>{t.community.title}</h2>
        <p>{t.community.text}</p>
        <div className="community-links">
          <a className="button button-primary button-big" href={site.discord}><DiscordIcon size={18} /> {t.community.discord}</a>
          <a className="button button-ghost button-big" href={site.github}><GithubIcon size={18} /> {t.community.github}</a>
          <a className="button button-ghost button-big" href="/marketplace/"><Package size={18} aria-hidden="true" /> {t.community.packages}</a>
        </div>
      </div>
    </section>
  );
}

function footerColumns(t: ReturnType<typeof useTexts>) {
  const l = t.footer.links;
  return [
    { title: t.footer.columns[0], links: [["/docs/comecando/", l.start], ["/docs/", l.docs], ["#exemplos", l.examples], ["/docs/guias/desempenho/", l.performance]] },
    { title: t.footer.columns[1], links: [["/marketplace/", l.packages], ["/docs/guias/editores/", l.editors], ["/docs/guias/deploy/", l.deploy], [site.releases, l.releases]] },
    { title: t.footer.columns[2], links: [[site.discord, "Discord"], [site.github, "GitHub"], ["/docs/guias/pacotes/", l.publish], [site.changelog, l.changes]] },
  ];
}

export function Footer({ release }: { release: Release | null }) {
  const t = useTexts();
  const lang = useLang();
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <a href={`/${lang}/`} className="footer-logo" aria-label={t.nav.home}><Logo width={84} /></a>
          <p>{t.footer.about}</p>
          <div className="footer-social">
            <a href={site.discord} aria-label="Discord da Jabu"><DiscordIcon size={18} /></a>
            <a href={site.github} aria-label="Jabu no GitHub"><GithubIcon size={18} /></a>
            <span className="footer-flag"><BrazilFlag width={22} /> {t.brasil.flag}</span>
          </div>
        </div>
        <nav className="footer-columns" aria-label={t.footer.nav}>
          {footerColumns(t).map((column) => (
            <div key={column.title}>
              <h3>{column.title}</h3>
              <ul>
                {column.links.map(([href, label]) => (
                  <li key={label}><a href={href}>{label}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="footer-bottom">
        <span>{t.footer.license}{release && <> · {lang === "en" ? "version" : "versão"} {release.version}</>}</span>
        <a className="footer-made" href="https://vinipires.dev">
          {t.footer.made} <Heart size={15} className="footer-heart" aria-label={t.footer.love} /> {t.footer.madeBy}
        </a>
      </div>
    </footer>
  );
}
