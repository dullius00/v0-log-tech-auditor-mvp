"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Search,
  Truck,
  Package,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { useStore } from "@/lib/store"
import { formatarValor, formatarData, gerarIdUnico } from "@/lib/data-generators"
import type { Frete, TipoErro } from "@/lib/types"

type Step =
  | "search"
  | "warning-duplicates"
  | "select-frete"
  | "details"
  | "confirm-validate"
  | "select-error-type"
  | "error-details"
  | "success"

const tiposErro = [
  { value: "peso_quantidade" as TipoErro, label: "Peso/Quantidade" },
  { value: "dano_fisico" as TipoErro, label: "Dano Físico" },
  { value: "erro_documento" as TipoErro, label: "Erro de Documento" },
]

export default function ReceberFrete() {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const searchFretesByChave = useStore((state) => state.searchFretesByChave)
  const updateFrete = useStore((state) => state.updateFrete)
  const addLog = useStore((state) => state.addLog)
  const usuario = useStore((state) => state.usuario)

  const [step, setStep] = useState<Step>("search")
  const [searchValue, setSearchValue] = useState("")
  const [fretesEncontrados, setFretesEncontrados] = useState<Frete[]>([])
  const [selectedFrete, setSelectedFrete] = useState<Frete | null>(null)
  const [selectedTipoErro, setSelectedTipoErro] = useState<TipoErro | null>(null)
  const [descricaoErro, setDescricaoErro] = useState("")

  // Autofocus no input de busca
  useEffect(() => {
    if (step === "search" && inputRef.current) {
      inputRef.current.focus()
    }
  }, [step])

  // Auto redirect after success
  useEffect(() => {
    if (step === "success") {
      const timer = setTimeout(() => {
        router.push("/recebedor")
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [step, router])

  const handleSearch = () => {
    if (searchValue.length !== 4) return

    const fretes = searchFretesByChave(searchValue)
    setFretesEncontrados(fretes)

    if (fretes.length === 0) {
      // No freights found - could show a message
      return
    } else if (fretes.length === 1) {
      setSelectedFrete(fretes[0])
      setStep("details")
    } else {
      setStep("warning-duplicates")
    }
  }

  const handleSelectFrete = (frete: Frete) => {
    setSelectedFrete(frete)
    setStep("details")
  }

  const handleValidar = () => {
    if (!selectedFrete) return

    updateFrete(selectedFrete.id, {
      status: "pagamento_pendente",
      recebidoPor: usuario?.nome || "Recebedor",
      recebidoEm: new Date().toISOString(),
    })

    addLog({
      id: gerarIdUnico(),
      freteId: selectedFrete.id,
      acao: "Frete validado pelo recebedor",
      usuario: usuario?.nome || "Recebedor",
      dataHora: new Date().toISOString(),
    })

    setStep("success")
  }

  const handleRejeitar = () => {
    if (!selectedFrete || !selectedTipoErro) return

    updateFrete(selectedFrete.id, {
      status: "rejeitado",
      recebidoPor: usuario?.nome || "Recebedor",
      recebidoEm: new Date().toISOString(),
      tipoErro: selectedTipoErro,
      descricaoErro,
    })

    addLog({
      id: gerarIdUnico(),
      freteId: selectedFrete.id,
      acao: `Frete rejeitado - ${tiposErro.find((t) => t.value === selectedTipoErro)?.label}`,
      usuario: usuario?.nome || "Recebedor",
      dataHora: new Date().toISOString(),
      detalhes: descricaoErro,
    })

    router.push("/recebedor")
  }

  const resetSearch = () => {
    setSearchValue("")
    setFretesEncontrados([])
    setSelectedFrete(null)
    setSelectedTipoErro(null)
    setDescricaoErro("")
    setStep("search")
  }

  // Search Screen
  if (step === "search") {
    return (
      <main className="flex min-h-screen flex-col bg-background">
        <header className="flex items-center gap-3 p-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Receber Frete</h1>
        </header>

        <div className="flex-1 px-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Busca por Chave de Acesso</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Últimos 4 Dígitos da Chave de Acesso</Label>
                <Input
                  ref={inputRef}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  placeholder="Ex: 1234"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value.replace(/\D/g, ""))}
                  className="text-center text-lg tracking-widest"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearch()
                  }}
                />
              </div>

              <Button
                className="h-12 w-full gap-2"
                onClick={handleSearch}
                disabled={searchValue.length !== 4}
              >
                <Search className="h-4 w-4" />
                Pesquisar
              </Button>

              {fretesEncontrados.length === 0 && searchValue.length === 4 && (
                <p className="text-center text-sm text-muted-foreground">
                  Nenhum frete encontrado com esses dígitos.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    )
  }

  // Warning Duplicates Dialog
  if (step === "warning-duplicates") {
    return (
      <main className="flex min-h-screen flex-col bg-background">
        <header className="flex items-center gap-3 p-4">
          <Button variant="ghost" size="icon" onClick={resetSearch}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Receber Frete</h1>
        </header>

        <div className="flex flex-1 items-center justify-center px-4">
          <Card className="w-full max-w-sm">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                  <AlertTriangle className="h-8 w-8 text-amber-600" />
                </div>
                <h2 className="mb-2 text-xl font-semibold">Atenção</h2>
                <div className="mb-4 rounded-lg bg-amber-50 p-3">
                  <p className="font-medium text-amber-800">
                    {fretesEncontrados.length} fretes encontrados com os mesmos últimos 4 dígitos
                  </p>
                </div>
                <p className="mb-6 text-sm text-muted-foreground">
                  Verifique cuidadosamente os outros dados da nota (placa do caminhão,
                  transportadora, valor, data de emissão) para identificar o frete correto
                  antes de validar.
                </p>
                <Button
                  className="w-full bg-amber-500 text-white hover:bg-amber-600"
                  onClick={() => setStep("select-frete")}
                >
                  Entendi, mostrar fretes
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    )
  }

  // Select Frete Screen
  if (step === "select-frete") {
    return (
      <main className="flex min-h-screen flex-col bg-background">
        <header className="flex items-center gap-3 p-4">
          <Button variant="ghost" size="icon" onClick={resetSearch}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Receber Frete</h1>
        </header>

        <div className="flex-1 space-y-4 px-4 pb-4">
          {fretesEncontrados.map((frete) => (
            <Card
              key={frete.id}
              className="cursor-pointer transition-all hover:border-primary"
              onClick={() => handleSelectFrete(frete)}
            >
              <CardContent className="pt-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold">{frete.placaVeiculo}</p>
                    <p className="text-sm text-muted-foreground">{frete.transportadora}</p>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-muted-foreground">Chave de Acesso</span>
                    <span className="font-mono text-right">
                      {frete.chaveAcesso.slice(0, 22)}
                      <br />
                      {frete.chaveAcesso.slice(22)}
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-muted-foreground">Data de Emissão</span>
                    <span>{formatarData(frete.dataEmissao)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Valor</span>
                    <span className="font-semibold">{formatarValor(frete.valor)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          <Button variant="outline" className="w-full" onClick={resetSearch}>
            Nova Busca
          </Button>
        </div>
      </main>
    )
  }

  // Details Screen
  if (step === "details" && selectedFrete) {
    return (
      <main className="flex min-h-screen flex-col bg-background">
        <header className="flex items-center gap-3 p-4">
          <Button variant="ghost" size="icon" onClick={resetSearch}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Receber Frete</h1>
        </header>

        <div className="flex-1 px-4 pb-4">
          <Card className="mb-4">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                <CardTitle className="text-lg">Detalhes do Frete</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold">{selectedFrete.placaVeiculo}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedFrete.transportadora}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Chave de Acesso</span>
                  <span className="font-mono text-right">
                    {selectedFrete.chaveAcesso.slice(0, 22)}
                    <br />
                    {selectedFrete.chaveAcesso.slice(22)}
                  </span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Data de Emissão</span>
                  <span>{formatarData(selectedFrete.dataEmissao)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Valor</span>
                  <span className="font-semibold">{formatarValor(selectedFrete.valor)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              className="h-14 w-full gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
              onClick={() => setStep("confirm-validate")}
            >
              <CheckCircle className="h-5 w-5" />
              Validar Entrega
            </Button>

            <Button
              variant="destructive"
              className="h-14 w-full gap-2"
              onClick={() => setStep("select-error-type")}
            >
              <XCircle className="h-5 w-5" />
              Rejeitar / Reportar Erro
            </Button>

            <Button variant="outline" className="w-full" onClick={resetSearch}>
              Nova Busca
            </Button>
          </div>
        </div>

        {/* Confirm Validate Dialog */}
        <AlertDialog
          open={step === "confirm-validate"}
          onOpenChange={(open) => !open && setStep("details")}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar Recebimento</AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div>
                  <p>
                    Confirmar recebimento da nota final{" "}
                    <strong>...{selectedFrete.chaveAcesso.slice(-4)}</strong> no valor de{" "}
                    <strong>{formatarValor(selectedFrete.valor)}</strong>?
                  </p>
                  <p className="mt-3 text-xs">
                    {`Ao clicar em "Sim" você reconhece que verificou a quantidade/peso, integridade e documentação da carga.`}
                  </p>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Não</AlertDialogCancel>
              <AlertDialogAction
                className="bg-emerald-600 hover:bg-emerald-700"
                onClick={handleValidar}
              >
                Sim
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Select Error Type Dialog */}
        <Dialog
          open={step === "select-error-type"}
          onOpenChange={(open) => !open && setStep("details")}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Selecionar Tipo de Erro</DialogTitle>
              <DialogDescription>Escolha o motivo da rejeição do frete.</DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              {tiposErro.map((tipo) => (
                <Button
                  key={tipo.value}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    setSelectedTipoErro(tipo.value)
                    setStep("error-details")
                  }}
                >
                  {tipo.label}
                </Button>
              ))}
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setStep("details")}>
                Cancelar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Error Details Dialog */}
        <Dialog
          open={step === "error-details"}
          onOpenChange={(open) => !open && setStep("details")}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Descrever Problema</DialogTitle>
              <DialogDescription>
                Forneça detalhes sobre o problema encontrado.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Breve descrição do problema</Label>
                <Textarea
                  placeholder="Descreva o problema encontrado..."
                  value={descricaoErro}
                  onChange={(e) => setDescricaoErro(e.target.value)}
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setStep("select-error-type")}>
                Voltar
              </Button>
              <Button variant="destructive" onClick={handleRejeitar}>
                Confirmar Rejeição
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    )
  }

  // Success Screen
  if (step === "success") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-emerald-600 p-4">
        <div className="text-center text-white">
          <CheckCircle className="mx-auto mb-6 h-20 w-20" />
          <h1 className="mb-4 text-2xl font-bold">Frete Validado com Sucesso!</h1>
          <p className="text-emerald-100">
            O RH já foi notificado para processar o pagamento.
          </p>
          <p className="mt-8 text-sm text-emerald-200">
            Retornando à tela inicial em 5 segundos...
          </p>
        </div>
      </main>
    )
  }

  return null
}
