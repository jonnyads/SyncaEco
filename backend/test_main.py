from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="EcoManager API",
    description="API para Sistema de Gestão Ambiental",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]
)

@app.get("/")
async def root():
    return {"message": "EcoManager API - Sistema de Gestão Ambiental"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ecomanager-api"}

# Rotas de licenças diretamente no main
@app.get("/api/licenses/")
def get_licenses():
    """Listar todas as licenças"""
    return [
        {
            "id": 1,
            "process_number": "LIC-2024-001",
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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003)
