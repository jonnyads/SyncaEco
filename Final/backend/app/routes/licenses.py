from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.models import License, LicenseCondition, Process, User
from app.schemas.schemas import (
    LicenseCreate, 
    LicenseUpdate, 
    License as LicenseSchema,
    LicenseWithProcess,
    LicenseConditionCreate,
    LicenseConditionUpdate,
    LicenseCondition as LicenseConditionSchema
)
from app.core.security import get_current_user

router = APIRouter(prefix="/licenses", tags=["licenses"])

@router.get("/", response_model=List[LicenseWithProcess])
def get_licenses(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Listar todas as licenças"""
    licenses = db.query(License).offset(skip).limit(limit).all()
    return licenses

@router.get("/{license_id}", response_model=LicenseWithProcess)
def get_license(
    license_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Obter uma licença específica"""
    license = db.query(License).filter(License.id == license_id).first()
    if not license:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Licença não encontrada"
        )
    return license

@router.post("/", response_model=LicenseSchema)
def create_license(
    license_data: LicenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Criar uma nova licença"""
    
    # Verificar se o processo existe
    process = db.query(Process).filter(Process.id == license_data.process_id).first()
    if not process:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Processo não encontrado"
        )
    
    # Verificar se o número do processo já existe
    existing_license = db.query(License).filter(
        License.process_number == license_data.process_number
    ).first()
    if existing_license:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Já existe uma licença com este número de processo"
        )
    
    # Criar a licença
    db_license = License(
        process_number=license_data.process_number,
        process_id=license_data.process_id,
        client_name=license_data.client_name,
        client_document=license_data.client_document,
        municipality=license_data.municipality,
        utm_x=license_data.utm_x,
        utm_y=license_data.utm_y,
        emission_date=license_data.emission_date,
        validity_date=license_data.validity_date,
        created_by_id=current_user.id
    )
    
    db.add(db_license)
    db.flush()  # Para obter o ID da licença
    
    # Criar as condicionantes
    for condition_data in license_data.conditions:
        db_condition = LicenseCondition(
            license_id=db_license.id,
            description=condition_data.description,
            deadline=condition_data.deadline,
            status=condition_data.status
        )
        db.add(db_condition)
    
    db.commit()
    db.refresh(db_license)
    return db_license

@router.put("/{license_id}", response_model=LicenseSchema)
def update_license(
    license_id: int,
    license_data: LicenseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Atualizar uma licença"""
    db_license = db.query(License).filter(License.id == license_id).first()
    if not db_license:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Licença não encontrada"
        )
    
    # Verificar se o número do processo já existe (se foi alterado)
    if license_data.process_number and license_data.process_number != db_license.process_number:
        existing_license = db.query(License).filter(
            License.process_number == license_data.process_number
        ).first()
        if existing_license:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Já existe uma licença com este número de processo"
            )
    
    # Atualizar campos
    update_data = license_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_license, field, value)
    
    db.commit()
    db.refresh(db_license)
    return db_license

@router.delete("/{license_id}")
def delete_license(
    license_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Deletar uma licença"""
    db_license = db.query(License).filter(License.id == license_id).first()
    if not db_license:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Licença não encontrada"
        )
    
    db.delete(db_license)
    db.commit()
    return {"message": "Licença deletada com sucesso"}

# Rotas para condicionantes
@router.post("/{license_id}/conditions", response_model=LicenseConditionSchema)
def create_license_condition(
    license_id: int,
    condition_data: LicenseConditionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Adicionar uma condicionante a uma licença"""
    # Verificar se a licença existe
    license = db.query(License).filter(License.id == license_id).first()
    if not license:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Licença não encontrada"
        )
    
    db_condition = LicenseCondition(
        license_id=license_id,
        description=condition_data.description,
        deadline=condition_data.deadline,
        status=condition_data.status
    )
    
    db.add(db_condition)
    db.commit()
    db.refresh(db_condition)
    return db_condition

@router.put("/conditions/{condition_id}", response_model=LicenseConditionSchema)
def update_license_condition(
    condition_id: int,
    condition_data: LicenseConditionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Atualizar uma condicionante"""
    db_condition = db.query(LicenseCondition).filter(
        LicenseCondition.id == condition_id
    ).first()
    if not db_condition:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Condicionante não encontrada"
        )
    
    update_data = condition_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_condition, field, value)
    
    db.commit()
    db.refresh(db_condition)
    return db_condition

@router.delete("/conditions/{condition_id}")
def delete_license_condition(
    condition_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Deletar uma condicionante"""
    db_condition = db.query(LicenseCondition).filter(
        LicenseCondition.id == condition_id
    ).first()
    if not db_condition:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Condicionante não encontrada"
        )
    
    db.delete(db_condition)
    db.commit()
    return {"message": "Condicionante deletada com sucesso"}

# Rota para obter processos disponíveis
@router.get("/processes/available", response_model=List[dict])
def get_available_processes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Obter lista de processos disponíveis para vincular a licenças"""
    processes = db.query(Process).filter(Process.status == "approved").all()
    return [
        {
            "id": process.id,
            "title": process.title,
            "description": process.description,
            "status": process.status
        }
        for process in processes
    ]
