from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_active_user
from app.schemas.schemas import User
from app.services.services import EnvironmentalAgencyService, ProtocolTemplateService
import httpx
import os
from datetime import datetime

router = APIRouter()

@router.get("/agencies")
async def get_agencies_for_protocols(
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Lista órgãos ambientais disponíveis para criação de protocolos"""
    agencies = EnvironmentalAgencyService.get_agencies(db)
    return [
        {
            "id": agency.id,
            "name": agency.name,
            "acronym": agency.acronym,
            "jurisdiction": agency.jurisdiction
        }
        for agency in agencies
    ]

@router.get("/templates/{agency_id}")
async def get_templates_for_agency(
    agency_id: int,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Lista templates disponíveis para um órgão ambiental"""
    templates = ProtocolTemplateService.get_templates_by_agency(db, agency_id)
    return [
        {
            "id": template.id,
            "template_name": template.template_name,
            "template_type": template.template_type,
            "description": template.description
        }
        for template in templates
    ]

@router.post("/generate/{template_id}")
async def generate_protocol_document(
    template_id: int,
    form_data: dict,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Gera documento de protocolo usando LibreOffice API"""
    template = ProtocolTemplateService.get_template(db, template_id)
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Template não encontrado"
        )
    
    # Simular integração com LibreOffice API
    # Em um ambiente real, aqui você faria uma chamada para a API do LibreOffice
    try:
        # Dados mockados para demonstração
        document_data = {
            "template_id": template_id,
            "template_name": template.template_name,
            "template_type": template.template_type,
            "form_data": form_data,
            "generated_by": current_user.username,
            "generated_at": datetime.now().isoformat(),
            "status": "generated"
        }
        
        # Aqui você integraria com a API do LibreOffice
        # Exemplo de como seria:
        # async with httpx.AsyncClient() as client:
        #     response = await client.post(
        #         "http://localhost:8080/api/document/generate",
        #         json={
        #             "template_path": template.template_file_path,
        #             "data": form_data
        #         }
        #     )
        #     return response.json()
        
        return {
            "message": "Documento gerado com sucesso",
            "document_id": f"DOC_{template_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            "download_url": f"/api/protocols/download/{template_id}",
            "data": document_data
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erro ao gerar documento: {str(e)}"
        )

@router.get("/download/{template_id}")
async def download_protocol_document(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: 'User' = Depends(get_current_active_user)
):
    """Download do documento gerado"""
    template = ProtocolTemplateService.get_template(db, template_id)
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Template não encontrado"
        )
    
    # Simular download de arquivo
    # Em um ambiente real, você retornaria o arquivo gerado
    return {
        "message": "Download iniciado",
        "filename": f"{template.template_name}_{datetime.now().strftime('%Y%m%d')}.pdf",
        "download_url": f"/files/protocols/{template_id}/document.pdf"
    }
