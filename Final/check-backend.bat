@echo off
color 0A
title EcoManager - Verificar Backend

echo.
echo  ======================================================
echo    EcoManager - Verificacao do Backend
echo  ======================================================
echo.

echo [*] Verificando se o backend esta rodando na porta 8000...

REM Tentar fazer uma requisição para o backend
curl -s http://localhost:8000/health >nul 2>&1
if errorlevel 1 (
    echo    [X] Backend nao esta rodando!
    echo.
    echo    [*] Tentando iniciar o backend...
    echo.
    
    cd backend
    
    REM Verificar se o ambiente virtual existe
    if not exist "venv" (
        echo    [*] Criando ambiente virtual...
        python -m venv venv
    )
    
    echo    [*] Ativando ambiente virtual...
    call venv\Scripts\activate.bat
    
    echo    [*] Instalando dependencias...
    pip install fastapi uvicorn sqlalchemy pydantic pydantic-settings email-validator python-jose passlib python-multipart python-dotenv
    
    echo    [*] Executando migracoes do banco de dados...
    if exist "scripts\migration-protocols.sql" (
        sqlite3 ecomanager.db < ..\scripts\migration-protocols.sql
    )
    
    echo    [*] Iniciando servidor backend...
    echo.
    echo    ======================================================
    echo    BACKEND INICIANDO...
    echo    ======================================================
    echo.
    echo    Aguarde alguns segundos para o servidor inicializar...
    echo    Depois teste novamente o cadastro de orgaos ambientais.
    echo.
    
    python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
    
) else (
    echo    [OK] Backend esta rodando!
    echo.
    echo    [*] Testando endpoint de orgaos ambientais...
    curl -s http://localhost:8000/api/environmental-agencies/ >nul 2>&1
    if errorlevel 1 (
        echo    [X] Endpoint de orgaos ambientais nao esta funcionando!
        echo    [*] Verifique se as rotas estao configuradas corretamente.
    ) else (
        echo    [OK] Endpoint de orgaos ambientais funcionando!
    )
)

echo.
echo  ======================================================
echo    INFORMACOES IMPORTANTES
echo  ======================================================
echo.
echo    Backend: http://localhost:8000
echo    API Docs: http://localhost:8000/docs
echo    Health Check: http://localhost:8000/health
echo.
echo    Se o backend estiver rodando mas ainda houver erro:
echo    1. Verifique se nao ha conflito de porta
echo    2. Verifique se o banco de dados existe
echo    3. Execute as migracoes necessarias
echo.
echo  ======================================================
echo.
pause
