"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Frete, Funcionario, Usuario, LogEntry } from "./types"

interface AppState {
  // Auth
  usuario: Usuario | null
  setUsuario: (usuario: Usuario | null) => void

  // Fretes
  fretes: Frete[]
  addFrete: (frete: Frete) => void
  updateFrete: (id: string, updates: Partial<Frete>) => void
  getFrete: (id: string) => Frete | undefined
  getFretesByStatus: (status: Frete["status"]) => Frete[]
  searchFretesByChave: (ultimos4: string) => Frete[]

  // Funcionários
  funcionarios: Funcionario[]
  addFuncionario: (funcionario: Funcionario) => void
  removeFuncionario: (id: string) => void

  // Logs
  logs: LogEntry[]
  addLog: (log: LogEntry) => void
  getLogsByFrete: (freteId: string) => LogEntry[]
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth
      usuario: null,
      setUsuario: (usuario) => set({ usuario }),

      // Fretes
      fretes: [],
      addFrete: (frete) =>
        set((state) => ({ fretes: [...state.fretes, frete] })),
      updateFrete: (id, updates) =>
        set((state) => ({
          fretes: state.fretes.map((f) =>
            f.id === id ? { ...f, ...updates } : f
          ),
        })),
      getFrete: (id) => get().fretes.find((f) => f.id === id),
      getFretesByStatus: (status) =>
        get().fretes.filter((f) => f.status === status),
      searchFretesByChave: (ultimos4) =>
        get().fretes.filter(
          (f) =>
            f.chaveAcesso.slice(-4) === ultimos4 && f.status === "nao_recebido"
        ),

      // Funcionários
      funcionarios: [],
      addFuncionario: (funcionario) =>
        set((state) => ({
          funcionarios: [...state.funcionarios, funcionario],
        })),
      removeFuncionario: (id) =>
        set((state) => ({
          funcionarios: state.funcionarios.filter((f) => f.id !== id),
        })),

      // Logs
      logs: [],
      addLog: (log) => set((state) => ({ logs: [...state.logs, log] })),
      getLogsByFrete: (freteId) =>
        get().logs.filter((l) => l.freteId === freteId),
    }),
    {
      name: "logtech-auditor-storage",
    }
  )
)
