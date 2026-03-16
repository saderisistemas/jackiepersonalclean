import { formatFriendlyDateTime, formatCurrency } from '../lib/utils';
import { Cliente } from '../types';
import { X, Calendar, MapPin, Phone, MessageSquare, DollarSign, Clock, CheckCircle2, Bell } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  cliente: Cliente | null;
}

export function ClientDetailsModal({ isOpen, onClose, cliente }: Props) {
  if (!isOpen || !cliente) return null;

  const isAgendado = !!cliente.data_agendada;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-all"
        onClick={onClose}
      />
      
      {/* Panel */}
      <div className="relative z-[100] w-full sm:max-w-md h-full bg-card backdrop-blur-2xl shadow-2xl border-l border-border flex flex-col pt-4 animate-in slide-in-from-right">
        <div className="px-5 sm:px-6 flex items-center justify-between pb-4 border-b border-border">
          <h2 className="text-xl font-semibold">Detalhes do Lead</h2>
          <button onClick={onClose} className="p-2.5 hover:bg-muted rounded-xl transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          
          {/* Nome + Telefone */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-2xl font-bold tracking-tight mb-1">{cliente.nome || 'Sem Nome'}</h3>
              {cliente.telefone && (
                <a 
                  href={`https://wa.me/${cliente.telefone?.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center text-muted-foreground gap-2 hover:text-green-600 transition-colors text-sm"
                >
                  <Phone className="h-4 w-4" />
                  <span>{cliente.telefone}</span>
                </a>
              )}
            </div>
            <div className={`px-3 py-1.5 rounded-full text-xs font-bold ${isAgendado ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
              {isAgendado ? '✅ Agendado' : 'Sem agendamento'}
            </div>
          </div>

          <div className="space-y-4">

            {/* Data de entrada */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" /> Data de Criação
              </label>
              <p className="text-sm font-medium">{formatFriendlyDateTime(cliente.created_at)}</p>
            </div>

            {/* Endereço — campo real no banco */}
            {cliente.endereco && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" /> Endereço
                </label>
                <p className="text-sm">{cliente.endereco}</p>
              </div>
            )}

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                    <DollarSign className="w-3.5 h-3.5" /> Valor do Lead
                  </label>
                  <p className="text-sm font-semibold text-primary">{formatCurrency(cliente.orcamento)}</p>
                </div>

            {/* Data Agendada */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" /> Data Agendada
              </label>
              <p className={`text-sm font-medium ${isAgendado ? 'text-green-600' : 'text-muted-foreground'}`}>
                {cliente.data_agendada || 'Não agendado'}
              </p>
            </div>

            {/* Resumo da conversa */}
            {cliente.resumo_conversa && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5" /> Resumo da conversa
                </label>
                <p className="text-sm bg-muted/60 p-3 rounded-lg min-h-[80px] whitespace-pre-wrap leading-relaxed">
                  {cliente.resumo_conversa}
                </p>
              </div>
            )}

            {/* Follow-ups */}
            {(cliente.follow_up_1 || cliente.follow_up_2 || cliente.follow_up_3) && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                  <Bell className="w-3.5 h-3.5" /> Follow-ups
                </label>
                {cliente.follow_up_1 && (
                  <div className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span><span className="font-medium">1:</span> {cliente.follow_up_1}</span>
                  </div>
                )}
                {cliente.follow_up_2 && (
                  <div className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span><span className="font-medium">2:</span> {cliente.follow_up_2}</span>
                  </div>
                )}
                {cliente.follow_up_3 && (
                  <div className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span><span className="font-medium">3:</span> {cliente.follow_up_3}</span>
                  </div>
                )}
              </div>
            )}


            {/* Última mensagem */}
            {cliente.timestamp_ultima_msg && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5" /> Última mensagem
                </label>
                <p className="text-sm font-medium">
                  {formatFriendlyDateTime(cliente.timestamp_ultima_msg)}
                </p>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
