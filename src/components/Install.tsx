import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { installers, type Platform } from "../site";
import { AppleIcon, LinuxIcon, WindowsIcon } from "./Icons";
import { useLang, useTexts } from "../i18n";

const icons = { windows: WindowsIcon, linux: LinuxIcon, mac: AppleIcon };

export function Install() {
  const t = useTexts();
  const lang = useLang();
  const [platform, setPlatform] = useState<Platform>("windows");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const agent = navigator.userAgent;
    if (/Mac OS X|Macintosh/i.test(agent)) setPlatform("mac");
    else if (!/Windows/i.test(agent)) setPlatform("linux");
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
      <div className="install-tabs" role="tablist" aria-label={t.install.choose}>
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
              <Icon size={15} />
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
        <button type="button" className="install-copy" onClick={copy} aria-label={copied ? t.install.copied : t.install.copy}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
      <p className="install-note">{current.note[lang]}</p>
    </div>
  );
}
