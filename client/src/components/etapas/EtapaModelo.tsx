import { MODELOS_CALCAO, MODELOS_CAMISA } from '../../data/catalogo';
import { useProjeto } from '../../store/ProjetoContext';
import { CartaoOpcao, Chip } from '../ui/Campos';

export function EtapaModelo() {
  const { projeto, atualizar } = useProjeto();
  return (
    <>
      <div className="section-label">MODELO DA CAMISA</div>
      <div className="choice-grid">
        {MODELOS_CAMISA.map((m) => (
          <CartaoOpcao
            key={m.nome}
            simbolo={m.simbolo}
            selecionado={projeto.modeloCamisa === m.nome}
            onClick={() =>
              atualizar((p) => {
                p.modeloCamisa = m.nome;
              })
            }
          >
            {m.nome}
          </CartaoOpcao>
        ))}
      </div>

      <div className="section-label">MODELO DO CALÇÃO</div>
      <div className="chips">
        {MODELOS_CALCAO.map((m) => (
          <Chip
            key={m}
            selecionado={projeto.modeloCalcao === m}
            onClick={() =>
              atualizar((p) => {
                p.modeloCalcao = m;
              })
            }
          >
            {m}
          </Chip>
        ))}
      </div>
    </>
  );
}
