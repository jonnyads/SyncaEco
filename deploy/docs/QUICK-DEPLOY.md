# 🚀 Deploy Rápido - SyncaEco

## ⚡ Deploy em 3 Passos

### 1. Configurar Variáveis
```bash
# Copie e edite o arquivo de configuração
cp env.production .env

# IMPORTANTE: Altere pelo menos:
# - DATABASE_URL (senha do banco)
# - SECRET_KEY (chave JWT forte)
# - CORS_ORIGINS (seu domínio)
```

### 2. Executar Deploy
```bash
# Windows
deploy-production.bat

# Linux/macOS
chmod +x deploy-production.sh
./deploy-production.sh
```

### 3. Acessar Sistema
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## 🔧 Comandos Úteis

```bash
# Ver logs
docker-compose logs -f

# Parar serviços
docker-compose down

# Reiniciar
docker-compose restart

# Backup banco
docker-compose exec database pg_dump -U ecomanager ecomanager_prod > backup.sql
```

## 📋 Checklist Pré-Deploy

- [ ] Docker instalado
- [ ] Docker Compose instalado
- [ ] Arquivo env.production configurado
- [ ] Chave secreta JWT forte
- [ ] Senha do banco forte
- [ ] Domínio configurado (se aplicável)
- [ ] SSL configurado (se aplicável)

## 🆘 Problemas Comuns

**Backend não inicia**: Verifique logs com `docker-compose logs backend`
**Frontend não carrega**: Verifique logs com `docker-compose logs frontend`
**Banco não conecta**: Verifique logs com `docker-compose logs database`

## 📞 Suporte

Para mais detalhes, consulte o arquivo `DEPLOY.md`
