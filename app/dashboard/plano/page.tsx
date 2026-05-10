"use client"

import { useState } from "react"
import {
  Crown,
  Activity,
  AlertCircle,
  CreditCard,
  ArrowUpCircle,
  Receipt,
  QrCode,
  Landmark,
  Wallet,
  Clock,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"

// Mock Data - Faturas
const MOCK_FATURAS = [
  {
    id: "FAT001",
    mes: "Fevereiro 2024",
    valor: 2299.9,
    status: "pago",
    dataPagamento: "2024-02-10",
  },
  {
    id: "FAT002",
    mes: "Marco 2024",
    valor: 2299.9,
    status: "pago",
    dataPagamento: "2024-03-08",
  },
  {
    id: "FAT003",
    mes: "Abril 2024",
    valor: 2456.77,
    status: "pago",
    dataPagamento: "2024-04-12",
    excedentes: 137,
  },
  {
    id: "FAT004",
    mes: "Maio 2024",
    valor: 2299.9,
    status: "aguardando",
    dataVencimento: "2024-05-15",
  },
  {
    id: "FAT005",
    mes: "Junho 2024",
    valor: 2299.9,
    status: "aberto",
    provisorio: true,
  },
]

function formatarValor(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
}

function getStatusBadge(status: string) {
  switch (status) {
    case "pago":
      return <Badge className="bg-emerald-100 text-emerald-700">Pago</Badge>
    case "aguardando":
      return <Badge className="bg-amber-100 text-amber-700">Aguardando Pagamento</Badge>
    case "aberto":
      return <Badge className="bg-blue-100 text-blue-700">Em Aberto</Badge>
    default:
      return <Badge variant="secondary">{status}</Badge>
  }
}

export default function PlanoPage() {
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false)

  // Mock data do plano
  const plano = {
    nome: "Enterprise Ouro",
    fretesInclusos: 2000,
    fretesProcessados: 1690,
    fretesExcedentes: 0,
    taxaExcedente: 1.145,
    valorAssinatura: 2299.9,
  }

  const porcentagemUso = (plano.fretesProcessados / plano.fretesInclusos) * 100
  const fretesRestantes = plano.fretesInclusos - plano.fretesProcessados

  const handleSelectPayment = (metodo: string) => {
    toast.success(`Metodo selecionado: ${metodo}`, {
      description: "Voce sera redirecionado para concluir o pagamento.",
    })
    setIsPaymentModalOpen(false)
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Gerenciamento do Plano</h1>
        <p className="text-muted-foreground">
          Acompanhe seu plano, consumo e faturas
        </p>
      </div>

      {/* Grid 2x2 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Card 1: Plano Atual */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-medium">
              <Crown className="h-5 w-5 text-amber-500" />
              Plano Atual
            </CardTitle>
            <Badge className="bg-amber-100 text-amber-700">Premium</Badge>
          </CardHeader>
          <CardContent>
            <p className="mb-1 text-2xl font-bold">{plano.nome}</p>
            <p className="mb-4 text-sm text-muted-foreground">
              {plano.fretesInclusos.toLocaleString("pt-BR")} fretes inclusos por mes
            </p>
            <Button variant="outline" className="w-full gap-2 text-blue-600 hover:text-blue-700">
              <ArrowUpCircle className="h-4 w-4" />
              Fazer Upgrade de Plano
            </Button>
          </CardContent>
        </Card>

        {/* Card 2: Uso do Ciclo */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-medium">
              <Activity className="h-5 w-5 text-blue-600" />
              Uso do Ciclo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-2">
              <Progress value={porcentagemUso} className="h-3" />
            </div>
            <p className="mb-1 text-lg font-semibold">
              {plano.fretesProcessados.toLocaleString("pt-BR")} /{" "}
              {plano.fretesInclusos.toLocaleString("pt-BR")} fretes processados
            </p>
            <p className="text-sm text-muted-foreground">
              Voce ainda pode processar{" "}
              <span className="font-medium text-foreground">
                {fretesRestantes.toLocaleString("pt-BR")}
              </span>{" "}
              fretes sem taxas adicionais
            </p>
          </CardContent>
        </Card>

        {/* Card 3: Consumo Adicional */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-medium">
              <AlertCircle className="h-5 w-5 text-amber-500" />
              Consumo Adicional
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-1 text-4xl font-bold text-amber-500">
              {plano.fretesExcedentes}
            </p>
            <p className="mb-1 text-sm font-medium">
              Fretes processados alem da franquia
            </p>
            <p className="text-sm text-muted-foreground">
              Taxa atual: {formatarValor(plano.taxaExcedente)} por frete excedente
            </p>
          </CardContent>
        </Card>

        {/* Card 4: Fatura Atual */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-medium">
              <CreditCard className="h-5 w-5 text-emerald-600" />
              Fatura Atual
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-1 text-3xl font-bold text-emerald-600">
              {formatarValor(plano.valorAssinatura)}
            </p>
            <p className="mb-4 text-sm text-muted-foreground">
              Assinatura {plano.nome} ({formatarValor(plano.valorAssinatura)}) + Extras (
              {formatarValor(0)})
            </p>
            <div className="flex gap-2">
              <Button
                className="flex-1 gap-2 bg-blue-600 hover:bg-blue-700"
                onClick={() => setIsPaymentModalOpen(true)}
              >
                <CreditCard className="h-4 w-4" />
                Pagar Fatura
              </Button>
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => setIsHistoryModalOpen(true)}
              >
                <Clock className="h-4 w-4" />
                Historico
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal Pagar Fatura */}
      <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Selecione o Metodo de Pagamento
            </DialogTitle>
            <DialogDescription>
              Escolha como deseja pagar sua fatura de {formatarValor(plano.valorAssinatura)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            <Button
              variant="outline"
              className="w-full justify-start gap-3 py-6"
              onClick={() => handleSelectPayment("Pix")}
            >
              <QrCode className="h-5 w-5 text-emerald-600" />
              <div className="text-left">
                <p className="font-medium">Pix</p>
                <p className="text-xs text-muted-foreground">Aprovacao imediata</p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-3 py-6"
              onClick={() => handleSelectPayment("Boleto Bancário")}
            >
              <Landmark className="h-5 w-5 text-blue-600" />
              <div className="text-left">
                <p className="font-medium">Boleto Bancario</p>
                <p className="text-xs text-muted-foreground">Compensacao em ate 3 dias uteis</p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-3 py-6"
              onClick={() => handleSelectPayment("Cartão de Crédito")}
            >
              <Wallet className="h-5 w-5 text-purple-600" />
              <div className="text-left">
                <p className="font-medium">Cartao de Credito</p>
                <p className="text-xs text-muted-foreground">Parcele em ate 12x</p>
              </div>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Historico de Faturas */}
      <Dialog open={isHistoryModalOpen} onOpenChange={setIsHistoryModalOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              Historico de Faturas
            </DialogTitle>
            <DialogDescription>
              Visualize todas as suas faturas anteriores e atuais
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[400px] overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Referencia</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Consumo</TableHead>
                  <TableHead className="text-right">Detalhes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_FATURAS.map((fatura) => (
                  <TableRow key={fatura.id}>
                    <TableCell className="font-medium">{fatura.mes}</TableCell>
                    <TableCell>
                      {formatarValor(fatura.valor)}
                      {fatura.provisorio && (
                        <span className="ml-1 text-xs text-muted-foreground">(provisorio)</span>
                      )}
                    </TableCell>
                    <TableCell>{getStatusBadge(fatura.status)}</TableCell>
                    <TableCell className="text-sm">
                      Franquia + {fatura.excedentes ?? 0} Excedentes
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">
                      {fatura.dataPagamento && `Pago em ${new Date(fatura.dataPagamento).toLocaleDateString("pt-BR")}`}
                      {fatura.dataVencimento && `Vence em ${new Date(fatura.dataVencimento).toLocaleDateString("pt-BR")}`}
                      {fatura.provisorio && "Ciclo atual"}
                      {!fatura.dataPagamento && !fatura.dataVencimento && !fatura.provisorio && "Assinatura Enterprise Ouro"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
