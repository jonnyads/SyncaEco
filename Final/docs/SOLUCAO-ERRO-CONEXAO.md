# 🔧 Solução para Erro de Conexão com Backend

## ❌ Problema Identificado
```
POST http://localhost:8000/api/environmental-agencies/ net::ERR_CONNECTION_REFUSED
```

Este erro indica que o backend não está rodando na porta 8000.

## ✅ Soluções Disponíveis

### 1. **Solução Rápida - Scripts Automáticos**

Execute um dos scripts abaixo na raiz do projeto:

```bash
# Verificar e iniciar backend automaticamente
check-backend.bat

# Ou executar migrações e iniciar
migrate-database.bat

# Ou testar conexão
test-connection.bat
```

### 2. **Solução Manual - Passo a Passo**

#### **Passo 1: Verificar se o Backend está Rodando**
```bash
# Testar se o backend responde
curl http://localhost:8000/health
```

#### **Passo 2: Se não estiver rodando, iniciar o Backend**
```bash
cd backend

# Ativar ambiente virtual
venv\Scripts\activate.bat

# Instalar dependências (se necessário)
pip install fastapi uvicorn sqlalchemy pydantic pydantic-settings email-validator python-jose passlib python-multipart python-dotenv

# Executar migrações do banco
sqlite3 ecomanager.db < ..\scripts\migration-protocols.sql

# Iniciar servidor
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### **Passo 3: Verificar se as Tabelas Existem**
```bash
# Verificar estrutura do banco
sqlite3 backend\ecomanager.db ".schema environmental_agencies"
sqlite3 backend\ecomanager.db ".schema protocol_templates"
```

### 3. **Solução Completa - Reiniciar Tudo**

Execute o script principal:
```bash
start-completo.bat
```

Este script irá:
- Verificar dependências
- Configurar backend e frontend
- Executar migrações
- Iniciar ambos os serviços

## 🔍 Verificações Adicionais

### **Verificar Portas em Uso**
```bash
# Verificar se a porta 8000 está em uso
netstat -an | findstr :8000
```

### **Verificar Logs do Backend**
Se o backend estiver rodando mas com erro, verifique os logs no terminal onde ele está executando.

### **Verificar Banco de Dados**
```bash
# Verificar se o banco existe
dir backend\ecomanager.db

# Verificar dados
sqlite3 backend\ecomanager.db "SELECT COUNT(*) FROM environmental_agencies;"
```

## 📋 Checklist de Resolução

- [ ] Backend está rodando na porta 8000
- [ ] Banco de dados existe (`backend\ecomanager.db`)
- [ ] Tabelas foram criadas (`environmental_agencies`, `protocol_templates`)
- [ ] Migrações foram executadas
- [ ] Dependências estão instaladas
- [ ] CORS está configurado corretamente

## 🚀 URLs Importantes

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

## 💡 Dicas

1. **Sempre execute as migrações** antes de usar o sistema
2. **Verifique os logs** se houver erros
3. **Use os scripts automáticos** para facilitar o processo
4. **Mantenha o backend rodando** enquanto usa o frontend

## 🆘 Se Nada Funcionar

1. Feche todos os terminais
2. Execute `start-completo.bat`
3. Aguarde a inicialização completa
4. Teste novamente o cadastro de órgãos ambientais

---

**Nota**: O erro `ERR_CONNECTION_REFUSED` sempre indica que o backend não está rodando ou não está acessível na porta especificada.
