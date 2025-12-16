# Comunica IF - Portal do Estudante e Administrador

*Sistema de comunicação institucional do IFRN Campus Ceará-Mirim*

## Visão Geral

Sistema integrado com autenticação SUAP para gerenciar comunicados e notícias do campus Ceará-Mirim.

### Funcionalidades

- Autenticação via SUAP
- Dashboard do Aluno (comunicados de até 80 caracteres)
- Dashboard do Administrador (comunicados de até 150 caracteres + imagens + seleção de setor)
- Templates de fundo personalizáveis
- Tema claro/escuro com cores institucionais

## Desenvolvimento Local

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

Crie o arquivo `.env.local` na raiz do projeto:

```env
# URL do backend Django
NEXT_PUBLIC_API_URL=http://localhost:8000

# Modo de desenvolvimento (true = usa mock, false = backend real)
NEXT_PUBLIC_DEV_MODE=true
```

### 3. Modos de Operação

**Modo Desenvolvimento (com dados mock):**
```env
NEXT_PUBLIC_DEV_MODE=true
```
Use para testar o frontend sem o backend rodando.

Credenciais de teste:
- Matrícula: `20241174010021` (simula primeiro login - código 201)
- Senha: `senha123` (simula login normal - código 200)
- Senha: `errada` (simula credenciais inválidas - código 401)
- Matrícula: `99999999999` (simula acesso negado - código 403)

**Modo Produção (conecta ao backend Django):**
```env
NEXT_PUBLIC_DEV_MODE=false
```
Use quando o backend Django estiver rodando em `http://localhost:8000`

### 4. Executar o Frontend

```bash
npm run dev
```

Acesse: [http://localhost:3000](http://localhost:3000)

## Integração com Backend

O frontend está integrado com o backend Django. Veja `INTEGRACAO_COMPLETA.md` para detalhes completos.

### Endpoints Utilizados

- `POST /login/` - Autenticação (retorna códigos 200, 201, 401, 403)
- `GET /usuario/` - Dados do usuário autenticado
- `POST /postagem/` - Criar comunicado (aluno)
- `GET /postagem/` - Listar comunicados
- `POST /noticia/` - Criar notícia (admin)
- `GET /noticia/` - Listar notícias
- `GET /carrossel/` - Dados para carrossel público

### Códigos HTTP de Autenticação

- **200**: Login bem-sucedido (usuário já cadastrado)
- **201**: Primeiro acesso (usuário criado no banco)
- **401**: Credenciais inválidas
- **403**: Acesso negado (não é de Ceará-Mirim)

## Estrutura do Projeto

```
.
├── app/                      # Next.js App Router
│   ├── layout.tsx           # Layout principal com tema
│   └── page.tsx             # Página inicial (login)
├── components/              # Componentes React
│   ├── login-page.tsx      # Tela de login
│   ├── student-dashboard.tsx  # Dashboard do aluno
│   ├── admin-dashboard.tsx    # Dashboard do admin
│   └── theme-toggle.tsx    # Alternador de tema
├── contexts/               # Contextos React
│   └── auth-context.tsx   # Gerenciamento de autenticação
├── lib/                   # Bibliotecas e utilidades
│   └── api.ts            # Serviço de API + Mock
└── .env.local           # Variáveis de ambiente (não commitado)
```

## Tecnologias

- **Frontend**: Next.js 14, React 19, TypeScript 5
- **Estilização**: Tailwind CSS 4, shadcn/ui
- **Backend**: Django + Django REST Framework
- **Autenticação**: JWT + SUAP Integration
- **Deploy**: Vercel

## Troubleshooting

Se encontrar erro "Failed to fetch":

1. Verifique se `NEXT_PUBLIC_DEV_MODE=true` para testar sem backend
2. Se usando backend real (`DEV_MODE=false`), certifique-se que Django está rodando na porta 8000
3. Verifique CORS configurado no Django
4. Verifique os logs no console do navegador

Para mais detalhes, consulte `INTEGRACAO_COMPLETA.md` e `CHANGELOG.md`

---

**Desenvolvido para o Instituto Federal do Rio Grande do Norte - Campus Ceará-Mirim**
