from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_active_user
from app.schemas.schemas import Client, ClientCreate, ClientUpdate
from app.models.models import Client as ClientModel
from app.services.services import ClientService

router = APIRouter()

@router.get("/", response_model=List[Client])
async def get_clients(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Lista todos os clientes"""
    clients = ClientService.get_clients(db, skip=skip, limit=limit)
    return clients

@router.get("/{client_id}", response_model=Client)
async def get_client(
    client_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Busca um cliente específico"""
    client = ClientService.get_client(db, client_id=client_id)
    if client is None:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    return client

@router.post("/", response_model=Client)
async def create_client(
    client: ClientCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Cria um novo cliente"""
    return ClientService.create_client(db=db, client=client)

@router.put("/{client_id}", response_model=Client)
async def update_client(
    client_id: int,
    client: ClientUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Atualiza um cliente"""
    db_client = ClientService.get_client(db, client_id=client_id)
    if db_client is None:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    
    return ClientService.update_client(db=db, client_id=client_id, client=client)

@router.delete("/{client_id}")
async def delete_client(
    client_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Remove um cliente"""
    db_client = ClientService.get_client(db, client_id=client_id)
    if db_client is None:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    
    ClientService.delete_client(db=db, client_id=client_id)
    return {"message": "Cliente removido com sucesso"}
