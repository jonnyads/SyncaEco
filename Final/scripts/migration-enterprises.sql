-- Script de migração para adicionar tabelas de Clientes e Empreendimentos
-- Execute este script no banco de dados para criar as novas tabelas

-- Criar tabela de clientes
CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR NOT NULL,
    document VARCHAR UNIQUE NOT NULL,  -- CPF/CNPJ
    email VARCHAR,
    phone VARCHAR,
    address VARCHAR,
    city VARCHAR,
    state VARCHAR,
    zip_code VARCHAR,
    contact_person VARCHAR,
    contact_phone VARCHAR,
    contact_email VARCHAR,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de empreendimentos
CREATE TABLE IF NOT EXISTS enterprises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id INTEGER NOT NULL,
    enterprise_type VARCHAR NOT NULL,  -- industrial, commercial, residential, agricultural, mining, infrastructure, other
    address VARCHAR NOT NULL,
    utm_x REAL NOT NULL,
    utm_y REAL NOT NULL,
    activity_description TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients (id)
);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_clients_name ON clients(name);
CREATE INDEX IF NOT EXISTS idx_clients_document ON clients(document);
CREATE INDEX IF NOT EXISTS idx_enterprises_client_id ON enterprises(client_id);
CREATE INDEX IF NOT EXISTS idx_enterprises_type ON enterprises(enterprise_type);

-- Inserir alguns dados de exemplo
INSERT OR IGNORE INTO clients (id, name, document, email, phone, address, city, state, zip_code, contact_person, contact_phone, contact_email, notes) VALUES
(1, 'Empresa ABC Ltda', '12.345.678/0001-90', 'contato@empresaabc.com', '(11) 99999-9999', 'Rua das Flores, 123', 'São Paulo', 'SP', '01234-567', 'João Silva', '(11) 88888-8888', 'joao@empresaabc.com', 'Cliente corporativo'),
(2, 'João Silva', '123.456.789-00', 'joao.silva@email.com', '(21) 77777-7777', 'Av. Brasil, 456', 'Rio de Janeiro', 'RJ', '20000-000', 'João Silva', '(21) 77777-7777', 'joao.silva@email.com', 'Cliente pessoa física'),
(3, 'Fazenda Verde Ltda', '98.765.432/0001-10', 'contato@fazendaverde.com', '(31) 66666-6666', 'Rodovia BR-040, Km 15', 'Belo Horizonte', 'MG', '30000-000', 'Maria Santos', '(31) 55555-5555', 'maria@fazendaverde.com', 'Propriedade rural');

INSERT OR IGNORE INTO enterprises (id, client_id, enterprise_type, address, utm_x, utm_y, activity_description) VALUES
(1, 1, 'industrial', 'Rua das Flores, 123 - São Paulo/SP', 123456.78, 9876543.21, 'Fábrica de produtos químicos com capacidade de produção de 1000 toneladas/mês'),
(2, 2, 'residential', 'Av. Brasil, 456 - Rio de Janeiro/RJ', 234567.89, 8765432.10, 'Condomínio residencial com 200 unidades habitacionais'),
(3, 3, 'agricultural', 'Rodovia BR-040, Km 15 - Belo Horizonte/MG', 345678.90, 7654321.09, 'Propriedade rural para cultivo de soja e milho com área de 500 hectares');
