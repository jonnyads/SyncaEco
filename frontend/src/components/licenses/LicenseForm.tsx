import React, { useState, useEffect } from 'react';
import { licenseService } from '../../services/licenseService';
import { Process, LicenseFormData, LicenseConditionFormData } from '../../types';

interface LicenseFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  license?: any;
}

const LicenseForm: React.FC<LicenseFormProps> = ({
  isOpen,
  onClose,
  onSuccess,
  license
}) => {
  const [formData, setFormData] = useState<LicenseFormData>({
    process_number: '',
    process_id: 0,
    client_name: '',
    client_document: '',
    municipality: '',
    utm_x: '',
    utm_y: '',
    emission_date: '',
    validity_date: '',
    conditions: []
  });

  const [processes, setProcesses] = useState<Process[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Estados para o campo de busca de processo
  const [processSearchTerm, setProcessSearchTerm] = useState('');
  const [showProcessDropdown, setShowProcessDropdown] = useState(false);
  const [filteredProcesses, setFilteredProcesses] = useState<Process[]>([]);

  useEffect(() => {
    if (isOpen) {
      loadProcesses();
      if (license) {
        setFormData({
          license_number: license.license_number || '',
          process_number: license.process_number || '',
          process_id: license.process_id || 0,
          client_name: license.client_name || '',
          client_document: license.client_document || '',
          municipality: license.municipality || '',
          utm_x: license.utm_x?.toString() || '',
          utm_y: license.utm_y?.toString() || '',
          emission_date: license.emission_date ? license.emission_date.split('T')[0] : '',
          validity_date: license.validity_date ? license.validity_date.split('T')[0] : '',
          conditions: license.conditions || []
        });
        
        // Carregar o nome do processo selecionado para exibição
        if (license.process_id && license.process) {
          setProcessSearchTerm(license.process.title);
        }
      } else {
        resetForm();
      }
    }
  }, [isOpen, license]);

  // Fechar dropdown quando clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.process-search-container')) {
        setShowProcessDropdown(false);
      }
    };

    if (showProcessDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showProcessDropdown]);

  const loadProcesses = async () => {
    try {
      const data = await licenseService.getAvailableProcesses();
      setProcesses(data);
      setFilteredProcesses(data);
    } catch (error) {
      console.error('Erro ao carregar processos:', error);
    }
  };

  // Função para filtrar processos baseado no termo de busca
  const filterProcesses = (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setFilteredProcesses(processes);
      return;
    }

    const filtered = processes.filter(process => 
      process.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      process.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      process.id.toString().includes(searchTerm)
    );
    setFilteredProcesses(filtered);
  };

  // Função para selecionar um processo
  const selectProcess = (process: Process) => {
    setFormData(prev => ({
      ...prev,
      process_id: process.id,
      process_number: `PROC-${process.id.toString().padStart(3, '0')}` // Gerar número do processo
    }));
    setProcessSearchTerm(process.title);
    setShowProcessDropdown(false);
    
    // Preencher automaticamente alguns campos baseados no processo selecionado
    if (process.client) {
      setFormData(prev => ({
        ...prev,
        client_name: process.client
      }));
    }
    if (process.municipality) {
      setFormData(prev => ({
        ...prev,
        municipality: process.municipality
      }));
    }
  };

  // Função para limpar seleção de processo
  const clearProcessSelection = () => {
    setFormData(prev => ({
      ...prev,
      process_id: 0,
      process_number: ''
    }));
    setProcessSearchTerm('');
    setShowProcessDropdown(false);
  };

  const resetForm = () => {
    setFormData({
      license_number: '',
      process_number: '',
      process_id: 0,
      client_name: '',
      client_document: '',
      municipality: '',
      utm_x: '',
      utm_y: '',
      emission_date: '',
      validity_date: '',
      conditions: []
    });
    setErrors({});
    setProcessSearchTerm('');
    setShowProcessDropdown(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpar erro do campo
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const addCondition = () => {
    setFormData(prev => ({
      ...prev,
      conditions: [
        ...prev.conditions,
        {
          description: '',
          deadline: '',
          status: 'pending' as const
        }
      ]
    }));
  };

  const removeCondition = (index: number) => {
    setFormData(prev => ({
      ...prev,
      conditions: prev.conditions.filter((_, i) => i !== index)
    }));
  };

  const updateCondition = (index: number, field: keyof LicenseConditionFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      conditions: prev.conditions.map((condition, i) =>
        i === index ? { ...condition, [field]: value } : condition
      )
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.license_number.trim()) {
      newErrors.license_number = 'Número da licença é obrigatório';
    }

    if (!formData.process_number.trim()) {
      newErrors.process_number = 'Número do processo é obrigatório';
    }

    if (!formData.process_id) {
      newErrors.process_id = 'Selecione um processo';
    }

    if (!formData.client_name.trim()) {
      newErrors.client_name = 'Nome do cliente é obrigatório';
    }

    if (!formData.client_document.trim()) {
      newErrors.client_document = 'CPF/CNPJ é obrigatório';
    }

    if (!formData.municipality.trim()) {
      newErrors.municipality = 'Município é obrigatório';
    }

    if (!formData.utm_x.trim()) {
      newErrors.utm_x = 'Coordenada UTM X é obrigatória';
    }

    if (!formData.utm_y.trim()) {
      newErrors.utm_y = 'Coordenada UTM Y é obrigatória';
    }

    if (!formData.emission_date) {
      newErrors.emission_date = 'Data de emissão é obrigatória';
    }

    if (!formData.validity_date) {
      newErrors.validity_date = 'Data de validade é obrigatória';
    }

    // Validar condicionantes
    formData.conditions.forEach((condition, index) => {
      if (!condition.description.trim()) {
        newErrors[`condition_${index}_description`] = 'Descrição da condicionante é obrigatória';
      }
      if (!condition.deadline) {
        newErrors[`condition_${index}_deadline`] = 'Prazo da condicionante é obrigatório';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const licenseData = {
        ...formData,
        process_id: Number(formData.process_id),
        utm_x: Number(formData.utm_x),
        utm_y: Number(formData.utm_y),
        conditions: formData.conditions.map(condition => ({
          ...condition,
          deadline: condition.deadline
        }))
      };

      if (license) {
        await licenseService.updateLicense(license.id, licenseData);
      } else {
        await licenseService.createLicense(licenseData);
      }

      onSuccess();
      onClose();
      resetForm();
    } catch (error: any) {
      console.error('Erro ao salvar licença:', error);
      if (error.response?.data?.detail) {
        setErrors({ submit: error.response.data.detail });
      } else {
        setErrors({ submit: 'Erro ao salvar licença' });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {license ? 'Editar Licença' : 'Nova Licença'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informações Básicas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número da Licença *
              </label>
              <input
                type="text"
                name="license_number"
                value={formData.license_number}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md ${
                  errors.license_number ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ex: LIC-2024-001"
              />
              {errors.license_number && (
                <p className="text-red-500 text-sm mt-1">{errors.license_number}</p>
              )}
            </div>

            <div className="relative process-search-container">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Processo *
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={processSearchTerm}
                  onChange={(e) => {
                    setProcessSearchTerm(e.target.value);
                    filterProcesses(e.target.value);
                    setShowProcessDropdown(true);
                  }}
                  onFocus={() => setShowProcessDropdown(true)}
                  className={`w-full px-3 py-2 border rounded-md ${
                    errors.process_id ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Digite para buscar um processo..."
                />
                {formData.process_id > 0 && (
                  <button
                    type="button"
                    onClick={clearProcessSelection}
                    className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                )}
                
                {/* Dropdown de processos */}
                {showProcessDropdown && filteredProcesses.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                    {filteredProcesses.map(process => (
                      <div
                        key={process.id}
                        onClick={() => selectProcess(process)}
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                      >
                        <div className="font-medium text-gray-900">{process.title}</div>
                        <div className="text-sm text-gray-500">{process.description}</div>
                        <div className="text-xs text-gray-400">
                          ID: {process.id} | Status: {process.status}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Mensagem quando não há resultados */}
                {showProcessDropdown && filteredProcesses.length === 0 && processSearchTerm && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                    <div className="px-3 py-2 text-gray-500 text-center">
                      Nenhum processo encontrado
                    </div>
                  </div>
                )}
              </div>
              
              {/* Campo oculto para o número do processo */}
              <input
                type="hidden"
                name="process_number"
                value={formData.process_number}
              />
              
              {errors.process_id && (
                <p className="text-red-500 text-sm mt-1">{errors.process_id}</p>
              )}
            </div>


            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cliente *
              </label>
              <input
                type="text"
                name="client_name"
                value={formData.client_name}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md ${
                  errors.client_name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Nome do cliente"
              />
              {errors.client_name && (
                <p className="text-red-500 text-sm mt-1">{errors.client_name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CPF/CNPJ Cliente *
              </label>
              <input
                type="text"
                name="client_document"
                value={formData.client_document}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md ${
                  errors.client_document ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="000.000.000-00 ou 00.000.000/0000-00"
              />
              {errors.client_document && (
                <p className="text-red-500 text-sm mt-1">{errors.client_document}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Município *
              </label>
              <input
                type="text"
                name="municipality"
                value={formData.municipality}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md ${
                  errors.municipality ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Nome do município"
              />
              {errors.municipality && (
                <p className="text-red-500 text-sm mt-1">{errors.municipality}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Coordenada UTM X *
              </label>
              <input
                type="number"
                step="0.01"
                name="utm_x"
                value={formData.utm_x}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md ${
                  errors.utm_x ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ex: 123456.78"
              />
              {errors.utm_x && (
                <p className="text-red-500 text-sm mt-1">{errors.utm_x}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Coordenada UTM Y *
              </label>
              <input
                type="number"
                step="0.01"
                name="utm_y"
                value={formData.utm_y}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md ${
                  errors.utm_y ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ex: 9876543.21"
              />
              {errors.utm_y && (
                <p className="text-red-500 text-sm mt-1">{errors.utm_y}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data de Emissão *
              </label>
              <input
                type="date"
                name="emission_date"
                value={formData.emission_date}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md ${
                  errors.emission_date ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.emission_date && (
                <p className="text-red-500 text-sm mt-1">{errors.emission_date}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data de Validade *
              </label>
              <input
                type="date"
                name="validity_date"
                value={formData.validity_date}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md ${
                  errors.validity_date ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.validity_date && (
                <p className="text-red-500 text-sm mt-1">{errors.validity_date}</p>
              )}
            </div>
          </div>

          {/* Condicionantes */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Condicionantes</h3>
              <button
                type="button"
                onClick={addCondition}
                className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
              >
                Adicionar Condicionante
              </button>
            </div>

            {formData.conditions.map((condition, index) => (
              <div key={index} className="border rounded-lg p-4 mb-4 bg-gray-50">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-medium text-gray-700">Condicionante {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeCondition(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Remover
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Descrição *
                    </label>
                    <textarea
                      value={condition.description}
                      onChange={(e) => updateCondition(index, 'description', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-md ${
                        errors[`condition_${index}_description`] ? 'border-red-500' : 'border-gray-300'
                      }`}
                      rows={3}
                      placeholder="Descreva a condicionante..."
                    />
                    {errors[`condition_${index}_description`] && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors[`condition_${index}_description`]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prazo *
                    </label>
                    <input
                      type="date"
                      value={condition.deadline}
                      onChange={(e) => updateCondition(index, 'deadline', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-md ${
                        errors[`condition_${index}_deadline`] ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors[`condition_${index}_deadline`] && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors[`condition_${index}_deadline`]}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Erro geral */}
          {errors.submit && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {errors.submit}
            </div>
          )}

          {/* Botões */}
          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? 'Salvando...' : (license ? 'Atualizar' : 'Criar')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LicenseForm;
