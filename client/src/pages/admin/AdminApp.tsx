import { useEffect, useState } from 'react';
import type { UsuarioDto } from '@shared/pedido';
import { adminApi, EVENTO_SESSAO_EXPIRADA, limparToken, obterToken } from '../../utils/apiAdmin';
import { LoginAdmin } from './LoginAdmin';
import { PainelAdmin } from './PainelAdmin';

export default function AdminApp() {
  const [usuario, setUsuario] = useState<UsuarioDto | null>(null);
  const [verificando, setVerificando] = useState(() => obterToken() !== null);

  // Se já há token salvo, confirma que ainda vale.
  useEffect(() => {
    if (!verificando) return;
    adminApi
      .me()
      .then(setUsuario)
      .catch(() => limparToken())
      .finally(() => setVerificando(false));
  }, [verificando]);

  useEffect(() => {
    const expirou = () => setUsuario(null);
    window.addEventListener(EVENTO_SESSAO_EXPIRADA, expirou);
    return () => window.removeEventListener(EVENTO_SESSAO_EXPIRADA, expirou);
  }, []);

  if (verificando) return <p className="admin-carregando">Carregando...</p>;
  if (!usuario) return <LoginAdmin aoEntrar={setUsuario} />;

  return (
    <PainelAdmin
      usuario={usuario}
      aoSair={() => {
        limparToken();
        setUsuario(null);
      }}
    />
  );
}
