# Publicando o Projeto no GitHub

Este guia mostra como publicar o projeto Sankhya Budget Importer no GitHub para controle de versão e facilitar o acesso ao código.

## Pré-requisitos

- Conta GitHub (crie em https://github.com/signup)
- Git instalado no seu computador (https://git-scm.com/download)
- GitHub CLI (opcional, mas recomendado): https://cli.github.com/

## Opção 1: Usando GitHub CLI (Recomendado)

### Passo 1: Fazer Login no GitHub CLI

```bash
gh auth login
```

Siga as instruções na tela para autenticar com sua conta GitHub.

### Passo 2: Criar Repositório

```bash
cd /caminho/para/sankhya-import-app

# Criar repositório privado
gh repo create sankhya-import-app --private --source=. --remote=origin --push
```

**Ou, se preferir repositório público:**

```bash
gh repo create sankhya-import-app --public --source=. --remote=origin --push
```

Pronto! Seu código está no GitHub.

---

## Opção 2: Usando GitHub Web Interface (Sem CLI)

### Passo 1: Criar Repositório no GitHub

1. Acesse https://github.com/new
2. Preencha os dados:
   - **Repository name**: `sankhya-import-app`
   - **Description**: `Ferramenta de importação de orçamentos para Sankhya`
   - **Privacy**: Selecione "Private" (recomendado) ou "Public"
3. Clique em **Create repository**

### Passo 2: Fazer Push do Código Local

Na sua máquina, execute:

```bash
cd /caminho/para/sankhya-import-app

# Inicialize o git (se ainda não estiver inicializado)
git init

# Adicione o repositório remoto
git remote add origin https://github.com/seu-usuario/sankhya-import-app.git

# Adicione todos os arquivos
git add .

# Faça o primeiro commit
git commit -m "Initial commit: Sankhya Budget Importer"

# Faça push para o GitHub
git branch -M main
git push -u origin main
```

---

## Passo 3: Verificar no GitHub

1. Acesse https://github.com/seu-usuario/sankhya-import-app
2. Você deve ver todos os arquivos do projeto

---

## Próximas Vezes (Atualizando o Código)

Sempre que fizer mudanças no código:

```bash
cd /caminho/para/sankhya-import-app

# Veja as mudanças
git status

# Adicione as mudanças
git add .

# Faça um commit com mensagem descritiva
git commit -m "Descrição das mudanças"

# Faça push para o GitHub
git push origin main
```

---

## Clonando em Outro Computador

Depois que o código estiver no GitHub, você pode clonar em qualquer máquina:

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/sankhya-import-app.git
cd sankhya-import-app

# Execute o setup
./setup.sh  # Linux/Mac
# ou
setup.bat   # Windows

# Inicie a aplicação
pnpm start
```

---

## Configurações Recomendadas no GitHub

### 1. Adicionar .gitignore

O arquivo `.gitignore` já está no projeto e evita que arquivos sensíveis sejam enviados para o GitHub.

**Arquivos que NÃO serão enviados:**
- `node_modules/`
- `.env.local` (credenciais)
- `.env.production.local` (credenciais)
- `dist/` (build)
- `logs/` (logs)

### 2. Proteger a Branch Main

1. Vá para **Settings** → **Branches**
2. Clique em **Add rule**
3. Selecione "main"
4. Marque:
   - ✅ Require pull request reviews before merging
   - ✅ Require status checks to pass before merging

### 3. Adicionar Colaboradores

1. Vá para **Settings** → **Collaborators**
2. Clique em **Add people**
3. Digite o nome de usuário GitHub do colaborador

---

## Boas Práticas

### Mensagens de Commit

Use mensagens descritivas:

```bash
# ✅ Bom
git commit -m "Adicionar validação de duplicatas em TCBMET"
git commit -m "Corrigir erro de conexão com SQL Server"
git commit -m "Implementar histórico de importações"

# ❌ Ruim
git commit -m "fix"
git commit -m "update"
git commit -m "changes"
```

### Branches para Desenvolvimento

Para mudanças maiores, crie uma branch separada:

```bash
# Crie uma nova branch
git checkout -b feature/nova-funcionalidade

# Faça suas mudanças e commits
git add .
git commit -m "Implementar nova funcionalidade"

# Faça push da branch
git push origin feature/nova-funcionalidade

# No GitHub, crie um Pull Request (PR) para revisar antes de fazer merge
```

### Tags para Versões

Marque versões importantes:

```bash
# Crie uma tag
git tag -a v1.0.0 -m "Release version 1.0.0"

# Faça push da tag
git push origin v1.0.0
```

---

## Troubleshooting

### Erro: "Permission denied (publickey)"

Você precisa configurar SSH:

```bash
# Gere uma chave SSH
ssh-keygen -t ed25519 -C "seu-email@example.com"

# Adicione a chave ao seu agente SSH
ssh-add ~/.ssh/id_ed25519

# Copie a chave pública
cat ~/.ssh/id_ed25519.pub

# Vá para https://github.com/settings/keys
# Clique em "New SSH key"
# Cole a chave pública
```

Depois, use a URL SSH em vez de HTTPS:

```bash
git remote set-url origin git@github.com:seu-usuario/sankhya-import-app.git
```

### Erro: "fatal: not a git repository"

Você precisa inicializar o git:

```bash
cd /caminho/para/sankhya-import-app
git init
```

### Erro: "Your branch is ahead of 'origin/main' by X commits"

Faça push das mudanças:

```bash
git push origin main
```

---

## Recursos Úteis

- [GitHub Docs](https://docs.github.com/)
- [Git Cheat Sheet](https://github.github.com/training-kit/downloads/github-git-cheat-sheet.pdf)
- [GitHub CLI Docs](https://cli.github.com/manual/)

---

**Pronto!** Seu projeto está no GitHub e pronto para ser clonado em qualquer máquina.
