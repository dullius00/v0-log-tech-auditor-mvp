"use client"

import { User } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

// Dados mock estaticos para exibicao
const MOCK_RECEBEDOR = {
  nome: "Joao",
  sobrenome: "Silva",
  cpf: "12345678901",
}

export default function DadosPessoais() {
  const formatarCPF = (cpf: string) => {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
  }

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col p-4 lg:min-h-screen">
      <h1 className="mb-4 text-xl font-bold lg:text-2xl">Dados Pessoais</h1>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5" />
            <CardTitle className="text-lg">Informacoes do Funcionario</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <User className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <p className="text-lg font-semibold">{MOCK_RECEBEDOR.nome} {MOCK_RECEBEDOR.sobrenome}</p>
              <p className="text-sm text-muted-foreground">Recebedor</p>
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Nome</span>
              <span className="font-medium">{MOCK_RECEBEDOR.nome}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Sobrenome</span>
              <span className="font-medium">{MOCK_RECEBEDOR.sobrenome}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">CPF</span>
              <span className="font-mono font-medium">
                {formatarCPF(MOCK_RECEBEDOR.cpf)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-sm font-medium text-emerald-700">
                Ativo
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
