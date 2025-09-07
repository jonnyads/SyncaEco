// Tipos para Condicionantes de Licenças
export interface LicenseCondition {
  id: number;
  license_id: number;
  description: string;
  deadline: string;
  status: 'pending' | 'completed' | 'expired';
  created_at: string;
  updated_at?: string;
  license?: {
    id: number;
    license_number: string;
    client_name: string;
    municipality: string;
  };
}

export interface LicenseConditionFormData {
  license_id: number;
  description: string;
  deadline: string;
  status: 'pending' | 'completed' | 'expired';
}

export const emptyConditionForm: LicenseConditionFormData = {
  license_id: 0,
  description: '',
  deadline: '',
  status: 'pending'
};

export const conditionStatusLabels: Record<LicenseCondition['status'], string> = {
  pending: 'Pendente',
  completed: 'Concluída',
  expired: 'Expirada'
};

export const conditionStatusColors: Record<LicenseCondition['status'], string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
  expired: 'bg-red-100 text-red-800'
};
