# 📚 Guia Completo - Sankhya Budget Importer

## Índice
1. [Como Obter o Código](#como-obter-o-código)
2. [Ferramentas Necessárias](#ferramentas-necessárias)
3. [Configuração Inicial](#configuração-inicial)
4. [Como Manter o Código](#como-manter-o-código)
5. [Como Publicar para Usuários](#como-publicar-para-usuários)
6. [Troubleshooting](#troubleshooting)

---

## Como Obter o Código

### ✅ OPÇÃO 1: Baixar Diretamente do Manus (MAIS FÁCIL)

**Passo 1:** Acesse o Management UI do Manus
- URL: https://manus.im (ou seu link do projeto)
- Faça login com sua conta

**Passo 2:** Vá para a aba "Code"
- No painel esquerdo, clique em **Code**

**Passo 3:** Baixe todos os arquivos
- Clique no botão **"Download all files"**
- Um arquivo ZIP será baixado

**Passo 4:** Extraia o arquivo
- Descompacte o ZIP em uma pasta (ex: `C:\projetos\sankhya-import-app`)

**Pronto!** Você tem o código completo.

---

### ✅ OPÇÃO 2: Usar GitHub (Recomendado para Manutenção)

**Passo 1:** Criar um Repositório no GitHub

1. Acesse https://github.com/new
2. Preencha:
   - **Repository name**: `sankhya-import-app`
   - **Description**: `Ferramenta de importação de orçamentos para Sankhya`
   - **Privacy**: Selecione **Private** (apenas você vê)
3. Clique em **Create repository**

**Passo 2:** Fazer Push do Código

Na sua máquina (Windows PowerShell ou Terminal):

```bash
# Vá para a pasta onde extraiu o código
cd C:\projetos\sankhya-import-app

# Inicialize o git
git init

# Adicione o repositório remoto (substitua seu-usuario pelo seu usuário GitHub)
git remote add origin https://github.com/seu-usuario/sankhya-import-app.git

# Adicione todos os arquivos
git add .

# Faça o primeiro commit
git commit -m "Initial commit: Sankhya Budget Importer"

# Renomeie a branch para main
git branch -M main

# Faça push para o GitHub
git push -u origin main
```

**Passo 3:** Verificar no GitHub

- Acesse https://github.com/seu-usuario/sankhya-import-app
- Você deve ver todos os arquivos do projeto

**Agora você pode clonar em qualquer máquina:**

```bash
git clone https://github.com/seu-usuario/sankhya-import-app.git
cd sankhya-import-app
```

---

## Ferramentas Necessárias

### 1️⃣ Node.js (Obrigatório)

**O que é:** Ambiente de execução para JavaScript no servidor

**Como Instalar:**

**Windows:**
1. Acesse https://nodejs.org/
2. Baixe a versão **LTS** (Long Term Support)
3. Execute o instalador
4. Clique em "Next" até terminar
5. Reinicie o computador

**Linux/Ubuntu:**
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Verificar instalação:**
```bash
node --version
npm --version
```

---

### 2️⃣ pnpm (Gerenciador de Pacotes)

**O que é:** Gerenciador de dependências (como npm, mas mais rápido)

**Como Instalar:**

```bash
npm install -g pnpm
```

**Verificar instalação:**
```bash
pnpm --version
```

---

### 3️⃣ Git (Controle de Versão)

**O que é:** Ferramenta para controlar versões do código

**Como Instalar:**

**Windows:**
1. Acesse https://git-scm.com/download/win
2. Baixe e execute o instalador
3. Clique em "Next" até terminar

**Linux/Ubuntu:**
```bash
sudo apt-get install git
```

**Verificar instalação:**
```bash
git --version
```

---

### 4️⃣ IDE (Editor de Código) - RECOMENDADO

**Opção A: Visual Studio Code (MAIS POPULAR)**

1. Acesse https://code.visualstudio.com/
2. Baixe a versão para seu sistema
3. Execute o instalador
4. Abra a pasta do projeto nele

**Extensões Recomendadas:**
- `ES7+ React/Redux/React-Native snippets`
- `Prettier - Code formatter`
- `TypeScript Vue Plugin`
- `SQL Server (mssql)`

**Opção B: WebStorm (Pago, mas Completo)**

1. Acesse https://www.jetbrains.com/webstorm/
2. Baixe e instale
3. Abra a pasta do projeto

**Opção C: Sublime Text (Leve)**

1. Acesse https://www.sublimetext.com/
2. Baixe e instale
3. Abra a pasta do projeto

---

### 5️⃣ SQL Server Management Studio (Para Gerenciar Banco)

**O que é:** Ferramenta para gerenciar o SQL Server

**Como Instalar:**

1. Acesse https://learn.microsoft.com/sql/ssms/download-sql-server-management-studio-ssms
2. Baixe e execute o instalador
3. Clique em "Install"

**Como Conectar:**
1. Abra SQL Server Management Studio
2. Clique em "Connect"
3. Preencha:
   - **Server name**: `10.92.0.100`
   - **Authentication**: `SQL Server Authentication`
   - **Login**: `Sankhya`
   - **Password**: `12fae23`
4. Clique em "Connect"

---

### 6️⃣ Postman (Para Testar API - Opcional)

**O que é:** Ferramenta para testar APIs

**Como Instalar:**

1. Acesse https://www.postman.com/downloads/
2. Baixe e instale
3. Crie uma conta gratuita

---

## Configuração Inicial

### Passo 1: Abrir a Pasta do Projeto

**Windows (PowerShell):**
```powershell
cd C:\projetos\sankhya-import-app
code .  # Abre no VS Code
```

**Linux/Mac (Terminal):**
```bash
cd ~/projetos/sankhya-import-app
code .  # Abre no VS Code
```

---

### Passo 2: Instalar Dependências

```bash
pnpm install
```

Isso vai baixar todas as bibliotecas necessárias (vai levar alguns minutos).

---

### Passo 3: Configurar Variáveis de Ambiente

**Crie um arquivo chamado `.env.local`** na raiz do projeto com:

```
SQLSERVER_HOST=10.92.0.100
SQLSERVER_PORT=1433
SQLSERVER_USER=Sankhya
SQLSERVER_PASSWORD=12fae23
SQLSERVER_DATABASE=SANKHYA_PROD
```

**Como criar:**

**Windows (VS Code):**
1. Clique com botão direito na pasta raiz
2. Selecione "New File"
3. Digite `.env.local`
4. Cole o conteúdo acima

**Linux/Mac (Terminal):**
```bash
cat > .env.local << EOF
SQLSERVER_HOST=10.92.0.100
SQLSERVER_PORT=1433
SQLSERVER_USER=Sankhya
SQLSERVER_PASSWORD=12fae23
SQLSERVER_DATABASE=SANKHYA_PROD
EOF
```

---

### Passo 4: Iniciar em Desenvolvimento

```bash
pnpm dev
```

A aplicação estará disponível em:
```
http://localhost:3000
```

**Você verá algo como:**
```
[13:51:01] Server running on http://localhost:3000/
```

---

## Como Manter o Código

### 📝 Estrutura do Projeto

```
sankhya-import-app/
├── client/                    # Frontend (React)
│   ├── src/
│   │   ├── pages/            # Páginas da aplicação
│   │   │   ├── Home.tsx      # Página inicial
│   │   │   └── BudgetImport.tsx  # Página de importação
│   │   ├── components/       # Componentes reutilizáveis
│   │   ├── lib/
│   │   │   └── trpc.ts       # Cliente tRPC
│   │   ├── App.tsx           # Roteamento
│   │   └── index.css         # Estilos
│   └── index.html            # HTML base
│
├── server/                    # Backend (Node.js)
│   ├── routers.ts            # APIs (procedures tRPC)
│   ├── excelProcessor.ts     # Lógica de Excel
│   ├── tcbmetService.ts      # Lógica de banco de dados
│   ├── sqlserver.ts          # Conexão com SQL Server
│   └── _core/                # Framework (não editar)
│
├── drizzle/                   # Schema do banco
├── package.json              # Dependências
├── tsconfig.json             # Configuração TypeScript
└── README.md                 # Documentação
```

---

### 🔧 Comandos Úteis

```bash
# Iniciar em desenvolvimento (com hot reload)
pnpm dev

# Build para produção
pnpm build

# Iniciar em produção
pnpm start

# Rodar testes
pnpm test

# Verificar erros de TypeScript
pnpm check

# Formatar código
pnpm format
```

---

### 📝 Fazendo Mudanças no Código

**Exemplo: Mudar a cor do botão de importação**

1. Abra `client/src/pages/BudgetImport.tsx` no VS Code
2. Procure por `bg-blue-600` (Ctrl+F)
3. Mude para `bg-green-600`
4. Salve (Ctrl+S)
5. A página vai atualizar automaticamente no navegador

**Exemplo: Adicionar um novo campo na validação**

1. Abra `server/excelProcessor.ts`
2. Encontre a função `validateRow`
3. Adicione sua lógica
4. Salve
5. Teste com `pnpm test`

---

### 🔄 Salvando Mudanças no GitHub

```bash
# Ver o que mudou
git status

# Adicionar todas as mudanças
git add .

# Fazer um commit (salvar com mensagem)
git commit -m "Descrição da mudança"

# Enviar para o GitHub
git push origin main
```

---

## Como Publicar para Usuários

### ✅ OPÇÃO 1: Publicar em Intranet (RECOMENDADO)

**Ideal para:** Rede interna da empresa, sem acesso à internet pública

#### Passo 1: Preparar um Servidor

Escolha uma máquina na rede interna para ser o servidor (pode ser um PC comum).

**Requisitos:**
- Windows ou Linux
- Node.js instalado
- Conectado à rede interna
- Acesso ao SQL Server

#### Passo 2: Instalar a Aplicação no Servidor

```bash
# Clone o repositório (ou extraia o ZIP)
git clone https://github.com/seu-usuario/sankhya-import-app.git
cd sankhya-import-app

# Instale dependências
pnpm install

# Configure variáveis de ambiente
# Crie arquivo .env.production.local com as credenciais
```

#### Passo 3: Build para Produção

```bash
pnpm build
```

#### Passo 4: Iniciar o Servidor

```bash
pnpm start
```

A aplicação estará em:
```
http://192.168.x.x:3000
```

(Substitua `192.168.x.x` pelo IP do servidor)

#### Passo 5: Manter Rodando (Importante!)

**Opção A: PM2 (Linux)**

```bash
# Instale PM2
npm install -g pm2

# Inicie a aplicação
pm2 start pnpm --name "sankhya-importer" -- start

# Configure para iniciar automaticamente
pm2 startup
pm2 save

# Monitore
pm2 monit
```

**Opção B: Serviço Windows**

1. Crie um arquivo `start-app.bat`:
```batch
@echo off
cd C:\caminho\para\sankhya-import-app
pnpm start
```

2. Baixe NSSM: https://nssm.cc/download

3. Execute (como Administrador):
```powershell
nssm install SankhyaImporter "C:\caminho\para\start-app.bat"
nssm start SankhyaImporter
```

---

### ✅ OPÇÃO 2: Publicar na Internet (Usando Manus)

**Ideal para:** Acesso de qualquer lugar

1. Acesse o Management UI do Manus
2. Clique no botão **"Publish"** (no canto superior direito)
3. Siga as instruções
4. Compartilhe o link com os usuários

---

### ✅ OPÇÃO 3: Publicar em Servidor Externo (Railway, Render, etc.)

**Ideal para:** Escalabilidade, backup automático

#### Usando Railway (Mais Fácil)

1. Acesse https://railway.app/
2. Clique em "Start a New Project"
3. Selecione "Deploy from GitHub"
4. Conecte seu repositório GitHub
5. Configure variáveis de ambiente
6. Clique em "Deploy"

#### Usando Render

1. Acesse https://render.com/
2. Clique em "New +"
3. Selecione "Web Service"
4. Conecte seu repositório GitHub
5. Configure e deploy

---

## Compartilhando com Usuários

### 📱 Criar um Atalho para Usuários

**Windows:**

1. Crie um arquivo `abrir-importador.bat`:
```batch
@echo off
start http://192.168.1.50:3000
```

2. Distribua para os usuários

**Ou envie um link:**

```
http://192.168.1.50:3000
```

### 📧 Enviar Instruções aos Usuários

**Email Template:**

```
Assunto: Ferramenta de Importação de Orçamentos - Sankhya Budget Importer

Olá,

A ferramenta de importação de orçamentos está disponível em:

🔗 http://192.168.1.50:3000

Como usar:
1. Acesse o link acima
2. Clique em "Começar Importação"
3. Selecione seu arquivo Excel (.xlsx)
4. Escolha a aba desejada (ex: "2026")
5. Clique em "Importar Dados"
6. Acompanhe o progresso
7. Verifique o resumo final

Requisitos:
- Arquivo Excel (.xlsx) com no máximo 10MB
- Navegador moderno (Chrome, Firefox, Edge)
- Conexão com a rede interna

Dúvidas?
Consulte a documentação: [link para README.md]

Obrigado!
```

---

## Troubleshooting

### ❌ Erro: "npm: command not found"

**Solução:** Node.js não está instalado
```bash
# Instale Node.js
# Windows: https://nodejs.org/
# Linux: curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt-get install -y nodejs
```

---

### ❌ Erro: "pnpm: command not found"

**Solução:** pnpm não está instalado
```bash
npm install -g pnpm
```

---

### ❌ Erro: "Cannot find module 'xlsx'"

**Solução:** Dependências não foram instaladas
```bash
pnpm install
```

---

### ❌ Erro: "Port 3000 already in use"

**Solução:** Outra aplicação está usando a porta 3000

**Windows:**
```powershell
# Encontre o processo
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess

# Mate o processo
Stop-Process -Id <PID> -Force
```

**Linux:**
```bash
# Encontre o processo
lsof -i :3000

# Mate o processo
kill -9 <PID>
```

**Ou mude a porta:**
```bash
# Edite .env.local
PORT=3001

# Inicie novamente
pnpm start
```

---

### ❌ Erro: "Cannot connect to SQL Server"

**Solução:** Verifique as credenciais

1. Abra SQL Server Management Studio
2. Tente conectar manualmente com:
   - Server: `10.92.0.100`
   - User: `Sankhya`
   - Password: `12fae23`

3. Se conectar, o problema é nas variáveis de ambiente
4. Verifique `.env.local` ou `.env.production.local`

---

### ❌ Erro: "Firewall bloqueando conexão"

**Solução:** Libere a porta 3000

**Windows:**
1. Abra "Windows Defender Firewall"
2. Clique em "Inbound Rules"
3. Clique em "New Rule"
4. Selecione "Port"
5. Selecione "TCP"
6. Digite porta `3000`
7. Permita a conexão

**Linux:**
```bash
sudo ufw allow 3000/tcp
```

---

## Resumo Rápido

| Tarefa | Comando |
|--------|---------|
| Instalar dependências | `pnpm install` |
| Iniciar desenvolvimento | `pnpm dev` |
| Build para produção | `pnpm build` |
| Iniciar produção | `pnpm start` |
| Rodar testes | `pnpm test` |
| Verificar erros | `pnpm check` |
| Formatar código | `pnpm format` |
| Salvar no GitHub | `git add . && git commit -m "msg" && git push` |

---

## 🎯 Próximas Etapas

1. **Baixe o código** (Opção 1 ou 2)
2. **Instale as ferramentas** (Node.js, pnpm, Git, VS Code)
3. **Configure o ambiente** (.env.local)
4. **Teste localmente** (`pnpm dev`)
5. **Publique para usuários** (Intranet ou Internet)
6. **Mantenha o código** (Faça mudanças e commit no GitHub)

---

**Precisa de ajuda?** Consulte os arquivos de documentação:
- `README.md` - Visão geral
- `DEPLOYMENT_GUIDE.md` - Deployment detalhado
- `DEVELOPMENT_GUIDE.md` - Desenvolvimento
- `GITHUB_SETUP.md` - GitHub

