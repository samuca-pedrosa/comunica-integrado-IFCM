"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ThemeToggle } from "@/components/theme-toggle"
import { Loader2, GraduationCap, Shield, BookOpen, Users, Award } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function LoginPage() {
  const { login, isLoading } = useAuth()
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  })

  const handleSuapLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.username || !formData.password) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha matrícula e senha.",
        variant: "destructive",
      })
      return
    }

    const result = await login(formData.username, formData.password)

    if (result.success) {
      // Login bem-sucedido (200 ou 201)
      if (result.isFirstLogin) {
        toast({
          title: "Bem-vindo(a) ao Comunica IF! 🎉",
          description: result.message,
          duration: 5000,
        })
      } else {
        toast({
          title: "Login realizado com sucesso!",
          description: result.message,
        })
      }
    } else {
      // Erros específicos
      let title = "Erro no login"
      const description = result.message

      if (result.statusCode === 401) {
        title = "Credenciais inválidas"
      } else if (result.statusCode === 403) {
        title = "Acesso negado"
      } else if (result.statusCode === 0) {
        title = "Erro de conexão"
      }

      toast({
        title,
        description,
        variant: "destructive",
      })
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const buttonStyle: React.CSSProperties = {
    width: "100%",
    height: "48px",
    background: "linear-gradient(135deg, #00b4a6, #008b7a)",
    backgroundColor: "#00b4a6",
    color: "#ffffff",
    border: "none",
    borderRadius: "12px",
    fontWeight: "600",
    fontSize: "16px",
    cursor: isLoading ? "not-allowed" : "pointer",
    opacity: isLoading ? 0.7 : 1,
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(0, 180, 166, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    outline: "none",
  }

  const buttonHoverStyle: React.CSSProperties = {
    ...buttonStyle,
    background: "linear-gradient(135deg, #008b7a, #006b5d)",
    backgroundColor: "#008b7a",
    transform: "scale(1.02)",
    boxShadow: "0 6px 16px rgba(0, 139, 122, 0.4)",
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-background via-muted/30 to-primary/5">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse delay-500" />
      </div>

      <div className="absolute top-20 left-20 float">
        <BookOpen className="h-8 w-8 text-primary/20" />
      </div>
      <div className="absolute top-40 right-32 float" style={{ animationDelay: "1s" }}>
        <Users className="h-6 w-6 text-secondary/20" />
      </div>
      <div className="absolute bottom-32 left-32 float" style={{ animationDelay: "2s" }}>
        <Award className="h-7 w-7 text-accent/20" />
      </div>

      <div className="absolute top-6 right-6" style={{ zIndex: 9999 }}>
        <ThemeToggle />
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-lg shadow-2xl border-0 bg-card/95 backdrop-blur-xl pulse-glow">
          <CardHeader className="text-center space-y-4 pb-8">
            <div
              className="mx-auto w-20 h-20 rounded-2xl flex items-center justify-center mb-4 shadow-lg"
              style={{
                background: "linear-gradient(135deg, #00b4a6, #008b7a)",
              }}
            >
              <GraduationCap className="h-10 w-10" style={{ color: "#ffffff" }} />
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Comunica IF
            </CardTitle>
            <CardDescription className="text-lg text-muted-foreground">
              Sistema integrado de comunicação acadêmica
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <Tabs defaultValue="student" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-muted/50 p-1 rounded-xl">
                <TabsTrigger
                  value="student"
                  className="flex items-center gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300"
                >
                  <GraduationCap className="h-4 w-4" />
                  Estudante
                </TabsTrigger>
                <TabsTrigger
                  value="admin"
                  className="flex items-center gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300"
                >
                  <Shield className="h-4 w-4" />
                  Administrador
                </TabsTrigger>
              </TabsList>

              <TabsContent value="student" className="space-y-6 mt-8">
                <div className="space-y-5">
                  <div className="space-y-3">
                    <Label htmlFor="student-username" className="text-sm font-semibold text-foreground">
                      Matrícula SUAP
                    </Label>
                    <Input
                      id="student-username"
                      name="username"
                      type="text"
                      placeholder="Digite sua matrícula"
                      value={formData.username}
                      onChange={handleInputChange}
                      disabled={isLoading}
                      className="h-12 border-2 border-border focus:border-primary transition-colors duration-300 rounded-xl"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="student-password" className="text-sm font-semibold text-foreground">
                      Senha
                    </Label>
                    <Input
                      id="student-password"
                      name="password"
                      type="password"
                      placeholder="Digite sua senha"
                      value={formData.password}
                      onChange={handleInputChange}
                      disabled={isLoading}
                      className="h-12 border-2 border-border focus:border-primary transition-colors duration-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={handleSuapLogin}
                      disabled={isLoading}
                      style={buttonStyle}
                      onMouseEnter={(e) => {
                        if (!isLoading) {
                          Object.assign(e.currentTarget.style, buttonHoverStyle)
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isLoading) {
                          Object.assign(e.currentTarget.style, buttonStyle)
                        }
                      }}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 style={{ width: "20px", height: "20px", animation: "spin 1s linear infinite" }} />
                          Entrando...
                        </>
                      ) : (
                        <>Logar com SUAP</>
                      )}
                    </button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="admin" className="space-y-6 mt-8">
                <div className="space-y-5">
                  <div className="space-y-3">
                    <Label htmlFor="admin-username" className="text-sm font-semibold text-foreground">
                      SIAPE / Matrícula
                    </Label>
                    <Input
                      id="admin-username"
                      name="username"
                      type="text"
                      placeholder="Digite seu SIAPE ou matrícula"
                      value={formData.username}
                      onChange={handleInputChange}
                      disabled={isLoading}
                      className="h-12 border-2 border-border focus:border-primary transition-colors duration-300 rounded-xl"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="admin-password" className="text-sm font-semibold text-foreground">
                      Senha
                    </Label>
                    <Input
                      id="admin-password"
                      name="password"
                      type="password"
                      placeholder="Digite sua senha"
                      value={formData.password}
                      onChange={handleInputChange}
                      disabled={isLoading}
                      className="h-12 border-2 border-border focus:border-primary transition-colors duration-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={handleSuapLogin}
                      disabled={isLoading}
                      style={buttonStyle}
                      onMouseEnter={(e) => {
                        if (!isLoading) {
                          Object.assign(e.currentTarget.style, buttonHoverStyle)
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isLoading) {
                          Object.assign(e.currentTarget.style, buttonStyle)
                        }
                      }}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 style={{ width: "20px", height: "20px", animation: "spin 1s linear infinite" }} />
                          Entrando...
                        </>
                      ) : (
                        <>Logar com SUAP</>
                      )}
                    </button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
