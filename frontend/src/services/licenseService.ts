import { api } from './api';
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

export const licenseService = {
  // Obter todas as licenças
  async getLicenses(): Promise<LicenseWithProcess[]> {
    const response = await api.get('/licenses/');
    return response.data;
  },

  // Obter uma licença específica
  async getLicense(id: number): Promise<LicenseWithProcess> {
    const response = await api.get(`/licenses/${id}`);
    return response.data;
  },

  // Criar nova licença
  async createLicense(licenseData: LicenseCreate): Promise<License> {
    const response = await api.post('/licenses/', licenseData);
    return response.data;
  },

  // Atualizar licença
  async updateLicense(id: number, licenseData: LicenseUpdate): Promise<License> {
    const response = await api.put(`/licenses/${id}`, licenseData);
    return response.data;
  },

  // Deletar licença
  async deleteLicense(id: number): Promise<void> {
    await api.delete(`/licenses/${id}`);
  },

  // Obter processos disponíveis
  async getAvailableProcesses(): Promise<Process[]> {
    const response = await api.get('/licenses/processes/available');
    return response.data;
  },

  // Adicionar condicionante
  async addCondition(licenseId: number, conditionData: LicenseConditionCreate): Promise<LicenseCondition> {
    const response = await api.post(`/licenses/${licenseId}/conditions`, conditionData);
    return response.data;
  },

  // Atualizar condicionante
  async updateCondition(conditionId: number, conditionData: LicenseConditionUpdate): Promise<LicenseCondition> {
    const response = await api.put(`/licenses/conditions/${conditionId}`, conditionData);
    return response.data;
  },

  // Deletar condicionante
  async deleteCondition(conditionId: number): Promise<void> {
    await api.delete(`/licenses/conditions/${conditionId}`);
  }
};
