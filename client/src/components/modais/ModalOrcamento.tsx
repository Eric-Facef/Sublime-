import { useState } from 'react';
import { Copy, Image as IconeImagem, Save, Send } from 'lucide-react';
import { calcularOrcamento } from '@shared/orcamento';
import { usePrecos } from '../../hooks/usePrecos';
import { useProjeto } from '../../store/ProjetoContext';
import { useUi } from '../../store/UiContext';
import type { PedidoCriadoDto } from '@shared/pedido';
import type { Projeto } from '@shared/types';
import { calcularNoServidor, enviarPedido } from '../../utils/api';
import { baixarImagemUniforme } from '../../utils/exportarImagem';
import { entradaDoProjeto, moeda, pecasSelecionadas } from '../../utils/helpers';
import { abrirWhatsapp, copiarTexto, montarMensagem, NUMERO_WHATSAPP } from '../../utils/whatsapp';
import { ESTAMPAS, NOMES_PECAS } from '../../data/catalogo';
import { useToast } from '../Toast';
import { UniformeSVG } from '../UniformeSVG';
import { CampoTexto } from '../ui/Campos';
import { ModalBase } from './ModalBase';

// Evita registrar o mesmo pedido duas vezes se o cliente fechar e reabrir o modal sem mudar nada.
let ultimoEnvio: { chave: string; pedido: PedidoCriadoDto } | null = null;
const chaveDoProjeto = (p: Projeto) => JSON.stringify(p);

export function ModalOrcamento() {
  const { projeto, atualizarSemHistorico } = useProjeto();
  const { setModal } = useUi();
  const toast = useToast();
  const precos = usePrecos();
  const [enviando, setEnviando] = useState(false);

  const entrada = entradaDoProjeto(projeto);
  const orcamento = calcularOrcamento(entrada, precos);
  const pecas = pecasSelecionadas(projeto) as (keyof typeof NOMES_PECAS)[];
  const estampa = ESTAMPAS.find((e) => e.id === projeto.estampa)?.nome ?? '';

  const tamanhos: Record<string, number> = {};
  projeto.jogadores.forEach((j) => {
    tamanhos[j.tamanho] = (tamanhos[j.tamanho] ?? 0) + (Number(j.quantidade) || 0);
  });

  const contato = projeto.contato;
  const setContato = (campo: keyof typeof contato, valor: string) =>
    atualizarSemHistorico((p) => {
      p.contato[campo] = valor;
    });

  async function copiarPedido() {
    const ok = await copiarTexto(montarMensagem(projeto, orcamento));
    toast(ok ? 'Pedido copiado. Envie também a imagem do uniforme.' : 'Não foi possível copiar o pedido.');
  }

  async function baixarImagem() {
    try {
      await baixarImagemUniforme(projeto);
    } catch {
      toast('Não foi possível gerar a imagem.');
    }
  }

  async function enviarWhatsapp() {
    if (enviando) return;
    if (!contato.nome.trim()) return toast('Informe seu nome para preparar o pedido.');
    if (!contato.telefone.trim()) return toast('Informe seu telefone para preparar o pedido.');
    if (!NUMERO_WHATSAPP) return toast('Número comercial não configurado. Use “Copiar pedido”.');

    setEnviando(true);
    try {
      // 1) registra o pedido no servidor (o valor é recalculado lá)
      const chave = chaveDoProjeto(projeto);
      let pedido = ultimoEnvio?.chave === chave ? ultimoEnvio.pedido : null;

      if (!pedido) {
        const resultado = await enviarPedido(projeto);
        if (resultado.ok) {
          pedido = resultado.pedido;
          ultimoEnvio = { chave, pedido };
          toast(`Pedido ${pedido.protocolo} registrado.`);
        } else if (!resultado.indisponivel) {
          toast(resultado.mensagem);
          return;
        } else {
          toast('Sistema indisponível: o pedido não foi registrado, mas você pode enviar pelo WhatsApp.');
        }
      }

      // 2) abre o WhatsApp com o resumo (com protocolo e link de acompanhamento, se registrado)
      const oficial = pedido?.orcamento ?? (await calcularNoServidor(entrada)) ?? orcamento;
      const registro = pedido
        ? {
            protocolo: pedido.protocolo,
            link: `${window.location.origin}${window.location.pathname}#/acompanhar/${pedido.codigoPublico}`,
          }
        : undefined;
      abrirWhatsapp(montarMensagem(projeto, oficial, registro));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <ModalBase titulo="Resumo do orçamento" aoFechar={() => setModal(null)}>
      <p className="notice">Confira seu projeto antes de solicitar. Valor estimado, sujeito a confirmação.</p>

      <div className="summary-grid">
        <div className="summary-card">
          <h3>Seu uniforme</h3>
          <div style={{ display: 'flex', gap: 10 }}>
            {(['frente', 'costas'] as const).map((lado) => (
              <div key={lado} style={{ width: '50%', textAlign: 'center' }}>
                <svg viewBox="0 0 500 600" style={{ width: '100%', maxHeight: 210 }}>
                  <UniformeSVG projeto={projeto} lado={lado} mini />
                </svg>
                <small>{lado.toUpperCase()}</small>
              </div>
            ))}
          </div>
          <p className="notice">
            {pecas.map((p) => NOMES_PECAS[p]).join(' + ') || 'Nenhuma peça selecionada'} · {estampa}
          </p>
          <p className="notice">
            Tamanhos:{' '}
            {Object.entries(tamanhos)
              .map(([k, v]) => `${k}: ${v}`)
              .join(' · ') || 'Nenhum'}
          </p>
        </div>

        <div className="summary-card">
          <h3>Estimativa</h3>
          {orcamento.itens.map((i) => (
            <div key={i.peca} className="price-line">
              <span>{NOMES_PECAS[i.peca]} / un.</span>
              <strong>{moeda(i.valorUnitario)}</strong>
            </div>
          ))}
          <div className="price-line">
            <span>Personalização / un.</span>
            <strong>{moeda(orcamento.extras)}</strong>
          </div>
          <div className="price-line">
            <span>Quantidade</span>
            <strong>{orcamento.quantidade}</strong>
          </div>
          <div className="price-line">
            <span>Subtotal</span>
            <strong>{moeda(orcamento.subtotal)}</strong>
          </div>
          <div className="price-line">
            <span>Desconto ({Math.round(orcamento.taxaDesconto * 100)}%)</span>
            <strong>− {moeda(orcamento.valorDesconto)}</strong>
          </div>
          <div className="price-line total">
            <span>Total estimado</span>
            <span>{moeda(orcamento.total)}</span>
          </div>
        </div>
      </div>

      <div className="divider" />
      <h3>Dados para o pedido</h3>
      <div className="summary-grid">
        <div>
          <CampoTexto
            id="contato-nome"
            rotulo="Seu nome"
            valor={contato.nome}
            placeholder="Como podemos chamar você?"
            onChange={(v) => setContato('nome', v)}
          />
          <CampoTexto
            id="contato-telefone"
            rotulo="Telefone"
            tipo="tel"
            valor={contato.telefone}
            placeholder="(00) 00000-0000"
            onChange={(v) => setContato('telefone', v)}
          />
        </div>
        <div>
          <CampoTexto
            id="contato-cidade"
            rotulo="Cidade / estado"
            valor={contato.cidade}
            placeholder="Ex.: Franca / SP"
            onChange={(v) => setContato('cidade', v)}
          />
          <div className="field">
            <label htmlFor="contato-obs">Observações</label>
            <textarea
              id="contato-obs"
              placeholder="Detalhes adicionais"
              value={contato.observacoes}
              onChange={(e) => setContato('observacoes', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="chips">
        <button type="button" className="ghost" onClick={() => setModal('salvar')}>
          <Save /> Salvar simulação
        </button>
        <button type="button" className="ghost" onClick={() => void baixarImagem()}>
          <IconeImagem /> Baixar imagem PNG
        </button>
        <button type="button" className="ghost" onClick={() => void copiarPedido()}>
          <Copy /> Copiar pedido
        </button>
        <button type="button" className="primary" disabled={enviando} onClick={() => void enviarWhatsapp()}>
          <Send /> {enviando ? 'Enviando...' : 'Solicitar pelo WhatsApp'}
        </button>
      </div>
      <p className="notice">
        {NUMERO_WHATSAPP
          ? 'O WhatsApp abrirá em uma nova aba. Envie também a imagem do uniforme.'
          : 'O número comercial ainda não foi configurado (client/.env). Você pode copiar o pedido e enviá-lo manualmente.'}
      </p>
    </ModalBase>
  );
}
