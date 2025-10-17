import React, { useState } from 'react';
import { CalendarEvent, DeadlineItem, eventTypeLabels, eventStatusLabels, eventPriorityLabels } from '../types/calendar';
import Calendar from '../components/calendar/Calendar';
import DeadlinesList from '../components/calendar/DeadlinesList';
import Modal from '../components/Modal';
import { FileText, Award, AlertTriangle, CheckCircle, Clock, MapPin, User, Calendar as CalendarIcon } from 'lucide-react';

export default function CalendarPage() {
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [selectedDeadline, setSelectedDeadline] = useState<DeadlineItem | null>(null);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isDeadlineModalOpen, setIsDeadlineModalOpen] = useState(false);

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setIsEventModalOpen(true);
  };

  const handleDeadlineClick = (deadline: DeadlineItem) => {
    setSelectedDeadline(deadline);
    setIsDeadlineModalOpen(true);
  };

  const closeModals = () => {
    setIsEventModalOpen(false);
    setIsDeadlineModalOpen(false);
    setSelectedEvent(null);
    setSelectedDeadline(null);
  };

  const getEventIcon = (event: CalendarEvent) => {
    switch (event.status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'expired':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getTypeIcon = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'license':
        return <FileText className="w-5 h-5 text-blue-600" />;
      case 'condition':
        return <Award className="w-5 h-5 text-green-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendário de Vencimentos</h1>
          <p className="text-gray-600">Acompanhe os prazos de licenças e condicionantes</p>
        </div>
      </div>

      {/* Layout Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendário - Ocupa 2 colunas */}
        <div className="lg:col-span-2">
          <Calendar onEventClick={handleEventClick} />
        </div>

        {/* Lista de Prazos - Ocupa 1 coluna */}
        <div className="lg:col-span-1">
          <DeadlinesList onItemClick={handleDeadlineClick} />
        </div>
      </div>

      {/* Modal de Detalhes do Evento */}
      <Modal
        isOpen={isEventModalOpen}
        onClose={closeModals}
        title="Detalhes do Vencimento"
        size="lg"
      >
        {selectedEvent && (
          <div className="space-y-6">
            {/* Cabeçalho do Evento */}
            <div className="flex items-start space-x-4">
              <div className={`flex-shrink-0 p-3 rounded-full ${
                selectedEvent.type === 'license' ? 'bg-blue-100' : 'bg-green-100'
              }`}>
                {getTypeIcon(selectedEvent.type)}
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {selectedEvent.title}
                </h3>
                
                <div className="flex items-center space-x-4 mb-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    selectedEvent.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    selectedEvent.status === 'completed' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {getEventIcon(selectedEvent)}
                    <span className="ml-1">{eventStatusLabels[selectedEvent.status]}</span>
                  </span>
                  
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    selectedEvent.type === 'license' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {eventTypeLabels[selectedEvent.type]}
                  </span>
                </div>
              </div>
            </div>

            {/* Informações Detalhadas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Data de Vencimento</h4>
                <div className="flex items-center space-x-2">
                  <CalendarIcon className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    {new Date(selectedEvent.date).toLocaleDateString('pt-BR', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Cliente</h4>
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    {selectedEvent.entityData.client_name}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Município</h4>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    {selectedEvent.entityData.municipality}
                  </span>
                </div>
              </div>

              {selectedEvent.entityData.license_number && (
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">Número da Licença</h4>
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-900 font-mono">
                      {selectedEvent.entityData.license_number}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Descrição */}
            {selectedEvent.description && (
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Descrição</h4>
                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                  {selectedEvent.description}
                </p>
              </div>
            )}

            {/* Condicionante específica */}
            {selectedEvent.type === 'condition' && selectedEvent.entityData.condition_description && (
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Condicionante</h4>
                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                  {selectedEvent.entityData.condition_description}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal de Detalhes do Prazo */}
      <Modal
        isOpen={isDeadlineModalOpen}
        onClose={closeModals}
        title="Detalhes do Prazo"
        size="lg"
      >
        {selectedDeadline && (
          <div className="space-y-6">
            {/* Cabeçalho do Prazo */}
            <div className="flex items-start space-x-4">
              <div className={`flex-shrink-0 p-3 rounded-full ${
                selectedDeadline.type === 'license' ? 'bg-blue-100' : 'bg-green-100'
              }`}>
                {getTypeIcon(selectedDeadline.type)}
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {selectedDeadline.title}
                </h3>
                
                <div className="flex items-center space-x-4 mb-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    selectedDeadline.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    selectedDeadline.status === 'completed' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {getEventIcon(selectedDeadline as any)}
                    <span className="ml-1">{eventStatusLabels[selectedDeadline.status]}</span>
                  </span>
                  
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    selectedDeadline.type === 'license' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {eventTypeLabels[selectedDeadline.type]}
                  </span>
                </div>
              </div>
            </div>

            {/* Informações Detalhadas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Data de Vencimento</h4>
                <div className="flex items-center space-x-2">
                  <CalendarIcon className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    {new Date(selectedDeadline.date).toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Dias Restantes</h4>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className={`text-sm font-medium ${
                    selectedDeadline.daysUntilDeadline < 0 ? 'text-red-600' :
                    selectedDeadline.daysUntilDeadline === 0 ? 'text-orange-600' :
                    selectedDeadline.daysUntilDeadline <= 7 ? 'text-yellow-600' :
                    'text-gray-600'
                  }`}>
                    {selectedDeadline.daysUntilDeadline < 0 ? `${Math.abs(selectedDeadline.daysUntilDeadline)} dias atrás` :
                     selectedDeadline.daysUntilDeadline === 0 ? 'Hoje' :
                     selectedDeadline.daysUntilDeadline === 1 ? 'Amanhã' :
                     `Em ${selectedDeadline.daysUntilDeadline} dias`}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Cliente</h4>
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    {selectedDeadline.entityData.client_name}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Município</h4>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    {selectedDeadline.entityData.municipality}
                  </span>
                </div>
              </div>
            </div>

            {/* Descrição da Condicionante */}
            {selectedDeadline.type === 'condition' && selectedDeadline.entityData.condition_description && (
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Condicionante</h4>
                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                  {selectedDeadline.entityData.condition_description}
                </p>
              </div>
            )}

            {/* Número da Licença */}
            {selectedDeadline.entityData.license_number && (
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Número da Licença</h4>
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900 font-mono">
                    {selectedDeadline.entityData.license_number}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
