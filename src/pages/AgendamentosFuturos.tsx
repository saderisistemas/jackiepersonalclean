import { Navigate } from 'react-router-dom';

/**
 * Página removida — era um placeholder sem funcionalidade.
 * Redireciona para /calendar que contém o calendário real.
 */
export function AgendamentosFuturos() {
  return <Navigate to="/calendar" replace />;
}
