# Módulo de Protocolos Ambientais

Este módulo permite a criação e geração de protocolos ambientais através da seleção de órgãos ambientais e templates pré-configurados, com integração à API do LibreOffice para geração de documentos.

## Funcionalidades

### 1. Gestão de Órgãos Ambientais
- **Cadastro**: Criação de novos órgãos ambientais (IBAMA, CETESB, FEAM, etc.)
- **Edição**: Atualização de informações dos órgãos
- **Exclusão**: Desativação de órgãos (soft delete)
- **Busca**: Pesquisa por nome, sigla ou jurisdição

### 2. Templates de Protocolo
- **Associação**: Templates vinculados a órgãos específicos
- **Tipos**: RIMA, EIA, PCA, PRAD, etc.
- **Arquivos**: Suporte a templates em formato ODT (LibreOffice)

### 3. Geração de Protocolos
- **Seleção**: Interface intuitiva para escolha de órgão e template
- **Formulário**: Preenchimento de dados específicos do protocolo
- **Integração**: API do LibreOffice para geração de documentos
- **Download**: Baixar documentos gerados

## Estrutura do Banco de Dados

### Tabela: environmental_agencies
```sql
- id (INTEGER, PRIMARY KEY)
- name (VARCHAR) - Nome do órgão
- acronym (VARCHAR) - Sigla (IBAMA, CETESB, etc.)
- description (TEXT) - Descrição
- website (VARCHAR) - Site oficial
- email (VARCHAR) - Email de contato
- phone (VARCHAR) - Telefone
- address (VARCHAR) - Endereço
- city (VARCHAR) - Cidade
- state (VARCHAR) - Estado
- zip_code (VARCHAR) - CEP
- jurisdiction (VARCHAR) - Jurisdição (Federal/Estadual/Municipal)
- is_active (BOOLEAN) - Status ativo
- created_at (DATETIME)
- updated_at (DATETIME)
```

### Tabela: protocol_templates
```sql
- id (INTEGER, PRIMARY KEY)
- agency_id (INTEGER, FOREIGN KEY) - Referência ao órgão
- template_name (VARCHAR) - Nome do template
- template_type (VARCHAR) - Tipo (RIMA, EIA, etc.)
- description (TEXT) - Descrição
- template_file_path (VARCHAR) - Caminho do arquivo template
- is_active (BOOLEAN) - Status ativo
- created_at (DATETIME)
- updated_at (DATETIME)
```

## API Endpoints

### Órgãos Ambientais
- `GET /api/environmental-agencies/` - Listar órgãos
- `GET /api/environmental-agencies/{id}` - Obter órgão específico
- `POST /api/environmental-agencies/` - Criar órgão
- `PUT /api/environmental-agencies/{id}` - Atualizar órgão
- `DELETE /api/environmental-agencies/{id}` - Excluir órgão

### Templates de Protocolo
- `GET /api/protocol-templates/agency/{agency_id}` - Listar templates por órgão
- `GET /api/protocol-templates/{id}` - Obter template específico
- `POST /api/protocol-templates/` - Criar template
- `PUT /api/protocol-templates/{id}` - Atualizar template
- `DELETE /api/protocol-templates/{id}` - Excluir template

### Protocolos
- `GET /api/protocols/agencies` - Listar órgãos para protocolos
- `GET /api/protocols/templates/{agency_id}` - Listar templates por órgão
- `POST /api/protocols/generate/{template_id}` - Gerar protocolo
- `GET /api/protocols/download/{template_id}` - Download do documento

## Integração com LibreOffice

O módulo está preparado para integração com a API do LibreOffice através dos seguintes endpoints:

### Geração de Documento
```python
# Exemplo de integração (implementação futura)
async with httpx.AsyncClient() as client:
    response = await client.post(
        "http://localhost:8080/api/document/generate",
        json={
            "template_path": template.template_file_path,
            "data": form_data
        }
    )
    return response.json()
```

### Configuração do LibreOffice
1. Instalar LibreOffice com suporte à API REST
2. Configurar endpoint da API (padrão: localhost:8080)
3. Preparar templates em formato ODT
4. Configurar variáveis de ambiente para caminhos

## Como Usar

### 1. Configurar Órgãos Ambientais
1. Acesse **Configurações > Órgãos Ambientais**
2. Clique em **Novo Órgão**
3. Preencha as informações do órgão
4. Salve as configurações

### 2. Criar Templates
1. Na seção de órgãos, adicione templates
2. Defina o tipo de protocolo (RIMA, EIA, etc.)
3. Configure o caminho do arquivo template
4. Salve o template

### 3. Gerar Protocolos
1. Acesse **Protocolos** no menu principal
2. Selecione um órgão ambiental
3. Escolha um template disponível
4. Preencha o formulário com os dados
5. Clique em **Gerar Protocolo**
6. Baixe o documento gerado

## Arquivos de Template

Os templates devem estar em formato ODT (LibreOffice) e podem conter variáveis que serão substituídas pelos dados do formulário:

### Variáveis Disponíveis
- `{{client_name}}` - Nome do cliente
- `{{process_number}}` - Número do processo
- `{{municipality}}` - Município
- `{{utm_x}}` - Coordenada UTM X
- `{{utm_y}}` - Coordenada UTM Y
- `{{activity_description}}` - Descrição da atividade
- `{{environmental_impact}}` - Impactos ambientais
- `{{mitigation_measures}}` - Medidas de mitigação
- `{{monitoring_plan}}` - Plano de monitoramento

## Migração do Banco de Dados

Execute o script de migração para criar as novas tabelas:

```bash
sqlite3 ecomanager.db < scripts/migration-protocols.sql
```

## Dados de Exemplo

O script de migração inclui dados de exemplo:
- **Órgãos**: IBAMA, CETESB, FEAM, INEMA
- **Templates**: RIMA, EIA, PCA, PRAD para diferentes órgãos

## Próximos Passos

1. **Integração Real**: Implementar conexão real com API do LibreOffice
2. **Upload de Templates**: Interface para upload de arquivos ODT
3. **Histórico**: Armazenar histórico de protocolos gerados
4. **Assinatura Digital**: Integração com certificados digitais
5. **Envio Automático**: Envio automático para órgãos ambientais
