import { useUploadImagens } from '../../hooks/useUploadImagens';
import { ListaLogos } from '../ui/ListaLogos';

export function EtapaImagens() {
  const enviar = useUploadImagens('imagem');
  return (
    <>
      <p className="sub">Adicione imagens e personalize a posição na prévia.</p>
      <div className="field">
        <label htmlFor="arquivo-imagem">Enviar imagens</label>
        <input
          id="arquivo-imagem"
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          onChange={(e) => {
            void enviar(e.target.files);
            e.target.value = '';
          }}
        />
        <small>
          Use PNG com fundo transparente. Clique na imagem da prévia para selecioná-la e arraste para mover.
        </small>
      </div>
      <ListaLogos />
    </>
  );
}
