"use client"

import { History, Truck, CheckCircle, XCircle, Package } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatarValor } from "@/lib/data-generators"
import type { Frete } from "@/lib/types"

// Dados mock estaticos para exibicao do historico do recebedor
// Status permitidos: 'validado' ou 'rejeitado'
// 15 registros com horarios entre 06:00 e 22:00
type FreteHistorico = Frete & { time: string }

const transportadoras = [
  "EXPRESSO RODOVIARIO NORTE", "NORTE SUL TRANSPORTES", "CARGA SEGURA LTDA",
  "TRANSLOG EXPRESS", "RAPIDO SUL CARGAS", "BRASIL FRETE LTDA",
  "LOGISTICA NACIONAL", "TRANS BRASIL CARGAS"
]

const placas = [
  "ABC1D23", "XYZ9A87", "DEF4G56", "GHI7J89", "JKL0M12",
  "NOP3Q45", "RST6U78", "VWX9Y01", "BCD2E34", "FGH5I67"
]

const horarios = [
  "06:15", "07:42", "08:30", "09:18", "10:05",
  "11:47", "13:22", "14:56", "15:33", "16:40",
  "17:25", "18:10", "19:45", "20:38", "21:52"
]

const MOCK_FRETES_HOJE: FreteHistorico[] = Array.from({ length: 15 }, (_, i) => ({
  id: `FRT${String(101 + i).padStart(3, "0")}`,
  chaveAcesso: `3524051234567890123456789012345678901${String(i + 10000).slice(-5)}`,
  valor: Math.round((800 + Math.random() * 8000) * 100) / 100,
  dataEmissao: "2024-05-10",
  placaVeiculo: placas[i % placas.length],
  transportadora: transportadoras[i % transportadoras.length],
  status: i % 3 === 0 ? "rejeitado" : "validado",
  recebidoPor: "Joao Silva",
  recebidoEm: new Date().toISOString(),
  time: horarios[i],
  ...(i % 3 === 0 ? { tipoErro: "dano_fisico" as const, descricaoErro: "Produto danificado" } : {}),
}))

export default function HistoricoRecebedor() {
  const fretesValidados = MOCK_FRETES_HOJE.filter((f) => f.status === "validado")
  const fretesRejeitados = MOCK_FRETES_HOJE.filter((f) => f.status === "rejeitado")

  const getStatusBadge = (status: string) => {
    if (status === "rejeitado") {
      return <Badge variant="destructive">Rejeitado</Badge>
    }
    return <Badge className="bg-emerald-100 text-emerald-700">Validado</Badge>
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
                      <p className="text-xs text-muted-foreground">{frete.time}</p>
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
