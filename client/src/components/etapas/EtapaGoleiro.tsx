import { useProjeto } from '../../store/ProjetoContext';
import { Alternador } from '../ui/Campos';

export function EtapaGoleiro() {
  const { projeto, atualizar } = useProjeto();
  return (
    <>
      <Alternador
        titulo="Personalizar goleiro"
        descricao="Visualize uma cor exclusiva para a camisa do goleiro."
        marcado={projeto.goleiro}
        onChange={(v) =>
          atualizar((p) => {
            p.goleiro = v;
          })
        }
      />
      {projeto.goleiro && (
        <div className="field">
          <label htmlFor="cor-goleiro">Cor da camisa do goleiro</label>
          <input
            id="cor-goleiro"
            type="color"
            value={projeto.corGoleiro}
            onChange={(e) => {
              const valor = e.target.value;
              atualizar((p) => {
                p.corGoleiro = valor;
              }, 'cor-goleiro');
            }}
          />
        </div>
      )}
    </>
  );
}
