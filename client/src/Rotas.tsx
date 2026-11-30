import { lazy, Suspense, useEffect, useState } from 'react';
import App from './App';

// O painel e a página de acompanhamento só são baixados quando acessados.
const AdminApp = lazy(() => import('./pages/admin/AdminApp'));
const PaginaAcompanhar = lazy(() => import('./pages/PaginaAcompanhar'));

/** Roteamento simples por hash: #/ (simulador), #/admin, #/acompanhar/<codigo>. */
export function Rotas() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const atualizar = () => setHash(window.location.hash);
    window.addEventListener('hashchange', atualizar);
    return () => window.removeEventListener('hashchange', atualizar);
  }, []);

  // Aceita tanto /#/admin quanto /admin (quem digita o endereço sem o "#").
  const caminhoAdmin = window.location.pathname.replace(/\/+$/, '') === '/admin';

  const acompanhar = /^#\/acompanhar\/([\w-]+)/.exec(hash)?.[1];

  if (hash.startsWith('#/admin') || caminhoAdmin) {
    return (
      <Suspense fallback={<p className="admin-carregando">Carregando...</p>}>
        <AdminApp />
      </Suspense>
    );
  }
  if (acompanhar) {
    return (
      <Suspense fallback={<p className="admin-carregando">Carregando...</p>}>
        <PaginaAcompanhar codigo={acompanhar} />
      </Suspense>
    );
  }
  return <App />;
}
