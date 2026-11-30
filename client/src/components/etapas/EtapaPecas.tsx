import { ITENS_PECAS } from '../../data/catalogo';
import { useProjeto } from '../../store/ProjetoContext';
import { Alternador } from '../ui/Campos';

export function EtapaPecas() {
  const { projeto, atualizar } = useProjeto();
  return (
    <>
      <p className="sub">Escolha as peças que entram no seu conjunto.</p>
      <div className="section-label">ITENS DO UNIFORME</div>
      {ITENS_PECAS.map(({ chave, nome, descricao }) => (
        <Alternador
          key={chave}
          titulo={nome}
          descricao={descricao}
          marcado={projeto.pecas[chave]}
          onChange={(v) =>
            atualizar((p) => {
              p.pecas[chave] = v;
            })
          }
        />
      ))}
    </>
  );
}
