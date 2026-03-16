import { useState, useMemo } from 'react';
import { useClientes } from '../hooks/useClientes';
import { DatePicker } from '../components/DatePicker';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { ClientDetailsModal } from '../components/ClientDetailsModal';
import { formatFriendlyDateTime, formatCurrency, parseDataGenerico } from '../lib/utils';
import { Cliente } from '../types';
import { format, isAfter, isBefore, parseISO, startOfDay, endOfDay } from 'date-fns';
import { Search, Download, Filter } from 'lucide-react';

export function LeadsList() {
  const { clientes, loading, error } = useClientes();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);
  
  const filteredData = useMemo(() => {
    if (!clientes) return [];
    
    let filtered = clientes;

    if (searchTerm) {
      const lowerSearched = searchTerm.toLowerCase();
      filtered = filtered.filter(c => 
        (c.nome && c.nome.toLowerCase().includes(lowerSearched)) || 
        (c.telefone && c.telefone.includes(searchTerm)) ||
        (c.endereco && c.endereco.toLowerCase().includes(lowerSearched))
      );
    }

    if (statusFilter && statusFilter !== 'Todos') {
      if (statusFilter === 'Agendado') {
        filtered = filtered.filter(c => !!c.data_agendada);
      } else {
        filtered = filtered.filter(c => !c.data_agendada);
      }
    }

    if (startDate) {
      const start = startOfDay(parseISO(startDate));
      filtered = filtered.filter(c => {
        const d = parseDataGenerico(c.created_at);
        if (!d) return false;
        return isAfter(d, start) || d.getTime() === start.getTime();
      });
    }
    
    if (endDate) {
      const end = endOfDay(parseISO(endDate));
      filtered = filtered.filter(c => {
        const d = parseDataGenerico(c.created_at);
        if (!d) return false;
        return isBefore(d, end) || d.getTime() === end.getTime();
      });
    }

    // Order by most recent interaction
    filtered = [...filtered].sort((a, b) => {
      const parsedA = parseDataGenerico(a.timestamp_ultima_msg) ?? parseDataGenerico(a.created_at);
      const parsedB = parseDataGenerico(b.timestamp_ultima_msg) ?? parseDataGenerico(b.created_at);
      const dateA = parsedA ? parsedA.getTime() : 0;
      const dateB = parsedB ? parsedB.getTime() : 0;
      return dateB - dateA;
    });

    return filtered;
  }, [clientes, searchTerm, statusFilter, startDate, endDate]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const exportCSV = () => {
    if (filteredData.length === 0) return;
    
    // Headers (colunas reais da tabela CRM_Jackie)
    const headers = ['ID', 'Inicio Atendimento', 'Nome', 'Whatsapp', 'Endereco', 'Orcamento', 'Data Agendada', 'Resumo da Conversa'];
    const rows = filteredData.map(c => {
      let dataEntrada = 'N/A';
      try {
        const parsedDataEntrada = parseDataGenerico(c.created_at);
        if (parsedDataEntrada) dataEntrada = format(parsedDataEntrada, 'dd/MM/yyyy HH:mm');
      } catch (e) {}

      return [
        c.id,
        dataEntrada,
        `"${c.nome || ''}"`,
        c.telefone,
        `"${c.endereco || ''}"`,
        `"${c.orcamento || ''}"`,
        `"${c.data_agendada || ''}"`,
        `"${(c.resumo_conversa || '').replace(/"/g, "'")}"`
      ];
    });

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    // BOM (Byte Order Mark) para Excel interpretar UTF-8 com acentos corretamente
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `leads_jackie_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <div className="p-8 flex justify-center text-muted-foreground animate-pulse">Carregando leads...</div>;
  if (error) return <div className="p-8 text-destructive bg-destructive/10 rounded-md">Error: {error.message}</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-4xl font-extrabold tracking-tight text-gradient">Leads</h1>
          <p className="text-muted-foreground font-medium">Todos os contatos recebidos via WhatsApp.</p>
        </div>
        <button 
          onClick={exportCSV}
          className="btn-primary-flowing inline-flex items-center justify-center h-11 px-6 gap-2 w-full sm:w-auto"
        >
          <Download className="h-4 w-4" /> Exportar CSV
        </button>
      </div>

      {/* Filters */}
      <div className="glass-panel p-5 space-y-5">
        <div className="flex items-center gap-2 text-sm font-bold text-foreground/80 mb-2 uppercase tracking-wider">
          <Filter className="h-4 w-4 text-primary" /> Filtros de Busca
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground/90">Buscar</label>
            <div className="relative group">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Nome ou telefone..." 
                value={searchTerm}
                onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="flex h-10 w-full rounded-xl border border-input bg-background/50 pl-10 pr-4 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground/90">Agendamento</label>
            <select 
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="flex h-10 w-full rounded-xl border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
            >
              <option value="Todos">Todos</option>
              <option value="Agendado">Com agendamento</option>
              <option value="Sem Agendamento">Sem agendamento</option>
            </select>
          </div>
          <DatePicker label="Data Inicial" value={startDate} onChange={(val) => { setStartDate(val); setCurrentPage(1); }} />
          <DatePicker label="Data Final" value={endDate} onChange={(val) => { setEndDate(val); setCurrentPage(1); }} />
        </div>
      </div>

      {/* Table for sm+ screens */}
      <div className="glass-panel overflow-hidden hidden sm:block">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/10">
              <TableRow className="border-b-border/30">
                <TableHead className="font-semibold text-foreground/80">Data</TableHead>
                <TableHead className="font-semibold text-foreground/80">Nome</TableHead>
                <TableHead className="font-semibold text-foreground/80">Telefone</TableHead>
                <TableHead className="font-semibold text-foreground/80">Endereço</TableHead>
                <TableHead className="font-semibold text-foreground/80">Orçamento</TableHead>
                <TableHead className="font-semibold text-foreground/80">Agendamento</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.map((cliente) => (
                <TableRow 
                  key={cliente.id} 
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => setSelectedCliente(cliente)}
                >
                  <TableCell className="text-muted-foreground whitespace-nowrap">
                    {formatFriendlyDateTime(cliente.timestamp_ultima_msg || cliente.created_at)}
                  </TableCell>
                  <TableCell className="font-medium">{cliente.nome || 'Não informado'}</TableCell>
                  <TableCell className="whitespace-nowrap">{cliente.telefone}</TableCell>
                  <TableCell className="max-w-[160px] truncate text-muted-foreground">{cliente.endereco || '-'}</TableCell>
                  <TableCell>{formatCurrency(cliente.orcamento)}</TableCell>
                  <TableCell>
                    <Badge variant={cliente.data_agendada ? 'success' : 'outline'}>
                      {cliente.data_agendada ? 'Agendado' : 'Sem agenda'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedData.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    Nenhum lead encontrado com estes filtros.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-border/20 bg-muted/10">
            <span className="text-sm font-medium text-muted-foreground">
              Mostrando {((currentPage - 1) * itemsPerPage) + 1} a {Math.min(currentPage * itemsPerPage, filteredData.length)} de {filteredData.length} leads
            </span>
            <div className="flex gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="px-4 py-2 bg-background/50 border border-border/30 rounded-xl text-sm font-semibold disabled:opacity-50 hover:bg-white/10 transition-colors shadow-sm"
              >
                Anterior
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="px-4 py-2 bg-background/50 border border-border/30 rounded-xl text-sm font-semibold disabled:opacity-50 hover:bg-white/10 transition-colors shadow-sm"
              >
                Próxima
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Card Layout (< sm) */}
      <div className="sm:hidden space-y-3">
        {paginatedData.length === 0 ? (
          <div className="glass-panel p-8 text-center text-muted-foreground">
            Nenhum lead encontrado com estes filtros.
          </div>
        ) : (
          paginatedData.map((cliente) => (
            <div
              key={cliente.id}
              onClick={() => setSelectedCliente(cliente)}
              className="glass glass-hover p-4 cursor-pointer space-y-3 active:scale-[0.98] transition-transform"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-primary font-bold">
                    {cliente.nome?.[0] || '?'}
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{cliente.nome || 'Não informado'}</h4>
                    <p className="text-xs text-muted-foreground">{cliente.telefone}</p>
                  </div>
                </div>
                <Badge variant={cliente.data_agendada ? 'success' : 'outline'} className="text-xs">
                  {cliente.data_agendada ? 'Agendado' : 'Sem agenda'}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{cliente.endereco || '-'}</span>
                <span className="text-xs">
                  {formatFriendlyDateTime(cliente.timestamp_ultima_msg || cliente.created_at)}
                </span>
              </div>
            </div>
          ))
        )}

        {/* Mobile Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col gap-3 pt-2">
            <span className="text-sm font-medium text-muted-foreground text-center">
              {((currentPage - 1) * itemsPerPage) + 1}–{Math.min(currentPage * itemsPerPage, filteredData.length)} de {filteredData.length}
            </span>
            <div className="flex gap-3">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="flex-1 py-3 bg-background/50 border border-border/30 rounded-xl text-sm font-semibold disabled:opacity-50 hover:bg-white/10 transition-colors shadow-sm min-h-[48px]"
              >
                Anterior
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="flex-1 py-3 bg-background/50 border border-border/30 rounded-xl text-sm font-semibold disabled:opacity-50 hover:bg-white/10 transition-colors shadow-sm min-h-[48px]"
              >
                Próxima
              </button>
            </div>
          </div>
        )}
      </div>

      <ClientDetailsModal 
        isOpen={!!selectedCliente}
        onClose={() => setSelectedCliente(null)}
        cliente={selectedCliente}
      />
    </div>
  );
}
