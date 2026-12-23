export const site = {
  url: "https://jabu.vinipires.dev",
  docs: "/docs/",
  github: "https://github.com/jabulang/jabu",
  releases: "https://github.com/jabulang/jabu/releases",
  changelog: "https://github.com/jabulang/jabu/blob/main/CHANGELOG.md",
  license: "https://github.com/jabulang/jabu/blob/main/LICENSE",
  examples: "https://github.com/jabulang/jabu/tree/main/examples",
  discord: "https://discord.gg/EQHv5rhUmX",
  vscode: "https://github.com/jabulang/vscode",
  org: "https://github.com/jabulang",
};

export const installers = {
  windows: {
    label: "Windows",
    prompt: "PS>",
    tool: "irm",
    rest: " https://jabu.vinipires.dev/install.ps1 | iex",
    note: {
      pt: "Cole no PowerShell. O compilador de C já vem junto.",
      en: "Paste it in PowerShell. The C compiler comes with it.",
    },
  },
  linux: {
    label: "Linux",
    prompt: "$",
    tool: "curl",
    rest: " -fsSL https://jabu.vinipires.dev/install.sh | sh",
    note: {
      pt: "Cole no terminal. Precisa de um compilador C: sudo apt install build-essential. No Termux: pkg install clang.",
      en: "Paste it in the terminal. It needs a C compiler: sudo apt install build-essential. On Termux: pkg install clang.",
    },
  },
  mac: {
    label: "macOS",
    prompt: "$",
    tool: "curl",
    rest: " -fsSL https://jabu.vinipires.dev/install.sh | sh",
    note: {
      pt: "Cole no Terminal. Se ainda não tiver o compilador de C, rode antes: xcode-select --install",
      en: "Paste it in Terminal. If you don't have a C compiler yet, run this first: xcode-select --install",
    },
  },
} as const;

export type Platform = keyof typeof installers;
