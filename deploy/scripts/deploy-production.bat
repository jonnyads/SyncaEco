@echo off
color 0A
title SyncaEco - Deploy de Produção

echo.
echo  ======================================================
echo    SyncaEco - Deploy de Produção
echo  ======================================================
echo.

echo [*] Verificando pré-requisitos...

REM Verificar se Docker está instalado
docker --version >nul 2>&1
if errorlevel 1 (
    echo    [X] Docker não está instalado!
    echo    [*] Instale o Docker Desktop: https://www.docker.com/products/docker-desktop
    echo.
    pause
    exit /b 1
) else (
    echo    [OK] Docker encontrado
)

REM Verificar se Docker Compose está disponível
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo    [X] Docker Compose não está disponível!
    echo    [*] Instale o Docker Compose
    echo.
    pause
    exit /b 1
) else (
    echo    [OK] Docker Compose encontrado
)

echo.
echo [*] Configurando ambiente de produção...

REM Verificar se arquivo .env.production existe
if not exist "env.production" (
    echo    [X] Arquivo env.production não encontrado!
    echo    [*] Copie o arquivo env.production e configure as variáveis
    echo.
    pause
    exit /b 1
) else (
    echo    [OK] Arquivo env.production encontrado
)

echo.
echo [*] Parando containers existentes...
docker-compose down

echo.
echo [*] Removendo imagens antigas...
docker-compose down --rmi all

echo.
echo [*] Construindo novas imagens...
docker-compose build --no-cache

echo.
echo [*] Iniciando serviços...
docker-compose up -d

echo.
echo [*] Aguardando serviços iniciarem...
timeout /t 10 /nobreak >nul

echo.
echo [*] Verificando status dos serviços...

REM Verificar se backend está rodando
curl -s http://localhost:8000/health >nul 2>&1
if errorlevel 1 (
    echo    [X] Backend não está respondendo!
    echo    [*] Verifique os logs: docker-compose logs backend
) else (
    echo    [OK] Backend está rodando
)

REM Verificar se frontend está rodando
curl -s http://localhost:3000 >nul 2>&1
if errorlevel 1 (
    echo    [X] Frontend não está respondendo!
    echo    [*] Verifique os logs: docker-compose logs frontend
) else (
    echo    [OK] Frontend está rodando
)

echo.
echo  ======================================================
echo    DEPLOY CONCLUÍDO!
echo  ======================================================
echo.
echo    URLs de acesso:
echo    - Frontend: http://localhost:3000
echo    - Backend API: http://localhost:8000
echo    - Documentação API: http://localhost:8000/docs
echo.
echo    Comandos úteis:
echo    - Ver logs: docker-compose logs -f
echo    - Parar serviços: docker-compose down
echo    - Reiniciar: docker-compose restart
echo.
echo  ======================================================
echo.
pause
