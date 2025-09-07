import { api } from './api';
import { Client, ClientFormData } from '../types/client';

// Mock de clientes (dados unificados)
const mockClients: Client[] = [
  {
    id: 1,
    name: 'Empresa ABC Ltda',
    document: '12.345.678/0001-90',
    email: 'contato@empresaabc.com',
    phone: '(11) 99999-9999',
    address: 'Rua das Flores, 123',
    city: 'São Paulo',
    state: 'SP',
    zip_code: '01234-567',
    contact_person: 'João Silva',
    contact_phone: '(11) 88888-8888',
    contact_email: 'joao@empresaabc.com',
    notes: 'Cliente corporativo',
    created_at: '2024-01-15T00:00:00Z'
  },
  {
    id: 2,
    name: 'João Silva',
    document: '123.456.789-00',
    email: 'joao.silva@email.com',
    phone: '(21) 77777-7777',
    address: 'Av. Brasil, 456',
    city: 'Rio de Janeiro',
    state: 'RJ',
    zip_code: '20000-000',
    contact_person: 'João Silva',
    contact_phone: '(21) 77777-7777',
    contact_email: 'joao.silva@email.com',
    notes: 'Cliente pessoa física',
    created_at: '2024-02-01T00:00:00Z'
  },
  {
    id: 3,
    name: 'Fazenda Verde Ltda',
    document: '98.765.432/0001-10',
    email: 'contato@fazendaverde.com',
    phone: '(31) 66666-6666',
    address: 'Rodovia BR-040, Km 15',
    city: 'Belo Horizonte',
    state: 'MG',
    zip_code: '30000-000',
    contact_person: 'Maria Santos',
    contact_phone: '(31) 55555-5555',
    contact_email: 'maria@fazendaverde.com',
    notes: 'Propriedade rural',
    created_at: '2024-02-15T00:00:00Z'
  }
];

export const clientService = {
  // Listar todos os clientes
  async getClients(): Promise<Client[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockClients;
  },

  // Buscar um cliente específico
  async getClient(id: number): Promise<Client> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const client = mockClients.find(c => c.id === id);
    if (!client) {
      throw new Error('Cliente não encontrado');
    }
    return client;
  },

  // Criar novo cliente
  async createClient(client: ClientFormData): Promise<Client> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const newClient: Client = {
      id: Math.floor(Math.random() * 1000),
      ...client,
      created_at: new Date().toISOString()
    };
    mockClients.push(newClient);
    return newClient;
  },

  // Atualizar cliente
  async updateClient(id: number, client: Partial<ClientFormData>): Promise<Client> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const index = mockClients.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error('Cliente não encontrado');
    }
    mockClients[index] = {
      ...mockClients[index],
      ...client,
      updated_at: new Date().toISOString()
    };
    return mockClients[index];
  },

  // Deletar cliente
  async deleteClient(id: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = mockClients.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error('Cliente não encontrado');
    }
    mockClients.splice(index, 1);
  }
};