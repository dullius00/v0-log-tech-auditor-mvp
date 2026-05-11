"use client"

import { useState, useMemo } from "react"
import {
  CreditCard,
  AlertTriangle,
  Truck,
  Package,
  WifiOff,
  TrendingUp,
  Timer,
  Gauge,
  SearchX,
  Loader2,
  Search,
  Filter,
  Calendar,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import {
  formatarValor,
  formatarData,
  formatarDataHora,
} from "@/lib/data-generators"
import type { Frete, FreteStatus } from "@/lib/types"
import {
  MOCK_FRETES,
  MOCK_DASHBOARD_STATS,
  MOCK_FRETES_DIARIOS,
  MOCK_PLANO,
  MOCK_TOTAL_FRETES_HISTORICO,
} from "@/lib/mock-data"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

type ViewMode = "overview" | "pendentes" | "rejeitados" | "falha_sefaz"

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

export default function Dashboard() {
  const [viewMode, setViewMode] = useState<ViewMode>("overview")
  const [selectedFrete, setSelectedFrete] = useState<Frete | null>(null)
  const [confirmAction, setConfirmAction] = useState<"resolver" | "cancelar" | "bulk_pagar" | null>(null)
  const [sefazConectado, setSefazConectado] = useState(true)
  
  // Estados para bulk actions
  const [selectedFretes, setSelectedFretes] = useState<Set<string>>(new Set())
  const [loadingFretes, setLoadingFretes] = useState<Set<string>>(new Set())
  
  // Estados para busca nas telas filtradas
  const [searchQuery, setSearchQuery] = useState("")
  const [dateFilter, setDateFilter] = useState("")

  // Dados mock estaticos
  const { pagamentosPendentes, fretesRejeitados, falhaSefaz } = MOCK_DASHBOARD_STATS

  // Calculo de tempo poupado (1.5 minutos por frete processado)
  const totalFretesProcessados = 523
  const totalMinutosPoupados = totalFretesProcessados * 1.5
  const horasPoupadas = Math.floor(totalMinutosPoupados / 60)
  const minutosPoupados = Math.round(totalMinutosPoupados % 60)

  // Dados do grafico
  const dadosGrafico = MOCK_FRETES_DIARIOS.map((item) => ({
    dia: `${item.dia}`,
    fretes: item.quantidade,
  }))

  // Total de fretes no mes
  const totalFretesMes = MOCK_FRETES_DIARIOS.reduce((acc, item) => acc + item.quantidade, 0)

  // Confirmar pagamento individual (sem modal, com loading + toast)
  const handleConfirmarPagamentoIndividual = (frete: Frete) => {
    // Adiciona ao estado de loading
    setLoadingFretes((prev) => new Set(prev).add(frete.id))
    
    // Simula delay de processamento
    setTimeout(() => {
      setLoadingFretes((prev) => {
        const next = new Set(prev)
        next.delete(frete.id)
        return next
      })
      
      toast.success("Pagamento confirmado!", {
        description: `Frete ...${frete.chaveAcesso.slice(-6)} marcado como pago.`,
      })
    }, 800)
  }

  // Confirmar pagamentos em lote (com modal)
  const handleConfirmarPagamentosBulk = () => {
    const count = selectedFretes.size
    
    // Adiciona todos ao loading
    setLoadingFretes(new Set(selectedFretes))
    setConfirmAction(null)
    
    // Simula delay de processamento
    setTimeout(() => {
      setLoadingFretes(new Set())
      setSelectedFretes(new Set())
      
      toast.success(`${count} pagamento(s) confirmado(s)!`, {
        description: "Todos os fretes selecionados foram marcados como pagos.",
      })
    }, 1200)
  }

  // Resolver rejeicao (destrutivo, mantém modal)
  const handleResolver = () => {
    toast.success("Rejeicao resolvida!", {
      description: "O problema foi marcado como solucionado.",
    })
    setSelectedFrete(null)
    setConfirmAction(null)
  }

  // Cancelar frete (destrutivo, mantém modal)
  const handleCancelar = () => {
    toast.success("Frete cancelado!", {
      description: "O frete foi marcado como cancelado/devolvido.",
    })
    setSelectedFrete(null)
    setConfirmAction(null)
  }

  const toggleSefaz = () => {
    setSefazConectado(!sefazConectado)
    toast.info(sefazConectado ? "SEFAZ desconectado" : "SEFAZ conectado", {
      description: "Status de conexao alterado para simulacao.",
    })
  }

  // Total de fretes por categoria (sem filtros de busca)
  const getTotalFretesByView = useMemo(() => {
    switch (viewMode) {
      case "pendentes":
        return MOCK_FRETES.filter((f) => f.status === "pagamento_pendente").length
      case "rejeitados":
        return MOCK_FRETES.filter((f) => f.status === "rejeitado_recebedor").length
      case "falha_sefaz":
        return MOCK_FRETES.filter((f) => f.status === "falha_sefaz").length
      default:
        return 0
    }
  }, [viewMode])

  const getFilteredFretes = useMemo(() => {
    let baseFretes: typeof MOCK_FRETES = []
    
    switch (viewMode) {
      case "pendentes":
        baseFretes = MOCK_FRETES.filter((f) => f.status === "pagamento_pendente")
        break
      case "rejeitados":
        baseFretes = MOCK_FRETES.filter((f) => f.status === "rejeitado_recebedor")
        break
      case "falha_sefaz":
        baseFretes = MOCK_FRETES.filter((f) => f.status === "falha_sefaz")
        break
      default:
        return []
    }
    
    return baseFretes.filter((frete) => {
      // Filter by search query (chave de acesso ou transportadora)
      if (searchQuery) {
        const query = searchQuery.toLowerCase().trim()
        const matchChave = frete.chaveAcesso.toLowerCase().includes(query)
        const matchTransportadora = frete.transportadora.toLowerCase().includes(query)
        if (!matchChave && !matchTransportadora) {
          return false
        }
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
  }, [viewMode, searchQuery, dateFilter])

  // Toggle selecao individual
  const toggleFreteSelection = (freteId: string) => {
    setSelectedFretes((prev) => {
      const next = new Set(prev)
      if (next.has(freteId)) {
        next.delete(freteId)
      } else {
        next.add(freteId)
      }
      return next
    })
  }

  // Toggle selecao de todos
  const toggleSelectAll = () => {
    const filteredFretes = getFilteredFretes
    if (selectedFretes.size === filteredFretes.length) {
      setSelectedFretes(new Set())
    } else {
      setSelectedFretes(new Set(filteredFretes.map((f) => f.id)))
    }
  }

  const FreteCard = ({ frete, showCheckbox = false }: { frete: Frete; showCheckbox?: boolean }) => {
    const isLoading = loadingFretes.has(frete.id)
    const isSelected = selectedFretes.has(frete.id)
    
    return (
      <Card className={isSelected ? "ring-2 ring-primary" : ""}>
        <CardContent className="pt-6">
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-center gap-3">
              {showCheckbox && (
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => toggleFreteSelection(frete.id)}
                  disabled={isLoading}
                />
              )}
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <Truck className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold">{frete.placaVeiculo}</p>
                <p className="text-sm text-muted-foreground">{frete.transportadora}</p>
              </div>
            </div>
            <Badge className={statusColors[frete.status]}>
              {statusLabels[frete.status]}
            </Badge>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Chave de Acesso</span>
              <span className="font-mono">
                ...
                <strong>{frete.chaveAcesso.slice(-6)}</strong>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Data de Emissao</span>
              <span>{formatarData(frete.dataEmissao)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Valor</span>
              <span className="font-semibold">{formatarValor(frete.valor)}</span>
            </div>
            {frete.recebidoPor && frete.recebidoEm && (
              <div className="mt-2 rounded bg-muted p-2 text-xs">
                Recebido por: {frete.recebidoPor} em{" "}
                {formatarDataHora(frete.recebidoEm)}
              </div>
            )}
            {frete.status === "rejeitado_recebedor" && frete.descricaoErro && (
              <div className="mt-2 rounded bg-red-50 p-2 text-xs text-red-800">
                <strong>Motivo:</strong> {frete.descricaoErro}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="mt-4 flex gap-2">
            {frete.status === "pagamento_pendente" && (
              <Button
                size="sm"
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                onClick={() => handleConfirmarPagamentoIndividual(frete)}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  "Confirmar Pagamento"
                )}
              </Button>
            )}
            {frete.status === "rejeitado_recebedor" && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setSelectedFrete(frete)
                    setConfirmAction("resolver")
                  }}
                >
                  Resolvido
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setSelectedFrete(frete)
                    setConfirmAction("cancelar")
                  }}
                >
                  Cancelado
                </Button>
              </>
            )}
            {frete.status === "falha_sefaz" && (
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => {
                  toast.info("Tentando reconectar ao SEFAZ...", {
                    description: "Aguarde enquanto verificamos a conexao.",
                  })
                }}
              >
                Tentar Novamente
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex h-full flex-col overflow-hidden lg:max-h-full">
      {/* Header */}
      <div className="mb-3 flex shrink-0 items-start justify-between lg:mb-2">
        <div>
          <h1 className="text-xl font-bold lg:text-lg">
            {viewMode === "overview" && "Visao Geral"}
            {viewMode === "pendentes" && "Pagamentos Pendentes"}
            {viewMode === "rejeitados" && "Fretes Rejeitados"}
            {viewMode === "falha_sefaz" && "Falha no SEFAZ"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {viewMode === "overview"
              ? "Acompanhe os fretes e pagamentos"
              : `${getFilteredFretes.length} de ${getTotalFretesByView} frete(s)`}
          </p>
        </div>

        {viewMode === "overview" && (
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={toggleSefaz}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                sefazConectado ? "bg-emerald-500" : "bg-red-500"
              }`}
            />
            <span className="text-sm font-medium">
              SEFAZ: {sefazConectado ? "Conectado" : "Desconectado"}
            </span>
          </Button>
        )}

        {viewMode !== "overview" && (
          <Button variant="outline" onClick={() => {
            setViewMode("overview")
            setSelectedFretes(new Set())
            setSearchQuery("")
            setDateFilter("")
          }}>
            Voltar
          </Button>
        )}
      </div>

      {/* Overview Cards */}
      {viewMode === "overview" && (
        <>
          {/* Stats Row - 3 main cards */}
          <div className="mb-4 grid gap-3 sm:grid-cols-3 lg:mb-3">
            <Card
              className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
              onClick={() => setViewMode("pendentes")}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-1">
                <CardTitle className="text-base font-medium text-muted-foreground">
                  Pagamentos Pendentes
                </CardTitle>
                <CreditCard className="h-5 w-5 text-amber-600" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{pagamentosPendentes}</p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
              onClick={() => setViewMode("rejeitados")}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-1">
                <CardTitle className="text-base font-medium text-muted-foreground">
                  Fretes Rejeitados
                </CardTitle>
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{fretesRejeitados}</p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
              onClick={() => setViewMode("falha_sefaz")}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-1">
                <CardTitle className="text-base font-medium text-muted-foreground">
                  Falha no SEFAZ
                </CardTitle>
                <WifiOff className="h-5 w-5 text-orange-600" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{falhaSefaz}</p>
              </CardContent>
            </Card>
          </div>

          {/* Detalhes do Plano - Grid Assimetrico */}
          <div className="flex-1 lg:flex lg:flex-col lg:min-h-0">
            <h2 className="mb-2 text-base font-semibold lg:mb-2">Detalhes do Plano</h2>
            <div className="grid gap-3 lg:grid-cols-3 lg:flex-1 lg:min-h-0">
              {/* Card Grande - Grafico (lado esquerdo, ocupa 2 colunas em lg) */}
              <Card className="lg:col-span-2 lg:flex lg:flex-col lg:min-h-0">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="flex items-center gap-2 text-base font-medium">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Fretes Processados No Mes
                  </CardTitle>
                  <span className="text-2xl font-bold">{totalFretesMes}</span>
                </CardHeader>
                <CardContent className="flex-1 lg:min-h-0">
                  <div className="h-44 lg:h-full lg:min-h-[140px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dadosGrafico}>
<XAxis
                                          dataKey="dia"
                                          fontSize={12}
                                          tickLine={false}
                                          axisLine={false}
                                          label={{ value: "Dia", position: "insideBottom", offset: -5, fontSize: 12 }}
                                        />
                                        <YAxis
                                          fontSize={12}
                                          tickLine={false}
                                          axisLine={false}
                                          allowDecimals={false}
                                          label={{ value: "Fretes", angle: -90, position: "insideLeft", fontSize: 12 }}
                                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="rounded-lg border bg-background p-2 shadow-sm">
                                  <p className="text-sm font-medium">
                                    Dia {payload[0].payload.dia}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {payload[0].value} frete(s)
                                  </p>
                                </div>
                              )
                            }
                            return null
                          }}
                        />
                        <Bar
                          dataKey="fretes"
                          fill="hsl(var(--primary))"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Cards Empilhados (lado direito) */}
              <div className="flex flex-col gap-3">
                {/* Tempo Poupado */}
                <Card className="flex-1 flex flex-col justify-center">
                  <CardHeader className="flex flex-row items-center justify-between pb-1">
                    <CardTitle className="flex items-center gap-2 text-base font-medium">
                      <Timer className="h-5 w-5 text-emerald-600" />
                      Tempo Poupado
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-emerald-600">
                      {horasPoupadas}h {minutosPoupados.toString().padStart(2, "0")}min
                    </p>
                    <p className="text-base text-muted-foreground">
                      {totalFretesProcessados} fretes processados
                    </p>
                  </CardContent>
                </Card>

                {/* Franquia do Plano */}
                <Card className="flex-1 flex flex-col justify-center">
                  <CardHeader className="flex flex-row items-center justify-between pb-1">
                    <CardTitle className="flex items-center gap-2 text-base font-medium">
                      <Gauge className="h-5 w-5 text-blue-600" />
                      Franquia do Plano
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-blue-600">
                      {MOCK_PLANO.fretesDisponiveis}
                    </p>
                    <p className="text-base text-muted-foreground">
                      Uso: {MOCK_PLANO.fretesUsados}/{MOCK_PLANO.franquiaTotal}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {/* Empty state - nunca mostra pois temos mock data */}
          {MOCK_FRETES.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Package className="mb-4 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-2 text-lg font-semibold">Nenhum frete cadastrado</h3>
                <p className="mb-4 text-center text-sm text-muted-foreground">
                  Comece registrando um novo frete para acompanhar as entregas.
                </p>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Filtered View */}
      {viewMode !== "overview" && (
        <div className="flex flex-1 flex-col min-h-0">
          {/* Search Filters */}
          <Card className="mb-4 shrink-0">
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
              {(searchQuery || dateFilter) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("")
                    setDateFilter("")
                  }}
                >
                  Limpar Filtros
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Bulk Actions Bar - apenas para pagamentos pendentes */}
          {viewMode === "pendentes" && getFilteredFretes.length > 0 && (
            <div className="mb-4 flex shrink-0 items-center justify-between rounded-lg border bg-muted/50 p-3">
              <div className="flex items-center gap-3">
                <Checkbox
                  checked={selectedFretes.size === getFilteredFretes.length && selectedFretes.size > 0}
                  onCheckedChange={toggleSelectAll}
                />
                <span className="text-sm text-muted-foreground">
                  {selectedFretes.size > 0
                    ? `${selectedFretes.size} selecionado(s)`
                    : "Selecionar todos"}
                </span>
              </div>
              {selectedFretes.size > 0 && (
                <Button
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700"
                  onClick={() => setConfirmAction("bulk_pagar")}
                >
                  Confirmar {selectedFretes.size} Pagamento(s)
                </Button>
              )}
            </div>
          )}

          {/* Scrollable Cards List */}
          <div className="flex-1 overflow-y-auto min-h-0">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 pb-4">
              {getFilteredFretes.map((frete) => (
                <FreteCard
                  key={frete.id}
                  frete={frete}
                  showCheckbox={viewMode === "pendentes"}
                />
              ))}
              {getFilteredFretes.length === 0 && (
                <Card className="md:col-span-2 lg:col-span-3">
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                      <SearchX className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold text-muted-foreground">Nenhum frete encontrado</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {searchQuery || dateFilter 
                        ? "Tente ajustar os filtros de busca."
                        : "Nao ha fretes nesta categoria no momento."}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bulk Payment Confirmation Dialog */}
      <AlertDialog
        open={confirmAction === "bulk_pagar"}
        onOpenChange={(open) => !open && setConfirmAction(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Pagamentos em Lote</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja confirmar o pagamento de <strong>{selectedFretes.size}</strong> frete(s)? 
              Todos serao marcados como PAGO.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleConfirmarPagamentosBulk}
            >
              Confirmar Todos
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Resolve Dialog */}
      <AlertDialog
        open={confirmAction === "resolver"}
        onOpenChange={(open) => !open && setConfirmAction(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Marcar como Resolvido</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja marcar esta rejeicao como resolvida? O problema foi solucionado com a
              transportadora.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleResolver}>Confirmar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Cancel Dialog */}
      <AlertDialog
        open={confirmAction === "cancelar"}
        onOpenChange={(open) => !open && setConfirmAction(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar/Devolver Frete</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja marcar este frete como cancelado/devolvido? Esta acao indica que a
              mercadoria foi devolvida ao remetente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleCancelar}
            >
              Confirmar Cancelamento
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
