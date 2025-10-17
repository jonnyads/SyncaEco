from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_active_user
from app.schemas.schemas import (
    ProtocolTemplate, 
    ProtocolTemplateCreate, 
    ProtocolTemplateUpdate
)
from app.models.models import ProtocolTemplate as ProtocolTemplateModel
from app.services.services import ProtocolTemplateService
from app.schemas.schemas import User

router = APIRouter()

@router.get("/agency/{agency_id}", response_model=List[ProtocolTemplate])
async def get_templates_by_agency(
    agency_id: int,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Lista todos os templates de protocolo de um órgão ambiental"""
    templates = ProtocolTemplateService.get_templates_by_agency(db, agency_id)
    return templates

@router.get("/{template_id}", response_model=ProtocolTemplate)
async def get_protocol_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Obtém um template de protocolo específico"""
    template = ProtocolTemplateService.get_template(db, template_id)
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Template de protocolo não encontrado"
        )
    return template

@router.post("/", response_model=ProtocolTemplate)
async def create_protocol_template(
    template: ProtocolTemplateCreate,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Cria um novo template de protocolo"""
    return ProtocolTemplateService.create_template(db, template)

@router.put("/{template_id}", response_model=ProtocolTemplate)
async def update_protocol_template(
    template_id: int,
    template: ProtocolTemplateUpdate,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Atualiza um template de protocolo"""
    updated_template = ProtocolTemplateService.update_template(db, template_id, template)
    if not updated_template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Template de protocolo não encontrado"
        )
    return updated_template

@router.delete("/{template_id}")
async def delete_protocol_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Desativa um template de protocolo"""
    success = ProtocolTemplateService.delete_template(db, template_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Template de protocolo não encontrado"
        )
    return {"message": "Template de protocolo desativado com sucesso"}
