import { useEffect, useState } from 'react';
import type { FaixaDesconto, Precos } from '@shared/orcamento';
import { useToast } from '../../components/Toast';
import { adminApi } from '../../utils/apiAdmin';

const ROTULOS: Record<keyof Precos, string> = {
  camisa: 'Camisa',
  calcao: 'Calção',
  meiao: 'Meião',
  logo: 'Cada logo/patrocínio (extra)',
  nomeNumero: 'Nome e número (extra)',
};

// Os campos ficam como texto para o usuário poder digitar "59,90" sem a vírgula atrapalhar.
const paraNumero = (t: string): number => Number(t.replace(',', '.'));
const paraTexto = (n: number): string => String(n).replace('.', ',');

interface LinhaFaixa {
  minimo: string;
  percentual: string;
}

export function PrecosAdmin({ podeEditar }: { podeEditar: boolean }) {
  const toast = useToast();
  const [precos, setPrecos] = useState<Record<keyof Precos, string> | null>(null);
  const [faixas, setFaixas] = useState<LinhaFaixa[]>([]);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    adminApi
      .precos()
      .then((t) => {
        setPrecos(Object.fromEntries(Object.entries(t.precos).map(([k, v]) => [k, paraTexto(v)])) as Record<keyof Precos, string>);
        setFaixas(
          [...t.faixasDesconto]
            .sort((a, b) => a.minimo - b.minimo)
            .map((f) => ({ minimo: String(f.minimo), percentual: paraTexto(Math.round(f.taxa * 10000) / 100) })),
        );
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Erro ao carregar os preços.'));
  }, [toast]);

  if (!precos) return <p className="admin-carregando">Carregando...</p>;

  async function salvar() {
    if (!precos) return;
    const valores = Object.entries(precos).map(([k, v]) => [k, paraNumero(v)] as const);
    if (valores.some(([, v]) => !Number.isFinite(v) || v < 0)) {
      toast('Confira os preços: use apenas números maiores ou iguais a zero.');
      return;
    }
    const lista: FaixaDesconto[] = faixas.map((f) => ({ minimo: Number(f.minimo), taxa: paraNumero(f.percentual) / 100 }));
    if (lista.some((f) => !Number.isInteger(f.minimo) || f.minimo < 2 || !(f.taxa >= 0 && f.taxa <= 0.9))) {
      toast('Confira as faixas: quantidade inteira (mín. 2) e desconto entre 0% e 90%.');
      return;
    }
    setSalvando(true);
    try {
      await adminApi.salvarPrecos({
        precos: Object.fromEntries(valores) as unknown as Precos,
        faixasDesconto: lista,
      });
      toast('Preços atualizados. Novos orçamentos já usam estes valores.');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <section className="admin-precos">
      {!podeEditar && <p className="notice">Somente administradores podem alterar os preços.</p>}

      <div className="summary-card">
        <h3>Preço por unidade (R$)</h3>
        <div className="admin-grade">
          {(Object.keys(ROTULOS) as (keyof Precos)[]).map((chave) => (
            <div className="field" key={chave}>
              <label htmlFor={`preco-${chave}`}>{ROTULOS[chave]}</label>
              <input
                id={`preco-${chave}`}
                inputMode="decimal"
                value={precos[chave]}
                disabled={!podeEditar}
                onChange={(e) => setPrecos({ ...precos, [chave]: e.target.value })}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="summary-card">
        <h3>Desconto por quantidade</h3>
        <p className="notice">Vale a maior faixa atingida pelo total de peças do pedido.</p>
        {faixas.map((f, i) => (
          <div className="admin-faixa" key={i}>
            <div className="field">
              <label htmlFor={`faixa-min-${i}`}>A partir de (unid.)</label>
              <input
                id={`faixa-min-${i}`}
                inputMode="numeric"
                value={f.minimo}
                disabled={!podeEditar}
                onChange={(e) => setFaixas(faixas.map((x, j) => (j === i ? { ...x, minimo: e.target.value } : x)))}
              />
            </div>
            <div className="field">
              <label htmlFor={`faixa-pct-${i}`}>Desconto (%)</label>
              <input
                id={`faixa-pct-${i}`}
                inputMode="decimal"
                value={f.percentual}
                disabled={!podeEditar}
                onChange={(e) => setFaixas(faixas.map((x, j) => (j === i ? { ...x, percentual: e.target.value } : x)))}
              />
            </div>
            {podeEditar && (
              <button type="button" className="ghost" onClick={() => setFaixas(faixas.filter((_, j) => j !== i))}>
                Remover
              </button>
            )}
          </div>
        ))}
        {podeEditar && (
          <button type="button" className="ghost" onClick={() => setFaixas([...faixas, { minimo: '', percentual: '' }])}>
            + Adicionar faixa
          </button>
        )}
      </div>

      {podeEditar && (
        <button type="button" className="primary" disabled={salvando} onClick={() => void salvar()}>
          {salvando ? 'Salvando...' : 'Salvar alterações'}
        </button>
      )}
    </section>
  );
}
