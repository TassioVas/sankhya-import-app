# Guia de Desenvolvimento - Sankhya Budget Importer

## Estrutura do Projeto

```
sankhya-import-app/
├── client/                          # Frontend React
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx            # Página inicial
│   │   │   ├── BudgetImport.tsx    # Página de importação
│   │   │   └── NotFound.tsx        # Página 404
│   │   ├── components/             # Componentes reutilizáveis
│   │   ├── lib/
│   │   │   └── trpc.ts             # Cliente tRPC
│   │   ├── App.tsx                 # Roteamento principal
│   │   ├── main.tsx                # Entry point
│   │   └── index.css               # Estilos globais
│   ├── public/                     # Arquivos estáticos
│   └── index.html                  # HTML base
│
├── server/                          # Backend Express + tRPC
│   ├── routers.ts                  # Definição de procedures tRPC
│   ├── db.ts                       # Helpers de banco de dados
│   ├── excelProcessor.ts           # Lógica de processamento de Excel
│   ├── excelProcessor.test.ts      # Testes do processador
│   ├── tcbmetService.ts            # Lógica de inserção em TCBMET
│   ├── sqlserver.ts                # Conexão com SQL Server
│   ├── sqlserver.test.ts           # Testes de conexão
│   └── _core/                      # Framework (não editar)
│       ├── index.ts                # Servidor Express
│       ├── context.ts              # Contexto tRPC
│       ├── trpc.ts                 # Configuração tRPC
│       ├── env.ts                  # Variáveis de ambiente
│       └── ...
│
├── drizzle/                        # Schema do banco de dados
│   └── schema.ts                   # Definição de tabelas (se usar)
│
├── shared/                         # Código compartilhado
│   └── const.ts                    # Constantes globais
│
├── package.json                    # Dependências e scripts
├── tsconfig.json                   # Configuração TypeScript
├── vite.config.ts                  # Configuração Vite
├── DEPLOYMENT_GUIDE.md             # Este arquivo
└── todo.md                         # Tarefas do projeto
```

## Fluxo de Dados

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React)                         │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ BudgetImport.tsx                                     │  │
│  │ - Upload de arquivo                                  │  │
│  │ - Seleção de aba                                     │  │
│  │ - Visualização de progresso                          │  │
│  └──────────────────────────────────────────────────────┘  │
└──────────────────────┬──────────────────────────────────────┘
                       │ tRPC calls
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend (Express + tRPC)                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ routers.ts                                           │  │
│  │ - budgetImport.getSheets()                           │  │
│  │ - budgetImport.processSheet()                        │  │
│  └──────────────────────────────────────────────────────┘  │
│           │                          │                      │
│           ▼                          ▼                      │
│  ┌──────────────────────┐  ┌──────────────────────┐        │
│  │ excelProcessor.ts    │  │ tcbmetService.ts     │        │
│  │ - parseExcelFile()   │  │ - insertTcbmetData() │        │
│  │ - extractSheetData() │  │ - checkTableExists() │        │
│  └──────────────────────┘  └──────────────────────┘        │
│           │                          │                      │
│           └──────────────┬───────────┘                      │
│                          ▼                                  │
│           ┌──────────────────────────┐                      │
│           │ sqlserver.ts             │                      │
│           │ - getConnection()        │                      │
│           │ - executeQuery()         │                      │
│           └──────────────────────────┘                      │
└──────────────────────┬──────────────────────────────────────┘
                       │ JDBC
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              SQL Server (SANKHYA_PROD)                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Tabela TCBMET                                        │  │
│  │ - CODEMP (Empresa)                                   │  │
│  │ - CODCTACTB (Conta Contábil)                         │  │
│  │ - DTREF (Data de Referência)                         │  │
│  │ - PREVISTO (Valor Previsto)                          │  │
│  │ - REALIZADO (Valor Realizado)                        │  │
│  │ - RECDESP (Tipo de Meta)                             │  │
│  │ - ... (outros campos)                                │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Desenvolvendo Novas Funcionalidades

### 1. Adicionar uma Nova Página

**Exemplo: Página de Histórico de Importações**

```typescript
// client/src/pages/ImportHistory.tsx
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ImportHistory() {
  const { data: imports, isLoading } = trpc.budgetImport.getHistory.useQuery();

  if (isLoading) return <div>Carregando...</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Histórico de Importações</CardTitle>
      </CardHeader>
      <CardContent>
        {imports?.map((imp) => (
          <div key={imp.id}>{imp.date}: {imp.recordsCount} registros</div>
        ))}
      </CardContent>
    </Card>
  );
}
```

### 2. Adicionar uma Nova Procedure tRPC

**Exemplo: Buscar histórico de importações**

```typescript
// server/routers.ts
budgetImport: router({
  // ... procedures existentes ...

  getHistory: publicProcedure
    .query(async () => {
      try {
        const history = await getImportHistory(); // função que você vai criar
        return history;
      } catch (error) {
        console.error('[Budget Import] Error fetching history:', error);
        throw error;
      }
    }),
}),
```

### 3. Adicionar um Novo Helper de Banco de Dados

**Exemplo: Buscar histórico de importações**

```typescript
// server/tcbmetService.ts
export async function getImportHistory() {
  const connection = await getConnection();
  try {
    const result = await connection.request()
      .query('SELECT TOP 100 * FROM TCBMET_HISTORY ORDER BY DHALTER DESC');
    return result.recordset;
  } finally {
    await connection.close();
  }
}
```

### 4. Adicionar Testes

```typescript
// server/tcbmetService.test.ts
import { describe, it, expect } from 'vitest';
import { validateTcbmetRow } from './tcbmetService';

describe('TCBMET Service', () => {
  it('should validate a valid TCBMET row', () => {
    const row = {
      codemp: 1,
      codctactb: '3.01.01.01.0001',
      dtref: new Date('2026-01-01'),
      previsto: 1000,
    };
    expect(validateTcbmetRow(row)).toBe(true);
  });
});
```

## Modificando Estilos

### Tailwind CSS

A aplicação usa **Tailwind CSS 4** com temas customizados.

**Arquivo principal de estilos:**
```css
/* client/src/index.css */
@import "tailwindcss";

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 0 0% 3.6%;
    --primary: 0 0% 9%;
    --primary-foreground: 0 0% 98%;
    /* ... mais variáveis ... */
  }
}
```

**Usar cores customizadas:**
```tsx
<div className="bg-primary text-primary-foreground">
  Texto com cor primária
</div>
```

## Executando Testes

```bash
# Rodar todos os testes
pnpm test

# Rodar testes em modo watch
pnpm test --watch

# Rodar um arquivo específico
pnpm test -- excelProcessor.test.ts

# Gerar relatório de cobertura
pnpm test -- --coverage
```

## Debugging

### Frontend

1. Abra o **DevTools** do navegador (F12)
2. Vá para a aba **Console** para ver logs
3. Use **Network** para inspecionar chamadas tRPC

### Backend

```bash
# Rode o servidor em modo debug
NODE_ENV=development pnpm dev

# Você verá logs detalhados no terminal
```

## Variáveis de Ambiente

### Desenvolvimento

Crie `.env.local`:

```
SQLSERVER_HOST=10.92.0.100
SQLSERVER_PORT=1433
SQLSERVER_USER=Sankhya
SQLSERVER_PASSWORD=12fae23
SQLSERVER_DATABASE=SANKHYA_PROD
```

### Produção

Crie `.env.production.local`:

```
NODE_ENV=production
PORT=3000
SQLSERVER_HOST=10.92.0.100
SQLSERVER_PORT=1433
SQLSERVER_USER=Sankhya
SQLSERVER_PASSWORD=12fae23
SQLSERVER_DATABASE=SANKHYA_PROD
```

## Comandos Úteis

```bash
# Desenvolvimento
pnpm dev              # Inicia servidor em modo watch

# Build
pnpm build            # Build para produção
pnpm check            # Verifica tipos TypeScript

# Testes
pnpm test             # Roda testes com Vitest
pnpm test --watch     # Modo watch

# Formatação
pnpm format           # Formata código com Prettier

# Banco de dados
pnpm db:push          # Sincroniza schema com banco
```

## Troubleshooting de Desenvolvimento

### Erro: "Cannot find module 'xlsx'"

```bash
pnpm install xlsx
pnpm dev
```

### Erro: "Port 3000 already in use"

```bash
# Mude a porta em .env.local
PORT=3001

# Ou mate o processo
lsof -i :3000
kill -9 <PID>
```

### Erro: "TypeScript errors"

```bash
# Verifique erros
pnpm check

# Corrija manualmente ou use auto-fix
pnpm format
```

## Boas Práticas

1. **Sempre escreva testes** para novas funcionalidades
2. **Use TypeScript** - evite `any` quando possível
3. **Reutilize componentes** - crie componentes genéricos em `components/`
4. **Logs detalhados** - use `console.error()` para erros importantes
5. **Validação de dados** - valide sempre no backend
6. **Segurança** - nunca exponha credenciais no código
7. **Performance** - use `useMemo` e `useCallback` quando necessário

## Recursos Úteis

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [tRPC Documentation](https://trpc.io/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [Node.js Documentation](https://nodejs.org/docs/)
- [SQL Server Documentation](https://learn.microsoft.com/sql/)

---

**Dúvidas?** Consulte o arquivo `DEPLOYMENT_GUIDE.md` para instruções de deploy.
