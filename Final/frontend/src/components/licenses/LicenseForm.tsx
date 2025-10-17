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

  const [processes, setProcesses] = useState<Process[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingProcesses, setLoadingProcesses] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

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
      } else {
        resetForm();
      }
    }
  }, [isOpen, license]);

  const loadProcesses = async () => {
    try {
      setLoadingProcesses(true);
      const processesData = await licenseService.getProcesses();
      setProcesses(processesData);
    } catch (error) {
      console.error('Erro ao carregar processos:', error);
    } finally {
      setLoadingProcesses(false);
    }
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
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleProcessChange = async (processId: number) => {
    const process = processes.find(p => p.id === processId);
    if (process) {
      setFormData(prev => ({
        ...prev,
        process_id: processId,
        process_number: process.processNumber,
        client_name: process.client || '',
        municipality: process.municipality || ''
      }));
    }
  };

  const addCondition = () => {
    setFormData(prev => ({
      ...prev,
      conditions: [...prev.conditions, {
        description: '',
        deadline: '',
        status: 'pending'
      }]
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

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.license_number.trim()) {
      newErrors.license_number = 'Número da licença é obrigatório';
    }

    if (!formData.process_id) {
      newErrors.process_id = 'Processo é obrigatório';
    }

    if (!formData.client_name.trim()) {
      newErrors.client_name = 'Nome do cliente é obrigatório';
    }

    if (!formData.client_document.trim()) {
      newErrors.client_document = 'Documento do cliente é obrigatório';
    }

    if (!formData.municipality.trim()) {
      newErrors.municipality = 'Município é obrigatório';
    }

    if (!formData.emission_date) {
      newErrors.emission_date = 'Data de emissão é obrigatória';
    }

    if (!formData.validity_date) {
      newErrors.validity_date = 'Data de validade é obrigatória';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      setLoading(true);
      
      if (license && license.id) {
        await licenseService.updateLicense(license.id, formData);
      } else {
        await licenseService.createLicense(formData);
      }
      
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Erro ao salvar licença:', error);
      alert('Erro ao salvar licença');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {license ? 'Editar Licença' : 'Nova Licença'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Número da Licença */}
              <div>
                <label htmlFor="license_number" className="block text-sm font-medium text-gray-700 mb-1">
                  Número da Licença *
                </label>
                <input
                  type="text"
                  id="license_number"
                  name="license_number"
                  value={formData.license_number}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md ${errors.license_number ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Ex: LIC-2024-001"
                />
                {errors.license_number && <p className="mt-1 text-xs text-red-500">{errors.license_number}</p>}
              </div>

              {/* Processo */}
              <div>
                <label htmlFor="process_id" className="block text-sm font-medium text-gray-700 mb-1">
                  Processo *
                </label>
                <select
                  id="process_id"
                  name="process_id"
                  value={formData.process_id || ''}
                  onChange={(e) => handleProcessChange(Number(e.target.value))}
                  className={`w-full px-3 py-2 border rounded-md ${errors.process_id ? 'border-red-500' : 'border-gray-300'}`}
                  disabled={loadingProcesses}
                >
                  <option value="">
                    {loadingProcesses ? 'Carregando processos...' : 'Selecione um processo'}
                  </option>
                  {processes.map((process) => (
                    <option key={process.id} value={process.id}>
                      {process.processNumber} - {process.client} ({process.municipality})
                    </option>
                  ))}
                </select>
                {errors.process_id && <p className="mt-1 text-xs text-red-500">{errors.process_id}</p>}
              </div>

              {/* Número do Processo */}
              <div>
                <label htmlFor="process_number" className="block text-sm font-medium text-gray-700 mb-1">
                  Número do Processo
                </label>
                <input
                  type="text"
                  id="process_number"
                  name="process_number"
                  value={formData.process_number}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                  readOnly
                />
              </div>

              {/* Cliente */}
              <div>
                <label htmlFor="client_name" className="block text-sm font-medium text-gray-700 mb-1">
                  Nome do Cliente *
                </label>
                <input
                  type="text"
                  id="client_name"
                  name="client_name"
                  value={formData.client_name}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md ${errors.client_name ? 'border-red-500' : 'border-gray-300'}`}
                />
                {errors.client_name && <p className="mt-1 text-xs text-red-500">{errors.client_name}</p>}
              </div>

              {/* Documento do Cliente */}
              <div>
                <label htmlFor="client_document" className="block text-sm font-medium text-gray-700 mb-1">
                  Documento do Cliente *
                </label>
                <input
                  type="text"
                  id="client_document"
                  name="client_document"
                  value={formData.client_document}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md ${errors.client_document ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="CPF/CNPJ"
                />
                {errors.client_document && <p className="mt-1 text-xs text-red-500">{errors.client_document}</p>}
              </div>

              {/* Município */}
              <div>
                <label htmlFor="municipality" className="block text-sm font-medium text-gray-700 mb-1">
                  Município *
                </label>
                <input
                  type="text"
                  id="municipality"
                  name="municipality"
                  value={formData.municipality}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md ${errors.municipality ? 'border-red-500' : 'border-gray-300'}`}
                />
                {errors.municipality && <p className="mt-1 text-xs text-red-500">{errors.municipality}</p>}
              </div>

              {/* Coordenadas UTM */}
              <div>
                <label htmlFor="utm_x" className="block text-sm font-medium text-gray-700 mb-1">
                  Coordenada UTM X
                </label>
                <input
                  type="number"
                  id="utm_x"
                  name="utm_x"
                  value={formData.utm_x}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  step="0.01"
                />
              </div>

              <div>
                <label htmlFor="utm_y" className="block text-sm font-medium text-gray-700 mb-1">
                  Coordenada UTM Y
                </label>
                <input
                  type="number"
                  id="utm_y"
                  name="utm_y"
                  value={formData.utm_y}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  step="0.01"
                />
              </div>

              {/* Datas */}
              <div>
                <label htmlFor="emission_date" className="block text-sm font-medium text-gray-700 mb-1">
                  Data de Emissão *
                </label>
                <input
                  type="date"
                  id="emission_date"
                  name="emission_date"
                  value={formData.emission_date}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md ${errors.emission_date ? 'border-red-500' : 'border-gray-300'}`}
                />
                {errors.emission_date && <p className="mt-1 text-xs text-red-500">{errors.emission_date}</p>}
              </div>

              <div>
                <label htmlFor="validity_date" className="block text-sm font-medium text-gray-700 mb-1">
                  Data de Validade *
                </label>
                <input
                  type="date"
                  id="validity_date"
                  name="validity_date"
                  value={formData.validity_date}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md ${errors.validity_date ? 'border-red-500' : 'border-gray-300'}`}
                />
                {errors.validity_date && <p className="mt-1 text-xs text-red-500">{errors.validity_date}</p>}
              </div>
            </div>

            {/* Condicionantes */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Condicionantes</h3>
                <button
                  type="button"
                  onClick={addCondition}
                  className="px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
                >
                  Adicionar Condicionante
                </button>
              </div>

              {formData.conditions.map((condition, index) => (
                <div key={index} className="border border-gray-200 rounded-md p-4 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Descrição
                      </label>
                      <textarea
                        value={condition.description}
                        onChange={(e) => updateCondition(index, 'description', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        rows={2}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Prazo
                      </label>
                      <input
                        type="date"
                        value={condition.deadline}
                        onChange={(e) => updateCondition(index, 'deadline', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeCondition(index)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Botões */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Salvando...' : license ? 'Atualizar' : 'Criar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LicenseForm;