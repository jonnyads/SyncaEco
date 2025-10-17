import React, { useState, useEffect } from 'react';
import { Process, ProcessFormData, emptyProcessForm, statusOptions, processTypeOptions, processSubTypes, clientOptions } from '../../types/process';
import { Enterprise } from '../../types/enterprise';
import { Technician } from '../../types/technician';
import { processService } from '../../services/processService';
import { technicianService } from '../../services/technicianService';
import { Save, Trash, Calendar } from 'lucide-react';

interface ProcessFormProps {
  process?: Process;
  onSubmit: (data: ProcessFormData) => Promise<void>;
  onDelete?: () => Promise<void>;
  isSubmitting: boolean;
}

export default function ProcessForm({ process, onSubmit, onDelete, isSubmitting }: ProcessFormProps) {
  const [formData, setFormData] = useState<ProcessFormData>(emptyProcessForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [loadingEnterprises, setLoadingEnterprises] = useState(true);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [loadingTechnicians, setLoadingTechnicians] = useState(true);
  
  // Carregar empreendimentos e técnicos
  useEffect(() => {
    const loadData = async () => {
      try {
        // Carregar empreendimentos
        const enterprisesData = await processService.getEnterprises();
        setEnterprises(enterprisesData);
        
        // Carregar técnicos
        const techniciansData = await technicianService.getTechnicians();
        setTechnicians(techniciansData);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setLoadingEnterprises(false);
        setLoadingTechnicians(false);
      }
    };

    loadData();
  }, []);
  
  // Preencher formulário quando processo for fornecido (edição)
  useEffect(() => {
    if (process) {
      setFormData({
        processNumber: process.processNumber,
        protocolDate: process.protocolDate,
        processType: process.processType,
        subType: process.subType,
        object: process.object,
        client: process.client || '',
        municipality: process.municipality,
        status: process.status || 'Em Andamento',
        responsibleTechnician: process.responsibleTechnician || '',
        observations: process.observations || '',
        enterprise_id: process.enterprise_id
      });
    } else {
      setFormData(emptyProcessForm);
    }
  }, [process]);
  
  // Atualizar campo do formulário
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Se mudou o tipo de processo, limpar o sub tipo
    if (name === 'processType') {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value,
        subType: '' // Limpar sub tipo quando mudar o tipo principal
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    // Limpar erro do campo quando ele for editado
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Atualizar empreendimento e preencher cliente automaticamente
  const handleEnterpriseChange = async (enterpriseId: number | undefined) => {
    setFormData(prev => ({ ...prev, enterprise_id: enterpriseId }));
    
    if (enterpriseId) {
      try {
        const enterprise = await processService.getEnterprises().then(enterprises => 
          enterprises.find(e => e.id === enterpriseId)
        );
        if (enterprise) {
          setFormData(prev => ({ 
            ...prev, 
            enterprise_id: enterpriseId,
            client: enterprise.client?.name || '',
            municipality: enterprise.city || ''
          }));
        }
      } catch (error) {
        console.error('Erro ao carregar dados do empreendimento:', error);
      }
    } else {
      setFormData(prev => ({ 
        ...prev, 
        enterprise_id: undefined,
        client: '',
        municipality: ''
      }));
    }
    
    if (errors.enterprise_id) {
      setErrors(prev => ({ ...prev, enterprise_id: '' }));
    }
  };

  
  // Validar formulário
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    // Validações básicas
    if (!formData.processNumber.trim()) {
      newErrors.processNumber = 'Número do processo é obrigatório';
    }
    
    if (!formData.protocolDate) {
      newErrors.protocolDate = 'Data de protocolo é obrigatória';
    }
    
    if (!formData.processType.trim()) {
      newErrors.processType = 'Tipo de processo é obrigatório';
    }
    
    if (!formData.object.trim()) {
      newErrors.object = 'Objeto do processo é obrigatório';
    }
    
    if (!formData.municipality.trim()) {
      newErrors.municipality = 'Município é obrigatório';
    }
    
    if (!formData.enterprise_id) {
      newErrors.enterprise_id = 'Empreendimento é obrigatório';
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
        {/* Número do Processo */}
        <div>
          <label htmlFor="processNumber" className="block text-sm font-medium text-gray-700 mb-1">
            Número do Processo *
          </label>
          <input
            type="text"
            id="processNumber"
            name="processNumber"
            value={formData.processNumber}
            onChange={handleChange}
            className={`input-field ${errors.processNumber ? 'border-red-500' : ''}`}
            placeholder="Ex: PROC-2024-001"
          />
          {errors.processNumber && <p className="mt-1 text-xs text-red-500">{errors.processNumber}</p>}
        </div>
        
        {/* Data de Protocolo */}
        <div>
          <label htmlFor="protocolDate" className="block text-sm font-medium text-gray-700 mb-1">
            Data de Protocolo *
          </label>
          <div className="relative">
            <input
              type="date"
              id="protocolDate"
              name="protocolDate"
              value={formData.protocolDate}
              onChange={handleChange}
              className={`input-field ${errors.protocolDate ? 'border-red-500' : ''}`}
            />
            <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          {errors.protocolDate && <p className="mt-1 text-xs text-red-500">{errors.protocolDate}</p>}
        </div>
        
        {/* Tipo de Processo */}
        <div>
          <label htmlFor="processType" className="block text-sm font-medium text-gray-700 mb-1">
            Tipo de Processo *
          </label>
          <select
            id="processType"
            name="processType"
            value={formData.processType}
            onChange={handleChange}
            className={`input-field ${errors.processType ? 'border-red-500' : ''}`}
          >
            <option value="">Selecione...</option>
            {processTypeOptions.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.processType && <p className="mt-1 text-xs text-red-500">{errors.processType}</p>}
        </div>
        
        {/* Sub Tipo de Processo */}
        <div>
          <label htmlFor="subType" className="block text-sm font-medium text-gray-700 mb-1">
            Sub Tipo de Processo
          </label>
          <select
            id="subType"
            name="subType"
            value={formData.subType}
            onChange={handleChange}
            className="input-field"
            disabled={!formData.processType}
          >
            <option value="">
              {formData.processType ? 'Selecione o sub tipo...' : 'Primeiro selecione o tipo de processo'}
            </option>
            {formData.processType && processSubTypes[formData.processType]?.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        
        {/* Objeto do Processo */}
        <div className="md:col-span-2">
          <label htmlFor="object" className="block text-sm font-medium text-gray-700 mb-1">
            Objeto do Processo *
          </label>
          <textarea
            id="object"
            name="object"
            value={formData.object}
            onChange={handleChange}
            rows={3}
            className={`input-field ${errors.object ? 'border-red-500' : ''}`}
            placeholder="Descreva o objeto do processo..."
          />
          {errors.object && <p className="mt-1 text-xs text-red-500">{errors.object}</p>}
        </div>
        
        {/* Empreendimento */}
        <div>
          <label htmlFor="enterprise_id" className="block text-sm font-medium text-gray-700 mb-1">
            Empreendimento *
          </label>
          <select
            id="enterprise_id"
            name="enterprise_id"
            value={formData.enterprise_id || ''}
            onChange={(e) => {
              const value = e.target.value ? Number(e.target.value) : undefined;
              handleEnterpriseChange(value);
            }}
            className={`input-field ${errors.enterprise_id ? 'border-red-500' : ''}`}
            disabled={loadingEnterprises}
          >
            <option value="">
              {loadingEnterprises ? 'Carregando empreendimentos...' : 'Selecione um empreendimento'}
            </option>
            {enterprises.map((enterprise) => (
              <option key={enterprise.id} value={enterprise.id}>
                {enterprise.client?.name} - {enterprise.address}
              </option>
            ))}
          </select>
          {errors.enterprise_id && <p className="mt-1 text-xs text-red-500">{errors.enterprise_id}</p>}
        </div>
        
        {/* Cliente (preenchido automaticamente baseado no empreendimento) */}
        <div>
          <label htmlFor="client" className="block text-sm font-medium text-gray-700 mb-1">
            Cliente
          </label>
          <input
            type="text"
            id="client"
            name="client"
            value={formData.client || ''}
            onChange={handleChange}
            className="input-field bg-gray-50"
            placeholder="Será preenchido automaticamente"
            readOnly
          />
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
            className={`input-field ${errors.municipality ? 'border-red-500' : ''}`}
            placeholder="Nome do município"
          />
          {errors.municipality && <p className="mt-1 text-xs text-red-500">{errors.municipality}</p>}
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
            {statusOptions.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        
        {/* Técnico Responsável */}
        <div>
          <label htmlFor="responsibleTechnician" className="block text-sm font-medium text-gray-700 mb-1">
            Técnico Responsável
          </label>
          <select
            id="responsibleTechnician"
            name="responsibleTechnician"
            value={formData.responsibleTechnician}
            onChange={handleChange}
            className="input-field"
            disabled={loadingTechnicians}
          >
            <option value="">
              {loadingTechnicians ? 'Carregando técnicos...' : 'Selecione um técnico'}
            </option>
            {technicians.map((technician) => (
              <option key={technician.id} value={technician.name}>
                {technician.name} - {technician.specialization}
              </option>
            ))}
          </select>
        </div>
        
        
        {/* Observações */}
        <div className="md:col-span-2">
          <label htmlFor="observations" className="block text-sm font-medium text-gray-700 mb-1">
            Observações
          </label>
          <textarea
            id="observations"
            name="observations"
            value={formData.observations}
            onChange={handleChange}
            rows={3}
            className="input-field"
            placeholder="Observações adicionais..."
          />
        </div>
      </div>
      
      {/* Botões de ação */}
      <div className="flex justify-between pt-4 border-t border-gray-200">
        {/* Botão de excluir (apenas para edição) */}
        {process && onDelete && (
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
