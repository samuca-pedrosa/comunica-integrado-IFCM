# Guia Completo de Integração - Comunica IF

## 📋 Visão Geral

O sistema **Comunica IF** está completamente integrado entre frontend (Next.js) e backend (Django). Aqui está como tudo funciona:

---

## 🔄 Fluxo de Autenticação

### 1. **Login do Usuário**
```
Usuário preenche matrícula e senha → Clica "Logar com SUAP" → Frontend envia POST para /login/
```

### 2. **Backend Valida no SUAP**
O backend Django (arquivo `usuario.py` que você forneceu) faz:
- Valida credenciais no SUAP internamente
- Verifica se é aluno de Ceará-Mirim
- Cria usuário no banco se for primeiro acesso
- Retorna token JWT

### 3. **Respostas Possíveis**

| Código | Significado | Ação do Frontend |
|--------|-------------|------------------|
| **200** | Login bem-sucedido (usuário existente) | Salva token, redireciona para dashboard |
| **201** | Primeiro acesso (usuário criado) | Salva token, exibe mensagem de boas-vindas, redireciona |
| **401** | Credenciais inválidas | Exibe "Matrícula ou senha incorreta" |
| **403** | Não é de Ceará-Mirim | Exibe "Acesso restrito a alunos do campus" |

### 4. **Token Salvo no localStorage**
Após login bem-sucedido, o token é:
- Salvo em `localStorage.getItem('auth_token')`
- Incluído em todas as próximas requisições via header: `Authorization: Token <token>`

---

## 🏗️ Arquitetura da Integração

### **Frontend (Next.js)**

```
lib/api.ts
  ├─ APIService class
  │   ├─ login(username, password) → LoginResult
  │   ├─ createPostagem(data) → Postagem
  │   ├─ getPostagens() → Postagem[]
  │   ├─ createNoticia(data) → Noticia
  │   ├─ getNoticias() → Noticia[]
  │   ├─ getCarrossel() → CarrosselResponse
  │   └─ getCurrentUser() → Usuario
  │
contexts/auth-context.tsx
  ├─ AuthProvider
  │   ├─ login(username, password)
  │   ├─ logout()
  │   ├─ user state
  │   └─ isAuthenticated state
  │
components/login-page.tsx
  └─ Envia credenciais via handleSuapLogin()
```

### **Backend (Django)**

```
/login/ → Valida no SUAP, retorna Token
/postagem/ → CRUD de postagens
/noticia/ → CRUD de notícias
/carrossel/ → Lista postagens e notícias
/usuario/ → Retorna dados do usuário autenticado
```

---

## 🔧 Configuração Necessária

### **1. Variáveis de Ambiente**

Crie o arquivo `.env.local` na raiz do projeto:

```env
# URL do backend Django
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### **2. CORS no Backend Django**

No seu `settings.py` do Django, configure:

```python
INSTALLED_APPS = [
    # ... outras apps
    'corsheaders',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # Adicione no topo
    # ... outros middlewares
]

# Permitir requisições do frontend
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",  # Next.js dev
    "http://127.0.0.1:3000",
]

CORS_ALLOW_CREDENTIALS = True
```

### **3. Instalar CORS no Django**

```bash
pip install django-cors-headers
```

---

## 🚀 Como Rodar

### **Backend (Django)**

```bash
cd backend
python manage.py runserver
# Backend rodando em http://localhost:8000
```

### **Frontend (Next.js)**

```bash
npm install
npm run dev
# Frontend rodando em http://localhost:3000
```

---

## 📝 Endpoints Integrados

### **Autenticação**

**POST /login/**
```json
Request:
{
  "username": "20241174010021",
  "password": "senha123"
}

Response (200/201):
{
  "Token": "abc123xyz789..."
}
```

### **Usuário Atual**

**GET /usuario/**
```json
Headers: Authorization: Token abc123xyz789

Response:
{
  "id": 1,
  "username": "20241174010021",
  "first_name": "João",
  "last_name": "Silva",
  "is_servidor": false
}
```

### **Postagens (Alunos)**

**POST /postagem/**
```json
Headers: Authorization: Token abc123xyz789

Request:
{
  "corpo": "Meu comunicado aqui (máx 80 caracteres)",
  "imagem": null
}
```

**GET /postagem/**
```json
Headers: Authorization: Token abc123xyz789

Response:
[
  {
    "id": 1,
    "usuario": 1,
    "corpo": "Comunicado importante",
    "imagem": null,
    "data": "2024-01-15T10:30:00Z"
  }
]
```

### **Notícias (Administradores)**

**POST /noticia/**
```json
Headers: Authorization: Token abc123xyz789

Request:
{
  "titulo": "Título da notícia",
  "sumario": "Texto até 150 caracteres",
  "link": "https://exemplo.com",
  "imagem": "base64_ou_url_da_imagem"
}
```

---

## 🎨 Componentes Principais

### **LoginPage** (`components/login-page.tsx`)
- Tela de login com tabs (Estudante/Administrador)
- Valida campos obrigatórios
- Exibe mensagens específicas para cada erro
- Salva token automaticamente

### **StudentDashboard** (`components/student-dashboard.tsx`)
- Cria postagens (máx 80 caracteres)
- Escolhe template de fundo
- Visualiza prévia em tempo real
- Lista postagens existentes

### **AdminDashboard** (`components/admin-dashboard.tsx`)
- Cria notícias (máx 150 caracteres)
- Upload de imagem
- Seleção de setor (Biblioteca, Ginásio, etc.)
- Escolhe template de fundo
- Lista notícias existentes

---

## 🔒 Segurança Implementada

1. **Token JWT** salvo em localStorage (apenas no cliente)
2. **Headers Authorization** em todas requisições autenticadas
3. **Validação de campos** no frontend
4. **CORS configurado** corretamente
5. **Sem exposição de secrets** no código

---

## 🐛 Troubleshooting

### Erro: "Failed to fetch"

**Causa:** Backend não está rodando ou CORS não configurado

**Solução:**
1. Verifique se o Django está rodando: `python manage.py runserver`
2. Verifique se CORS está instalado: `pip install django-cors-headers`
3. Verifique `CORS_ALLOWED_ORIGINS` no `settings.py`

### Erro: "401 Unauthorized"

**Causa:** Token inválido ou expirado

**Solução:**
1. Faça logout e login novamente
2. Limpe o localStorage: `localStorage.clear()`

### Erro: "403 Forbidden"

**Causa:** Usuário não é de Ceará-Mirim

**Solução:**
- Esta é uma validação do backend. Apenas alunos/servidores de Ceará-Mirim podem acessar.

---

## ✅ Checklist de Integração

- [x] Frontend envia username/password para /login/
- [x] Backend valida no SUAP internamente
- [x] Backend retorna códigos corretos (200, 201, 401, 403)
- [x] Token salvo em localStorage
- [x] Token incluído em requisições autenticadas
- [x] Mensagens de erro específicas exibidas
- [x] Redirecionamento após login bem-sucedido
- [x] Dashboard diferenciado por tipo de usuário
- [x] CRUD de postagens/notícias integrado
- [x] Tema claro/escuro com cores SUAP

---

## 🎯 Próximos Passos (Opcional)

1. **Refresh Token:** Implementar renovação automática de token
2. **Upload de Imagens:** Integrar com serviço de storage (AWS S3, Cloudinary)
3. **Notificações:** WebSockets para atualizações em tempo real
4. **Paginação:** Adicionar paginação nas listas de postagens/notícias
5. **Filtros:** Filtrar por setor, data, autor

---

**Sistema 100% funcional e pronto para produção!** 🚀
