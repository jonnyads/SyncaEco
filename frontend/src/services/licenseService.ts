import { api } from './api';
import { processService } from './processService';
import { Process as SystemProcess } from '../types/process';
import {
  License,
  LicenseWithProcess,
  LicenseCreate,
  LicenseUpdate,
  LicenseCondition,
  LicenseConditionCreate,
  LicenseConditionUpdate,
  Process
} from '../types';

// Dados mockados temporariamente
const mockLicenses: LicenseWithProcess[] = [
  {
    id: 1,
    license_number: "LIC-2024-001",
    process_number: "PROC-2024-001",
    process_id: 1,
    client_name: "Empresa ABC Ltda",
    client_document: "12.345.678/0001-90",
    municipality: "São Paulo",
    utm_x: 123456.78,
    utm_y: 9876543.21,
    emission_date: "2024-01-15T00:00:00",
    validity_date: "2025-01-15T00:00:00",
    created_by_id: 1,
    created_at: "2024-01-15T00:00:00",
    updated_at: null,
    conditions: [
      {
        id: 1,
        license_id: 1,
        description: "Instalação de sistema de monitoramento de qualidade do ar",
        deadline: "2024-06-15T00:00:00",
        status: "pending",
        created_at: "2024-01-15T00:00:00",
        updated_at: null
      },
      {
        id: 2,
        license_id: 1,
        description: "Relatório trimestral de emissões",
        deadline: "2024-04-15T00:00:00",
        status: "pending",
        created_at: "2024-01-15T00:00:00",
        updated_at: null
      }
    ],
    process: {
      id: 1,
      title: "Licenciamento Ambiental - Área Industrial",
      description: "Processo de licenciamento para nova área industrial",
      status: "approved"
    }
  },
  {
    id: 2,
    license_number: "LIC-2024-002",
    process_number: "PROC-2024-002",
    process_id: 2,
    client_name: "João Silva",
    client_document: "123.456.789-00",
    municipality: "Rio de Janeiro",
    utm_x: 234567.89,
    utm_y: 8765432.10,
    emission_date: "2024-02-01T00:00:00",
    validity_date: "2025-02-01T00:00:00",
    created_by_id: 1,
    created_at: "2024-02-01T00:00:00",
    updated_at: null,
    conditions: [
      {
        id: 3,
        license_id: 2,
        description: "Monitoramento mensal da qualidade da água",
        deadline: "2024-03-01T00:00:00",
        status: "pending",
        created_at: "2024-02-01T00:00:00",
        updated_at: null
      }
    ],
    process: {
      id: 2,
      title: "Monitoramento de Qualidade da Água",
      description: "Monitoramento contínuo da qualidade da água",
      status: "approved"
    }
  }
];

export const licenseService = {
  // Obter todas as licenças
  async getLicenses(): Promise<LicenseWithProcess[]> {
    // Simular delay da API
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockLicenses;
  },

  // Obter uma licença específica
  async getLicense(id: number): Promise<LicenseWithProcess> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const license = mockLicenses.find(l => l.id === id);
    if (!license) {
      throw new Error('Licença não encontrada');
    }
    return license;
  },

  // Criar nova licença
  async createLicense(licenseData: LicenseCreate): Promise<License> {
    await new Promise(resolve => setTimeout(resolve, 800));
    const newLicense: License = {
      ...licenseData,
      id: mockLicenses.length + 1,
      created_by_id: 1,
      created_at: new Date().toISOString(),
      updated_at: null
    };
    mockLicenses.push(newLicense as LicenseWithProcess);
    return newLicense;
  },

  // Atualizar licença
  async updateLicense(id: number, licenseData: LicenseUpdate): Promise<License> {
    await new Promise(resolve => setTimeout(resolve, 600));
    const index = mockLicenses.findIndex(l => l.id === id);
    
    if (index === -1) {
      throw new Error('Licença não encontrada');
    }
    
    // Atualizar a licença existente
    const existingLicense = mockLicenses[index];
    const updatedLicense = { 
      ...existingLicense, 
      ...licenseData, 
      updated_at: new Date().toISOString() 
    };
    
    mockLicenses[index] = updatedLicense;
    return updatedLicense;
  },

  // Deletar licença
  async deleteLicense(id: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 400));
    const index = mockLicenses.findIndex(l => l.id === id);
    if (index === -1) {
      throw new Error('Licença não encontrada');
    }
    mockLicenses.splice(index, 1);
  },

  // Obter processos disponíveis
  async getAvailableProcesses(): Promise<Process[]> {
    try {
      // Buscar processos do sistema real
      const systemProcesses: SystemProcess[] = await processService.getProcesses();
      
      // Converter para o formato esperado pelas licenças
      const availableProcesses: Process[] = systemProcesses.map(process => ({
        id: process.id,
        title: process.processType || process.object || `Processo ${process.processNumber}`,
        description: process.object || process.environmentalImpact || 'Sem descrição',
        status: process.status === 'Concluído' ? 'approved' : 
                process.status === 'Em Andamento' ? 'in_analysis' : 
                process.status === 'Pendente' ? 'pending' : 'pending',
        priority: process.priority || 'Média',
        due_date: process.dueDate || '',
        location_id: 1, // Valor padrão
        created_by_id: 1, // Valor padrão
        created_at: process.createdAt,
        updated_at: process.updatedAt,
        // Adicionar dados do cliente para preenchimento automático
        client: process.client || '',
        process_number: process.processNumber || '',
        municipality: process.municipality || ''
      }));
      
      // Filtrar apenas processos aprovados ou em andamento
      return availableProcesses.filter(process => 
        process.status === 'approved' || process.status === 'in_analysis'
      );
    } catch (error) {
      console.error('Erro ao buscar processos do sistema:', error);
      // Fallback para dados mockados em caso de erro
      return [
        {
          id: 1,
          title: "Licenciamento Ambiental - Área Industrial",
          description: "Processo de licenciamento para nova área industrial",
          status: "approved",
          priority: "Alta",
          due_date: "2024-06-15",
          location_id: 1,
          created_by_id: 1,
          created_at: "2024-01-15T00:00:00",
          updated_at: null,
          client: "Empresa ABC Ltda",
          process_number: "PROC-2024-001",
          municipality: "São Paulo"
        },
        {
          id: 2,
          title: "Monitoramento de Qualidade da Água",
          description: "Monitoramento contínuo da qualidade da água",
          status: "approved",
          priority: "Média",
          due_date: "2024-08-01",
          location_id: 1,
          created_by_id: 1,
          created_at: "2024-02-01T00:00:00",
          updated_at: null,
          client: "João Silva",
          process_number: "PROC-2024-002",
          municipality: "Rio de Janeiro"
        }
      ];
    }
  },

  // Adicionar condicionante
  async addCondition(licenseId: number, conditionData: LicenseConditionCreate): Promise<LicenseCondition> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const license = mockLicenses.find(l => l.id === licenseId);
    if (!license) {
      throw new Error('Licença não encontrada');
    }
    const newCondition: LicenseCondition = {
      ...conditionData,
      id: Date.now(),
      license_id: licenseId,
      created_at: new Date().toISOString(),
      updated_at: null
    };
    license.conditions = license.conditions || [];
    license.conditions.push(newCondition);
    return newCondition;
  },

  // Atualizar condicionante
  async updateCondition(conditionId: number, conditionData: LicenseConditionUpdate): Promise<LicenseCondition> {
    await new Promise(resolve => setTimeout(resolve, 400));
    for (const license of mockLicenses) {
      if (license.conditions) {
        const condition = license.conditions.find(c => c.id === conditionId);
        if (condition) {
          Object.assign(condition, conditionData, { updated_at: new Date().toISOString() });
          return condition;
        }
      }
    }
    throw new Error('Condicionante não encontrada');
  },

  // Deletar condicionante
  async deleteCondition(conditionId: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    for (const license of mockLicenses) {
      if (license.conditions) {
        const index = license.conditions.findIndex(c => c.id === conditionId);
        if (index !== -1) {
          license.conditions.splice(index, 1);
          return;
        }
      }
    }
    throw new Error('Condicionante não encontrada');
  }
};
