// The code on the home page. Every example here compiles and prints what "output" says.
export type Example = { id: string; label: string; file: string; code: string; output: string };

export const examples: Example[] = [
  {
    id: "ola",
    label: "Olá",
    file: "ola.jabu",
    code: `fn main() {
    let nome = "Ana"
    let idade = 20
    print("Olá, {nome}!")
    print("Ano que vem você faz {idade + 1}")
}`,
    output: "Olá, Ana!\nAno que vem você faz 21",
  },
  {
    id: "listas",
    label: "Listas e mapas",
    file: "compras.jabu",
    code: `fn main() {
    var compras = ["pão", "café"]
    compras.add("jabuticaba")

    let precos = {"pão": 8, "café": 25, "jabuticaba": 12}
    var total = 0
    for item in compras {
        total = total + precos[item]
    }
    print("{compras.length} itens, R$ {total}")
}`,
    output: "3 itens, R$ 45",
  },
  {
    id: "erros",
    label: "Erros",
    file: "idade.jabu",
    code: `fn ler_idade(texto: str): int ! str {
    let idade = texto.to_int()?
    if idade < 0 {
        return error("idade negativa")
    }
    return idade
}

fn main() {
    print(ler_idade("30") catch 0)
    ler_idade("trinta") catch e {
        print("não deu: {e}")
    }
}`,
    output: "30\nnão deu: 'trinta' is not a whole number",
  },
  {
    id: "json",
    label: "JSON",
    file: "json.jabu",
    code: `import jabu/json

fn main() {
    var user = json.object()
    user = json.set(user, "nome", json.str("Ana"))
    user = json.set(user, "idade", json.num(20))
    print(json.encode(user))

    let dados = json.parse("[1, 2, 3]") catch json.null()
    print(json.encode(dados))
}`,
    output: '{"nome":"Ana","idade":20}\n[1,2,3]',
  },
  {
    id: "arquivos",
    label: "Arquivos",
    file: "notas.jabu",
    code: `import jabu/fs

fn main() {
    fs.write("notas.txt", "comprar pão\\n") catch e {
        print(e)
        return
    }
    let texto = fs.read("notas.txt") catch ""
    print(texto.trim())
    print(fs.exists("notas.txt"))
}`,
    output: "comprar pão\ntrue",
  },
];

// "O que já vem junto": the big cards first, with a bit of code.
export type Feature = { title: string; text: string; href: string; icon: string; code?: string; plain?: boolean; wide?: boolean };

export const library: Feature[] = [
  {
    title: "Servidor web",
    text: "Rotas, parâmetros, JSON, arquivos e imagens. E fetch pra chamar outras APIs.",
    href: "/docs/jabu/http/",
    icon: "globe",
    wide: true,
    code: `let rotas = [
    http.get("/ola/:nome", fn(req) {
        let nome = req.params["nome"]
        return http.text(200, "Olá, {nome}!")
    }),
    http.static("/", "public"),
]`,
  },
  {
    title: "Erro que não passa batido",
    text: "Uma função diz que pode falhar, e esquecer de tratar não compila.",
    href: "/docs/opcionais-e-erros/",
    icon: "shield",
    wide: true,
    code: `fn ler(texto: str): int ! str {
    return texto.to_int()?
}

print(ler("42") catch 0)`,
  },
  { title: "JSON", text: "Lê e monta JSON, com erro dizendo onde está o problema.", href: "/docs/jabu/json/", icon: "braces" },
  { title: "Arquivos", text: "Ler, escrever, listar e criar pastas.", href: "/docs/jabu/fs/", icon: "folder" },
  { title: "WebSocket", text: "Cliente e servidor, até pra bot de Discord.", href: "/docs/jabu/ws/", icon: "radio" },
  { title: "Criptografia", text: "SHA-256, HMAC, UUID e Ed25519, sem instalar nada.", href: "/docs/jabu/crypto/", icon: "key" },
  { title: "Terminal", text: "Tecla a tecla, cores e cursor pra menus e jogos.", href: "/docs/jabu/term/", icon: "terminal" },
  { title: "Tempo e IDs", text: "Datas, medidas e snowflakes como os do Discord.", href: "/docs/jabu/time/", icon: "clock" },
  { title: "Pacotes", text: "jabu install e um marketplace com o que a comunidade fez.", href: "/marketplace/", icon: "package" },
  { title: "Memória automática", text: "Um coletor de lixo libera o que não é mais usado. Nada de free.", href: "/docs/memoria/", icon: "recycle" },
  {
    title: "Erros que explicam",
    text: "O erro aparece sublinhado enquanto você digita, no VS Code e em qualquer editor com LSP, e já sugere o certo.",
    href: "/docs/guias/editores/",
    icon: "editor",
    wide: true,
    code: `let nome = "Ana"
print(nome.lenght)

// main.jabu:2: error: str has no 'lenght'.
//              Did you mean 'length'?`,
  },
  {
    title: "Do zero ao deploy",
    text: "jabu init cria o projeto a partir de um template, jabu dev roda, e a imagem Docker pronta põe no ar.",
    href: "/docs/guias/deploy/",
    icon: "docker",
    wide: true,
    plain: true,
    code: `$ jabu init jabux:site meu-site
$ cd meu-site && jabu dev

# Dockerfile
FROM ghcr.io/jabulang/jabu:latest
COPY . /app`,
  },
];

// From bench/resultado.json (Linux, Xeon 2,1 GHz, 2 cores, median of 10 runs). The page
// /docs/guias/desempenho/ has the rest, and how to run it on your machine.
export type BenchRow = { name: "Jabu" | "C" | "Go" | "Node" | "Bun" | "Python"; ms: number; mb: number };
export type BenchTest = { id: string; label: string; about: string; rows: BenchRow[] };

export const bench: BenchTest[] = [
  {
    id: "fib",
    label: "Funções",
    about: "fib(35): uns 30 milhões de chamadas de função",
    rows: [
      { name: "C", ms: 28, mb: 1.6 },
      { name: "Jabu", ms: 66, mb: 1.7 },
      { name: "Go", ms: 66, mb: 1.8 },
      { name: "Bun", ms: 109, mb: 19 },
      { name: "Node", ms: 131, mb: 39 },
      { name: "Python", ms: 1152, mb: 11 },
    ],
  },
  {
    id: "primos",
    label: "Laços",
    about: "Primos até 10 milhões, com uma lista de 10 milhões de posições",
    rows: [
      { name: "C", ms: 54, mb: 11 },
      { name: "Go", ms: 64, mb: 12 },
      { name: "Jabu", ms: 91, mb: 34 },
      { name: "Bun", ms: 209, mb: 105 },
      { name: "Node", ms: 231, mb: 117 },
      { name: "Python", ms: 2131, mb: 87 },
    ],
  },
  {
    id: "mapa",
    label: "Texto e mapa",
    about: "1 milhão de textos montados e somados num mapa",
    rows: [
      { name: "Go", ms: 87, mb: 6.9 },
      { name: "C", ms: 101, mb: 2.1 },
      { name: "Node", ms: 103, mb: 42 },
      { name: "Jabu", ms: 119, mb: 7.1 },
      { name: "Bun", ms: 136, mb: 28 },
      { name: "Python", ms: 278, mb: 12 },
    ],
  },
  {
    id: "ligar",
    label: "Ligar",
    about: "Abrir, imprimir \"olá\" e fechar",
    rows: [
      { name: "Go", ms: 1.2, mb: 1.8 },
      { name: "Jabu", ms: 1.3, mb: 1.2 },
      { name: "C", ms: 1.3, mb: 1.2 },
      { name: "Bun", ms: 4, mb: 13 },
      { name: "Python", ms: 14, mb: 11 },
      { name: "Node", ms: 25, mb: 36 },
    ],
  },
];
