"use client"

import { useRouter } from "next/navigation"
import { Truck, Package, QrCode, ClipboardCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useStore } from "@/lib/store"

export default function RecebedorHome() {
  const router = useRouter()
  const usuario = useStore((state) => state.usuario)
  const fretes = useStore((state) => state.fretes)

  const fretesPendentes = fretes.filter((f) => f.status === "nao_recebido").length

  const handleLogout = () => {
    useStore.getState().setUsuario(null)
    router.push("/")
  }

  return (
    <main className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-center gap-3 p-6 pb-2">
        <Truck className="h-8 w-8" />
        <h1 className="text-2xl font-bold">LogTech Auditor</h1>
      </header>
      <p className="text-center text-muted-foreground mb-2">
        Sistema de Validacao de Entregas
      </p>
      {usuario?.nome && (
        <p className="text-center text-sm font-medium mb-4">
          Bem-vindo, {usuario.nome}
        </p>
      )}

      {/* Content */}
      <div className="flex-1 px-4 pb-4">
        {/* Fretes Pendentes Card */}
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-normal text-muted-foreground">
              Fretes Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
              <Package className="h-6 w-6 text-muted-foreground" />
            </div>
            <span className="text-4xl font-bold">{fretesPendentes}</span>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            variant="outline"
            className="h-14 w-full justify-center gap-3 text-base"
            onClick={() => router.push("/recebedor/registrar")}
          >
            <ClipboardCheck className="h-5 w-5" />
            Registrar Frete
          </Button>

          <Button
            className="h-14 w-full justify-center gap-3 text-base"
            onClick={() => router.push("/recebedor/receber")}
          >
            <QrCode className="h-5 w-5" />
            Receber Frete
          </Button>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 pt-0">
        <Button variant="ghost" className="w-full" onClick={handleLogout}>
          Sair
        </Button>
      </div>
    </main>
  )
}
