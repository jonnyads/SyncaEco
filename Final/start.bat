@echo off
color 0A
title SyncaEco - Iniciar Sistema

echo.
echo  ======================================================
echo    SyncaEco - Sistema de Gestão Ambiental
echo    Iniciando Sistema...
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

echo [*] Iniciando backend na porta 8000...
start "SyncaEco Backend" cmd /k "call venv\Scripts\activate.bat && cd backend && python -m uvicorn app.main:app --reload --port 8000"

echo [*] Aguardando backend inicializar...
timeout /t 5 /nobreak >nul

echo [*] Iniciando frontend na porta 3000...
start "SyncaEco Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo  ======================================================
echo    SISTEMA INICIADO COM SUCESSO!
echo  ======================================================
echo.
echo    Backend: http://localhost:8000
echo    Frontend: http://localhost:3000
echo    API Docs: http://localhost:8000/docs
echo.
echo    Para parar o sistema, feche as janelas do terminal
echo    ou pressione Ctrl+C em cada uma.
echo.
echo  ======================================================
echo.
pause
