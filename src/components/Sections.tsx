import type { ReactNode } from "react";
import { site } from "../site";
import type { Release } from "../useLatestRelease";
import { C, Dollar, Err, F, Jabu, K, N, Ok, S, T, Window } from "./Code";
import {
  AlertIcon,
  ArrowIcon,
  BoltIcon,
  CodeIcon,
  DiscordIcon,
  GithubIcon,
  JabuMark,
  ShieldIcon,
  TerminalIcon,
  TypeIcon,
} from "./Icons";
import { Install } from "./Install";

export function Hero({ release }: { release: Release | null }) {
  return (
    <section className="hero" id="topo">
      <div className="hero-glow" aria-hidden="true" />
      <div className="container hero-inner">
        <img className="hero-logo" src="/logo.svg" alt="" width="360" height="165" />
        <h1>
          Nativa por <span>natureza</span>.
        </h1>
        <p className="hero-lead">
          Jabu é uma linguagem de programação compilada, simples de ler e rápida de rodar.
          Seu código vira um programa nativo, sem precisar de Node ou Python.
        </p>
        <Install />
        <p className="hero-meta">
          Open source · Windows e Linux · <a href={site.docs}>Documentação</a>
          {release && (
            <>
              {" · "}
              <a href={site.changelog}>Novidades da {release.version}</a>
            </>
          )}
        </p>
      </div>
    </section>
  );
}

export function Example() {
  return (
    <section className="section" id="exemplo">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">Exemplo</p>
          <h2>Fácil de ler. Rápida de rodar.</h2>
          <p>Se você já programou em JavaScript, TypeScript ou Python, vai entender a Jabu na primeira leitura.</p>
        </header>
        <div className="example">
          <Window title="tarefas.jabu" icon={<JabuMark size={15} />}>
            <K>struct</K> <T>Task</T> {"{"}{"\n"}
            {"    "}title: <T>str</T>{"\n"}
            {"    "}done: <T>bool</T>{"\n"}
            {"}"}{"\n\n"}
            <K>fn</K> <F>main</F>() {"{"}{"\n"}
            {"    "}<K>var</K> tasks: [<T>Task</T>] = []{"\n"}
            {"    "}tasks.<F>add</F>(<T>Task</T> {"{"} title: <S>"Estudar"</S>, done: <N>true</N> {"}"}){"\n"}
            {"    "}tasks.<F>add</F>(<T>Task</T> {"{"} title: <S>"Codar"</S>, done: <N>false</N> {"}"}){"\n\n"}
            {"    "}<K>for</K> task <K>in</K> tasks {"{"}{"\n"}
            {"        "}<K>if</K> task.done {"{"}{"\n"}
            {"            "}<F>print</F>(<S>"[x] </S>{"{task.title}"}<S>"</S>){"\n"}
            {"        "}{"}"} <K>else</K> {"{"}{"\n"}
            {"            "}<F>print</F>(<S>"[ ] </S>{"{task.title}"}<S>"</S>){"\n"}
            {"        "}{"}"}{"\n"}
            {"    "}{"}"}{"\n\n"}
            {"    "}<F>print</F>(<S>"Total: </S>{"{tasks.length}"}<S>"</S>){"\n"}
            {"}"}
          </Window>
          <Window title="terminal" icon={<TerminalIcon size={15} />} className="window-terminal">
            <Dollar /> <Jabu /> run tarefas.jabu{"\n"}
            [x] Estudar{"\n"}
            [ ] Codar{"\n"}
            Total: 2{"\n\n"}
            <Dollar /> <Jabu /> build tarefas.jabu{"\n"}
            <Ok>✓</Ok> build/tarefas{"\n\n"}
            <Dollar /> ./build/tarefas{"\n"}
            [x] Estudar{"\n"}
            [ ] Codar{"\n"}
            Total: 2
          </Window>
        </div>
      </div>
    </section>
  );
}

function Feature({ icon, title, children, code }: { icon: ReactNode; title: string; children: ReactNode; code: ReactNode }) {
  return (
    <article className="feature">
      <div className="feature-icon" aria-hidden="true">{icon}</div>
      <h3>{title}</h3>
      <p>{children}</p>
      <pre className="feature-code">{code}</pre>
    </article>
  );
}

export function Features() {
  return (
    <section className="section" id="por-que">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">Por que Jabu</p>
          <h2>O que deveria funcionar, funciona.</h2>
          <p>E o que daria errado, a Jabu avisa antes, com uma mensagem que diz como resolver.</p>
        </header>
        <div className="features">
          <Feature
            icon={<BoltIcon size={22} />}
            title="Programa nativo"
            code={<><Dollar /> <Jabu /> build app.jabu{"\n"}<Ok>✓</Ok> build/app</>}
          >
            Seu código vira um executável de verdade. Quem usa seu programa não precisa instalar Node, Python nem a Jabu.
          </Feature>
          <Feature
            icon={<AlertIcon size={22} />}
            title="Erros antes de rodar"
            code={<><Err>error:</Err> cannot add str and int,{"\n"}use "{"{}"}" to put values in text</>}
          >
            Tipos e nomes são conferidos ao compilar, com a linha do problema e uma dica de como resolver.
          </Feature>
          <Feature
            icon={<ShieldIcon size={22} />}
            title="Sem surpresas"
            code={<><Err>panic:</Err> index 3 is outside the list{"\n"}(length 3)</>}
          >
            Número grande demais ou lista fora do limite param o programa com uma mensagem clara, em vez de dar um resultado errado em silêncio.
          </Feature>
          <Feature
            icon={<TypeIcon size={22} />}
            title="Texto do jeito certo"
            code={<><S>"Antônio"</S>.length    <C>// 7</C>{"\n"}<S>"ação"</S>.<F>upper</F>()     <C>// "AÇÃO"</C></>}
          >
            Acentos e emojis contam como você espera. Feita para quem escreve em português.
          </Feature>
        </div>
      </div>
    </section>
  );
}

export function Steps() {
  return (
    <section className="section" id="comecar">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">Começar</p>
          <h2>Do zero ao primeiro programa em um minuto</h2>
        </header>
        <ol className="steps">
          <li>
            <h3>Instale</h3>
            <p>Cole o comando de instalação no terminal. Ele coloca o <code>jabu</code> no seu PATH.</p>
            <a className="link-arrow" href="#instalar">Ver comando <ArrowIcon size={16} /></a>
          </li>
          <li>
            <h3>Escreva</h3>
            <p>Crie um arquivo <code>ola.jabu</code>:</p>
            <pre className="step-code"><K>fn</K> <F>main</F>() {"{"}{"\n"}{"    "}<F>print</F>(<S>"Olá!"</S>){"\n"}{"}"}</pre>
          </li>
          <li>
            <h3>Rode</h3>
            <p>No terminal, na pasta do arquivo:</p>
            <pre className="step-code"><Dollar /> <Jabu /> run ola.jabu{"\n"}Olá!</pre>
          </li>
        </ol>
      </div>
    </section>
  );
}

export function Community() {
  return (
    <section className="section" id="comunidade">
      <div className="container">
        <div className="community">
          <img className="community-mark" src="/simbolo.svg" alt="" width="72" height="72" />
          <h2>Feita no Brasil, aberta para todos</h2>
          <p>
            A Jabu é open source e cresce junto com a comunidade. Chegue para tirar dúvidas,
            mostrar o que fez e ajudar a decidir o futuro da linguagem.
          </p>
          <div className="community-links">
            <a className="community-card" href={site.discord}>
              <DiscordIcon size={26} />
              <span><strong>Discord</strong><small>Converse com a comunidade</small></span>
            </a>
            <a className="community-card" href={site.github}>
              <GithubIcon size={26} />
              <span><strong>GitHub</strong><small>Código, versões e ideias</small></span>
            </a>
            <a className="community-card" href={site.vscode}>
              <CodeIcon size={26} />
              <span><strong>VS Code</strong><small>Cores e atalhos para .jabu</small></span>
            </a>
          </div>
          <p className="community-note">
            A Jabu está no começo e ainda vai mudar bastante. Programas feitos hoje podem precisar de ajustes nas próximas versões.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Footer({ release }: { release: Release | null }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <img src="/logo.svg" alt="Jabu" width="96" height="44" />
            <p>Nativa por natureza. Uma linguagem compilada, simples e rápida, feita no Brasil.</p>
            <div className="footer-social">
              <a href={site.discord} aria-label="Discord"><DiscordIcon size={20} /></a>
              <a href={site.github} aria-label="GitHub"><GithubIcon size={20} /></a>
              <a href={site.vscode} aria-label="Extensão para VS Code"><CodeIcon size={20} /></a>
            </div>
          </div>
          <nav className="footer-col" aria-label="Linguagem">
            <h3>Linguagem</h3>
            <a href="#instalar">Instalar</a>
            <a href={site.docs}>Documentação</a>
            <a href={site.examples}>Exemplos</a>
            <a href={site.changelog}>Novidades</a>
            <a href={site.releases}>Versões</a>
          </nav>
          <nav className="footer-col" aria-label="Comunidade">
            <h3>Comunidade</h3>
            <a href={site.discord}>Discord</a>
            <a href={site.org}>GitHub</a>
            <a href={site.vscode}>Extensão para VS Code</a>
          </nav>
          <nav className="footer-col" aria-label="Projeto">
            <h3>Projeto</h3>
            <a href={site.github}>Código-fonte</a>
            <a href={`${site.github}/issues`}>Reportar um problema</a>
            <a href={site.license}>Licença MIT</a>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Jabu. Feito no Brasil.</span>
          <span>{release ? `Versão ${release.version}` : "Open source, licença MIT"}</span>
        </div>
      </div>
    </footer>
  );
}
