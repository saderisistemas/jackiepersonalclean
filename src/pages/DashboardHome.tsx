import { useState, useMemo } from 'react';
import { useClientes } from '../hooks/useClientes';
import { OverviewLineChart, OverviewDonutChart } from '../components/Charts';
// OverviewBarChart disponível em '../components/Charts' para uso futuro
import { Badge } from '../components/ui/Badge';
import { format, subDays, isAfter, isBefore, parseISO, startOfDay, endOfDay } from 'date-fns';
import { formatFriendlyDateTime } from '../lib/utils';
import { Clock, Tag, Phone, Users, ClipboardCheck, MessageSquare } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { KpiCard } from '../components/KpiCard';
import { DatePicker } from '../components/DatePicker';
import { cn } from '../lib/utils-css';
import { parseDataGenerico } from '../lib/utils';

export function DashboardHome() {
  const { clientes, loading, error } = useClientes();
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [activeTab, setActiveTab] = useState<string>('all');

  // Calculate metrics based on date range
  const { filteredClientes, metrics, chartData, availableServices } = useMemo(() => {
    if (!clientes) return { filteredClientes: [], metrics: null, chartData: null, availableServices: [] };

    const start = startOfDay(parseISO(startDate));
    const end = endOfDay(parseISO(endDate));

    const filtered = clientes.filter(c => {
      const created = parseDataGenerico(c.created_at);
      if (!created) return false;
      return isAfter(created, start) && isBefore(created, end);
    });

    // Basic Metrics
    const totalLeads = filtered.length;
    let scheduled = 0;
    
    // Status counts for pie chart
    const statusCounts: Record<string, number> = {};
    
    // Daily counts for line chart
    const dailyCounts: Record<string, number> = {};

    filtered.forEach(c => {
      // Agendamento baseado no campo real da tabela
      if (c.data_agendada) scheduled++;
      
      // Pie chart: agendado vs sem agenda
      const statusLabel = c.data_agendada ? 'Agendado' : 'Sem agenda';
      statusCounts[statusLabel] = (statusCounts[statusLabel] || 0) + 1;

      // Line chart
      const parsedDate = parseDataGenerico(c.created_at);
      if (parsedDate) {
        const day = format(parsedDate, 'dd/MM');
        dailyCounts[day] = (dailyCounts[day] || 0) + 1;
      }
    });

    const conversionRate = totalLeads > 0 ? ((scheduled / totalLeads) * 100).toFixed(1) : 0;

    return {
      filteredClientes: filtered,
      metrics: {
        totalLeads,
        scheduled,
        waiting: totalLeads - scheduled,
        conversionRate
      },
      chartData: {
        donut: Object.entries(statusCounts).map(([name, value]) => ({ name, value })),
        line: Object.entries(dailyCounts).map(([name, value]) => ({ name, value })).sort((a,b) => a.name.localeCompare(b.name)),
        bar: [
          { name: 'Agendados', value: scheduled },
          { name: 'Sem agenda', value: totalLeads - scheduled }
        ]
      },
      availableServices: [] as string[]
    };
  }, [clientes, startDate, endDate]);

  const displayClients = useMemo(() => {
    return filteredClientes.slice(0, 12);
  }, [filteredClientes, activeTab]);

  if (loading) return <div className="p-8 flex justify-center text-muted-foreground animate-pulse">Carregando métricas...</div>;
  if (error) return <div className="p-8 text-destructive border border-destructive/20 rounded-md bg-destructive/10">Erro ao carregar dados. Detalhes: {error.message}</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gradient">Visão Geral</h1>
          <p className="text-muted-foreground mt-1">
            Acompanhe o desempenho do seu assistente de atendimento.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DatePicker 
            value={startDate} 
            onChange={setStartDate} 
            max={endDate} 
          />
          <span className="text-muted-foreground">-</span>
          <DatePicker 
            value={endDate} 
            onChange={setEndDate} 
            max={format(new Date(), 'yyyy-MM-dd')}
          />
        </div>
      </div>

      {metrics && (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <KpiCard
            title="Total de Contatos (Leads)"
            value={metrics.totalLeads}
            icon={Users}
            description="No período selecionado"
          />
          <KpiCard
            title="Agendamentos Fechados"
            value={metrics.scheduled}
            icon={ClipboardCheck}
            description="Serviços programados"
          />
          <KpiCard
            title="Aguardando Resposta"
            value={metrics.waiting}
            icon={Clock}
            description="Mensagens pendentes"
          />
          <KpiCard
            title="Taxa de Conversão"
            value={`${metrics.conversionRate}%`}
            icon={MessageSquare}
            description="Leads que agendaram"
          />
        </div>
      )}

      {chartData && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <OverviewLineChart 
            title="Novos Contatos por Dia" 
            data={chartData.line} 
            className="lg:col-span-2"
          />
          <OverviewDonutChart 
            title="Distribuição por Status" 
            data={chartData.donut} 
          />
        </div>
      )}

      <div className="mt-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <h3 className="font-semibold tracking-tight text-xl text-gradient">Últimos Contatos</h3>
          
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={cn(
                "px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all min-h-[44px]",
                activeTab === 'all' 
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                  : "glass hover:bg-white/5 text-muted-foreground"
              )}
            >
              Todos
            </button>
            {availableServices && availableServices.map(s => (
              <button
                key={s as string}
                onClick={() => setActiveTab(s as string)}
                className={cn(
                  "px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all min-h-[44px]",
                  activeTab === s
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                    : "glass hover:bg-white/5 text-muted-foreground"
                )}
              >
                {s as string}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {displayClients.length > 0 ? (
            displayClients.map(client => (
              <Card key={client.id} className="glass glass-hover border-border/50 p-5 flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-primary font-bold">
                      {client.nome?.[0] || '?'}
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground truncate max-w-[140px]" title={client.nome || 'Sem Nome'}>
                        {client.nome || 'Sem Nome'}
                      </h4>
                      <div className="flex items-center text-xs text-muted-foreground gap-1">
                        <Phone className="h-3 w-3" />
                        {client.telefone || 'Sem telefone'}
                      </div>
                    </div>
                  </div>
                  <Badge variant={client.data_agendada ? 'success' : 'outline'} className="text-xs font-normal">
                    {client.data_agendada ? 'Agendado' : 'Sem agenda'}
                  </Badge>
                </div>
                
                <div className="space-y-2 mt-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Tag className="h-4 w-4 text-muted-foreground" />
                    <span className="truncate">{client.resumo_conversa || 'Sem resumo'}</span>
                  </div>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {formatFriendlyDateTime(client.created_at)}
                        </span>
                </div>
              </Card>
            ))
          ) : (
            <div className="col-span-full py-12 text-center text-muted-foreground glass rounded-2xl">
              Nenhum contato encontrado para o filtro selecionado.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
