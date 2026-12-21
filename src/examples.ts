// The code on the home page. Every example here compiles and prints what "output" says.
export type Example = { id: string; label: string; file: string; code: string; output: string };

export const heroExample = {
  file: "main.jabu",
  code: `import jabu/http

fn ola(req: http.Request): http.Response {
    let nome = req.params["nome"]
    return http.text(200, "Olá, {nome}!")
}

fn main() {
    let rotas = [http.get("/ola/:nome", ola)]
    http.serve(8080, rotas) catch e {
        print(e)
    }
}`,
  command: "jabu run main.jabu",
  output: "Listening on http://localhost:8080\nGET /ola/Ana 200",
};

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

export const library = [
  { title: "Texto", text: "Interpolação, split, replace, slice e mais. Acento conta como uma letra.", href: "/docs/texto/" },
  { title: "Listas e mapas", text: "Com tipo, em ordem, e copiados quando você passa pra frente.", href: "/docs/colecoes/" },
  { title: "Erros no tipo", text: "Uma função mostra que pode falhar, e erro esquecido não compila.", href: "/docs/opcionais-e-erros/" },
  { title: "jabu/http", text: "Servidor com rotas, parâmetros e JSON, e fetch pra chamar outras APIs.", href: "/docs/jabu/http/" },
  { title: "jabu/json", text: "Lê e monta JSON, com erro dizendo onde está o problema.", href: "/docs/jabu/json/" },
  { title: "jabu/fs", text: "Arquivos e pastas: ler, escrever, listar e criar.", href: "/docs/jabu/fs/" },
  { title: "Módulos e pacotes", text: "Divida em arquivos, importe só o que precisa e instale pacotes.", href: "/docs/modulos-e-pacotes/" },
  { title: "Memória automática", text: "Um coletor de lixo libera o que não é mais usado. Nada de free.", href: "/docs/memoria/" },
];
