# Módulo de Licenças - SyncaEco

## Visão Geral

O módulo de Licenças permite o gerenciamento completo de licenças ambientais, incluindo o cadastro de condicionantes associadas. Este sistema oferece funcionalidades CRUD completas com interface modal intuitiva.

## Funcionalidades Implementadas

### ✅ Backend (FastAPI + SQLAlchemy)

1. **Modelos de Dados**
   - `License`: Tabela principal de licenças
   - `LicenseCondition`: Tabela de condicionantes vinculadas às licenças

2. **Schemas Pydantic**
   - Validação completa de dados de entrada
   - Schemas para criação, atualização e resposta
   - Validação de relacionamentos entre entidades

3. **Rotas CRUD**
   - `GET /api/licenses/` - Listar todas as licenças
   - `GET /api/licenses/{id}` - Obter licença específica
   - `POST /api/licenses/` - Criar nova licença
   - `PUT /api/licenses/{id}` - Atualizar licença
   - `DELETE /api/licenses/{id}` - Deletar licença
   - `GET /api/licenses/processes/available` - Listar processos disponíveis

4. **Gestão de Condicionantes**
   - `POST /api/licenses/{id}/conditions` - Adicionar condicionante
   - `PUT /api/licenses/conditions/{id}` - Atualizar condicionante
   - `DELETE /api/licenses/conditions/{id}` - Deletar condicionante

### ✅ Frontend (React + TypeScript)

1. **Tipos TypeScript**
   - Interfaces completas para todas as entidades
   - Tipos para formulários e validação

2. **Serviços de API**
   - Cliente HTTP para todas as operações CRUD
   - Tratamento de erros e loading states

3. **Componentes**
   - `LicenseForm`: Modal de criação/edição de licenças
   - `Licenses`: Página principal de listagem
   - Sistema de condicionantes integrado

4. **Funcionalidades da Interface**
   - Modal responsivo para criação/edição
   - Sistema de condicionantes dinâmico
   - Filtros por status e busca textual
   - Validação em tempo real
   - Formatação automática de documentos (CPF/CNPJ)

## Estrutura do Banco de Dados

### Tabela `licenses`
```sql
- id (INTEGER PRIMARY KEY)
- process_number (VARCHAR UNIQUE) - Número do processo
- process_id (INTEGER) - FK para processos
- client_name (VARCHAR) - Nome do cliente
- client_document (VARCHAR) - CPF/CNPJ do cliente
- municipality (VARCHAR) - Município
- utm_x (REAL) - Coordenada UTM X
- utm_y (REAL) - Coordenada UTM Y
- emission_date (DATETIME) - Data de emissão
- validity_date (DATETIME) - Data de validade
- created_by_id (INTEGER) - FK para usuários
- created_at (DATETIME) - Data de criação
- updated_at (DATETIME) - Data de atualização
```

### Tabela `license_conditions`
```sql
- id (INTEGER PRIMARY KEY)
- license_id (INTEGER) - FK para licenças
- description (TEXT) - Descrição da condicionante
- deadline (DATETIME) - Prazo para cumprimento
- status (VARCHAR) - Status: pending, completed, expired
- created_at (DATETIME) - Data de criação
- updated_at (DATETIME) - Data de atualização
```

## Campos do Formulário

### Informações Básicas
- **Número do Processo**: Identificador único da licença
- **Tipo de Processo**: Seleção de processos aprovados disponíveis
- **Cliente**: Nome completo do cliente
- **CPF/CNPJ Cliente**: Documento com formatação automática
- **Município**: Localização do empreendimento
- **Coordenadas UTM X e Y**: Coordenadas geográficas precisas
- **Data de Emissão**: Data de emissão da licença
- **Data de Validade**: Data de vencimento da licença

### Sistema de Condicionantes
- **Descrição**: Texto detalhado da condicionante
- **Prazo**: Data limite para cumprimento
- **Status**: Controle do andamento (pendente, concluída, expirada)
- **Adição Dinâmica**: Possibilidade de adicionar múltiplas condicionantes

## Validações Implementadas

### Frontend
- Campos obrigatórios marcados com asterisco (*)
- Validação de formato de datas
- Validação de coordenadas numéricas
- Validação de documentos (CPF/CNPJ)
- Validação de condicionantes obrigatórias

### Backend
- Validação de unicidade do número do processo
- Verificação de existência do processo vinculado
- Validação de tipos de dados
- Validação de relacionamentos entre entidades

## Status de Validade

O sistema calcula automaticamente o status das licenças baseado na data de validade:

- 🟢 **Válida**: Mais de 30 dias para vencer
- 🟡 **Próxima do vencimento**: Entre 0 e 30 dias para vencer
- 🔴 **Expirada**: Data de validade já passou

## Navegação

A página de licenças está disponível no menu lateral principal:
- **Rota**: `/licenses`
- **Ícone**: FileText
- **Localização**: Seção "PRINCIPAL" do menu

## Dados de Exemplo

O sistema inclui dados de exemplo para demonstração:

1. **LIC-2024-001**: Empresa ABC Ltda (São Paulo)
   - 3 condicionantes (2 pendentes, 1 concluída)

2. **LIC-2024-002**: João Silva (Rio de Janeiro)
   - 2 condicionantes (ambas pendentes)

## Próximos Passos Sugeridos

1. **Relatórios**: Implementar relatórios de licenças por status
2. **Notificações**: Sistema de alertas para vencimentos próximos
3. **Histórico**: Auditoria de alterações nas licenças
4. **Exportação**: Exportar dados para PDF/Excel
5. **Integração**: Conectar com sistemas externos de órgãos ambientais

## Tecnologias Utilizadas

- **Backend**: FastAPI, SQLAlchemy, Pydantic
- **Frontend**: React, TypeScript, Tailwind CSS
- **Banco**: SQLite (desenvolvimento), PostgreSQL (produção)
- **Validação**: Pydantic schemas + validação frontend
- **UI**: Componentes modais responsivos

---

*Módulo implementado com sucesso em 06/09/2025*
