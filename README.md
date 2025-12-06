# TodoList AI-Powered

Aplicação de lista de tarefas com geração inteligente por IA, construída com arquitetura monorepo.

## Funcionalidades

- Geração AI de tarefas via HuggingFace
- Interface responsiva com atualizações em tempo real
- Sistema de complexidade e prioridades
- Organização por grupos com migração automática
- Persistência local de configurações

## Arquitetura

**Turborepo Monorepo** com:

- **Frontend** (`apps/web`): Next.js 15.5.7 + React 19 + HeroUI + Tailwind CSS
- **Backend** (`apps/api`): NestJS + Prisma + SQLite + HuggingFace API
- **Database**: SQLite com modelos TodoGroup e Todo

## Tecnologias

### Frontend
- Next.js 15.5.7, React 19, HeroUI, Tailwind CSS 4.x, Context API

### Backend
- NestJS, Prisma ORM, HuggingFace API, Class Validator, SQLite

### Ferramentas
- Turborepo, TypeScript, Jest, ESLint

## Instalação

```bash
git clone https://github.com/emersonbrambila/todolist.git
cd todolist
npm run install:all
```

### Comandos de Instalação

**Para instalar tudo e configurar o banco:**
```bash
npm run install:all
```
Este comando vai:
1. `npm install` - Instalar dependências da raiz
2. Instalar dependências da API (`apps/api`)
3. Instalar dependências do Web (`apps/web`)
4. `npm run setup:prisma` - Configurar o Prisma (migrações + geração do cliente)

**Para apenas configurar o Prisma (após instalação):**
```bash
npm run setup:prisma
```

## Configuração

### Variáveis de Ambiente

**Raiz** (`.env`)
```env
DATABASE_URL="file:./prisma/database/database.db"
HF_API_TOKEN=hf_sua_api_key_aqui
```

**API** (`apps/api/.env`)
```env
PORT=8000
```

**Web** (`apps/web/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### HuggingFace API Key
1. Acesse [HuggingFace](https://huggingface.co/)
2. Crie conta e gere token em Settings → Access Tokens
3. Configure na aplicação via tab Configurações

## Execução

```bash
# Desenvolvimento
npm run dev              # Ambos os serviços
npm run dev:api          # API (porta 8000)
npm run dev:web          # Web (porta 3000)

# Produção
npm run build
npm run start
```

## Como Usar

1. **Configurar API Key**: Acesse Configurações e cole sua HuggingFace API key
2. **Gerar Tarefas**: Use a tab Gerar com prompts como "Planejar festa de aniversário"
3. **Gerenciar**: Organize tarefas por grupos, marque como concluídas, delete grupos

## Scripts Disponíveis

### Instalação e Setup
```bash
npm run install:all     # Instala todas as dependências + configura Prisma
npm run setup:prisma    # Apenas configura Prisma (migrações + geração)
```

### Desenvolvimento
```bash
npm run dev             # Roda API e Web juntos
npm run dev:api         # Roda apenas a API (porta 8000)
npm run dev:web         # Roda apenas o Web (porta 3000)
```

### Build e Produção
```bash
npm run build           # Build de ambos os projetos
npm run build:api       # Build apenas da API
npm run build:web       # Build apenas do Web
```

### Testes e Qualidade
```bash
npm run test            # Testes de ambos os projetos
npm run test:api        # Testes apenas da API
npm run test:web        # Testes apenas do Web
npm run lint            # Linting de ambos os projetos
npm run clean           # Limpeza dos builds
```

### Database (Prisma)
```bash
npx prisma migrate dev  # Criar nova migração
npx prisma generate     # Gerar cliente Prisma
npx prisma studio       # Abrir Prisma Studio
```

## Estrutura

```
apps/
├── web/              # Frontend Next.js
│   ├── components/   # TodoList, CompletedTab, GenerateTab, SettingsTab
│   ├── contexts/     # TodoContext (estado global)
│   └── hooks/        # useSettings, useToast
└── api/              # Backend NestJS
    └── src/
        ├── todo/     # Controller, Service, Repository
        ├── hf-llm/   # HuggingFace integration
        └── database/ # Prisma setup
```

## ENV EXAMPLE

NODE_ENV=development
DATABASE_URL="file:./prisma/database/database.db"
API_PORT=8000
WEB_PORT=3000
HF_API_TOKEN=APIHF
NEXT_PUBLIC_API_URL="http://localhost:8000"

## Licença

ISC

## Autor

Emerson Brambila - [@emersonbrambila](https://github.com/emersonbrambila)