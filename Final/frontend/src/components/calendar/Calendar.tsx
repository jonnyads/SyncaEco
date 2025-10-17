import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { CalendarMonth, CalendarDay, CalendarEvent, eventTypeColors, eventStatusColors, eventPriorityColors, dayNames } from '../../types/calendar';
import { calendarService } from '../../services/calendarService';

interface CalendarProps {
  onEventClick?: (event: CalendarEvent) => void;
}

export default function Calendar({ onEventClick }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState<CalendarMonth | null>(null);
  const [loading, setLoading] = useState(true);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;

  useEffect(() => {
    loadCalendarData();
  }, [year, month]);

  const loadCalendarData = async () => {
    try {
      setLoading(true);
      const data = await calendarService.getMonthEvents(year, month);
      setCalendarData(data);
    } catch (error) {
      console.error('Erro ao carregar dados do calendário:', error);
    } finally {
      setLoading(false);
    }
  };

  const goToPreviousMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getEventIcon = (event: CalendarEvent) => {
    switch (event.status) {
      case 'completed':
        return <CheckCircle className="w-3 h-3" />;
      case 'expired':
        return <AlertCircle className="w-3 h-3" />;
      default:
        return <Clock className="w-3 h-3" />;
    }
  };

  const getEventColor = (event: CalendarEvent) => {
    if (event.status === 'expired') {
      return 'bg-red-100 text-red-800 border-red-200';
    }
    return eventTypeColors[event.type];
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-lg text-gray-600">Carregando calendário...</div>
      </div>
    );
  }

  if (!calendarData) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-lg text-red-600">Erro ao carregar calendário</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Cabeçalho do Calendário */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <CalendarIcon className="w-6 h-6 text-gray-600" />
            <h2 className="text-xl font-semibold text-gray-900">
              {calendarData.monthName} {calendarData.year}
            </h2>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={goToPreviousMonth}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-md transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <button
              onClick={goToToday}
              className="px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
            >
              Hoje
            </button>
            
            <button
              onClick={goToNextMonth}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-md transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Dias da Semana */}
      <div className="grid grid-cols-7 bg-gray-100 border-b border-gray-200">
        {dayNames.map(day => (
          <div key={day} className="px-4 py-3 text-center text-sm font-medium text-gray-700">
            {day}
          </div>
        ))}
      </div>

      {/* Dias do Calendário */}
      <div className="grid grid-cols-7">
        {calendarData.days.map((day, index) => (
          <div
            key={index}
            className={`min-h-[120px] border-r border-b border-gray-200 p-2 ${
              day.isCurrentMonth ? 'bg-white' : 'bg-gray-50'
            } ${day.isToday ? 'bg-blue-50' : ''}`}
          >
            {/* Número do Dia */}
            <div className={`text-sm font-medium mb-1 ${
              day.isCurrentMonth 
                ? day.isToday 
                  ? 'text-blue-600 font-bold' 
                  : 'text-gray-900'
                : 'text-gray-400'
            }`}>
              {day.day}
            </div>

            {/* Eventos */}
            <div className="space-y-1">
              {day.events.slice(0, 3).map(event => (
                <div
                  key={event.id}
                  onClick={() => onEventClick?.(event)}
                  className={`text-xs p-1 rounded cursor-pointer hover:shadow-sm transition-shadow ${getEventColor(event)}`}
                  title={`${event.title} - ${event.entityData.client_name}`}
                >
                  <div className="flex items-center space-x-1">
                    {getEventIcon(event)}
                    <span className="truncate">
                      {event.type === 'license' ? 'LIC' : 'COND'}
                    </span>
                  </div>
                </div>
              ))}
              
              {/* Indicador de mais eventos */}
              {day.events.length > 3 && (
                <div className="text-xs text-gray-500 text-center">
                  +{day.events.length - 3} mais
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Legenda */}
      <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
        <div className="flex items-center justify-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-100 border border-blue-200 rounded"></div>
            <span className="text-gray-700">Licenças</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-100 border border-green-200 rounded"></div>
            <span className="text-gray-700">Condicionantes</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-100 border border-red-200 rounded"></div>
            <span className="text-gray-700">Expirados</span>
          </div>
        </div>
      </div>
    </div>
  );
}
