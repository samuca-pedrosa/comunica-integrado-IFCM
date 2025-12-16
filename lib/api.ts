const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
const DEV_MODE = process.env.NEXT_PUBLIC_DEV_MODE === "true"

interface LoginResponse {
  Token: string
}

interface PostagemData {
  corpo: string
  imagem?: string
}

interface NoticiaData {
  titulo: string
  sumario: string
  link?: string
  imagem?: string
}

interface Usuario {
  id: number
  username: string
  first_name: string
  last_name: string
  is_servidor: boolean
}

interface Postagem {
  id: number
  usuario: number
  corpo: string
  imagem: string | null
  data: string
}

interface Noticia {
  id: number
  usuario: number
  titulo: string
  sumario: string
  link: string | null
  imagem: string | null
  data: string
  disponivel: boolean
}

interface CarrosselResponse {
  postagens: Postagem[]
  noticias: Noticia[]
}

interface SuapUserData {
  identificacao: string
  nome_usual: string
  email: string
  tipo_usuario: string
  cpf: string
  vinculo: {
    matricula: string
    nome: string
    curso: string
    situacao: string
  }
}

interface LoginResult {
  success: boolean
  token?: string
  user?: Usuario
  statusCode: number
  message: string
  isFirstLogin?: boolean
}

class APIService {
  private token: string | null = null

  constructor() {
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token")
    }
  }

  setToken(token: string) {
    this.token = token
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token)
    }
  }

  clearToken() {
    this.token = null
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token")
    }
  }

  private getHeaders(includeAuth = true): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    }

    if (includeAuth && this.token) {
      headers["Authorization"] = `Token ${this.token}`
    }

    return headers
  }

  async login(username: string, password: string): Promise<LoginResult> {
    try {
      if (DEV_MODE) {
        await new Promise((resolve) => setTimeout(resolve, 500))

        if (username === "20241174010021") {
          const mockToken = "mock_token_first_login_123"
          this.setToken(mockToken)

          return {
            success: true,
            token: mockToken,
            user: {
              id: 1,
              username: "20241174010021",
              first_name: "Aluno",
              last_name: "Teste",
              is_servidor: false,
            },
            statusCode: 201,
            message: "Bem-vindo(a)! Este é seu primeiro acesso ao Comunica IF.",
            isFirstLogin: true,
          }
        }

        if (password === "senha123") {
          const mockToken = "mock_token_abc123"
          this.setToken(mockToken)

          return {
            success: true,
            token: mockToken,
            user: {
              id: 2,
              username: username,
              first_name: "Usuário",
              last_name: "Mock",
              is_servidor: false,
            },
            statusCode: 200,
            message: "Login realizado com sucesso!",
            isFirstLogin: false,
          }
        }

        if (password === "errada") {
          return {
            success: false,
            statusCode: 401,
            message: "Matrícula ou senha incorreta. Verifique suas credenciais do SUAP.",
          }
        }

        if (username === "99999999999") {
          return {
            success: false,
            statusCode: 403,
            message: "Acesso restrito a alunos e servidores do campus Ceará-Mirim.",
          }
        }

        return {
          success: false,
          statusCode: 401,
          message: "Matrícula ou senha incorreta. Verifique suas credenciais do SUAP.",
        }
      }

      const response = await fetch(`${API_BASE_URL}/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      })

      const statusCode = response.status

      if (statusCode === 200) {
        const data: LoginResponse = await response.json()
        this.setToken(data.Token)
        const user = await this.getCurrentUser()

        return {
          success: true,
          token: data.Token,
          user,
          statusCode: 200,
          message: "Login realizado com sucesso!",
          isFirstLogin: false,
        }
      }

      if (statusCode === 201) {
        const data: LoginResponse = await response.json()
        this.setToken(data.Token)
        const user = await this.getCurrentUser()

        return {
          success: true,
          token: data.Token,
          user,
          statusCode: 201,
          message: "Bem-vindo(a)! Este é seu primeiro acesso ao Comunica IF.",
          isFirstLogin: true,
        }
      }

      if (statusCode === 401) {
        return {
          success: false,
          statusCode: 401,
          message: "Matrícula ou senha incorreta. Verifique suas credenciais do SUAP.",
        }
      }

      if (statusCode === 403) {
        return {
          success: false,
          statusCode: 403,
          message: "Acesso restrito a alunos e servidores do campus Ceará-Mirim.",
        }
      }

      const error = await response.json().catch(() => ({ msg: "Erro desconhecido" }))
      return {
        success: false,
        statusCode,
        message: error.msg || "Erro ao fazer login. Tente novamente.",
      }
    } catch (error) {
      console.error("Erro na requisição de login:", error)
      return {
        success: false,
        statusCode: 0,
        message: "Erro de conexão. Verifique sua internet e tente novamente.",
      }
    }
  }

  async createPostagem(data: PostagemData): Promise<Postagem> {
    const response = await fetch(`${API_BASE_URL}/postagem/`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.msg || "Erro ao criar postagem")
    }

    return response.json()
  }

  async getPostagens(): Promise<Postagem[]> {
    const response = await fetch(`${API_BASE_URL}/postagem/`, {
      method: "GET",
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error("Erro ao buscar postagens")
    }

    return response.json()
  }

  async deletePostagem(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/postagem/${id}`, {
      method: "DELETE",
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error("Erro ao deletar postagem")
    }
  }

  async createNoticia(data: NoticiaData): Promise<Noticia> {
    const response = await fetch(`${API_BASE_URL}/noticia/`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.msg || "Erro ao criar notícia")
    }

    return response.json()
  }

  async getNoticias(): Promise<Noticia[]> {
    const response = await fetch(`${API_BASE_URL}/noticia/`, {
      method: "GET",
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error("Erro ao buscar notícias")
    }

    return response.json()
  }

  async deleteNoticia(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/noticia/${id}`, {
      method: "DELETE",
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error("Erro ao deletar notícia")
    }
  }

  async getCarrossel(): Promise<CarrosselResponse> {
    const response = await fetch(`${API_BASE_URL}/carrossel/`, {
      method: "GET",
      headers: this.getHeaders(false),
    })

    if (!response.ok) {
      throw new Error("Erro ao buscar dados do carrossel")
    }

    return response.json()
  }

  async getCurrentUser(): Promise<Usuario> {
    const response = await fetch(`${API_BASE_URL}/usuario/`, {
      method: "GET",
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error("Erro ao buscar dados do usuário")
    }

    return response.json()
  }
}

export const apiService = new APIService()
export type { Usuario, Postagem, Noticia, PostagemData, NoticiaData, CarrosselResponse, SuapUserData, LoginResult }
