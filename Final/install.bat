@echo off
color 0A
title SyncaEco - Instalação Completa

echo.
echo  ======================================================
echo    SyncaEco - Sistema de Gestão Ambiental
echo    Instalação Completa
echo  ======================================================
echo.

echo [*] Iniciando instalação do SyncaEco...
echo.

REM Verificar se Python está instalado
python --version >nul 2>&1
if errorlevel 1 (
    echo    [X] Python não encontrado!
    echo    [*] Por favor, instale o Python 3.11+ primeiro
    echo    [*] Download: https://www.python.org/downloads/
    echo.
    pause
    exit /b 1
)

REM Verificar se Node.js está instalado
node --version >nul 2>&1
if errorlevel 1 (
    echo    [X] Node.js não encontrado!
    echo    [*] Por favor, instale o Node.js primeiro
    echo    [*] Download: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo    [OK] Python e Node.js encontrados
echo.

REM Criar ambiente virtual Python
echo [*] Criando ambiente virtual Python...
python -m venv venv
if errorlevel 1 (
    echo    [X] Erro ao criar ambiente virtual!
    pause
    exit /b 1
)

echo    [OK] Ambiente virtual criado
echo.

REM Ativar ambiente virtual e instalar dependências Python
echo [*] Instalando dependências Python...
call venv\Scripts\activate.bat
pip install --upgrade pip
pip install -r backend\requirements.txt
if errorlevel 1 (
    echo    [X] Erro ao instalar dependências Python!
    pause
    exit /b 1
)

echo    [OK] Dependências Python instaladas
echo.

REM Instalar dependências Node.js
echo [*] Instalando dependências Node.js...
cd frontend
npm install
if errorlevel 1 (
    echo    [X] Erro ao instalar dependências Node.js!
    pause
    exit /b 1
)

cd ..
echo    [OK] Dependências Node.js instaladas
echo.

REM Inicializar banco de dados
echo [*] Inicializando banco de dados...
call venv\Scripts\activate.bat
python backend\migrate_db.py
if errorlevel 1 (
    echo    [X] Erro ao inicializar banco de dados!
    pause
    exit /b 1
)

echo    [OK] Banco de dados inicializado
echo.

echo  ======================================================
echo    INSTALAÇÃO CONCLUÍDA COM SUCESSO!
echo  ======================================================
echo.
echo    Para iniciar o sistema:
echo    1. Execute: start.bat
echo    2. Ou execute: start-completo.bat
echo.
echo    Para desenvolvimento:
echo    1. Backend: cd backend ^&^& venv\Scripts\activate.bat ^&^& python -m uvicorn app.main:app --reload
echo    2. Frontend: cd frontend ^&^& npm run dev
echo.
echo  ======================================================
echo.
pause
