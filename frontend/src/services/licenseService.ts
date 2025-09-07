import { api } from './api';
import { License, LicenseFormData, LicenseCondition } from '../types';
import { processService } from './processService';

// Mock de licenças
const mockLicenses: License[] = [
  {
    id: 1,
    license_number: 'LIC-2024-001',
    process_number: 'PROC-2024-001',
    process_id: 1,
    client_name: 'Empresa ABC Ltda',
    client_document: '12.345.678/0001-90',
    municipality: 'São Paulo',
    utm_x: 123456.78,
    utm_y: 9876543.21,
    emission_date: '2024-01-15',
    validity_date: '2025-01-15',
    created_by_id: 1,
    created_at: '2024-01-15T00:00:00Z',
    conditions: [
      {
        id: 1,
        license_id: 1,
        description: 'Instalação de sistema de tratamento de efluentes',
        deadline: '2024-06-15',
        status: 'pending',
        created_at: '2024-01-15T00:00:00Z'
      },
      {
        id: 2,
        license_id: 1,
        description: 'Monitoramento mensal da qualidade do ar',
        deadline: '2024-12-31',
        status: 'pending',
        created_at: '2024-01-15T00:00:00Z'
      },
      {
        id: 3,
        license_id: 1,
        description: 'Apresentação de relatório trimestral de monitoramento',
        deadline: '2024-09-30',
        status: 'completed',
        created_at: '2024-01-15T00:00:00Z',
        updated_at: '2024-09-25T00:00:00Z'
      }
    ]
  },
  {
    id: 2,
    license_number: 'LIC-2024-002',
    process_number: 'PROC-2024-002',
    process_id: 2,
    client_name: 'João Silva',
    client_document: '123.456.789-00',
    municipality: 'Rio de Janeiro',
    utm_x: 234567.89,
    utm_y: 8765432.10,
    emission_date: '2024-02-01',
    validity_date: '2025-02-01',
    created_by_id: 1,
    created_at: '2024-02-01T00:00:00Z',
    conditions: [
      {
        id: 4,
        license_id: 2,
        description: 'Implementação de sistema de drenagem',
        deadline: '2024-08-01',
        status: 'pending',
        created_at: '2024-02-01T00:00:00Z'
      },
      {
        id: 5,
        license_id: 2,
        description: 'Monitoramento de ruído ambiental',
        deadline: '2024-04-30',
        status: 'expired',
        created_at: '2024-02-01T00:00:00Z'
      },
      {
        id: 6,
        license_id: 2,
        description: 'Capacitação da equipe em práticas ambientais',
        deadline: '2024-11-15',
        status: 'pending',
        created_at: '2024-02-01T00:00:00Z'
      }
    ]
  },
  {
    id: 3,
    license_number: 'LIC-2024-003',
    process_number: 'PROC-2024-003',
    process_id: 3,
    client_name: 'Fazenda Verde Ltda',
    client_document: '98.765.432/0001-10',
    municipality: 'Belo Horizonte',
    utm_x: 345678.90,
    utm_y: 7654321.09,
    emission_date: '2024-02-15',
    validity_date: '2025-02-15',
    created_by_id: 1,
    created_at: '2024-02-15T00:00:00Z',
    conditions: [
      {
        id: 7,
        license_id: 3,
        description: 'Preservação de área de reserva legal',
        deadline: '2024-12-31',
        status: 'completed',
        created_at: '2024-02-15T00:00:00Z'
      },
      {
        id: 8,
        license_id: 3,
        description: 'Monitoramento de qualidade do solo',
        deadline: '2024-10-15',
        status: 'pending',
        created_at: '2024-02-15T00:00:00Z'
      },
      {
        id: 9,
        license_id: 3,
        description: 'Implementação de sistema de irrigação sustentável',
        deadline: '2024-07-30',
        status: 'pending',
        created_at: '2024-02-15T00:00:00Z'
      }
    ]
  }
];

export const licenseService = {
  // Listar todas as licenças
  async getLicenses(): Promise<License[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    // Preencher dados do processo para cada licença
    const licensesWithProcesses = await Promise.all(
      mockLicenses.map(async (license) => {
        try {
          const process = await processService.getProcess(license.process_id);
          return { ...license, process };
        } catch {
          return license;
        }
      })
    );
    return licensesWithProcesses;
  },

  // Buscar uma licença específica
  async getLicense(id: number): Promise<License> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const license = mockLicenses.find(l => l.id === id);
    if (!license) {
      throw new Error('Licença não encontrada');
    }
    
    // Preencher dados do processo
    try {
      const process = await processService.getProcess(license.process_id);
      return { ...license, process };
    } catch {
      return license;
    }
  },

  // Criar nova licença
  async createLicense(license: LicenseFormData): Promise<License> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let process = undefined;
    try {
      process = await processService.getProcess(license.process_id);
    } catch {
      // Continua sem o processo se não encontrar
    }
    
    const newLicense: License = {
      id: Math.floor(Math.random() * 1000),
      license_number: license.license_number,
      process_number: license.process_number,
      process_id: license.process_id,
      client_name: license.client_name,
      client_document: license.client_document,
      municipality: license.municipality,
      utm_x: Number(license.utm_x),
      utm_y: Number(license.utm_y),
      emission_date: license.emission_date,
      validity_date: license.validity_date,
      created_by_id: 1,
      created_at: new Date().toISOString(),
      conditions: license.conditions.map((condition, index) => ({
        id: Math.floor(Math.random() * 1000) + index,
        license_id: 0, // Será atualizado após criação da licença
        description: condition.description,
        deadline: condition.deadline,
        status: condition.status || 'pending',
        created_at: new Date().toISOString()
      })),
      process
    };
    
    // Atualizar license_id nas condicionantes
    newLicense.conditions = newLicense.conditions.map(condition => ({
      ...condition,
      license_id: newLicense.id!
    }));
    
    mockLicenses.push(newLicense);
    return newLicense;
  },

  // Atualizar licença
  async updateLicense(id: number, license: Partial<LicenseFormData>): Promise<License> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const index = mockLicenses.findIndex(l => l.id === id);
    if (index === -1) {
      throw new Error('Licença não encontrada');
    }
    
    let process = mockLicenses[index].process;
    if (license.process_id && license.process_id !== mockLicenses[index].process_id) {
      try {
        process = await processService.getProcess(license.process_id);
      } catch {
        // Mantém o processo anterior se não encontrar o novo
      }
    }
    
    mockLicenses[index] = {
      ...mockLicenses[index],
      ...license,
      utm_x: license.utm_x ? Number(license.utm_x) : mockLicenses[index].utm_x,
      utm_y: license.utm_y ? Number(license.utm_y) : mockLicenses[index].utm_y,
      updated_at: new Date().toISOString(),
      process
    };
    return mockLicenses[index];
  },

  // Deletar licença
  async deleteLicense(id: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = mockLicenses.findIndex(l => l.id === id);
    if (index === -1) {
      throw new Error('Licença não encontrada');
    }
    mockLicenses.splice(index, 1);
  },

  // Listar processos para seleção
  async getProcesses() {
    return processService.getProcesses();
  }
};