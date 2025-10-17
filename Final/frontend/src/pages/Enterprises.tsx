import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Eye, Trash, AlertCircle } from 'lucide-react';
import { Enterprise, EnterpriseFormData, EnterpriseType } from '../types/enterprise';
import { enterpriseService } from '../services/enterpriseService';
import { EnterpriseForm } from '../components/enterprises/EnterpriseForm';
import { convertEnterpriseCoordinates, formatEnterpriseCoordinatesDMS } from '../utils/coordinateConverter';
import Modal from '../components/Modal';

const enterpriseTypeLabels: Record<EnterpriseType, string> = {
  [EnterpriseType.INDUSTRIAL]: "Industrial",
  [EnterpriseType.COMMERCIAL]: "Comercial",
  [EnterpriseType.RESIDENTIAL]: "Residencial",
  [EnterpriseType.AGRICULTURAL]: "Agrícola",
  [EnterpriseType.MINING]: "Mineração",
  [EnterpriseType.INFRASTRUCTURE]: "Infraestrutura",
  [EnterpriseType.OTHER]: "Outro"
};

// Função para formatar coordenada UTM X (000000,0000)
const formatUtmX = (value: number): string => {
  if (!value) return '000000,0000';
  const numValue = Number(value);
  const integerPart = Math.floor(numValue).toString().padStart(6, '0').slice(-6);
  const decimalPart = (numValue % 1).toFixed(4).substring(2).padEnd(4, '0');
  return `${integerPart},${decimalPart}`;
};

// Função para formatar coordenada UTM Y (0000000,0000)
const formatUtmY = (value: number): string => {
  if (!value) return '0000000,0000';
  const numValue = Number(value);
  const integerPart = Math.floor(numValue).toString().padStart(7, '0').slice(-7);
  const decimalPart = (numValue % 1).toFixed(4).substring(2).padEnd(4, '0');
  return `${integerPart},${decimalPart}`;
};

const Enterprises: React.FC = () => {
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEnterprise, setEditingEnterprise] = useState<Enterprise | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [viewingEnterprise, setViewingEnterprise] = useState<Enterprise | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [enterpriseToDelete, setEnterpriseToDelete] = useState<Enterprise | null>(null);

  useEffect(() => {
    loadEnterprises();
  }, []);

  const loadEnterprises = async () => {
    try {
      setLoading(true);
      const data = await enterpriseService.getEnterprises();
      setEnterprises(data);
    } catch (error) {
      console.error('Erro ao carregar empreendimentos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingEnterprise(null);
    setShowModal(true);
  };

  const handleView = (enterprise: Enterprise) => {
    setViewingEnterprise(enterprise);
    setIsViewModalOpen(true);
  };

  const handleEdit = (enterprise: Enterprise) => {
    setEditingEnterprise(enterprise);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await enterpriseService.deleteEnterprise(id);
      await loadEnterprises();
      setIsDeleteModalOpen(false);
      setEnterpriseToDelete(null);
    } catch (error) {
      console.error('Erro ao excluir empreendimento:', error);
      alert('Erro ao excluir empreendimento');
    }
  };

  const handleSubmit = async (formData: EnterpriseFormData) => {
    try {
      setIsSubmitting(true);
      if (editingEnterprise) {
        await enterpriseService.updateEnterprise(editingEnterprise.id, formData);
      } else {
        await enterpriseService.createEnterprise(formData);
      }
      setShowModal(false);
      await loadEnterprises();
    } catch (error) {
      console.error('Erro ao salvar empreendimento:', error);
      alert('Erro ao salvar empreendimento');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingEnterprise(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Carregando empreendimentos...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Empreendimentos</h1>
          <p className="text-gray-600">Gerencie os empreendimentos cadastrados</p>
        </div>
        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Novo Empreendimento
        </button>
      </div>

      {/* Lista de Empreendimentos */}
      {enterprises.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">Nenhum empreendimento cadastrado</div>
          <button
            onClick={handleCreate}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Criar Primeiro Empreendimento
          </button>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Endereço
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Parâmetros
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Coordenadas UTM
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {enterprises.map((enterprise) => (
                <tr key={enterprise.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-medium text-sm">
                            {enterprise.client?.name?.charAt(0) || 'E'}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {enterprise.client?.name || 'Cliente não encontrado'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {enterprise.client?.document || ''}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {enterpriseTypeLabels[enterprise.enterprise_type]}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs">
                      <div className="font-medium">{enterprise.address}</div>
                      {enterprise.neighborhood && (
                        <div className="text-gray-600">{enterprise.neighborhood}</div>
                      )}
                      <div className="text-gray-600">
                        {enterprise.city && enterprise.state && (
                          <span>{enterprise.city} - {enterprise.state}</span>
                        )}
                        {enterprise.zip_code && (
                          <span className="ml-2">CEP: {enterprise.zip_code}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {enterprise.licensing_quantity && enterprise.licensing_unit ? (
                      <div className="text-sm text-gray-900">
                        <span className="font-medium">{enterprise.licensing_quantity}</span>
                        <span className="text-gray-500 ml-1">{enterprise.licensing_unit}</span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">Não informado</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>
                      <div>X: {formatUtmX(enterprise.utm_x)}</div>
                      <div>Y: {formatUtmY(enterprise.utm_y)}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => handleView(enterprise)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Visualizar"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(enterprise)}
                        className="text-yellow-600 hover:text-yellow-800"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setEnterpriseToDelete(enterprise);
                          setIsDeleteModalOpen(true);
                        }}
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

      {/* Modal de Edição */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingEnterprise ? 'Editar Empreendimento' : 'Novo Empreendimento'}
        size="lg"
        footer={
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={handleCloseModal}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                const form = document.querySelector('form');
                if (form) {
                  form.requestSubmit();
                }
              }}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isSubmitting ? 'Salvando...' : editingEnterprise ? 'Atualizar' : 'Criar'}
            </button>
          </div>
        }
      >
        <EnterpriseForm
          enterprise={editingEnterprise ? {
            client_id: editingEnterprise.client_id,
            enterprise_type: editingEnterprise.enterprise_type,
            address: editingEnterprise.address,
            neighborhood: editingEnterprise.neighborhood,
            city: editingEnterprise.city,
            state: editingEnterprise.state,
            zip_code: editingEnterprise.zip_code,
            utm_x: editingEnterprise.utm_x,
            utm_y: editingEnterprise.utm_y,
            activity_description: editingEnterprise.activity_description,
            licensing_quantity: editingEnterprise.licensing_quantity,
            licensing_unit: editingEnterprise.licensing_unit
          } : undefined}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          isLoading={isSubmitting}
          showButtons={false}
        />
      </Modal>

      {/* Modal de Visualização */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Detalhes do Empreendimento"
        size="lg"
      >
        {viewingEnterprise && (
          <div className="space-y-6">
            {/* Informações do Cliente */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">Cliente</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-medium text-lg">
                      {viewingEnterprise.client?.name?.charAt(0) || 'E'}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {viewingEnterprise.client?.name || 'Cliente não encontrado'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {viewingEnterprise.client?.document || ''}
                    </div>
                    {viewingEnterprise.client?.corporate_name && (
                      <div className="text-sm text-gray-500">
                        Razão Social: {viewingEnterprise.client.corporate_name}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Informações do Empreendimento */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">Empreendimento</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tipo</label>
                  <div className="mt-1">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {enterpriseTypeLabels[viewingEnterprise.enterprise_type]}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Atividade</label>
                  <p className="mt-1 text-sm text-gray-900">{viewingEnterprise.activity_description}</p>
                </div>
              </div>
            </div>

            {/* Endereço */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">Endereço</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-900">
                  <div className="font-medium">{viewingEnterprise.address}</div>
                  {viewingEnterprise.neighborhood && (
                    <div className="text-gray-600">{viewingEnterprise.neighborhood}</div>
                  )}
                  <div className="text-gray-600">
                    {viewingEnterprise.city && viewingEnterprise.state && (
                      <span>{viewingEnterprise.city} - {viewingEnterprise.state}</span>
                    )}
                    {viewingEnterprise.zip_code && (
                      <span className="ml-2">CEP: {viewingEnterprise.zip_code}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Coordenadas UTM */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">Coordenadas UTM</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Coordenada X</label>
                  <p className="mt-1 text-sm text-gray-900 font-mono">{formatUtmX(viewingEnterprise.utm_x)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Coordenada Y</label>
                  <p className="mt-1 text-sm text-gray-900 font-mono">{formatUtmY(viewingEnterprise.utm_y)}</p>
                </div>
              </div>
            </div>

            {/* Coordenadas GPS */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">Coordenadas GPS</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-900 font-mono">
                  {(() => {
                    const coords = convertEnterpriseCoordinates(viewingEnterprise);
                    const dms = formatEnterpriseCoordinatesDMS(viewingEnterprise);
                    return (
                      <>
                        <div className="mb-2">
                          <span className="font-medium">Decimal:</span> {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
                        </div>
                        <div>
                          <span className="font-medium">DMS:</span> {dms}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Parâmetros de Licenciamento */}
            {(viewingEnterprise.licensing_quantity || viewingEnterprise.licensing_unit) && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Parâmetros de Licenciamento</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-900">
                    <span className="font-medium">{viewingEnterprise.licensing_quantity}</span>
                    <span className="text-gray-500 ml-1">{viewingEnterprise.licensing_unit}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal de Confirmação de Exclusão */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setEnterpriseToDelete(null);
        }}
        title="Confirmar Exclusão"
        size="sm"
        footer={
          <div className="flex justify-end space-x-3">
            <button
              onClick={() => {
                setIsDeleteModalOpen(false);
                setEnterpriseToDelete(null);
              }}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancelar
            </button>
            <button
              onClick={() => enterpriseToDelete && handleDelete(enterpriseToDelete.id)}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Excluir
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-900">
                Tem certeza que deseja excluir este empreendimento?
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Esta ação não pode ser desfeita.
              </p>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Enterprises;