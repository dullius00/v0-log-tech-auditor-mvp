const transportadoras = [
  "EXPRESSO RODOVIARIO NORTE",
  "NORTE SUL TRANSPORTES",
  "CARGA SEGURA LTDA",
  "TRANSLOG EXPRESS",
  "RAPIDO SUL CARGAS",
  "BRASIL FRETE LTDA",
  "LOGISTICA NACIONAL",
  "TRANS BRASIL CARGAS",
]

const nomes = [
  "João",
  "Maria",
  "Pedro",
  "Ana",
  "Carlos",
  "Lucia",
  "Fernando",
  "Patricia",
  "Ricardo",
  "Juliana",
]

const sobrenomes = [
  "Silva",
  "Santos",
  "Oliveira",
  "Souza",
  "Rodrigues",
  "Ferreira",
  "Almeida",
  "Costa",
  "Gomes",
  "Martins",
]

export function gerarChaveAcesso(): string {
  let chave = ""
  for (let i = 0; i < 44; i++) {
    chave += Math.floor(Math.random() * 10).toString()
  }
  return chave
}

export function gerarPlaca(): string {
  const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  const numeros = "0123456789"

  // Formato Mercosul: ABC1D23
  let placa = ""
  placa += letras[Math.floor(Math.random() * 26)]
  placa += letras[Math.floor(Math.random() * 26)]
  placa += letras[Math.floor(Math.random() * 26)]
  placa += numeros[Math.floor(Math.random() * 10)]
  placa += letras[Math.floor(Math.random() * 26)]
  placa += numeros[Math.floor(Math.random() * 10)]
  placa += numeros[Math.floor(Math.random() * 10)]

  return placa
}

export function gerarValor(): number {
  return Math.floor(Math.random() * 10000 * 100) / 100 + 500
}

export function gerarDataEmissao(): string {
  const hoje = new Date()
  const diasAtras = Math.floor(Math.random() * 30)
  const data = new Date(hoje.getTime() - diasAtras * 24 * 60 * 60 * 1000)
  return data.toISOString().split("T")[0]
}

export function gerarTransportadora(): string {
  return transportadoras[Math.floor(Math.random() * transportadoras.length)]
}

export function gerarNome(): string {
  return nomes[Math.floor(Math.random() * nomes.length)]
}

export function gerarSobrenome(): string {
  return sobrenomes[Math.floor(Math.random() * sobrenomes.length)]
}

export function gerarCPF(): string {
  let cpf = ""
  for (let i = 0; i < 11; i++) {
    cpf += Math.floor(Math.random() * 10).toString()
  }
  return cpf
}

export function formatarCPF(cpf: string): string {
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
}

export function formatarValor(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
}

export function formatarData(data: string): string {
  const [ano, mes, dia] = data.split("-")
  return `${dia}/${mes}/${ano}`
}

export function formatarDataHora(dataISO: string): string {
  const data = new Date(dataISO)
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function gerarIdUnico(): string {
  return Math.random().toString(36).substring(2, 9).toUpperCase()
}
