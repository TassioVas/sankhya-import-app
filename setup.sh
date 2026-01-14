#!/bin/bash

# Sankhya Budget Importer - Setup Script
# Este script automatiza a instalação em um servidor Linux

set -e

echo "=========================================="
echo "Sankhya Budget Importer - Setup"
echo "=========================================="
echo ""

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Instalando..."
    curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
    sudo apt-get install -y nodejs
    echo "✅ Node.js instalado"
else
    echo "✅ Node.js já instalado: $(node --version)"
fi

# Verificar se pnpm está instalado
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm não encontrado. Instalando..."
    npm install -g pnpm
    echo "✅ pnpm instalado"
else
    echo "✅ pnpm já instalado: $(pnpm --version)"
fi

echo ""
echo "Instalando dependências do projeto..."
pnpm install

echo ""
echo "=========================================="
echo "Configuração de Variáveis de Ambiente"
echo "=========================================="
echo ""

# Criar arquivo .env.production.local se não existir
if [ ! -f .env.production.local ]; then
    echo "Criando arquivo .env.production.local..."
    
    read -p "Endereço IP do SQL Server [10.92.0.100]: " SQLSERVER_HOST
    SQLSERVER_HOST=${SQLSERVER_HOST:-10.92.0.100}
    
    read -p "Porta do SQL Server [1433]: " SQLSERVER_PORT
    SQLSERVER_PORT=${SQLSERVER_PORT:-1433}
    
    read -p "Usuário do SQL Server [Sankhya]: " SQLSERVER_USER
    SQLSERVER_USER=${SQLSERVER_USER:-Sankhya}
    
    read -sp "Senha do SQL Server: " SQLSERVER_PASSWORD
    echo ""
    
    read -p "Nome do banco de dados [SANKHYA_PROD]: " SQLSERVER_DATABASE
    SQLSERVER_DATABASE=${SQLSERVER_DATABASE:-SANKHYA_PROD}
    
    read -p "Porta da aplicação [3000]: " PORT
    PORT=${PORT:-3000}
    
    cat > .env.production.local << ENVFILE
# SQL Server Configuration
SQLSERVER_HOST=$SQLSERVER_HOST
SQLSERVER_PORT=$SQLSERVER_PORT
SQLSERVER_USER=$SQLSERVER_USER
SQLSERVER_PASSWORD=$SQLSERVER_PASSWORD
SQLSERVER_DATABASE=$SQLSERVER_DATABASE

# Application Configuration
NODE_ENV=production
PORT=$PORT
ENVFILE
    
    echo "✅ Arquivo .env.production.local criado"
else
    echo "✅ Arquivo .env.production.local já existe"
fi

echo ""
echo "Building aplicação..."
pnpm build

echo ""
echo "=========================================="
echo "✅ Setup Concluído!"
echo "=========================================="
echo ""
echo "Para iniciar a aplicação, execute:"
echo "  pnpm start"
echo ""
echo "A aplicação estará disponível em:"
echo "  http://localhost:$(grep PORT .env.production.local | cut -d= -f2)"
echo ""
echo "Para manter a aplicação rodando em background, use:"
echo "  pm2 start pnpm --name 'sankhya-importer' -- start"
echo ""
