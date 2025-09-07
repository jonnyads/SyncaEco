# Fluxo Integrado - Sistema EcoManager

## 🎯 Visão Geral

O sistema agora possui um fluxo integrado completo que segue a sequência:

**Cliente → Empreendimento → Processo → Licença**

Cada etapa é dependente da anterior, criando um fluxo lógico e organizado para o licenciamento ambiental.

## 📋 Estrutura do Fluxo

### 1. **Cliente** 👤
- **O que é**: Cadastro inicial do cliente (pessoa física ou jurídica)
- **Campos**: Nome, documento (CPF/CNPJ), contatos, endereço completo
- **Status**: Sempre concluído (primeira etapa)

### 2. **Empreendimento** 🏢
- **O que é**: Cadastro do empreendimento vinculado ao cliente
- **Campos**: Cliente (seleção), tipo, endereço, coordenadas UTM, descrição da atividade
- **Dependência**: Requer cliente cadastrado
- **Status**: Concluído quando pelo menos 1 empreendimento é cadastrado

### 3. **Processo** 📄
- **O que é**: Processo de licenciamento vinculado ao empreendimento
- **Campos**: Título, descrição, status, prioridade, prazo, empreendimento (seleção)
- **Dependência**: Requer empreendimento cadastrado
- **Status**: Concluído quando pelo menos 1 processo é criado

### 4. **Licença** 🏆
- **O que é**: Licença ambiental emitida baseada no processo
- **Campos**: Número da licença, processo (seleção), datas, condicionantes
- **Dependência**: Requer processo aprovado
- **Status**: Concluído quando licença é emitida

## 🔗 Relacionamentos no Banco de Dados

```sql
clients (1) → (N) enterprises
enterprises (1) → (N) processes  
processes (1) → (N) licenses
```

### Estrutura das Tabelas:

**clients**
- `id` (PK)
- `name`, `document`, `email`, `phone`, `address`, etc.

**enterprises**
- `id` (PK)
- `client_id` (FK → clients.id)
- `enterprise_type`, `address`, `utm_x`, `utm_y`, `activity_description`

**processes**
- `id` (PK)
- `enterprise_id` (FK → enterprises.id) ← **NOVO CAMPO**
- `title`, `description`, `status`, `priority`, `due_date`

**licenses**
- `id` (PK)
- `process_id` (FK → processes.id)
- `license_number`, `process_number`, `emission_date`, `validity_date`

## 🚀 Como Usar o Fluxo Integrado

### 1. Cadastrar Cliente
```typescript
// Acesse /clients
// Clique em "Novo Cliente"
// Preencha todos os dados obrigatórios
// Salve o cliente
```

### 2. Cadastrar Empreendimento
```typescript
// Acesse /enterprises
// Clique em "Novo Empreendimento"
// Selecione o cliente no dropdown
// Preencha dados do empreendimento
// Salve o empreendimento
```

### 3. Criar Processo
```typescript
// Acesse /processes
// Clique em "Novo Processo"
// Selecione o empreendimento no dropdown
// Preencha dados do processo
// Salve o processo
```

### 4. Emitir Licença
```typescript
// Acesse /licenses
// Clique em "Nova Licença"
// Selecione o processo no dropdown
// Preencha dados da licença
// Salve a licença
```

## 📊 Componente ClientFlow

O componente `ClientFlow` mostra o progresso completo de um cliente:

- **Status Visual**: Ícones coloridos indicam o progresso
- **Dados Detalhados**: Lista todos os itens de cada etapa
- **Ações Contextuais**: Botões para próxima ação disponível
- **Resumo**: Contadores de cada etapa

### Exemplo de Uso:
```tsx
<ClientFlow clientId={1} />
```

## 🔧 Implementação Técnica

### Backend (FastAPI)
- ✅ Modelos atualizados com relacionamentos
- ✅ Schemas Pydantic para validação
- ✅ Rotas CRUD para todas as entidades
- ✅ Serviços de negócio implementados

### Frontend (React + TypeScript)
- ✅ Tipos unificados para Client
- ✅ Serviços mockados funcionais
- ✅ Componente de fluxo visual
- ✅ Integração entre módulos

### Banco de Dados
- ✅ Script de migração completo
- ✅ Relacionamentos configurados
- ✅ Dados de exemplo inseridos
- ✅ Índices para performance

## 📈 Benefícios da Integração

1. **Fluxo Lógico**: Sequência natural de licenciamento
2. **Dados Consistentes**: Uma única fonte de verdade para clientes
3. **Rastreabilidade**: Histórico completo do processo
4. **Interface Intuitiva**: Usuário vê progresso visual
5. **Validação Automática**: Campos obrigatórios em cada etapa
6. **Relatórios**: Dados integrados para análises

## 🎯 Próximos Passos

1. **Implementar ProcessForm** com seleção de Enterprise
2. **Implementar LicenseForm** com seleção de Process
3. **Criar Dashboard** com visão geral do fluxo
4. **Adicionar Relatórios** por cliente/empreendimento
5. **Implementar Notificações** para prazos
6. **Criar Workflow** de aprovação

## 📝 Exemplo de Dados

```json
{
  "client": {
    "id": 1,
    "name": "Empresa ABC Ltda",
    "document": "12.345.678/0001-90"
  },
  "enterprises": [
    {
      "id": 1,
      "client_id": 1,
      "enterprise_type": "industrial",
      "address": "Rua das Flores, 123"
    }
  ],
  "processes": [
    {
      "id": 1,
      "enterprise_id": 1,
      "title": "Licenciamento Ambiental",
      "status": "approved"
    }
  ],
  "licenses": [
    {
      "id": 1,
      "process_id": 1,
      "license_number": "LIC-2024-001",
      "validity_date": "2025-01-15"
    }
  ]
}
```

Este fluxo integrado garante que todos os dados estejam conectados e que o processo de licenciamento seja seguido de forma organizada e eficiente! 🚀
