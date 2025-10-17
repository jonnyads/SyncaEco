import { api } from './api';
import { LicenseCondition, LicenseConditionFormData } from '../types/condition';
import { licenseService } from './licenseService';

export const conditionService = {
  // Listar todas as condicionantes (buscando das licenças)
  async getConditions(): Promise<LicenseCondition[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Buscar todas as licenças
    const licenses = await licenseService.getLicenses();
    
    // Extrair todas as condicionantes das licenças
    const allConditions: LicenseCondition[] = [];
    
    licenses.forEach(license => {
      if (license.conditions && license.conditions.length > 0) {
        license.conditions.forEach(condition => {
          allConditions.push({
            id: condition.id!,
            license_id: license.id!,
            description: condition.description,
            deadline: condition.deadline,
            status: condition.status,
            created_at: condition.created_at || new Date().toISOString(),
            updated_at: condition.updated_at,
            license: {
              id: license.id!,
              license_number: license.license_number,
              client_name: license.client_name,
              municipality: license.municipality
            }
          });
        });
      }
    });
    
    return allConditions;
  },

  // Buscar condicionante por ID
  async getCondition(id: number): Promise<LicenseCondition> {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const conditions = await this.getConditions();
    const condition = conditions.find(c => c.id === id);
    
    if (!condition) {
      throw new Error('Condicionante não encontrada');
    }
    
    return condition;
  },

  // Criar nova condicionante
  async createCondition(condition: LicenseConditionFormData): Promise<LicenseCondition> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Buscar a licença para adicionar a condicionante
    const license = await licenseService.getLicense(condition.license_id);
    
    // Criar nova condicionante
    const newCondition: LicenseCondition = {
      id: Date.now(), // ID temporário baseado em timestamp
      license_id: condition.license_id,
      description: condition.description,
      deadline: condition.deadline,
      status: condition.status,
      created_at: new Date().toISOString(),
      license: {
        id: license.id!,
        license_number: license.license_number,
        client_name: license.client_name,
        municipality: license.municipality
      }
    };

    // Adicionar condicionante à licença
    const updatedLicense = {
      ...license,
      conditions: [...(license.conditions || []), {
        id: newCondition.id,
        license_id: newCondition.license_id,
        description: newCondition.description,
        deadline: newCondition.deadline,
        status: newCondition.status,
        created_at: newCondition.created_at
      }]
    };

    // Atualizar a licença no serviço
    await licenseService.updateLicense(license.id!, updatedLicense);

    return newCondition;
  },

  // Atualizar condicionante
  async updateCondition(id: number, condition: Partial<LicenseConditionFormData>): Promise<LicenseCondition> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Buscar todas as condicionantes para encontrar a licença
    const conditions = await this.getConditions();
    const conditionToUpdate = conditions.find(c => c.id === id);
    
    if (!conditionToUpdate) {
      throw new Error('Condicionante não encontrada');
    }

    // Buscar a licença
    const license = await licenseService.getLicense(conditionToUpdate.license_id);
    
    // Atualizar a condicionante na licença
    const updatedConditions = license.conditions?.map(c => 
      c.id === id 
        ? { ...c, ...condition, updated_at: new Date().toISOString() }
        : c
    ) || [];

    const updatedLicense = {
      ...license,
      conditions: updatedConditions
    };

    // Atualizar a licença no serviço
    await licenseService.updateLicense(license.id!, updatedLicense);

    // Retornar condicionante atualizada
    const updatedCondition = updatedConditions.find(c => c.id === id);
    return {
      id: updatedCondition!.id!,
      license_id: updatedCondition!.license_id!,
      description: updatedCondition!.description,
      deadline: updatedCondition!.deadline,
      status: updatedCondition!.status,
      created_at: updatedCondition!.created_at || new Date().toISOString(),
      updated_at: updatedCondition!.updated_at,
      license: {
        id: license.id!,
        license_number: license.license_number,
        client_name: license.client_name,
        municipality: license.municipality
      }
    };
  },

  // Deletar condicionante
  async deleteCondition(id: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Buscar todas as condicionantes para encontrar a licença
    const conditions = await this.getConditions();
    const conditionToDelete = conditions.find(c => c.id === id);
    
    if (!conditionToDelete) {
      throw new Error('Condicionante não encontrada');
    }

    // Buscar a licença
    const license = await licenseService.getLicense(conditionToDelete.license_id);
    
    // Remover a condicionante da licença
    const updatedConditions = license.conditions?.filter(c => c.id !== id) || [];

    const updatedLicense = {
      ...license,
      conditions: updatedConditions
    };

    // Atualizar a licença no serviço
    await licenseService.updateLicense(license.id!, updatedLicense);
  },

  // Buscar condicionantes por licença
  async getConditionsByLicense(licenseId: number): Promise<LicenseCondition[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const license = await licenseService.getLicense(licenseId);
    
    if (!license.conditions || license.conditions.length === 0) {
      return [];
    }

    return license.conditions.map(condition => ({
      id: condition.id!,
      license_id: licenseId,
      description: condition.description,
      deadline: condition.deadline,
      status: condition.status,
      created_at: condition.created_at || new Date().toISOString(),
      updated_at: condition.updated_at,
      license: {
        id: license.id!,
        license_number: license.license_number,
        client_name: license.client_name,
        municipality: license.municipality
      }
    }));
  },

  // Listar licenças para seleção
  async getLicenses() {
    return licenseService.getLicenses();
  }
};
