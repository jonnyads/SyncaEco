import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, Clock, Calendar as CalendarIcon, FileText, Award } from 'lucide-react';
import { DeadlineItem, eventTypeColors, eventStatusColors, eventPriorityColors, eventTypeLabels } from '../../types/calendar';
import { calendarService } from '../../services/calendarService';

interface DeadlinesListProps {
  onItemClick?: (item: DeadlineItem) => void;
}

export default function DeadlinesList({ onItemClick }: DeadlinesListProps) {
  const [deadlines, setDeadlines] = useState<DeadlineItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDeadlines();
  }, []);

  const loadDeadlines = async () => {
    try {
      setLoading(true);
      const data = await calendarService.getCurrentMonthDeadlines();
      setDeadlines(data);
    } catch (error) {
      console.error('Erro ao carregar prazos:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityIcon = (priority: DeadlineItem['priority']) => {
    switch (priority) {
      case 'critical':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'high':
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'medium':
        return <Clock className="w-4 h-4 text-blue-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusIcon = (status: DeadlineItem['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'expired':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-600" />;
    }
  };

  const getTypeIcon = (type: DeadlineItem['type']) => {
    switch (type) {
      case 'license':
        return <FileText className="w-4 h-4" />;
      case 'condition':
        return <Award className="w-4 h-4" />;
    }
  };

  const getDaysText = (days: number) => {
    if (days < 0) {
      return `${Math.abs(days)} dias atrás`;
    } else if (days === 0) {
      return 'Hoje';
    } else if (days === 1) {
      return 'Amanhã';
    } else {
      return `Em ${days} dias`;
    }
  };

  const getDaysColor = (days: number, status: DeadlineItem['status']) => {
    if (status === 'expired' || days < 0) {
      return 'text-red-600 font-semibold';
    } else if (days === 0) {
      return 'text-orange-600 font-semibold';
    } else if (days <= 7) {
      return 'text-yellow-600 font-semibold';
    } else {
      return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <CalendarIcon className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Prazos do Mês</h3>
        </div>
        <div className="flex justify-center items-center h-32">
          <div className="text-gray-600">Carregando prazos...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Cabeçalho */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CalendarIcon className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Prazos do Mês</h3>
          </div>
          <div className="text-sm text-gray-500">
            {deadlines.length} {deadlines.length === 1 ? 'prazo' : 'prazos'}
          </div>
        </div>
      </div>

      {/* Lista de Prazos */}
      <div className="max-h-96 overflow-y-auto">
        {deadlines.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <CalendarIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>Nenhum prazo encontrado para este mês</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {deadlines.map((item) => (
              <div
                key={item.id}
                onClick={() => onItemClick?.(item)}
                className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div className="flex items-start space-x-3">
                  {/* Ícone de Tipo */}
                  <div className={`flex-shrink-0 p-2 rounded-full ${eventTypeColors[item.type]}`}>
                    {getTypeIcon(item.type)}
                  </div>

                  {/* Conteúdo */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      {/* Ícone de Prioridade */}
                      {getPriorityIcon(item.priority)}
                      
                      {/* Título */}
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {item.title}
                      </h4>
                    </div>

                    {/* Descrição */}
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                      {item.type === 'license' 
                        ? `${item.entityData.client_name} - ${item.entityData.municipality}`
                        : item.entityData.condition_description
                      }
                    </p>

                    {/* Informações */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${eventStatusColors[item.status]}`}>
                          {getStatusIcon(item.status)}
                          <span className="ml-1">
                            {item.status === 'pending' ? 'Pendente' : 
                             item.status === 'completed' ? 'Concluída' : 'Expirada'}
                          </span>
                        </span>
                        
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${eventTypeColors[item.type]}`}>
                          {eventTypeLabels[item.type]}
                        </span>
                      </div>

                      {/* Dias até o prazo */}
                      <div className={`text-xs ${getDaysColor(item.daysUntilDeadline, item.status)}`}>
                        {getDaysText(item.daysUntilDeadline)}
                      </div>
                    </div>

                    {/* Data */}
                    <div className="mt-2 text-xs text-gray-400">
                      {new Date(item.date).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rodapé com Estatísticas */}
      {deadlines.length > 0 && (
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <span>
                <span className="font-medium text-yellow-600">
                  {deadlines.filter(d => d.status === 'pending' && d.daysUntilDeadline <= 7).length}
                </span> próximos
              </span>
              <span>
                <span className="font-medium text-red-600">
                  {deadlines.filter(d => d.status === 'expired').length}
                </span> expirados
              </span>
            </div>
            <span>
              <span className="font-medium text-green-600">
                {deadlines.filter(d => d.status === 'completed').length}
              </span> concluídos
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
