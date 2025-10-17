-- Migração para adicionar campo corporate_name (razão social) à tabela clients
-- Data: 2025-01-23

-- Adicionar coluna corporate_name à tabela clients
ALTER TABLE clients ADD COLUMN corporate_name VARCHAR(255);

-- Criar índice para o novo campo (opcional, mas recomendado para performance)
CREATE INDEX idx_clients_corporate_name ON clients(corporate_name);

-- Comentário para documentar a mudança
COMMENT ON COLUMN clients.corporate_name IS 'Razão social da empresa (opcional)';
