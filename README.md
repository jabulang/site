# jabu.vinipires.dev

O site da Jabu: a página inicial, a documentação e os instaladores.

```
bun install
bun dev            # pra mexer no site, com recarregamento automático
bun run build      # monta tudo em dist/
bun run start      # serve o dist/ na porta 8080
bun run check      # confere os tipos
```

## Documentação

As páginas de `/docs` saem dos arquivos em `content/docs`, que são uma cópia da pasta `docs` do repositório da Jabu. Quando as docs mudarem lá:

```
bun run docs:sync
```

Isso copia `../jabu/docs` pra cá. Depois é só fazer o commit.

## Instaladores

- `public/install.sh`: `curl -fsSL https://jabu.vinipires.dev/install.sh | sh` (Linux e Termux, x86_64 e arm64)
- `public/install.ps1`: `irm https://jabu.vinipires.dev/install.ps1 | iex` (Windows)

## Hospedagem

Roda na Discloud pelo `Dockerfile`: ele instala, monta o site e serve com `server/index.mjs`. Endereço que não existe recebe a página `404.html`.
