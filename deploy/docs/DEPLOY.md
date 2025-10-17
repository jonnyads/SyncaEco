# 🚀 Deploy SyncaEco - Sistema de Gestão Ambiental

Este guia contém todas as instruções necessárias para fazer o deploy do sistema SyncaEco em produção.

## 📋 Pré-requisitos

### Software Necessário
- **Docker** (versão 20.10+)
- **Docker Compose** (versão 2.0+)
- **Git** (para clonar o repositório)

### Recursos de Sistema
- **CPU**: Mínimo 2 cores
- **RAM**: Mínimo 4GB (recomendado 8GB)
- **Disco**: Mínimo 20GB livres
- **Rede**: Portas 80, 443, 3000, 8000 disponíveis

## 🔧 Configuração Inicial

### 1. Configurar Variáveis de Ambiente

Copie o arquivo `env.production` e configure as seguintes variáveis:

```bash
# Database
DATABASE_URL=postgresql://ecomanager:SUA_SENHA_FORTE@localhost:5432/ecomanager_prod

# JWT - IMPORTANTE: Gere uma chave secreta forte!
SECRET_KEY=GERE_UMA_CHAVE_SECRETA_MUITO_FORTE_AQUI_PARA_PRODUCAO

# URLs de Produção
CORS_ORIGINS=["https://seudominio.com", "https://www.seudominio.com"]
BACKEND_URL=https://api.seudominio.com
FRONTEND_URL=https://seudominio.com
```

### 2. Gerar Chave Secreta JWT

Para gerar uma chave secreta forte, execute:

```bash
# Linux/macOS
openssl rand -hex 32

# Windows (PowerShell)
[System.Web.Security.Membership]::GeneratePassword(32, 0)
```

## 🐳 Deploy com Docker

### Deploy Automático

#### Windows
```bash
deploy-production.bat
```

#### Linux/macOS
```bash
chmod +x deploy-production.sh
./deploy-production.sh
```

### Deploy Manual

1. **Parar serviços existentes:**
```bash
docker-compose down
```

2. **Construir imagens:**
```bash
docker-compose build --no-cache
```

3. **Iniciar serviços:**
```bash
docker-compose up -d
```

4. **Verificar status:**
```bash
docker-compose ps
docker-compose logs -f
```

## 🌐 Configuração de Domínio

### 1. Configurar DNS
Aponte seu domínio para o servidor:
- `seudominio.com` → IP do servidor
- `api.seudominio.com` → IP do servidor

### 2. Configurar SSL/HTTPS

#### Com Let's Encrypt (Recomendado)
```bash
# Instalar Certbot
sudo apt install certbot

# Gerar certificado
sudo certbot certonly --standalone -d seudominio.com -d api.seudominio.com

# Copiar certificados para o projeto
sudo cp /etc/letsencrypt/live/seudominio.com/fullchain.pem ./ssl/
sudo cp /etc/letsencrypt/live/seudominio.com/privkey.pem ./ssl/
```

### 3. Atualizar Configurações
Atualize o arquivo `env.production` com suas URLs:
```bash
CORS_ORIGINS=["https://seudominio.com"]
BACKEND_URL=https://api.seudominio.com
FRONTEND_URL=https://seudominio.com
```

## 📊 Monitoramento

### URLs de Acesso
- **Frontend**: https://seudominio.com
- **Backend API**: https://api.seudominio.com
- **Documentação API**: https://api.seudominio.com/docs
- **Health Check**: https://api.seudominio.com/health

### Comandos Úteis

```bash
# Ver logs em tempo real
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f database

# Reiniciar serviços
docker-compose restart

# Parar todos os serviços
docker-compose down

# Backup do banco de dados
docker-compose exec database pg_dump -U ecomanager ecomanager_prod > backup.sql

# Restaurar backup
docker-compose exec -T database psql -U ecomanager ecomanager_prod < backup.sql
```

## 🔒 Segurança

### Checklist de Segurança
- [ ] Chave secreta JWT forte configurada
- [ ] Senha do banco de dados forte
- [ ] SSL/HTTPS configurado
- [ ] Firewall configurado (apenas portas necessárias)
- [ ] Backup automático configurado
- [ ] Logs de segurança monitorados

### Configurações de Firewall
```bash
# Permitir apenas portas necessárias
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp  # SSH
sudo ufw enable
```

## 📈 Performance

### Otimizações Recomendadas
- Configure um CDN para assets estáticos
- Use Redis para cache (opcional)
- Configure backup automático
- Monitore uso de recursos

### Monitoramento de Recursos
```bash
# Ver uso de recursos
docker stats

# Ver espaço em disco
df -h

# Ver logs de sistema
journalctl -f
```

## 🆘 Solução de Problemas

### Problemas Comuns

#### Backend não inicia
```bash
# Verificar logs
docker-compose logs backend

# Verificar banco de dados
docker-compose logs database

# Verificar conectividade
docker-compose exec backend ping database
```

#### Frontend não carrega
```bash
# Verificar build
docker-compose logs frontend

# Verificar nginx
docker-compose logs nginx
```

#### Banco de dados não conecta
```bash
# Verificar se PostgreSQL está rodando
docker-compose exec database pg_isready

# Testar conexão
docker-compose exec backend python -c "from app.core.database import engine; print(engine.url)"
```

## 📞 Suporte

Para suporte técnico:
- Verifique os logs: `docker-compose logs -f`
- Consulte a documentação da API: `/docs`
- Verifique o status dos serviços: `docker-compose ps`

---

**Importante**: Sempre faça backup antes de atualizações e teste em ambiente de desenvolvimento primeiro!
