"use client"

import { useState, useMemo } from "react"
import { Search, Truck, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useStore } from "@/lib/store"
import { formatarValor, formatarData, formatarDataHora } from "@/lib/data-generators"
import type { FreteStatus } from "@/lib/types"

const statusLabels: Record<FreteStatus, string> = {
  nao_recebido: "Não Recebido",
  pagamento_pendente: "Pagamento Pendente",
  pago: "Pago",
  rejeitado: "Rejeitado",
  resolvido: "Resolvido",
  cancelado: "Cancelado/Devolvido",
}

const statusColors: Record<FreteStatus, string> = {
  nao_recebido: "bg-gray-100 text-gray-800",
  pagamento_pendente: "bg-amber-100 text-amber-800",
  pago: "bg-emerald-100 text-emerald-800",
  rejeitado: "bg-red-100 text-red-800",
  resolvido: "bg-blue-100 text-blue-800",
  cancelado: "bg-gray-100 text-gray-800",
}

export default function HistoricoPage() {
  const fretes = useStore((state) => state.fretes)
  const logs = useStore((state) => state.logs)

  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<FreteStatus | "all">("all")

  const filteredFretes = useMemo(() => {
    return fretes.filter((frete) => {
      // Filter by search query (last 4 digits of chave)
      if (searchQuery && !frete.chaveAcesso.includes(searchQuery)) {
        return false
      }

      // Filter by status
      if (statusFilter !== "all" && frete.status !== statusFilter) {
        return false
      }

      return true
    })
  }, [fretes, searchQuery, statusFilter])

  const getFreteLog = (freteId: string) => {
    return logs.find(
      (l) => l.freteId === freteId && l.acao.includes("validado")
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Histórico Completo</h1>
        <p className="text-muted-foreground">
          {filteredFretes.length} de {fretes.length} frete(s)
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por Chave de Acesso..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as FreteStatus | "all")}
          >
            <SelectTrigger className="w-full sm:w-56">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Filtrar por status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Status</SelectItem>
              <SelectItem value="nao_recebido">Não Recebido</SelectItem>
              <SelectItem value="pagamento_pendente">Pagamento Pendente</SelectItem>
              <SelectItem value="pago">Pago</SelectItem>
              <SelectItem value="rejeitado">Rejeitado</SelectItem>
              <SelectItem value="resolvido">Resolvido</SelectItem>
              <SelectItem value="cancelado">Cancelado/Devolvido</SelectItem>
            </SelectContent>
          </Select>
          {(searchQuery || statusFilter !== "all") && (
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("")
                setStatusFilter("all")
              }}
            >
              Limpar Filtros
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Table */}
      {filteredFretes.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Placa</TableHead>
                    <TableHead>Transportadora</TableHead>
                    <TableHead>Chave</TableHead>
                    <TableHead>Data Emissão</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Log</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFretes.map((frete) => {
                    const log = getFreteLog(frete.id)
                    return (
                      <TableRow key={frete.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded bg-muted">
                              <Truck className="h-4 w-4" />
                            </div>
                            <span className="font-medium">{frete.placaVeiculo}</span>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-32 truncate">
                          {frete.transportadora}
                        </TableCell>
                        <TableCell className="font-mono">
                          ...
                          <strong>{frete.chaveAcesso.slice(-4)}</strong>
                        </TableCell>
                        <TableCell>{formatarData(frete.dataEmissao)}</TableCell>
                        <TableCell className="font-medium">
                          {formatarValor(frete.valor)}
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColors[frete.status]}>
                            {statusLabels[frete.status]}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-48 text-sm text-muted-foreground">
                          {frete.recebidoPor && frete.recebidoEm && (
                            <span>
                              Recebido por: {frete.recebidoPor} em{" "}
                              {formatarDataHora(frete.recebidoEm)}
                            </span>
                          )}
                          {!frete.recebidoPor && <span>-</span>}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Search className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="mb-2 text-lg font-semibold">Nenhum frete encontrado</h3>
            <p className="text-center text-sm text-muted-foreground">
              {fretes.length === 0
                ? "Ainda não há fretes cadastrados no sistema."
                : "Tente ajustar os filtros de busca."}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
