import { Client } from './client';

export interface Enterprise {
  id: number;
  client_id: number;
  enterprise_type: EnterpriseType;
  address: string;
  neighborhood?: string; // Bairro
  city?: string; // Cidade
  state?: string; // Estado
  zip_code?: string; // CEP
  utm_x: number;
  utm_y: number;
  activity_description: string;
  licensing_quantity?: number;  // Novo campo
  licensing_unit?: LicensingUnit;  // Novo campo
  created_at: string;
  updated_at?: string;
  client?: Client;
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

export enum LicensingUnit {
  METERS = "metros",
  SQUARE_METERS = "metros_quadrados",
  CUBIC_METERS = "metros_cubicos",
  TONS = "toneladas",
  KILOGRAMS = "quilogramas",
  LITERS = "litros",
  UNITS = "unidades",
  HECTARES = "hectares",
  EMPLOYEES = "funcionarios",
  VEHICLES = "veiculos",
  OTHER = "outro"
}

export interface EnterpriseFormData {
  client_id: number;
  enterprise_type: EnterpriseType;
  address: string;
  neighborhood?: string; // Bairro
  city?: string; // Cidade
  state?: string; // Estado
  zip_code?: string; // CEP
  utm_x: number;
  utm_y: number;
  activity_description: string;
  licensing_quantity?: number;  // Novo campo
  licensing_unit?: LicensingUnit;  // Novo campo
}

export const emptyEnterpriseForm: EnterpriseFormData = {
  client_id: 0,
  enterprise_type: EnterpriseType.INDUSTRIAL,
  address: '',
  neighborhood: '',
  city: '',
  state: '',
  zip_code: '',
  utm_x: 0,
  utm_y: 0,
  activity_description: '',
  licensing_quantity: undefined,
  licensing_unit: undefined
};

export const enterpriseTypeLabels: Record<EnterpriseType, string> = {
  [EnterpriseType.INDUSTRIAL]: "Industrial",
  [EnterpriseType.COMMERCIAL]: "Comercial",
  [EnterpriseType.RESIDENTIAL]: "Residencial",
  [EnterpriseType.AGRICULTURAL]: "Agrícola",
  [EnterpriseType.MINING]: "Mineração",
  [EnterpriseType.INFRASTRUCTURE]: "Infraestrutura",
  [EnterpriseType.OTHER]: "Outro"
};

export const licensingUnitLabels: Record<LicensingUnit, string> = {
  [LicensingUnit.METERS]: "Metros",
  [LicensingUnit.SQUARE_METERS]: "Metros Quadrados",
  [LicensingUnit.CUBIC_METERS]: "Metros Cúbicos",
  [LicensingUnit.TONS]: "Toneladas",
  [LicensingUnit.KILOGRAMS]: "Quilogramas",
  [LicensingUnit.LITERS]: "Litros",
  [LicensingUnit.UNITS]: "Unidades",
  [LicensingUnit.HECTARES]: "Hectares",
  [LicensingUnit.EMPLOYEES]: "Funcionários",
  [LicensingUnit.VEHICLES]: "Veículos",
  [LicensingUnit.OTHER]: "Outro"
};
