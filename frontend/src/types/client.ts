// Tipos unificados para Client
export interface Client {
  id: number;
  name: string;
  corporate_name?: string; // Razão social
  document: string; // CPF/CNPJ
  email: string;
  phone: string;
  address: string;
  neighborhood?: string; // Bairro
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

export interface ClientFormData {
  name: string;
  corporate_name?: string; // Razão social
  document: string;
  email: string;
  phone: string;
  address: string;
  neighborhood?: string; // Bairro
  city: string;
  state: string;
  zip_code: string;
  contact_person: string;
  contact_phone: string;
  contact_email: string;
  notes: string;
}

export const emptyClientForm: ClientFormData = {
  name: '',
  corporate_name: '',
  document: '',
  email: '',
  phone: '',
  address: '',
  neighborhood: '',
  city: '',
  state: '',
  zip_code: '',
  contact_person: '',
  contact_phone: '',
  contact_email: '',
  notes: ''
};