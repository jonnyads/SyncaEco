import React, { useState, useEffect } from 'react';
import { LicenseCondition, LicenseConditionFormData, emptyConditionForm, conditionStatusLabels } from '../../types/condition';
import { License } from '../../types';
import { conditionService } from '../../services/conditionService';
import { Save, Trash, Calendar, FileText } from 'lucide-react';

interface ConditionFormProps {
  condition?: LicenseCondition;
  onSubmit: (data: LicenseConditionFormData) => Promise<void>;
  onDelete?: () => Promise<void>;
  isSubmitting: boolean;
}

export default function ConditionForm({ condition, onSubmit, onDelete, isSubmitting }: ConditionFormProps) {
  const [formData, setFormData] = useState<LicenseConditionFormData>(emptyConditionForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [licenses, setLicenses] = useState<License[]>([]);
  const [loadingLicenses, setLoadingLicenses] = useState(true);

  // Carregar licenças
  useEffect(() => {
    const loadLicenses = async () => {
      try {
        const licensesData = await conditionService.getLicenses();
        setLicenses(licensesData);
      } catch (error) {
        console.error('Erro ao carregar licenças:', error);
      } finally {
        setLoadingLicenses(false);
      }
    };

    loadLicenses();
  }, []);

  // Preencher formulário quando condicionante for fornecida (edição)
  useEffect(() => {
    if (condition) {
      setFormData({
        license_id: condition.license_id,
        description: condition.description,
        deadline: condition.deadline,
        status: condition.status
      });
    } else {
      setFormData(emptyConditionForm);
    }
  }, [condition]);

  // Atualizar campo do formulário
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Limpar erro do campo quando ele for editado
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Validar formulário
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.license_id) {
      newErrors.license_id = 'Licença é obrigatória';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Descrição é obrigatória';
    }
    
    if (!formData.deadline) {
      newErrors.deadline = 'Prazo é obrigatório';
    } else {
      const deadlineDate = new Date(formData.deadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (deadlineDate < today && formData.status === 'pending') {
        newErrors.deadline = 'Prazo não pode ser anterior à data atual para condicionantes pendentes';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Enviar formulário
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Licença */}
        <div className="md:col-span-2">
          <label htmlFor="license_id" className="block text-sm font-medium text-gray-700 mb-1">
            Licença *
          </label>
          <select
            id="license_id"
            name="license_id"
            value={formData.license_id || ''}
            onChange={handleChange}
            className={`input-field ${errors.license_id ? 'border-red-500' : ''}`}
            disabled={loadingLicenses}
          >
            <option value="">
              {loadingLicenses ? 'Carregando licenças...' : 'Selecione uma licença'}
            </option>
            {licenses.map((license) => (
              <option key={license.id} value={license.id}>
                {license.license_number} - {license.client_name} ({license.municipality})
              </option>
            ))}
          </select>
          {errors.license_id && <p className="mt-1 text-xs text-red-500">{errors.license_id}</p>}
        </div>

        {/* Status */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="input-field"
          >
            {Object.entries(conditionStatusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Prazo */}
        <div>
          <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-1">
            Prazo *
          </label>
          <input
            type="date"
            id="deadline"
            name="deadline"
            value={formData.deadline}
            onChange={handleChange}
            className={`input-field ${errors.deadline ? 'border-red-500' : ''}`}
          />
          {errors.deadline && <p className="mt-1 text-xs text-red-500">{errors.deadline}</p>}
        </div>

        {/* Descrição */}
        <div className="md:col-span-2">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Descrição *
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className={`input-field ${errors.description ? 'border-red-500' : ''}`}
            placeholder="Descreva detalhadamente a condicionante..."
          />
          {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
        </div>
      </div>

      {/* Informações adicionais */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="flex items-start">
          <FileText className="w-5 h-5 text-blue-600 mt-0.5 mr-3" />
          <div>
            <h4 className="text-sm font-medium text-blue-900">Dicas para descrição</h4>
            <ul className="mt-2 text-sm text-blue-700 space-y-1">
              <li>• Seja específico sobre o que deve ser feito</li>
              <li>• Inclua prazos e frequências quando aplicável</li>
              <li>• Mencione responsáveis ou departamentos</li>
              <li>• Especifique documentos ou relatórios necessários</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Botões de ação */}
      <div className="flex justify-between pt-4 border-t border-gray-200">
        {/* Botão de excluir (apenas para edição) */}
        {condition && onDelete && (
          <button
            type="button"
            onClick={onDelete}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-800 flex items-center disabled:opacity-50"
          >
            <Trash className="w-4 h-4 mr-2" />
            Excluir
          </button>
        )}
        
        {/* Botão de salvar */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary ml-auto flex items-center"
        >
          <Save className="w-4 h-4 mr-2" />
          {isSubmitting ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </form>
  );
}
