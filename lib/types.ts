export type FreteStatus =
  | "nao_recebido"
  | "pagamento_pendente"
  | "pago"
  | "rejeitado"
  | "resolvido"
  | "cancelado"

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
