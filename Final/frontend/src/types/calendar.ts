// Tipos para Calendário de Vencimentos
export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD format
  type: 'license' | 'condition';
  status: 'pending' | 'completed' | 'expired';
  priority: 'low' | 'medium' | 'high' | 'critical';
  description?: string;
  entityId: number; // ID da licença ou condicionante
  entityData: {
    license_number?: string;
    client_name?: string;
    municipality?: string;
    condition_description?: string;
  };
}

export interface CalendarDay {
  date: string;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: CalendarEvent[];
}

export interface CalendarMonth {
  year: number;
  month: number;
  monthName: string;
  days: CalendarDay[];
}

export interface DeadlineItem {
  id: string;
  title: string;
  date: string;
  type: 'license' | 'condition';
  status: 'pending' | 'completed' | 'expired';
  priority: 'low' | 'medium' | 'high' | 'critical';
  daysUntilDeadline: number;
  entityData: {
    license_number?: string;
    client_name?: string;
    municipality?: string;
    condition_description?: string;
  };
}

export const eventTypeLabels: Record<CalendarEvent['type'], string> = {
  license: 'Licença',
  condition: 'Condicionante'
};

export const eventStatusLabels: Record<CalendarEvent['status'], string> = {
  pending: 'Pendente',
  completed: 'Concluída',
  expired: 'Expirada'
};

export const eventPriorityLabels: Record<CalendarEvent['priority'], string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
  critical: 'Crítica'
};

export const eventTypeColors: Record<CalendarEvent['type'], string> = {
  license: 'bg-blue-100 text-blue-800 border-blue-200',
  condition: 'bg-green-100 text-green-800 border-green-200'
};

export const eventStatusColors: Record<CalendarEvent['status'], string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
  expired: 'bg-red-100 text-red-800'
};

export const eventPriorityColors: Record<CalendarEvent['priority'], string> = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800'
};

export const monthNames = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export const dayNames = [
  'Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'
];
