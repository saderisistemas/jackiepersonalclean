import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';


/**
 * Formata uma data para um formato amigável em pt-BR.
 * Ex: 14 de mar. às 21:49
 */
export function formatFriendlyDateTime(date: string | Date | null | undefined): string {
  if (!date) return 'N/A';
  
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    if (isNaN(d.getTime())) return String(date);
    
    return format(d, "dd 'de' MMM 'às' HH:mm", { locale: ptBR });
  } catch (error) {
    console.error('Erro ao formatar data:', error);
    return String(date);
  }
}

/**
 * Converte uma string ou número para um valor numérico válido,
 * tratando corretamente separadores de milhar e decimais (PT-BR e US).
 */
export function parseCurrency(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number') return value;

  // Remove R$, espaços e outros caracteres não numéricos exceto , e .
  let cleanValue = value.replace(/[R$\s]/g, '');

  // Se houver vírgula e ponto, assumimos que a vírgula é o decimal se vier depois do ponto
  // Formato: 1.000,00 -> 1000.00
  if (cleanValue.includes(',') && cleanValue.includes('.')) {
    const commaIndex = cleanValue.indexOf(',');
    const dotIndex = cleanValue.indexOf('.');
    if (commaIndex > dotIndex) {
      cleanValue = cleanValue.replace(/\./g, '').replace(',', '.');
    } else {
      // Formato: 1,000.00 -> 1000.00
      cleanValue = cleanValue.replace(/,/g, '');
    }
  } 
  // Se houver apenas vírgula, tratamos como decimal
  else if (cleanValue.includes(',')) {
    // Caso especial: "270,00" -> "270.00"
    // Mas se for "1.000", o replace anterior não pegou.
    cleanValue = cleanValue.replace(',', '.');
  }

  const parsed = parseFloat(cleanValue);
  return isNaN(parsed) ? null : parsed;
}

/**
 * Formata um valor numérico para moeda BRL.
 */
export function formatCurrency(value: string | number | null | undefined): string {
  const numericValue = parseCurrency(value);
  
  if (numericValue === null) return '-';
  
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(numericValue);
}

export function parseDataGenerico(val: string | null | undefined): Date | null {
  if (!val) return null;
  // Try standard Date parsing
  let d = new Date(val);
  if (!isNaN(d.getTime())) return d;
  
  // Try dd/MM/yyyy HH:mm or variations
  try {
    const nums = val.match(/\d+/g);
    if (nums && nums.length >= 2) {
      let day, month, year = new Date().getFullYear(), hour = 0, minute = 0;
      
      if (nums[0].length === 4) {
        // YYYY-MM-DD...
        year = parseInt(nums[0], 10);
        month = parseInt(nums[1], 10) - 1;
        day = parseInt(nums[2], 10);
        if (nums.length >= 5) {
           hour = parseInt(nums[3], 10);
           minute = parseInt(nums[4], 10);
        } else if (nums.length === 4) {
           hour = parseInt(nums[3], 10);
        }
      } else {
        // DD/MM...
        day = parseInt(nums[0], 10);
        month = parseInt(nums[1], 10) - 1;
        
        if (nums.length === 3) {
          if (nums[2].length === 4) year = parseInt(nums[2], 10); // DD/MM/YYYY
          else hour = parseInt(nums[2], 10); // DD/MM HH
        } else if (nums.length === 4) {
          if (nums[2].length === 4) {
             year = parseInt(nums[2], 10); // DD/MM/YYYY HH
             hour = parseInt(nums[3], 10);
          } else {
             hour = parseInt(nums[2], 10); // DD/MM HH:MM
             minute = parseInt(nums[3], 10);
          }
        } else if (nums.length >= 5) {
          if (nums[2].length === 4) {
            year = parseInt(nums[2], 10); // DD/MM/YYYY HH:MM
            hour = parseInt(nums[3], 10);
            minute = parseInt(nums[4], 10);
          } else {
            hour = parseInt(nums[2], 10); // DD/MM HH:MM - ...
            minute = parseInt(nums[3], 10);
          }
        }
      }

      d = new Date(year, month, day, hour, minute);
      
      // Retain validation for edge cases (like 31/02)
      if (!isNaN(d.getTime()) && d.getMonth() === month) return d;
    }
  } catch (e) {}
  
  return null;
}

export function parseDataAgendada(val: string | null | undefined): Date | null {
  return parseDataGenerico(val);
}
