@echo off
color 0A
title SyncaEco - Iniciar Sistema Completo

echo.
echo  ======================================================
echo    SyncaEco - Sistema de Gestão Ambiental
echo    Iniciando Sistema Completo...
echo  ======================================================
echo.

REM Verificar se o ambiente virtual existe
if not exist "venv\Scripts\activate.bat" (
    echo    [X] Ambiente virtual não encontrado!
    echo    [*] Execute primeiro: install.bat
    echo.
    pause
    exit /b 1
)

REM Verificar se as dependências do frontend existem
if not exist "frontend\node_modules" (
    echo    [X] Dependências do frontend não encontradas!
    echo    [*] Execute primeiro: install.bat
    echo.
    pause
    exit /b 1
)

echo [*] Ativando ambiente virtual...
call venv\Scripts\activate.bat

echo [*] Verificando banco de dados...
if not exist "backend\ecomanager.db" (
    echo    [*] Banco de dados não encontrado, inicializando...
    python backend\migrate_db.py
    if errorlevel 1 (
        echo    [X] Erro ao inicializar banco de dados!
        pause
        exit /b 1
    )
    echo    [OK] Banco de dados inicializado
)

echo [*] Iniciando backend na porta 8000...
start "SyncaEco Backend" cmd /k "call venv\Scripts\activate.bat && cd backend && python -m uvicorn app.main:app --reload --port 8000"

echo [*] Aguardando backend inicializar...
timeout /t 8 /nobreak >nul

echo [*] Testando conexão com backend...
curl -s http://localhost:8000/health >nul 2>&1
if errorlevel 1 (
    echo    [*] Backend ainda inicializando, aguardando...
    timeout /t 5 /nobreak >nul
)

echo [*] Iniciando frontend na porta 3000...
start "SyncaEco Frontend" cmd /k "cd frontend && npm run dev"

echo [*] Aguardando frontend inicializar...
timeout /t 5 /nobreak >nul

echo.
echo  ======================================================
echo    SISTEMA INICIADO COM SUCESSO!
echo  ======================================================
echo.
echo    Backend: http://localhost:8000
echo    Frontend: http://localhost:3000
echo    API Docs: http://localhost:8000/docs
echo.
echo    Credenciais padrão:
echo    Usuário: admin
echo    Senha: admin123
echo.
echo    Para parar o sistema, feche as janelas do terminal
echo    ou pressione Ctrl+C em cada uma.
echo.
echo  ======================================================
echo.
pause