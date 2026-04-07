"use client"

import { useRouter, usePathname } from "next/navigation"
import {
  Truck,
  Search,
  User,
  History,
  LogOut,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { useStore } from "@/lib/store"

const menuItems = [
  { title: "Pesquisar Frete", icon: Search, href: "/recebedor" },
  { title: "Dados Pessoais", icon: User, href: "/recebedor/dados" },
  { title: "Historico", icon: History, href: "/recebedor/historico" },
]

export default function RecebedorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const setUsuario = useStore((state) => state.setUsuario)
  const usuario = useStore((state) => state.usuario)

  const handleLogout = () => {
    setUsuario(null)
    router.push("/")
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="border-b p-4">
          <div className="flex items-center gap-2">
            <Truck className="h-6 w-6" />
            <span className="font-bold">LogTech Auditor</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {usuario?.nome || "Recebedor"}
          </p>
        </SidebarHeader>
        <SidebarContent className="p-2">
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                >
                  <button onClick={() => router.push(item.href)}>
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="border-t p-2">
          <Button
            variant="ghost"
            className="w-full justify-start gap-2"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Sair
          </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        {/* Mobile Header with Sidebar Trigger */}
        <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:hidden">
          <SidebarTrigger />
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            <span className="font-semibold">LogTech Auditor</span>
          </div>
        </header>
        <main className="flex-1 overflow-auto">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
