"use client"

import { useState } from "react"
import {
  CreditCard,
  AlertTriangle,
  CheckCircle,
  Plus,
  Truck,
  Sparkles,
  Package,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import {
  formatarValor,
  formatarData,
  formatarDataHora,
  gerarChaveAcesso,
  gerarPlaca,
  gerarValor,
  gerarDataEmissao,
  gerarTransportadora,
} from "@/lib/data-generators"
import type { Frete, FreteStatus } from "@/lib/types"
import { MOCK_FRETES, MOCK_DASHBOARD_STATS } from "@/lib/mock-data"

type ViewMode = "overview" | "pendentes" | "rejeitados" | "recebidos"

const statusLabels: Record<FreteStatus, string> = {
  nao_recebido: "Nao Recebido",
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

export default function Dashboard() {
  const [viewMode, setViewMode] = useState<ViewMode>("overview")
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)
  const [selectedFrete, setSelectedFrete] = useState<Frete | null>(null)
  const [confirmAction, setConfirmAction] = useState<"pagar" | "resolver" | "cancelar" | null>(null)

  // Form state
  const [chaveAcesso, setChaveAcesso] = useState("")
  const [valor, setValor] = useState("")
  const [dataEmissao, setDataEmissao] = useState("")
  const [placaVeiculo, setPlacaVeiculo] = useState("")
  const [transportadora, setTransportadora] = useState("")

  // Dados mock estaticos
  const { pagamentosPendentes, fretesRejeitados, recebidosHoje } = MOCK_DASHBOARD_STATS

  const gerarDadosAleatorios = () => {
    setChaveAcesso(gerarChaveAcesso())
    setValor(gerarValor().toFixed(2).replace(".", ","))
    setDataEmissao(gerarDataEmissao())
    setPlacaVeiculo(gerarPlaca())
    setTransportadora(gerarTransportadora())
  }

  // Apenas feedback visual - sem persistencia real
  const handleRegistrar = () => {
    toast.success("Frete cadastrado com sucesso!", {
      description: `Chave: ...${chaveAcesso.slice(-4)}`,
    })

    // Reset form
    setChaveAcesso("")
    setValor("")
    setDataEmissao("")
    setPlacaVeiculo("")
    setTransportadora("")
    setIsRegisterOpen(false)
  }

  // Apenas feedback visual - sem persistencia real
  const handleConfirmarPagamento = () => {
    toast.success("Pagamento confirmado!", {
      description: `Frete ...${selectedFrete?.chaveAcesso.slice(-4)} marcado como pago.`,
    })
    setSelectedFrete(null)
    setConfirmAction(null)
  }

  // Apenas feedback visual - sem persistencia real
  const handleResolver = () => {
    toast.success("Rejeicao resolvida!", {
      description: "O problema foi marcado como solucionado.",
    })
    setSelectedFrete(null)
    setConfirmAction(null)
  }

  // Apenas feedback visual - sem persistencia real
  const handleCancelar = () => {
    toast.success("Frete cancelado!", {
      description: "O frete foi marcado como cancelado/devolvido.",
    })
    setSelectedFrete(null)
    setConfirmAction(null)
  }

  const getFilteredFretes = () => {
    switch (viewMode) {
      case "pendentes":
        return MOCK_FRETES.filter((f) => f.status === "pagamento_pendente")
      case "rejeitados":
        return MOCK_FRETES.filter((f) => f.status === "rejeitado")
      case "recebidos":
        return MOCK_FRETES.filter((f) => 
          f.status === "pagamento_pendente" || f.status === "pago" || f.status === "rejeitado"
        ).slice(0, 3)
      default:
        return []
    }
  }

  const FreteCard = ({ frete }: { frete: Frete }) => {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-center gap-3">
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
                <strong>{frete.chaveAcesso.slice(-4)}</strong>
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
            {frete.status === "rejeitado" && frete.descricaoErro && (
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
                onClick={() => {
                  setSelectedFrete(frete)
                  setConfirmAction("pagar")
                }}
              >
                Confirmar Pagamento
              </Button>
            )}
            {frete.status === "rejeitado" && (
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
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {viewMode === "overview" && "Visao Geral"}
            {viewMode === "pendentes" && "Pagamentos Pendentes"}
            {viewMode === "rejeitados" && "Fretes Rejeitados"}
            {viewMode === "recebidos" && "Recebidos Hoje"}
          </h1>
          <p className="text-muted-foreground">
            {viewMode === "overview"
              ? "Acompanhe os fretes e pagamentos"
              : `${getFilteredFretes().length} frete(s)`}
          </p>
        </div>

        {viewMode !== "overview" ? (
          <Button variant="outline" onClick={() => setViewMode("overview")}>
            Voltar
          </Button>
        ) : (
          <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Registrar Frete
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Registrar Novo Frete</DialogTitle>
                <DialogDescription>
                  Cadastre um novo frete no sistema para recebimento.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Chave de Acesso</Label>
                  <Input
                    placeholder="44 digitos da chave"
                    value={chaveAcesso}
                    onChange={(e) => setChaveAcesso(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Valor (R$)</Label>
                  <Input
                    placeholder="0,00"
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Data de Emissao</Label>
                  <Select value={dataEmissao} onValueChange={setDataEmissao}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 30 }).map((_, i) => {
                        const date = new Date()
                        date.setDate(date.getDate() - i)
                        const dateStr = date.toISOString().split("T")[0]
                        const formattedDate = date.toLocaleDateString("pt-BR")
                        return (
                          <SelectItem key={dateStr} value={dateStr}>
                            {formattedDate}
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Placa do Veiculo</Label>
                  <Input
                    placeholder="EX: ABC1D23"
                    value={placaVeiculo}
                    onChange={(e) => setPlacaVeiculo(e.target.value.toUpperCase())}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Transportadora</Label>
                  <Input
                    placeholder="NOME DA TRANSPORTADORA"
                    value={transportadora}
                    onChange={(e) => setTransportadora(e.target.value.toUpperCase())}
                  />
                </div>
              </div>
              <DialogFooter className="flex-col gap-2 sm:flex-col">
                <Button variant="outline" className="gap-2" onClick={gerarDadosAleatorios}>
                  <Sparkles className="h-4 w-4" />
                  Gerar Dados Aleatorios
                </Button>
                <Button
                  onClick={handleRegistrar}
                  disabled={
                    !chaveAcesso || !valor || !dataEmissao || !placaVeiculo || !transportadora
                  }
                >
                  Salvar Frete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Overview Cards */}
      {viewMode === "overview" && (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <Card
              className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
              onClick={() => setViewMode("pendentes")}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pagamentos Pendentes
                </CardTitle>
                <CreditCard className="h-4 w-4 text-amber-600" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{pagamentosPendentes}</p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
              onClick={() => setViewMode("rejeitados")}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Fretes Rejeitados
                </CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{fretesRejeitados}</p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
              onClick={() => setViewMode("recebidos")}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Recebidos Hoje
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{recebidosHoje}</p>
              </CardContent>
            </Card>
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
                <Button onClick={() => setIsRegisterOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Registrar Frete
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Filtered View */}
      {viewMode !== "overview" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {getFilteredFretes().map((frete) => (
            <FreteCard key={frete.id} frete={frete} />
          ))}
          {getFilteredFretes().length === 0 && (
            <Card className="md:col-span-2 lg:col-span-3">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Package className="mb-4 h-12 w-12 text-muted-foreground" />
                <h3 className="text-lg font-semibold">Nenhum frete encontrado</h3>
                <p className="text-sm text-muted-foreground">
                  Nao ha fretes nesta categoria no momento.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Confirm Payment Dialog */}
      <AlertDialog
        open={confirmAction === "pagar"}
        onOpenChange={(open) => !open && setConfirmAction(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Pagamento</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja confirmar o pagamento deste frete? O status passara para PAGO.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleConfirmarPagamento}
            >
              Confirmar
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
            <AlertDialogAction variant="destructive" onClick={handleCancelar}>
              Confirmar Cancelamento
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
