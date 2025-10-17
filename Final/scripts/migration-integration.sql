-- Script de migração para integração completa do fluxo
-- Cliente → Empreendimento → Processo → Licença

-- Criar tabela de clientes (se não existir)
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

-- Criar tabela de empreendimentos (se não existir)
CREATE TABLE IF NOT EXISTS enterprises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id INTEGER NOT NULL,
    enterprise_type VARCHAR NOT NULL,  -- industrial, commercial, residential, agricultural, mining, infrastructure, other
    address VARCHAR NOT NULL,
    utm_x REAL NOT NULL,
    utm_y REAL NOT NULL,
    activity_description TEXT NOT NULL,
    licensing_quantity REAL,  -- Novo campo
    licensing_unit VARCHAR,  -- Novo campo
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients (id)
);

-- Adicionar coluna enterprise_id na tabela processes (se não existir)
ALTER TABLE processes ADD COLUMN enterprise_id INTEGER REFERENCES enterprises(id);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_clients_name ON clients(name);
CREATE INDEX IF NOT EXISTS idx_clients_document ON clients(document);
CREATE INDEX IF NOT EXISTS idx_enterprises_client_id ON enterprises(client_id);
CREATE INDEX IF NOT EXISTS idx_enterprises_type ON enterprises(enterprise_type);
CREATE INDEX IF NOT EXISTS idx_processes_enterprise_id ON processes(enterprise_id);

-- Inserir dados de exemplo para o fluxo completo
INSERT OR IGNORE INTO clients (id, name, document, email, phone, address, city, state, zip_code, contact_person, contact_phone, contact_email, notes) VALUES
(1, 'Empresa ABC Ltda', '12.345.678/0001-90', 'contato@empresaabc.com', '(11) 99999-9999', 'Rua das Flores, 123', 'São Paulo', 'SP', '01234-567', 'João Silva', '(11) 88888-8888', 'joao@empresaabc.com', 'Cliente corporativo'),
(2, 'João Silva', '123.456.789-00', 'joao.silva@email.com', '(21) 77777-7777', 'Av. Brasil, 456', 'Rio de Janeiro', 'RJ', '20000-000', 'João Silva', '(21) 77777-7777', 'joao.silva@email.com', 'Cliente pessoa física'),
(3, 'Fazenda Verde Ltda', '98.765.432/0001-10', 'contato@fazendaverde.com', '(31) 66666-6666', 'Rodovia BR-040, Km 15', 'Belo Horizonte', 'MG', '30000-000', 'Maria Santos', '(31) 55555-5555', 'maria@fazendaverde.com', 'Propriedade rural');

INSERT OR IGNORE INTO enterprises (id, client_id, enterprise_type, address, utm_x, utm_y, activity_description, licensing_quantity, licensing_unit) VALUES
(1, 1, 'industrial', 'Rua das Flores, 123 - São Paulo/SP', 123456.78, 9876543.21, 'Fábrica de produtos químicos com capacidade de produção de 1000 toneladas/mês', 1000, 'toneladas'),
(2, 2, 'residential', 'Av. Brasil, 456 - Rio de Janeiro/RJ', 234567.89, 8765432.10, 'Condomínio residencial com 200 unidades habitacionais', 200, 'unidades'),
(3, 3, 'agricultural', 'Rodovia BR-040, Km 15 - Belo Horizonte/MG', 345678.90, 7654321.09, 'Propriedade rural para cultivo de soja e milho com área de 500 hectares', 500, 'hectares');

-- Atualizar processos existentes para vincular com empreendimentos
UPDATE processes SET enterprise_id = 1 WHERE id = 1;
UPDATE processes SET enterprise_id = 2 WHERE id = 2;

-- Inserir novos processos vinculados aos empreendimentos
INSERT OR IGNORE INTO processes (id, title, description, status, priority, location_id, enterprise_id, created_by_id) VALUES
(1, 'Licenciamento Ambiental - Fábrica ABC', 'Processo de licenciamento para nova fábrica de produtos químicos', 'approved', 'alta', 1, 1, 1),
(2, 'Licenciamento Ambiental - Condomínio Residencial', 'Processo de licenciamento para condomínio residencial', 'in_analysis', 'media', 2, 2, 1),
(3, 'Licenciamento Ambiental - Propriedade Rural', 'Processo de licenciamento para atividade agrícola', 'pending', 'baixa', 3, 3, 1);

-- Atualizar licenças para vincular com processos
UPDATE licenses SET process_id = 1 WHERE id = 1;
UPDATE licenses SET process_id = 2 WHERE id = 2;

-- Inserir novas licenças vinculadas aos processos
INSERT OR IGNORE INTO licenses (id, license_number, process_number, process_id, client_name, client_document, municipality, utm_x, utm_y, emission_date, validity_date, created_by_id) VALUES
(1, 'LIC-2024-001', 'PROC-2024-001', 1, 'Empresa ABC Ltda', '12.345.678/0001-90', 'São Paulo', 123456.78, 9876543.21, '2024-01-15', '2025-01-15', 1),
(2, 'LIC-2024-002', 'PROC-2024-002', 2, 'João Silva', '123.456.789-00', 'Rio de Janeiro', 234567.89, 8765432.10, '2024-02-01', '2025-02-01', 1),
(3, 'LIC-2024-003', 'PROC-2024-003', 3, 'Fazenda Verde Ltda', '98.765.432/0001-10', 'Belo Horizonte', 345678.90, 7654321.09, '2024-02-15', '2025-02-15', 1);
