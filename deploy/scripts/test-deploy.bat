@echo off
color 0A
title SyncaEco - Teste de Deploy Local

echo.
echo  ======================================================
echo    SyncaEco - Teste de Deploy Local
echo  ======================================================
echo.

echo [*] Testando configuração do Docker Compose...
docker-compose config >nul 2>&1
if errorlevel 1 (
    echo    [X] Erro na configuração do Docker Compose!
    echo    [*] Verifique o arquivo docker-compose.yml
    pause
    exit /b 1
) else (
    echo    [OK] Configuração válida
)

echo.
echo [*] Parando containers existentes...
docker-compose down >nul 2>&1

echo.
echo [*] Construindo imagens (isso pode demorar alguns minutos)...
docker-compose build --no-cache

if errorlevel 1 (
    echo    [X] Erro ao construir imagens!
    echo    [*] Verifique os Dockerfiles
    pause
    exit /b 1
) else (
    echo    [OK] Imagens construídas com sucesso
)

echo.
echo [*] Iniciando apenas o banco de dados para teste...
docker-compose up -d database

echo.
echo [*] Aguardando banco de dados iniciar...
timeout /t 10 /nobreak >nul

echo.
echo [*] Testando conexão com banco de dados...
docker-compose exec database pg_isready -U ecomanager >nul 2>&1
if errorlevel 1 (
    echo    [X] Banco de dados não está respondendo!
    echo    [*] Verifique os logs: docker-compose logs database
) else (
    echo    [OK] Banco de dados está funcionando
)

echo.
echo [*] Parando serviços de teste...
docker-compose down

echo.
echo  ======================================================
echo    TESTE CONCLUÍDO!
echo  ======================================================
echo.
echo    Se não houve erros, o sistema está pronto para deploy!
echo.
echo    Para fazer o deploy completo, execute:
echo    - Windows: deploy-production.bat
echo    - Linux/macOS: ./deploy-production.sh
echo.
echo    Ou manualmente:
echo    docker-compose up -d
echo.
echo  ======================================================
echo.
pause
