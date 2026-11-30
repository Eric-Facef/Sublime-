import type { Escopo } from '@shared/types';
import { ESTAMPAS } from '../../data/catalogo';
import { useProjeto } from '../../store/ProjetoContext';
import { CartaoOpcao, Chip } from '../ui/Campos';

const ESCOPOS: { id: Escopo; nome: string }[] = [
  { id: 'ambos', nome: 'Sincronizar camisa e calção' },
  { id: 'camisa', nome: 'Somente camisa' },
  { id: 'calcao', nome: 'Somente calção' },
];

export function EtapaEstampa() {
  const { projeto, atualizar } = useProjeto();
  return (
    <>
      <p className="sub">Escolha a linguagem visual do seu time.</p>
      <div className="section-label">GALERIA DE ESTAMPAS</div>
      <div className="choice-grid">
        {ESTAMPAS.map((e) => (
          <CartaoOpcao
            key={e.id}
            simbolo={e.simbolo}
            selecionado={projeto.estampa === e.id}
            onClick={() =>
              atualizar((p) => {
                p.estampa = e.id;
              })
            }
          >
            {e.nome}
          </CartaoOpcao>
        ))}
      </div>

      <div className="section-label">APLICAR EM</div>
      <div className="chips">
        {ESCOPOS.map((e) => (
          <Chip
            key={e.id}
            selecionado={projeto.escopo === e.id}
            onClick={() =>
              atualizar((p) => {
                p.escopo = e.id;
              })
            }
          >
            {e.nome}
          </Chip>
        ))}
      </div>
    </>
  );
}
