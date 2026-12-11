// Paletas da festa. Cada conta escolhe a sua quando cria a conta; ela vale pro sistema
// (o painel com login) e pro site da lista de presentes dos convidados.
// ink = cor dos botões e do menu selecionado; c1..c4 = as bolinhas e a faixa colorida.
// destaque/fundo = cores da lista dos convidados (se não tiver, saem de c2 e c1).

export const PALETAS_SISTEMA = [
  { id: 'toy-story', nome: 'colorido', ink: '#1f3d6b', c: ['#3b7dd8', '#f3c13a', '#de4f35', '#a5653a'], bg: '#f4f3f0', c1s: '#e7f0fc', c1t: '#235ba8', c2t: '#3d2e05', c4t: '#a5653a', destaque: '#f3c13a', fundo: '#f5f3ee' },
  { id: 'marrom', nome: 'marrom', ink: '#4a2a17', c: ['#a5653a', '#d9a066', '#7a4524', '#c9a27c'] },
  { id: 'azul', nome: 'azul', ink: '#1d4f8a', c: ['#3b7dd8', '#8cc4f0', '#1f3d6b', '#5aa0e0'] },
  { id: 'lilas', nome: 'lilás', ink: '#5b3f8c', c: ['#9b7fd4', '#c9b6ec', '#7a5cb8', '#b59ae0'] },
  { id: 'rosa', nome: 'rosa', ink: '#8a2f5a', c: ['#e46a9c', '#f5b3cc', '#c2477a', '#f08fb5'] },
  { id: 'laranja', nome: 'laranja', ink: '#8a3d12', c: ['#f08a3c', '#f7c08a', '#d4612a', '#f5a660'] },
  { id: 'amarelo', nome: 'amarelo', ink: '#6b5410', c: ['#f3c13a', '#f8dc85', '#d9a21c', '#e8b84a'] },
  { id: 'verde', nome: 'verde', ink: '#24452c', c: ['#4c9a5b', '#8fc96b', '#2e6a39', '#6fb07a'] },
  { id: 'menta', nome: 'menta', ink: '#155e63', c: ['#3fb6b0', '#9de0d6', '#22888a', '#6ccbc2'] },
  { id: 'vermelho', nome: 'vermelho', ink: '#7a1f14', c: ['#de4f35', '#f3a08c', '#a3321f', '#e87a62'] },
  { id: 'colorido', nome: 'arco-íris', ink: '#2b2a5e', c: ['#e46a9c', '#f3c13a', '#3fb6b0', '#9b7fd4'] },
  { id: 'neutro', nome: 'neutro', ink: '#1c1b19', c: ['#8a867e', '#d9d4ca', '#5e5a53', '#b8b2a7'] },
];
// só pra contas antigas que nunca escolheram (a festa do Theo): as cores que já tinham
export const PALETA_PADRAO = PALETAS_SISTEMA[0].id;
export const acharPaleta = id => PALETAS_SISTEMA.find(p => p.id === id) || PALETAS_SISTEMA[0];

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };

// variáveis de CSS de uma paleta
export function varsPaleta(id) {
  const p = acharPaleta(id), [c1, c2, c3, c4] = p.c, B = '#ffffff', K = '#000000';
  return {
    '--ink': p.ink, '--ink2': mix(p.ink, B, .14),
    '--c1': c1, '--c2': c2, '--c3': c3, '--c4': c4,
    '--c1-s': p.c1s || mix(c1, B, .84), '--c1-t': p.c1t || mix(c1, K, .38), '--c2-t': p.c2t || mix(c2, K, .6), '--c4-t': p.c4t || mix(c4, K, .32),
    '--bg': p.bg || mix('#f4f3f0', c1, .05),
    // cores da área "lista de presentes" (as mesmas do site dos convidados)
    ...(() => { const L = corLista(id), A = L.destaque, F = L.fundo;
      return { '--p-rgb': rgb(p.ink).join(','), '--p-acc1': mix(A, B, .75), '--p-acc2': mix(A, B, .35), '--p-acc3': A, '--p-acc-rgb': rgb(A).join(','),
        '--p-amp': mix(A, p.ink, .45), '--p-bg1': mix(F, B, .3), '--p-bg2': F }; })(),
  };
}
export function aplicarPaleta(id, el = document.documentElement) {
  const v = varsPaleta(id);
  for (const k in v) el.style.setProperty(k, v[k]);
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = v['--bg'];
}

// as 3 cores da lista dos convidados que combinam com a paleta do sistema
export function corLista(id) {
  const p = acharPaleta(id);
  return { principal: p.ink, destaque: p.destaque || p.c[1], fundo: p.fundo || mix('#ffffff', p.c[0], .07) };
}
