import { api } from './api';
import { EnvironmentalAgency, EnvironmentalAgencyFormData, ProtocolTemplate, ProtocolTemplateFormData, ProtocolData, GeneratedProtocol } from '../types';

// Serviço para Órgãos Ambientais
export const environmentalAgencyService = {
  async getAgencies(): Promise<EnvironmentalAgency[]> {
    try {
      const response = await api.get('/environmental-agencies/');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar órgãos ambientais:', error);
      throw new Error('Falha ao conectar com o servidor. Verifique se o backend está rodando.');
    }
  },

  async getAgency(id: number): Promise<EnvironmentalAgency> {
    try {
      const response = await api.get(`/environmental-agencies/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar órgão ambiental:', error);
      throw new Error('Falha ao buscar órgão ambiental.');
    }
  },

  async createAgency(data: EnvironmentalAgencyFormData): Promise<EnvironmentalAgency> {
    try {
      const response = await api.post('/environmental-agencies/', data);
      return response.data;
    } catch (error: any) {
      console.error('Erro ao criar órgão ambiental:', error);
      if (error.response?.status === 400) {
        throw new Error(error.response.data.detail || 'Dados inválidos');
      } else if (error.code === 'ERR_NETWORK' || error.message.includes('ERR_CONNECTION_REFUSED')) {
        throw new Error('Não foi possível conectar ao servidor. Verifique se o backend está rodando na porta 8000.');
      }
      throw new Error('Falha ao criar órgão ambiental.');
    }
  },

  async updateAgency(id: number, data: Partial<EnvironmentalAgencyFormData>): Promise<EnvironmentalAgency> {
    try {
      const response = await api.put(`/environmental-agencies/${id}`, data);
      return response.data;
    } catch (error: any) {
      console.error('Erro ao atualizar órgão ambiental:', error);
      if (error.response?.status === 404) {
        throw new Error('Órgão ambiental não encontrado');
      } else if (error.code === 'ERR_NETWORK' || error.message.includes('ERR_CONNECTION_REFUSED')) {
        throw new Error('Não foi possível conectar ao servidor. Verifique se o backend está rodando na porta 8000.');
      }
      throw new Error('Falha ao atualizar órgão ambiental.');
    }
  },

  async deleteAgency(id: number): Promise<void> {
    try {
      await api.delete(`/environmental-agencies/${id}`);
    } catch (error: any) {
      console.error('Erro ao excluir órgão ambiental:', error);
      if (error.response?.status === 404) {
        throw new Error('Órgão ambiental não encontrado');
      } else if (error.code === 'ERR_NETWORK' || error.message.includes('ERR_CONNECTION_REFUSED')) {
        throw new Error('Não foi possível conectar ao servidor. Verifique se o backend está rodando na porta 8000.');
      }
      throw new Error('Falha ao excluir órgão ambiental.');
    }
  }
};

// Serviço para Templates de Protocolo
export const protocolTemplateService = {
  async getTemplatesByAgency(agencyId: number): Promise<ProtocolTemplate[]> {
    const response = await api.get(`/protocol-templates/agency/${agencyId}`);
    return response.data;
  },

  async getTemplate(id: number): Promise<ProtocolTemplate> {
    const response = await api.get(`/protocol-templates/${id}`);
    return response.data;
  },

  async createTemplate(data: ProtocolTemplateFormData): Promise<ProtocolTemplate> {
    const response = await api.post('/protocol-templates/', data);
    return response.data;
  },

  async updateTemplate(id: number, data: Partial<ProtocolTemplateFormData>): Promise<ProtocolTemplate> {
    const response = await api.put(`/protocol-templates/${id}`, data);
    return response.data;
  },

  async deleteTemplate(id: number): Promise<void> {
    await api.delete(`/protocol-templates/${id}`);
  }
};

// Serviço para Protocolos
export const protocolService = {
  async getAgenciesForProtocols(): Promise<Array<{id: number, name: string, acronym: string, jurisdiction: string}>> {
    const response = await api.get('/protocols/agencies');
    return response.data;
  },

  async getTemplatesForAgency(agencyId: number): Promise<Array<{id: number, template_name: string, template_type: string, description: string}>> {
    const response = await api.get(`/protocols/templates/${agencyId}`);
    return response.data;
  },

  async generateProtocol(templateId: number, formData: Record<string, any>): Promise<GeneratedProtocol> {
    const response = await api.post(`/protocols/generate/${templateId}`, { form_data: formData });
    return response.data;
  },

  async downloadProtocol(templateId: number): Promise<{message: string, filename: string, download_url: string}> {
    const response = await api.get(`/protocols/download/${templateId}`);
    return response.data;
  }
};
