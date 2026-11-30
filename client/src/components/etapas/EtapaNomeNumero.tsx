import { FONTES } from '../../data/catalogo';
import { useProjeto } from '../../store/ProjetoContext';
import { CampoSelect, CampoTexto } from '../ui/Campos';

export function EtapaNomeNumero() {
  const { projeto, atualizar } = useProjeto();
  return (
    <>
      <CampoTexto
        id="time"
        rotulo="Nome do time"
        valor={projeto.time}
        onChange={(v) =>
          atualizar((p) => {
            p.time = v;
          }, 'time')
        }
      />
      <CampoTexto
        id="numero"
        rotulo="Número"
        valor={projeto.numero}
        onChange={(v) =>
          atualizar((p) => {
            p.numero = v;
          }, 'numero')
        }
      />
      <CampoSelect
        id="lado-texto"
        rotulo="Exibir texto em"
        valor={projeto.ladoTexto}
        opcoes={['frente', 'costas', 'ambos']}
        onChange={(v) =>
          atualizar((p) => {
            p.ladoTexto = v;
          })
        }
      />
      <CampoSelect
        id="posicao-texto"
        rotulo="Posição"
        valor={projeto.posicaoTexto}
        opcoes={['alto', 'centro', 'baixo']}
        onChange={(v) =>
          atualizar((p) => {
            p.posicaoTexto = v;
          })
        }
      />
      <CampoSelect
        id="fonte"
        rotulo="Fonte"
        valor={projeto.fonte}
        opcoes={FONTES}
        onChange={(v) =>
          atualizar((p) => {
            p.fonte = v;
          })
        }
      />
      <div className="field">
        <label htmlFor="cor-texto">Cor do texto</label>
        <input
          id="cor-texto"
          type="color"
          value={projeto.corTexto}
          onChange={(e) => {
            const valor = e.target.value;
            atualizar((p) => {
              p.corTexto = valor;
            }, 'cor-texto');
          }}
        />
      </div>
    </>
  );
}
