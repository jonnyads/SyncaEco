-- Migração para adicionar campo neighborhood (bairro) à tabela clients
-- Data: 2025-01-23

-- Adicionar coluna neighborhood à tabela clients
ALTER TABLE clients ADD COLUMN neighborhood VARCHAR(255);

-- Criar índice para o novo campo (opcional, mas recomendado para performance)
CREATE INDEX idx_clients_neighborhood ON clients(neighborhood);

-- Comentário para documentar a mudança
COMMENT ON COLUMN clients.neighborhood IS 'Bairro do cliente (opcional)';
