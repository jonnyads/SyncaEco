-- Migração para adicionar tabelas de Órgãos Ambientais e Templates de Protocolo
-- Execute este script no banco de dados para criar as novas tabelas

-- Tabela de Órgãos Ambientais
CREATE TABLE IF NOT EXISTS environmental_agencies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(255) NOT NULL,
    acronym VARCHAR(50) NOT NULL,
    description TEXT,
    website VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    address VARCHAR(255),
    neighborhood VARCHAR(100),
    city VARCHAR(100),
    state VARCHAR(50),
    zip_code VARCHAR(20),
    jurisdiction VARCHAR(50),
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Templates de Protocolo
CREATE TABLE IF NOT EXISTS protocol_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    agency_id INTEGER NOT NULL,
    template_name VARCHAR(255) NOT NULL,
    template_type VARCHAR(100) NOT NULL,
    description TEXT,
    template_file_path VARCHAR(500),
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (agency_id) REFERENCES environmental_agencies(id)
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_environmental_agencies_name ON environmental_agencies(name);
CREATE INDEX IF NOT EXISTS idx_environmental_agencies_acronym ON environmental_agencies(acronym);
CREATE INDEX IF NOT EXISTS idx_environmental_agencies_active ON environmental_agencies(is_active);

CREATE INDEX IF NOT EXISTS idx_protocol_templates_agency ON protocol_templates(agency_id);
CREATE INDEX IF NOT EXISTS idx_protocol_templates_name ON protocol_templates(template_name);
CREATE INDEX IF NOT EXISTS idx_protocol_templates_active ON protocol_templates(is_active);

-- Inserir alguns órgãos ambientais de exemplo
INSERT OR IGNORE INTO environmental_agencies (name, acronym, description, website, email, phone, address, neighborhood, city, state, zip_code, jurisdiction) VALUES
('Instituto Brasileiro do Meio Ambiente e dos Recursos Naturais Renováveis', 'IBAMA', 'Órgão federal responsável pela execução da Política Nacional do Meio Ambiente', 'https://www.ibama.gov.br', 'contato@ibama.gov.br', '(61) 3316-1000', 'SCEN Trecho 2, Edifício Sede', 'Asa Norte', 'Brasília', 'DF', '70818-900', 'Federal'),
('Companhia Ambiental do Estado de São Paulo', 'CETESB', 'Agência ambiental do Estado de São Paulo', 'https://cetesb.sp.gov.br', 'contato@cetesb.sp.gov.br', '(11) 3133-4000', 'Av. Prof. Frederico Hermann Jr., 345', 'Alto de Pinheiros', 'São Paulo', 'SP', '05459-900', 'Estadual'),
('Fundação Estadual do Meio Ambiente', 'FEAM', 'Órgão ambiental do Estado de Minas Gerais', 'https://www.feam.mg.gov.br', 'contato@feam.mg.gov.br', '(31) 3915-1000', 'Rua Espírito Santo, 2161', 'Funcionários', 'Belo Horizonte', 'MG', '30160-012', 'Estadual'),
('Instituto do Meio Ambiente e Recursos Hídricos', 'INEMA', 'Órgão ambiental do Estado da Bahia', 'https://www.inema.ba.gov.br', 'contato@inema.ba.gov.br', '(71) 3116-3000', 'Av. Luís Viana Filho, 4255', 'CAB', 'Salvador', 'BA', '41730-101', 'Estadual');

-- Inserir alguns templates de protocolo de exemplo
INSERT OR IGNORE INTO protocol_templates (agency_id, template_name, template_type, description, template_file_path) VALUES
(1, 'Relatório de Impacto Ambiental - RIMA', 'RIMA', 'Template para Relatório de Impacto Ambiental conforme padrão IBAMA', '/templates/ibama/rima_template.odt'),
(1, 'Estudo de Impacto Ambiental - EIA', 'EIA', 'Template para Estudo de Impacto Ambiental conforme padrão IBAMA', '/templates/ibama/eia_template.odt'),
(1, 'Plano de Controle Ambiental - PCA', 'PCA', 'Template para Plano de Controle Ambiental conforme padrão IBAMA', '/templates/ibama/pca_template.odt'),
(2, 'Relatório de Impacto Ambiental - CETESB', 'RIMA', 'Template para Relatório de Impacto Ambiental conforme padrão CETESB', '/templates/cetesb/rima_template.odt'),
(2, 'Plano de Recuperação de Área Degradada - PRAD', 'PRAD', 'Template para Plano de Recuperação de Área Degradada conforme padrão CETESB', '/templates/cetesb/prad_template.odt'),
(3, 'Relatório de Impacto Ambiental - FEAM', 'RIMA', 'Template para Relatório de Impacto Ambiental conforme padrão FEAM', '/templates/feam/rima_template.odt'),
(4, 'Relatório de Impacto Ambiental - INEMA', 'RIMA', 'Template para Relatório de Impacto Ambiental conforme padrão INEMA', '/templates/inema/rima_template.odt');
