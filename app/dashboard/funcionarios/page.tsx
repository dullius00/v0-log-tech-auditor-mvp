"use client"

import { useState, useMemo } from "react"
import { Plus, Trash2, Sparkles, Users, Search, Pencil, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"
import {
  gerarNome,
  gerarSobrenome,
  gerarCPF,
  formatarCPF,
} from "@/lib/data-generators"
import { MOCK_FUNCIONARIOS } from "@/lib/mock-data"
import type { Funcionario } from "@/lib/types"

// Funcao para aplicar mascara de CPF enquanto digita
function aplicarMascaraCPF(valor: string): string {
  // Remove tudo que nao e digito
  const apenasDigitos = valor.replace(/\D/g, "").slice(0, 11)
  
  // Aplica a mascara progressivamente
  if (apenasDigitos.length <= 3) {
    return apenasDigitos
  }
  if (apenasDigitos.length <= 6) {
    return `${apenasDigitos.slice(0, 3)}.${apenasDigitos.slice(3)}`
  }
  if (apenasDigitos.length <= 9) {
    return `${apenasDigitos.slice(0, 3)}.${apenasDigitos.slice(3, 6)}.${apenasDigitos.slice(6)}`
  }
  return `${apenasDigitos.slice(0, 3)}.${apenasDigitos.slice(3, 6)}.${apenasDigitos.slice(6, 9)}-${apenasDigitos.slice(9)}`
}

export default function FuncionariosPage() {
  // Dados mock estaticos - apenas para exibicao
  const funcionarios = MOCK_FUNCIONARIOS

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [funcionarioToRemove, setFuncionarioToRemove] = useState<Funcionario | null>(null)
  const [funcionarioToEdit, setFuncionarioToEdit] = useState<Funcionario | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  
  // Estado de ordenação
  type SortField = "nome" | "cpf" | null
  type SortDirection = "asc" | "desc"
  const [sortField, setSortField] = useState<SortField>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")

  // Form state
  const [nome, setNome] = useState("")
  const [sobrenome, setSobrenome] = useState("")
  const [cpf, setCpf] = useState("")
  const [senha, setSenha] = useState("")
  const [aceiteResponsabilidade, setAceiteResponsabilidade] = useState(false)
  
  // Edit form state
  const [editNome, setEditNome] = useState("")
  const [editSobrenome, setEditSobrenome] = useState("")
  const [editCpf, setEditCpf] = useState("")

  // Filtrar e ordenar funcionarios
  const filteredFuncionarios = useMemo(() => {
    let result = [...funcionarios]
    
    // Filtrar por nome ou CPF
    if (searchQuery.trim()) {
      const queryText = searchQuery.toLowerCase().trim()
      const queryDigits = searchQuery.replace(/\D/g, "")

      result = result.filter((func) => {
        const nomeCompleto = `${func.nome} ${func.sobrenome}`.toLowerCase()
        const cpfNumeros = func.cpf.replace(/\D/g, "")
        const cpfFormatado = func.cpf.toLowerCase()

        // Busca por nome (ignorando maiusculas/minusculas)
        const matchNome = nomeCompleto.includes(queryText)
        
        // Busca por CPF (tanto formatado quanto apenas numeros)
        const matchCpfNumeros = queryDigits.length > 0 && cpfNumeros.includes(queryDigits)
        const matchCpfFormatado = cpfFormatado.includes(queryText)

        return matchNome || matchCpfNumeros || matchCpfFormatado
      })
    }
    
    // Ordenar
    if (sortField) {
      result.sort((a, b) => {
        let valueA: string
        let valueB: string
        
        if (sortField === "nome") {
          valueA = `${a.nome} ${a.sobrenome}`.toLowerCase()
          valueB = `${b.nome} ${b.sobrenome}`.toLowerCase()
        } else {
          valueA = a.cpf.replace(/\D/g, "")
          valueB = b.cpf.replace(/\D/g, "")
        }
        
        const comparison = valueA.localeCompare(valueB)
        return sortDirection === "asc" ? comparison : -comparison
      })
    }
    
    return result
  }, [funcionarios, searchQuery, sortField, sortDirection])
  
  // Função para alternar ordenação
  const handleSort = (field: "nome" | "cpf") => {
    if (sortField === field) {
      // Se já está ordenando por este campo, alterna direção
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      // Se é um novo campo, inicia com ascendente
      setSortField(field)
      setSortDirection("asc")
    }
  }
  
  // Ícone de ordenação para o header
  const SortIcon = ({ field }: { field: "nome" | "cpf" }) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />
    }
    return sortDirection === "asc" 
      ? <ArrowUp className="ml-2 h-4 w-4" /> 
      : <ArrowDown className="ml-2 h-4 w-4" />
  }

  const gerarDadosAleatorios = () => {
    setNome(gerarNome())
    setSobrenome(gerarSobrenome())
    const cpfGerado = gerarCPF()
    setCpf(aplicarMascaraCPF(cpfGerado))
    setSenha(Math.random().toString(36).slice(-8))
  }

  const resetForm = () => {
    setNome("")
    setSobrenome("")
    setCpf("")
    setSenha("")
    setAceiteResponsabilidade(false)
  }

  const handleCPFChange = (valor: string) => {
    setCpf(aplicarMascaraCPF(valor))
  }

  // Apenas feedback visual - sem persistencia real
  const handleCadastrar = () => {
    toast.success("Funcionario cadastrado com sucesso!", {
      description: `${nome} ${sobrenome} foi adicionado ao sistema.`,
    })
    resetForm()
    setIsDialogOpen(false)
  }

  // Apenas feedback visual - sem persistencia real
  const handleRemover = () => {
    if (funcionarioToRemove) {
      toast.success("Funcionario removido!", {
        description: `${funcionarioToRemove.nome} ${funcionarioToRemove.sobrenome} foi removido do sistema.`,
      })
      setFuncionarioToRemove(null)
    }
  }
  
  // Abrir modal de edição
  const handleOpenEdit = (func: Funcionario) => {
    setFuncionarioToEdit(func)
    setEditNome(func.nome)
    setEditSobrenome(func.sobrenome)
    setEditCpf(formatarCPF(func.cpf))
    setIsEditDialogOpen(true)
  }
  
  // Apenas feedback visual - sem persistencia real
  const handleEditar = () => {
    if (funcionarioToEdit) {
      toast.success("Funcionario atualizado!", {
        description: `${editNome} ${editSobrenome} foi atualizado com sucesso.`,
      })
      setIsEditDialogOpen(false)
      setFuncionarioToEdit(null)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestao de Funcionarios</h1>
          <p className="text-muted-foreground">
            {filteredFuncionarios.length} de {funcionarios.length} funcionario(s)
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Cadastrar Funcionario
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Cadastrar Funcionario</DialogTitle>
              <DialogDescription>
                Adicione um novo recebedor ao sistema.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nome</Label>
                  <Input
                    placeholder="Nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Sobrenome</Label>
                  <Input
                    placeholder="Sobrenome"
                    value={sobrenome}
                    onChange={(e) => setSobrenome(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>CPF</Label>
                <Input
                  placeholder="000.000.000-00"
                  value={cpf}
                  onChange={(e) => handleCPFChange(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Senha</Label>
                <Input
                  type="password"
                  placeholder="Senha de acesso"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                />
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-3">
                <Checkbox
                  id="aceite"
                  checked={aceiteResponsabilidade}
                  onCheckedChange={(checked) => setAceiteResponsabilidade(checked === true)}
                />
                <Label htmlFor="aceite" className="text-sm leading-relaxed">
                  Declaro que verifiquei as informacoes e autorizo este funcionario a
                  validar a entrega de fretes.
                </Label>
              </div>
            </div>
            <DialogFooter className="flex-col gap-2 sm:flex-col">
              <Button variant="outline" className="gap-2" onClick={gerarDadosAleatorios}>
                <Sparkles className="h-4 w-4" />
                Gerar Dados Aleatorios
              </Button>
              <Button
                onClick={handleCadastrar}
                disabled={!nome || !sobrenome || !cpf || !senha || !aceiteResponsabilidade}
              >
                Cadastrar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou CPF..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      {filteredFuncionarios.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <button
                      onClick={() => handleSort("nome")}
                      className="flex items-center hover:text-foreground transition-colors"
                    >
                      Nome
                      <SortIcon field="nome" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("cpf")}
                      className="flex items-center hover:text-foreground transition-colors"
                    >
                      CPF
                      <SortIcon field="cpf" />
                    </button>
                  </TableHead>
                  <TableHead className="w-28">Acoes</TableHead>
                </TableRow>
              </TableHeader>
            </Table>
            <div className="max-h-[280px] overflow-y-auto">
              <Table>
                <TableBody>
                  {filteredFuncionarios.map((func) => (
                    <TableRow key={func.id}>
                      <TableCell className="font-medium">
                        {func.nome} {func.sobrenome}
                      </TableCell>
                      <TableCell>{formatarCPF(func.cpf)}</TableCell>
                      <TableCell className="w-28">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                            onClick={() => handleOpenEdit(func)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                            onClick={() => setFuncionarioToRemove(func)}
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
      ) : funcionarios.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="mb-2 text-lg font-semibold">Nenhum funcionario cadastrado</h3>
            <p className="mb-4 text-center text-sm text-muted-foreground">
              Cadastre funcionarios para permitir a validacao de fretes.
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Cadastrar Funcionario
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Search className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="mb-2 text-lg font-semibold">Nenhum funcionario encontrado</h3>
            <p className="text-center text-sm text-muted-foreground">
              Tente ajustar os termos de busca.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Funcionario</DialogTitle>
            <DialogDescription>
              Atualize as informacoes do funcionario.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input
                  placeholder="Nome"
                  value={editNome}
                  onChange={(e) => setEditNome(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Sobrenome</Label>
                <Input
                  placeholder="Sobrenome"
                  value={editSobrenome}
                  onChange={(e) => setEditSobrenome(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>CPF</Label>
              <Input
                placeholder="000.000.000-00"
                value={editCpf}
                onChange={(e) => setEditCpf(aplicarMascaraCPF(e.target.value))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleEditar}
              disabled={!editNome || !editSobrenome || !editCpf}
            >
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Confirmation */}
      <AlertDialog
        open={!!funcionarioToRemove}
        onOpenChange={(open) => !open && setFuncionarioToRemove(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Funcionario</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover{" "}
              <strong>
                {funcionarioToRemove?.nome} {funcionarioToRemove?.sobrenome}
              </strong>{" "}
              do sistema? Esta acao nao pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleRemover}>
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
