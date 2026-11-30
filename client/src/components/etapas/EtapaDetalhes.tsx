import { ITENS_DETALHES } from '../../data/catalogo';
import { useProjeto } from '../../store/ProjetoContext';
import { Alternador } from '../ui/Campos';

export function EtapaDetalhes() {
  const { projeto, atualizar } = useProjeto();
  return (
    <>
      <p className="sub">Ajustes que dão personalidade ao conjunto.</p>
      {ITENS_DETALHES.map(({ chave, nome }) => (
        <Alternador
          key={chave}
          titulo={nome}
          marcado={projeto.detalhes[chave]}
          onChange={(v) =>
            atualizar((p) => {
              p.detalhes[chave] = v;
            })
          }
        />
      ))}
    </>
  );
}
