// Campos reais da tabela CRM_Jackie no Supabase
// Schema: Identificador do usuario, Inicio do atendimento, Nome, Whatsapp, Endereco,
//         Orcamento, Resumo da conversa, Data agendada, Marcou no Grupo,
//         Timestamp ultima msg, Follow UP 1, Follow UP 2, Follow UP 3,
//         IDConta ChatWoot, IDConversa ChatWoot, IDLead ChatWoot, InboxID ChatWoot

/**
 * Tipo que representa exatamente as colunas retornadas pela tabela CRM_Jackie no Supabase.
 * Usado para tipar a resposta do `supabase.from('CRM_Jackie').select('*')`.
 */
export interface CrmJackieRow {
  'Identificador do usuario': string | null;
  'Inicio do atendimento': string | null;
  'Nome': string | null;
  'Whatsapp': string | null;
  'Endereco': string | null;
  'Orcamento': string | null;
  'Resumo da conversa': string | null;
  'Data agendada': string | null;
  'Marcou no Grupo': string | null;
  'Timestamp ultima msg': string | null;
  'Follow UP 1': string | null;
  'Follow UP 2': string | null;
  'Follow UP 3': string | null;
  'IDConta ChatWoot': string | null;
  'IDConversa ChatWoot': string | null;
  'IDLead ChatWoot': string | null;
  'InboxID ChatWoot': string | null;
}

export interface Cliente {
  id: string | number;
  created_at: string;               // ← "Inicio do atendimento"
  nome: string | null;              // ← "Nome"
  telefone: string | null;          // ← "Whatsapp"
  endereco: string | null;          // ← "Endereco"
  orcamento: string | null;         // ← "Orcamento"
  resumo_conversa: string | null;   // ← "Resumo da conversa"
  data_agendada: string | null;     // ← "Data agendada"
  marcou_no_grupo: string | null;   // ← "Marcou no Grupo"
  timestamp_ultima_msg: string | null; // ← "Timestamp ultima msg"
  follow_up_1: string | null;       // ← "Follow UP 1"
  follow_up_2: string | null;       // ← "Follow UP 2"
  follow_up_3: string | null;       // ← "Follow UP 3"
}

export type PeriodFilter =
  | 'today'
  | 'yesterday'
  | 'last7days'
  | 'thisMonth'
  | 'lastMonth'
  | 'thisYear'
  | 'custom';

export interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}
