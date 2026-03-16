import { useState, useMemo } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  isValid
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react';
import { useClientes } from '../hooks/useClientes';
import { Cliente } from '../types';
import { ClientDetailsModal } from '../components/ClientDetailsModal';
import { parseDataGenerico } from '../lib/utils';

export function CalendarPage() {
  const { clientes, loading } = useClientes();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [selectedClient, setSelectedClient] = useState<Cliente | null>(null);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const onDateClick = (day: Date) => setSelectedDate(day);

  // Consider only clients with valid data_agendada
  const scheduledClients = useMemo(() => {
    if (!clientes) return [];
    return clientes.filter(c => {
      if (!c.data_agendada) return false;
      const date = parseDataGenerico(c.data_agendada);
      return date !== null && isValid(date);
    });
  }, [clientes]);

  const getEventsForDay = (day: Date) => {
    return scheduledClients.filter(c => {
      const parsed = parseDataGenerico(c.data_agendada!);
      return parsed !== null && isSameDay(parsed, day);
    })
      .sort((a, b) => {
        const timeA = parseDataGenerico(a.data_agendada!)?.getTime() ?? 0;
        const timeB = parseDataGenerico(b.data_agendada!)?.getTime() ?? 0;
        return timeA - timeB;
      });
  };

  const selectedDateEvents = selectedDate ? getEventsForDay(selectedDate) : [];

  const renderHeader = () => {
    return (
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gradient flex items-center">
          <CalendarIcon className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-primary" />
          Calendário
        </h2>
        <div className="flex items-center space-x-2 sm:space-x-4">
          <button onClick={prevMonth} className="p-2.5 rounded-full hover:bg-gray-100 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <span className="text-base sm:text-lg font-medium text-gray-700 capitalize w-28 sm:w-40 text-center">
            {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
          </span>
          <button onClick={nextMonth} className="p-2.5 rounded-full hover:bg-gray-100 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center">
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = [];
    const startDate = startOfWeek(currentMonth, { weekStartsOn: 0 }); // Domingo
    for (let i = 0; i < 7; i++) {
      days.push(
        <div key={i} className="text-center font-medium text-[10px] xs:text-xs sm:text-sm text-gray-500 py-2 capitalize overflow-hidden">
          <span className="hidden xs:inline sm:hidden">
            {format(addDays(startDate, i), 'EEE', { locale: ptBR })}
          </span>
          <span className="xs:hidden">
            {format(addDays(startDate, i), 'EEEEE', { locale: ptBR })}
          </span>
          <span className="hidden sm:inline">
            {format(addDays(startDate, i), 'EEEE', { locale: ptBR })}
          </span>
        </div>
      );
    }
    return <div className="grid grid-cols-7 mb-2 border-b border-border/10">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = '';

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, 'd');
        const cloneDay = day;
        const events = getEventsForDay(day);
        const hasEvents = events.length > 0;
        const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isToday = isSameDay(day, new Date());

        days.push(
          <div
            key={day.toString()}
            onClick={() => onDateClick(cloneDay)}
            className={`
              min-h-[60px] sm:min-h-[100px] border border-border/10 p-1.5 sm:p-2 cursor-pointer transition-all duration-200 relative
              ${!isCurrentMonth ? 'bg-background/20 text-muted-foreground/60' : 'bg-background/40 text-foreground'}
              ${isSelected ? 'ring-2 ring-primary z-10' : 'hover:bg-primary/5'}
              ${isToday ? 'bg-primary/10' : ''}
              ${i === 0 ? 'rounded-l-lg' : ''} ${i === 6 ? 'rounded-r-lg' : ''}
            `}
          >
            <div className="flex justify-between items-start">
              <span className={`
                w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full text-xs sm:text-sm font-medium
                ${isToday ? 'bg-indigo-600 text-white' : ''}
                ${isSelected && !isToday ? 'bg-indigo-100 text-indigo-700' : ''}
              `}>
                {formattedDate}
              </span>
              {hasEvents && (
                <span className="flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-indigo-100 text-indigo-700 text-[10px] sm:text-xs font-bold">
                  {events.length}
                </span>
              )}
            </div>
            
            {/* Hide event previews on mobile, show on sm+ */}
            <div className="mt-1 space-y-1 hidden sm:block">
              {events.slice(0, 2).map((evt, idx) => (
                <div key={idx} className="text-xs truncate px-2 py-1 bg-indigo-50 text-indigo-700 rounded border border-indigo-100">
                  {(() => { const d = parseDataGenerico(evt.data_agendada!); return d ? format(d, 'HH:mm') : '--:--'; })()} - {evt.nome?.split(' ')[0]}
                </div>
              ))}
              {events.length > 2 && (
                <div className="text-xs text-gray-500 pl-1 font-medium">
                  +{events.length - 2} mais
                </div>
              )}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7 gap-px glass" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div className="rounded-xl overflow-hidden shadow-sm">{rows}</div>;
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row h-auto lg:h-[calc(100vh-6rem)] gap-4 sm:gap-6">
      {/* Calendar Grid */}
      <div className="flex-1 flex flex-col min-w-0 glass-panel p-4 sm:p-6 overflow-auto">
        {renderHeader()}
        {renderDays()}
        {renderCells()}
      </div>

      {/* Side Panel for Selected Date */}
      <div className="w-full lg:w-96 glass-panel p-4 sm:p-6 flex flex-col">
        <div className="mb-4 sm:mb-6 flex items-center justify-between pb-4 border-b border-border/20">
          <div>
            <h3 className="text-lg font-bold text-gray-800 capitalize">
              {selectedDate ? format(selectedDate, 'EEEE', { locale: ptBR }) : 'Selecione um dia'}
            </h3>
            <p className="text-gray-500">
              {selectedDate ? format(selectedDate, "dd 'de' MMMM, yyyy", { locale: ptBR }) : ''}
            </p>
          </div>
          <div className="w-12 h-12 bg-indigo-100 rounded-xl flex flex-col items-center justify-center text-indigo-700 font-bold">
            <span className="text-xs uppercase">{selectedDate ? format(selectedDate, 'MMM', { locale: ptBR }) : ''}</span>
            <span className="text-lg leading-none">{selectedDate ? format(selectedDate, 'dd') : ''}</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-3 sm:space-y-4">
          {selectedDateEvents.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <CalendarIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>Nenhum agendamento para este dia.</p>
            </div>
          ) : (
            selectedDateEvents.map((client) => (
              <div 
                key={client.id}
                onClick={() => setSelectedClient(client)}
                className="glass glass-hover p-4 cursor-pointer group min-h-[48px]"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center text-indigo-600 font-bold">
                    <Clock className="w-4 h-4 mr-1.5" />
                    {(() => { const d = parseDataGenerico(client.data_agendada!); return d ? format(d, 'HH:mm') : '--:--'; })()}
                  </div>
                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">
                    Agendado
                  </span>
                </div>
                
                <h4 className="font-semibold text-gray-800 text-lg mb-1 group-hover:text-indigo-600 transition-colors">
                  {client.nome}
                </h4>
                
                <div className="space-y-1.5 mt-3">
                  {client.resumo_conversa && (
                    <div className="flex items-start text-sm text-gray-600">
                      <div className="w-5 h-5 mr-1.5 flex-[0_0_auto] rounded bg-gray-100 flex items-center justify-center">
                        <span className="text-xs">💬</span>
                      </div>
                      <span className="pt-0.5 line-clamp-2">{client.resumo_conversa}</span>
                    </div>
                  )}
                  {client.endereco && (
                    <div className="flex items-start text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-2 flex-[0_0_auto] text-gray-400 mt-0.5" />
                      <span className="truncate">{client.endereco}</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Client Detail Modal */}
      {selectedClient && (
        <ClientDetailsModal 
          isOpen={true}
          cliente={selectedClient} 
          onClose={() => setSelectedClient(null)} 
        />
      )}
    </div>
  );
}
