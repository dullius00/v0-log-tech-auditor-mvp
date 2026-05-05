import type { Frete, Funcionario, LogEntry, FreteDiario, PlanoInfo } from "./types"

// MOCK DATA - Dados estáticos para prototipação visual
export const MOCK_FRETES: Frete[] = [
  {
    id: "FRT001",
    chaveAcesso: "35240512345678901234567890123456789011111",
    valor: 2500.5,
    dataEmissao: "2024-05-01",
    placaVeiculo: "ABC1D23",
    transportadora: "EXPRESSO RODOVIARIO NORTE",
    status: "aguardando_entrega",
  },
  {
    id: "FRT002",
    chaveAcesso: "35240512345678901234567890123456789022222",
    valor: 3200.0,
    dataEmissao: "2024-05-02",
    placaVeiculo: "XYZ9A87",
    transportadora: "NORTE SUL TRANSPORTES",
    status: "aguardando_sefaz",
  },
  {
    id: "FRT003",
    chaveAcesso: "35240512345678901234567890123456789022222",
    valor: 1800.75,
    dataEmissao: "2024-05-02",
    placaVeiculo: "DEF4G56",
    transportadora: "CARGA SEGURA LTDA",
    status: "falha_sefaz",
  },
  {
    id: "FRT004",
    chaveAcesso: "35240512345678901234567890123456789033333",
    valor: 4500.0,
    dataEmissao: "2024-05-03",
    placaVeiculo: "GHI7J89",
    transportadora: "TRANSLOG EXPRESS",
    status: "pagamento_pendente",
    recebidoPor: "João Silva",
    recebidoEm: new Date().toISOString(),
  },
  {
    id: "FRT005",
    chaveAcesso: "35240512345678901234567890123456789044444",
    valor: 890.25,
    dataEmissao: "2024-05-03",
    placaVeiculo: "JKL0M12",
    transportadora: "RAPIDO SUL CARGAS",
    status: "pagamento_pendente",
    recebidoPor: "Maria Santos",
    recebidoEm: new Date().toISOString(),
  },
  {
    id: "FRT006",
    chaveAcesso: "35240512345678901234567890123456789055555",
    valor: 5600.0,
    dataEmissao: "2024-05-04",
    placaVeiculo: "NOP3Q45",
    transportadora: "BRASIL FRETE LTDA",
    status: "rejeitado_recebedor",
    recebidoPor: "Pedro Oliveira",
    recebidoEm: new Date().toISOString(),
    tipoErro: "dano_fisico",
    descricaoErro: "Caixa danificada durante transporte",
  },
  {
    id: "FRT007",
    chaveAcesso: "35240512345678901234567890123456789066666",
    valor: 1250.0,
    dataEmissao: "2024-05-04",
    placaVeiculo: "RST6U78",
    transportadora: "LOGISTICA NACIONAL",
    status: "pago",
    recebidoPor: "Ana Costa",
    recebidoEm: new Date(Date.now() - 86400000).toISOString(),
    pagoPor: "Administrador",
    pagoEm: new Date().toISOString(),
  },
  {
    id: "FRT008",
    chaveAcesso: "35240512345678901234567890123456789077777",
    valor: 3800.5,
    dataEmissao: "2024-05-05",
    placaVeiculo: "VWX9Y01",
    transportadora: "TRANS BRASIL CARGAS",
    status: "devolvido_cancelado",
    recebidoPor: "Carlos Ferreira",
    recebidoEm: new Date(Date.now() - 172800000).toISOString(),
    tipoErro: "peso_quantidade",
    descricaoErro: "Quantidade diferente do manifesto",
  },
]

export const MOCK_FUNCIONARIOS: Funcionario[] = [
  {
    id: "FUNC001",
    nome: "João",
    sobrenome: "Silva",
    cpf: "12345678901",
    senha: "123456",
    criadoEm: "2024-01-15T10:30:00.000Z",
  },
  {
    id: "FUNC002",
    nome: "Maria",
    sobrenome: "Santos",
    cpf: "98765432109",
    senha: "senha123",
    criadoEm: "2024-02-20T14:15:00.000Z",
  },
  {
    id: "FUNC003",
    nome: "Pedro",
    sobrenome: "Oliveira",
    cpf: "45678912345",
    senha: "abc123",
    criadoEm: "2024-03-10T09:00:00.000Z",
  },
  {
    id: "FUNC004",
    nome: "Ana",
    sobrenome: "Costa",
    cpf: "78912345678",
    senha: "teste123",
    criadoEm: "2024-04-05T16:45:00.000Z",
  },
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

// Dados do Dashboard (estatísticas hardcoded)
export const MOCK_DASHBOARD_STATS = {
  pagamentosPendentes: 2,
  fretesRejeitados: 1,
  falhaSefaz: 1,
  totalFretes: 8,
  valorTotalPendente: 5390.25,
  valorTotalPago: 1250.0,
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
