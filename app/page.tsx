"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useStore } from "@/lib/store"

type Step = "welcome" | "select-profile" | "login-rh" | "login-recebedor"

export default function Home() {
  const router = useRouter()
  const setUsuario = useStore((state) => state.setUsuario)
  const [step, setStep] = useState<Step>("welcome")
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [cpf, setCpf] = useState("")

  const handleLogin = (tipo: "rh" | "recebedor") => {
    setUsuario({
      tipo,
      nome: tipo === "recebedor" ? "Recebedor" : "Administrador",
      cpf: tipo === "recebedor" ? cpf : undefined,
      email: tipo === "rh" ? email : undefined,
    })

    if (tipo === "rh") {
      router.push("/dashboard")
    } else {
      router.push("/recebedor")
    }
  }

  if (step === "welcome") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-3">
            <Truck className="h-10 w-10" />
            <h1 className="text-3xl font-bold">LogTech Auditor</h1>
          </div>
          <p className="text-muted-foreground">Sistema de Validação de Entregas</p>
          <Button
            size="lg"
            className="mt-8 w-48"
            onClick={() => setStep("select-profile")}
          >
            Login
          </Button>
        </div>
      </main>
    )
  }

  if (step === "select-profile") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-3">
            <Truck className="h-10 w-10" />
            <h1 className="text-3xl font-bold">LogTech Auditor</h1>
          </div>
          <p className="text-muted-foreground mb-4">Selecione seu perfil</p>

          <div className="flex flex-col gap-4 sm:flex-row">
            <Card
              className="w-64 cursor-pointer transition-all hover:border-primary hover:shadow-md"
              onClick={() => setStep("login-rh")}
            >
              <CardHeader className="text-center">
                <CardTitle className="text-lg">RH / Administrativo</CardTitle>
              </CardHeader>
              <CardContent className="text-center text-sm text-muted-foreground">
                Acesso ao dashboard completo, gestão de funcionários e pagamentos.
              </CardContent>
            </Card>

            <Card
              className="w-64 cursor-pointer transition-all hover:border-primary hover:shadow-md"
              onClick={() => setStep("login-recebedor")}
            >
              <CardHeader className="text-center">
                <CardTitle className="text-lg">Recebedor</CardTitle>
              </CardHeader>
              <CardContent className="text-center text-sm text-muted-foreground">
                Validação e recebimento de fretes no ponto de entrega.
              </CardContent>
            </Card>
          </div>

          <Button
            variant="ghost"
            className="mt-4"
            onClick={() => setStep("welcome")}
          >
            Voltar
          </Button>
        </div>
      </main>
    )
  }

  if (step === "login-rh") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Truck className="h-6 w-6" />
              <span className="font-bold">LogTech Auditor</span>
            </div>
            <CardTitle>Login RH / Administrativo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="senha">Senha</Label>
              <Input
                id="senha"
                type="password"
                placeholder="••••••••"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </div>
            <Button
              className="w-full"
              onClick={() => handleLogin("rh")}
            >
              Entrar
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setStep("select-profile")}
            >
              Voltar
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  if (step === "login-recebedor") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Truck className="h-6 w-6" />
              <span className="font-bold">LogTech Auditor</span>
            </div>
            <CardTitle>Login Recebedor</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cpf">CPF</Label>
              <Input
                id="cpf"
                type="text"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => setCpf(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="senha-recebedor">Senha</Label>
              <Input
                id="senha-recebedor"
                type="password"
                placeholder="••••••••"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </div>
            <Button
              className="w-full"
              onClick={() => handleLogin("recebedor")}
            >
              Entrar
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setStep("select-profile")}
            >
              Voltar
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  return null
}
