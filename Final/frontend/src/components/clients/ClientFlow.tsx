import React, { useState, useEffect } from 'react';
import { Client, Enterprise, Process, License } from '../types/client';
import { clientService } from '../services/clientService';
import { enterpriseService } from '../services/enterpriseService';
import { CheckCircle, Circle, ArrowRight, User, Building, FileText, Award } from 'lucide-react';

interface ClientFlowProps {
  clientId: number;
}

interface FlowStep {
  id: string;
  title: string;
  icon: React.ReactNode;
  status: 'completed' | 'current' | 'pending';
  data?: any;
}

export const ClientFlow: React.FC<ClientFlowProps> = ({ clientId }) => {
  const [client, setClient] = useState<Client | null>(null);
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [processes, setProcesses] = useState<Process[]>([]);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClientFlow();
  }, [clientId]);

  const loadClientFlow = async () => {
    try {
      setLoading(true);
      
      // Carregar dados do cliente
      const clientData = await clientService.getClient(clientId);
      setClient(clientData);
      
      // Carregar empreendimentos do cliente
      const enterprisesData = await enterpriseService.getEnterprises();
      const clientEnterprises = enterprisesData.filter(e => e.client_id === clientId);
      setEnterprises(clientEnterprises);
      
      // TODO: Carregar processos e licenças quando os serviços estiverem prontos
      // const processesData = await processService.getProcesses();
      // const clientProcesses = processesData.filter(p => p.enterprise_id && clientEnterprises.some(e => e.id === p.enterprise_id));
      // setProcesses(clientProcesses);
      
      // const licensesData = await licenseService.getLicenses();
      // const clientLicenses = licensesData.filter(l => clientProcesses.some(p => p.id === l.process_id));
      // setLicenses(clientLicenses);
      
    } catch (error) {
      console.error('Erro ao carregar fluxo do cliente:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFlowSteps = (): FlowStep[] => {
    if (!client) return [];

    return [
      {
        id: 'client',
        title: 'Cliente',
        icon: <User className="w-5 h-5" />,
        status: 'completed',
        data: client
      },
      {
        id: 'enterprises',
        title: 'Empreendimentos',
        icon: <Building className="w-5 h-5" />,
        status: enterprises.length > 0 ? 'completed' : 'current',
        data: enterprises
      },
      {
        id: 'processes',
        title: 'Processos',
        icon: <FileText className="w-5 h-5" />,
        status: processes.length > 0 ? 'completed' : enterprises.length > 0 ? 'current' : 'pending',
        data: processes
      },
      {
        id: 'licenses',
        title: 'Licenças',
        icon: <Award className="w-5 h-5" />,
        status: licenses.length > 0 ? 'completed' : processes.length > 0 ? 'current' : 'pending',
        data: licenses
      }
    ];
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'current':
        return <Circle className="w-6 h-6 text-blue-500" />;
      default:
        return <Circle className="w-6 h-6 text-gray-300" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 border-green-200';
      case 'current':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Carregando fluxo do cliente...</div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 text-lg">Cliente não encontrado</div>
      </div>
    );
  }

  const flowSteps = getFlowSteps();

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Cliente */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center space-x-4">
          <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{client.name}</h2>
            <p className="text-gray-600">{client.document}</p>
            <p className="text-sm text-gray-500">{client.email}</p>
          </div>
        </div>
      </div>

      {/* Fluxo de Etapas */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Fluxo de Licenciamento</h3>
        
        <div className="space-y-4">
          {flowSteps.map((step, index) => (
            <div key={step.id} className="flex items-center space-x-4">
              {/* Ícone de Status */}
              <div className="flex-shrink-0">
                {getStatusIcon(step.status)}
              </div>
              
              {/* Card da Etapa */}
              <div className={`flex-1 p-4 rounded-lg border ${getStatusColor(step.status)}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-gray-600">
                      {step.icon}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{step.title}</h4>
                      <p className="text-sm text-gray-600">
                        {step.data && Array.isArray(step.data) 
                          ? `${step.data.length} ${step.data.length === 1 ? 'item' : 'itens'}`
                          : step.data ? 'Concluído' : 'Pendente'
                        }
                      </p>
                    </div>
                  </div>
                  
                  {/* Botão de Ação */}
                  <div>
                    {step.status === 'current' && (
                      <button className="px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700">
                        {step.id === 'enterprises' ? 'Criar Empreendimento' :
                         step.id === 'processes' ? 'Criar Processo' :
                         step.id === 'licenses' ? 'Criar Licença' : 'Ação'}
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Detalhes dos Dados */}
                {step.data && Array.isArray(step.data) && step.data.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {step.data.map((item: any, itemIndex: number) => (
                      <div key={itemIndex} className="text-sm text-gray-600 bg-white p-2 rounded border">
                        {step.id === 'enterprises' && (
                          <div>
                            <span className="font-medium">{item.address}</span>
                            <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              {item.enterprise_type}
                            </span>
                          </div>
                        )}
                        {step.id === 'processes' && (
                          <div>
                            <span className="font-medium">{item.title}</span>
                            <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                              {item.status}
                            </span>
                          </div>
                        )}
                        {step.id === 'licenses' && (
                          <div>
                            <span className="font-medium">{item.license_number}</span>
                            <span className="ml-2 text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                              Válida até {new Date(item.validity_date).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Seta para próxima etapa */}
              {index < flowSteps.length - 1 && (
                <div className="flex-shrink-0">
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Resumo */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">1</div>
            <div className="text-sm text-gray-600">Cliente</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{enterprises.length}</div>
            <div className="text-sm text-gray-600">Empreendimentos</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-400">{processes.length}</div>
            <div className="text-sm text-gray-600">Processos</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-400">{licenses.length}</div>
            <div className="text-sm text-gray-600">Licenças</div>
          </div>
        </div>
      </div>
    </div>
  );
};
