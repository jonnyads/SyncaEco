-- Migração para criar tabelas de Licenças e Condicionantes
-- Execute este script no banco de dados SQLite

-- Criar tabela de licenças
CREATE TABLE IF NOT EXISTS licenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    process_number VARCHAR UNIQUE NOT NULL,
    process_id INTEGER NOT NULL,
    client_name VARCHAR NOT NULL,
    client_document VARCHAR NOT NULL,
    municipality VARCHAR NOT NULL,
    utm_x REAL NOT NULL,
    utm_y REAL NOT NULL,
    emission_date DATETIME NOT NULL,
    validity_date DATETIME NOT NULL,
    created_by_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (process_id) REFERENCES processes (id),
    FOREIGN KEY (created_by_id) REFERENCES users (id)
);

-- Criar tabela de condicionantes de licenças
CREATE TABLE IF NOT EXISTS license_conditions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    license_id INTEGER NOT NULL,
    description TEXT NOT NULL,
    deadline DATETIME NOT NULL,
    status VARCHAR DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (license_id) REFERENCES licenses (id) ON DELETE CASCADE
);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_licenses_process_number ON licenses(process_number);
CREATE INDEX IF NOT EXISTS idx_licenses_client_name ON licenses(client_name);
CREATE INDEX IF NOT EXISTS idx_licenses_client_document ON licenses(client_document);
CREATE INDEX IF NOT EXISTS idx_licenses_validity_date ON licenses(validity_date);
CREATE INDEX IF NOT EXISTS idx_license_conditions_license_id ON license_conditions(license_id);
CREATE INDEX IF NOT EXISTS idx_license_conditions_status ON license_conditions(status);

-- Inserir dados de exemplo
INSERT INTO licenses (
    process_number, 
    process_id, 
    client_name, 
    client_document, 
    municipality, 
    utm_x, 
    utm_y, 
    emission_date, 
    validity_date, 
    created_by_id
) VALUES (
    'LIC-2024-001',
    1,
    'Empresa ABC Ltda',
    '12.345.678/0001-90',
    'São Paulo',
    123456.78,
    9876543.21,
    '2024-01-15',
    '2025-01-15',
    1
);

INSERT INTO licenses (
    process_number, 
    process_id, 
    client_name, 
    client_document, 
    municipality, 
    utm_x, 
    utm_y, 
    emission_date, 
    validity_date, 
    created_by_id
) VALUES (
    'LIC-2024-002',
    2,
    'João Silva',
    '123.456.789-00',
    'Rio de Janeiro',
    234567.89,
    8765432.10,
    '2024-02-01',
    '2025-02-01',
    1
);

-- Inserir condicionantes de exemplo
INSERT INTO license_conditions (license_id, description, deadline, status) VALUES
(1, 'Instalação de sistema de monitoramento de qualidade do ar', '2024-06-15', 'pending'),
(1, 'Relatório trimestral de emissões', '2024-04-15', 'pending'),
(1, 'Treinamento da equipe em práticas ambientais', '2024-03-30', 'completed'),
(2, 'Monitoramento mensal da qualidade da água', '2024-03-01', 'pending'),
(2, 'Plantio de 100 árvores nativas', '2024-12-31', 'pending');
