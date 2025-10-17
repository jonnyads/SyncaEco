# SyncaEco - Sistema de Gestão Ambiental

## 📋 Visão Geral

O SyncaEco é um sistema completo de gestão ambiental desenvolvido para empresas que precisam gerenciar processos ambientais, licenças, monitoramento e conformidade regulatória.

## 🚀 Instalação Rápida

### Pré-requisitos

- **Python 3.11+** - [Download](https://www.python.org/downloads/)
- **Node.js 18+** - [Download](https://nodejs.org/)
- **Git** (opcional) - [Download](https://git-scm.com/)

### Instalação Automática

1. **Execute o instalador:**
   ```bash
   install.bat
   ```

2. **Aguarde a instalação completa** (pode levar alguns minutos)

3. **Inicie o sistema:**
   ```bash
   start-completo.bat
   ```

### Acesso ao Sistema

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **Documentação API:** http://localhost:8000/docs

### Credenciais Padrão

- **Usuário:** admin
- **Senha:** admin123

## 🛠️ Instalação Manual

### Backend (Python/FastAPI)

1. **Criar ambiente virtual:**
   ```bash
   python -m venv venv
   ```

2. **Ativar ambiente virtual:**
   ```bash
   venv\Scripts\activate.bat
   ```

3. **Instalar dependências:**
   ```bash
   pip install -r backend\requirements.txt
   ```

4. **Inicializar banco de dados:**
   ```bash
   python backend\migrate_db.py
   ```

5. **Iniciar servidor:**
   ```bash
   python -m uvicorn backend.app.main:app --reload --port 8000
   ```

### Frontend (React/TypeScript)

1. **Instalar dependências:**
   ```bash
   cd frontend
   npm install
   ```

2. **Iniciar servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

## 📁 Estrutura do Projeto

```
Final/
├── backend/                 # API Backend (FastAPI)
│   ├── app/
│   │   ├── core/          # Configurações centrais
│   │   ├── models/        # Modelos de dados
│   │   ├── routes/        # Endpoints da API
│   │   ├── schemas/        # Schemas de validação
│   │   └── services/      # Lógica de negócio
│   ├── requirements.txt    # Dependências Python
│   └── migrate_db.py      # Script de migração
├── frontend/               # Interface Frontend (React)
│   ├── src/
│   │   ├── components/     # Componentes React
│   │   ├── pages/         # Páginas da aplicação
│   │   ├── services/      # Serviços de API
│   │   └── types/         # Tipos TypeScript
│   └── package.json       # Dependências Node.js
├── scripts/               # Scripts SQL de migração
├── docs/                 # Documentação
├── install.bat           # Instalador automático
├── start.bat            # Iniciar sistema
├── start-completo.bat    # Iniciar sistema completo
└── check-system.bat     # Verificar sistema
```

## 🔧 Scripts Disponíveis

### Windows (.bat)

- **`install.bat`** - Instalação completa automática
- **`start.bat`** - Iniciar sistema (modo simples)
- **`start-completo.bat`** - Iniciar sistema completo com verificações
- **`check-system.bat`** - Verificar status do sistema

### Comandos Manuais

#### Backend
```bash
# Ativar ambiente virtual
venv\Scripts\activate.bat

# Iniciar servidor
python -m uvicorn backend.app.main:app --reload --port 8000

# Executar migrações
python backend\migrate_db.py
```

#### Frontend
```bash
# Instalar dependências
cd frontend && npm install

# Iniciar desenvolvimento
npm run dev

# Build para produção
npm run build
```

## 🌐 Funcionalidades

### Módulos Principais

- **Dashboard** - Visão geral do sistema
- **Empresas** - Gestão de empresas clientes
- **Licenças** - Controle de licenças ambientais
- **Processos** - Acompanhamento de processos
- **Monitoramento** - Dados de monitoramento ambiental
- **Alertas** - Sistema de notificações
- **Calendário** - Prazos e eventos
- **Configurações** - Parâmetros do sistema

### Recursos Técnicos

- **API REST** completa com FastAPI
- **Interface moderna** com React + TypeScript
- **Banco de dados** SQLite (fácil deploy)
- **Autenticação** JWT segura
- **Responsivo** para desktop e mobile
- **Documentação** automática da API

## 🔒 Segurança

- Autenticação JWT
- Validação de dados com Pydantic
- CORS configurado
- Sanitização de inputs
- Controle de acesso por usuário

## 📊 Banco de Dados

O sistema utiliza SQLite por padrão, facilitando o deploy. As tabelas principais incluem:

- **users** - Usuários do sistema
- **enterprises** - Empresas clientes
- **licenses** - Licenças ambientais
- **processes** - Processos ambientais
- **alerts** - Alertas e notificações
- **monitoring** - Dados de monitoramento

## 🚨 Solução de Problemas

### Problemas Comuns

1. **Erro de porta em uso:**
   - Backend: Altere a porta em `start.bat` (linha com `--port 8000`)
   - Frontend: Altere em `frontend/vite.config.ts`

2. **Erro de dependências:**
   - Execute `install.bat` novamente
   - Ou reinstale manualmente: `pip install -r backend/requirements.txt`

3. **Banco de dados corrompido:**
   - Delete `backend/ecomanager.db`
   - Execute `python backend/migrate_db.py`

4. **Frontend não carrega:**
   - Verifique se o backend está rodando
   - Confirme a URL da API em `frontend/src/services/api.ts`

### Logs e Debug

- **Backend:** Logs aparecem no terminal onde foi iniciado
- **Frontend:** Use F12 no navegador para ver erros
- **API:** Acesse http://localhost:8000/docs para testar endpoints

## 📞 Suporte

Para suporte técnico ou dúvidas:

1. Verifique a documentação em `docs/`
2. Execute `check-system.bat` para diagnóstico
3. Consulte os logs de erro
4. Entre em contato com a equipe de desenvolvimento

## 🔄 Atualizações

Para atualizar o sistema:

1. Faça backup do banco de dados (`backend/ecomanager.db`)
2. Substitua os arquivos do sistema
3. Execute `install.bat` para atualizar dependências
4. Restaure o banco de dados se necessário

---

**SyncaEco v1.0** - Sistema de Gestão Ambiental
Desenvolvido com ❤️ para facilitar a gestão ambiental empresarial.
