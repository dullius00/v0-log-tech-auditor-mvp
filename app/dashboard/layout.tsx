"use client"

import { useRouter, usePathname } from "next/navigation"
import {
  Truck,
  LayoutDashboard,
  Users,
  History,
  LogOut,
  CreditCard,
  Settings,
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
  useSidebar,
} from "@/components/ui/sidebar"

const menuItems = [
  { title: "Visao Geral", icon: LayoutDashboard, href: "/dashboard" },
  { title: "Funcionarios", icon: Users, href: "/dashboard/funcionarios" },
  { title: "Fretes", icon: History, href: "/dashboard/historico" },
  { title: "Plano", icon: CreditCard, href: "/dashboard/plano" },
  { title: "Configuracoes", icon: Settings, href: "/dashboard/configuracoes" },
]

function SidebarNav() {
  const router = useRouter()
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()

  const handleNavigation = (href: string) => {
    router.push(href)
    // Fecha o menu no mobile apos selecionar uma opcao
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  const handleLogout = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
    router.push("/")
  }

  return (
    <Sidebar>
      <SidebarHeader className="border-b p-4">
        <div className="flex items-center gap-2">
          <Truck className="h-6 w-6" />
          <span className="font-bold">LogTech Auditor</span>
        </div>
        <p className="text-xs text-muted-foreground">Painel Administrativo</p>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
              >
                <button onClick={() => handleNavigation(item.href)}>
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
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <SidebarNav />
      <SidebarInset>
        {/* Mobile Header with Sidebar Trigger */}
        <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:hidden">
          <SidebarTrigger />
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            <span className="font-semibold">LogTech Auditor</span>
          </div>
        </header>
        <main className="h-[calc(100vh-3.5rem)] overflow-hidden p-4 lg:h-screen lg:p-5">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
