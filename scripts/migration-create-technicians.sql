-- Migração para criar tabela technicians com campo neighborhood
-- Data: 2025-01-23

-- Criar tabela technicians
CREATE TABLE technicians (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(255),
    neighborhood VARCHAR(255),  -- Bairro
    city VARCHAR(255),
    state VARCHAR(255),
    zip_code VARCHAR(255),  -- CEP
    specialization VARCHAR(255) NOT NULL,  -- Área de atuação
    professional_id VARCHAR(255) NOT NULL,  -- Registro profissional
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Criar índices para melhor performance
CREATE INDEX ix_technicians_name ON technicians (name);
CREATE INDEX ix_technicians_professional_id ON technicians (professional_id);
CREATE INDEX ix_technicians_neighborhood ON technicians (neighborhood);
CREATE INDEX ix_technicians_city ON technicians (city);
CREATE INDEX ix_technicians_state ON technicians (state);
CREATE INDEX ix_technicians_specialization ON technicians (specialization);

-- Adicionar constraint de unicidade para professional_id
CREATE UNIQUE INDEX ix_technicians_professional_id_unique ON technicians (professional_id);
