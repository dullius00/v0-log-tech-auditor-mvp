"use client"

import { useState, useMemo } from "react"
import {
  Building2,
  MapPin,
  Bell,
  Plug,
  Upload,
  ShieldCheck,
  Plus,
  Trash2,
  Pencil,
  Copy,
  RefreshCw,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"

// Mock data para locais
interface Local {
  id: string
  nome: string
  endereco: string
  raioTrava: number
}

const MOCK_LOCAIS: Local[] = [
  { id: "1", nome: "Doca Principal", endereco: "Av. Industrial, 1500 - Galpao A", raioTrava: 300 },
  { id: "2", nome: "Centro de Distribuicao Sul", endereco: "Rod. BR-116, Km 45", raioTrava: 500 },
  { id: "3", nome: "Doca Secundaria", endereco: "Rua das Industrias, 800", raioTrava: 200 },
  { id: "4", nome: "Patio Externo", endereco: "Lat: -23.5505, Long: -46.6333", raioTrava: 150 },
]

// Configuracoes de notificacoes
interface NotificacaoConfig {
  id: string
  titulo: string
  descricao: string
  email: boolean
  push: boolean
}

const MOCK_NOTIFICACOES: NotificacaoConfig[] = [
  { id: "1", titulo: "Rejeicoes de Frete", descricao: "Receba alertas quando um frete for rejeitado pelo recebedor", email: true, push: true },
  { id: "2", titulo: "Falhas no SEFAZ", descricao: "Seja notificado sobre falhas de comunicacao com o SEFAZ", email: true, push: false },
  { id: "3", titulo: "Vencimento de Certificado", descricao: "Alerta sobre vencimento proximo do certificado digital", email: true, push: true },
  { id: "4", titulo: "Pagamentos Pendentes", descricao: "Lembrete sobre fretes com pagamento pendente", email: false, push: true },
]

export default function ConfiguracoesPage() {
  // Estado Empresa
  const [nomeFantasia, setNomeFantasia] = useState("LogTech Transportes LTDA")
  const [cnpj, setCnpj] = useState("12.345.678/0001-90")
  const [logoFile, setLogoFile] = useState<File | null>(null)

  // Estado Locais
  const [locais, setLocais] = useState<Local[]>(MOCK_LOCAIS)
  const [isLocalDialogOpen, setIsLocalDialogOpen] = useState(false)
  const [isEditLocalDialogOpen, setIsEditLocalDialogOpen] = useState(false)
  const [localToRemove, setLocalToRemove] = useState<Local | null>(null)
  const [localToEdit, setLocalToEdit] = useState<Local | null>(null)
  const [searchQueryLocais, setSearchQueryLocais] = useState("")
  
  // Form local
  const [novoLocalNome, setNovoLocalNome] = useState("")
  const [novoLocalEndereco, setNovoLocalEndereco] = useState("")
  const [novoLocalRaio, setNovoLocalRaio] = useState("")
  
  // Edit local form
  const [editLocalNome, setEditLocalNome] = useState("")
  const [editLocalEndereco, setEditLocalEndereco] = useState("")
  const [editLocalRaio, setEditLocalRaio] = useState("")

  // Estado Notificacoes
  const [notificacoes, setNotificacoes] = useState<NotificacaoConfig[]>(MOCK_NOTIFICACOES)

  // Estado Integracao ERP
  const [webhookUrl, setWebhookUrl] = useState("https://api.meuerpexemplo.com/webhook/fretes")
  const [apiToken, setApiToken] = useState("sk_live_abc123xyz789...")
  const [isTestingConnection, setIsTestingConnection] = useState(false)

  // Ordenacao locais
  type SortField = "nome" | "endereco" | "raioTrava" | null
  type SortDirection = "asc" | "desc"
  const [sortField, setSortField] = useState<SortField>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")

  // Filtrar e ordenar locais
  const filteredLocais = useMemo(() => {
    let result = [...locais]

    if (searchQueryLocais.trim()) {
      const query = searchQueryLocais.toLowerCase().trim()
      result = result.filter(
        (local) =>
          local.nome.toLowerCase().includes(query) ||
          local.endereco.toLowerCase().includes(query)
      )
    }

    if (sortField) {
      result.sort((a, b) => {
        let comparison = 0
        if (sortField === "nome") {
          comparison = a.nome.localeCompare(b.nome)
        } else if (sortField === "endereco") {
          comparison = a.endereco.localeCompare(b.endereco)
        } else if (sortField === "raioTrava") {
          comparison = a.raioTrava - b.raioTrava
        }
        return sortDirection === "asc" ? comparison : -comparison
      })
    }

    return result
  }, [locais, searchQueryLocais, sortField, sortDirection])

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-1 h-3 w-3" />
    }
    return sortDirection === "asc" ? <ArrowUp className="ml-1 h-3 w-3" /> : <ArrowDown className="ml-1 h-3 w-3" />
  }

  // Handlers Empresa
  const handleSaveEmpresa = () => {
    toast.success("Dados da empresa salvos!", {
      description: "As informacoes foram atualizadas com sucesso.",
    })
  }

  const handleUploadCertificado = () => {
    toast.success("Certificado atualizado!", {
      description: "O novo certificado digital foi carregado com sucesso.",
    })
  }

  // Handlers Locais
  const handleAddLocal = () => {
    if (!novoLocalNome || !novoLocalEndereco || !novoLocalRaio) return

    const newLocal: Local = {
      id: Date.now().toString(),
      nome: novoLocalNome,
      endereco: novoLocalEndereco,
      raioTrava: parseInt(novoLocalRaio),
    }

    setLocais([...locais, newLocal])
    setNovoLocalNome("")
    setNovoLocalEndereco("")
    setNovoLocalRaio("")
    setIsLocalDialogOpen(false)

    toast.success("Local adicionado!", {
      description: `${novoLocalNome} foi adicionado a lista de locais.`,
    })
  }

  const handleOpenEditLocal = (local: Local) => {
    setLocalToEdit(local)
    setEditLocalNome(local.nome)
    setEditLocalEndereco(local.endereco)
    setEditLocalRaio(local.raioTrava.toString())
    setIsEditLocalDialogOpen(true)
  }

  const handleEditLocal = () => {
    if (!localToEdit || !editLocalNome || !editLocalEndereco || !editLocalRaio) return

    setLocais(
      locais.map((l) =>
        l.id === localToEdit.id
          ? { ...l, nome: editLocalNome, endereco: editLocalEndereco, raioTrava: parseInt(editLocalRaio) }
          : l
      )
    )
    setIsEditLocalDialogOpen(false)
    setLocalToEdit(null)

    toast.success("Local atualizado!", {
      description: `${editLocalNome} foi atualizado com sucesso.`,
    })
  }

  const handleRemoveLocal = () => {
    if (!localToRemove) return

    setLocais(locais.filter((l) => l.id !== localToRemove.id))
    toast.success("Local removido!", {
      description: `${localToRemove.nome} foi removido da lista.`,
    })
    setLocalToRemove(null)
  }

  // Handlers Notificacoes
  const toggleNotificacao = (id: string, tipo: "email" | "push") => {
    setNotificacoes(
      notificacoes.map((n) =>
        n.id === id ? { ...n, [tipo]: !n[tipo] } : n
      )
    )
  }

  // Handlers Integracao
  const handleTestConnection = async () => {
    setIsTestingConnection(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsTestingConnection(false)
    toast.success("Conexao bem-sucedida!", {
      description: "O webhook respondeu corretamente.",
    })
  }

  const handleGenerateToken = () => {
    const newToken = `sk_live_${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`
    setApiToken(newToken)
    toast.success("Nova chave gerada!", {
      description: "Lembre-se de atualizar a chave no seu ERP.",
    })
  }

  const handleCopyToken = () => {
    navigator.clipboard.writeText(apiToken)
    toast.success("Chave copiada!", {
      description: "A chave de API foi copiada para a area de transferencia.",
    })
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="mb-6 shrink-0">
        <h1 className="text-2xl font-bold">Configuracoes</h1>
        <p className="text-muted-foreground">Gerencie as configuracoes do sistema</p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="empresa" className="flex flex-1 flex-col min-h-0">
        <TabsList className="mb-4 w-full justify-start shrink-0">
          <TabsTrigger value="empresa" className="gap-2">
            <Building2 className="h-4 w-4" />
            Empresa
          </TabsTrigger>
          <TabsTrigger value="locais" className="gap-2">
            <MapPin className="h-4 w-4" />
            Unidades e Locais
          </TabsTrigger>
          <TabsTrigger value="notificacoes" className="gap-2">
            <Bell className="h-4 w-4" />
            Notificacoes
          </TabsTrigger>
          <TabsTrigger value="integracao" className="gap-2">
            <Plug className="h-4 w-4" />
            Integracao ERP
          </TabsTrigger>
        </TabsList>

        {/* Aba Empresa */}
        <TabsContent value="empresa" className="flex-1 overflow-y-auto">
          <div className="space-y-6">
            {/* Dados da Empresa */}
            <Card>
              <CardHeader>
                <CardTitle>Dados da Empresa</CardTitle>
                <CardDescription>Informacoes basicas da sua empresa</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Nome Fantasia</Label>
                    <Input
                      value={nomeFantasia}
                      onChange={(e) => setNomeFantasia(e.target.value)}
                      placeholder="Nome da empresa"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>CNPJ</Label>
                    <Input
                      value={cnpj}
                      onChange={(e) => setCnpj(e.target.value)}
                      placeholder="00.000.000/0000-00"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Logotipo da Empresa</Label>
                  <div className="flex items-center gap-4">
                    <div className="flex h-20 w-20 items-center justify-center rounded-lg border-2 border-dashed bg-muted">
                      {logoFile ? (
                        <span className="text-xs text-muted-foreground">Preview</span>
                      ) : (
                        <Building2 className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <Input
                        type="file"
                        accept="image/*"
                        className="max-w-xs"
                        onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                      />
                      <p className="mt-1 text-xs text-muted-foreground">PNG, JPG ou SVG. Max 2MB.</p>
                    </div>
                  </div>
                </div>
                <Button onClick={handleSaveEmpresa}>Salvar Alteracoes</Button>
              </CardContent>
            </Card>

            {/* Certificado Digital */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  Certificado Digital A1
                </CardTitle>
                <CardDescription>Gerencie seu certificado digital para emissao de documentos fiscais</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between rounded-lg border bg-emerald-50 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                      <ShieldCheck className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-medium text-emerald-900">Certificado Valido</p>
                      <p className="text-sm text-emerald-700">Valido ate 10/12/2026</p>
                    </div>
                  </div>
                  <Button variant="outline" className="gap-2" onClick={handleUploadCertificado}>
                    <Upload className="h-4 w-4" />
                    Fazer Upload de Novo Certificado
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Aba Locais */}
        <TabsContent value="locais" className="flex flex-1 flex-col min-h-0">
          <div className="flex flex-1 flex-col min-h-0">
            {/* Header com busca e botao */}
            <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between shrink-0">
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar locais..."
                  className="pl-9"
                  value={searchQueryLocais}
                  onChange={(e) => setSearchQueryLocais(e.target.value)}
                />
              </div>
              <Button className="gap-2" onClick={() => setIsLocalDialogOpen(true)}>
                <Plus className="h-4 w-4" />
                Adicionar Novo Local
              </Button>
            </div>

            {/* Tabela de Locais */}
            {filteredLocais.length > 0 ? (
              <Card className="flex flex-1 flex-col min-h-0">
                <CardContent className="flex flex-1 flex-col p-0 min-h-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[200px]">
                          <button
                            onClick={() => handleSort("nome")}
                            className="flex items-center hover:text-foreground transition-colors"
                          >
                            Nome do Local
                            <SortIcon field="nome" />
                          </button>
                        </TableHead>
                        <TableHead>
                          <button
                            onClick={() => handleSort("endereco")}
                            className="flex items-center hover:text-foreground transition-colors"
                          >
                            Endereco/Coordenadas
                            <SortIcon field="endereco" />
                          </button>
                        </TableHead>
                        <TableHead className="w-[120px]">
                          <button
                            onClick={() => handleSort("raioTrava")}
                            className="flex items-center hover:text-foreground transition-colors"
                          >
                            Raio de Trava
                            <SortIcon field="raioTrava" />
                          </button>
                        </TableHead>
                        <TableHead className="w-[100px]">Acoes</TableHead>
                      </TableRow>
                    </TableHeader>
                  </Table>
                  <div className="flex-1 overflow-y-auto min-h-0">
                    <Table>
                      <TableBody>
                        {filteredLocais.map((local) => (
                          <TableRow key={local.id}>
                            <TableCell className="w-[200px] font-medium">{local.nome}</TableCell>
                            <TableCell>{local.endereco}</TableCell>
                            <TableCell className="w-[120px]">{local.raioTrava}m</TableCell>
                            <TableCell className="w-[100px]">
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                                  onClick={() => handleOpenEditLocal(local)}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                  onClick={() => setLocalToRemove(local)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <MapPin className="mb-4 h-12 w-12 text-muted-foreground" />
                  <h3 className="mb-2 text-lg font-semibold">
                    {searchQueryLocais ? "Nenhum local encontrado" : "Nenhum local cadastrado"}
                  </h3>
                  <p className="mb-4 text-center text-sm text-muted-foreground">
                    {searchQueryLocais
                      ? "Tente ajustar os termos de busca."
                      : "Adicione locais para gerenciar as docas e unidades."}
                  </p>
                  {!searchQueryLocais && (
                    <Button onClick={() => setIsLocalDialogOpen(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Adicionar Novo Local
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Aba Notificacoes */}
        <TabsContent value="notificacoes" className="flex-1 overflow-y-auto">
          <Card>
            <CardHeader>
              <CardTitle>Preferencias de Notificacao</CardTitle>
              <CardDescription>Configure como deseja receber alertas do sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {notificacoes.map((notif) => (
                  <div key={notif.id} className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex-1">
                      <p className="font-medium">{notif.titulo}</p>
                      <p className="text-sm text-muted-foreground">{notif.descricao}</p>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <Switch
                          id={`${notif.id}-email`}
                          checked={notif.email}
                          onCheckedChange={() => toggleNotificacao(notif.id, "email")}
                        />
                        <Label htmlFor={`${notif.id}-email`} className="text-sm">
                          E-mail
                        </Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          id={`${notif.id}-push`}
                          checked={notif.push}
                          onCheckedChange={() => toggleNotificacao(notif.id, "push")}
                        />
                        <Label htmlFor={`${notif.id}-push`} className="text-sm">
                          Push
                        </Label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aba Integracao ERP */}
        <TabsContent value="integracao" className="flex-1 overflow-y-auto">
          <div className="space-y-6">
            {/* Webhook */}
            <Card>
              <CardHeader>
                <CardTitle>Webhook de Producao</CardTitle>
                <CardDescription>Configure a URL para onde os eventos serao enviados</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>URL do Webhook</Label>
                  <Input
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://api.seudominio.com/webhook"
                  />
                </div>
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={handleTestConnection}
                  disabled={isTestingConnection}
                >
                  {isTestingConnection ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Testando...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      Testar Conexao
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Chave de API */}
            <Card>
              <CardHeader>
                <CardTitle>Chave de API (Token)</CardTitle>
                <CardDescription>Use esta chave para autenticar requisicoes da sua aplicacao</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Token de Acesso</Label>
                  <div className="flex gap-2">
                    <Input value={apiToken} readOnly className="font-mono text-sm" />
                    <Button variant="outline" size="icon" onClick={handleCopyToken}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Button variant="outline" className="gap-2" onClick={handleGenerateToken}>
                  <RefreshCw className="h-4 w-4" />
                  Gerar Nova Chave
                </Button>
                <p className="text-sm text-muted-foreground">
                  Atencion: Gerar uma nova chave invalidara a chave atual. Certifique-se de atualizar a chave no seu ERP.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialog Adicionar Local */}
      <Dialog open={isLocalDialogOpen} onOpenChange={setIsLocalDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Adicionar Novo Local</DialogTitle>
            <DialogDescription>Cadastre um novo local de trabalho ou doca.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome do Local</Label>
              <Input
                placeholder="Ex: Doca Principal"
                value={novoLocalNome}
                onChange={(e) => setNovoLocalNome(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Endereco/Coordenadas</Label>
              <Input
                placeholder="Ex: Av. Industrial, 1500"
                value={novoLocalEndereco}
                onChange={(e) => setNovoLocalEndereco(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Raio de Trava (metros)</Label>
              <Input
                type="number"
                placeholder="Ex: 300"
                value={novoLocalRaio}
                onChange={(e) => setNovoLocalRaio(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLocalDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAddLocal} disabled={!novoLocalNome || !novoLocalEndereco || !novoLocalRaio}>
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Editar Local */}
      <Dialog open={isEditLocalDialogOpen} onOpenChange={setIsEditLocalDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Local</DialogTitle>
            <DialogDescription>Atualize as informacoes do local.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome do Local</Label>
              <Input
                placeholder="Ex: Doca Principal"
                value={editLocalNome}
                onChange={(e) => setEditLocalNome(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Endereco/Coordenadas</Label>
              <Input
                placeholder="Ex: Av. Industrial, 1500"
                value={editLocalEndereco}
                onChange={(e) => setEditLocalEndereco(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Raio de Trava (metros)</Label>
              <Input
                type="number"
                placeholder="Ex: 300"
                value={editLocalRaio}
                onChange={(e) => setEditLocalRaio(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditLocalDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditLocal} disabled={!editLocalNome || !editLocalEndereco || !editLocalRaio}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Alert Dialog Remover Local */}
      <AlertDialog open={!!localToRemove} onOpenChange={(open) => !open && setLocalToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Local</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover <strong>{localToRemove?.nome}</strong>? Esta acao nao pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleRemoveLocal}>
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
