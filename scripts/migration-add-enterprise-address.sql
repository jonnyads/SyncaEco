-- Migração para adicionar campos de endereço à tabela enterprises
-- Data: 2025-01-23

-- Adicionar colunas de endereço à tabela enterprises
ALTER TABLE enterprises ADD COLUMN neighborhood VARCHAR(255);
ALTER TABLE enterprises ADD COLUMN city VARCHAR(255);
ALTER TABLE enterprises ADD COLUMN state VARCHAR(255);
ALTER TABLE enterprises ADD COLUMN zip_code VARCHAR(255);

-- Criar índices para os novos campos (opcional, mas recomendado para performance)
CREATE INDEX idx_enterprises_neighborhood ON enterprises(neighborhood);
CREATE INDEX idx_enterprises_city ON enterprises(city);
CREATE INDEX idx_enterprises_state ON enterprises(state);
CREATE INDEX idx_enterprises_zip_code ON enterprises(zip_code);

-- Comentários para documentar as mudanças
COMMENT ON COLUMN enterprises.neighborhood IS 'Bairro do empreendimento (opcional)';
COMMENT ON COLUMN enterprises.city IS 'Cidade do empreendimento (opcional)';
COMMENT ON COLUMN enterprises.state IS 'Estado do empreendimento (opcional)';
COMMENT ON COLUMN enterprises.zip_code IS 'CEP do empreendimento (opcional)';
