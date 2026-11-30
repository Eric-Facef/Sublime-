import { EditorCores } from '../ui/EditorCores';

export function EtapaCores() {
  return (
    <>
      <p className="sub">Edite as cores pelo seletor ou use a paleta pronta.</p>
      <EditorCores chave="camisa" max={6} />
      <div className="divider" />
      <EditorCores chave="calcao" max={6} />
      <div className="divider" />
      <EditorCores chave="meiao" max={6} />
    </>
  );
}
