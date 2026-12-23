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
    label: "Linux",
    prompt: "$",
    tool: "curl",
    rest: " -fsSL https://jabu.vinipires.dev/install.sh | sh",
    note: "Cole no terminal. Precisa de um compilador C: sudo apt install build-essential. No Termux: pkg install clang.",
  },
  mac: {
    label: "macOS",
    prompt: "$",
    tool: "curl",
    rest: " -fsSL https://jabu.vinipires.dev/install.sh | sh",
    note: "Cole no Terminal. Se ainda não tiver o compilador de C, rode antes: xcode-select --install",
  },
} as const;

export type Platform = keyof typeof installers;
