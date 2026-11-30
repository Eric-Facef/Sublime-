import { GOLAS } from '../../data/catalogo';
import { useProjeto } from '../../store/ProjetoContext';
import { CampoSelect } from '../ui/Campos';
import { EditorCores } from '../ui/EditorCores';

export function EtapaGola() {
  const { projeto, atualizar } = useProjeto();
  return (
    <>
      <CampoSelect
        id="gola"
        rotulo="Tipo de gola"
        valor={projeto.gola}
        opcoes={GOLAS}
        onChange={(v) =>
          atualizar((p) => {
            p.gola = v;
          })
        }
      />
      <EditorCores chave="gola" max={4} />
    </>
  );
}
