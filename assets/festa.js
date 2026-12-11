// Sistema de organização da festa: convidados, tarefas, fornecedores, comidas, cronograma,
// ideias e a lista de presentes. Tudo fica salvo na conta (tabela "festas" no Supabase).
import { sb } from './config.js';
import * as PZ from './presentes.js?v=20261211';
import { esc, num, brl, dataLonga, diasAte, toast, copiar, modal, msgErro, safeUrl } from './comum.js?v=20261211';
import { PALETAS_SISTEMA, PALETA_PADRAO, acharPaleta, aplicarPaleta, corLista } from './paletas.js?v=20261211';
import { normalizar } from './tema.js?v=20261211';

/* ---------- ícones ---------- */
const sv = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = {
  inicio: sv('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  convidados: sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5"/><circle cx="17.5" cy="9.5" r="2.5"/><path d="M16.5 14.2c3 .2 5 2.6 5 5.8"/>'),
  tarefas: sv('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="m8 12 3 3 5-6"/>'),
  fornecedores: sv('<rect x="2.5" y="6" width="19" height="13" rx="2.5"/><path d="M2.5 10h19M16 14.5h2"/>'),
  comidas: sv('<path d="M5 3v8a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M7 13v8M17 21V3c-2.2 1.3-3.5 3.8-3.5 7v4H17"/>'),
  cronograma: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>'),
  ideias: sv('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V16h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z"/>'),
  presentes: sv('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'),
  resumo: sv('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  movimentacoes: sv('<path d="M7 4v16M7 4 3 8M7 4l4 4M17 20V4M17 20l-4-4M17 20l4-4"/>'),
  presencas: sv('<circle cx="9" cy="8" r="4"/><path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7M16 11l2 2 4-4"/>'),
  evento: sv('<path d="M10 14a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-.5.5M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l.5-.5"/>'),
  aparencia: sv('<circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A5.6 5.6 0 0 0 22 9.8C22 5.5 17.5 2 12 2z"/>'),
  ajustes: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  baixar: sv('<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>'),
  recarregar: sv('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>'),
  sair: sv('<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 16l4-4-4-4M19 12H9"/>'),
  busca: sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  mais: sv('<path d="M12 5v14M5 12h14"/>'),
  menu: sv('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  balao: sv('<path d="M12 3c-3.6 0-6 2.9-6 6.3 0 3.9 3.2 7 6 7.7 2.8-.7 6-3.8 6-7.7C18 5.9 15.6 3 12 3z"/><path d="m11 17-1 2h4l-1-2M12 19c0 1.5-1.5 1.5-1.5 3"/>'),
  foto: sv('<rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8.5 5 10 3h4l1.5 2"/>'),
};
const FOTO_THEO = new URL('theo.png', import.meta.url).href;
// foto da festa: a enviada em Ajustes; a festa do Theo continua com a foto que já estava no site
const fotoFesta = () => safeUrl(S.config.foto) || (S.config.nome === 'Theo' ? FOTO_THEO : '');
const avatar = () => { const f = fotoFesta(); return f ? `<img src="${esc(f)}" alt="">` : `<span class="ini-av">${esc((S.config.nome || '').trim().charAt(0).toUpperCase()) || IC.balao}</span>`; };
const ULTIMA = 'festa-ultima-paleta'; // pra tela de entrar já abrir com a cor de quem usou por último neste aparelho
function pintarPaleta() { const id = S.config.paleta || PALETA_PADRAO; aplicarPaleta(id); try { localStorage.setItem(ULTIMA, id); } catch (e) {} }

/* ---------- dados ---------- */
const uid = () => Math.random().toString(36).slice(2, 10);
const TAREFAS_INICIAIS = [
  ['lista de convidados', 'convidados'], ['reservar o local', 'local'], ['fechar salgados e bebidas', 'comida'], ['encomendar o bolo', 'comida'],
  ['encomendar os docinhos', 'comida'], ['decoração: painel, mesa e balões', 'decoração'], ['convite digital', 'convidados'], ['enviar os convites', 'convidados'],
  ['montar a lista de presentes', 'presentes'], ['lembrancinhas', 'decoração'], ['roupa do aniversariante', 'outros'], ['vela de 1 ano', 'decoração'],
  ['fotógrafo', 'fornecedores'], ['brinquedos / recreação', 'fornecedores'], ['descartáveis (copos, pratos, guardanapos)', 'comida'], ['gelo', 'comida'],
  ['playlist', 'outros'], ['confirmar presenças', 'convidados'],
].map(([tarefa, categoria]) => ({ id: uid(), tarefa, categoria, prazo: '', responsavel: '', status: 'a fazer', obs: '' }));
const CARDAPIO_INICIAL = [
  ['salgados', 12, 6, 'un'], ['docinhos', 5, 3, 'un'], ['bolo', .1, .06, 'kg'], ['refrigerante', .6, .3, 'L'], ['suco', .2, .3, 'L'],
  ['água', .3, .2, 'L'], ['gelo', .3, .1, 'kg'], ['copos', 3, 3, 'un'], ['pratinhos', 2, 2, 'un'], ['guardanapos', 4, 4, 'un'], ['garfinhos', 1, 1, 'un'],
].map(([item, adulto, crianca, unidade]) => ({ id: uid(), item, adulto, crianca, unidade, comprado: false, obs: '' }));
const CRONO_INICIAL = ['montagem da decoração', 'chegada dos salgados e do bolo', 'início da festa', 'brincadeiras', 'parabéns', 'lembrancinhas', 'fim da festa']
  .map(o => ({ id: uid(), hora: '', oque: o, quem: '', obs: '' }));

const seed = () => ({
  config: { nome: '', artigo: '', idade: '1 aninho', foto: '', data: '', hora: '', local: '', endereco: '', orcamento: '' },
  convidados: [], tarefas: TAREFAS_INICIAIS.map(t => ({ ...t, id: uid() })), fornecedores: [],
  cardapio: CARDAPIO_INICIAL.map(c => ({ ...c, id: uid() })), cardapioBase: 'todos', cardapioManual: { adultos: '', criancas: '' },
  cronograma: CRONO_INICIAL.map(c => ({ ...c, id: uid() })), ideias: [], listas: [], notas: [],
});
let S = seed(), sess = null, estado = 'ok', timer = null, enviando = null, pendente = false, semTabela = false;
const cacheKey = () => 'festa-' + (sess ? sess.user.id : '');

function completar() { const b = seed(); for (const k in b) if (S[k] === undefined) S[k] = b[k]; S.config = { ...b.config, ...S.config }; }
async function carregarFesta() {
  const { data, error } = await sb.from('festas').select('dados').eq('dono', sess.user.id).maybeSingle();
  if (error) {
    semTabela = /festas|relation|schema cache/i.test(error.message);
    let c = null; try { c = JSON.parse(localStorage.getItem(cacheKey())); } catch (e) {}
    S = c && c.config ? c : seed(); estado = 'erro';
  } else { semTabela = false; S = data && data.dados && data.dados.config ? data.dados : seed(); estado = 'ok'; }
  completar();
  // conta nova: usa o que a pessoa preencheu ao criar a conta (fica guardado na própria conta)
  const cad = sess.user.user_metadata?.festa;
  if (!S.config.paleta && cad && cad.paleta) {
    ['nome', 'artigo', 'idade', 'data'].forEach(k => { if (cad[k] && !S.config[k]) S.config[k] = String(cad[k]); });
    S.config.paleta = acharPaleta(cad.paleta).id;
    if (estado === 'ok') salvar();
  }
}
function salvar() {
  try { localStorage.setItem(cacheKey(), JSON.stringify(S)); } catch (e) {}
  pendente = true; estado = 'pend'; pintarSalvo();
  clearTimeout(timer); timer = setTimeout(enviar, 700);
}
async function enviar() {
  if (!sess) return;
  if (enviando) { clearTimeout(timer); timer = setTimeout(enviar, 400); return; }
  pendente = false;
  enviando = sb.from('festas').upsert({ dono: sess.user.id, dados: JSON.parse(JSON.stringify(S)), atualizado_em: new Date().toISOString() });
  const { error } = await enviando; enviando = null;
  estado = error ? 'erro' : (pendente ? 'pend' : 'ok');
  if (error) { console.error(error); semTabela = /festas|relation|schema cache/i.test(error.message); }
  pintarSalvo();
}
window.addEventListener('beforeunload', e => { if (pendente || enviando) { enviar(); e.preventDefault(); e.returnValue = ''; } });

/* ---------- utilidades ---------- */
const low = s => String(s ?? '').toLowerCase();
const dataBR = v => { if (!v) return ''; const [y, m, d] = String(v).split('-'); return `${d}/${m}/${y}`; };
const opts = (arr, v) => arr.map(o => `<option value="${esc(o)}" ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('');
const artigo = () => S.config.artigo || (S.config.nome === 'Theo' ? 'do' : 'de');
const nomeFesta = () => [S.config.idade, S.config.nome ? artigo() + ' ' + S.config.nome : ''].filter(Boolean).join(' ') || 'a festa';
const titulo = () => S.config.nome ? 'Festa ' + artigo() + ' ' + S.config.nome : 'Festa';
const pessoas = c => num(c.adultos) + num(c.criancas);
const conf2 = (btn, txt = 'certeza?') => { if (btn.dataset.ok) return true; btn.dataset.ok = 1; const o = btn.textContent; btn.textContent = txt; setTimeout(() => { if (btn.isConnected) { delete btn.dataset.ok; btn.textContent = o; } }, 3000); return false; };
function baixar(nome, conteudo, tipo) {
  const u = URL.createObjectURL(new Blob([conteudo], { type: tipo })), a = document.createElement('a');
  a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
}
const slugArq = t => low(t).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* ---------- modelos das tabelas ---------- */
// cor de cada situação (as etiquetas coloridas)
const COR = {
  pendente: 'amarelo', confirmado: 'verde', 'não vai': 'vermelho',
  'a fazer': 'amarelo', fazendo: 'azul', feito: 'verde',
  'orçando': 'amarelo', fechado: 'azul', pago: 'verde',
  'não enviado': '', enviado: 'azul',
};
const M = {
  convidados: {
    titulo: 'Convidados', um: 'convidado', sub: () => 'quem vai ser chamado e quem já confirmou',
    campos: [
      { k: 'nome', l: 'Nome', req: 1, ph: 'nome ou família', tudo: 1 },
      { k: 'grupo', l: 'Grupo', t: 'sel', o: ['família da mãe', 'família do pai', 'padrinhos', 'amigos', 'amiguinhos', 'igreja', 'trabalho', 'vizinhos', 'outros'] },
      { k: 'contato', l: 'Contato', ph: 'telefone' },
      { k: 'adultos', l: 'Adultos', t: 'num' },
      { k: 'criancas', l: 'Crianças', t: 'num' },
      { k: 'convite', l: 'Convite', t: 'sel', o: ['não enviado', 'enviado'] },
      { k: 'status', l: 'Presença', t: 'sel', o: ['pendente', 'confirmado', 'não vai'] },
      { k: 'obs', l: 'Observações', t: 'area', tudo: 1, ph: 'restrição alimentar, idade das crianças…' },
    ],
    cols: [['nome', 'Nome'], ['grupo', 'Grupo'], ['pessoas', 'Pessoas'], ['contato', 'Contato'], ['convite', 'Convite'], ['status', 'Presença'], ['obs', 'Observações']],
    novo: () => ({ nome: '', grupo: 'amigos', contato: '', adultos: 1, criancas: 0, convite: 'não enviado', status: 'pendente', obs: '' }),
    filtros: ['status', 'grupo', 'convite'], busca: ['nome', 'grupo', 'contato', 'obs'],
    ordens: { 'nome (a–z)': (a, b) => low(a.nome).localeCompare(low(b.nome)), 'grupo': (a, b) => low(a.grupo).localeCompare(low(b.grupo)) || low(a.nome).localeCompare(low(b.nome)), 'mais recentes': (a, b) => (b._t || 0) - (a._t || 0) },
    cards: L => {
      const conf = L.filter(c => c.status === 'confirmado');
      return [[L.reduce((a, c) => a + pessoas(c), 0), 'pessoas na lista'], [conf.reduce((a, c) => a + pessoas(c), 0), 'confirmadas'],
        [L.reduce((a, c) => a + num(c.criancas), 0), 'crianças'], [L.filter(c => c.status === 'pendente').length, 'aguardando resposta']];
    },
    cel: { pessoas: c => `${num(c.adultos)} ${num(c.adultos) === 1 ? 'adulto' : 'adultos'}${num(c.criancas) ? `<span class="sub">${num(c.criancas)} ${num(c.criancas) === 1 ? 'criança' : 'crianças'}</span>` : ''}` },
    exportar: ['nome', 'grupo', 'contato', 'adultos', 'criancas', 'convite', 'status', 'obs'],
  },
  tarefas: {
    titulo: 'Tarefas', um: 'tarefa', sub: () => 'o que falta fazer até o dia',
    campos: [
      { k: 'tarefa', l: 'Tarefa', req: 1, tudo: 1 },
      { k: 'categoria', l: 'Categoria', t: 'sel', o: ['convidados', 'local', 'comida', 'decoração', 'fornecedores', 'presentes', 'outros'] },
      { k: 'prazo', l: 'Prazo', t: 'date' },
      { k: 'responsavel', l: 'Quem cuida', ph: 'nome', lista: 1 },
      { k: 'status', l: 'Situação', t: 'sel', o: ['a fazer', 'fazendo', 'feito'] },
      { k: 'obs', l: 'Observações', t: 'area', tudo: 1 },
    ],
    cols: [['prazo', 'Prazo'], ['tarefa', 'Tarefa'], ['categoria', 'Categoria'], ['responsavel', 'Quem cuida'], ['status', 'Situação'], ['obs', 'Observações']],
    novo: () => ({ tarefa: '', categoria: 'outros', prazo: '', responsavel: '', status: 'a fazer', obs: '' }),
    filtros: ['status', 'categoria', 'responsavel'], data: 'prazo', busca: ['tarefa', 'categoria', 'responsavel', 'obs'],
    ordens: { 'prazo: mais perto primeiro': (a, b) => (a.prazo || '9999').localeCompare(b.prazo || '9999'), 'minha ordem': () => 0, 'tarefa (a–z)': (a, b) => low(a.tarefa).localeCompare(low(b.tarefa)) },
    cards: L => [[L.filter(t => t.status === 'a fazer').length, 'a fazer'], [L.filter(t => t.status === 'fazendo').length, 'fazendo'], [L.filter(t => t.status === 'feito').length, 'feitas'],
      [L.filter(t => t.status !== 'feito' && t.prazo && diasAte(t.prazo) < 0).length, 'atrasadas']],
    exportar: ['prazo', 'tarefa', 'categoria', 'responsavel', 'status', 'obs'],
  },
  fornecedores: {
    titulo: 'Fornecedores e gastos', um: 'fornecedor', sub: () => S.config.orcamento ? 'orçamento da festa: ' + brl(num(S.config.orcamento)) : 'quem foi contratado, quanto custa e o que falta pagar',
    campos: [
      { k: 'categoria', l: 'Categoria', t: 'sel', o: ['local', 'salgados', 'bolo', 'docinhos', 'bebidas', 'decoração', 'balões', 'lembrancinhas', 'fotografia', 'recreação', 'brinquedos', 'convites', 'roupa', 'descartáveis', 'outros'] },
      { k: 'nome', l: 'Fornecedor / item', req: 1 },
      { k: 'contato', l: 'Contato', ph: 'telefone ou @' },
      { k: 'valor', l: 'Valor total', t: 'money' },
      { k: 'pago', l: 'Já pago', t: 'money' },
      { k: 'vencimento', l: 'Próximo pagamento', t: 'date' },
      { k: 'status', l: 'Situação', t: 'sel', o: ['orçando', 'fechado', 'pago'] },
      { k: 'obs', l: 'Observações', t: 'area', tudo: 1, ph: 'o que está incluso, horário de entrega…' },
    ],
    cols: [['categoria', 'Categoria'], ['nome', 'Fornecedor / item'], ['contato', 'Contato'], ['valor', 'Valor'], ['pago', 'Pago'], ['falta', 'Falta'], ['vencimento', 'Próx. pagamento'], ['status', 'Situação'], ['obs', 'Observações']],
    novo: () => ({ categoria: 'outros', nome: '', contato: '', valor: '', pago: '', vencimento: '', status: 'orçando', obs: '' }),
    filtros: ['status', 'categoria'], data: 'vencimento', busca: ['nome', 'categoria', 'contato', 'obs'],
    ordens: { 'categoria': (a, b) => low(a.categoria).localeCompare(low(b.categoria)), 'maior valor': (a, b) => num(b.valor) - num(a.valor), 'próximo pagamento': (a, b) => (a.vencimento || '9999').localeCompare(b.vencimento || '9999') },
    cards: L => { const f = L.filter(x => x.status !== 'orçando'), tot = f.reduce((a, x) => a + num(x.valor), 0), pg = L.reduce((a, x) => a + num(x.pago), 0);
      return [[brl(tot), 'fechado'], [brl(pg), 'já pago'], [brl(Math.max(0, tot - pg)), 'falta pagar'], [S.config.orcamento ? brl(num(S.config.orcamento) - tot) : '—', 'sobra do orçamento']]; },
    cel: { falta: x => { const f = num(x.valor) - num(x.pago); return f > 0 ? brl(f) : '<span class="pill verde">quitado</span>'; } },
    exportar: ['categoria', 'nome', 'contato', 'valor', 'pago', 'vencimento', 'status', 'obs'],
  },
  cronograma: {
    titulo: 'Cronograma do dia', um: 'momento', sub: () => S.config.data ? 'o passo a passo de ' + dataLonga(S.config.data) : 'o passo a passo do dia da festa',
    campos: [{ k: 'hora', l: 'Horário', t: 'time' }, { k: 'oque', l: 'O quê', req: 1 }, { k: 'quem', l: 'Quem cuida', lista: 1 }, { k: 'obs', l: 'Observações', t: 'area', tudo: 1 }],
    cols: [['hora', 'Horário'], ['oque', 'O quê'], ['quem', 'Quem cuida'], ['obs', 'Observações']],
    novo: () => ({ hora: '', oque: '', quem: '', obs: '' }),
    filtros: [], busca: ['oque', 'quem', 'obs'],
    ordens: { 'horário': (a, b) => (a.hora || '99').localeCompare(b.hora || '99'), 'minha ordem': () => 0 },
    cards: null, exportar: ['hora', 'oque', 'quem', 'obs'],
  },
  ideias: {
    titulo: 'Ideias e referências', um: 'ideia', sub: () => 'decoração, lembrancinhas, roupa, brincadeiras…',
    campos: [{ k: 'tipo', l: 'Sobre', t: 'sel', o: ['decoração', 'bolo e doces', 'lembrancinhas', 'roupa', 'brincadeiras', 'fotos', 'outros'] }, { k: 'link', l: 'Link (opcional)', t: 'link', ph: 'https://…' }, { k: 'texto', l: 'Ideia', t: 'area', req: 1, tudo: 1 }],
    cols: [['tipo', 'Sobre'], ['texto', 'Ideia'], ['link', 'Link']],
    novo: () => ({ tipo: 'decoração', texto: '', link: '' }),
    filtros: ['tipo'], busca: ['tipo', 'texto', 'link'],
    ordens: { 'mais recentes': (a, b) => (b._t || 0) - (a._t || 0), 'sobre': (a, b) => low(a.tipo).localeCompare(low(b.tipo)) },
    cards: null, exportar: ['tipo', 'texto', 'link'],
  },
};
const F = {}; // filtros de cada página
const filtroVazio = m => ({ q: '', de: '', ate: '', sel: {}, ord: Object.keys(M[m].ordens)[0] });

/* ---------- menu ---------- */
const PZ_TIT = { inicio: 'Lista de presentes', presentes: 'Presentes da lista', movimentacoes: 'Quem deu o quê', presencas: 'Confirmações pelo site', evento: 'Evento e link da lista', aparencia: 'Aparência da lista' };
const PZ_SUB = { inicio: 'o resumo do que já chegou', presentes: 'o que aparece pros convidados escolherem', movimentacoes: 'presentes escolhidos e pix recebidos', presencas: 'quem respondeu pelo link da lista', evento: 'link, data, local e pix', aparencia: 'cores e fontes do site dos convidados' };
const NAV = [
  [null, [['inicio', 'Início', IC.inicio]]],
  ['a festa', [['convidados', 'Convidados', IC.convidados], ['tarefas', 'Tarefas', IC.tarefas], ['fornecedores', 'Fornecedores e gastos', IC.fornecedores], ['comidas', 'Comidas e bebidas', IC.comidas], ['cronograma', 'Cronograma do dia', IC.cronograma], ['ideias', 'Ideias e referências', IC.ideias]]],
  ['lista de presentes', [['presentes', 'Resumo', IC.resumo], ['presentes/presentes', 'Presentes', IC.presentes], ['presentes/movimentacoes', 'Quem deu o quê', IC.movimentacoes], ['presentes/presencas', 'Confirmações', IC.presencas], ['presentes/evento', 'Evento e link', IC.evento], ['presentes/aparencia', 'Aparência da lista', IC.aparencia]]],
  ['sistema', [['ajustes', 'Ajustes', IC.ajustes], ['@baixar', 'Baixar cópia de segurança', IC.baixar]]],
];
let rota = 'inicio', pendPix = 0;
const lerRota = () => { const h = (location.hash || '#inicio').slice(1); return h || 'inicio'; };

function moldura() {
  const nomeU = (sess.user.email || '').split('@')[0].replace(/[._-]+/g, ' ');
  document.getElementById('raiz').innerHTML = `<div class="app">
  <aside class="side" id="side">
   <div class="marca"><div class="av" id="mAv"></div><div style="min-width:0"><b id="mTit"></b><small><span class="pontos"><i></i><i></i><i></i><i></i></span><span id="mSub"></span></small></div></div>
   <nav class="nav" id="nav"></nav>
   <div class="salvo" id="salvo"></div>
  </aside>
  <div class="conteudo">
   <div class="topo"><div style="display:flex;gap:10px;align-items:flex-start"><button class="ic-btn menu-m" id="abrirMenu" aria-label="menu">${IC.menu}</button><div><h1 id="titulo"></h1><p class="sub" id="subt"></p></div></div>
    <div class="ferr"><button class="ic-btn" data-a="recarregar" title="atualizar">${IC.recarregar}</button>
     <div class="usuario"><span class="ini">${esc(nomeU.split(' ').map(p => p[0] || '').join('').slice(0, 2).toUpperCase() || '?')}</span><b>${esc(nomeU)}</b><span>· organização</span></div>
     <button class="ic-btn" data-a="cores" title="cores da festa">${IC.aparencia}</button><a class="ic-btn" href="#ajustes" title="ajustes">${IC.ajustes}</a><button class="ic-btn" data-a="sair" title="sair">${IC.sair}</button></div></div>
   ${semTabela ? '<div class="aviso">Falta um passo no Supabase: rode o arquivo <b>supabase/festa.sql</b> no SQL Editor. Até lá, o que você digitar fica só neste navegador.</div>' : ''}
   <main id="main"></main>
  </div></div>`;
}
function pintarNav() {
  const base = rota.startsWith('presentes') ? (rota === 'presentes' || rota === 'presentes/inicio' ? 'presentes' : rota) : rota.split('/')[0];
  document.getElementById('nav').innerHTML = NAV.map(([g, itens]) => (g ? `<div class="grupo">${g}</div>` : '') + itens.map(([k, t, ic]) =>
    `<a href="${k.startsWith('@') ? '#' : '#' + k}" ${k.startsWith('@') ? `data-a="${k.slice(1)}"` : ''} class="${k === base ? 'on' : ''}">${ic}<span>${t}</span>${k === 'presentes/movimentacoes' && pendPix ? `<span class="nb">${pendPix}</span>` : ''}</a>`).join('')).join('');
  document.getElementById('mTit').textContent = titulo();
  document.getElementById('mAv').innerHTML = avatar();
  document.getElementById('mSub').textContent = [S.config.idade, S.config.data ? dataBR(S.config.data) : ''].filter(Boolean).join(' · ');
}
function pintarSalvo() {
  const e = document.getElementById('salvo'); if (!e) return;
  e.className = 'salvo' + (estado === 'pend' ? ' pend' : estado === 'erro' ? ' erro' : '');
  e.innerHTML = `<i></i>${estado === 'pend' ? 'salvando…' : estado === 'erro' ? (semTabela ? 'salvo só neste navegador' : 'não consegui salvar · confira a internet') : 'tudo salvo na conta'}`;
}
function cabecalho(t, s) { document.getElementById('titulo').textContent = t; document.getElementById('subt').textContent = s || ''; document.title = t + ' · ' + titulo(); }

/* ---------- páginas ---------- */
function render() {
  if (!sess) return;
  rota = lerRota();
  document.body.classList.remove('menu-aberto');
  pintarNav();
  const main = document.getElementById('main'), raiz = rota.split('/')[0];
  if (M[raiz]) return paginaTabela(raiz, main);
  if (raiz === 'presentes') {
    const sub = rota.split('/')[1] || 'inicio';
    cabecalho(PZ_TIT[sub] || 'Lista de presentes', PZ_SUB[sub]);
    main.innerHTML = '<div class="stats" id="stats"></div><div class="pz" id="pz"></div>';
    PZ.montar(document.getElementById('pz'), {
      casal: nomeFesta().replace(/^./, c => c.toUpperCase()), data: S.config.data, foto: safeUrl(S.config.foto),
      filtro: l => (S.listas || []).includes(l.id) || l.tipo === 'aniversário' || l.tipo === 'chá de bebê' || l.tipo === 'batizado',
      aoCriar: id => { S.listas = [...(S.listas || []), id]; salvar(); sincronizarListas(id); },
    });
    return;
  }
  if (raiz === 'comidas') return paginaComidas(main);
  if (raiz === 'ajustes') return paginaAjustes(main);
  return paginaInicio(main);
}

function paginaInicio(main) {
  cabecalho('Início', 'olá! aqui está o resumo da festa.');
  const d = diasAte(S.config.data), C = S.convidados, T = S.tarefas;
  const conf = C.filter(c => c.status === 'confirmado').reduce((a, c) => a + pessoas(c), 0);
  const fech = S.fornecedores.filter(x => x.status !== 'orçando').reduce((a, x) => a + num(x.valor), 0), pago = S.fornecedores.reduce((a, x) => a + num(x.pago), 0);
  const prox = T.filter(t => t.status !== 'feito').sort((a, b) => (a.prazo || '9999').localeCompare(b.prazo || '9999')).slice(0, 6);
  const pagar = S.fornecedores.filter(x => num(x.valor) - num(x.pago) > 0 && x.status !== 'orçando').sort((a, b) => (a.vencimento || '9999').localeCompare(b.vencimento || '9999')).slice(0, 6);
  const quando = [S.config.data ? dataLonga(S.config.data) : 'data a definir', S.config.hora, S.config.local].filter(Boolean).join(' · ');
  main.innerHTML = `
   <div class="festa"><div class="av">${avatar()}</div><div><h2>${esc(nomeFesta().replace(/^./, c => c.toUpperCase()))}</h2><p>${esc(quando)}</p>${!S.config.data || !S.config.foto && S.config.nome !== 'Theo' ? `<a class="btn peq claro" style="margin-top:10px" href="#ajustes">${!S.config.data && !S.config.foto ? 'preencher data, local e foto' : !S.config.data ? 'preencher data e local' : 'adicionar foto'}</a>` : ''}</div>
    ${d !== null ? `<div class="falta"><b>${d > 0 ? d : d === 0 ? 'hoje!' : '✓'}</b><span>${d > 1 ? 'dias pra festa' : d === 1 ? 'dia pra festa' : d === 0 ? 'é a festa' : 'a festa já foi'}</span></div>` : ''}</div>
   <div class="stats">
    <div class="stat"><b>${C.reduce((a, c) => a + pessoas(c), 0)}</b><span>pessoas na lista</span></div>
    <div class="stat"><b>${conf}</b><span>confirmadas</span></div>
    <div class="stat"><b>${T.filter(t => t.status !== 'feito').length}</b><span>tarefas pendentes</span></div>
    <div class="stat"><b>${brl(pago)}</b><span>pago de ${brl(fech)}</span></div>
   </div>
   ${blocoNotas()}
   <div class="duas">
    <div class="card"><div class="card-top"><h2>Próximas tarefas</h2><a href="#tarefas">ver todas</a></div>
     ${prox.length ? `<table class="mini"><tbody>${prox.map(t => `<tr><td>${esc(t.tarefa)}${t.responsavel ? `<span class="sub" style="display:block;font-size:12px;color:var(--muted)">${esc(t.responsavel)}</span>` : ''}</td><td>${t.prazo ? `<span class="pill ${diasAte(t.prazo) < 0 ? 'vermelho' : ''}">${dataBR(t.prazo)}</span> ` : ''}<button class="pill ${COR[t.status]}" data-ciclo="tarefas" data-id="${t.id}">${t.status}</button></td></tr>`).join('')}</tbody></table>` : '<p class="nota">nada pendente por aqui ✓</p>'}</div>
    <div class="card"><div class="card-top"><h2>Pagamentos em aberto</h2><a href="#fornecedores">ver todos</a></div>
     ${pagar.length ? `<table class="mini"><tbody>${pagar.map(x => `<tr><td>${esc(x.nome)}<span style="display:block;font-size:12px;color:var(--muted)">${esc(x.categoria)}${x.vencimento ? ' · ' + dataBR(x.vencimento) : ''}</span></td><td class="num"><b>${brl(num(x.valor) - num(x.pago))}</b></td></tr>`).join('')}</tbody></table>` : '<p class="nota">nenhum pagamento em aberto.</p>'}</div>
   </div>
   <div class="duas">
    <div class="card"><div class="card-top"><h2>Lista de presentes</h2><a href="#presentes">abrir</a></div><p class="nota">cadastre os presentes, mande o link pros convidados e acompanhe quem escolheu o quê e os pix que chegaram.</p></div>
    <div class="card"><div class="card-top"><h2>Comidas e bebidas</h2><a href="#comidas">calcular</a></div><p class="nota">quantidade de salgados, doces, bolo e bebidas a partir do número de adultos e crianças.</p></div>
   </div>`;
}

/* ----- anotações (bloco de notas do início, igual ao dos sistemas de casamento) ----- */
const NOTA_TAGS = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', DEL: 's', BR: 'br', DIV: 'div', P: 'div', UL: 'ul', OL: 'ol', LI: 'li' };
function limparHtml(h) {
  const t = document.createElement('template'); t.innerHTML = String(h || '');
  const fora = n => { let o = ''; n.childNodes.forEach(c => {
    if (c.nodeType === 3) { o += esc(c.nodeValue); return; } if (c.nodeType !== 1) return;
    const tg = NOTA_TAGS[c.tagName], st = (c.getAttribute('style') || '').toLowerCase(); let dentro = fora(c);
    if (!tg && c.tagName === 'SPAN') { if (/font-weight:\s*(bold|[6-9]00)/.test(st)) dentro = '<b>' + dentro + '</b>'; if (/italic/.test(st)) dentro = '<i>' + dentro + '</i>'; if (/underline/.test(st)) dentro = '<u>' + dentro + '</u>'; if (/line-through/.test(st)) dentro = '<s>' + dentro + '</s>'; o += dentro; return; }
    if (!tg) { o += dentro; return; }
    o += tg === 'br' ? '<br>' : `<${tg}>${dentro}</${tg}>`; }); return o; };
  return fora(t.content);
}
const quandoNota = v => { if (!v) return ''; const d = new Date(v); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' · ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
function blocoNotas() {
  const N = S.notas || [];
  return `<div class="card notas-card"><div class="card-top"><div><h2>Anotações</h2><p class="nota" style="margin-top:2px">pra lembrar de qualquer coisa. dá pra usar <b>negrito</b>, <i>itálico</i>, <u>sublinhado</u> e <s>tachado</s>.</p></div><button class="btn peq" data-nota-nova>${IC.mais} nova anotação</button></div>
   ${N.length ? `<div class="notas">${N.map(n => `<div class="anot" data-nid="${n.id}"><div class="nb">
     <button class="f" data-fmt="bold" title="negrito (Ctrl+B)"><b>B</b></button><button class="f" data-fmt="italic" title="itálico (Ctrl+I)"><i>I</i></button><button class="f" data-fmt="underline" title="sublinhado (Ctrl+U)"><u>U</u></button><button class="f" data-fmt="strikeThrough" title="tachado"><s>S</s></button>
     <span class="q">${esc(quandoNota(n.em))}</span><button class="x" data-nota-del="${n.id}">excluir</button></div>
     <div class="tx" contenteditable="true" spellcheck="true" data-nota="${n.id}" data-ph="escreva aqui…">${limparHtml(n.html)}</div></div>`).join('')}</div>` : '<p class="nota">nenhuma anotação ainda. clique em “nova anotação”.</p>'}</div>`;
}
function marcarFormatos() {
  const sel = window.getSelection(), n = sel && sel.anchorNode, tx = n && (n.nodeType === 1 ? n : n.parentElement)?.closest?.('.anot .tx');
  document.querySelectorAll('.anot .nb .f').forEach(b => { let on = false; if (tx && b.closest('.anot') === tx.closest('.anot')) { try { on = document.queryCommandState(b.dataset.fmt); } catch (x) {} } b.classList.toggle('on', !!on); });
}
document.addEventListener('selectionchange', () => { if (document.querySelector('.anot')) marcarFormatos(); });
document.addEventListener('mousedown', e => { if (e.target.closest('.anot .nb .f')) e.preventDefault(); });
document.addEventListener('paste', e => { const tx = e.target.closest && e.target.closest('.anot .tx'); if (!tx) return; e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); });
document.addEventListener('input', e => { const tx = e.target.closest && e.target.closest('.anot .tx'); if (!tx) return; const n = (S.notas || []).find(x => x.id === tx.dataset.nota); if (!n) return; n.html = limparHtml(tx.innerHTML); n.em = new Date().toISOString(); salvar(); }, true);
function cliqueNotas(e) {
  const f = e.target.closest('.anot .nb .f');
  if (f) { const tx = f.closest('.anot').querySelector('.tx');
    if (document.activeElement !== tx) { tx.focus(); const r = document.createRange(); r.selectNodeContents(tx); r.collapse(false); const s2 = getSelection(); s2.removeAllRanges(); s2.addRange(r); }
    document.execCommand(f.dataset.fmt, false, null); tx.dispatchEvent(new Event('input', { bubbles: true })); marcarFormatos(); return true; }
  if (e.target.closest('[data-nota-nova]')) { S.notas = S.notas || []; const id = uid(); S.notas.unshift({ id, html: '', em: new Date().toISOString() }); salvar(); render(); document.querySelector(`[data-nota="${id}"]`)?.focus(); return true; }
  const d = e.target.closest('[data-nota-del]');
  if (d) { const id = d.dataset.notaDel, n = (S.notas || []).find(x => x.id === id);
    if (n && n.html && !conf2(d)) return true;
    S.notas = (S.notas || []).filter(x => x.id !== id); salvar(); render(); return true; }
  return false;
}

/* ----- páginas de tabela (convidados, tarefas, fornecedores, cronograma, ideias) ----- */
function valoresDe(m, k) {
  const c = M[m].campos.find(x => x.k === k);
  if (c && c.o) return c.o;
  return [...new Set(S[m].map(r => r[k]).filter(Boolean))].sort((a, b) => low(a).localeCompare(low(b)));
}
function filtrar(m) {
  const f = F[m], md = M[m];
  let L = S[m].filter(r => {
    if (f.q && !md.busca.some(k => low(r[k]).includes(low(f.q)))) return false;
    for (const k in f.sel) if (f.sel[k] && r[k] !== f.sel[k]) return false;
    if (md.data && f.de && (!r[md.data] || r[md.data] < f.de)) return false;
    if (md.data && f.ate && (!r[md.data] || r[md.data] > f.ate)) return false;
    return true;
  });
  const o = md.ordens[f.ord]; if (o) L = [...L].sort(o);
  return L;
}
function celula(m, r, k) {
  const md = M[m], c = md.campos.find(x => x.k === k);
  if (md.cel && md.cel[k]) return md.cel[k](r);
  const v = r[k];
  if (k === 'status' || k === 'convite') return `<button class="pill ${COR[v] || ''}" data-ciclo="${m}" data-k="${k}" data-id="${r.id}" title="clique pra mudar">${esc(v || '—')}</button>`;
  if (!c) return esc(v);
  if (c.t === 'money') return v !== '' && v != null ? brl(num(v)) : '<span class="nota">—</span>';
  if (c.t === 'date') return v ? `${dataBR(v)}${k === 'prazo' && r.status !== 'feito' && diasAte(v) < 0 ? '<span class="quando" style="color:var(--vermelho-t)">atrasada</span>' : ''}` : '<span class="nota">—</span>';
  if (c.t === 'area') return v ? `<span class="corte">${esc(v)}</span>` : '';
  if (c.t === 'link') return /^https?:\/\//i.test(v || '') ? `<a class="lk" href="${esc(v)}" target="_blank" rel="noopener">abrir</a>` : esc(v);
  return esc(v);
}
function paginaTabela(m, main) {
  const md = M[m]; if (!F[m]) F[m] = filtroVazio(m);
  const f = F[m];
  cabecalho(md.titulo, md.sub());
  const nomeF = { status: m === 'convidados' ? 'Presença' : 'Situação', grupo: 'Grupo', convite: 'Convite', categoria: 'Categoria', responsavel: 'Quem cuida', tipo: 'Sobre' };
  main.innerHTML = `
   ${md.cards ? `<div class="stats">${md.cards(S[m]).map(([v, l]) => `<div class="stat"><b>${v}</b><span>${esc(l)}</span></div>`).join('')}</div>` : ''}
   <div class="acoes-top"><button class="btn" data-a="novo" data-m="${m}">${IC.mais} Novo registro</button>
    <label class="busca">${IC.busca}<input id="q" placeholder="Buscar…" value="${esc(f.q)}"></label></div>
   <div class="filtros-box">
    ${md.data ? `<label>${md.data === 'prazo' ? 'Prazo de' : 'Pagamento de'}<input type="date" data-f="de" value="${esc(f.de)}"></label><label>até<input type="date" data-f="ate" value="${esc(f.ate)}"></label>` : ''}
    ${md.filtros.map(k => `<label>${nomeF[k] || k}<select data-sel="${k}"><option value="">Todos</option>${opts(valoresDe(m, k), f.sel[k] || '')}</select></label>`).join('')}
    <label>Ordenar<select data-f="ord">${opts(Object.keys(md.ordens), f.ord)}</select></label>
    <button class="btn claro" data-a="limpar" data-m="${m}" style="height:40px">Limpar filtros</button>
   </div>
   <div class="export" id="exp"></div>
   <div class="tabela" id="tab"></div>`;
  tabela(m);
}
function tabela(m) {
  const md = M[m], L = filtrar(m);
  document.getElementById('exp').innerHTML = `<button class="btn" data-a="csv" data-m="${m}" data-tudo="">Exportar filtrado (${L.length})</button><button class="btn branco" data-a="csv" data-m="${m}" data-tudo="1">Exportar tudo</button><span class="cont">${L.length} de ${S[m].length} registro(s)</span>`;
  document.getElementById('tab').innerHTML = `<table><thead><tr>${md.cols.map(([, l]) => `<th>${l}</th>`).join('')}<th></th></tr></thead><tbody>
   ${L.map(r => `<tr>${md.cols.map(([k], i) => `<td class="${i === (m === 'tarefas' || m === 'cronograma' ? 1 : 0) ? 'forte' : ''} ${['valor', 'pago', 'falta', 'hora'].includes(k) ? 'num' : ''}">${celula(m, r, k)}</td>`).join('')}
    <td class="acts"><div class="col"><button class="btn peq claro" data-a="editar" data-m="${m}" data-id="${r.id}">Editar</button><button class="btn peq perigo" data-a="excluir" data-m="${m}" data-id="${r.id}">Excluir</button></div></td></tr>`).join('')}
   </tbody></table>${L.length ? '' : `<div class="vazio">${S[m].length ? 'nada com esses filtros.' : `nenhum registro ainda. clique em “Novo registro” pra começar.`}</div>`}`;
}
function formRegistro(m, id) {
  const md = M[m], r = id ? S[m].find(x => x.id === id) : md.novo();
  if (!r) return;
  const campo = c => {
    const v = r[c.k] ?? '', cls = `f ${c.tudo ? 'tudo' : ''}`, rq = c.req ? 'required' : '';
    if (c.t === 'sel') return `<label class="${cls}">${c.l}<select name="${c.k}">${opts(c.o, v)}</select></label>`;
    if (c.t === 'area') return `<label class="${cls}">${c.l}<textarea name="${c.k}" placeholder="${esc(c.ph || '')}" ${rq}>${esc(v)}</textarea></label>`;
    const tp = { num: 'number', date: 'date', time: 'time', link: 'url' }[c.t] || 'text';
    const val = c.t === 'money' && v !== '' ? String(v).replace('.', ',') : v;
    return `<label class="${cls}">${c.l}<input name="${c.k}" type="${tp}" value="${esc(val)}" placeholder="${esc(c.ph || (c.t === 'money' ? '0,00' : ''))}" ${c.t === 'money' ? 'inputmode="decimal"' : ''} ${c.t === 'num' ? 'min="0" inputmode="numeric"' : ''} ${c.lista ? `list="dl-${c.k}"` : ''} ${rq}>${c.lista ? `<datalist id="dl-${c.k}">${opts(nomesUsados(), '')}</datalist>` : ''}</label>`;
  };
  modal(`<h3>${id ? 'Editar' : 'Novo'} ${md.um}</h3><form id="freg" class="form" style="margin-top:16px">${md.campos.map(campo).join('')}
    <div class="macts tudo"><button type="button" class="btn claro" data-fechar>Cancelar</button><button class="btn" type="submit">Salvar</button></div></form>`, {
    largura: 600,
    onOpen: (box, fechar) => {
      const f = box.querySelector('#freg'); f.querySelector('input,textarea')?.focus();
      f.onsubmit = e => {
        e.preventDefault();
        const d = {};
        md.campos.forEach(c => { const v = f[c.k].value; d[c.k] = c.t === 'num' ? Math.max(0, parseInt(v) || 0) : c.t === 'money' ? (v.trim() ? num(v) : '') : v.trim(); });
        if (d.link && !/^https?:\/\//i.test(d.link)) d.link = 'https://' + d.link;
        if (id) Object.assign(r, d); else S[m].push({ id: uid(), _t: Date.now(), ...d });
        salvar(); fechar(); toast(id ? 'registro atualizado' : 'registro adicionado'); render();
      };
    },
  });
}
const nomesUsados = () => [...new Set([...S.tarefas.map(t => t.responsavel), ...S.cronograma.map(c => c.quem)].filter(Boolean))];
function csv(m, tudo) {
  const md = M[m], L = tudo ? S[m] : filtrar(m), campos = md.exportar;
  const rot = k => (md.campos.find(c => c.k === k) || {}).l || k;
  const q = v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const val = (r, k) => { const c = md.campos.find(x => x.k === k) || {}; const v = r[k]; return c.t === 'date' ? dataBR(v) : c.t === 'money' && v !== '' ? String(v).replace('.', ',') : v; };
  const txt = '﻿' + [campos.map(rot).join(';'), ...L.map(r => campos.map(k => q(val(r, k))).join(';'))].join('\r\n');
  baixar(`${slugArq(md.titulo)}-${new Date().toISOString().slice(0, 10)}.csv`, txt, 'text/csv;charset=utf-8');
  toast('planilha baixada · abre no Excel ou no Google Planilhas');
}

/* ----- comidas e bebidas ----- */
function baseComidas() {
  const C = S.convidados, b = S.cardapioBase;
  if (b === 'manual') return { adultos: num(S.cardapioManual.adultos), criancas: num(S.cardapioManual.criancas) };
  const L = b === 'confirmados' ? C.filter(c => c.status === 'confirmado') : C.filter(c => c.status !== 'não vai');
  return { adultos: L.reduce((a, c) => a + num(c.adultos), 0), criancas: L.reduce((a, c) => a + num(c.criancas), 0) };
}
const totalItem = (it, q) => { const t = q.adultos * num(it.adulto) + q.criancas * num(it.crianca); return it.unidade === 'un' ? Math.ceil(t) : Math.ceil(t * 10) / 10; };
const fmtQ = (v, u) => (u === 'un' ? String(v) : String(v).replace('.', ',')) + ' ' + u;
function paginaComidas(main) {
  cabecalho('Comidas e bebidas', 'quanto comprar, a partir do número de convidados');
  const q = baseComidas(), feitos = S.cardapio.filter(i => i.comprado).length;
  main.innerHTML = `
   <div class="card"><h2>Calcular para</h2><p class="desc">use os convidados da lista ou escreva um número.</p>
    <div class="base">${[['todos', 'todos da lista (menos quem não vai)'], ['confirmados', 'só confirmados'], ['manual', 'número manual']].map(([k, t]) => `<button data-base="${k}" class="${S.cardapioBase === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div class="qtds">${S.cardapioBase === 'manual'
      ? `<label class="f">adultos<input type="number" min="0" data-man="adultos" value="${esc(S.cardapioManual.adultos)}"></label><label class="f">crianças<input type="number" min="0" data-man="criancas" value="${esc(S.cardapioManual.criancas)}"></label>`
      : `<div class="stat" style="min-width:150px"><b>${q.adultos}</b><span>adultos</span></div><div class="stat" style="min-width:150px"><b>${q.criancas}</b><span>crianças</span></div>`}</div>
   </div>
   <div class="export"><button class="btn" data-a="novo-item">${IC.mais} Novo item</button><span class="cont">${feitos} de ${S.cardapio.length} comprado(s) · as quantidades por pessoa são só uma referência, ajuste como preferir</span></div>
   <div class="tabela"><table><thead><tr><th>Item</th><th>Por adulto</th><th>Por criança</th><th>Unidade</th><th>Total</th><th>Comprado</th><th>Observações</th><th></th></tr></thead><tbody>
    ${S.cardapio.map(it => `<tr>
     <td><input class="cel" data-it="${it.id}" data-k="item" value="${esc(it.item)}" style="min-width:140px"></td>
     <td><input class="cel n" data-it="${it.id}" data-k="adulto" inputmode="decimal" value="${esc(String(it.adulto).replace('.', ','))}"></td>
     <td><input class="cel n" data-it="${it.id}" data-k="crianca" inputmode="decimal" value="${esc(String(it.crianca).replace('.', ','))}"></td>
     <td><select class="cel u" data-it="${it.id}" data-k="unidade" style="width:86px">${opts(['un', 'kg', 'L', 'pct'], it.unidade)}</select></td>
     <td><span class="total" id="t-${it.id}">${fmtQ(totalItem(it, q), it.unidade)}</span></td>
     <td><input type="checkbox" data-it="${it.id}" data-k="comprado" ${it.comprado ? 'checked' : ''} aria-label="comprado"></td>
     <td><input class="cel" data-it="${it.id}" data-k="obs" value="${esc(it.obs)}" placeholder="—" style="min-width:160px"></td>
     <td class="acts"><button class="btn peq perigo" data-a="del-item" data-id="${it.id}">Excluir</button></td></tr>`).join('')}
   </tbody></table>${S.cardapio.length ? '' : '<div class="vazio">nenhum item.</div>'}</div>`;
}

/* ----- ajustes ----- */
function paginaAjustes(main) {
  cabecalho('Ajustes', 'dados da festa, cópia de segurança e conta');
  const c = S.config;
  main.innerHTML = `
   <form class="card" id="fcfg"><h2>A festa</h2><p class="desc">aparece no menu, no início e nos arquivos exportados.</p>
    <div class="form">
     <label class="f">nome do aniversariante<input name="nome" value="${esc(c.nome)}"></label>
     <label class="f">aparece como<select name="artigo">${[['do', 'festa do (menino)'], ['da', 'festa da (menina)'], ['de', 'festa de']].map(([v, t]) => `<option value="${v}" ${artigo() === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
     <label class="f">idade<input name="idade" value="${esc(c.idade)}" placeholder="1 aninho"></label>
     <label class="f">data<input type="date" name="data" value="${esc(c.data)}"></label>
     <label class="f">horário<input name="hora" value="${esc(c.hora)}" placeholder="16h"></label>
     <label class="f">local<input name="local" value="${esc(c.local)}" placeholder="salão de festas, casa…"></label>
     <label class="f">endereço<input name="endereco" value="${esc(c.endereco)}"></label>
     <label class="f">orçamento total<input name="orcamento" inputmode="decimal" value="${esc(c.orcamento !== '' ? String(c.orcamento).replace('.', ',') : '')}" placeholder="0,00"></label>
    </div>
    ${blocoFoto()}
    <div class="macts"><button class="btn" type="submit">Salvar</button></div>
    <p class="nota">a data, o horário e o local da <b>lista de presentes</b> ficam em “Evento e link”, porque é o que os convidados veem.</p>
   </form>
   <div class="card"><h2>Cores da festa</h2><p class="desc">muda as cores deste painel e do site da lista de presentes dos convidados. cada conta tem a sua.</p>
    ${gradePaletas()}</div>
   <div class="duas">
    <div class="card"><h2>Cópia de segurança</h2><p class="desc">tudo já fica salvo na conta. a cópia é só pra guardar por garantia.</p>
     <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-a="baixar">${IC.baixar} Baixar cópia</button><label class="btn claro" style="cursor:pointer">Restaurar de arquivo<input type="file" id="imp" accept=".json,application/json" hidden></label></div></div>
    <div class="card"><h2>Conta</h2><p class="desc">${esc(sess.user.email)}</p>
     <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn claro" data-a="senha">Trocar senha</button><button class="btn claro" data-a="sair">Sair</button></div></div>
   </div>
   <div class="card"><h2>Recomeçar</h2><p class="desc">apaga convidados, tarefas, fornecedores e o resto do planejamento (a lista de presentes não é apagada).</p><button class="btn perigo" data-a="zerar">Apagar planejamento</button></div>`;
}
function blocoFoto() {
  return `<div class="fotoprev" style="margin-top:14px"><div class="f0 redonda">${avatar()}</div><div>
   <label class="btn claro peq" style="cursor:pointer">${IC.foto} ${S.config.foto ? 'trocar foto' : 'enviar foto'}<input type="file" accept="image/*" id="fotoArq" hidden></label>
   ${S.config.foto ? ' <button type="button" class="btn peq perigo" data-a="tirar-foto">tirar</button>' : ''}
   <p class="nota" style="margin-top:6px">foto do aniversariante: aparece no menu e no início. sem foto, aparece a inicial do nome.</p></div></div>`;
}
function gradePaletas(atual = S.config.paleta || PALETA_PADRAO) {
  return `<div class="paletas-s" role="radiogroup" aria-label="paleta de cores">${PALETAS_SISTEMA.map(p => `<button type="button" class="paleta-s ${p.id === atual ? 'on' : ''}" data-paleta="${p.id}">
   <span class="bolas-s"><i style="background:${p.ink}"></i>${p.c.map(c => `<i style="background:${c}"></i>`).join('')}</span>${esc(p.nome)}</button>`).join('')}</div>`;
}
function escolherPaleta(id) {
  S.config.paleta = acharPaleta(id).id; salvar(); pintarPaleta();
  document.querySelectorAll('[data-paleta]').forEach(b => b.classList.toggle('on', b.dataset.paleta === S.config.paleta));
  clearTimeout(escolherPaleta.t); escolherPaleta.t = setTimeout(sincronizarListas, 600);
}
// a lista de presentes dos convidados acompanha a paleta da festa (as fontes ficam como estão)
const daFesta = l => (S.listas || []).includes(l.id) || ['aniversário', 'chá de bebê', 'batizado'].includes(l.tipo);
async function sincronizarListas(soId) {
  if (!sess) return;
  let q = sb.from('listas').select('id,tipo,tema').eq('owner', sess.user.id);
  if (soId) q = q.eq('id', soId);
  const { data, error } = await q; if (error) { console.error(error); return; }
  const cores = corLista(S.config.paleta || PALETA_PADRAO);
  for (const l of (data || []).filter(l => soId || daFesta(l))) {
    const { error: e2 } = await sb.from('listas').update({ tema: { ...normalizar(l.tema), ...cores } }).eq('id', l.id);
    if (e2) console.error(e2);
  }
  PZ.reiniciar();
  if (lerRota().startsWith('presentes')) render();
}
async function trocarFoto(arq, onde) {
  if (!arq) return;
  const prev = onde && onde.querySelector('.f0'); if (prev) prev.innerHTML = '<span class="nota">enviando…</span>';
  try { S.config.foto = await PZ.enviarFoto(arq); salvar(); toast('foto atualizada'); }
  catch (x) { toast(msgErro(x)); }
  if (prev) prev.innerHTML = avatar();
  if (document.getElementById('mAv')) pintarNav();
}
// janela que aparece no primeiro acesso de cada conta (e no botão de cores do topo)
function boasVindas(soCores) {
  const c = S.config, antes = c.paleta;
  modal(soCores ? `<h3>Cores da festa</h3><p class="nota" style="margin:6px 0 16px">vale pro sistema e pro site da lista de presentes. fica salvo na sua conta.</p>${gradePaletas()}
    <div class="macts"><button class="btn" data-fechar>pronto</button></div>`
  : `<h3>Vamos personalizar a festa</h3><p class="nota" style="margin:6px 0 16px">dá pra mudar tudo depois, em Ajustes.</p>
   <form id="fbv" class="form">
    <label class="f">nome do aniversariante<input name="nome" value="${esc(c.nome)}" placeholder="ex.: Sofia" required></label>
    <label class="f">aparece como<select name="artigo">${[['da', 'festa da (menina)'], ['do', 'festa do (menino)'], ['de', 'festa de']].map(([v, t]) => `<option value="${v}" ${(c.artigo || (c.nome === 'Theo' ? 'do' : 'da')) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="f">idade<input name="idade" value="${esc(c.idade)}" placeholder="1 aninho"></label>
    <label class="f">data da festa<input type="date" name="data" value="${esc(c.data)}"></label>
    <div class="tudo">${blocoFoto()}</div>
    <div class="tudo"><p class="rot">cores da festa (sistema e lista de presentes)</p>${gradePaletas(c.paleta || PALETA_PADRAO)}</div>
    <div class="macts tudo"><button class="btn" type="submit">começar</button></div>
   </form>`, { largura: 640, onOpen: (box, fechar) => {
    if (!antes) { S.config.paleta = PALETA_PADRAO; }
    const f = box.querySelector('#fbv'); if (!f) return;
    f.onsubmit = e => {
      e.preventDefault();
      ['nome', 'artigo', 'idade', 'data'].forEach(k => c[k] = f[k].value.trim());
      salvar(); fechar(); render(); sincronizarListas(); toast('tudo pronto ♡');
    };
  } });
}
function restaurar(txt) {
  try { const d = JSON.parse(txt); if (!d.config || !d.convidados) throw 0; S = d; completar(); salvar(); location.hash = '#inicio'; render(); toast('cópia restaurada'); }
  catch (e) { toast('esse arquivo não parece uma cópia deste sistema'); }
}

/* ---------- eventos ---------- */
document.addEventListener('pz:atualizou', e => { const n = e.detail?.pendentes || 0; if (n !== pendPix) { pendPix = n; if (sess && document.getElementById('nav')) pintarNav(); } });
window.addEventListener('hashchange', () => { if (!sess || /=/.test(location.hash)) return; const antes = rota; render(); if (!(antes.startsWith('presentes') && rota.startsWith('presentes') && antes === rota)) window.scrollTo(0, 0); });

document.addEventListener('click', async e => {
  if (cliqueNotas(e)) return;
  const pl = e.target.closest('[data-paleta]'); if (pl && !pl.closest('.entrar')) return escolherPaleta(pl.dataset.paleta);
  if (e.target.closest('.mdl [data-a="tirar-foto"]')) { S.config.foto = ''; salvar(); const m = e.target.closest('.mdl'); m.querySelector('.f0').innerHTML = avatar(); e.target.closest('[data-a]').remove(); pintarNav(); return; }
  if (e.target.closest('.pz') || e.target.closest('.mdl')) return; // a lista de presentes cuida dos próprios cliques
  if (e.target.closest('#abrirMenu')) { document.body.classList.add('menu-aberto'); return; }
  if (document.body.classList.contains('menu-aberto') && !e.target.closest('.side')) { document.body.classList.remove('menu-aberto'); return; }
  const b = e.target.closest('[data-a],[data-ciclo],[data-base]'); if (!b) return;
  if (b.dataset.base) { S.cardapioBase = b.dataset.base; salvar(); return render(); }
  if (b.dataset.ciclo) {
    const m = b.dataset.ciclo, k = b.dataset.k || 'status', r = S[m].find(x => x.id === b.dataset.id); if (!r) return;
    const o = M[m].campos.find(c => c.k === k).o; r[k] = o[(o.indexOf(r[k]) + 1) % o.length]; salvar();
    if (lerRota() === 'inicio') return render();
    const keep = window.scrollY; render(); window.scrollTo(0, keep); return;
  }
  const a = b.dataset.a, m = b.dataset.m;
  if (b.tagName === 'A') e.preventDefault();
  if (a === 'novo') return formRegistro(m, null);
  if (a === 'editar') return formRegistro(m, b.dataset.id);
  if (a === 'excluir') { if (!conf2(b)) return; S[m] = S[m].filter(x => x.id !== b.dataset.id); salvar(); toast('registro excluído'); const k = window.scrollY; render(); window.scrollTo(0, k); return; }
  if (a === 'limpar') { F[m] = filtroVazio(m); return render(); }
  if (a === 'csv') return csv(m, !!b.dataset.tudo);
  if (a === 'novo-item') { S.cardapio.push({ id: uid(), item: '', adulto: 0, crianca: 0, unidade: 'un', comprado: false, obs: '' }); salvar(); render(); const i = document.querySelectorAll('[data-k="item"]'); i[i.length - 1]?.focus(); return; }
  if (a === 'del-item') { if (!conf2(b)) return; S.cardapio = S.cardapio.filter(x => x.id !== b.dataset.id); salvar(); return render(); }
  if (a === 'recarregar') { await carregarFesta(); render(); pintarSalvo(); toast('atualizado'); return; }
  if (a === 'baixar') { baixar(`festa-${slugArq(S.config.nome || 'festa')}-copia-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(S, null, 1), 'application/json'); toast('cópia baixada'); return; }
  if (a === 'sair') { if (pendente) await enviar(); await sb.auth.signOut(); return; }
  if (a === 'senha') return PZ.pedirSenhaNova();
  if (a === 'cores') return boasVindas(true);
  if (a === 'tirar-foto') { S.config.foto = ''; salvar(); toast('foto tirada'); return render(); }
  if (a === 'zerar') { if (!conf2(b, 'clique de novo pra apagar')) return; const listas = S.listas, cfg = S.config; S = seed(); S.listas = listas; S.config = cfg; salvar(); toast('planejamento apagado'); return render(); }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.closest('.pz') || el.closest('.mdl')) return;
  if (el.id === 'q') { const m = lerRota().split('/')[0]; F[m].q = el.value; tabela(m); return; }
  if (el.dataset.man) { S.cardapioManual[el.dataset.man] = el.value; salvar(); const q = baseComidas(); S.cardapio.forEach(it => { const t = document.getElementById('t-' + it.id); if (t) t.textContent = fmtQ(totalItem(it, q), it.unidade); }); return; }
  if (el.dataset.it && el.type !== 'checkbox' && el.tagName !== 'SELECT') {
    const it = S.cardapio.find(x => x.id === el.dataset.it); if (!it) return;
    it[el.dataset.k] = ['adulto', 'crianca'].includes(el.dataset.k) ? num(el.value) : el.value; salvar();
    const t = document.getElementById('t-' + it.id); if (t) t.textContent = fmtQ(totalItem(it, baseComidas()), it.unidade);
  }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'fotoArq') { const mdl = el.closest('.mdl'); return trocarFoto(el.files[0], mdl || el.closest('form')).then(() => { if (!mdl) render(); }); }
  if (el.closest('.pz') || el.closest('.mdl')) return;
  const m = lerRota().split('/')[0];
  if (el.dataset.sel) { F[m].sel[el.dataset.sel] = el.value; return tabela(m); }
  if (el.dataset.f) { F[m][el.dataset.f] = el.value; return tabela(m); }
  if (el.dataset.it) { const it = S.cardapio.find(x => x.id === el.dataset.it); if (!it) return; it[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value; salvar(); if (el.tagName === 'SELECT') render(); return; }
  if (el.id === 'imp') { const arq = el.files[0]; if (!arq) return; const rd = new FileReader(); rd.onload = () => restaurar(rd.result); rd.readAsText(arq); }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'fcfg') return;
  e.preventDefault(); const f = e.target;
  ['nome', 'artigo', 'idade', 'data', 'hora', 'local', 'endereco'].forEach(k => S.config[k] = f[k].value.trim());
  S.config.orcamento = f.orcamento.value.trim() ? num(f.orcamento.value) : '';
  salvar(); toast('salvo'); render();
});

/* ---------- entrar ---------- */
function telaEntrar(modo = 'entrar', aviso = '') {
  const criar = modo === 'criar';
  document.title = 'Festa infantil · organização';
  let ult = null; try { ult = localStorage.getItem(ULTIMA); } catch (e) {}
  aplicarPaleta(ult || PALETA_PADRAO);
  document.getElementById('raiz').innerHTML = `<div class="entrar"><div class="box${criar ? ' larga' : ''}">
   <div class="av"><span class="ini-av">${IC.balao}</span></div><h1>${criar ? 'Criar a festa' : 'Festa infantil'}</h1><p class="sub">${criar ? 'preencha uma vez e o sistema já abre do jeito da festa' : 'organização da festa e lista de presentes'}</p>
   <form id="fl" autocomplete="on">
    ${criar ? `<div class="cad">
     <p class="passo">1. a festa</p>
     <div class="form">
      <label class="f">nome do aniversariante<input name="nome" required placeholder="ex.: Sofia"></label>
      <label class="f">aparece como<select name="artigo"><option value="da">festa da (menina)</option><option value="do">festa do (menino)</option><option value="de">festa de</option></select></label>
      <label class="f">idade<input name="idade" placeholder="1 aninho"></label>
      <label class="f">data da festa<input type="date" name="data"></label>
     </div>
     <p class="passo">2. as cores <small>do sistema e da lista de presentes</small></p>
     ${PALETAS_SISTEMA.length ? `<div class="paletas-s" role="radiogroup" aria-label="paleta de cores">${PALETAS_SISTEMA.map(p => `<button type="button" class="paleta-s" data-paleta="${p.id}"><span class="bolas-s"><i style="background:${p.ink}"></i>${p.c.map(c => `<i style="background:${c}"></i>`).join('')}</span>${esc(p.nome)}</button>`).join('')}</div>` : ''}
     <p class="passo">3. a sua conta</p>
    </div>` : ''}
    <label class="f">e-mail<input type="email" name="email" required autocomplete="email"></label>
    <label class="f">senha<input type="password" name="senha" required minlength="6" autocomplete="${criar ? 'new-password' : 'current-password'}"></label>
    <p class="msg ${aviso ? 'ok' : ''}" id="err" ${aviso ? '' : 'hidden'}>${esc(aviso)}</p>
    <button class="btn" type="submit">${criar ? 'Criar conta' : 'Entrar'}</button>
    ${criar ? '' : '<p class="lk"><button type="button" id="esqueci">esqueci minha senha</button></p>'}
    <p class="lk">${criar ? 'já tem conta? <button type="button" id="troca">entrar</button>' : 'primeira vez? <button type="button" id="troca">criar conta</button>'}</p>
   </form></div></div>`;
  const f = document.getElementById('fl'), err = document.getElementById('err');
  const volta = location.href.split('#')[0].split('?')[0];
  const erro = t => { err.className = 'msg'; err.textContent = t; err.hidden = false; };
  document.getElementById('troca').onclick = () => telaEntrar(criar ? 'entrar' : 'criar');
  let paleta = '';
  f.querySelectorAll('[data-paleta]').forEach(b => b.onclick = () => {
    paleta = b.dataset.paleta; aplicarPaleta(paleta); // já mostra a tela com as cores escolhidas
    f.querySelectorAll('[data-paleta]').forEach(x => x.classList.toggle('on', x === b));
  });
  const esq = document.getElementById('esqueci');
  if (esq) esq.onclick = async () => {
    const email = f.email.value.trim(); if (!email) return erro('escreva seu e-mail primeiro');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: volta });
    if (error) return erro(msgErro(error));
    err.className = 'msg ok'; err.textContent = 'enviamos um link pro seu e-mail pra criar uma senha nova'; err.hidden = false;
  };
  f.onsubmit = async e => {
    e.preventDefault(); err.hidden = true;
    if (criar && !paleta) return erro('escolha as cores da festa');
    const bt = f.querySelector('[type=submit]'); bt.disabled = true;
    const email = f.email.value.trim(), password = f.senha.value;
    const festa = criar ? { nome: f.nome.value.trim(), artigo: f.artigo.value, idade: f.idade.value.trim(), data: f.data.value, paleta } : null;
    if (criar) try { localStorage.setItem(ULTIMA, paleta); } catch (x) {}
    const r = criar ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: volta, data: { festa } } }) : await sb.auth.signInWithPassword({ email, password });
    bt.disabled = false;
    if (r.error) return erro(msgErro(r.error));
    if (criar && !r.data.session) telaEntrar('entrar', 'festa criada! enviamos um link pro seu e-mail. clique nele e depois entre aqui.');
  };
}
async function entrou() {
  document.getElementById('raiz').innerHTML = '<div class="entrar"><p class="nota">carregando…</p></div>';
  await carregarFesta();
  pintarPaleta();
  if (/=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#inicio');
  moldura(); render(); pintarSalvo();
  if (!S.config.paleta && estado !== 'erro') boasVindas(false); // contas de antes do cadastro novo (escolhem uma vez)
}
sb.auth.onAuthStateChange((ev, s) => {
  const antes = sess?.user?.id || null, agora = s?.user?.id || null; sess = s; PZ.definirSessao(s);
  if (ev === 'PASSWORD_RECOVERY') setTimeout(() => PZ.pedirSenhaNova(), 300);
  if (ev === 'INITIAL_SESSION' || antes !== agora) setTimeout(() => (agora ? entrou() : telaEntrar()), 0);
});
