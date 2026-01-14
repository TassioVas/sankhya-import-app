@echo off
REM Sankhya Budget Importer - Setup Script para Windows
REM Este script automatiza a instalação em um servidor Windows

setlocal enabledelayedexpansion

echo ==========================================
echo Sankhya Budget Importer - Setup
echo ==========================================
echo.

REM Verificar se Node.js está instalado
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Erro: Node.js nao encontrado
    echo Baixe e instale em: https://nodejs.org/
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo OK Node.js instalado: !NODE_VERSION!
)

REM Verificar se pnpm está instalado
where pnpm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Instalando pnpm...
    call npm install -g pnpm
    echo OK pnpm instalado
) else (
    for /f "tokens=*" %%i in ('pnpm --version') do set PNPM_VERSION=%%i
    echo OK pnpm ja instalado: !PNPM_VERSION!
)

echo.
echo Instalando dependencias do projeto...
call pnpm install

echo.
echo ==========================================
echo Configuracao de Variaveis de Ambiente
echo ==========================================
echo.

REM Criar arquivo .env.production.local se não existir
if not exist .env.production.local (
    echo Criando arquivo .env.production.local...
    
    set /p SQLSERVER_HOST="Endereco IP do SQL Server [10.92.0.100]: "
    if "!SQLSERVER_HOST!"=="" set SQLSERVER_HOST=10.92.0.100
    
    set /p SQLSERVER_PORT="Porta do SQL Server [1433]: "
    if "!SQLSERVER_PORT!"=="" set SQLSERVER_PORT=1433
    
    set /p SQLSERVER_USER="Usuario do SQL Server [Sankhya]: "
    if "!SQLSERVER_USER!"=="" set SQLSERVER_USER=Sankhya
    
    set /p SQLSERVER_PASSWORD="Senha do SQL Server: "
    
    set /p SQLSERVER_DATABASE="Nome do banco de dados [SANKHYA_PROD]: "
    if "!SQLSERVER_DATABASE!"=="" set SQLSERVER_DATABASE=SANKHYA_PROD
    
    set /p PORT="Porta da aplicacao [3000]: "
    if "!PORT!"=="" set PORT=3000
    
    (
        echo # SQL Server Configuration
        echo SQLSERVER_HOST=!SQLSERVER_HOST!
        echo SQLSERVER_PORT=!SQLSERVER_PORT!
        echo SQLSERVER_USER=!SQLSERVER_USER!
        echo SQLSERVER_PASSWORD=!SQLSERVER_PASSWORD!
        echo SQLSERVER_DATABASE=!SQLSERVER_DATABASE!
        echo.
        echo # Application Configuration
        echo NODE_ENV=production
        echo PORT=!PORT!
    ) > .env.production.local
    
    echo OK Arquivo .env.production.local criado
) else (
    echo OK Arquivo .env.production.local ja existe
)

echo.
echo Building aplicacao...
call pnpm build

echo.
echo ==========================================
echo OK Setup Concluido!
echo ==========================================
echo.
echo Para iniciar a aplicacao, execute:
echo   pnpm start
echo.
echo A aplicacao estara disponivel em:
echo   http://localhost:3000
echo.
echo Para manter a aplicacao rodando em background, use:
echo   Instale NSSM: https://nssm.cc/download
echo   nssm install SankhyaImporter "C:\caminho\para\pnpm.cmd start"
echo.
pause
