import { useUploadImagens } from '../../hooks/useUploadImagens';
import { ListaLogos } from '../ui/ListaLogos';

export function EtapaPatrocinio() {
  const enviar = useUploadImagens('patrocinio');
  return (
    <>
      <p className="sub">Inclua selos e marcas de patrocinadores.</p>
      <div className="field">
        <label htmlFor="arquivo-patrocinio">Enviar logo do patrocinador</label>
        <input
          id="arquivo-patrocinio"
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          onChange={(e) => {
            void enviar(e.target.files);
            e.target.value = '';
          }}
        />
        <small>Use PNG com fundo transparente.</small>
      </div>
      <ListaLogos filtro="patrocinio" />
    </>
  );
}
