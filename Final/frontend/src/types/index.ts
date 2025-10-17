// Tipos compartilhados entre frontend e backend

export interface User {
  id: number;
  email: string;
  username: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export enum UserRole {
  ADMIN = "admin",
  MANAGER = "manager",
  ANALYST = "analyst",
  VIEWER = "viewer"
}

export interface Process {
  id: number;
  title: string;
  description: string;
  status: ProcessStatus;
  priority: string;
  due_date: string;
  location_id: number;
  created_by_id: number;
  created_at: string;
  updated_at?: string;
  // Campos adicionais para preenchimento automático
  client?: string;
  process_number?: string;
  municipality?: string;
}

export enum ProcessStatus {
  PENDING = "pending",
  IN_ANALYSIS = "in_analysis",
  APPROVED = "approved",
  REJECTED = "rejected",
  EXPIRED = "expired"
}

export interface Location {
  id: number;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  address: string;
  created_at: string;
}

export interface Alert {
  id: number;
  title: string;
  message: string;
  alert_type: AlertType;
  location_id: number;
  user_id: number;
  is_read: boolean;
  created_at: string;
}

export enum AlertType {
  WARNING = "warning",
  ERROR = "error",
  INFO = "info",
  SUCCESS = "success"
}

export interface EnvironmentalMetric {
  id: number;
  metric_type: string;
  value: number;
  unit: string;
  location_id: number;
  recorded_at: string;
}

export interface DashboardMetrics {
  air_quality: string;
  air_quality_trend: string;
  water_resources: string;
  water_resources_trend: string;
  vegetation_cover: string;
  vegetation_cover_trend: string;
  active_alerts: number;
  active_alerts_trend: string;
}

export interface DashboardData {
  metrics: DashboardMetrics;
  recent_processes: Process[];
  recent_alerts: Alert[];
}

// Tipos para formulários
export interface LoginForm {
  username: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  username: string;
  full_name: string;
  password: string;
  role: UserRole;
}

export interface ProcessForm {
  title: string;
  description: string;
  priority: string;
  due_date: string;
  location_id: number;
}

// Tipos para Licenças
export interface LicenseCondition {
  id?: number;
  license_id?: number;
  description: string;
  deadline: string;
  status: 'pending' | 'completed' | 'expired';
  created_at?: string;
  updated_at?: string;
}

export interface License {
  id?: number;
  license_number: string;
  process_number: string;
  process_id: number;
  client_name: string;
  client_document: string;
  municipality: string;
  utm_x: number;
  utm_y: number;
  emission_date: string;
  validity_date: string;
  created_by_id?: number;
  created_at?: string;
  updated_at?: string;
  conditions?: LicenseCondition[];
  process?: Process; // Relacionamento com processo
}

export interface LicenseWithProcess extends License {
  process?: {
    id: number;
    title: string;
    description: string;
    status: string;
  };
}

export interface LicenseCreate {
  license_number: string;
  process_number: string;
  process_id: number;
  client_name: string;
  client_document: string;
  municipality: string;
  utm_x: number;
  utm_y: number;
  emission_date: string;
  validity_date: string;
  conditions: LicenseConditionCreate[];
}

export interface LicenseConditionCreate {
  description: string;
  deadline: string;
  status?: 'pending' | 'completed' | 'expired';
}

export interface LicenseUpdate {
  license_number?: string;
  process_number?: string;
  process_id?: number;
  client_name?: string;
  client_document?: string;
  municipality?: string;
  utm_x?: number;
  utm_y?: number;
  emission_date?: string;
  validity_date?: string;
}

export interface LicenseConditionUpdate {
  description?: string;
  deadline?: string;
  status?: 'pending' | 'completed' | 'expired';
}

export interface LicenseFormData {
  license_number: string;
  process_number: string;
  process_id: number;
  client_name: string;
  client_document: string;
  municipality: string;
  utm_x: string;
  utm_y: string;
  emission_date: string;
  validity_date: string;
  conditions: LicenseConditionFormData[];
}

export interface LicenseConditionFormData {
  description: string;
  deadline: string;
  status: 'pending' | 'completed' | 'expired';
}

// Tipos para Empreendimentos
export interface Enterprise {
  id: number;
  client_id: number;
  enterprise_type: EnterpriseType;
  address: string;
  utm_x: number;
  utm_y: number;
  activity_description: string;
  created_at: string;
  updated_at?: string;
  client?: Client;
}

export interface Client {
  id: number;
  name: string;
  document: string; // CPF/CNPJ
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  contact_person: string;
  contact_phone: string;
  contact_email: string;
  notes: string;
  created_at: string;
  updated_at?: string;
}

export enum EnterpriseType {
  INDUSTRIAL = "industrial",
  COMMERCIAL = "commercial",
  RESIDENTIAL = "residential",
  AGRICULTURAL = "agricultural",
  MINING = "mining",
  INFRASTRUCTURE = "infrastructure",
  OTHER = "other"
}

export interface EnterpriseFormData {
  client_id: number;
  enterprise_type: EnterpriseType;
  address: string;
  utm_x: number;
  utm_y: number;
  activity_description: string;
}
