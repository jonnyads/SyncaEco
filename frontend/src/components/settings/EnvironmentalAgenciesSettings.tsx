import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit, Trash, Building2, Globe, Phone, Mail, MapPin, Eye, Save, X } from 'lucide-react';
import { environmentalAgencyService } from '../../services/protocolService';
import { EnvironmentalAgency, EnvironmentalAgencyFormData } from '../../types';
import Modal from '../Modal';

export default function EnvironmentalAgenciesSettings() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAgency, setSelectedAgency] = useState<EnvironmentalAgency | undefined>(undefined);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // Buscar órgãos ambientais
  const { data: agencies = [], isLoading } = useQuery({
    queryKey: ['environmental-agencies'],
    queryFn: environmentalAgencyService.getAgencies
  });
  
  // Criar órgão
  const createMutation = useMutation({
    mutationFn: (data: EnvironmentalAgencyFormData) => environmentalAgencyService.createAgency(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['environmental-agencies'] });
      setIsCreateModalOpen(false);
    },
    onError: (error: any) => {
      console.error('Erro ao criar órgão:', error);
      alert(error.message || 'Erro ao criar órgão ambiental');
    }
  });
  
  // Atualizar órgão
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Partial<EnvironmentalAgencyFormData> }) => 
      environmentalAgencyService.updateAgency(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['environmental-agencies'] });
      setIsEditModalOpen(false);
    },
    onError: (error: any) => {
      console.error('Erro ao atualizar órgão:', error);
      alert(error.message || 'Erro ao atualizar órgão ambiental');
    }
  });
  
  // Excluir órgão
  const deleteMutation = useMutation({
    mutationFn: (id: number) => environmentalAgencyService.deleteAgency(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['environmental-agencies'] });
      setIsDeleteModalOpen(false);
    },
    onError: (error: any) => {
      console.error('Erro ao excluir órgão:', error);
      alert(error.message || 'Erro ao excluir órgão ambiental');
    }
  });

  const filteredAgencies = agencies.filter(agency =>
    agency.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agency.acronym.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agency.jurisdiction.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (agency: EnvironmentalAgency) => {
    setSelectedAgency(agency);
    setIsEditModalOpen(true);
  };

  const handleView = (agency: EnvironmentalAgency) => {
    setSelectedAgency(agency);
    setIsViewModalOpen(true);
  };

  const handleDelete = (agency: EnvironmentalAgency) => {
    setSelectedAgency(agency);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (selectedAgency) {
      deleteMutation.mutate(selectedAgency.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Building2 className="w-6 h-6 mr-2 text-primary-600" />
            Órgãos Ambientais
          </h2>
          <p className="text-gray-600 mt-1">
            Gerencie os órgãos ambientais disponíveis para criação de protocolos
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Novo Órgão
        </button>
      </div>

      {/* Barra de pesquisa */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Pesquisar órgãos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      {/* Lista de órgãos */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Órgão
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Jurisdição
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contato
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Localização
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredAgencies.map((agency) => (
                  <tr key={agency.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{agency.name}</div>
                        <div className="text-sm text-gray-500">{agency.acronym}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {agency.jurisdiction}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="space-y-1">
                        {agency.email && (
                          <div className="flex items-center">
                            <Mail className="w-3 h-3 mr-1" />
                            <span className="truncate max-w-32">{agency.email}</span>
                          </div>
                        )}
                        {agency.phone && (
                          <div className="flex items-center">
                            <Phone className="w-3 h-3 mr-1" />
                            <span>{agency.phone}</span>
                          </div>
                        )}
                        {agency.website && (
                          <div className="flex items-center">
                            <Globe className="w-3 h-3 mr-1" />
                            <span className="truncate max-w-32">Site</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="space-y-1">
                        {agency.city && agency.state && (
                          <div className="flex items-center">
                            <MapPin className="w-3 h-3 mr-1" />
                            <span>{agency.city}, {agency.state}</span>
                          </div>
                        )}
                        {agency.neighborhood && (
                          <div className="text-xs text-gray-400">{agency.neighborhood}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        agency.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {agency.is_active ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleView(agency)}
                          className="text-gray-400 hover:text-blue-600 transition-colors"
                          title="Visualizar"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(agency)}
                          className="text-gray-400 hover:text-primary-600 transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(agency)}
                          className="text-gray-400 hover:text-red-600 transition-colors"
                          title="Excluir"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredAgencies.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {searchTerm ? 'Nenhum órgão encontrado para a pesquisa.' : 'Nenhum órgão cadastrado.'}
            </div>
          )}
        </div>
      )}

      {/* Modal de Criação */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Novo Órgão Ambiental"
        size="lg"
      >
        <AgencyForm
          onSubmit={(data) => createMutation.mutate(data)}
          isLoading={createMutation.isPending}
          onCancel={() => setIsCreateModalOpen(false)}
        />
      </Modal>

      {/* Modal de Edição */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Editar Órgão Ambiental"
        size="lg"
      >
        <AgencyForm
          agency={selectedAgency}
          onSubmit={(data) => updateMutation.mutate({ id: selectedAgency!.id, data })}
          isLoading={updateMutation.isPending}
          onCancel={() => setIsEditModalOpen(false)}
        />
      </Modal>

      {/* Modal de Visualização */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Detalhes do Órgão Ambiental"
        size="lg"
      >
        <AgencyView agency={selectedAgency} />
      </Modal>

      {/* Modal de Confirmação de Exclusão */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirmar Exclusão"
        size="sm"
      >
        <div className="text-center">
          <p className="text-gray-600 mb-4">
            Tem certeza que deseja excluir o órgão ambiental <strong>{selectedAgency?.name}</strong>?
          </p>
          <div className="flex justify-center space-x-3">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={confirmDelete}
              disabled={deleteMutation.isPending}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
            >
              {deleteMutation.isPending ? 'Excluindo...' : 'Excluir'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// Componente de Formulário
interface AgencyFormProps {
  agency?: EnvironmentalAgency;
  onSubmit: (data: EnvironmentalAgencyFormData) => void;
  isLoading: boolean;
  onCancel: () => void;
}

function AgencyForm({ agency, onSubmit, isLoading, onCancel }: AgencyFormProps) {
  const [formData, setFormData] = useState<EnvironmentalAgencyFormData>({
    name: agency?.name || '',
    acronym: agency?.acronym || '',
    description: agency?.description || '',
    website: agency?.website || '',
    email: agency?.email || '',
    phone: agency?.phone || '',
    address: agency?.address || '',
    neighborhood: agency?.neighborhood || '',
    city: agency?.city || '',
    state: agency?.state || '',
    zip_code: agency?.zip_code || '',
    jurisdiction: agency?.jurisdiction || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Informações Básicas */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Informações Básicas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome do Órgão *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Ex: Instituto Brasileiro do Meio Ambiente"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sigla *
            </label>
            <input
              type="text"
              required
              value={formData.acronym}
              onChange={(e) => setFormData({...formData, acronym: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Ex: IBAMA"
            />
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Descrição do órgão ambiental..."
            />
          </div>
        </div>
      </div>

      {/* Informações de Contato */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Informações de Contato</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Website
            </label>
            <input
              type="url"
              value={formData.website}
              onChange={(e) => setFormData({...formData, website: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="https://www.exemplo.gov.br"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="contato@exemplo.gov.br"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Telefone
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="(11) 1234-5678"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Jurisdição
            </label>
            <select
              value={formData.jurisdiction}
              onChange={(e) => setFormData({...formData, jurisdiction: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Selecione...</option>
              <option value="Federal">Federal</option>
              <option value="Estadual">Estadual</option>
              <option value="Municipal">Municipal</option>
            </select>
          </div>
        </div>
      </div>

      {/* Informações de Localização */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Informações de Localização</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Endereço
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Rua, número"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bairro
            </label>
            <input
              type="text"
              value={formData.neighborhood}
              onChange={(e) => setFormData({...formData, neighborhood: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Nome do bairro"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cidade
            </label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => setFormData({...formData, city: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="São Paulo"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estado
            </label>
            <input
              type="text"
              value={formData.state}
              onChange={(e) => setFormData({...formData, state: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="SP"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              CEP
            </label>
            <input
              type="text"
              value={formData.zip_code}
              onChange={(e) => setFormData({...formData, zip_code: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="01234-567"
            />
          </div>
        </div>
      </div>
      
      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <X className="w-4 h-4 mr-2" />
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
        >
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </form>
  );
}

// Componente de Visualização
interface AgencyViewProps {
  agency?: EnvironmentalAgency;
}

function AgencyView({ agency }: AgencyViewProps) {
  if (!agency) return null;

  return (
    <div className="space-y-6">
      {/* Informações Básicas */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Informações Básicas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Nome do Órgão</label>
            <p className="text-gray-900">{agency.name}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Sigla</label>
            <p className="text-gray-900">{agency.acronym}</p>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-500">Descrição</label>
            <p className="text-gray-900">{agency.description || 'Não informado'}</p>
          </div>
        </div>
      </div>

      {/* Informações de Contato */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Informações de Contato</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Website</label>
            <p className="text-gray-900">{agency.website || 'Não informado'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Email</label>
            <p className="text-gray-900">{agency.email || 'Não informado'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Telefone</label>
            <p className="text-gray-900">{agency.phone || 'Não informado'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Jurisdição</label>
            <p className="text-gray-900">{agency.jurisdiction || 'Não informado'}</p>
          </div>
        </div>
      </div>

      {/* Informações de Localização */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Informações de Localização</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-500">Endereço</label>
            <p className="text-gray-900">{agency.address || 'Não informado'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Bairro</label>
            <p className="text-gray-900">{agency.neighborhood || 'Não informado'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Cidade</label>
            <p className="text-gray-900">{agency.city || 'Não informado'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Estado</label>
            <p className="text-gray-900">{agency.state || 'Não informado'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">CEP</label>
            <p className="text-gray-900">{agency.zip_code || 'Não informado'}</p>
          </div>
        </div>
      </div>

      {/* Informações do Sistema */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Informações do Sistema</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Status</label>
            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
              agency.is_active 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {agency.is_active ? 'Ativo' : 'Inativo'}
            </span>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Criado em</label>
            <p className="text-gray-900">{new Date(agency.created_at).toLocaleDateString('pt-BR')}</p>
          </div>
          {agency.updated_at && (
            <div>
              <label className="block text-sm font-medium text-gray-500">Atualizado em</label>
              <p className="text-gray-900">{new Date(agency.updated_at).toLocaleDateString('pt-BR')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
