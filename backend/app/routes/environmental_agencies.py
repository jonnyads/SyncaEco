from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_active_user
from app.schemas.schemas import (
    EnvironmentalAgency, 
    EnvironmentalAgencyCreate, 
    EnvironmentalAgencyUpdate
)
from app.models.models import EnvironmentalAgency as EnvironmentalAgencyModel
from app.services.services import EnvironmentalAgencyService
from app.schemas.schemas import User

router = APIRouter()

@router.get("/", response_model=List[EnvironmentalAgency])
async def get_environmental_agencies(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Lista todos os órgãos ambientais ativos"""
    agencies = EnvironmentalAgencyService.get_agencies(db, skip=skip, limit=limit)
    return agencies

@router.get("/{agency_id}", response_model=EnvironmentalAgency)
async def get_environmental_agency(
    agency_id: int,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Obtém um órgão ambiental específico"""
    agency = EnvironmentalAgencyService.get_agency(db, agency_id)
    if not agency:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Órgão ambiental não encontrado"
        )
    return agency

@router.post("/", response_model=EnvironmentalAgency)
async def create_environmental_agency(
    agency: EnvironmentalAgencyCreate,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Cria um novo órgão ambiental"""
    # Verificar se já existe um órgão com a mesma sigla
    existing_agency = db.query(EnvironmentalAgencyModel).filter(
        EnvironmentalAgencyModel.acronym == agency.acronym
    ).first()
    
    if existing_agency:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Já existe um órgão ambiental com esta sigla"
        )
    
    return EnvironmentalAgencyService.create_agency(db, agency)

@router.put("/{agency_id}", response_model=EnvironmentalAgency)
async def update_environmental_agency(
    agency_id: int,
    agency: EnvironmentalAgencyUpdate,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Atualiza um órgão ambiental"""
    updated_agency = EnvironmentalAgencyService.update_agency(db, agency_id, agency)
    if not updated_agency:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Órgão ambiental não encontrado"
        )
    return updated_agency

@router.delete("/{agency_id}")
async def delete_environmental_agency(
    agency_id: int,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Desativa um órgão ambiental"""
    success = EnvironmentalAgencyService.delete_agency(db, agency_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Órgão ambiental não encontrado"
        )
    return {"message": "Órgão ambiental desativado com sucesso"}
