"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { apiService, type LoginResult } from "@/lib/api"

export type UserType = "student" | "admin"

export interface User {
  id: string
  name: string
  email: string
  type: UserType
  avatar?: string
  username?: string
  is_servidor?: boolean
}

interface LoginResponse {
  success: boolean
  message: string
  statusCode: number
  isFirstLogin?: boolean
}

interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => Promise<LoginResponse>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem("user")
    const token = localStorage.getItem("auth_token")

    if (savedUser && token) {
      setUser(JSON.parse(savedUser))
      apiService.setToken(token)
    }
    setIsLoading(false)
  }, [])

  const login = async (username: string, password: string): Promise<LoginResponse> => {
    setIsLoading(true)

    try {
      const result: LoginResult = await apiService.login(username, password)

      if (result.success && result.user && result.token) {
        const userType: UserType = result.user.is_servidor ? "admin" : "student"

        const frontendUser: User = {
          id: result.user.id.toString(),
          name: `${result.user.first_name} ${result.user.last_name}`.trim() || result.user.username,
          email: `${result.user.username}@suap.edu.br`,
          type: userType,
          username: result.user.username,
          is_servidor: result.user.is_servidor,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${result.user.username}`,
        }

        setUser(frontendUser)
        localStorage.setItem("user", JSON.stringify(frontendUser))
        setIsLoading(false)

        return {
          success: true,
          message: result.message,
          statusCode: result.statusCode,
          isFirstLogin: result.isFirstLogin,
        }
      }

      setIsLoading(false)
      return {
        success: false,
        message: result.message,
        statusCode: result.statusCode,
      }
    } catch (error) {
      console.error("Erro no login:", error)
      setIsLoading(false)
      return {
        success: false,
        message: "Erro inesperado. Tente novamente.",
        statusCode: 0,
      }
    }
  }

  const logout = () => {
    apiService.clearToken()
    setUser(null)
    localStorage.removeItem("user")
    localStorage.removeItem("auth_token")
  }

  return <AuthContext.Provider value={{ user, login, logout, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
