import React, { useState, useEffect } from 'react';
import { EnterpriseFormData, EnterpriseType, LicensingUnit, Client, licensingUnitLabels } from '../../types/enterprise';
import { enterpriseService } from '../../services/enterpriseService';

interface EnterpriseFormProps {
  enterprise?: EnterpriseFormData;
  onSubmit: (enterprise: EnterpriseFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  showButtons?: boolean; // Nova prop para controlar se mostra os botões
}

const enterpriseTypeLabels: Record<EnterpriseType, string> = {
  [EnterpriseType.INDUSTRIAL]: "Industrial",
  [EnterpriseType.COMMERCIAL]: "Comercial",
  [EnterpriseType.RESIDENTIAL]: "Residencial",
  [EnterpriseType.AGRICULTURAL]: "Agrícola",
  [EnterpriseType.MINING]: "Mineração",
  [EnterpriseType.INFRASTRUCTURE]: "Infraestrutura",
  [EnterpriseType.OTHER]: "Outro"
};

export const EnterpriseForm: React.FC<EnterpriseFormProps> = ({
  enterprise,
  onSubmit,
  onCancel,
  isLoading = false,
  showButtons = true
}) => {
  const [formData, setFormData] = useState<EnterpriseFormData>({
    client_id: 0,
    enterprise_type: EnterpriseType.INDUSTRIAL,
    address: '',
    neighborhood: '',
    city: '',
    state: '',
    zip_code: '',
    utm_x: 0,
    utm_y: 0,
    activity_description: '',
    licensing_quantity: undefined,
    licensing_unit: undefined
  });

  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [importAddress, setImportAddress] = useState<boolean | null>(null);

  useEffect(() => {
    if (enterprise) {
      setFormData(enterprise);
      // Se é edição, encontrar o cliente correspondente
      if (enterprise.client_id && clients.length > 0) {
        const client = clients.find(c => c.id === enterprise.client_id);
        if (client) {
          setSelectedClient(client);
          setImportAddress(false); // Na edição, assumir que é endereço próprio do empreendimento
        }
      }
    } else {
      // Se não há empreendimento (criação), resetar estados
      setSelectedClient(null);
      setImportAddress(null);
    }
  }, [enterprise, clients]);

  useEffect(() => {
    const loadClients = async () => {
      try {
        const clientsData = await enterpriseService.getClients();
        setClients(clientsData);
      } catch (error) {
        console.error('Erro ao carregar clientes:', error);
      } finally {
        setLoadingClients(false);
      }
    };

    loadClients();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Se mudou o cliente, resetar a escolha de endereço
    if (name === 'client_id') {
      const clientId = Number(value);
      const client = clients.find(c => c.id === clientId);
      setSelectedClient(client || null);
      
      // Só limpar campos de endereço se não estiver editando um empreendimento existente
      if (!enterprise) {
        setImportAddress(null);
        setFormData(prev => ({
          ...prev,
          [name]: clientId,
          address: '',
          neighborhood: '',
          city: '',
          state: '',
          zip_code: ''
        }));
      } else {
        // Na edição, apenas atualizar o client_id sem limpar endereço
        setFormData(prev => ({
          ...prev,
          [name]: clientId
        }));
      }
      return;
    }
    
    // Para coordenadas UTM, não fazer conversão automática - deixar para o onBlur
    if (name === 'utm_x' || name === 'utm_y') {
      // Armazenar como string temporariamente para permitir digitação livre
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: name === 'client_id' || name === 'licensing_quantity'
        ? Number(value) 
        : value
    }));
  };

  // Função para formatar coordenada UTM X (000000,0000)
  const formatUtmX = (value: number | string): string => {
    if (!value) return '';
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numValue)) return '';
    return numValue.toLocaleString('pt-BR', {
      minimumIntegerDigits: 6,
      minimumFractionDigits: 4,
      maximumFractionDigits: 4
    });
  };

  // Função para formatar coordenada UTM Y (0000000,0000)
  const formatUtmY = (value: number | string): string => {
    if (!value) return '';
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numValue)) return '';
    return numValue.toLocaleString('pt-BR', {
      minimumIntegerDigits: 7,
      minimumFractionDigits: 4,
      maximumFractionDigits: 4
    });
  };

  // Função para converter string formatada de volta para número
  const parseCoordinate = (value: string): number => {
    if (!value) return 0;
    // Remove pontos de milhares e substitui vírgula por ponto
    const cleanValue = value.replace(/\./g, '').replace(',', '.');
    return parseFloat(cleanValue) || 0;
  };

  // Função para formatar coordenada quando o usuário sai do campo
  const handleCoordinateBlur = (e: React.FocusEvent<HTMLInputElement>, type: 'utm_x' | 'utm_y') => {
    let value = e.target.value.trim();
    
    if (!value) return;
    
    // Remove caracteres não numéricos exceto vírgula
    value = value.replace(/[^\d,]/g, '');
    
    // Garante apenas uma vírgula
    const commaCount = (value.match(/,/g) || []).length;
    if (commaCount > 1) {
      const parts = value.split(',');
      value = parts[0] + ',' + parts.slice(1).join('');
    }
    
    // Aplica formatação baseada no tipo
    if (type === 'utm_x') {
      // Formato: 000000,0000
      if (value.includes(',')) {
        const [integer, decimal] = value.split(',');
        const formattedInteger = integer.padStart(6, '0').slice(-6);
        const formattedDecimal = decimal.slice(0, 4).padEnd(4, '0');
        value = `${formattedInteger},${formattedDecimal}`;
      } else {
        value = value.padStart(6, '0').slice(-6);
      }
    } else {
      // Formato: 0000000,0000
      if (value.includes(',')) {
        const [integer, decimal] = value.split(',');
        const formattedInteger = integer.padStart(7, '0').slice(-7);
        const formattedDecimal = decimal.slice(0, 4).padEnd(4, '0');
        value = `${formattedInteger},${formattedDecimal}`;
      } else {
        value = value.padStart(7, '0').slice(-7);
      }
    }
    
    // Atualiza o valor no formulário
    const numericValue = parseCoordinate(value);
    setFormData(prev => ({
      ...prev,
      [type]: numericValue
    }));
  };

  // Função para importar endereço do cliente
  const handleImportAddress = () => {
    if (selectedClient) {
      setFormData(prev => ({
        ...prev,
        address: selectedClient.address || '',
        neighborhood: selectedClient.neighborhood || '',
        city: selectedClient.city || '',
        state: selectedClient.state || '',
        zip_code: selectedClient.zip_code || ''
      }));
      setImportAddress(true);
    }
  };

  // Função para usar endereço novo
  const handleNewAddress = () => {
    setFormData(prev => ({
      ...prev,
      address: '',
      neighborhood: '',
      city: '',
      state: '',
      zip_code: ''
    }));
    setImportAddress(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Converter coordenadas UTM para números antes de enviar
    const submitData = {
      ...formData,
      utm_x: typeof formData.utm_x === 'string' ? parseCoordinate(formData.utm_x) : formData.utm_x,
      utm_y: typeof formData.utm_y === 'string' ? parseCoordinate(formData.utm_y) : formData.utm_y
    };
    
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Cliente */}
        <div>
          <label htmlFor="client_id" className="block text-sm font-medium text-gray-700 mb-2">
            Cliente *
          </label>
          <select
            id="client_id"
            name="client_id"
            value={formData.client_id}
            onChange={handleChange}
            required
            disabled={loadingClients}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value={0}>
              {loadingClients ? 'Carregando clientes...' : 'Selecione um cliente'}
            </option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name} - {client.document}
              </option>
            ))}
          </select>
        </div>

        {/* Tipo de Empreendimento */}
        <div>
          <label htmlFor="enterprise_type" className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de Empreendimento *
          </label>
          <select
            id="enterprise_type"
            name="enterprise_type"
            value={formData.enterprise_type}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {Object.entries(enterpriseTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Opção de Endereço - só aparece quando cliente é selecionado */}
      {selectedClient && importAddress === null && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-medium text-blue-900 mb-3">
            Endereço do Empreendimento
          </h3>
          <p className="text-sm text-blue-700 mb-4">
            O cliente <strong>{selectedClient.name}</strong> já possui um endereço cadastrado. 
            Deseja usar o endereço do cliente ou inserir um novo endereço?
          </p>
          
          {/* Mostrar endereço atual do cliente */}
          <div className="bg-white border border-blue-200 rounded p-3 mb-4">
            <h4 className="text-xs font-medium text-gray-600 mb-2">Endereço atual do cliente:</h4>
            <p className="text-sm text-gray-800">
              {selectedClient.address}
              {selectedClient.neighborhood && `, ${selectedClient.neighborhood}`}
              {selectedClient.city && `, ${selectedClient.city}`}
              {selectedClient.state && `/${selectedClient.state}`}
              {selectedClient.zip_code && `, ${selectedClient.zip_code}`}
            </p>
          </div>
          
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={handleImportAddress}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Usar endereço do cliente
            </button>
            <button
              type="button"
              onClick={handleNewAddress}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Inserir novo endereço
            </button>
          </div>
        </div>
      )}

      {/* Endereço - só aparece quando uma escolha foi feita */}
      {importAddress !== null && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Endereço do Empreendimento</h3>
            {importAddress && (
              <span className="text-sm text-green-600 bg-green-100 px-2 py-1 rounded">
                ✓ Endereço importado do cliente
              </span>
            )}
          </div>
        
        {/* Endereço */}
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
            Endereço *
          </label>
          <input
            type="text"
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Rua, número, complemento"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Bairro */}
          <div>
            <label htmlFor="neighborhood" className="block text-sm font-medium text-gray-700 mb-2">
              Bairro
            </label>
            <input
              type="text"
              id="neighborhood"
              name="neighborhood"
              value={formData.neighborhood || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Nome do bairro"
            />
          </div>

          {/* Cidade */}
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
              Cidade
            </label>
            <input
              type="text"
              id="city"
              name="city"
              value={formData.city || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Nome da cidade"
            />
          </div>

          {/* Estado */}
          <div>
            <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-2">
              Estado
            </label>
            <select
              id="state"
              name="state"
              value={formData.state || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Selecione...</option>
              <option value="AC">Acre</option>
              <option value="AL">Alagoas</option>
              <option value="AP">Amapá</option>
              <option value="AM">Amazonas</option>
              <option value="BA">Bahia</option>
              <option value="CE">Ceará</option>
              <option value="DF">Distrito Federal</option>
              <option value="ES">Espírito Santo</option>
              <option value="GO">Goiás</option>
              <option value="MA">Maranhão</option>
              <option value="MT">Mato Grosso</option>
              <option value="MS">Mato Grosso do Sul</option>
              <option value="MG">Minas Gerais</option>
              <option value="PA">Pará</option>
              <option value="PB">Paraíba</option>
              <option value="PR">Paraná</option>
              <option value="PE">Pernambuco</option>
              <option value="PI">Piauí</option>
              <option value="RJ">Rio de Janeiro</option>
              <option value="RN">Rio Grande do Norte</option>
              <option value="RS">Rio Grande do Sul</option>
              <option value="RO">Rondônia</option>
              <option value="RR">Roraima</option>
              <option value="SC">Santa Catarina</option>
              <option value="SP">São Paulo</option>
              <option value="SE">Sergipe</option>
              <option value="TO">Tocantins</option>
            </select>
          </div>

          {/* CEP */}
          <div>
            <label htmlFor="zip_code" className="block text-sm font-medium text-gray-700 mb-2">
              CEP
            </label>
            <input
              type="text"
              id="zip_code"
              name="zip_code"
              value={formData.zip_code || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="00000-000"
            />
          </div>
        </div>
      </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Coordenada UTM X */}
        <div>
          <label htmlFor="utm_x" className="block text-sm font-medium text-gray-700 mb-2">
            Coordenada UTM X *
          </label>
          <input
            type="text"
            id="utm_x"
            name="utm_x"
            value={formData.utm_x || ''}
            onChange={handleChange}
            onBlur={(e) => handleCoordinateBlur(e, 'utm_x')}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="000000,0000"
            title="Formato: 000000,0000 (6 dígitos antes da vírgula, 4 depois)"
          />
        </div>

        {/* Coordenada UTM Y */}
        <div>
          <label htmlFor="utm_y" className="block text-sm font-medium text-gray-700 mb-2">
            Coordenada UTM Y *
          </label>
          <input
            type="text"
            id="utm_y"
            name="utm_y"
            value={formData.utm_y || ''}
            onChange={handleChange}
            onBlur={(e) => handleCoordinateBlur(e, 'utm_y')}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="0000000,0000"
            title="Formato: 0000000,0000 (7 dígitos antes da vírgula, 4 depois)"
          />
        </div>
      </div>

      {/* Descrição da Atividade */}
      <div>
        <label htmlFor="activity_description" className="block text-sm font-medium text-gray-700 mb-2">
          Descrição da Atividade *
        </label>
        <textarea
          id="activity_description"
          name="activity_description"
          value={formData.activity_description}
          onChange={handleChange}
          required
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Descreva detalhadamente a atividade desenvolvida no empreendimento"
        />
      </div>

      {/* Parâmetros de Licenciamento */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Parâmetros de Licenciamento</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Quantidade */}
          <div>
            <label htmlFor="licensing_quantity" className="block text-sm font-medium text-gray-700 mb-2">
              Quantidade
            </label>
            <input
              type="number"
              id="licensing_quantity"
              name="licensing_quantity"
              value={formData.licensing_quantity ?? ''}
              onChange={handleChange}
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Ex: 1000"
            />
          </div>

          {/* Unidade */}
          <div>
            <label htmlFor="licensing_unit" className="block text-sm font-medium text-gray-700 mb-2">
              Unidade
            </label>
            <select
              id="licensing_unit"
              name="licensing_unit"
              value={formData.licensing_unit ?? ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Selecione uma unidade</option>
              {Object.entries(licensingUnitLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <p className="mt-2 text-sm text-gray-600">
          Informe os parâmetros específicos para o licenciamento deste empreendimento (ex: capacidade de produção, área construída, número de funcionários, etc.)
        </p>
      </div>

      {/* Botões - apenas se showButtons for true */}
      {showButtons && (
        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isLoading ? 'Salvando...' : enterprise ? 'Atualizar' : 'Criar'}
          </button>
        </div>
      )}
    </form>
  );
};
