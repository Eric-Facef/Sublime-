import { useState, type FormEvent } from 'react';
import type { UsuarioDto } from '@shared/pedido';
import { adminApi } from '../../utils/apiAdmin';
import { CampoTexto } from '../../components/ui/Campos';

interface Props {
  aoEntrar: (usuario: UsuarioDto) => void;
}

export function LoginAdmin({ aoEntrar }: Props) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      aoEntrar(await adminApi.login(email, senha));
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível entrar.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="admin-centro">
      <form className="admin-cartao" onSubmit={(e) => void enviar(e)}>
        <h1>Painel Sublime +</h1>
        <p className="notice">Acesso restrito à equipe.</p>
        <CampoTexto id="login-email" rotulo="E-mail" tipo="email" valor={email} onChange={setEmail} />
        <CampoTexto id="login-senha" rotulo="Senha" tipo="password" valor={senha} onChange={setSenha} />
        {erro && (
          <p className="admin-erro" role="alert">
            {erro}
          </p>
        )}
        <button type="submit" className="primary" disabled={carregando || !email || !senha}>
          {carregando ? 'Entrando...' : 'Entrar'}
        </button>
        <a href="/" className="admin-link">
          ← Voltar ao simulador
        </a>
      </form>
    </div>
  );
}
