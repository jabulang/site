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
  return (
    <section className="hero" id="topo">
      <h1 className="reveal">
        Escreva como num script. <mark>Rode como programa de verdade.</mark>
      </h1>
      <p className="hero-lead reveal">
        A Jabu é uma linguagem simples de ler que vira C e sai como um executável nativo: liga em
        um milissegundo, roda sem nada instalado e avisa os erros <em>antes</em> de rodar.
      </p>
      <div className="hero-buttons reveal">
        <a className="button button-primary button-big" href="/docs/comecando/">
          <Rocket size={18} aria-hidden="true" /> Começar
        </a>
        <a className="button button-ghost button-big" href={site.docs}>
          <BookOpen size={18} aria-hidden="true" /> Documentação
        </a>
      </div>
      <div className="hero-install reveal">
        <Install />
      </div>
      <ul className="hero-platforms reveal">
        <li><Scale size={15} aria-hidden="true" /> Open source, licença MIT</li>
        <li><Feather size={15} aria-hidden="true" /> Executável de uns 17 KB</li>
        <li><Cpu size={15} aria-hidden="true" /> Também em ARM e Termux</li>
      </ul>
    </section>
  );
}

/* Why Jabu: what happens to your code, then how it compares with what people already use. */
type Cell = true | false | string;
const compare: { label: string; cells: [Cell, Cell, Cell, Cell] }[] = [
  { label: "Fácil de ler e de escrever", cells: [true, true, true, "mais verboso"] },
  { label: "Vira um executável nativo", cells: [true, false, false, true] },
  { label: "Roda sem nada instalado no servidor", cells: [true, false, false, true] },
  { label: "Esquecer de tratar um erro não compila", cells: [true, false, false, false] },
  { label: "Tempo pra abrir e fechar", cells: ["1,2 ms", "15 ms", "30 ms", "1,4 ms"] },
  { label: "Memória nas chamadas de função", cells: ["1,4 MB", "11 MB", "39 MB", "1,8 MB"] },
  { label: "Tamanho do programa", cells: ["17 KB", "precisa do Python", "precisa do Node", "uns 2 MB"] },
];
const compareLanguages: Language[] = ["Jabu", "Python", "Node", "Go"];

function CompareCell({ value }: { value: Cell }) {
  if (value === true) return <span className="compare-yes"><Check size={18} aria-label="sim" /></span>;
  if (value === false) return <span className="compare-no"><Minus size={18} aria-label="não" /></span>;
  return <span className="compare-text">{value}</span>;
}

export function Why() {
  const steps = [
    { Icon: PenLine, file: "main.jabu", title: "Você escreve", text: "Código curto, com tipos que a Jabu descobre sozinha." },
    { Icon: ShieldCheck, file: "main.c", title: "A Jabu confere", text: "Os erros aparecem antes de rodar, e tudo vira C." },
    { Icon: Zap, file: "main", title: "Sai um executável", text: "Um arquivo só, pronto pra copiar pro servidor." },
  ];
  return (
    <section className="section why" id="porque">
      <div className="section-head reveal">
        <p className="section-kicker">Por que a Jabu</p>
        <h2>Fácil como um script, entregue como um programa</h2>
        <p>
          Linguagem fácil costuma precisar de algo instalado pra rodar, como o Node ou o Python. Linguagem rápida costuma
          pedir mais do seu tempo. A Jabu junta os dois lados.
        </p>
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

      <p className="compare-hint"><MoveHorizontal size={15} aria-hidden="true" /> Arraste a tabela pro lado pra ver as outras</p>
      <div className="compare reveal" role="region" aria-label="Comparação com outras linguagens" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col"><span className="visually-hidden">O que importa</span></th>
              {compareLanguages.map((name) => (
                <th key={name} scope="col" className={name === "Jabu" ? "is-jabu" : undefined}>
                  <span className="compare-lang"><LanguageMark name={name} size={20} />{name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compare.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {row.cells.map((cell, i) => (
                  <td key={compareLanguages[i]} className={i === 0 ? "is-jabu" : undefined}><CompareCell value={cell} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="compare-note reveal">Os números saem do benchmark logo abaixo, medidos na mesma máquina.</p>
    </section>
  );
}

function formatMs(ms: number) {
  return ms < 10 ? `${ms.toLocaleString("pt-BR")} ms` : `${Math.round(ms).toLocaleString("pt-BR")} ms`;
}

export function Bench() {
  const [current, setCurrent] = useState(bench[0].id);
  const test = bench.find((t) => t.id === current) ?? bench[0];
  const fastest = Math.min(...test.rows.map((r) => r.ms));
  const fib = bench[0].rows;
  const ms = (name: string) => fib.find((r) => r.name === name)?.ms ?? 1;
  const mb = (name: string) => fib.find((r) => r.name === name)?.mb ?? 1;
  const stats = [
    { big: `${Math.round(ms("Python") / ms("Jabu"))}x`, text: "mais rápida que o Python chamando funções" },
    { big: `${(ms("Node") / ms("Jabu")).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}x`, text: "mais rápida que o Node no mesmo teste" },
    { big: `${Math.round(mb("Node") / mb("Jabu"))}x`, text: "menos memória que o Node" },
  ];
  return (
    <section className="section bench" id="desempenho">
      <div className="section-head reveal">
        <p className="section-kicker">Desempenho</p>
        <h2>
          No nível do <span className="tx-go">Go</span>, muito à frente do <span className="tx-node">Node</span> e do{" "}
          <span className="tx-python">Python</span>
        </h2>
        <p>
          Os mesmos programas nas mesmas linguagens, na mesma máquina e sempre na mesma ordem. O C vem primeiro
          porque é o teto: a Jabu vira C. Quanto maior a barra, mais rápido.
        </p>
      </div>

      <div className="bench-layout">
        <ul className="bench-stats reveal">
          {stats.map((s) => (
            <li key={s.text}><strong>{s.big}</strong><span>{s.text}</span></li>
          ))}
        </ul>

        <div className="bench-chart reveal">
          <div className="bench-tabs" role="tablist" aria-label="Testes">
            {bench.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={t.id === current} className="bench-tab" onClick={() => setCurrent(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
          <p className="bench-about">{test.about}</p>
          <ul className="bench-rows" role="tabpanel">
            {test.rows.map((row) => (
              <li key={row.label ?? row.name} className={`bench-row bench-${row.name.toLowerCase()}`}>
                <span className="bench-name"><LanguageMark name={row.name} size={18} />{row.label ?? row.name}</span>
                <span className="bench-track">
                  <span className="bench-bar" style={{ width: `${Math.max(1.5, (fastest / row.ms) * 100)}%` }} />
                </span>
                <span className="bench-value">{formatMs(row.ms)}</span>
                <span className="bench-memory">{row.mb.toLocaleString("pt-BR")} MB</span>
              </li>
            ))}
          </ul>
          <p className="bench-explain">{test.note}</p>
        </div>
      </div>

      <details className="bench-faq reveal">
        <summary>Dá pra Jabu ser mais rápida que o C?</summary>
        <p>
          Não de verdade. A Jabu vira C e o mesmo gcc compila os dois, então o melhor possível é empatar, e é o que
          acontece pra ligar e quase acontece no mapa. Quando a Jabu ou o Go aparecem com 0,1 ms a menos que o C,
          é variação da medida, não vitória. O ganho da Jabu é chegar nesse nível escrevendo como num script, e
          ainda conferindo se a conta estourou e se a posição existe na lista, coisa que o C deixa passar.
        </p>
      </details>

      <p className="bench-note reveal">
        Linux, Intel Xeon de 2,1 GHz, mediana de 10 voltas, Jabu 1.12. O Bun compilado é o mesmo JavaScript num
        executável só, com <code>bun build --compile</code>.{" "}
        <a href="/docs/guias/desempenho/">Veja tudo e rode na sua máquina <ArrowRight size={14} aria-hidden="true" /></a>
      </p>
    </section>
  );
}

export function Tour() {
  const [current, setCurrent] = useState(examples[0].id);
  const example = examples.find((e) => e.id === current) ?? examples[0];
  return (
    <section className="section" id="exemplos">
      <div className="section-head reveal">
        <p className="section-kicker">Exemplos</p>
        <h2>Se você já viu Python ou JavaScript, vai ler de primeira</h2>
      </div>
      <div className="tour reveal">
        <div className="tour-tabs" role="tablist" aria-label="Exemplos de código">
          {examples.map((e) => (
            <button key={e.id} type="button" role="tab" aria-selected={e.id === current} className="tour-tab" onClick={() => setCurrent(e.id)}>
              {e.label}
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
  return (
    <section className="section" id="recursos">
      <div className="section-head reveal">
        <p className="section-kicker">Já vem junto</p>
        <h2>Tudo isso na instalação, sem pacote extra</h2>
        <p>Servidor, JSON, arquivos e criptografia saem de fábrica. Clica num card pra ver como usa.</p>
      </div>
      <ul className="features">
        {library.map((item, i) => {
          const Icon = featureIcons[item.icon as keyof typeof featureIcons] ?? Package;
          return (
            <li key={item.title} className={`feature reveal${item.wide ? " feature-wide" : ""}`} style={{ transitionDelay: `${(i % 4) * 60}ms` }}>
              <a href={item.href}>
                <span className="feature-head">
                  <span className="feature-icon"><Icon size={20} aria-hidden="true" /></span>
                  <strong>{item.title}</strong>
                </span>
                <span className="feature-text">{item.text}</span>
                {item.code && <pre className="feature-code"><code>{item.plain ? item.code : highlight(item.code)}</code></pre>}
                <span className="feature-more" aria-hidden="true">Ver como usa <ArrowRight size={14} /></span>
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
  const points: { Icon: typeof BookOpen; text: ReactNode }[] = [
    { Icon: BookOpen, text: <>Documentação inteira em português, do básico ao deploy</> },
    { Icon: Users, text: <>Comunidade no Discord, falando a nossa língua</> },
    { Icon: Type, text: <>Acento no nome das coisas: <code>let preço = 10</code></> },
  ];
  return (
    <section className="section" id="brasil">
      <div className="brasil reveal">
        <div className="brasil-text">
          <p className="brasil-kicker"><BrazilFlag width={26} /> Feita no Brasil</p>
          <h2>Do pé de jabuticaba pro seu terminal</h2>
          <p>
            O nome vem da jabuticaba, fruta nativa daqui. A linguagem nasceu no Brasil, é pensada pra quem fala
            português e é aberta pra quem quiser usar.
          </p>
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
  const steps = [
    { Icon: Download, title: "Instale", body: <>Cole o <a href="#instalar">comando de instalação</a> no terminal.</> },
    { Icon: PenLine, title: "Escreva", body: <>Crie <code>ola.jabu</code> com <code>fn main() &#123; print("Olá!") &#125;</code></> },
    { Icon: Play, title: "Rode", body: <>No terminal: <code>jabu run ola.jabu</code></> },
  ];
  return (
    <section className="section" id="comecar">
      <div className="section-head reveal">
        <p className="section-kicker">Começando</p>
        <h2>Do zero ao primeiro programa em um minuto</h2>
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
        Depois disso, a <a href="/docs/comecando/">documentação</a> vai do básico até colocar uma API no ar.
      </p>
    </section>
  );
}

export function Community() {
  return (
    <section className="section" id="comunidade">
      <div className="community reveal">
        <h2>Feita junto com a comunidade</h2>
        <p>
          A Jabu é open source. No Discord a gente tira dúvida, mostra projeto e decide o que entra na próxima
          versão: muita coisa desta página foi pedido de lá.
        </p>
        <div className="community-links">
          <a className="button button-primary button-big" href={site.discord}><DiscordIcon size={18} /> Entrar no Discord</a>
          <a className="button button-ghost button-big" href={site.github}><GithubIcon size={18} /> Ver no GitHub</a>
          <a className="button button-ghost button-big" href="/marketplace/"><Package size={18} aria-hidden="true" /> Ver os pacotes</a>
        </div>
      </div>
    </section>
  );
}

export const footerColumns = [
  {
    title: "Linguagem",
    links: [
      ["/docs/comecando/", "Começando"],
      ["/docs/", "Documentação"],
      ["/#exemplos", "Exemplos"],
      ["/docs/guias/desempenho/", "Desempenho"],
    ],
  },
  {
    title: "Ecossistema",
    links: [
      ["/marketplace/", "Pacotes"],
      ["/docs/guias/editores/", "Editores e VS Code"],
      ["/docs/guias/deploy/", "Deploy e Docker"],
      [site.releases, "Versões"],
    ],
  },
  {
    title: "Comunidade",
    links: [
      [site.discord, "Discord"],
      [site.github, "GitHub"],
      ["/docs/guias/pacotes/", "Publicar um pacote"],
      [site.changelog, "O que mudou"],
    ],
  },
] as const;

export function Footer({ release }: { release: Release | null }) {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <a href="/" className="footer-logo" aria-label="Jabu, ir para o início"><Logo width={84} /></a>
          <p>Uma linguagem simples de ler que vira um executável nativo.</p>
          <div className="footer-social">
            <a href={site.discord} aria-label="Discord da Jabu"><DiscordIcon size={18} /></a>
            <a href={site.github} aria-label="Jabu no GitHub"><GithubIcon size={18} /></a>
            <span className="footer-flag"><BrazilFlag width={22} /> Feita no Brasil</span>
          </div>
        </div>
        <nav className="footer-columns" aria-label="Rodapé">
          {footerColumns.map((column) => (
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
        <span>Open source, licença MIT{release && <> · versão {release.version}</>}</span>
        <a className="footer-made" href="https://vinipires.dev">
          Feito com <Heart size={15} className="footer-heart" aria-label="amor" /> por vinipires.dev
        </a>
      </div>
    </footer>
  );
}
