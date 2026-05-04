"use client"

import { create } from "zustand"
import type { Frete, Funcionario, Usuario, LogEntry } from "./types"
import {
  MOCK_FRETES,
  MOCK_FUNCIONARIOS,
  MOCK_LOGS,
} from "./mock-data"

// Store simplificado SEM persistência - apenas para navegação visual do protótipo
interface AppState {
  // Auth (apenas visual - sem validação real)
  usuario: Usuario | null
  setUsuario: (usuario: Usuario | null) => void

  // Fretes (dados mock estáticos)
  fretes: Frete[]
  addFrete: (frete: Frete) => void
  updateFrete: (id: string, updates: Partial<Frete>) => void
  getFrete: (id: string) => Frete | undefined
  getFretesByStatus: (status: Frete["status"]) => Frete[]
  searchFretesByChave: (ultimos4: string) => Frete[]

  // Funcionários (dados mock estáticos)
  funcionarios: Funcionario[]
  addFuncionario: (funcionario: Funcionario) => void
  removeFuncionario: (id: string) => void

  // Logs (dados mock estáticos)
  logs: LogEntry[]
  addLog: (log: LogEntry) => void
  getLogsByFrete: (freteId: string) => LogEntry[]
}

export const useStore = create<AppState>()((set, get) => ({
  // Auth
  usuario: null,
  setUsuario: (usuario) => set({ usuario }),

  // Fretes - inicializados com dados mock
  fretes: MOCK_FRETES,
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
        f.chaveAcesso.slice(-6) === ultimos4 && f.status === "nao_recebido"
    ),

  // Funcionários - inicializados com dados mock
  funcionarios: MOCK_FUNCIONARIOS,
  addFuncionario: (funcionario) =>
    set((state) => ({
      funcionarios: [...state.funcionarios, funcionario],
    })),
  removeFuncionario: (id) =>
    set((state) => ({
      funcionarios: state.funcionarios.filter((f) => f.id !== id),
    })),

  // Logs - inicializados com dados mock
  logs: MOCK_LOGS,
  addLog: (log) => set((state) => ({ logs: [...state.logs, log] })),
  getLogsByFrete: (freteId) =>
    get().logs.filter((l) => l.freteId === freteId),
}))
