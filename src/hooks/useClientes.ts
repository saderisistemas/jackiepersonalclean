import { useState, useEffect } from 'react';
import { Cliente, CrmJackieRow } from '../types';
import { supabase } from '../lib/supabase';
import { parseDataGenerico } from '../lib/utils';

export function useClientes() {
  const [clientes, setClientes] = useState<Cliente[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const { data, error: supaError } = await supabase
          .from('CRM_Jackie')
          .select('*');

        if (supaError) throw supaError;

        if (data) {
          const mappedData: Cliente[] = (data as CrmJackieRow[]).map((row, index) => ({
            // Identificador preferencial da linha
            id: row['Identificador do usuario'] ?? index,

            // Data de entrada do atendimento
            created_at: row['Inicio do atendimento'] ?? '',

            // Dados do contato
            nome:            row['Nome'] ?? null,
            telefone:        row['Whatsapp'] ?? null,
            endereco:        row['Endereco'] ?? null,
            orcamento:       row['Orcamento'] ?? null,

            // Texto do atendimento
            resumo_conversa: row['Resumo da conversa'] ?? null,

            // Agendamento
            data_agendada:   row['Data agendada'] ?? null,

            // Campos extras existentes na tabela
            marcou_no_grupo:      row['Marcou no Grupo'] ?? null,
            timestamp_ultima_msg: row['Timestamp ultima msg'] ?? null,
            follow_up_1:          row['Follow UP 1'] ?? null,
            follow_up_2:          row['Follow UP 2'] ?? null,
            follow_up_3:          row['Follow UP 3'] ?? null,


          }));

          // Ordenar por data de atendimento, mais recente primeiro
          mappedData.sort((a, b) => {
            const parsedA = parseDataGenerico(a.created_at);
            const parsedB = parseDataGenerico(b.created_at);
            const dateA = parsedA ? parsedA.getTime() : 0;
            const dateB = parsedB ? parsedB.getTime() : 0;
            return dateB - dateA;
          });

          setClientes(mappedData);
        }
      } catch (err: unknown) {
        console.error('Erro ao buscar clientes:', err);
        setError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return { clientes, loading, error };
}
