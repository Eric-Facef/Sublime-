import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { PapelUsuario, UsuarioDto, UsuarioEquipeDto } from '@shared/pedido';
import { ModalBase } from '../../components/modais/ModalBase';
import { useToast } from '../../components/Toast';
import { CampoTexto } from '../../components/ui/Campos';
import { adminApi } from '../../utils/apiAdmin';

const ROTULO_PAPEL: Record<PapelUsuario, string> = { ADMIN: 'Administrador', OPERADOR: 'Operador' };

type Edicao = { tipo: 'novo' } | { tipo: 'senha'; usuario: UsuarioEquipeDto } | null;

export function EquipeAdmin({ usuarioLogado }: { usuarioLogado: UsuarioDto }) {
  const toast = useToast();
  const [usuarios, setUsuarios] = useState<UsuarioEquipeDto[]>([]);
  const [edicao, setEdicao] = useState<Edicao>(null);

  const carregar = useCallback(async () => {
    try {
      setUsuarios(await adminApi.listarUsuarios());
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Erro ao carregar a equipe.');
    }
  }, [toast]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function alterar(id: string, dados: { papel?: PapelUsuario; ativo?: boolean }) {
    try {
      await adminApi.atualizarUsuario(id, dados);
      await carregar();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Não foi possível salvar.');
    }
  }

  return (
    <section>
      <div className="admin-barra">
        <p className="notice">Quem tem acesso ao painel. Usuários desativados não conseguem entrar.</p>
        <button type="button" className="primary" onClick={() => setEdicao({ tipo: 'novo' })}>
          + Novo usuário
        </button>
      </div>

      <div className="admin-tabela-wrap">
        <table className="admin-tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Papel</th>
              <th>Situação</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => {
              const euMesmo = u.id === usuarioLogado.id;
              return (
                <tr key={u.id}>
                  <td>
                    {u.nome} {euMesmo && <small>(você)</small>}
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      aria-label={`Papel de ${u.nome}`}
                      value={u.papel}
                      disabled={euMesmo}
                      onChange={(e) => void alterar(u.id, { papel: e.target.value as PapelUsuario })}
                    >
                      <option value="OPERADOR">{ROTULO_PAPEL.OPERADOR}</option>
                      <option value="ADMIN">{ROTULO_PAPEL.ADMIN}</option>
                    </select>
                  </td>
                  <td>{u.ativo ? 'Ativo' : 'Desativado'}</td>
                  <td className="admin-acoes-linha">
                    <button type="button" className="ghost" onClick={() => setEdicao({ tipo: 'senha', usuario: u })}>
                      Redefinir senha
                    </button>
                    {!euMesmo && (
                      <button type="button" className="ghost" onClick={() => void alterar(u.id, { ativo: !u.ativo })}>
                        {u.ativo ? 'Desativar' : 'Reativar'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {edicao?.tipo === 'novo' && (
        <ModalNovoUsuario
          aoFechar={() => setEdicao(null)}
          aoSalvar={() => {
            setEdicao(null);
            void carregar();
          }}
        />
      )}
      {edicao?.tipo === 'senha' && (
        <ModalRedefinirSenha
          usuario={edicao.usuario}
          aoFechar={() => setEdicao(null)}
          aoSalvar={() => {
            setEdicao(null);
            toast('Senha redefinida.');
          }}
        />
      )}
    </section>
  );
}

function ModalNovoUsuario({ aoFechar, aoSalvar }: { aoFechar: () => void; aoSalvar: () => void }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [papel, setPapel] = useState<PapelUsuario>('OPERADOR');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      await adminApi.criarUsuario({ nome, email, senha, papel });
      aoSalvar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível criar.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ModalBase titulo="Novo usuário" aoFechar={aoFechar}>
      <form className="admin-form" onSubmit={(e) => void enviar(e)}>
        <CampoTexto id="u-nome" rotulo="Nome" valor={nome} onChange={setNome} />
        <CampoTexto id="u-email" rotulo="E-mail" tipo="email" valor={email} onChange={setEmail} />
        <CampoTexto id="u-senha" rotulo="Senha inicial (mín. 8 caracteres)" tipo="password" valor={senha} onChange={setSenha} />
        <div className="field">
          <label htmlFor="u-papel">Papel</label>
          <select id="u-papel" value={papel} onChange={(e) => setPapel(e.target.value as PapelUsuario)}>
            <option value="OPERADOR">Operador (pedidos)</option>
            <option value="ADMIN">Administrador (pedidos, equipe e preços)</option>
          </select>
        </div>
        {erro && (
          <p className="admin-erro" role="alert">
            {erro}
          </p>
        )}
        <button type="submit" className="primary" disabled={salvando || !nome || !email || senha.length < 8}>
          {salvando ? 'Salvando...' : 'Criar usuário'}
        </button>
      </form>
    </ModalBase>
  );
}

function ModalRedefinirSenha({
  usuario,
  aoFechar,
  aoSalvar,
}: {
  usuario: UsuarioEquipeDto;
  aoFechar: () => void;
  aoSalvar: () => void;
}) {
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      await adminApi.atualizarUsuario(usuario.id, { novaSenha: senha });
      aoSalvar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ModalBase titulo={`Redefinir senha — ${usuario.nome}`} aoFechar={aoFechar}>
      <form className="admin-form" onSubmit={(e) => void enviar(e)}>
        <CampoTexto id="r-senha" rotulo="Nova senha (mín. 8 caracteres)" tipo="password" valor={senha} onChange={setSenha} />
        {erro && (
          <p className="admin-erro" role="alert">
            {erro}
          </p>
        )}
        <button type="submit" className="primary" disabled={salvando || senha.length < 8}>
          {salvando ? 'Salvando...' : 'Salvar nova senha'}
        </button>
      </form>
    </ModalBase>
  );
}
