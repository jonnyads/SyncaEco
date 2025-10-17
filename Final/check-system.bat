@echo off
color 0A
title SyncaEco - Verificar Sistema

echo.
echo  ======================================================
echo    SyncaEco - Verificação do Sistema
echo  ======================================================
echo.

echo [*] Verificando dependências...

REM Verificar Python
python --version >nul 2>&1
if errorlevel 1 (
    echo    [X] Python não encontrado!
) else (
    echo    [OK] Python encontrado
)

REM Verificar Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo    [X] Node.js não encontrado!
) else (
    echo    [OK] Node.js encontrado
)

REM Verificar ambiente virtual
if not exist "venv\Scripts\activate.bat" (
    echo    [X] Ambiente virtual não encontrado!
) else (
    echo    [OK] Ambiente virtual encontrado
)

REM Verificar dependências do frontend
if not exist "frontend\node_modules" (
    echo    [X] Dependências do frontend não encontradas!
) else (
    echo    [OK] Dependências do frontend encontradas
)

REM Verificar banco de dados
if not exist "backend\ecomanager.db" (
    echo    [X] Banco de dados não encontrado!
) else (
    echo    [OK] Banco de dados encontrado
)

echo.
echo [*] Testando conexão com backend...

REM Ativar ambiente virtual e testar backend
call venv\Scripts\activate.bat
python -c "from backend.app.main import app; print('Backend OK')" 2>nul
if errorlevel 1 (
    echo    [X] Erro no backend!
) else (
    echo    [OK] Backend funcionando
)

echo.
echo  ======================================================
echo    VERIFICAÇÃO CONCLUÍDA
echo  ======================================================
echo.
pause
