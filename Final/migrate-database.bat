@echo off
color 0A
title EcoManager - Migração do Banco de Dados

echo.
echo  ======================================================
echo    EcoManager - Migracao do Banco de Dados
echo  ======================================================
echo.

cd backend

echo [*] Verificando se o banco de dados existe...
if not exist "ecomanager.db" (
    echo    [*] Banco de dados nao encontrado. Criando novo...
    echo    [*] Executando script de inicializacao...
    if exist "..\scripts\init-database.sql" (
        sqlite3 ecomanager.db < ..\scripts\init-database.sql
        echo    [OK] Banco de dados criado com sucesso!
    ) else (
        echo    [X] Script de inicializacao nao encontrado!
        echo    [*] Criando banco vazio...
        sqlite3 ecomanager.db "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT, email TEXT);"
    )
) else (
    echo    [OK] Banco de dados encontrado!
)

echo.
echo [*] Executando migracoes...

if exist "..\scripts\migration-protocols.sql" (
    echo    [*] Executando migracao de protocolos...
    sqlite3 ecomanager.db < ..\scripts\migration-protocols.sql
    echo    [OK] Migracao de protocolos executada!
) else (
    echo    [X] Script de migracao de protocolos nao encontrado!
)

if exist "..\scripts\migration-add-neighborhood.sql" (
    echo    [*] Executando migracao de bairro...
    sqlite3 ecomanager.db < ..\scripts\migration-add-neighborhood.sql
    echo    [OK] Migracao de bairro executada!
) else (
    echo    [X] Script de migracao de bairro nao encontrado!
)

echo.
echo [*] Verificando estrutura das tabelas...

echo    [*] Verificando tabela environmental_agencies...
sqlite3 ecomanager.db ".schema environmental_agencies" >nul 2>&1
if errorlevel 1 (
    echo    [X] Tabela environmental_agencies nao existe!
    echo    [*] Criando tabela...
    sqlite3 ecomanager.db "CREATE TABLE environmental_agencies (id INTEGER PRIMARY KEY AUTOINCREMENT, name VARCHAR(255) NOT NULL, acronym VARCHAR(50) NOT NULL, description TEXT, website VARCHAR(255), email VARCHAR(255), phone VARCHAR(50), address VARCHAR(255), neighborhood VARCHAR(100), city VARCHAR(100), state VARCHAR(50), zip_code VARCHAR(20), jurisdiction VARCHAR(50), is_active BOOLEAN DEFAULT 1, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP);"
) else (
    echo    [OK] Tabela environmental_agencies existe!
)

echo    [*] Verificando tabela protocol_templates...
sqlite3 ecomanager.db ".schema protocol_templates" >nul 2>&1
if errorlevel 1 (
    echo    [X] Tabela protocol_templates nao existe!
    echo    [*] Criando tabela...
    sqlite3 ecomanager.db "CREATE TABLE protocol_templates (id INTEGER PRIMARY KEY AUTOINCREMENT, agency_id INTEGER NOT NULL, template_name VARCHAR(255) NOT NULL, template_type VARCHAR(100) NOT NULL, description TEXT, template_file_path VARCHAR(500), is_active BOOLEAN DEFAULT 1, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (agency_id) REFERENCES environmental_agencies(id));"
) else (
    echo    [OK] Tabela protocol_templates existe!
)

echo.
echo [*] Verificando dados de exemplo...

sqlite3 ecomanager.db "SELECT COUNT(*) FROM environmental_agencies;" > temp_count.txt
set /p count=<temp_count.txt
del temp_count.txt

if %count% EQU 0 (
    echo    [*] Inserindo dados de exemplo...
    sqlite3 ecomanager.db "INSERT INTO environmental_agencies (name, acronym, description, website, email, phone, address, neighborhood, city, state, zip_code, jurisdiction) VALUES ('Instituto Brasileiro do Meio Ambiente e dos Recursos Naturais Renováveis', 'IBAMA', 'Órgão federal responsável pela execução da Política Nacional do Meio Ambiente', 'https://www.ibama.gov.br', 'contato@ibama.gov.br', '(61) 3316-1000', 'SCEN Trecho 2, Edifício Sede', 'Asa Norte', 'Brasília', 'DF', '70818-900', 'Federal');"
    echo    [OK] Dados de exemplo inseridos!
) else (
    echo    [OK] Dados ja existem no banco!
)

echo.
echo  ======================================================
echo    MIGRACAO CONCLUIDA COM SUCESSO!
echo  ======================================================
echo.
echo    Banco de dados: backend\ecomanager.db
echo    Tabelas criadas: environmental_agencies, protocol_templates
echo.
echo    Agora voce pode:
echo    1. Iniciar o backend
echo    2. Testar o cadastro de orgaos ambientais
echo.
echo  ======================================================
echo.
pause
