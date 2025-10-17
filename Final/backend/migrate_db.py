#!/usr/bin/env python3
"""
Script para executar migrações do banco de dados EcoManager
"""
import sqlite3
import os
import sys

def execute_migration():
    """Executa as migrações do banco de dados"""
    
    # Caminho do banco de dados
    db_path = "ecomanager.db"
    
    print("🔧 Executando migrações do banco de dados...")
    
    try:
        # Conectar ao banco
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        print("✅ Conectado ao banco de dados")
        
        # Criar tabela environmental_agencies
        cursor.execute("""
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
            )
        """)
        print("✅ Tabela environmental_agencies criada/verificada")
        
        # Criar tabela protocol_templates
        cursor.execute("""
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
            )
        """)
        print("✅ Tabela protocol_templates criada/verificada")
        
        # Verificar se já existem dados
        cursor.execute("SELECT COUNT(*) FROM environmental_agencies")
        count = cursor.fetchone()[0]
        
        if count == 0:
            print("📝 Inserindo dados de exemplo...")
            
            # Inserir dados de exemplo
            sample_data = [
                (
                    'Instituto Brasileiro do Meio Ambiente e dos Recursos Naturais Renováveis',
                    'IBAMA',
                    'Órgão federal responsável pela execução da Política Nacional do Meio Ambiente',
                    'https://www.ibama.gov.br',
                    'contato@ibama.gov.br',
                    '(61) 3316-1000',
                    'SCEN Trecho 2, Edifício Sede',
                    'Asa Norte',
                    'Brasília',
                    'DF',
                    '70818-900',
                    'Federal'
                ),
                (
                    'Companhia Ambiental do Estado de São Paulo',
                    'CETESB',
                    'Agência ambiental do Estado de São Paulo',
                    'https://cetesb.sp.gov.br',
                    'contato@cetesb.sp.gov.br',
                    '(11) 3133-4000',
                    'Av. Prof. Frederico Hermann Jr., 345',
                    'Alto de Pinheiros',
                    'São Paulo',
                    'SP',
                    '05459-900',
                    'Estadual'
                ),
                (
                    'Fundação Estadual do Meio Ambiente',
                    'FEAM',
                    'Órgão ambiental do Estado de Minas Gerais',
                    'https://www.feam.mg.gov.br',
                    'contato@feam.mg.gov.br',
                    '(31) 3915-1000',
                    'Rua Espírito Santo, 2161',
                    'Funcionários',
                    'Belo Horizonte',
                    'MG',
                    '30160-012',
                    'Estadual'
                ),
                (
                    'Instituto do Meio Ambiente e Recursos Hídricos',
                    'INEMA',
                    'Órgão ambiental do Estado da Bahia',
                    'https://www.inema.ba.gov.br',
                    'contato@inema.ba.gov.br',
                    '(71) 3116-3000',
                    'Av. Luís Viana Filho, 4255',
                    'CAB',
                    'Salvador',
                    'BA',
                    '41730-101',
                    'Estadual'
                )
            ]
            
            cursor.executemany("""
                INSERT INTO environmental_agencies 
                (name, acronym, description, website, email, phone, address, neighborhood, city, state, zip_code, jurisdiction)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, sample_data)
            
            print("✅ Dados de exemplo inseridos")
        else:
            print(f"✅ Banco já possui {count} órgãos ambientais")
        
        # Commit das alterações
        conn.commit()
        print("✅ Migrações executadas com sucesso!")
        
        # Verificar estrutura das tabelas
        print("\n📋 Estrutura das tabelas:")
        cursor.execute("PRAGMA table_info(environmental_agencies)")
        columns = cursor.fetchall()
        print("  environmental_agencies:")
        for col in columns:
            print(f"    - {col[1]} ({col[2]})")
            
        cursor.execute("PRAGMA table_info(protocol_templates)")
        columns = cursor.fetchall()
        print("  protocol_templates:")
        for col in columns:
            print(f"    - {col[1]} ({col[2]})")
        
    except sqlite3.Error as e:
        print(f"❌ Erro no banco de dados: {e}")
        return False
    except Exception as e:
        print(f"❌ Erro geral: {e}")
        return False
    finally:
        if conn:
            conn.close()
            print("✅ Conexão com banco fechada")
    
    return True

if __name__ == "__main__":
    print("=" * 60)
    print("  EcoManager - Migração do Banco de Dados")
    print("=" * 60)
    
    success = execute_migration()
    
    if success:
        print("\n🎉 Migração concluída com sucesso!")
        print("Agora você pode iniciar o backend:")
        print("  python -m uvicorn app.main:app --reload --port 8000")
    else:
        print("\n❌ Falha na migração!")
        sys.exit(1)
