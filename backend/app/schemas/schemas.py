from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.models.models import UserRole, ProcessStatus, AlertType, EnterpriseType

# User Schemas
class UserBase(BaseModel):
    email: str
    username: str
    full_name: str
    role: UserRole = UserRole.VIEWER

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    email: Optional[str] = None
    username: Optional[str] = None
    full_name: Optional[str] = None
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None

class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Process Schemas
class ProcessBase(BaseModel):
    process_number: str
    protocol_date: datetime
    process_type: str
    sub_type: Optional[str] = None
    object: str
    client: Optional[str] = None
    municipality: str
    status: Optional[str] = "Em Andamento"
    responsible_technician: Optional[str] = None
    observations: Optional[str] = None
    enterprise_id: Optional[int] = None

class ProcessCreate(ProcessBase):
    pass

class ProcessUpdate(BaseModel):
    process_number: Optional[str] = None
    protocol_date: Optional[datetime] = None
    process_type: Optional[str] = None
    sub_type: Optional[str] = None
    object: Optional[str] = None
    client: Optional[str] = None
    municipality: Optional[str] = None
    status: Optional[str] = None
    responsible_technician: Optional[str] = None
    observations: Optional[str] = None
    enterprise_id: Optional[int] = None

class Process(ProcessBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    created_by: Optional[User] = None
    enterprise: Optional['Enterprise'] = None

    class Config:
        from_attributes = True

# Location Schemas
class LocationBase(BaseModel):
    name: str
    description: str
    latitude: float
    longitude: float
    address: str

class LocationCreate(LocationBase):
    pass

class LocationUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    address: Optional[str] = None

class Location(LocationBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Alert Schemas
class AlertBase(BaseModel):
    title: str
    message: str
    alert_type: AlertType
    location_id: int

class AlertCreate(AlertBase):
    pass

class AlertUpdate(BaseModel):
    title: Optional[str] = None
    message: Optional[str] = None
    alert_type: Optional[AlertType] = None
    location_id: Optional[int] = None
    is_read: Optional[bool] = None

class Alert(AlertBase):
    id: int
    user_id: int
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Environmental Metric Schemas
class EnvironmentalMetricBase(BaseModel):
    metric_type: str
    value: float
    unit: str
    location_id: int

class EnvironmentalMetricCreate(EnvironmentalMetricBase):
    pass

class EnvironmentalMetric(EnvironmentalMetricBase):
    id: int
    recorded_at: datetime

    class Config:
        from_attributes = True

# Authentication Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Dashboard Schemas
class DashboardMetrics(BaseModel):
    air_quality: str
    air_quality_trend: str
    water_resources: str
    water_resources_trend: str
    vegetation_cover: str
    vegetation_cover_trend: str
    active_alerts: int
    active_alerts_trend: str

class DashboardData(BaseModel):
    metrics: DashboardMetrics
    recent_processes: List[Process]
    recent_alerts: List[Alert]

# License Condition Schemas
class LicenseConditionBase(BaseModel):
    description: str
    deadline: datetime
    status: str = "pending"

class LicenseConditionCreate(LicenseConditionBase):
    pass

class LicenseConditionUpdate(BaseModel):
    description: Optional[str] = None
    deadline: Optional[datetime] = None
    status: Optional[str] = None

class LicenseCondition(LicenseConditionBase):
    id: int
    license_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# License Schemas
class LicenseBase(BaseModel):
    license_number: str
    process_number: str
    process_id: int
    client_name: str
    client_document: str
    municipality: str
    utm_x: float
    utm_y: float
    emission_date: datetime
    validity_date: datetime

class LicenseCreate(LicenseBase):
    conditions: List[LicenseConditionCreate] = []

class LicenseUpdate(BaseModel):
    license_number: Optional[str] = None
    process_number: Optional[str] = None
    process_id: Optional[int] = None
    client_name: Optional[str] = None
    client_document: Optional[str] = None
    municipality: Optional[str] = None
    utm_x: Optional[float] = None
    utm_y: Optional[float] = None
    emission_date: Optional[datetime] = None
    validity_date: Optional[datetime] = None

class License(LicenseBase):
    id: int
    created_by_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    conditions: List[LicenseCondition] = []

    class Config:
        from_attributes = True

class LicenseWithProcess(License):
    process: Optional[Process] = None

# Client Schemas
class ClientBase(BaseModel):
    name: str
    corporate_name: Optional[str] = None  # Razão social
    document: str  # CPF/CNPJ
    email: str
    phone: str
    address: str
    neighborhood: Optional[str] = None  # Bairro
    city: str
    state: str
    zip_code: str
    contact_person: str
    contact_phone: str
    contact_email: str
    notes: str

class ClientCreate(ClientBase):
    pass

class ClientUpdate(BaseModel):
    name: Optional[str] = None
    corporate_name: Optional[str] = None  # Razão social
    document: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    neighborhood: Optional[str] = None  # Bairro
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    contact_person: Optional[str] = None
    contact_phone: Optional[str] = None
    contact_email: Optional[str] = None
    notes: Optional[str] = None

class Client(ClientBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Enterprise Schemas
class EnterpriseBase(BaseModel):
    client_id: int
    enterprise_type: EnterpriseType
    address: str
    neighborhood: Optional[str] = None  # Bairro
    city: Optional[str] = None  # Cidade
    state: Optional[str] = None  # Estado
    zip_code: Optional[str] = None  # CEP
    utm_x: float
    utm_y: float
    activity_description: str
    licensing_quantity: Optional[float] = None  # Novo campo
    licensing_unit: Optional[str] = None  # Novo campo

class EnterpriseCreate(EnterpriseBase):
    pass

class EnterpriseUpdate(BaseModel):
    client_id: Optional[int] = None
    enterprise_type: Optional[EnterpriseType] = None
    address: Optional[str] = None
    neighborhood: Optional[str] = None  # Bairro
    city: Optional[str] = None  # Cidade
    state: Optional[str] = None  # Estado
    zip_code: Optional[str] = None  # CEP
    utm_x: Optional[float] = None
    utm_y: Optional[float] = None
    activity_description: Optional[str] = None
    licensing_quantity: Optional[float] = None  # Novo campo
    licensing_unit: Optional[str] = None  # Novo campo

class Enterprise(EnterpriseBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    client: Optional[Client] = None

    class Config:
        from_attributes = True

# Technician Schemas
class TechnicianBase(BaseModel):
    name: str
    address: Optional[str] = None
    neighborhood: Optional[str] = None  # Bairro
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None  # CEP
    specialization: str  # Área de atuação
    professional_id: str  # Registro profissional

class TechnicianCreate(TechnicianBase):
    pass

class TechnicianUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    neighborhood: Optional[str] = None  # Bairro
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None  # CEP
    specialization: Optional[str] = None
    professional_id: Optional[str] = None

class Technician(TechnicianBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
