# Guia de Deployment - Sankhya Budget Importer

## 1. Acessando o Código do Projeto

### Opção A: Download Direto via GitHub (Recomendado)

Se você já criou um repositório GitHub para este projeto:

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/sankhya-import-app.git
cd sankhya-import-app

# Instale as dependências
pnpm install

# Configure as variáveis de ambiente
# Crie um arquivo .env.local com:
# SQLSERVER_HOST=10.92.0.100
# SQLSERVER_PORT=1433
# SQLSERVER_USER=Sankhya
# SQLSERVER_PASSWORD=12fae23
# SQLSERVER_DATABASE=SANKHYA_PROD
```

### Opção B: Exportar do Manus Management UI

1. Acesse o **Management UI** do seu projeto Manus
2. Vá para a aba **Code**
3. Clique em **Download all files**
4. Extraia o arquivo ZIP em seu servidor local
5. Siga os passos de instalação acima

### Opção C: Usar Git Diretamente no Servidor

Se você tem acesso SSH ao servidor:

```bash
# No seu servidor local/intranet
ssh usuario@seu-servidor-interno

# Clone o repositório
git clone https://github.com/seu-usuario/sankhya-import-app.git
cd sankhya-import-app

# Instale as dependências
pnpm install

# Configure variáveis de ambiente
nano .env.local
```

---

## 2. Publicando em Intranet (Rede Interna)

### Arquitetura Recomendada

```
┌─────────────────────────────────────────────────────────────┐
│                    Rede Interna (Intranet)                  │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────┐         ┌──────────────────────┐  │
│  │  Servidor Node.js    │         │  SQL Server          │  │
│  │  (Aplicação)         │◄────────│  (Banco de Dados)    │  │
│  │  IP: 192.168.x.x     │         │  IP: 10.92.0.100     │  │
│  │  Porta: 3000         │         │  Porta: 1433         │  │
│  └──────────────────────┘         └──────────────────────┘  │
│           ▲                                                   │
│           │ (acesso via navegador interno)                   │
│           │                                                   │
│  ┌────────┴──────────────────────────────────────────────┐  │
│  │  Computadores dos Usuários na Rede Interna           │  │
│  │  (Firefox, Chrome, Edge, etc.)                        │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### Passo 1: Preparar o Servidor Node.js

Você pode usar qualquer máquina na rede interna como servidor (Windows, Linux, ou Mac).

#### No Linux/Ubuntu:

```bash
# Instale Node.js (se não tiver)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instale pnpm
npm install -g pnpm

# Clone o projeto
git clone https://github.com/seu-usuario/sankhya-import-app.git
cd sankhya-import-app

# Instale dependências
pnpm install

# Configure variáveis de ambiente
cat > .env.production.local << EOF
# SQL Server Connection
SQLSERVER_HOST=10.92.0.100
SQLSERVER_PORT=1433
SQLSERVER_USER=Sankhya
SQLSERVER_PASSWORD=12fae23
SQLSERVER_DATABASE=SANKHYA_PROD

# Node Environment
NODE_ENV=production
PORT=3000

# Opcional: Defina o IP da máquina local
# VITE_API_URL=http://192.168.x.x:3000
EOF

# Build da aplicação
pnpm build

# Inicie o servidor
pnpm start
```

#### No Windows:

```powershell
# Instale Node.js (baixe de https://nodejs.org/)
# Instale pnpm
npm install -g pnpm

# Clone o projeto
git clone https://github.com/seu-usuario/sankhya-import-app.git
cd sankhya-import-app

# Instale dependências
pnpm install

# Configure variáveis de ambiente (crie arquivo .env.production.local)
# Use o Bloco de Notas ou PowerShell:
@"
SQLSERVER_HOST=10.92.0.100
SQLSERVER_PORT=1433
SQLSERVER_USER=Sankhya
SQLSERVER_PASSWORD=12fae23
SQLSERVER_DATABASE=SANKHYA_PROD
NODE_ENV=production
PORT=3000
"@ | Out-File -Encoding UTF8 .env.production.local

# Build da aplicação
pnpm build

# Inicie o servidor
pnpm start
```

### Passo 2: Configurar Firewall (Se Necessário)

Se o firewall está bloqueando a porta 3000, você precisa liberar:

#### No Linux:
```bash
sudo ufw allow 3000/tcp
```

#### No Windows:
1. Abra **Windows Defender Firewall** → **Inbound Rules**
2. Clique em **New Rule**
3. Selecione **Port** → **TCP** → **3000**
4. Permita a conexão

### Passo 3: Acessar a Aplicação

Os usuários na rede interna podem acessar a aplicação em:

```
http://192.168.x.x:3000
```

Substitua `192.168.x.x` pelo IP real do servidor onde você está rodando a aplicação.

**Exemplo:**
```
http://192.168.1.50:3000
```

---

## 3. Manter a Aplicação Rodando (Produção)

### Opção A: PM2 (Recomendado para Linux)

```bash
# Instale PM2 globalmente
npm install -g pm2

# Inicie a aplicação com PM2
pm2 start pnpm --name "sankhya-importer" -- start

# Configure para iniciar automaticamente
pm2 startup
pm2 save

# Monitore a aplicação
pm2 monit
```

### Opção B: Serviço do Windows

Crie um arquivo `start-app.bat`:

```batch
@echo off
cd C:\caminho\para\sankhya-import-app
pnpm start
```

Depois use **NSSM** (Non-Sucking Service Manager) para criar um serviço Windows:

```powershell
# Baixe NSSM de https://nssm.cc/download
# Extraia e execute:
nssm install SankhyaImporter "C:\caminho\para\start-app.bat"
nssm start SankhyaImporter
```

### Opção C: Docker (Para Qualquer Sistema)

Crie um `Dockerfile`:

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .

RUN pnpm build

EXPOSE 3000

CMD ["pnpm", "start"]
```

Build e execute:

```bash
docker build -t sankhya-importer .
docker run -d \
  -p 3000:3000 \
  -e SQLSERVER_HOST=10.92.0.100 \
  -e SQLSERVER_PORT=1433 \
  -e SQLSERVER_USER=Sankhya \
  -e SQLSERVER_PASSWORD=12fae23 \
  -e SQLSERVER_DATABASE=SANKHYA_PROD \
  --name sankhya-importer \
  sankhya-importer
```

---

## 4. Configurar DNS Interno (Opcional)

Para acessar com um nome amigável em vez de IP:

```
http://sankhya-importer.local
```

### No Linux (com Avahi/mDNS):

```bash
sudo apt-get install avahi-daemon
# O servidor será automaticamente descoberto como sankhya-importer.local
```

### No Windows (com Bonjour):

1. Instale **Bonjour Print Services** (vem com iTunes)
2. Configure o hostname do servidor
3. Acesse via `http://nome-servidor.local`

---

## 5. Troubleshooting

### Problema: "Não consigo acessar a aplicação"

```bash
# Verifique se o servidor está rodando
ps aux | grep "pnpm start"

# Verifique se a porta 3000 está aberta
netstat -an | grep 3000

# Teste a conexão localmente
curl http://localhost:3000

# Teste de outro computador na rede
curl http://192.168.x.x:3000
```

### Problema: "Erro de conexão com SQL Server"

```bash
# Verifique as variáveis de ambiente
cat .env.production.local

# Teste a conectividade com o servidor SQL
# No Linux:
telnet 10.92.0.100 1433

# No Windows PowerShell:
Test-NetConnection -ComputerName 10.92.0.100 -Port 1433
```

### Problema: "Porta 3000 já está em uso"

```bash
# Mude a porta no .env.production.local
PORT=3001

# Ou mate o processo usando a porta
# No Linux:
lsof -i :3000
kill -9 <PID>

# No Windows PowerShell:
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

---

## 6. Manutenção e Atualizações

### Atualizar o código

```bash
cd /caminho/para/sankhya-import-app

# Puxe as últimas mudanças
git pull origin main

# Reinstale dependências (se houver mudanças)
pnpm install

# Rebuild
pnpm build

# Reinicie o servidor (se usando PM2)
pm2 restart sankhya-importer

# Ou manualmente
pnpm start
```

### Backup do banco de dados

```bash
# Faça backup regularmente do SQL Server
# Consulte a documentação do Sankhya para procedimentos de backup
```

---

## Resumo Rápido

| Tarefa | Comando |
|--------|---------|
| Clonar projeto | `git clone https://github.com/seu-usuario/sankhya-import-app.git` |
| Instalar dependências | `pnpm install` |
| Build | `pnpm build` |
| Iniciar em desenvolvimento | `pnpm dev` |
| Iniciar em produção | `pnpm start` |
| Rodar testes | `pnpm test` |
| Acessar aplicação | `http://192.168.x.x:3000` |

---

**Precisa de ajuda?** Consulte a documentação oficial:
- Node.js: https://nodejs.org/
- pnpm: https://pnpm.io/
- PM2: https://pm2.keymetrics.io/
- Docker: https://www.docker.com/
