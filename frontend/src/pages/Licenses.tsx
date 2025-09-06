import React, { useState, useEffect } from 'react';
import { licenseService } from '../services/licenseService';
import { LicenseWithProcess } from '../types';
import LicenseForm from '../components/licenses/LicenseForm';

const Licenses: React.FC = () => {
  const [licenses, setLicenses] = useState<LicenseWithProcess[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLicense, setEditingLicense] = useState<LicenseWithProcess | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    loadLicenses();
  }, []);

  const loadLicenses = async () => {
    try {
      setLoading(true);
      const data = await licenseService.getLicenses();
      setLicenses(data);
      setError(null);
    } catch (err: any) {
      setError('Erro ao carregar licenças');
      console.error('Erro ao carregar licenças:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLicense = () => {
    setEditingLicense(null);
    setIsFormOpen(true);
  };

  const handleEditLicense = (license: LicenseWithProcess) => {
    setEditingLicense(license);
    setIsFormOpen(true);
  };

  const handleDeleteLicense = async (id: number) => {
    if (window.confirm('Tem certeza que deseja deletar esta licença?')) {
      try {
        await licenseService.deleteLicense(id);
        await loadLicenses();
      } catch (err: any) {
        console.error('Erro ao deletar licença:', err);
        alert('Erro ao deletar licença');
      }
    }
  };

  const handleFormSuccess = () => {
    loadLicenses();
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingLicense(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatDocument = (document: string) => {
    // Formatar CPF ou CNPJ
    const cleaned = document.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    } else if (cleaned.length === 14) {
      return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
    }
    return document;
  };

  const getStatusColor = (validityDate: string) => {
    const today = new Date();
    const validity = new Date(validityDate);
    const diffTime = validity.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return 'bg-red-100 text-red-800'; // Expirada
    } else if (diffDays <= 30) {
      return 'bg-yellow-100 text-yellow-800'; // Próxima do vencimento
    } else {
      return 'bg-green-100 text-green-800'; // Válida
    }
  };

  const getStatusText = (validityDate: string) => {
    const today = new Date();
    const validity = new Date(validityDate);
    const diffTime = validity.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return 'Expirada';
    } else if (diffDays <= 30) {
      return 'Próxima do vencimento';
    } else {
      return 'Válida';
    }
  };

  // Filtrar licenças
  const filteredLicenses = licenses.filter(license => {
    const matchesSearch = 
      license.license_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      license.process_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      license.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      license.municipality.toLowerCase().includes(searchTerm.toLowerCase()) ||
      license.client_document.includes(searchTerm);

    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'valid' && getStatusText(license.validity_date) === 'Válida') ||
      (filterStatus === 'expiring' && getStatusText(license.validity_date) === 'Próxima do vencimento') ||
      (filterStatus === 'expired' && getStatusText(license.validity_date) === 'Expirada');

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Licenças</h1>
        <button
          onClick={handleCreateLicense}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 flex items-center"
        >
          <span className="mr-2">+</span>
          Nova Licença
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Buscar
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por número da licença, processo, cliente, município ou documento..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas</option>
              <option value="valid">Válidas</option>
              <option value="expiring">Próximas do vencimento</option>
              <option value="expired">Expiradas</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Lista de Licenças */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {filteredLicenses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Nenhuma licença encontrada</p>
            <p className="text-gray-400 text-sm mt-2">
              {searchTerm || filterStatus !== 'all' 
                ? 'Tente ajustar os filtros de busca'
                : 'Clique em "Nova Licença" para começar'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Número da Licença
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Número do Processo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Município
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Emissão
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Validade
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Condicionantes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLicenses.map((license) => (
                  <tr key={license.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {license.license_number}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {license.process_number}
                      </div>
                      {license.process && (
                        <div className="text-sm text-gray-500">
                          {license.process.title}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {license.client_name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatDocument(license.client_document)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {license.municipality}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(license.emission_date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(license.validity_date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(license.validity_date)}`}>
                        {getStatusText(license.validity_date)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {license.conditions?.length || 0} condicionante(s)
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditLicense(license)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteLicense(license.id!)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Deletar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal do Formulário */}
      <LicenseForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSuccess={handleFormSuccess}
        license={editingLicense}
      />
    </div>
  );
};

export default Licenses;
