import { useState } from "react";
import { examples, heroExample, library } from "../examples";
import { site } from "../site";
import type { Release } from "../useLatestRelease";
import { highlight } from "./highlight";
import { DiscordIcon, GithubIcon } from "./Icons";
import { Install } from "./Install";

function CodeWindow({ file, code, command, output }: { file: string; code: string; command: string; output: string }) {
  return (
    <figure className="code-window">
      <figcaption className="code-window-bar">
        <span className="code-window-dots" aria-hidden="true"><i /><i /><i /></span>
        <span>{file}</span>
      </figcaption>
      <pre className="code-window-code"><code>{highlight(code)}</code></pre>
      <div className="code-window-run">
        <pre><code><span className="tk-dollar">$</span> {command}{"\n"}<span className="code-window-output">{output}</span></code></pre>
      </div>
    </figure>
  );
}

export function Hero({ release }: { release: Release | null }) {
  return (
    <section className="hero" id="topo">
      <div className="hero-text">
        <p className="hero-tag">
          Linguagem de programação feita no Brasil
          {release && <> · <a href={release.url}>v{release.version}</a></>}
        </p>
        <h1>Simples de escrever.<br /><span>Nativa pra rodar.</span></h1>
        <p className="hero-lead">
          A Jabu transforma seu código num programa de verdade, que roda sem precisar de mais nada instalado.
          Já vem com servidor web, JSON e arquivos, e avisa os erros antes de rodar.
        </p>
        <div className="hero-buttons">
          <a className="button button-primary" href="/docs/comecando/">Começar</a>
          <a className="button button-ghost" href={site.docs}>Documentação</a>
        </div>
        <Install />
      </div>
      <div className="hero-code">
        <CodeWindow {...heroExample} />
      </div>
    </section>
  );
}

export function Tour() {
  const [current, setCurrent] = useState(examples[0].id);
  const example = examples.find((e) => e.id === current) ?? examples[0];
  return (
    <section className="section" id="exemplos">
      <div className="section-head">
        <h2>Um pouco de Jabu</h2>
        <p>Se você já viu Python ou JavaScript, vai ler isso de primeira.</p>
      </div>
      <div className="tour">
        <div className="tour-tabs" role="tablist" aria-label="Exemplos de código">
          {examples.map((e) => (
            <button
              key={e.id}
              type="button"
              role="tab"
              aria-selected={e.id === current}
              className="tour-tab"
              onClick={() => setCurrent(e.id)}
            >
              {e.label}
            </button>
          ))}
        </div>
        <div role="tabpanel">
          <CodeWindow file={example.file} code={example.code} command={`jabu run ${example.file}`} output={example.output} />
        </div>
      </div>
    </section>
  );
}

export function Library() {
  return (
    <section className="section" id="recursos">
      <div className="section-head">
        <h2>O que já vem junto</h2>
        <p>Tudo isso está na instalação. Clica pra ver como usa.</p>
      </div>
      <ul className="library">
        {library.map((item) => (
          <li key={item.title}>
            <a href={item.href}>
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Start() {
  return (
    <section className="section" id="comecar">
      <div className="section-head">
        <h2>Começando</h2>
      </div>
      <ol className="start">
        <li>
          <strong>Instale</strong>
          <span>Cola o <a href="#instalar">comando de instalação</a> no terminal.</span>
        </li>
        <li>
          <strong>Escreva</strong>
          <span>Cria um arquivo <code>ola.jabu</code> com <code>fn main() &#123; print("Olá!") &#125;</code></span>
        </li>
        <li>
          <strong>Rode</strong>
          <span>No terminal: <code>jabu run ola.jabu</code></span>
        </li>
      </ol>
      <p className="start-more">
        Depois disso, a <a href="/docs/comecando/">documentação</a> vai do básico até colocar uma API no ar.
      </p>
    </section>
  );
}

export function Community() {
  return (
    <section className="section community" id="comunidade">
      <h2>Feita junto com a comunidade</h2>
      <p>
        A Jabu é open source. No Discord a gente tira dúvida, mostra projeto e decide o que vem na próxima versão.
      </p>
      <div className="community-links">
        <a className="button button-primary" href={site.discord}><DiscordIcon size={18} /> Entrar no Discord</a>
        <a className="button button-ghost" href={site.github}><GithubIcon size={18} /> Ver no GitHub</a>
      </div>
    </section>
  );
}

export function Footer({ release }: { release: Release | null }) {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <a href="/" className="footer-logo" aria-label="Jabu"><img src="/logo.svg" alt="Jabu" width="70" height="32" /></a>
        <nav className="footer-links" aria-label="Rodapé">
          <a href={site.docs}>Documentação</a>
          <a href={site.examples}>Exemplos</a>
          <a href={site.releases}>Versões</a>
          <a href={site.vscode}>Extensão do VS Code</a>
          <a href={site.discord}>Discord</a>
          <a href={site.github}>GitHub</a>
        </nav>
        <p className="footer-note">
          Open source, licença MIT{release && <> · versão {release.version}</>}
        </p>
      </div>
    </footer>
  );
}
