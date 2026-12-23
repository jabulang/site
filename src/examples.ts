// The code on the home page. Every example here compiles and prints what "output" says.
export type Text = { pt: string; en: string };

export type Example = { id: string; label: Text; file: string; code: string; output: string };

export const examples: Example[] = [
  {
    id: "ola",
    label: { pt: "Olá", en: "Hello" },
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
    label: { pt: "Listas e mapas", en: "Lists and maps" },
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
    label: { pt: "Erros", en: "Errors" },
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
    label: { pt: "JSON", en: "JSON" },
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
    label: { pt: "Arquivos", en: "Files" },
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
export type Feature = { title: Text; text: Text; href: string; icon: string; code?: string; plain?: boolean; wide?: boolean };

export const library: Feature[] = [
  {
    title: { pt: "Servidor web", en: "Web server" },
    text: { pt: "Rotas, parâmetros, JSON, arquivos e imagens. E fetch pra chamar outras APIs.", en: "Routes, parameters, JSON, files and images. And fetch to call other APIs." },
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
    title: { pt: "Erro que não passa batido", en: "Errors you can't ignore" },
    text: { pt: "Uma função diz que pode falhar, e esquecer de tratar não compila.", en: "A function says it can fail, and forgetting to handle it doesn't compile." },
    href: "/docs/opcionais-e-erros/",
    icon: "shield",
    wide: true,
    code: `fn ler(texto: str): int ! str {
    return texto.to_int()?
}

print(ler("42") catch 0)`,
  },
  { title: { pt: "JSON", en: "JSON" }, text: { pt: "Lê e monta JSON, com erro dizendo onde está o problema.", en: "Reads and builds JSON, with errors that say where the problem is." }, href: "/docs/jabu/json/", icon: "braces" },
  { title: { pt: "Arquivos", en: "Files" }, text: { pt: "Ler, escrever, listar e criar pastas.", en: "Read, write, list and create folders." }, href: "/docs/jabu/fs/", icon: "folder" },
  { title: { pt: "WebSocket", en: "WebSocket" }, text: { pt: "Cliente e servidor, até pra bot de Discord.", en: "Client and server, even for Discord bots." }, href: "/docs/jabu/ws/", icon: "radio" },
  { title: { pt: "Criptografia", en: "Cryptography" }, text: { pt: "SHA-256, HMAC, UUID e Ed25519, sem instalar nada.", en: "SHA-256, HMAC, UUID and Ed25519, nothing to install." }, href: "/docs/jabu/crypto/", icon: "key" },
  { title: { pt: "Terminal", en: "Terminal" }, text: { pt: "Tecla a tecla, cores e cursor pra menus e jogos.", en: "Key by key input, colors and cursor for menus and games." }, href: "/docs/jabu/term/", icon: "terminal" },
  { title: { pt: "Tempo e IDs", en: "Time and IDs" }, text: { pt: "Datas, medidas e snowflakes como os do Discord.", en: "Dates, timing and snowflakes like Discord's." }, href: "/docs/jabu/time/", icon: "clock" },
  { title: { pt: "Pacotes", en: "Packages" }, text: { pt: "jabu install e um marketplace com o que a comunidade fez.", en: "jabu install and a marketplace with what the community made." }, href: "/marketplace/", icon: "package" },
  { title: { pt: "Memória automática", en: "Automatic memory" }, text: { pt: "Um coletor de lixo libera o que não é mais usado. Nada de free.", en: "A garbage collector frees what is no longer used. No free()." }, href: "/docs/memoria/", icon: "recycle" },
  {
    title: { pt: "Erros que explicam", en: "Errors that explain" },
    text: { pt: "O erro aparece sublinhado enquanto você digita, no VS Code e em qualquer editor com LSP, e já sugere o certo.", en: "Errors show up underlined as you type, in VS Code and any editor with LSP, and suggest the fix." },
    href: "/docs/guias/editores/",
    icon: "editor",
    wide: true,
    code: `let nome = "Ana"
print(nome.lenght)

// main.jabu:2: error: str has no 'lenght'.
//              Did you mean 'length'?`,
  },
  {
    title: { pt: "Do zero ao deploy", en: "From zero to deploy" },
    text: { pt: "jabu init cria o projeto a partir de um template, jabu dev roda, e a imagem Docker pronta põe no ar.", en: "jabu init makes the project from a template, jabu dev runs it, and the ready Docker image puts it online." },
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

// From bench/resultado.json (Linux, Xeon 2,1 GHz, 2 cores, median of 10 runs, Jabu 1.12). Always in
// the same order, with C first: Jabu becomes C, so C is the ceiling. /docs/guias/desempenho/ has the rest.
export type BenchRow = { name: "Jabu" | "C" | "Go" | "Node" | "Bun" | "Python"; label?: Text; ms: number; mb: number };
export type BenchTest = { id: string; label: Text; about: Text; note: Text; rows: BenchRow[] };

export const bench: BenchTest[] = [
  {
    id: "fib",
    label: { pt: "Funções", en: "Functions" },
    about: { pt: "fib(35): uns 30 milhões de chamadas de função", en: "fib(35): about 30 million function calls" },
    note: { pt: "O C ganha aqui porque o gcc transforma parte da recursão num laço. A Jabu confere se cada conta estourou, e essa conferência impede o truque. O Go fica no mesmo lugar.", en: "C wins here because gcc turns part of the recursion into a loop. Jabu checks every sum for overflow, and that check stops the trick. Go lands in the same place." },
    rows: [
      { name: "C", ms: 28, mb: 1.6 },
      { name: "Jabu", ms: 61, mb: 1.4 },
      { name: "Go", ms: 63, mb: 1.8 },
      { name: "Bun", label: { pt: "Bun compilado", en: "Bun compiled" }, ms: 102, mb: 20 },
      { name: "Bun", ms: 101, mb: 20 },
      { name: "Node", ms: 163, mb: 39 },
      { name: "Python", ms: 1323, mb: 11 },
    ],
  },
  {
    id: "primos",
    label: { pt: "Laços", en: "Loops" },
    about: { pt: "Primos até 10 milhões, com uma lista de 10 milhões de posições", en: "Primes up to 10 million, with a list of 10 million items" },
    note: { pt: "C, Go e Jabu ficam juntos, com a mesma memória. O que sobra de diferença é a Jabu conferir se cada posição existe na lista, coisa que o C não faz.", en: "C, Go and Jabu end up together, with the same memory. What's left of the gap is Jabu checking that every index exists, which C doesn't." },
    rows: [
      { name: "C", ms: 57, mb: 11 },
      { name: "Jabu", ms: 65, mb: 11 },
      { name: "Go", ms: 63, mb: 12 },
      { name: "Bun", label: { pt: "Bun compilado", en: "Bun compiled" }, ms: 299, mb: 104 },
      { name: "Bun", ms: 313, mb: 101 },
      { name: "Node", ms: 345, mb: 117 },
      { name: "Python", ms: 2347, mb: 87 },
    ],
  },
  {
    id: "mapa",
    label: { pt: "Texto e mapa", en: "Text and maps" },
    about: { pt: "1 milhão de textos montados e somados num mapa", en: "1 million strings built and summed in a map" },
    note: { pt: "A Jabu fica colada no C, que aqui usa uma tabela feita à mão só pra esse caso, e passa o Go gastando quase metade da memória dele.", en: "Jabu sits right next to C, which uses a hash table written by hand just for this, and beats Go with about half of its memory." },
    rows: [
      { name: "C", ms: 86, mb: 2.1 },
      { name: "Jabu", ms: 92, mb: 3.8 },
      { name: "Go", ms: 100, mb: 6.9 },
      { name: "Bun", label: { pt: "Bun compilado", en: "Bun compiled" }, ms: 165, mb: 29 },
      { name: "Bun", ms: 155, mb: 29 },
      { name: "Node", ms: 112, mb: 43 },
      { name: "Python", ms: 346, mb: 12 },
    ],
  },
  {
    id: "ligar",
    label: { pt: "Ligar", en: "Startup" },
    about: { pt: "Abrir, imprimir \"olá\" e fechar", en: "Open, print \"hi\" and exit" },
    note: { pt: "Abaixo de 2 ms é empate: é o tempo que o sistema leva pra abrir qualquer programa. A diferença que conta aqui é pro Node e pro Python, que precisam carregar tudo antes.", en: "Anything under 2 ms is a tie: it's how long the system takes to open any program. The gap that matters here is to Node and Python, which load a lot before starting." },
    rows: [
      { name: "C", ms: 1.4, mb: 1.3 },
      { name: "Jabu", ms: 1.2, mb: 1.3 },
      { name: "Go", ms: 1.4, mb: 1.8 },
      { name: "Bun", label: { pt: "Bun compilado", en: "Bun compiled" }, ms: 4.0, mb: 13 },
      { name: "Bun", ms: 4.4, mb: 14 },
      { name: "Node", ms: 30, mb: 37 },
      { name: "Python", ms: 15, mb: 11 },
    ],
  },
];
