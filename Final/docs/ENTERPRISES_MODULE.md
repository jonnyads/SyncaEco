# Módulo de Empreendimentos

Este módulo implementa um CRUD completo para gerenciamento de empreendimentos no sistema EcoManager.

## Funcionalidades

### Backend (FastAPI)

#### Modelos de Dados
- **Client**: Modelo para clientes com informações completas (nome, documento, contato, endereço)
- **Enterprise**: Modelo para empreendimentos com os campos solicitados:
  - Cliente (relacionamento com tabela de clientes)
  - Tipo de Empreendimento (enum com opções predefinidas)
  - Endereço completo
  - Coordenada UTM X
  - Coordenada UTM Y
  - Descrição da atividade

#### Endpoints da API
- `GET /api/enterprises/` - Lista todos os empreendimentos
- `GET /api/enterprises/{id}` - Busca empreendimento específico
- `POST /api/enterprises/` - Cria novo empreendimento
- `PUT /api/enterprises/{id}` - Atualiza empreendimento
- `DELETE /api/enterprises/{id}` - Remove empreendimento
- `GET /api/enterprises/clients/` - Lista clientes para seleção

#### Tipos de Empreendimento
- Industrial
- Comercial
- Residencial
- Agrícola
- Mineração
- Infraestrutura
- Outro

### Frontend (React + TypeScript)

#### Componentes
- **EnterpriseForm**: Formulário para criação/edição de empreendimentos
- **Enterprises**: Página principal com listagem e gerenciamento

#### Funcionalidades do Frontend
- Listagem de empreendimentos com informações do cliente
- Formulário com validação para criação/edição
- Seleção de cliente através de dropdown
- Seleção de tipo de empreendimento
- Campos para coordenadas UTM
- Modal para edição
- Confirmação para exclusão

## Instalação e Configuração

### 1. Executar Migração do Banco de Dados
```sql
-- Execute o script de migração
sqlite3 ecomanager.db < scripts/migration-enterprises.sql
```

### 2. Reiniciar o Backend
```bash
cd backend
python -m uvicorn app.main:app --reload
```

### 3. Acessar no Frontend
- Navegue para `/enterprises` no sistema
- O item "Empreendimentos" estará disponível no menu lateral

## Estrutura de Arquivos

### Backend
```
backend/
├── app/
│   ├── models/models.py          # Modelos Client e Enterprise
│   ├── schemas/schemas.py        # Schemas Pydantic
│   ├── routes/enterprises.py     # Rotas da API
│   ├── services/services.py      # Serviços de negócio
│   └── main.py                   # Registro das rotas
```

### Frontend
```
frontend/src/
├── types/
│   ├── enterprise.ts            # Tipos TypeScript
│   └── index.ts                 # Exportações dos tipos
├── services/
│   └── enterpriseService.ts     # Serviço de API
├── components/enterprises/
│   └── EnterpriseForm.tsx      # Formulário
├── pages/
│   └── Enterprises.tsx         # Página principal
├── App.tsx                      # Rotas
└── components/
    └── Sidebar.tsx             # Menu lateral
```

## Uso

### Criar Empreendimento
1. Acesse a página de Empreendimentos
2. Clique em "Novo Empreendimento"
3. Preencha os campos obrigatórios:
   - Selecione um cliente
   - Escolha o tipo de empreendimento
   - Digite o endereço completo
   - Informe as coordenadas UTM X e Y
   - Descreva a atividade desenvolvida
4. Clique em "Criar"

### Editar Empreendimento
1. Na listagem, clique em "Editar" no empreendimento desejado
2. Modifique os campos necessários
3. Clique em "Atualizar"

### Excluir Empreendimento
1. Na listagem, clique em "Excluir" no empreendimento desejado
2. Confirme a exclusão

## Validações

- Todos os campos são obrigatórios
- Cliente deve existir no sistema
- Coordenadas UTM devem ser números válidos
- Tipo de empreendimento deve ser uma das opções predefinidas

## Relacionamentos

- Um cliente pode ter múltiplos empreendimentos
- Cada empreendimento pertence a um único cliente
- A exclusão de um cliente não afeta os empreendimentos (relacionamento preservado)
