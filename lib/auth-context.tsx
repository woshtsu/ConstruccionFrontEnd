"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface AuthUser {
  token: string
  idCliente: string
  email: string
  isAdmin: boolean
}

interface AuthContextType {
  user: AuthUser | null
  login: (token: string, idCliente: string, email: string) => void
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("token")
    const idCliente = localStorage.getItem("idCliente")
    const email = localStorage.getItem("email")

    if (token && idCliente && email) {
      setUser({
        token,
        idCliente,
        email,
        isAdmin: email === "admin@drywallpro.com",
      })
    }
    setIsLoading(false)
  }, [])

  const login = (token: string, idCliente: string, email: string) => {
    localStorage.setItem("token", token)
    localStorage.setItem("idCliente", idCliente)
    localStorage.setItem("email", email)
    setUser({
      token,
      idCliente,
      email,
      isAdmin: email === "admin@drywallpro.com",
    })
  }

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("idCliente")
    localStorage.removeItem("email")
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, logout, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider")
  return context
}
