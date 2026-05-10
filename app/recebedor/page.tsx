"use client"

import { useState, useEffect, useRef } from "react"
import {
  Search,
  Truck,
  Package,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  SearchX,
  ScanBarcode,
  Camera,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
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
import { toast } from "sonner"
import { formatarValor, formatarData } from "@/lib/data-generators"
import type { Frete, TipoErro } from "@/lib/types"

type ViewState =
  | "search"
  | "warning-duplicates"
  | "select-frete"
  | "details"

const tiposErro = [
  { value: "peso_quantidade" as TipoErro, label: "Peso/Quantidade" },
  { value: "dano_fisico" as TipoErro, label: "Dano Fisico" },
  { value: "erro_documento" as TipoErro, label: "Erro de Documento" },
]

// Mapeamento de Smart Tags por categoria de erro
const smartTagsByCategory: Record<TipoErro, string[]> = {
  peso_quantidade: [
    "Peso abaixo do declarado",
    "Falta de volume (caixas, paletes, cestos)",
    "Falta de itens internos",
    "Produto trocado/divergente",
  ],
  dano_fisico: [
    "Caixas rasgadas/amassadas",
    "Lacre violado",
    "Produto quebrado/danificado",
    "Vazamento",
  ],
  erro_documento: [
    "Nota fiscal trocada",
    "CNPJ/Razao social divergente",
    "Endereco de entrega diferente",
    "Valor da nota divergente",
    "Falta DANFE fisico",
  ],
}

// MOCK DATA para simulacao visual
const MOCK_FRETE_UNICO: Frete = {
  id: "MOCK001",
  chaveAcesso: "35240512345678901234567890123456789011111",
  valor: 2850.75,
  dataEmissao: "2024-05-10",
  placaVeiculo: "ABC1D23",
  transportadora: "EXPRESSO RODOVIARIO NORTE",
  status: "aguardando_entrega",
}

const MOCK_FRETES_DUPLICADOS: Frete[] = [
  {
    id: "MOCK002",
    chaveAcesso: "35240598765432109876543210987654321022222",
    valor: 3200.0,
    dataEmissao: "2024-05-08",
    placaVeiculo: "XYZ9A87",
    transportadora: "NORTE SUL TRANSPORTES",
    status: "aguardando_entrega",
  },
  {
    id: "MOCK003",
    chaveAcesso: "35240511111111111111111111111111111122222",
    valor: 1500.5,
    dataEmissao: "2024-05-09",
    placaVeiculo: "DEF4G56",
    transportadora: "CARGA SEGURA LTDA",
    status: "aguardando_entrega",
  },
  {
    id: "MOCK004",
    chaveAcesso: "35240599999999999999999999999999999922222",
    valor: 4100.25,
    dataEmissao: "2024-05-10",
    placaVeiculo: "GHI7J89",
    transportadora: "TRANSLOG EXPRESS",
    status: "aguardando_entrega",
  },
]

export default function RecebedorHome() {
  const inputRef = useRef<HTMLInputElement>(null)

  const [viewState, setViewState] = useState<ViewState>("search")
  const [searchValue, setSearchValue] = useState("")
  const [hasSearched, setHasSearched] = useState(false)
  const [showNotFound, setShowNotFound] = useState(false)
  const [fretesEncontrados, setFretesEncontrados] = useState<Frete[]>([])
  const [selectedFrete, setSelectedFrete] = useState<Frete | null>(null)
  const [cameFromList, setCameFromList] = useState(false)

  // Modal states
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [showErrorTypeDialog, setShowErrorTypeDialog] = useState(false)
  const [showErrorDetailsDialog, setShowErrorDetailsDialog] = useState(false)

  const [selectedTipoErro, setSelectedTipoErro] = useState<TipoErro | null>(null)
  const [descricaoErro, setDescricaoErro] = useState("")

  // Autofocus no input de busca
  useEffect(() => {
    if (viewState === "search" && inputRef.current) {
      inputRef.current.focus()
    }
  }, [viewState])

  // Simulacao de busca teatral
  const handleSearch = () => {
    if (searchValue.length !== 6) return

    setHasSearched(true)
    setShowNotFound(false)

    // Regras de simulacao visual
    if (searchValue === "111111") {
      // Frete unico encontrado
      setSelectedFrete(MOCK_FRETE_UNICO)
      setCameFromList(false)
      setViewState("details")
    } else if (searchValue === "222222") {
      // Duplicidade - mostra lista
      setFretesEncontrados(MOCK_FRETES_DUPLICADOS)
      setViewState("warning-duplicates")
    } else {
      // Qualquer outra coisa: nao encontrado
      setShowNotFound(true)
    }
  }

  const handleSelectFrete = (frete: Frete) => {
    setSelectedFrete(frete)
    setCameFromList(true)
    setViewState("details")
  }

  const handleOpenConfirmDialog = () => {
    setShowConfirmDialog(true)
  }

  const handleOpenErrorTypeDialog = () => {
    setShowErrorTypeDialog(true)
  }

  // Validar com toast e retorno instantaneo
  const handleValidar = () => {
    setShowConfirmDialog(false)
    
    // Toast de sucesso
    toast.success("Frete Validado com Sucesso!", {
      description: `O RH foi notificado para processar o pagamento do frete ...${selectedFrete?.chaveAcesso.slice(-6)}.`,
      duration: 3000,
    })
    
    // Retorno instantaneo para busca com input focado
    resetSearch()
  }

  const handleSelectTipoErro = (tipo: TipoErro) => {
    setSelectedTipoErro(tipo)
    setShowErrorTypeDialog(false)
    setShowErrorDetailsDialog(true)
  }

  // Rejeitar com toast e retorno instantaneo
  const handleRejeitar = () => {
    setShowErrorDetailsDialog(false)
    
    // Toast de rejeicao
    toast.warning("Frete Rejeitado", {
      description: `O frete ...${selectedFrete?.chaveAcesso.slice(-6)} foi marcado como rejeitado.`,
      duration: 3000,
    })
    
    // Retorno instantaneo para busca
    resetSearch()
  }

  // Adiciona quick tag ao texto de descricao
  const handleAddQuickTag = (tag: string) => {
    if (descricaoErro) {
      setDescricaoErro(descricaoErro + ", " + tag)
    } else {
      setDescricaoErro(tag)
    }
  }

  const resetSearch = () => {
    setSearchValue("")
    setHasSearched(false)
    setShowNotFound(false)
    setFretesEncontrados([])
    setSelectedFrete(null)
    setSelectedTipoErro(null)
    setDescricaoErro("")
    setCameFromList(false)
    setViewState("search")
  }

  const handleBackToList = () => {
    setSelectedFrete(null)
    setViewState("select-frete")
  }

  // Search Screen
  if (viewState === "search") {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] flex-col p-4 lg:min-h-screen">
        <h1 className="mb-4 text-xl font-bold lg:text-2xl">Pesquisar Frete</h1>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Busca por Chave de Acesso</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Ultimos 6 Digitos da Chave de Acesso</Label>
              <div className="relative">
                <Input
                  ref={inputRef}
                  autoFocus
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  placeholder="Ex: 123456"
                  value={searchValue}
                  onChange={(e) => {
                    setSearchValue(e.target.value.replace(/\D/g, ""))
                    setHasSearched(false)
                    setShowNotFound(false)
                  }}
                  className="pr-16 text-center text-lg tracking-widest"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearch()
                  }}
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 rounded-md px-1.5 py-1 text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
                  onClick={() => {
                    toast.info("Abrindo a camera do dispositivo...", {
                      duration: 2000,
                    })
                  }}
                  aria-label="Escanear codigo de barras"
                >
                  <ScanBarcode className="h-4 w-4" />
                  <span className="text-xs font-medium">Ler</span>
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Dica: Digite 111111 para frete unico ou 222222 para duplicidade
              </p>
            </div>

            {/* Empty State amigavel - icone cinza com texto neutro */}
            {showNotFound && (
              <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed bg-muted/50 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <SearchX className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <p className="font-medium text-muted-foreground">
                    Nenhum frete encontrado com estes digitos
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Verifique a chave e tente novamente.
                  </p>
                </div>
              </div>
            )}

            <Button
              className="h-12 w-full gap-2"
              onClick={handleSearch}
              disabled={searchValue.length !== 6}
            >
              <Search className="h-4 w-4" />
              Pesquisar
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Warning Duplicates Dialog
  if (viewState === "warning-duplicates") {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] flex-col p-4 lg:min-h-screen">
        <h1 className="mb-4 text-xl font-bold lg:text-2xl">Pesquisar Frete</h1>

        <div className="flex flex-1 items-center justify-center">
          <Card className="w-full max-w-sm">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                  <AlertTriangle className="h-8 w-8 text-amber-600" />
                </div>
                <h2 className="mb-2 text-xl font-semibold">Atencao</h2>
                <div className="mb-4 rounded-lg bg-amber-50 p-3">
                  <p className="font-medium text-amber-800">
                    {fretesEncontrados.length} fretes encontrados com os mesmos ultimos 6 digitos
                  </p>
                </div>
                <p className="mb-6 text-sm text-muted-foreground">
                  Verifique cuidadosamente os outros dados da nota (placa do caminhao,
                  transportadora, valor, data de emissao) para identificar o frete correto
                  antes de validar.
                </p>
                <Button
                  className="w-full bg-amber-500 text-white hover:bg-amber-600"
                  onClick={() => setViewState("select-frete")}
                >
                  Entendi, mostrar fretes
                </Button>
                <Button
                  variant="ghost"
                  className="mt-2 w-full"
                  onClick={resetSearch}
                >
                  Nova Busca
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Select Frete Screen (list of multiple freights)
  if (viewState === "select-frete") {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] flex-col p-4 lg:min-h-screen">
        <h1 className="mb-4 text-xl font-bold lg:text-2xl">Selecionar Frete</h1>

        <div className="flex-1 space-y-4 pb-4">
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
                      {frete.chaveAcesso.slice(0, 4)}...<strong>{frete.chaveAcesso.slice(-6)}</strong>
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-muted-foreground">Data de Emissao</span>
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

          {/* Nova Busca button at end of list */}
          <Button variant="outline" className="w-full" onClick={resetSearch}>
            Nova Busca
          </Button>
        </div>
      </div>
    )
  }

  // Details Screen
  if (viewState === "details" && selectedFrete) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] flex-col p-4 lg:min-h-screen">
        <h1 className="mb-4 text-xl font-bold lg:text-2xl">Detalhes do Frete</h1>

        <div className="flex-1 pb-4">
          <Card className="mb-4">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                <CardTitle className="text-lg">Informacoes do Frete</CardTitle>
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
                    {selectedFrete.chaveAcesso.slice(0, 4)}...<strong>{selectedFrete.chaveAcesso.slice(-6)}</strong>
                  </span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Data de Emissao</span>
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
              onClick={handleOpenConfirmDialog}
            >
              <CheckCircle className="h-5 w-5" />
              Validar Entrega
            </Button>

            <Button
              variant="destructive"
              className="h-14 w-full gap-2"
              onClick={handleOpenErrorTypeDialog}
            >
              <XCircle className="h-5 w-5" />
              Rejeitar / Reportar Erro
            </Button>

            {/* Show "Voltar para Lista" if came from list, otherwise "Nova Busca" */}
            {cameFromList ? (
              <Button variant="outline" className="w-full gap-2" onClick={handleBackToList}>
                <ArrowLeft className="h-4 w-4" />
                Voltar para Lista
              </Button>
            ) : (
              <Button variant="outline" className="w-full" onClick={resetSearch}>
                Nova Busca
              </Button>
            )}
          </div>
        </div>

        {/* Confirm Validate Dialog */}
        <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar Recebimento</AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div>
                  <p>
                    Confirmar recebimento da nota final{" "}
                    <strong>...{selectedFrete.chaveAcesso.slice(-6)}</strong> no valor de{" "}
                    <strong>{formatarValor(selectedFrete.valor)}</strong>?
                  </p>
                  <p className="mt-3 text-xs">
                    {`Ao clicar em "Sim" voce reconhece que verificou a quantidade/peso, integridade e documentacao da carga.`}
                  </p>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Nao</AlertDialogCancel>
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
        <Dialog open={showErrorTypeDialog} onOpenChange={setShowErrorTypeDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Selecionar Tipo de Erro</DialogTitle>
              <DialogDescription>Escolha o motivo da rejeicao do frete.</DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              {tiposErro.map((tipo) => (
                <Button
                  key={tipo.value}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => handleSelectTipoErro(tipo.value)}
                >
                  {tipo.label}
                </Button>
              ))}
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setShowErrorTypeDialog(false)}>
                Cancelar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Error Details Dialog with Quick Tags */}
        <Dialog open={showErrorDetailsDialog} onOpenChange={setShowErrorDetailsDialog}>
          <DialogContent className="top-[30%] translate-y-0 sm:top-[50%] sm:-translate-y-1/2">
            <DialogHeader>
              <DialogTitle>Descrever Problema</DialogTitle>
              <DialogDescription>
                Forneca detalhes sobre o problema encontrado.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {/* Smart Tags dinamicas por categoria */}
              {selectedTipoErro && (
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Problemas comuns (toque para adicionar):</Label>
                  <div className="flex flex-wrap gap-2">
                    {smartTagsByCategory[selectedTipoErro].map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="cursor-pointer transition-colors hover:bg-primary hover:text-primary-foreground"
                        onClick={() => handleAddQuickTag(tag)}
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>Breve descricao do problema</Label>
                <Textarea
                  placeholder="Descreva o problema encontrado..."
                  value={descricaoErro}
                  onChange={(e) => setDescricaoErro(e.target.value)}
                  rows={4}
                />
              </div>

              <Button
                variant="outline"
                className="w-full gap-2 border-primary bg-primary/10 text-primary hover:bg-primary/20"
                onClick={() => {
                  toast.info("Abrindo camera para capturar evidencia...", {
                    duration: 2000,
                  })
                }}
              >
                <Camera className="h-4 w-4" />
                Anexar Imagem/Video
              </Button>
            </div>
            <DialogFooter>
              <Button
                variant="ghost"
                onClick={() => {
                  setShowErrorDetailsDialog(false)
                  setShowErrorTypeDialog(true)
                }}
              >
                Voltar
              </Button>
              <Button variant="destructive" onClick={handleRejeitar}>
                Confirmar Rejeicao
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  return null
}
