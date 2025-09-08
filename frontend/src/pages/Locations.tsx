import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Building, User, Search, Filter, Eye } from 'lucide-react';
import { Enterprise } from '../types/enterprise';
import { enterpriseService } from '../services/enterpriseService';
import EnterpriseMap from '../components/map/EnterpriseMap';
import { convertEnterpriseCoordinates, formatEnterpriseCoordinatesDMS } from '../utils/coordinateConverter';

export default function Locations() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedEnterprise, setSelectedEnterprise] = useState<Enterprise | null>(null);

  // Buscar empreendimentos
  const { data: enterprises = [], isLoading } = useQuery({
    queryKey: ['enterprises'],
    queryFn: enterpriseService.getEnterprises
  });

  // Filtrar empreendimentos
  const filteredEnterprises = enterprises.filter(enterprise => {
    const matchesSearch = 
      enterprise.client?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enterprise.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enterprise.client?.municipality?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === 'all' || enterprise.enterprise_type === typeFilter;
    
    return matchesSearch && matchesType;
  });

  const handleEnterpriseClick = (enterprise: Enterprise) => {
    setSelectedEnterprise(enterprise);
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      industrial: 'Industrial',
      commercial: 'Comercial',
      residential: 'Residencial',
      agricultural: 'Agrícola',
      mining: 'Mineração',
      infrastructure: 'Infraestrutura',
      other: 'Outro'
    };
    return labels[type as keyof typeof labels] || 'Outro';
  };

  const getTypeColor = (type: string) => {
    const colors = {
      industrial: 'bg-blue-100 text-blue-800',
      commercial: 'bg-green-100 text-green-800',
      residential: 'bg-yellow-100 text-yellow-800',
      agricultural: 'bg-lime-100 text-lime-800',
      mining: 'bg-red-100 text-red-800',
      infrastructure: 'bg-purple-100 text-purple-800',
      other: 'bg-gray-100 text-gray-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Carregando localizações...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Localizações</h1>
        <p className="text-gray-600">Visualize empreendimentos em mapa e gerencie localizações</p>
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
                placeholder="Buscar por cliente, endereço ou município..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          {/* Filtro por tipo */}
          <div className="sm:w-48">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Todos os tipos</option>
              <option value="industrial">Industrial</option>
              <option value="commercial">Comercial</option>
              <option value="residential">Residencial</option>
              <option value="agricultural">Agrícola</option>
              <option value="mining">Mineração</option>
              <option value="infrastructure">Infraestrutura</option>
              <option value="other">Outro</option>
            </select>
          </div>
        </div>
      </div>

      {/* Layout Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mapa - Ocupa 2 colunas */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center space-x-2 mb-4">
              <MapPin className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">Mapa de Empreendimentos</h2>
            </div>
            
            {filteredEnterprises.length === 0 ? (
              <div className="flex justify-center items-center h-96 bg-gray-100 rounded-lg">
                <div className="text-center text-gray-500">
                  <MapPin className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Nenhum empreendimento encontrado</p>
                  <p className="text-sm">Ajuste os filtros para visualizar os empreendimentos</p>
                </div>
              </div>
            ) : (
              <EnterpriseMap 
                enterprises={filteredEnterprises}
                onEnterpriseClick={handleEnterpriseClick}
              />
            )}
          </div>
        </div>

        {/* Lista de Empreendimentos - Ocupa 1 coluna */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            {/* Cabeçalho da Lista */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Building className="w-5 h-5 text-gray-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Empreendimentos</h3>
                </div>
                <div className="text-sm text-gray-500">
                  {filteredEnterprises.length} {filteredEnterprises.length === 1 ? 'empreendimento' : 'empreendimentos'}
                </div>
              </div>
            </div>

            {/* Lista */}
            <div className="max-h-96 overflow-y-auto">
              {filteredEnterprises.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  <Building className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Nenhum empreendimento encontrado</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {filteredEnterprises.map((enterprise) => {
                    const coordinates = convertEnterpriseCoordinates(enterprise);
                    
                    return (
                      <div
                        key={enterprise.id}
                        onClick={() => handleEnterpriseClick(enterprise)}
                        className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                          selectedEnterprise?.id === enterprise.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          {/* Ícone */}
                          <div className="flex-shrink-0">
                            <Building className="w-5 h-5 text-gray-600" />
                          </div>

                          {/* Conteúdo */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <h4 className="text-sm font-medium text-gray-900 truncate">
                                {enterprise.client?.name || 'Empreendimento'}
                              </h4>
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(enterprise.enterprise_type)}`}>
                                {getTypeLabel(enterprise.enterprise_type)}
                              </span>
                            </div>

                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                              {enterprise.address}
                            </p>

                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <div className="flex items-center space-x-2">
                                <MapPin className="w-3 h-3" />
                                <span>
                                  {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}
                                </span>
                              </div>
                              
                              <div className="flex items-center space-x-1">
                                <Eye className="w-3 h-3" />
                                <span>Ver no mapa</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Detalhes do Empreendimento Selecionado */}
      {selectedEnterprise && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Building className="w-5 h-5 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-900">Detalhes do Empreendimento</h3>
            </div>
            <button
              onClick={() => setSelectedEnterprise(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">Cliente</h4>
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-900">{selectedEnterprise.client?.name}</span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">Tipo</h4>
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(selectedEnterprise.enterprise_type)}`}>
                {getTypeLabel(selectedEnterprise.enterprise_type)}
              </span>
            </div>

            <div className="md:col-span-2">
              <h4 className="text-sm font-medium text-gray-500 mb-2">Endereço</h4>
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-900">{selectedEnterprise.address}</span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">Coordenadas UTM</h4>
              <div className="text-sm text-gray-900 font-mono">
                X: {selectedEnterprise.utm_x.toFixed(2)}<br />
                Y: {selectedEnterprise.utm_y.toFixed(2)}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">Coordenadas GPS</h4>
              <div className="text-sm text-gray-900 font-mono">
                {(() => {
                  const coords = convertEnterpriseCoordinates(selectedEnterprise);
                  const dms = formatEnterpriseCoordinatesDMS(selectedEnterprise);
                  return (
                    <>
                      <div>Decimal: {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}</div>
                      <div>DMS: {dms}</div>
                    </>
                  );
                })()}
              </div>
            </div>

            {selectedEnterprise.activity_description && (
              <div className="md:col-span-2">
                <h4 className="text-sm font-medium text-gray-500 mb-2">Descrição da Atividade</h4>
                <p className="text-sm text-gray-900">{selectedEnterprise.activity_description}</p>
              </div>
            )}

            {selectedEnterprise.licensing_quantity && selectedEnterprise.licensing_unit && (
              <div className="md:col-span-2">
                <h4 className="text-sm font-medium text-gray-500 mb-2">Parâmetros de Licenciamento</h4>
                <p className="text-sm text-gray-900">
                  {selectedEnterprise.licensing_quantity} {selectedEnterprise.licensing_unit}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
