import { api } from './api';
import { CalendarEvent, CalendarMonth, CalendarDay, DeadlineItem } from '../types/calendar';
import { licenseService } from './licenseService';
import { conditionService } from './conditionService';

export const calendarService = {
  // Buscar todos os eventos de vencimento
  async getEvents(): Promise<CalendarEvent[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const events: CalendarEvent[] = [];
    
    // Buscar licenças e suas datas de validade
    const licenses = await licenseService.getLicenses();
    licenses.forEach(license => {
      events.push({
        id: `license-${license.id}`,
        title: `Vencimento da Licença ${license.license_number}`,
        date: license.validity_date,
        type: 'license',
        status: this.getEventStatus(license.validity_date),
        priority: this.getEventPriority(license.validity_date),
        description: `Licença do cliente ${license.client_name}`,
        entityId: license.id!,
        entityData: {
          license_number: license.license_number,
          client_name: license.client_name,
          municipality: license.municipality
        }
      });
    });
    
    // Buscar condicionantes e suas datas de prazo
    const conditions = await conditionService.getConditions();
    conditions.forEach(condition => {
      events.push({
        id: `condition-${condition.id}`,
        title: `Prazo da Condicionante`,
        date: condition.deadline,
        type: 'condition',
        status: condition.status,
        priority: this.getEventPriority(condition.deadline),
        description: condition.description,
        entityId: condition.id,
        entityData: {
          license_number: condition.license?.license_number,
          client_name: condition.license?.client_name,
          municipality: condition.license?.municipality,
          condition_description: condition.description
        }
      });
    });
    
    return events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  },

  // Buscar eventos de um mês específico
  async getMonthEvents(year: number, month: number): Promise<CalendarMonth> {
    const events = await this.getEvents();
    
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const daysInMonth = lastDay.getDate();
    
    // Criar array de dias do mês
    const days: CalendarDay[] = [];
    
    // Adicionar dias do mês anterior (para preencher a primeira semana)
    const firstDayOfWeek = firstDay.getDay();
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const daysInPrevMonth = new Date(prevYear, prevMonth, 0).getDate();
    
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      days.push({
        date: `${prevYear}-${String(prevMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        day,
        isCurrentMonth: false,
        isToday: false,
        events: []
      });
    }
    
    // Adicionar dias do mês atual
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isToday = today.getFullYear() === year && 
                     today.getMonth() === month - 1 && 
                     today.getDate() === day;
      
      // Filtrar eventos para este dia
      const dayEvents = events.filter(event => {
        const eventDate = new Date(event.date);
        return eventDate.getFullYear() === year && 
               eventDate.getMonth() === month - 1 && 
               eventDate.getDate() === day;
      });
      
      days.push({
        date: dateStr,
        day,
        isCurrentMonth: true,
        isToday,
        events: dayEvents
      });
    }
    
    // Adicionar dias do próximo mês (para completar a última semana)
    const remainingDays = 42 - days.length; // 6 semanas x 7 dias
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    
    for (let day = 1; day <= remainingDays; day++) {
      days.push({
        date: `${nextYear}-${String(nextMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        day,
        isCurrentMonth: false,
        isToday: false,
        events: []
      });
    }
    
    return {
      year,
      month,
      monthName: this.getMonthName(month),
      days
    };
  },

  // Buscar prazos do mês atual
  async getCurrentMonthDeadlines(): Promise<DeadlineItem[]> {
    const events = await this.getEvents();
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    
    // Filtrar eventos do mês atual
    const currentMonthEvents = events.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate.getFullYear() === currentYear && 
             eventDate.getMonth() === currentMonth - 1;
    });
    
    // Converter para DeadlineItem
    return currentMonthEvents.map(event => {
      const eventDate = new Date(event.date);
      const todayDate = new Date();
      todayDate.setHours(0, 0, 0, 0);
      eventDate.setHours(0, 0, 0, 0);
      
      const daysUntilDeadline = Math.ceil((eventDate.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24));
      
      return {
        id: event.id,
        title: event.title,
        date: event.date,
        type: event.type,
        status: event.status,
        priority: event.priority,
        daysUntilDeadline,
        entityData: event.entityData
      };
    }).sort((a, b) => {
      // Ordenar por prioridade e depois por dias até o prazo
      const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      const aPriority = priorityOrder[a.priority];
      const bPriority = priorityOrder[b.priority];
      
      if (aPriority !== bPriority) {
        return bPriority - aPriority;
      }
      
      return a.daysUntilDeadline - b.daysUntilDeadline;
    });
  },

  // Determinar status do evento baseado na data
  getEventStatus(date: string): 'pending' | 'completed' | 'expired' {
    const eventDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    eventDate.setHours(0, 0, 0, 0);
    
    if (eventDate < today) {
      return 'expired';
    }
    
    return 'pending';
  },

  // Determinar prioridade baseada na proximidade da data
  getEventPriority(date: string): 'low' | 'medium' | 'high' | 'critical' {
    const eventDate = new Date(date);
    const today = new Date();
    const daysUntilEvent = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilEvent < 0) {
      return 'critical'; // Expirado
    } else if (daysUntilEvent <= 7) {
      return 'critical'; // Próximo (7 dias)
    } else if (daysUntilEvent <= 30) {
      return 'high'; // Próximo (30 dias)
    } else if (daysUntilEvent <= 90) {
      return 'medium'; // Médio prazo (90 dias)
    } else {
      return 'low'; // Longo prazo
    }
  },

  // Obter nome do mês
  getMonthName(month: number): string {
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return monthNames[month - 1];
  }
};
