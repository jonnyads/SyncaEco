from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_active_user
from app.schemas.schemas import Enterprise, EnterpriseCreate, EnterpriseUpdate, Client
from app.models.models import Enterprise as EnterpriseModel, Client as ClientModel
from app.services.services import EnterpriseService

router = APIRouter()

@router.get("/", response_model=List[Enterprise])
async def get_enterprises(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Lista todos os empreendimentos"""
    enterprises = EnterpriseService.get_enterprises(db, skip=skip, limit=limit)
    return enterprises

@router.get("/{enterprise_id}", response_model=Enterprise)
async def get_enterprise(
    enterprise_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Busca um empreendimento específico"""
    enterprise = EnterpriseService.get_enterprise(db, enterprise_id=enterprise_id)
    if enterprise is None:
        raise HTTPException(status_code=404, detail="Empreendimento não encontrado")
    return enterprise

@router.post("/", response_model=Enterprise)
async def create_enterprise(
    enterprise: EnterpriseCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Cria um novo empreendimento"""
    # Verifica se o cliente existe
    client = db.query(ClientModel).filter(ClientModel.id == enterprise.client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    
    return EnterpriseService.create_enterprise(db=db, enterprise=enterprise)

@router.put("/{enterprise_id}", response_model=Enterprise)
async def update_enterprise(
    enterprise_id: int,
    enterprise: EnterpriseUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Atualiza um empreendimento"""
    db_enterprise = EnterpriseService.get_enterprise(db, enterprise_id=enterprise_id)
    if db_enterprise is None:
        raise HTTPException(status_code=404, detail="Empreendimento não encontrado")
    
    # Se está atualizando o cliente, verifica se existe
    if enterprise.client_id:
        client = db.query(ClientModel).filter(ClientModel.id == enterprise.client_id).first()
        if not client:
            raise HTTPException(status_code=404, detail="Cliente não encontrado")
    
    return EnterpriseService.update_enterprise(db=db, enterprise_id=enterprise_id, enterprise=enterprise)

@router.delete("/{enterprise_id}")
async def delete_enterprise(
    enterprise_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Remove um empreendimento"""
    db_enterprise = EnterpriseService.get_enterprise(db, enterprise_id=enterprise_id)
    if db_enterprise is None:
        raise HTTPException(status_code=404, detail="Empreendimento não encontrado")
    
    EnterpriseService.delete_enterprise(db=db, enterprise_id=enterprise_id)
    return {"message": "Empreendimento removido com sucesso"}

@router.get("/clients/", response_model=List[Client])
async def get_clients(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Lista todos os clientes para seleção no formulário"""
    clients = db.query(ClientModel).all()
    return clients
