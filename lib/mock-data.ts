import type { Frete, Funcionario, LogEntry, FreteDiario, PlanoInfo } from "./types"

// MOCK DATA - Dados estáticos para prototipação visual
// 93 registros: 15 de cada status + 3 aguardando entrega

const transportadoras = [
  "EXPRESSO RODOVIARIO NORTE", "NORTE SUL TRANSPORTES", "CARGA SEGURA LTDA",
  "TRANSLOG EXPRESS", "RAPIDO SUL CARGAS", "BRASIL FRETE LTDA",
  "LOGISTICA NACIONAL", "TRANS BRASIL CARGAS", "RODOVIARIO SANTOS",
  "TRANSPORTES UNIDOS", "FRETE RAPIDO SP", "CARGAS DO SUL",
  "EXPRESSA LOGISTICA", "TRANSPORTE VELOZ", "RODOCAR CARGAS"
]

const placas = [
  "ABC1D23", "XYZ9A87", "DEF4G56", "GHI7J89", "JKL0M12", "NOP3Q45",
  "RST6U78", "VWX9Y01", "BCD2E34", "FGH5I67", "KLM8N90", "PQR1S23",
  "TUV4W56", "YZA7B89", "CDE0F12", "HIJ3K45", "LMN6O78", "QRS9T01",
  "UVW2X34", "ZAB5C67", "EFG8H90", "IJK1L23", "MNO4P56", "STU7V89"
]

const recebedores = ["Joao Silva", "Maria Santos", "Pedro Oliveira", "Ana Costa", "Carlos Ferreira"]

const tiposErro: Array<"peso_quantidade" | "dano_fisico" | "erro_documento"> = ["peso_quantidade", "dano_fisico", "erro_documento"]
const descricoesErro = {
  peso_quantidade: ["Peso abaixo do declarado", "Falta de volume", "Falta de itens internos", "Produto trocado"],
  dano_fisico: ["Caixas rasgadas/amassadas", "Lacre violado", "Produto quebrado", "Vazamento"],
  erro_documento: ["Nota fiscal trocada", "CNPJ divergente", "Endereco diferente", "Valor divergente"]
}

function gerarFrete(id: number, status: string, chaveCustom?: string): Frete {
  const tipoErro = tiposErro[id % 3]
  const descricoes = descricoesErro[tipoErro]
  const base: Frete = {
    id: `FRT${String(id).padStart(3, "0")}`,
    chaveAcesso: chaveCustom || `3524051234567890123456789012345678901${String(id).padStart(5, "0")}`,
    valor: Math.round((500 + Math.random() * 9500) * 100) / 100,
    dataEmissao: `2024-05-${String((id % 28) + 1).padStart(2, "0")}`,
    placaVeiculo: placas[id % placas.length],
    transportadora: transportadoras[id % transportadoras.length],
    status: status as Frete["status"],
  }
  if (["pagamento_pendente", "pago", "rejeitado_recebedor", "devolvido_cancelado"].includes(status)) {
    base.recebidoPor = recebedores[id % recebedores.length]
    base.recebidoEm = new Date(Date.now() - id * 3600000).toISOString()
  }
  if (status === "pago") {
    base.pagoPor = "Administrador"
    base.pagoEm = new Date().toISOString()
  }
  if (status === "rejeitado_recebedor" || status === "devolvido_cancelado") {
    base.tipoErro = tipoErro
    base.descricaoErro = descricoes[id % descricoes.length]
  }
  return base
}

export const MOCK_FRETES: Frete[] = [
  // 3 Aguardando Entrega (chaves especiais: 111111 e 222222)
  { ...gerarFrete(1, "aguardando_entrega", "35240512345678901234567890123456789011111") },
  { ...gerarFrete(2, "aguardando_entrega", "35240512345678901234567890123456789022222") },
  { ...gerarFrete(3, "aguardando_entrega", "35240512345678901234567890123456789022222") },
  // 15 Rejeitado pelo Recebedor
  ...Array.from({ length: 15 }, (_, i) => gerarFrete(4 + i, "rejeitado_recebedor")),
  // 15 Devolvido/Cancelado
  ...Array.from({ length: 15 }, (_, i) => gerarFrete(19 + i, "devolvido_cancelado")),
  // 15 Aguardando Sefaz
  ...Array.from({ length: 15 }, (_, i) => gerarFrete(34 + i, "aguardando_sefaz")),
  // 15 Falha no Sefaz
  ...Array.from({ length: 15 }, (_, i) => gerarFrete(49 + i, "falha_sefaz")),
  // 15 Pagamento Pendente
  ...Array.from({ length: 15 }, (_, i) => gerarFrete(64 + i, "pagamento_pendente")),
  // 15 Pago
  ...Array.from({ length: 15 }, (_, i) => gerarFrete(79 + i, "pago")),
]

export const MOCK_FUNCIONARIOS: Funcionario[] = [
  { id: "FUNC001", nome: "Joao", sobrenome: "Silva", cpf: "12345678901", senha: "123456", criadoEm: "2024-01-15T10:30:00.000Z" },
  { id: "FUNC002", nome: "Maria", sobrenome: "Santos", cpf: "98765432109", senha: "senha123", criadoEm: "2024-02-20T14:15:00.000Z" },
  { id: "FUNC003", nome: "Pedro", sobrenome: "Oliveira", cpf: "45678912345", senha: "abc123", criadoEm: "2024-03-10T09:00:00.000Z" },
  { id: "FUNC004", nome: "Ana", sobrenome: "Costa", cpf: "78912345678", senha: "teste123", criadoEm: "2024-04-05T16:45:00.000Z" },
  { id: "FUNC005", nome: "Carlos", sobrenome: "Ferreira", cpf: "23456789012", senha: "carlos01", criadoEm: "2024-01-20T08:00:00.000Z" },
  { id: "FUNC006", nome: "Fernanda", sobrenome: "Lima", cpf: "34567890123", senha: "fern2024", criadoEm: "2024-02-05T11:30:00.000Z" },
  { id: "FUNC007", nome: "Ricardo", sobrenome: "Almeida", cpf: "45678901234", senha: "ric123", criadoEm: "2024-02-28T14:45:00.000Z" },
  { id: "FUNC008", nome: "Juliana", sobrenome: "Martins", cpf: "56789012345", senha: "jul456", criadoEm: "2024-03-05T09:15:00.000Z" },
  { id: "FUNC009", nome: "Roberto", sobrenome: "Nascimento", cpf: "67890123456", senha: "rob789", criadoEm: "2024-03-18T16:00:00.000Z" },
  { id: "FUNC010", nome: "Patricia", sobrenome: "Souza", cpf: "78901234567", senha: "pat321", criadoEm: "2024-03-25T10:30:00.000Z" },
  { id: "FUNC011", nome: "Marcos", sobrenome: "Pereira", cpf: "89012345678", senha: "mar654", criadoEm: "2024-04-02T13:45:00.000Z" },
  { id: "FUNC012", nome: "Camila", sobrenome: "Rodrigues", cpf: "90123456789", senha: "cam987", criadoEm: "2024-04-10T15:20:00.000Z" },
  { id: "FUNC013", nome: "Bruno", sobrenome: "Carvalho", cpf: "01234567890", senha: "bru147", criadoEm: "2024-04-18T08:45:00.000Z" },
  { id: "FUNC014", nome: "Larissa", sobrenome: "Goncalves", cpf: "11234567891", senha: "lar258", criadoEm: "2024-04-25T11:00:00.000Z" },
  { id: "FUNC015", nome: "Thiago", sobrenome: "Barbosa", cpf: "21345678902", senha: "thi369", criadoEm: "2024-05-01T14:30:00.000Z" },
]

export const MOCK_LOGS: LogEntry[] = [
  {
    id: "LOG001",
    freteId: "FRT004",
    acao: "Frete validado pelo recebedor",
    usuario: "João Silva",
    dataHora: new Date().toISOString(),
  },
  {
    id: "LOG002",
    freteId: "FRT005",
    acao: "Frete validado pelo recebedor",
    usuario: "Maria Santos",
    dataHora: new Date().toISOString(),
  },
  {
    id: "LOG003",
    freteId: "FRT006",
    acao: "Frete rejeitado - Dano Fisico",
    usuario: "Pedro Oliveira",
    dataHora: new Date().toISOString(),
    detalhes: "Caixa danificada durante transporte",
  },
  {
    id: "LOG004",
    freteId: "FRT007",
    acao: "Frete validado pelo recebedor",
    usuario: "Ana Costa",
    dataHora: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "LOG005",
    freteId: "FRT007",
    acao: "Pagamento confirmado",
    usuario: "Administrador",
    dataHora: new Date().toISOString(),
  },
]

// Dados do Dashboard (estatísticas baseadas nos 93 fretes mock)
// 15 pagamento_pendente, 15 rejeitado_recebedor, 15 falha_sefaz
export const MOCK_DASHBOARD_STATS = {
  pagamentosPendentes: 15,
  fretesRejeitados: 15,
  falhaSefaz: 15,
  totalFretes: 93,
  valorTotalPendente: 45000.0,
  valorTotalPago: 38500.0,
}

// Dados para o gráfico de fretes processados no mês (apenas dias com fretes)
export const MOCK_FRETES_DIARIOS: FreteDiario[] = [
  { dia: 2, quantidade: 3 },
  { dia: 5, quantidade: 7 },
  { dia: 8, quantidade: 4 },
  { dia: 10, quantidade: 6 },
  { dia: 12, quantidade: 2 },
  { dia: 15, quantidade: 8 },
  { dia: 18, quantidade: 5 },
  { dia: 20, quantidade: 9 },
  { dia: 23, quantidade: 3 },
]

// Informações do Plano
export const MOCK_PLANO: PlanoInfo = {
  nome: "Plano Profissional",
  franquiaTotal: 100,
  fretesUsados: 47,
  fretesDisponiveis: 53,
}

// Total de fretes processados histórico (para cálculo de economia)
export const MOCK_TOTAL_FRETES_HISTORICO = 523
