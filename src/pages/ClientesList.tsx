import { Navigate } from 'react-router-dom';

/**
 * Página removida — era um placeholder sem funcionalidade.
 * Redireciona para /leads que contém a lista real de clientes.
 */
export function ClientesList() {
  return <Navigate to="/leads" replace />;
}
