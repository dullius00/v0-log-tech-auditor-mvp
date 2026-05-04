"use client"

import { useState } from "react"
import { Plus, Trash2, Sparkles, Users } from "lucide-react"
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

export default function FuncionariosPage() {
  // Dados mock estaticos - apenas para exibicao
  const funcionarios = MOCK_FUNCIONARIOS

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [funcionarioToRemove, setFuncionarioToRemove] = useState<Funcionario | null>(null)

  // Form state
  const [nome, setNome] = useState("")
  const [sobrenome, setSobrenome] = useState("")
  const [cpf, setCpf] = useState("")
  const [senha, setSenha] = useState("")
  const [aceiteResponsabilidade, setAceiteResponsabilidade] = useState(false)

  const gerarDadosAleatorios = () => {
    setNome(gerarNome())
    setSobrenome(gerarSobrenome())
    setCpf(gerarCPF())
    setSenha(Math.random().toString(36).slice(-8))
  }

  const resetForm = () => {
    setNome("")
    setSobrenome("")
    setCpf("")
    setSenha("")
    setAceiteResponsabilidade(false)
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

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestao de Funcionarios</h1>
          <p className="text-muted-foreground">
            {funcionarios.length} funcionario(s) cadastrado(s)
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
                  onChange={(e) => setCpf(e.target.value.replace(/\D/g, "").slice(0, 11))}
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

      {/* Table */}
      {funcionarios.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>CPF</TableHead>
                  <TableHead className="w-24">Acoes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {funcionarios.map((func) => (
                  <TableRow key={func.id}>
                    <TableCell className="font-medium">
                      {func.nome} {func.sobrenome}
                    </TableCell>
                    <TableCell>{formatarCPF(func.cpf)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => setFuncionarioToRemove(func)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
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
      )}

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
