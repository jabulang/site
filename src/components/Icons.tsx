import { siDiscord, siGithub, siLinux } from "simple-icons";

type IconProps = { size?: number; className?: string };

function Brand({ path, size = 18, className, title }: IconProps & { path: string; title: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" role="img" aria-label={title}>
      <path d={path} />
    </svg>
  );
}

export const DiscordIcon = (props: IconProps) => <Brand path={siDiscord.path} title="Discord" {...props} />;
export const GithubIcon = (props: IconProps) => <Brand path={siGithub.path} title="GitHub" {...props} />;
export const LinuxIcon = (props: IconProps) => <Brand path={siLinux.path} title="Linux" {...props} />;

function Line({ size = 18, className, children, title }: IconProps & { children: React.ReactNode; title?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {children}
    </svg>
  );
}

export const WindowsIcon = (props: IconProps) => (
  <Line title="Windows" {...props}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <path d="M3 9h18M7 6.5h.01M10 6.5h.01" />
  </Line>
);

export const CodeIcon = (props: IconProps) => (
  <Line title="VS Code" {...props}>
    <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
  </Line>
);

export const TerminalIcon = (props: IconProps) => (
  <Line {...props}>
    <rect x="2.5" y="4" width="19" height="16" rx="2.5" />
    <path d="m7 9.5 3 2.5-3 2.5M12.5 15H17" />
  </Line>
);

export const BoltIcon = (props: IconProps) => (
  <Line {...props}>
    <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
  </Line>
);

export const AlertIcon = (props: IconProps) => (
  <Line {...props}>
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    <path d="M12 9v4M12 17h.01" />
  </Line>
);

export const ShieldIcon = (props: IconProps) => (
  <Line {...props}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </Line>
);

export const TypeIcon = (props: IconProps) => (
  <Line {...props}>
    <path d="M4 7V4h16v3M9 20h6M12 4v16" />
  </Line>
);

export const CopyIcon = (props: IconProps) => (
  <Line {...props}>
    <rect x="9" y="9" width="12" height="12" rx="2.5" />
    <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
  </Line>
);

export const CheckIcon = (props: IconProps) => (
  <Line {...props}>
    <path d="m5 12 5 5 9-10" />
  </Line>
);

export const MenuIcon = (props: IconProps) => (
  <Line {...props}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Line>
);

export const CloseIcon = (props: IconProps) => (
  <Line {...props}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Line>
);

export const ArrowIcon = (props: IconProps) => (
  <Line {...props}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Line>
);

export function JabuMark({ size = 16, className }: IconProps) {
  return <img className={className} src="/simbolo.svg" width={size} height={size} alt="" aria-hidden="true" />;
}
