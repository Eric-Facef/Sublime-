import { useState, type FormEvent } from 'react';
import { ModalBase } from '../../components/modais/ModalBase';
import { useToast } from '../../components/Toast';
import { CampoTexto } from '../../components/ui/Campos';
import { adminApi } from '../../utils/apiAdmin';

export function ModalTrocarSenha({ aoFechar }: { aoFechar: () => void }) {
  const toast = useToast();
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [confirma, setConfirma] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    if (nova !== confirma) {
      setErro('A confirmação não confere com a nova senha.');
      return;
    }
    setSalvando(true);
    try {
      await adminApi.trocarSenha(atual, nova);
      toast('Senha alterada.');
      aoFechar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível alterar a senha.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ModalBase titulo="Alterar minha senha" aoFechar={aoFechar}>
      <form className="admin-form" onSubmit={(e) => void enviar(e)}>
        <CampoTexto id="s-atual" rotulo="Senha atual" tipo="password" valor={atual} onChange={setAtual} />
        <CampoTexto id="s-nova" rotulo="Nova senha (mín. 8 caracteres)" tipo="password" valor={nova} onChange={setNova} />
        <CampoTexto id="s-confirma" rotulo="Repita a nova senha" tipo="password" valor={confirma} onChange={setConfirma} />
        {erro && (
          <p className="admin-erro" role="alert">
            {erro}
          </p>
        )}
        <button type="submit" className="primary" disabled={salvando || !atual || nova.length < 8}>
          {salvando ? 'Salvando...' : 'Alterar senha'}
        </button>
      </form>
    </ModalBase>
  );
}
