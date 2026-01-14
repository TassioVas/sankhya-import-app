# Sankhya Budget Importer

Uma aplicação web moderna para importar dados orçamentários de planilhas Excel diretamente para o banco de dados SQL Server Sankhya.

## 🚀 Características

- **Upload de Arquivo Simples**: Selecione arquivos Excel (.xlsx) com validação automática de formato e tamanho
- **Seleção de Aba**: Escolha qual aba da planilha deseja importar
- **Validação Automática**: Dados são validados automaticamente (empresa, conta contábil, valores)
- **Feedback em Tempo Real**: Acompanhe o progresso da importação com contador de registros
- **Tratamento de Erros**: Logs detalhados para troubleshooting de falhas
- **Interface Responsiva**: Design moderno e intuitivo que funciona em qualquer dispositivo
- **Segurança**: Validação de dados no backend, sem exposição de credenciais

## 📋 Requisitos

- **Node.js** 22.x ou superior
- **pnpm** 10.x ou superior
- **SQL Server** 2019 ou superior com banco SANKHYA_PROD
- **Navegador moderno** (Chrome, Firefox, Edge, Safari)

## 🔧 Instalação Rápida

### Linux/Ubuntu

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/sankhya-import-app.git
cd sankhya-import-app

# Execute o script de setup
chmod +x setup.sh
./setup.sh
```

### Windows

```powershell
# Clone o repositório
git clone https://github.com/seu-usuario/sankhya-import-app.git
cd sankhya-import-app

# Execute o script de setup
setup.bat
```

### Manual

```bash
# Instale dependências
pnpm install

# Configure variáveis de ambiente
cat > .env.production.local << EOF
SQLSERVER_HOST=10.92.0.100
SQLSERVER_PORT=1433
SQLSERVER_USER=Sankhya
SQLSERVER_PASSWORD=12fae23
SQLSERVER_DATABASE=SANKHYA_PROD
NODE_ENV=production
PORT=3000
EOF

# Build
pnpm build

# Inicie
pnpm start
```

## 🎯 Uso

1. **Abra a aplicação** no navegador:
   ```
   http://localhost:3000
   ```

2. **Selecione um arquivo Excel** (.xlsx) com sua planilha orçamentária

3. **Escolha a aba** que deseja importar (ex: "2026")

4. **Clique em "Importar Dados"** e acompanhe o progresso

5. **Verifique o resumo** com o número de registros inseridos

## 📊 Formato da Planilha

A aplicação espera uma planilha com a seguinte estrutura:

| Coluna | Campo | Descrição |
|--------|-------|-----------|
| 3 | EMPRESA | Código da empresa (CODEMP) |
| 4 | CONTA CONTÁBIL | Código da conta (CODCTACTB) |
| 21-32 | JAN-DEZ | Valores mensais para cada mês |

**Observações importantes:**
- As linhas 1-3 são ignoradas (cabeçalho)
- O processamento começa na linha 4
- Linhas com EMPRESA = 0 são ignoradas
- Linhas com CONTA CONTÁBIL vazia são ignoradas
- Valores mensais iguais a 0 não são inseridos

## 🗄️ Campos Inseridos em TCBMET

| Campo | Origem | Descrição |
|-------|--------|-----------|
| CODEMP | Coluna 3 | Código da empresa |
| CODCTACTB | Coluna 4 | Código da conta contábil |
| CODPROJ | Fixo | Sempre 0 |
| CODCENCUS | Fixo | Sempre 0 |
| NUPERIODOCTB | Fixo | Sempre 0 |
| DTREF | Automático | Data do mês/2026 |
| PREVISTO | Coluna 21-32 | Valor da célula |
| REALIZADO | Fixo | Sempre 0 |
| DHALTER | Automático | Timestamp atual |
| RECDESP | Automático | 1 se conta inicia com 3, -1 caso contrário |

## 🛠️ Desenvolvimento

### Estrutura do Projeto

```
sankhya-import-app/
├── client/              # Frontend React
├── server/              # Backend Express + tRPC
├── drizzle/             # Schema do banco
├── DEPLOYMENT_GUIDE.md  # Guia de deployment
├── DEVELOPMENT_GUIDE.md # Guia de desenvolvimento
└── README.md            # Este arquivo
```

### Comandos Úteis

```bash
# Desenvolvimento
pnpm dev              # Inicia em modo watch

# Build
pnpm build            # Build para produção
pnpm check            # Verifica tipos TypeScript

# Testes
pnpm test             # Roda testes com Vitest
pnpm test --watch     # Modo watch

# Formatação
pnpm format           # Formata código com Prettier
```

### Rodando Testes

```bash
# Todos os testes
pnpm test

# Teste específico
pnpm test -- excelProcessor.test.ts

# Modo watch
pnpm test --watch
```

## 🚀 Deployment em Intranet

Para publicar a aplicação em uma rede interna (sem acesso à internet):

1. **Prepare um servidor Node.js** na rede interna
2. **Clone o repositório** no servidor
3. **Execute o script de setup** (`setup.sh` ou `setup.bat`)
4. **Configure o firewall** para liberar a porta 3000
5. **Acesse via navegador** em `http://192.168.x.x:3000`

Veja `DEPLOYMENT_GUIDE.md` para instruções detalhadas.

## 📝 Logs e Troubleshooting

### Verificar Logs

```bash
# Logs em desenvolvimento
pnpm dev

# Logs em produção
pnpm start
```

### Problemas Comuns

**Erro: "Não consigo acessar a aplicação"**
```bash
# Verifique se o servidor está rodando
ps aux | grep "pnpm start"

# Teste a conexão
curl http://localhost:3000
```

**Erro: "Erro de conexão com SQL Server"**
```bash
# Verifique as variáveis de ambiente
cat .env.production.local

# Teste a conectividade
telnet 10.92.0.100 1433
```

**Erro: "Porta 3000 já está em uso"**
```bash
# Mude a porta em .env.production.local
PORT=3001
```

## 🔐 Segurança

- **Validação de Dados**: Todos os dados são validados no backend
- **Credenciais Seguras**: Nunca exponha credenciais de banco de dados no código
- **Limite de Arquivo**: Máximo 10MB por arquivo
- **Validação de Tipo**: Apenas arquivos .xlsx são aceitos

## 📚 Documentação Adicional

- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Guia completo de deployment
- **[DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md)** - Guia de desenvolvimento e manutenção

## 🤝 Suporte

Para dúvidas ou problemas:

1. Consulte a documentação em `DEPLOYMENT_GUIDE.md` ou `DEVELOPMENT_GUIDE.md`
2. Verifique os logs da aplicação
3. Teste a conectividade com o SQL Server

## 📄 Licença

Este projeto é propriedade da sua organização.

## 🎉 Começando

```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/sankhya-import-app.git
cd sankhya-import-app

# 2. Execute o setup
./setup.sh  # Linux/Mac
# ou
setup.bat   # Windows

# 3. Inicie a aplicação
pnpm start

# 4. Abra no navegador
# http://localhost:3000
```

---

**Versão:** 1.0.0  
**Última atualização:** Janeiro 2026
