from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.routes import auth, dashboard, processes, monitoring, water_resources, flora_fauna, team, locations, alerts, settings as settings_routes, enterprises, clients

app = FastAPI(
    title="EcoManager API",
    description="API para Sistema de Gestão Ambiental",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Incluir rotas
app.include_router(auth.router, prefix="/api/auth", tags=["Autenticação"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])
app.include_router(processes.router, prefix="/api/processes", tags=["Processos"])
app.include_router(monitoring.router, prefix="/api/monitoring", tags=["Monitoramento"])
app.include_router(water_resources.router, prefix="/api/water-resources", tags=["Recursos Hídricos"])
app.include_router(flora_fauna.router, prefix="/api/flora-fauna", tags=["Flora & Fauna"])
app.include_router(team.router, prefix="/api/team", tags=["Equipe"])
app.include_router(locations.router, prefix="/api/locations", tags=["Localizações"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["Alertas"])
app.include_router(settings_routes.router, prefix="/api/settings", tags=["Configurações"])
app.include_router(enterprises.router, prefix="/api/enterprises", tags=["Empreendimentos"])
app.include_router(clients.router, prefix="/api/clients", tags=["Clientes"])

# Rotas de licenças diretamente no main
@app.get("/api/licenses/")
def get_licenses():
    """Listar todas as licenças"""
    return [
        {
            "id": 1,
            "license_number": "LIC-2024-001",
            "process_number": "PROC-2024-001",
            "process_id": 1,
            "client_name": "Empresa ABC Ltda",
            "client_document": "12.345.678/0001-90",
            "municipality": "São Paulo",
            "utm_x": 123456.78,
            "utm_y": 9876543.21,
            "emission_date": "2024-01-15T00:00:00",
            "validity_date": "2025-01-15T00:00:00",
            "created_by_id": 1,
            "created_at": "2024-01-15T00:00:00",
            "updated_at": None,
            "conditions": []
        },
        {
            "id": 2,
            "license_number": "LIC-2024-002",
            "process_number": "PROC-2024-002",
            "process_id": 2,
            "client_name": "João Silva",
            "client_document": "123.456.789-00",
            "municipality": "Rio de Janeiro",
            "utm_x": 234567.89,
            "utm_y": 8765432.10,
            "emission_date": "2024-02-01T00:00:00",
            "validity_date": "2025-02-01T00:00:00",
            "created_by_id": 1,
            "created_at": "2024-02-01T00:00:00",
            "updated_at": None,
            "conditions": []
        }
    ]

@app.get("/api/licenses/processes/available")
def get_available_processes():
    """Obter lista de processos disponíveis para vincular a licenças"""
    return [
        {
            "id": 1,
            "title": "Licenciamento Ambiental - Área Industrial",
            "description": "Processo de licenciamento para nova área industrial",
            "status": "approved"
        },
        {
            "id": 2,
            "title": "Monitoramento de Qualidade da Água",
            "description": "Monitoramento contínuo da qualidade da água",
            "status": "approved"
        }
    ]

@app.get("/")
async def root():
    return {"message": "EcoManager API - Sistema de Gestão Ambiental"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ecomanager-api"}

# Configurar CORS para permitir requisições do frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Origem do frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]
)
