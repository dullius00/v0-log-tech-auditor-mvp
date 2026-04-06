"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Sparkles, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStore } from "@/lib/store"
import {
  gerarChaveAcesso,
  gerarPlaca,
  gerarValor,
  gerarDataEmissao,
  gerarTransportadora,
  gerarIdUnico,
} from "@/lib/data-generators"
import type { Frete } from "@/lib/types"

export default function RegistrarFrete() {
  const router = useRouter()
  const addFrete = useStore((state) => state.addFrete)
  const addLog = useStore((state) => state.addLog)

  const [chaveAcesso, setChaveAcesso] = useState("")
  const [valor, setValor] = useState("")
  const [dataEmissao, setDataEmissao] = useState("")
  const [placaVeiculo, setPlacaVeiculo] = useState("")
  const [transportadora, setTransportadora] = useState("")

  const gerarDadosAleatorios = () => {
    setChaveAcesso(gerarChaveAcesso())
    setValor(gerarValor().toFixed(2).replace(".", ","))
    setDataEmissao(gerarDataEmissao())
    setPlacaVeiculo(gerarPlaca())
    setTransportadora(gerarTransportadora())
  }

  const handleSalvar = () => {
    const id = gerarIdUnico()
    const novoFrete: Frete = {
      id,
      chaveAcesso,
      valor: parseFloat(valor.replace(",", ".")),
      dataEmissao,
      placaVeiculo,
      transportadora,
      status: "nao_recebido",
    }

    addFrete(novoFrete)
    addLog({
      id: gerarIdUnico(),
      freteId: id,
      acao: "Frete cadastrado no sistema",
      usuario: "Sistema",
      dataHora: new Date().toISOString(),
    })

    router.push("/recebedor")
  }

  return (
    <main className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center gap-3 p-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Registrar Frete</h1>
      </header>

      {/* Form */}
      <div className="flex-1 px-4 pb-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Dados do Frete</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="chave">Chave de Acesso</Label>
              <Input
                id="chave"
                placeholder="44 dígitos da chave de acesso"
                value={chaveAcesso}
                onChange={(e) => setChaveAcesso(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="valor">Valor (R$)</Label>
              <Input
                id="valor"
                placeholder="0,00"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="data">Data de Emissão</Label>
              <Select value={dataEmissao} onValueChange={setDataEmissao}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a data" />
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
              <Label htmlFor="placa">Placa do Veículo</Label>
              <Input
                id="placa"
                placeholder="EX: ABC1D23"
                value={placaVeiculo}
                onChange={(e) => setPlacaVeiculo(e.target.value.toUpperCase())}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="transportadora">Transportadora</Label>
              <Input
                id="transportadora"
                placeholder="NOME DA TRANSPORTADORA"
                value={transportadora}
                onChange={(e) => setTransportadora(e.target.value.toUpperCase())}
              />
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="mt-4 space-y-3">
          <Button
            variant="outline"
            className="h-12 w-full gap-2"
            onClick={gerarDadosAleatorios}
          >
            <Sparkles className="h-4 w-4" />
            Gerar Dados Aleatórios
          </Button>

          <Button
            className="h-12 w-full gap-2"
            onClick={handleSalvar}
            disabled={!chaveAcesso || !valor || !dataEmissao || !placaVeiculo || !transportadora}
          >
            <Save className="h-4 w-4" />
            Salvar no Sistema
          </Button>
        </div>
      </div>
    </main>
  )
}
