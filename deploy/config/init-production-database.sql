-- Script de inicialização do banco de dados para produção
-- SyncaEco - Sistema de Gestão Ambiental

-- Criar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Criar usuário específico para a aplicação (se não existir)
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'ecomanager') THEN
        CREATE ROLE ecomanager WITH LOGIN PASSWORD 'sua_senha_aqui';
    END IF;
END
$$;

-- Conceder permissões
GRANT ALL PRIVILEGES ON DATABASE ecomanager_prod TO ecomanager;
GRANT ALL PRIVILEGES ON SCHEMA public TO ecomanager;

-- Configurações de performance para produção
ALTER SYSTEM SET shared_preload_libraries = 'pg_stat_statements';
ALTER SYSTEM SET max_connections = 200;
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
ALTER SYSTEM SET maintenance_work_mem = '64MB';
ALTER SYSTEM SET checkpoint_completion_target = 0.9;
ALTER SYSTEM SET wal_buffers = '16MB';
ALTER SYSTEM SET default_statistics_target = 100;

-- Recarregar configurações
SELECT pg_reload_conf();

-- Criar índices para performance
-- (Os índices serão criados automaticamente pelo Alembic, mas podemos adicionar alguns específicos)

-- Log de inicialização
INSERT INTO alembic_version (version_num) VALUES ('initial') ON CONFLICT DO NOTHING;
