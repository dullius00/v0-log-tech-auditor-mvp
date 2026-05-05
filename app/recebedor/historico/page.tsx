"use client"

import { History, Truck, CheckCircle, XCircle, Package } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatarValor } from "@/lib/data-generators"
import type { Frete } from "@/lib/types"

// Dados mock estaticos para exibicao do historico do recebedor
const MOCK_FRETES_HOJE: Frete[] = [
  {
    id: "FRT101",
    chaveAcesso: "35240512345678901234567890123456789011111",
    valor: 2850.75,
    dataEmissao: "2024-05-10",
    placaVeiculo: "ABC1D23",
    transportadora: "EXPRESSO RODOVIARIO NORTE",
    status: "pagamento_pendente",
    recebidoPor: "Joao Silva",
    recebidoEm: new Date().toISOString(),
  },
  {
    id: "FRT102",
    chaveAcesso: "35240598765432109876543210987654321022222",
    valor: 3200.0,
    dataEmissao: "2024-05-09",
    placaVeiculo: "XYZ9A87",
    transportadora: "NORTE SUL TRANSPORTES",
    status: "pagamento_pendente",
    recebidoPor: "Joao Silva",
    recebidoEm: new Date().toISOString(),
  },
  {
    id: "FRT103",
    chaveAcesso: "35240511111111111111111111111111111133333",
    valor: 1500.5,
    dataEmissao: "2024-05-08",
    placaVeiculo: "DEF4G56",
    transportadora: "CARGA SEGURA LTDA",
    status: "rejeitado",
    recebidoPor: "Joao Silva",
    recebidoEm: new Date().toISOString(),
    tipoErro: "dano_fisico",
    descricaoErro: "Caixa amassada",
  },
]

export default function HistoricoRecebedor() {
  const fretesValidados = MOCK_FRETES_HOJE.filter((f) => f.status === "pagamento_pendente" || f.status === "pago")
  const fretesRejeitados = MOCK_FRETES_HOJE.filter((f) => f.status === "rejeitado")

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pagamento_pendente":
        return <Badge className="bg-amber-100 text-amber-700">Aguardando Pagamento</Badge>
      case "pago":
        return <Badge className="bg-emerald-100 text-emerald-700">Pago</Badge>
      case "rejeitado":
        return <Badge variant="destructive">Rejeitado</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col p-4 lg:min-h-screen">
      <h1 className="mb-4 text-xl font-bold lg:text-2xl">Historico de Hoje</h1>

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{fretesValidados.length}</p>
              <p className="text-xs text-muted-foreground">Validados</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
              <XCircle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{fretesRejeitados.length}</p>
              <p className="text-xs text-muted-foreground">Rejeitados</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Freights List */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <History className="h-5 w-5" />
            <CardTitle className="text-lg">Fretes Processados Hoje</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {MOCK_FRETES_HOJE.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Package className="mb-3 h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">Nenhum frete processado hoje.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {MOCK_FRETES_HOJE.map((frete) => (
                <div
                  key={frete.id}
                  className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                      <Truck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{frete.placaVeiculo}</p>
                      <p className="text-sm text-muted-foreground">
                        ...<strong>{frete.chaveAcesso.slice(-6)}</strong> - {formatarValor(frete.valor)}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(frete.status)}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
