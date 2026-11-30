import { POSICOES_ESCUDO } from '../../data/catalogo';
import { useUploadImagens } from '../../hooks/useUploadImagens';
import { useProjeto } from '../../store/ProjetoContext';
import { Chip } from '../ui/Campos';
import { ListaLogos } from '../ui/ListaLogos';

export function EtapaEscudo() {
  const { projeto, atualizar } = useProjeto();
  const enviar = useUploadImagens('escudo');
  return (
    <>
      <p className="sub">Dê identidade à camisa com o escudo do seu time.</p>
      <div className="section-label">POSIÇÃO</div>
      <div className="chips">
        {POSICOES_ESCUDO.map((pos) => (
          <Chip
            key={pos.id}
            selecionado={projeto.posicaoEscudo === pos.id}
            onClick={() =>
              atualizar((p) => {
                p.posicaoEscudo = pos.id;
              })
            }
          >
            {pos.nome}
          </Chip>
        ))}
      </div>

      <div className="divider" />
      <div className="field">
        <label htmlFor="arquivo-escudo">Enviar escudo</label>
        <input
          id="arquivo-escudo"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          onChange={(e) => {
            void enviar(e.target.files);
            e.target.value = '';
          }}
        />
        <small>Use PNG com fundo transparente para melhores resultados.</small>
      </div>
      <ListaLogos filtro="escudo" />
    </>
  );
}
