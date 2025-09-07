import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit, Eye, Trash, Calendar, FileText, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { LicenseCondition, LicenseConditionFormData, conditionStatusLabels, conditionStatusColors } from '../types/condition';
import { conditionService } from '../services/conditionService';
import Modal from '../components/Modal';
import ConditionForm from '../components/conditions/ConditionForm';

export default function Conditions() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedCondition, setSelectedCondition] = useState<LicenseCondition | undefined>(undefined);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // Buscar condicionantes
  const { data: conditions = [], isLoading } = useQuery({
    queryKey: ['conditions'],
    queryFn: conditionService.getConditions
  });
  
  // Criar condicionante
  const createMutation = useMutation({
    mutationFn: (data: LicenseConditionFormData) => conditionService.createCondition(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conditions'] });
      setIsCreateModalOpen(false);
    }
  });
  
  // Atualizar condicionante
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: LicenseConditionFormData }) => 
      conditionService.updateCondition(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conditions'] });
      setIsEditModalOpen(false);
    }
  });
  
  // Excluir condicionante
  const deleteMutation = useMutation({
    mutationFn: (id: number) => conditionService.deleteCondition(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conditions'] });
      setIsDeleteModalOpen(false);
    }
  });
  
  // Filtrar condicionantes
  const filteredConditions = conditions.filter(condition => {
    const matchesSearch = 
      condition.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      condition.license?.license_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      condition.license?.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      condition.license?.municipality.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || condition.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Handlers
  const handleCreate = () => {
    setSelectedCondition(undefined);
    setIsCreateModalOpen(true);
  };

  const handleEdit = (condition: LicenseCondition) => {
    setSelectedCondition(condition);
    setIsEditModalOpen(true);
  };

  const handleView = (condition: LicenseCondition) => {
    setSelectedCondition(condition);
    setIsViewModalOpen(true);
  };

  const handleDelete = (condition: LicenseCondition) => {
    setSelectedCondition(condition);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (selectedCondition) {
      await deleteMutation.mutateAsync(selectedCondition.id);
    }
  };

  const handleCreateSubmit = async (data: LicenseConditionFormData) => {
    await createMutation.mutateAsync(data);
  };

  const handleUpdateSubmit = async (data: LicenseConditionFormData) => {
    if (selectedCondition) {
      await updateMutation.mutateAsync({ id: selectedCondition.id, data });
    }
  };

  // Função para obter ícone do status
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'expired': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  // Função para verificar se está próxima do vencimento
  const isNearDeadline = (deadline: string) => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30 && diffDays >= 0;
  };

  // Função para verificar se está vencida
  const isExpired = (deadline: string) => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    return deadlineDate < today;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Carregando condicionantes...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Condicionantes</h1>
          <p className="text-gray-600">Gerencie as condicionantes das licenças ambientais</p>
        </div>
        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nova Condicionante
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Busca */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Buscar por descrição, licença, cliente ou município..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          {/* Filtro por status */}
          <div className="sm:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Todos os status</option>
              <option value="pending">Pendente</option>
              <option value="completed">Concluída</option>
              <option value="expired">Expirada</option>
            </select>
          </div>
        </div>
      </div>

      {/* Lista de Condicionantes */}
      {filteredConditions.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma condicionante encontrada</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || statusFilter !== 'all' 
              ? 'Tente ajustar os filtros de busca.' 
              : 'Comece criando uma nova condicionante.'
            }
          </p>
          {!searchTerm && statusFilter === 'all' && (
            <div className="mt-6">
              <button
                onClick={handleCreate}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Nova Condicionante
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Licença
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Descrição
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Prazo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredConditions.map((condition) => (
                <tr key={condition.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <FileText className="w-5 h-5 text-blue-600" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {condition.license?.license_number || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {condition.license?.client_name} - {condition.license?.municipality}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {condition.description}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${conditionStatusColors[condition.status]}`}>
                      {getStatusIcon(condition.status)}
                      <span className="ml-1">{conditionStatusLabels[condition.status]}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 text-gray-400 mr-1" />
                      <span className={isExpired(condition.deadline) ? 'text-red-600 font-medium' : isNearDeadline(condition.deadline) ? 'text-yellow-600 font-medium' : ''}>
                        {new Date(condition.deadline).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => handleView(condition)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Visualizar"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(condition)}
                        className="text-yellow-600 hover:text-yellow-800"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(condition)}
                        className="text-red-600 hover:text-red-800"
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
      )}
      
      {/* Modal de Criação */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Nova Condicionante"
        size="lg"
      >
        <ConditionForm
          onSubmit={handleCreateSubmit}
          isSubmitting={createMutation.isPending}
        />
      </Modal>
      
      {/* Modal de Edição */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Editar Condicionante"
        size="lg"
      >
        {selectedCondition && (
          <ConditionForm
            condition={selectedCondition}
            onSubmit={handleUpdateSubmit}
            onDelete={() => setIsDeleteModalOpen(true)}
            isSubmitting={updateMutation.isPending}
          />
        )}
      </Modal>

      {/* Modal de Visualização */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Detalhes da Condicionante"
        size="lg"
      >
        {selectedCondition && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <h3 className="text-sm font-medium text-gray-500">Descrição</h3>
                <p className="mt-1 text-sm text-gray-900">{selectedCondition.description}</p>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500">Licença</h3>
                <p className="mt-1 text-sm text-gray-900">
                  {selectedCondition.license?.license_number} - {selectedCondition.license?.client_name}
                </p>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500">Status</h3>
                <span className={`mt-1 inline-block px-2 py-1 text-xs font-medium rounded-full ${conditionStatusColors[selectedCondition.status]}`}>
                  {conditionStatusLabels[selectedCondition.status]}
                </span>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500">Prazo</h3>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(selectedCondition.deadline).toLocaleDateString('pt-BR')}
                </p>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500">Município</h3>
                <p className="mt-1 text-sm text-gray-900">{selectedCondition.license?.municipality}</p>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  handleEdit(selectedCondition);
                }}
                className="btn-secondary"
              >
                Editar
              </button>
            </div>
          </div>
        )}
      </Modal>
      
      {/* Modal de Confirmação de Exclusão */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Excluir Condicionante"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            Tem certeza que deseja excluir esta condicionante?
          </p>
          <p className="text-sm text-gray-500">
            Esta ação não pode ser desfeita.
          </p>
          
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
              disabled={deleteMutation.isPending}
            >
              Cancelar
            </button>
            <button
              onClick={confirmDelete}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Excluindo...' : 'Excluir'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
