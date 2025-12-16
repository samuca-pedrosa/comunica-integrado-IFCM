# Guia de Integração Backend Django + Frontend Next.js

## Configuração

### 1. Backend Django (Porta 8000)
O backend Django já está pronto e deve estar rodando em `http://localhost:8000`

Para iniciar o backend:
```bash
cd backend
python manage.py runserver
```

### 2. Frontend Next.js
O frontend está configurado para se comunicar com o backend via variável de ambiente.

Arquivo `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**IMPORTANTE:** Após criar/editar o `.env.local`, reinicie o servidor Next.js!

## Endpoints Integrados

### Autenticação
- **POST** `/api/login/`
  - Body: `{ "username": "matricula", "password": "senha" }`
  - Response: `{ "Token": "token_string" }`
  - **Como funciona:** O backend Django valida internamente com o SUAP e retorna um token JWT
  - Arquivo: `lib/api.ts` → `login()`
  - Usado em: `contexts/auth-context.tsx`

**FLUXO SIMPLIFICADO:**
```
Frontend (username + password) 
    → Backend Django /api/login/
    → Backend valida no SUAP internamente
    → Backend retorna Token
    → Frontend usa Token em todas as próximas requisições
```

### Usuário Atual
- **GET** `/api/usuario/`
  - Headers: `Authorization: Token {token}`
  - Response: Objeto Usuario com dados do SUAP
  - Arquivo: `lib/api.ts` → `getCurrentUser()`
  - Usado após login para obter dados completos do usuário

### Postagens (Estudantes)
- **POST** `/api/postagem/`
  - Headers: `Authorization: Token {token}`
  - Body: `{ "corpo": "texto até 80 chars", "imagem": "url_opcional" }`
  - Response: Objeto Postagem criado
  - Arquivo: `lib/api.ts` → `createPostagem()`
  - Usado em: `components/student-dashboard.tsx`

- **GET** `/api/postagem/`
  - Headers: `Authorization: Token {token}`
  - Response: Array de Postagens
  - Arquivo: `lib/api.ts` → `getPostagens()`

- **DELETE** `/api/postagem/{id}`
  - Headers: `Authorization: Token {token}`
  - Arquivo: `lib/api.ts` → `deletePostagem()`

### Notícias (Administradores)
- **POST** `/api/noticia/`
  - Headers: `Authorization: Token {token}`
  - Body: `{ "titulo": "string", "sumario": "string até 150 chars", "link": "url", "imagem": "url" }`
  - Response: Objeto Noticia criado
  - Arquivo: `lib/api.ts` → `createNoticia()`
  - Usado em: `components/admin-dashboard.tsx`

- **GET** `/api/noticia/`
  - Headers: `Authorization: Token {token}`
  - Response: Array de Notícias
  - Arquivo: `lib/api.ts` → `getNoticias()`

- **DELETE** `/api/noticia/{id}`
  - Headers: `Authorization: Token {token}`
  - Arquivo: `lib/api.ts` → `deleteNoticia()`

### Carrossel (Público)
- **GET** `/api/carrossel/`
  - Sem autenticação necessária
  - Response: `{ "postagens": [], "noticias": [] }`
  - Arquivo: `lib/api.ts` → `getCarrossel()`

## Fluxo de Autenticação

### Fluxo Real (Implementado)
1. Usuário digita matrícula e senha na tela de login
2. Frontend chama `apiService.login(username, password)`
3. **Backend Django recebe as credenciais**
4. **Backend valida internamente com o SUAP** (já implementado no arquivo usuario.py)
5. Backend retorna Token JWT se as credenciais forem válidas
6. Token é salvo no localStorage do frontend
7. Token é incluído no header `Authorization: Token {token}` em todas as requisições subsequentes
8. Frontend busca dados completos do usuário via `/api/usuario/`

### Arquivos Removidos (Não Necessários)
- ❌ `/app/api/auth/suap-callback/route.ts` - REMOVIDO
- ❌ `/app/auth/callback/page.tsx` - REMOVIDO
- ❌ OAuth direto no frontend - NÃO É NECESSÁRIO

O backend Django já faz toda a validação OAuth com o SUAP internamente!

## CORS (Importante!)

O backend Django precisa permitir requisições do frontend. Adicione ao `settings.py`:

```python
INSTALLED_APPS = [
    ...
    'corsheaders',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    ...
]

CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

CORS_ALLOW_CREDENTIALS = True
```

E instale: `pip install django-cors-headers`

## Troubleshooting - Erro "Failed to fetch"

Se você está recebendo erro de conexão, verifique:

### 1. Backend está rodando?
```bash
# Teste diretamente no terminal
curl http://localhost:8000/api/login/ -X POST -H "Content-Type: application/json" -d '{"username":"test","password":"test"}'
```

### 2. URL está correta no .env.local?
- Verifique se o arquivo `.env.local` existe na raiz do projeto
- Confirme que a URL está correta: `NEXT_PUBLIC_API_URL=http://localhost:8000`
- **NÃO inclua `/api` no final da URL** (o código já adiciona)
- Reinicie o servidor Next.js após alterar `.env.local`

### 3. CORS está configurado no Django?
O Django precisa ter `django-cors-headers` instalado e configurado (veja seção CORS acima)

### 4. Porta correta?
- Django geralmente roda na porta 8000
- Se seu Django estiver em outra porta, ajuste o `.env.local`
- Exemplo: `NEXT_PUBLIC_API_URL=http://localhost:8080`

### 5. Verifique os logs do navegador
Abra o Console do navegador (F12) e procure por mensagens com `[v0]`:
```
[v0] Tentando conectar ao backend: http://localhost:8000
[v0] URL completa: http://localhost:8000/login/
```

### 6. Códigos de Status HTTP

O backend pode retornar os seguintes códigos:

- **200**: Login bem-sucedido (usuário já cadastrado)
- **201**: Primeiro login (usuário criado no banco)
- **401**: Matrícula ou senha incorreta
- **403**: Usuário não é do campus Ceará-Mirim
- **0 / Failed to fetch**: Erro de conexão (backend offline ou CORS)

## Testando a Integração

1. Inicie o backend Django: `python manage.py runserver`
2. Inicie o frontend Next.js: `npm run dev`
3. Acesse: `http://localhost:3000`
4. Faça login com credenciais do SUAP Campus Ceará-Mirim
5. Crie um comunicado (estudante) ou notícia (admin)
6. Verifique no console do navegador os logs `[v0]` para debug

## Próximos Passos

- [ ] Adicionar CORS no Django
- [ ] Testar endpoint `/api/usuario/` que retorna dados do usuário logado
- [ ] Implementar upload de imagens para postagens e notícias
- [ ] Adicionar listagem de postagens/notícias nos dashboards
- [ ] Implementar seleção de setor no dashboard admin
- [ ] Conectar templates de fundo com o backend
