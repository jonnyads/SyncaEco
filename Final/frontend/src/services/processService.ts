import { api } from './api';
import { Process, ProcessFormData } from '../types/process';
import { enterpriseService } from './enterpriseService';

// Mock de processos
const mockProcesses: Process[] = [
  {
    id: 1,
    processNumber: 'PROC-2024-001',
    protocolDate: '2024-01-15',
    processType: 'Licenciamento Ambiental',
    priority: 'Alta',
    object: 'Licenciamento ambiental para nova fábrica de produtos químicos',
    client: 'Empresa ABC Ltda',
    municipality: 'São Paulo',
    status: 'Em Andamento',
    responsibleUser: 'Ana Silva',
    observations: 'Processo em análise técnica',
    enterprise_id: 1,
    createdAt: '2024-01-15T00:00:00Z'
  },
  {
    id: 2,
    processNumber: 'PROC-2024-002',
    protocolDate: '2024-02-01',
    processType: 'Licenciamento Ambiental',
    priority: 'Média',
    object: 'Licenciamento ambiental para condomínio residencial',
    client: 'João Silva',
    municipality: 'Rio de Janeiro',
    status: 'Pendente',
    responsibleUser: 'Carlos Santos',
    observations: 'Aguardando documentação complementar',
    enterprise_id: 2,
    createdAt: '2024-02-01T00:00:00Z'
  },
  {
    id: 3,
    processNumber: 'PROC-2024-003',
    protocolDate: '2024-02-15',
    processType: 'Licenciamento Ambiental',
    priority: 'Baixa',
    object: 'Licenciamento ambiental para atividade agrícola',
    client: 'Fazenda Verde Ltda',
    municipality: 'Belo Horizonte',
    status: 'Concluído',
    responsibleUser: 'Maria Oliveira',
    observations: 'Processo concluído com sucesso',
    enterprise_id: 3,
    createdAt: '2024-02-15T00:00:00Z'
  }
];

export const processService = {
  // Listar todos os processos
  async getProcesses(): Promise<Process[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    // Preencher dados do empreendimento para cada processo
    const processesWithEnterprises = await Promise.all(
      mockProcesses.map(async (process) => {
        if (process.enterprise_id) {
          try {
            const enterprise = await enterpriseService.getEnterprise(process.enterprise_id);
            return { ...process, enterprise };
          } catch {
            return process;
          }
        }
        return process;
      })
    );
    return processesWithEnterprises;
  },

  // Buscar um processo específico
  async getProcess(id: number): Promise<Process> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const process = mockProcesses.find(p => p.id === id);
    if (!process) {
      throw new Error('Processo não encontrado');
    }
    
    // Preencher dados do empreendimento
    if (process.enterprise_id) {
      try {
        const enterprise = await enterpriseService.getEnterprise(process.enterprise_id);
        return { ...process, enterprise };
      } catch {
        return process;
      }
    }
    return process;
  },

  // Criar novo processo
  async createProcess(process: ProcessFormData): Promise<Process> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let enterprise = undefined;
    if (process.enterprise_id) {
      try {
        enterprise = await enterpriseService.getEnterprise(process.enterprise_id);
      } catch {
        // Continua sem o empreendimento se não encontrar
      }
    }
    
    const newProcess: Process = {
      id: Math.floor(Math.random() * 1000),
      ...process,
      createdAt: new Date().toISOString(),
      enterprise
    };
    mockProcesses.push(newProcess);
    return newProcess;
  },

  // Atualizar processo
  async updateProcess(id: number, process: Partial<ProcessFormData>): Promise<Process> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const index = mockProcesses.findIndex(p => p.id === id);
    if (index === -1) {
      throw new Error('Processo não encontrado');
    }
    
    let enterprise = mockProcesses[index].enterprise;
    if (process.enterprise_id && process.enterprise_id !== mockProcesses[index].enterprise_id) {
      try {
        enterprise = await enterpriseService.getEnterprise(process.enterprise_id);
      } catch {
        // Mantém o empreendimento anterior se não encontrar o novo
      }
    }
    
    mockProcesses[index] = {
      ...mockProcesses[index],
      ...process,
      updatedAt: new Date().toISOString(),
      enterprise
    };
    return mockProcesses[index];
  },

  // Deletar processo
  async deleteProcess(id: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = mockProcesses.findIndex(p => p.id === id);
    if (index === -1) {
      throw new Error('Processo não encontrado');
    }
    mockProcesses.splice(index, 1);
  },

  // Listar empreendimentos para seleção
  async getEnterprises() {
    return enterpriseService.getEnterprises();
  }
};