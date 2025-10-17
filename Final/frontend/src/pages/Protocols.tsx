import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileCheck, Download, Building2, FileText, ChevronRight, Loader2 } from 'lucide-react';
import { protocolService } from '../services/protocolService';
import Modal from '../components/Modal';

interface Agency {
  id: number;
  name: string;
  acronym: string;
  jurisdiction: string;
}

interface Template {
  id: number;
  template_name: string;
  template_type: string;
  description: string;
}

interface ProtocolFormData {
  [key: string]: any;
}

export default function Protocols() {
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedProtocol, setGeneratedProtocol] = useState<any>(null);
  const [formData, setFormData] = useState<ProtocolFormData>({});
  const [showFormModal, setShowFormModal] = useState(false);

  // Buscar órgãos ambientais
  const { data: agencies = [], isLoading: agenciesLoading } = useQuery({
    queryKey: ['protocol-agencies'],
    queryFn: protocolService.getAgenciesForProtocols
  });

  // Buscar templates quando um órgão é selecionado
  const { data: templates = [], isLoading: templatesLoading } = useQuery({
    queryKey: ['protocol-templates', selectedAgency?.id],
    queryFn: () => protocolService.getTemplatesForAgency(selectedAgency!.id),
    enabled: !!selectedAgency
  });

  const handleAgencySelect = (agency: Agency) => {
    setSelectedAgency(agency);
    setSelectedTemplate(null);
    setGeneratedProtocol(null);
  };

  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
    setShowFormModal(true);
    // Inicializar dados do formulário baseado no tipo de template
    setFormData({
      template_type: template.template_type,
      agency_name: selectedAgency?.name,
      agency_acronym: selectedAgency?.acronym,
      // Campos comuns para todos os protocolos
      client_name: '',
      process_number: '',
      municipality: '',
      utm_x: '',
      utm_y: '',
      activity_description: '',
      environmental_impact: '',
      mitigation_measures: '',
      monitoring_plan: ''
    });
  };

  const handleFormSubmit = async () => {
    if (!selectedTemplate) return;

    setIsGenerating(true);
    try {
      const result = await protocolService.generateProtocol(selectedTemplate.id, formData);
      setGeneratedProtocol(result);
      setShowFormModal(false);
    } catch (error) {
      console.error('Erro ao gerar protocolo:', error);
      alert('Erro ao gerar protocolo. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!selectedTemplate) return;

    try {
      const result = await protocolService.downloadProtocol(selectedTemplate.id);
      // Simular download
      const link = document.createElement('a');
      link.href = result.download_url;
      link.download = result.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Erro ao baixar protocolo:', error);
      alert('Erro ao baixar protocolo. Tente novamente.');
    }
  };

  const resetSelection = () => {
    setSelectedAgency(null);
    setSelectedTemplate(null);
    setGeneratedProtocol(null);
    setFormData({});
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <FileCheck className="w-8 h-8 mr-3 text-primary-600" />
          Protocolos Ambientais
        </h1>
        <p className="text-gray-600 mt-2">
          Selecione um órgão ambiental e gere relatórios usando templates pré-configurados
        </p>
      </div>

      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
        <span>Órgãos Ambientais</span>
        {selectedAgency && (
          <>
            <ChevronRight className="w-4 h-4" />
            <span>{selectedAgency.name}</span>
          </>
        )}
        {selectedTemplate && (
          <>
            <ChevronRight className="w-4 h-4" />
            <span>{selectedTemplate.template_name}</span>
          </>
        )}
      </div>

      {/* Seleção de Órgão Ambiental */}
      {!selectedAgency && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Building2 className="w-5 h-5 mr-2 text-primary-600" />
            Selecione um Órgão Ambiental
          </h2>
          
          {agenciesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
              <span className="ml-2 text-gray-600">Carregando órgãos...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {agencies.map((agency) => (
                <div
                  key={agency.id}
                  onClick={() => handleAgencySelect(agency)}
                  className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 hover:shadow-md cursor-pointer transition-all"
                >
                  <h3 className="font-semibold text-gray-900">{agency.name}</h3>
                  <p className="text-sm text-gray-600">{agency.acronym}</p>
                  <span className="inline-block mt-2 px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                    {agency.jurisdiction}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Seleção de Template */}
      {selectedAgency && !selectedTemplate && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-primary-600" />
              Templates Disponíveis - {selectedAgency.name}
            </h2>
            <button
              onClick={resetSelection}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Voltar
            </button>
          </div>
          
          {templatesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
              <span className="ml-2 text-gray-600">Carregando templates...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map((template) => (
                <div
                  key={template.id}
                  onClick={() => handleTemplateSelect(template)}
                  className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 hover:shadow-md cursor-pointer transition-all"
                >
                  <h3 className="font-semibold text-gray-900">{template.template_name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{template.template_type}</p>
                  {template.description && (
                    <p className="text-sm text-gray-500">{template.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Resultado da Geração */}
      {generatedProtocol && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <FileCheck className="w-5 h-5 mr-2 text-green-600" />
              Protocolo Gerado com Sucesso
            </h2>
            <button
              onClick={resetSelection}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Gerar Novo Protocolo
            </button>
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
            <p className="text-green-800 font-medium">{generatedProtocol.message}</p>
            <p className="text-sm text-green-600 mt-1">
              Documento ID: {generatedProtocol.document_id}
            </p>
          </div>
          
          <div className="flex space-x-4">
            <button
              onClick={handleDownload}
              className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Baixar Documento
            </button>
          </div>
        </div>
      )}

      {/* Modal de Formulário */}
      <Modal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        title={`Preencher ${selectedTemplate?.template_name}`}
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome do Cliente
              </label>
              <input
                type="text"
                value={formData.client_name || ''}
                onChange={(e) => setFormData({...formData, client_name: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Digite o nome do cliente"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número do Processo
              </label>
              <input
                type="text"
                value={formData.process_number || ''}
                onChange={(e) => setFormData({...formData, process_number: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Ex: PROC-2024-001"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Município
              </label>
              <input
                type="text"
                value={formData.municipality || ''}
                onChange={(e) => setFormData({...formData, municipality: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Digite o município"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Coordenada UTM X
              </label>
              <input
                type="number"
                value={formData.utm_x || ''}
                onChange={(e) => setFormData({...formData, utm_x: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Ex: 123456.78"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Coordenada UTM Y
              </label>
              <input
                type="number"
                value={formData.utm_y || ''}
                onChange={(e) => setFormData({...formData, utm_y: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Ex: 9876543.21"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição da Atividade
            </label>
            <textarea
              value={formData.activity_description || ''}
              onChange={(e) => setFormData({...formData, activity_description: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Descreva a atividade a ser licenciada"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Impactos Ambientais
            </label>
            <textarea
              value={formData.environmental_impact || ''}
              onChange={(e) => setFormData({...formData, environmental_impact: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Descreva os impactos ambientais identificados"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Medidas de Mitigação
            </label>
            <textarea
              value={formData.mitigation_measures || ''}
              onChange={(e) => setFormData({...formData, mitigation_measures: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Descreva as medidas de mitigação propostas"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Plano de Monitoramento
            </label>
            <textarea
              value={formData.monitoring_plan || ''}
              onChange={(e) => setFormData({...formData, monitoring_plan: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Descreva o plano de monitoramento ambiental"
            />
          </div>
        </div>
        
        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={() => setShowFormModal(false)}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleFormSubmit}
            disabled={isGenerating}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Gerando...
              </>
            ) : (
              'Gerar Protocolo'
            )}
          </button>
        </div>
      </Modal>
    </div>
  );
}
