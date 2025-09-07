import { api } from './api';
import { Enterprise, EnterpriseFormData, Client } from '../types/enterprise';
import { clientService } from './clientService';

// Mock de empreendimentos
const mockEnterprises: Enterprise[] = [
  {
    id: 1,
    client_id: 1,
    enterprise_type: 'industrial' as any,
    address: 'Rua das Flores, 123 - São Paulo/SP',
    utm_x: 123456.78,
    utm_y: 9876543.21,
    activity_description: 'Fábrica de produtos químicos com capacidade de produção de 1000 toneladas/mês',
    licensing_quantity: 1000,
    licensing_unit: 'toneladas' as any,
    created_at: '2024-01-15T00:00:00Z',
    client: undefined // Será preenchido dinamicamente
  },
  {
    id: 2,
    client_id: 2,
    enterprise_type: 'residential' as any,
    address: 'Av. Brasil, 456 - Rio de Janeiro/RJ',
    utm_x: 234567.89,
    utm_y: 8765432.10,
    activity_description: 'Condomínio residencial com 200 unidades habitacionais',
    licensing_quantity: 200,
    licensing_unit: 'unidades' as any,
    created_at: '2024-02-01T00:00:00Z',
    client: undefined // Será preenchido dinamicamente
  },
  {
    id: 3,
    client_id: 3,
    enterprise_type: 'agricultural' as any,
    address: 'Rodovia BR-040, Km 15 - Belo Horizonte/MG',
    utm_x: 345678.90,
    utm_y: 7654321.09,
    activity_description: 'Propriedade rural para cultivo de soja e milho com área de 500 hectares',
    licensing_quantity: 500,
    licensing_unit: 'hectares' as any,
    created_at: '2024-02-15T00:00:00Z',
    client: undefined // Será preenchido dinamicamente
  }
];

export const enterpriseService = {
  // Listar todos os empreendimentos
  async getEnterprises(): Promise<Enterprise[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    // Preencher dados do cliente para cada empreendimento
    const enterprisesWithClients = await Promise.all(
      mockEnterprises.map(async (enterprise) => {
        try {
          const client = await clientService.getClient(enterprise.client_id);
          return { ...enterprise, client };
        } catch {
          return enterprise;
        }
      })
    );
    return enterprisesWithClients;
  },

  // Buscar um empreendimento específico
  async getEnterprise(id: number): Promise<Enterprise> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const enterprise = mockEnterprises.find(e => e.id === id);
    if (!enterprise) {
      throw new Error('Empreendimento não encontrado');
    }
    
    // Preencher dados do cliente
    try {
      const client = await clientService.getClient(enterprise.client_id);
      return { ...enterprise, client };
    } catch {
      return enterprise;
    }
  },

  // Criar novo empreendimento
  async createEnterprise(enterprise: EnterpriseFormData): Promise<Enterprise> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const client = await clientService.getClient(enterprise.client_id);
    const newEnterprise: Enterprise = {
      id: Math.floor(Math.random() * 1000),
      ...enterprise,
      created_at: new Date().toISOString(),
      client
    };
    mockEnterprises.push(newEnterprise);
    return newEnterprise;
  },

  // Atualizar empreendimento
  async updateEnterprise(id: number, enterprise: Partial<EnterpriseFormData>): Promise<Enterprise> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const index = mockEnterprises.findIndex(e => e.id === id);
    if (index === -1) {
      throw new Error('Empreendimento não encontrado');
    }
    
    const client = enterprise.client_id ? await clientService.getClient(enterprise.client_id) : mockEnterprises[index].client;
    mockEnterprises[index] = {
      ...mockEnterprises[index],
      ...enterprise,
      updated_at: new Date().toISOString(),
      client
    };
    return mockEnterprises[index];
  },

  // Deletar empreendimento
  async deleteEnterprise(id: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = mockEnterprises.findIndex(e => e.id === id);
    if (index === -1) {
      throw new Error('Empreendimento não encontrado');
    }
    mockEnterprises.splice(index, 1);
  },

  // Listar clientes para seleção
  async getClients(): Promise<Client[]> {
    return clientService.getClients();
  }
};
