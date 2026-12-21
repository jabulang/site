import { useEffect, useState } from "react";
import { installers, type Platform } from "../site";
import { CheckIcon, CopyIcon, LinuxIcon, WindowsIcon } from "./Icons";

const icons = { windows: WindowsIcon, linux: LinuxIcon };

export function Install() {
  const [platform, setPlatform] = useState<Platform>("windows");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!/Windows/i.test(navigator.userAgent)) setPlatform("linux");
  }, []);

  const current = installers[platform];
  const command = `${current.tool}${current.rest}`;

  const copy = () => {
    navigator.clipboard?.writeText(command).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }, () => undefined);
  };

  return (
    <div className="install" id="instalar">
      <div className="install-tabs" role="tablist" aria-label="Escolha seu sistema">
        {(Object.keys(installers) as Platform[]).map((key) => {
          const Icon = icons[key];
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={platform === key}
              className="install-tab"
              onClick={() => setPlatform(key)}
            >
              <Icon size={16} />
              {installers[key].label}
            </button>
          );
        })}
      </div>
      <div className="install-box" role="tabpanel">
        <code className="install-command">
          <span className="prompt">{current.prompt}</span>{" "}
          <span className="cmd">{current.tool}</span>
          <span className="rest">{current.rest}</span>
        </code>
        <button type="button" className="install-copy" onClick={copy} aria-label="Copiar comando">
          {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
          <span>{copied ? "Copiado" : "Copiar"}</span>
        </button>
      </div>
      <p className="install-note">{current.note}</p>
    </div>
  );
}
