export type FreteStatus =
  | "aguardando_entrega"
  | "rejeitado_recebedor"
  | "devolvido_cancelado"
  | "aguardando_sefaz"
  | "falha_sefaz"
  | "pagamento_pendente"
  | "pago"

export type TipoErro = "peso_quantidade" | "dano_fisico" | "erro_documento"

export interface Frete {
  id: string
  chaveAcesso: string
  valor: number
  dataEmissao: string
  placaVeiculo: string
  transportadora: string
  status: FreteStatus
  recebidoPor?: string
  recebidoEm?: string
  tipoErro?: TipoErro
  descricaoErro?: string
  fotoErro?: string
  resolvidoPor?: string
  resolvidoEm?: string
  pagoPor?: string
  pagoEm?: string
}

export interface Funcionario {
  id: string
  nome: string
  sobrenome: string
  cpf: string
  senha: string
  criadoEm: string
}

export interface Usuario {
  tipo: "rh" | "recebedor"
  nome?: string
  cpf?: string
  email?: string
}

export interface LogEntry {
  id: string
  freteId: string
  acao: string
  usuario: string
  dataHora: string
  detalhes?: string
}

export interface FreteDiario {
  dia: number
  quantidade: number
}

export interface PlanoInfo {
  nome: string
  franquiaTotal: number
  fretesUsados: number
  fretesDisponiveis: number
}
