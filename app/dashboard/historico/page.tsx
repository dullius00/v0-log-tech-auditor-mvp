"use client"

import { useState, useMemo } from "react"
import { Search, Truck, Filter, Calendar, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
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
import { formatarValor, formatarData, formatarDataHora } from "@/lib/data-generators"
import { MOCK_FRETES } from "@/lib/mock-data"
import type { FreteStatus } from "@/lib/types"

const statusLabels: Record<FreteStatus, string> = {
  aguardando_entrega: "Aguardando Entrega",
  rejeitado_recebedor: "Rejeitado pelo Recebedor",
  devolvido_cancelado: "Devolvido/Cancelado",
  aguardando_sefaz: "Aguardando Sefaz",
  falha_sefaz: "Falha no Sefaz",
  pagamento_pendente: "Pagamento Pendente",
  pago: "Pago",
}

const statusColors: Record<FreteStatus, string> = {
  aguardando_entrega: "bg-gray-100 text-gray-800",
  rejeitado_recebedor: "bg-red-100 text-red-800",
  devolvido_cancelado: "bg-gray-100 text-gray-800",
  aguardando_sefaz: "bg-blue-100 text-blue-800",
  falha_sefaz: "bg-orange-100 text-orange-800",
  pagamento_pendente: "bg-amber-100 text-amber-800",
  pago: "bg-emerald-100 text-emerald-800",
}

export default function FretesPage() {
  // Dados mock estaticos
  const fretes = MOCK_FRETES

  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<FreteStatus | "all">("all")
  const [dateFilter, setDateFilter] = useState("")
  
  // Estado de ordenação
  type SortField = "placa" | "transportadora" | "chave" | "dataEmissao" | "valor" | "status" | "recebedor" | "dataRecebimento" | null
  type SortDirection = "asc" | "desc"
  const [sortField, setSortField] = useState<SortField>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")

  const filteredFretes = useMemo(() => {
    let result = fretes.filter((frete) => {
      // Filter by search query (chave de acesso ou transportadora)
      if (searchQuery) {
        const query = searchQuery.toLowerCase().trim()
        const matchChave = frete.chaveAcesso.toLowerCase().includes(query)
        const matchTransportadora = frete.transportadora.toLowerCase().includes(query)
        if (!matchChave && !matchTransportadora) {
          return false
        }
      }

      // Filter by status
      if (statusFilter !== "all" && frete.status !== statusFilter) {
        return false
      }

      // Filter by date
      if (dateFilter) {
        const freteDate = new Date(frete.dataEmissao).toISOString().split("T")[0]
        if (freteDate !== dateFilter) {
          return false
        }
      }

      return true
    })
    
    // Ordenar
    if (sortField) {
      result = [...result].sort((a, b) => {
        let comparison = 0
        
        switch (sortField) {
          case "placa":
            comparison = a.placaVeiculo.localeCompare(b.placaVeiculo)
            break
          case "transportadora":
            comparison = a.transportadora.localeCompare(b.transportadora)
            break
          case "chave":
            comparison = a.chaveAcesso.localeCompare(b.chaveAcesso)
            break
          case "dataEmissao":
            comparison = new Date(a.dataEmissao).getTime() - new Date(b.dataEmissao).getTime()
            break
          case "valor":
            comparison = a.valor - b.valor
            break
          case "status":
            comparison = statusLabels[a.status].localeCompare(statusLabels[b.status])
            break
          case "recebedor":
            const recebedorA = a.recebidoPor || ""
            const recebedorB = b.recebidoPor || ""
            comparison = recebedorA.localeCompare(recebedorB)
            break
          case "dataRecebimento":
            const dataA = a.recebidoEm ? new Date(a.recebidoEm).getTime() : 0
            const dataB = b.recebidoEm ? new Date(b.recebidoEm).getTime() : 0
            comparison = dataA - dataB
            break
        }
        
        return sortDirection === "asc" ? comparison : -comparison
      })
    }
    
    return result
  }, [fretes, searchQuery, statusFilter, dateFilter, sortField, sortDirection])
  
  // Função para alternar ordenação
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }
  
  // Componente de ícone de ordenação
  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-1 h-3 w-3" />
    }
    return sortDirection === "asc" 
      ? <ArrowUp className="ml-1 h-3 w-3" /> 
      : <ArrowDown className="ml-1 h-3 w-3" />
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Fretes</h1>
        <p className="text-muted-foreground">
          {filteredFretes.length} de {fretes.length} frete(s)
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:flex-wrap">
          <div className="relative flex-1 sm:min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por Chave ou Transportadora..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative w-full sm:w-44">
            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="date"
              className="pl-9"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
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
              <SelectItem value="aguardando_entrega">Aguardando Entrega</SelectItem>
              <SelectItem value="rejeitado_recebedor">Rejeitado pelo Recebedor</SelectItem>
              <SelectItem value="devolvido_cancelado">Devolvido/Cancelado</SelectItem>
              <SelectItem value="aguardando_sefaz">Aguardando Sefaz</SelectItem>
              <SelectItem value="falha_sefaz">Falha no Sefaz</SelectItem>
              <SelectItem value="pagamento_pendente">Pagamento Pendente</SelectItem>
              <SelectItem value="pago">Pago</SelectItem>
            </SelectContent>
          </Select>
          {(searchQuery || statusFilter !== "all" || dateFilter) && (
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("")
                setStatusFilter("all")
                setDateFilter("")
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
                    <TableHead className="w-[120px]">
                      <button
                        onClick={() => handleSort("placa")}
                        className="flex items-center hover:text-foreground transition-colors"
                      >
                        Placa
                        <SortIcon field="placa" />
                      </button>
                    </TableHead>
                    <TableHead className="w-[160px]">
                      <button
                        onClick={() => handleSort("transportadora")}
                        className="flex items-center hover:text-foreground transition-colors"
                      >
                        Transportadora
                        <SortIcon field="transportadora" />
                      </button>
                    </TableHead>
                    <TableHead className="w-[100px]">
                      <button
                        onClick={() => handleSort("chave")}
                        className="flex items-center hover:text-foreground transition-colors"
                      >
                        Chave
                        <SortIcon field="chave" />
                      </button>
                    </TableHead>
                    <TableHead className="w-[120px]">
                      <button
                        onClick={() => handleSort("dataEmissao")}
                        className="flex items-center hover:text-foreground transition-colors"
                      >
                        Data Emissao
                        <SortIcon field="dataEmissao" />
                      </button>
                    </TableHead>
                    <TableHead className="w-[100px]">
                      <button
                        onClick={() => handleSort("valor")}
                        className="flex items-center hover:text-foreground transition-colors"
                      >
                        Valor
                        <SortIcon field="valor" />
                      </button>
                    </TableHead>
                    <TableHead className="w-[160px]">
                      <button
                        onClick={() => handleSort("status")}
                        className="flex items-center hover:text-foreground transition-colors"
                      >
                        Status
                        <SortIcon field="status" />
                      </button>
                    </TableHead>
                    <TableHead className="w-[140px]">
                      <button
                        onClick={() => handleSort("recebedor")}
                        className="flex items-center hover:text-foreground transition-colors"
                      >
                        Recebedor
                        <SortIcon field="recebedor" />
                      </button>
                    </TableHead>
                    <TableHead className="w-[150px]">
                      <button
                        onClick={() => handleSort("dataRecebimento")}
                        className="flex items-center hover:text-foreground transition-colors"
                      >
                        Data Recebimento
                        <SortIcon field="dataRecebimento" />
                      </button>
                    </TableHead>
                  </TableRow>
                </TableHeader>
              </Table>
              <div className="max-h-[320px] overflow-y-auto">
                <Table>
                  <TableBody>
                    {filteredFretes.map((frete) => {
                      return (
                        <TableRow key={frete.id}>
                          <TableCell className="w-[120px]">
                            <div className="flex items-center gap-2">
                              <div className="flex h-8 w-8 items-center justify-center rounded bg-muted">
                                <Truck className="h-4 w-4" />
                              </div>
                              <span className="font-medium">{frete.placaVeiculo}</span>
                            </div>
                          </TableCell>
                          <TableCell className="w-[160px] truncate">
                            {frete.transportadora}
                          </TableCell>
                          <TableCell className="w-[100px] font-mono">
                            ...
                            <strong>{frete.chaveAcesso.slice(-6)}</strong>
                          </TableCell>
                          <TableCell className="w-[120px]">{formatarData(frete.dataEmissao)}</TableCell>
                          <TableCell className="w-[100px] font-medium">
                            {formatarValor(frete.valor)}
                          </TableCell>
                          <TableCell className="w-[160px]">
                            <Badge className={statusColors[frete.status]}>
                              {statusLabels[frete.status]}
                            </Badge>
                          </TableCell>
                          <TableCell className="w-[140px] text-sm">
                            {frete.recebidoPor || "-"}
                          </TableCell>
                          <TableCell className="w-[150px] text-sm text-muted-foreground">
                            {frete.recebidoEm ? formatarDataHora(frete.recebidoEm) : "-"}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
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
                ? "Ainda nao ha fretes cadastrados no sistema."
                : "Tente ajustar os filtros de busca."}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
