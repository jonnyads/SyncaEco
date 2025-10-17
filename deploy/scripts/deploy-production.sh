#!/bin/bash

# SyncaEco - Deploy de Produção
# Script para Linux/macOS

set -e

echo "======================================================"
echo "  SyncaEco - Deploy de Produção"
echo "======================================================"
echo

echo "[*] Verificando pré-requisitos..."

# Verificar se Docker está instalado
if ! command -v docker &> /dev/null; then
    echo "    [X] Docker não está instalado!"
    echo "    [*] Instale o Docker: https://docs.docker.com/get-docker/"
    exit 1
else
    echo "    [OK] Docker encontrado"
fi

# Verificar se Docker Compose está disponível
if ! command -v docker-compose &> /dev/null; then
    echo "    [X] Docker Compose não está disponível!"
    echo "    [*] Instale o Docker Compose"
    exit 1
else
    echo "    [OK] Docker Compose encontrado"
fi

echo
echo "[*] Configurando ambiente de produção..."

# Verificar se arquivo env.production existe
if [ ! -f "env.production" ]; then
    echo "    [X] Arquivo env.production não encontrado!"
    echo "    [*] Copie o arquivo env.production e configure as variáveis"
    exit 1
else
    echo "    [OK] Arquivo env.production encontrado"
fi

echo
echo "[*] Parando containers existentes..."
docker-compose down

echo
echo "[*] Removendo imagens antigas..."
docker-compose down --rmi all

echo
echo "[*] Construindo novas imagens..."
docker-compose build --no-cache

echo
echo "[*] Iniciando serviços..."
docker-compose up -d

echo
echo "[*] Aguardando serviços iniciarem..."
sleep 10

echo
echo "[*] Verificando status dos serviços..."

# Verificar se backend está rodando
if curl -s http://localhost:8000/health > /dev/null; then
    echo "    [OK] Backend está rodando"
else
    echo "    [X] Backend não está respondendo!"
    echo "    [*] Verifique os logs: docker-compose logs backend"
fi

# Verificar se frontend está rodando
if curl -s http://localhost:3000 > /dev/null; then
    echo "    [OK] Frontend está rodando"
else
    echo "    [X] Frontend não está respondendo!"
    echo "    [*] Verifique os logs: docker-compose logs frontend"
fi

echo
echo "======================================================"
echo "  DEPLOY CONCLUÍDO!"
echo "======================================================"
echo
echo "  URLs de acesso:"
echo "  - Frontend: http://localhost:3000"
echo "  - Backend API: http://localhost:8000"
echo "  - Documentação API: http://localhost:8000/docs"
echo
echo "  Comandos úteis:"
echo "  - Ver logs: docker-compose logs -f"
echo "  - Parar serviços: docker-compose down"
echo "  - Reiniciar: docker-compose restart"
echo
echo "======================================================"
