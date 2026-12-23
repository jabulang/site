import { createContext, type ReactNode, useContext } from "react";

/* The home page in Portuguese (/pt/) and in English (/en/). "/" sends you to one of them, by the
   language you picked last (cookie "jabu-lang") or by the language of your browser: see
   server/index.mjs. The docs and the package pages are in Portuguese only for now. */

export type Lang = "pt" | "en";
export const langs: Lang[] = ["pt", "en"];

export function langFromPath(path: string): Lang {
  return /^\/en(\/|$)/.test(path) ? "en" : "pt";
}

const LangContext = createContext<Lang>("pt");
export const LangProvider = LangContext.Provider;
export const useLang = () => useContext(LangContext);

/* Picks the language: remembered in a cookie (read by the server) and goes to its page. */
export function chooseLang(lang: Lang) {
  document.cookie = `jabu-lang=${lang}; path=/; max-age=31536000; samesite=lax`;
  try {
    localStorage.setItem("jabu-lang", lang);
  } catch {
    /* the cookie is enough */
  }
  const { pathname, hash } = window.location;
  if (/^\/(pt|en)(\/|$)/.test(pathname) || pathname === "/") {
    window.location.assign(`/${lang}/${hash}`);
  } else if (lang === "en") {
    // docs and packages are only in Portuguese: English goes to the English home
    window.location.assign("/en/");
  }
}

type Texts = {
  skip: string;
  nav: { docs: string; packages: string; examples: string; performance: string; community: string; install: string; installLong: string; home: string; version: string; menuOpen: string; menuClose: string; main: string };
  theme: string;
  language: string;
  hero: { title: ReactNode; lead: ReactNode; start: string; docs: string; points: [string, string, string] };
  install: { choose: string; copy: string; copied: string };
  why: {
    kicker: string; title: string; text: string;
    steps: [{ title: string; text: string }, { title: string; text: string }, { title: string; text: string }];
    hint: string; region: string; whatMatters: string; yes: string; no: string;
    rows: string[]; verbose: string; needsPython: string; needsNode: string; about2mb: string; note: string;
  };
  bench: { kicker: string; title: ReactNode; text: string; tests: string; stats: [string, string, string]; question: string; answer: string; note: ReactNode; more: string };
  tour: { kicker: string; title: string; tabs: string };
  library: { kicker: string; title: string; text: string; more: string };
  brasil: { kicker: string; title: string; text: string; points: [ReactNode, ReactNode, ReactNode]; flag: string };
  start: { kicker: string; title: string; steps: [{ title: string; body: ReactNode }, { title: string; body: ReactNode }, { title: string; body: ReactNode }]; more: ReactNode };
  community: { title: string; text: string; discord: string; github: string; packages: string };
  footer: {
    about: string; made: string; madeBy: string; love: string; license: string; nav: string;
    columns: [string, string, string];
    links: { start: string; docs: string; examples: string; performance: string; packages: string; editors: string; deploy: string; releases: string; publish: string; changes: string };
  };
};

export const texts: Record<Lang, Texts> = {
  pt: {
    skip: "Pular para o conteúdo",
    nav: {
      docs: "Documentação", packages: "Pacotes", examples: "Exemplos", performance: "Desempenho", community: "Comunidade",
      install: "Instalar", installLong: "Instalar a Jabu", home: "Jabu, ir para o início", version: "Ver o que mudou nesta versão",
      menuOpen: "Abrir menu", menuClose: "Fechar menu", main: "Principal",
    },
    theme: "Trocar entre tema claro e escuro",
    language: "Idioma",
    hero: {
      title: <>Escreva como num script. <mark>Rode como programa de verdade.</mark></>,
      lead: <>A Jabu é uma linguagem simples de ler que vira C e sai como um executável nativo: liga em um milissegundo, roda sem nada instalado e avisa os erros <em>antes</em> de rodar.</>,
      start: "Começar",
      docs: "Documentação",
      points: ["Open source, licença MIT", "Executável de uns 17 KB", "Também em ARM e Termux"],
    },
    install: { choose: "Escolha seu sistema", copy: "Copiar comando", copied: "Copiado" },
    why: {
      kicker: "Por que a Jabu",
      title: "Fácil como um script, entregue como um programa",
      text: "Linguagem fácil costuma precisar de algo instalado pra rodar, como o Node ou o Python. Linguagem rápida costuma pedir mais do seu tempo. A Jabu junta os dois lados.",
      steps: [
        { title: "Você escreve", text: "Código curto, com tipos que a Jabu descobre sozinha." },
        { title: "A Jabu confere", text: "Os erros aparecem antes de rodar, e tudo vira C." },
        { title: "Sai um executável", text: "Um arquivo só, pronto pra copiar pro servidor." },
      ],
      hint: "Arraste a tabela pro lado pra ver as outras",
      region: "Comparação com outras linguagens",
      whatMatters: "O que importa",
      yes: "sim",
      no: "não",
      rows: [
        "Fácil de ler e de escrever",
        "Vira um executável nativo",
        "Roda sem nada instalado no servidor",
        "Esquecer de tratar um erro não compila",
        "Tempo pra abrir e fechar",
        "Memória nas chamadas de função",
        "Tamanho do programa",
      ],
      verbose: "mais verboso",
      needsPython: "precisa do Python",
      needsNode: "precisa do Node",
      about2mb: "uns 2 MB",
      note: "Os números saem do benchmark logo abaixo, medidos na mesma máquina.",
    },
    bench: {
      kicker: "Desempenho",
      title: <>No nível do <span className="tx-go">Go</span>, muito à frente do <span className="tx-node">Node</span> e do <span className="tx-python">Python</span></>,
      text: "Os mesmos programas nas mesmas linguagens, na mesma máquina e sempre na mesma ordem. O C vem primeiro porque é o teto: a Jabu vira C. Quanto maior a barra, mais rápido.",
      tests: "Testes",
      stats: ["mais rápida que o Python chamando funções", "mais rápida que o Node no mesmo teste", "menos memória que o Node"],
      question: "Dá pra Jabu ser mais rápida que o C?",
      answer: "Não de verdade. A Jabu vira C e o mesmo gcc compila os dois, então o melhor possível é empatar, e é o que acontece pra ligar e quase acontece no mapa. Quando a Jabu ou o Go aparecem com 0,1 ms a menos que o C, é variação da medida, não vitória. O ganho da Jabu é chegar nesse nível escrevendo como num script, e ainda conferindo se a conta estourou e se a posição existe na lista, coisa que o C deixa passar.",
      note: <>Linux, Intel Xeon de 2,1 GHz, mediana de 10 voltas, Jabu 1.12. O Bun compilado é o mesmo JavaScript num executável só, com <code>bun build --compile</code>.</>,
      more: "Veja tudo e rode na sua máquina",
    },
    tour: { kicker: "Exemplos", title: "Se você já viu Python ou JavaScript, vai ler de primeira", tabs: "Exemplos de código" },
    library: {
      kicker: "Já vem junto",
      title: "Tudo isso na instalação, sem pacote extra",
      text: "Servidor, JSON, arquivos e criptografia saem de fábrica. Clica num card pra ver como usa.",
      more: "Ver como usa",
    },
    brasil: {
      kicker: "Feita no Brasil",
      title: "Do pé de jabuticaba pro seu terminal",
      text: "O nome vem da jabuticaba, fruta nativa daqui. A linguagem nasceu no Brasil, é pensada pra quem fala português e é aberta pra quem quiser usar.",
      points: [
        <>Documentação inteira em português, do básico ao deploy</>,
        <>Comunidade no Discord, falando a nossa língua</>,
        <>Acento no nome das coisas: <code>let preço = 10</code></>,
      ],
      flag: "Feita no Brasil",
    },
    start: {
      kicker: "Começando",
      title: "Do zero ao primeiro programa em um minuto",
      steps: [
        { title: "Instale", body: <>Cole o <a href="#instalar">comando de instalação</a> no terminal.</> },
        { title: "Escreva", body: <>Crie <code>ola.jabu</code> com <code>fn main() &#123; print("Olá!") &#125;</code></> },
        { title: "Rode", body: <>No terminal: <code>jabu run ola.jabu</code></> },
      ],
      more: <>Depois disso, a <a href="/docs/comecando/">documentação</a> vai do básico até colocar uma API no ar.</>,
    },
    community: {
      title: "Feita junto com a comunidade",
      text: "A Jabu é open source. No Discord a gente tira dúvida, mostra projeto e decide o que entra na próxima versão: muita coisa desta página foi pedido de lá.",
      discord: "Entrar no Discord",
      github: "Ver no GitHub",
      packages: "Ver os pacotes",
    },
    footer: {
      about: "Uma linguagem simples de ler que vira um executável nativo.",
      made: "Feito com",
      madeBy: "por vinipires.dev",
      love: "amor",
      license: "Open source, licença MIT",
      nav: "Rodapé",
      columns: ["Linguagem", "Ecossistema", "Comunidade"],
      links: {
        start: "Começando", docs: "Documentação", examples: "Exemplos", performance: "Desempenho", packages: "Pacotes",
        editors: "Editores e VS Code", deploy: "Deploy e Docker", releases: "Versões", publish: "Publicar um pacote", changes: "O que mudou",
      },
    },
  },
  en: {
    skip: "Skip to content",
    nav: {
      docs: "Docs", packages: "Packages", examples: "Examples", performance: "Performance", community: "Community",
      install: "Install", installLong: "Install Jabu", home: "Jabu, go to the start", version: "See what changed in this version",
      menuOpen: "Open menu", menuClose: "Close menu", main: "Main",
    },
    theme: "Switch between light and dark theme",
    language: "Language",
    hero: {
      title: <>Write it like a script. <mark>Run it like a real program.</mark></>,
      lead: <>Jabu is a language that is simple to read, turns into C and comes out as a native executable: it starts in a millisecond, runs with nothing installed and shows your errors <em>before</em> it runs.</>,
      start: "Get started",
      docs: "Docs",
      points: ["Open source, MIT license", "An executable of about 17 KB", "Also on ARM and Termux"],
    },
    install: { choose: "Choose your system", copy: "Copy command", copied: "Copied" },
    why: {
      kicker: "Why Jabu",
      title: "Easy like a script, shipped like a program",
      text: "Easy languages usually need something installed to run, like Node or Python. Fast languages usually ask for more of your time. Jabu brings both sides together.",
      steps: [
        { title: "You write", text: "Short code, with types Jabu figures out by itself." },
        { title: "Jabu checks", text: "Errors show up before it runs, and it all turns into C." },
        { title: "Out comes an executable", text: "One single file, ready to copy to the server." },
      ],
      hint: "Drag the table sideways to see the others",
      region: "Comparison with other languages",
      whatMatters: "What matters",
      yes: "yes",
      no: "no",
      rows: [
        "Easy to read and write",
        "Becomes a native executable",
        "Runs with nothing installed on the server",
        "Forgetting to handle an error doesn't compile",
        "Time to start and exit",
        "Memory with function calls",
        "Program size",
      ],
      verbose: "more verbose",
      needsPython: "needs Python",
      needsNode: "needs Node",
      about2mb: "about 2 MB",
      note: "The numbers come from the benchmark right below, measured on the same machine.",
    },
    bench: {
      kicker: "Performance",
      title: <>On par with <span className="tx-go">Go</span>, far ahead of <span className="tx-node">Node</span> and <span className="tx-python">Python</span></>,
      text: "The same programs in the same languages, on the same machine and always in the same order. C comes first because it is the ceiling: Jabu turns into C. The longer the bar, the faster.",
      tests: "Tests",
      stats: ["faster than Python calling functions", "faster than Node in the same test", "less memory than Node"],
      question: "Can Jabu be faster than C?",
      answer: "Not really. Jabu turns into C and the same gcc compiles both, so the best possible is a tie, which is what happens at startup and almost happens with the map. When Jabu or Go show up 0.1 ms ahead of C, that's measurement noise, not a win. What Jabu gives you is getting to that level while writing like in a script, and still checking that sums don't overflow and that list indexes exist, which C lets through.",
      note: <>Linux, Intel Xeon at 2.1 GHz, median of 10 runs, Jabu 1.12. Bun compiled is the same JavaScript as one executable, with <code>bun build --compile</code>.</>,
      more: "See everything and run it on your machine",
    },
    tour: { kicker: "Examples", title: "If you've seen Python or JavaScript, you'll read it right away", tabs: "Code examples" },
    library: {
      kicker: "Batteries included",
      title: "All of this comes with the install, no extra packages",
      text: "Web server, JSON, files and cryptography come built in. Click a card to see how to use it.",
      more: "See how to use it",
    },
    brasil: {
      kicker: "Made in Brazil",
      title: "From the jabuticaba tree to your terminal",
      text: "The name comes from the jabuticaba, a fruit native to Brazil. The language was born there, was made with Portuguese speakers in mind, and is open to anyone who wants to use it.",
      points: [
        <>The whole documentation in Portuguese, from the basics to deploying</>,
        <>A community on Discord, in Portuguese and English</>,
        <>Accents in names: <code>let preço = 10</code></>,
      ],
      flag: "Made in Brazil",
    },
    start: {
      kicker: "Getting started",
      title: "From zero to your first program in a minute",
      steps: [
        { title: "Install", body: <>Paste the <a href="#instalar">install command</a> in your terminal.</> },
        { title: "Write", body: <>Make <code>hello.jabu</code> with <code>fn main() &#123; print("Hello!") &#125;</code></> },
        { title: "Run", body: <>In the terminal: <code>jabu run hello.jabu</code></> },
      ],
      more: <>After that, the <a href="/docs/comecando/">docs</a> (in Portuguese) go from the basics to putting an API online.</>,
    },
    community: {
      title: "Made together with the community",
      text: "Jabu is open source. On Discord we answer questions, show projects and decide what goes into the next version: a lot of this page was asked for there.",
      discord: "Join the Discord",
      github: "See it on GitHub",
      packages: "See the packages",
    },
    footer: {
      about: "A language that is simple to read and turns into a native executable.",
      made: "Made with",
      madeBy: "by vinipires.dev",
      love: "love",
      license: "Open source, MIT license",
      nav: "Footer",
      columns: ["Language", "Ecosystem", "Community"],
      links: {
        start: "Getting started", docs: "Docs", examples: "Examples", performance: "Performance", packages: "Packages",
        editors: "Editors and VS Code", deploy: "Deploy and Docker", releases: "Releases", publish: "Publish a package", changes: "What changed",
      },
    },
  },
};

export const useTexts = () => texts[useLang()];
