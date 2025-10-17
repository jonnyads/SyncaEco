@echo off
color 0A
title EcoManager - Teste de Conexão

echo.
echo  ======================================================
echo    EcoManager - Teste de Conexão Backend
echo  ======================================================
echo.

echo [*] Testando conexão com o backend...

REM Testar se o backend está rodando
curl -s http://localhost:8000/health
if errorlevel 1 (
    echo.
    echo    [X] Backend não está rodando na porta 8000!
    echo.
    echo    SOLUÇÕES:
    echo    1. Execute o script start-completo.bat
    echo    2. Ou execute check-backend.bat
    echo    3. Ou inicie manualmente:
    echo       cd backend
    echo       venv\Scripts\activate.bat
    echo       python -m uvicorn app.main:app --reload --port 8000
    echo.
) else (
    echo.
    echo    [OK] Backend está rodando!
    echo.
    echo    [*] Testando endpoint de órgãos ambientais...
    curl -s http://localhost:8000/api/environmental-agencies/
    if errorlevel 1 (
        echo.
        echo    [X] Endpoint de órgãos ambientais não está funcionando!
        echo    [*] Verifique se as migrações foram executadas.
        echo    [*] Execute migrate-database.bat
    ) else (
        echo.
        echo    [OK] Endpoint de órgãos ambientais funcionando!
    )
)

echo.
echo  ======================================================
echo    PRÓXIMOS PASSOS
echo  ======================================================
echo.
echo    Se o backend não estiver rodando:
echo    1. Execute: start-completo.bat
echo    2. Ou execute: check-backend.bat
echo.
echo    Se o backend estiver rodando mas com erro:
echo    1. Execute: migrate-database.bat
echo    2. Reinicie o backend
echo.
echo  ======================================================
echo.
pause
