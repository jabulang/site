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
    note: "Cole no PowerShell. O compilador de C já vem junto.",
  },
  linux: {
    label: "Linux e Mac",
    prompt: "$",
    tool: "curl",
    rest: " -fsSL https://jabu.vinipires.dev/install.sh | sh",
    note: "Cole no terminal. Também funciona no Termux. Precisa de um compilador C: sudo apt install build-essential, xcode-select --install no Mac, ou pkg install clang no Termux.",
  },
} as const;

export type Platform = keyof typeof installers;
