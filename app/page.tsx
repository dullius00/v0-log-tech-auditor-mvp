"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Truck, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useStore } from "@/lib/store"

type Step = "welcome" | "select-profile" | "login-rh" | "login-recebedor"

export default function Home() {
  const router = useRouter()
  const setUsuario = useStore((state) => state.setUsuario)
  const funcionarios = useStore((state) => state.funcionarios)
  const [step, setStep] = useState<Step>("welcome")
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [cpf, setCpf] = useState("")
  const [erro, setErro] = useState("")

  const handleLoginRH = () => {
    // Login RH aceita qualquer credencial (conforme requisito)
    setUsuario({
      tipo: "rh",
      nome: "Administrador",
      email: email,
    })
    router.push("/dashboard")
  }

  const handleLoginRecebedor = () => {
    // Normalizar CPF (remover formatação)
    const cpfNormalizado = cpf.replace(/\D/g, "")
    
    // Buscar funcionário cadastrado
    const funcionario = funcionarios.find(
      (f) => f.cpf === cpfNormalizado && f.senha === senha
    )

    if (funcionario) {
      setUsuario({
        tipo: "recebedor",
        nome: `${funcionario.nome} ${funcionario.sobrenome}`,
        cpf: funcionario.cpf,
      })
      router.push("/recebedor")
    } else {
      setErro("CPF ou senha incorretos. Verifique com o RH se seu cadastro está ativo.")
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
          <p className="text-muted-foreground">Sistema de Validacao de Entregas</p>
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
              onClick={() => {
                setErro("")
                setStep("login-rh")
              }}
            >
              <CardHeader className="text-center">
                <CardTitle className="text-lg">RH / Administrativo</CardTitle>
              </CardHeader>
              <CardContent className="text-center text-sm text-muted-foreground">
                Acesso ao dashboard completo, gestao de funcionarios e pagamentos.
              </CardContent>
            </Card>

            <Card
              className="w-64 cursor-pointer transition-all hover:border-primary hover:shadow-md"
              onClick={() => {
                setErro("")
                setStep("login-recebedor")
              }}
            >
              <CardHeader className="text-center">
                <CardTitle className="text-lg">Recebedor</CardTitle>
              </CardHeader>
              <CardContent className="text-center text-sm text-muted-foreground">
                Validacao e recebimento de fretes no ponto de entrega.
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
                placeholder="********"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </div>
            <Button
              className="w-full"
              onClick={handleLoginRH}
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
            {erro && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{erro}</AlertDescription>
              </Alert>
            )}
            
            {funcionarios.length === 0 && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Nenhum funcionario cadastrado. Solicite ao RH o cadastro do seu acesso.
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="cpf">CPF</Label>
              <Input
                id="cpf"
                type="text"
                inputMode="numeric"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => {
                  setErro("")
                  setCpf(e.target.value)
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="senha-recebedor">Senha</Label>
              <Input
                id="senha-recebedor"
                type="password"
                placeholder="********"
                value={senha}
                onChange={(e) => {
                  setErro("")
                  setSenha(e.target.value)
                }}
              />
            </div>
            <Button
              className="w-full"
              onClick={handleLoginRecebedor}
              disabled={!cpf || !senha}
            >
              Entrar
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => {
                setErro("")
                setStep("select-profile")
              }}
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
