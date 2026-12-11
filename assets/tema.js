// Aparência da lista: cores e fontes. As cores acompanham a paleta escolhida no sistema da festa.
// O site dos convidados lê o tema salvo e aplica; o painel usa as mesmas funções na prévia.

import { PALETAS_SISTEMA, corLista } from './paletas.js?v=20261211';

// visual igual ao das listas de casamento (Instrument Serif nos títulos); as cores vêm da paleta da festa
export const PADRAO = { ...corLista('toy-story'), fonte_titulo: 'Instrument Serif', fonte_texto: 'Figtree' };

// mesmas paletas do sistema da festa, com os mesmos nomes
export const PALETAS = PALETAS_SISTEMA.map(p => ({ nome: p.nome, id: p.id, ...corLista(p.id), faixa: p.c }));

// q = como aparece no endereço do Google Fonts
export const FONTES_TITULO = [
  { nome: 'Fredoka', q: 'Fredoka:wght@400;500;600', tipo: 'sans-serif' },
  { nome: 'Baloo 2', q: 'Baloo+2:wght@500;600;700', tipo: 'sans-serif' },
  { nome: 'Nunito', q: 'Nunito:wght@600;700;800', tipo: 'sans-serif' },
  { nome: 'Instrument Serif', q: 'Instrument+Serif:ital@0;1', tipo: 'serif' },
  { nome: 'Playfair Display', q: 'Playfair+Display:ital,wght@0,400;0,500;1,400', tipo: 'serif' },
  { nome: 'Cormorant Garamond', q: 'Cormorant+Garamond:ital,wght@0,500;1,500', tipo: 'serif' },
  { nome: 'DM Serif Display', q: 'DM+Serif+Display:ital@0;1', tipo: 'serif' },
  { nome: 'Fraunces', q: 'Fraunces:ital,wght@0,400;1,400', tipo: 'serif' },
  { nome: 'Bodoni Moda', q: 'Bodoni+Moda:ital,wght@0,400;1,400', tipo: 'serif' },
  { nome: 'Great Vibes', q: 'Great+Vibes', tipo: 'cursive' },
  { nome: 'Parisienne', q: 'Parisienne', tipo: 'cursive' },
  { nome: 'Figtree', q: 'Figtree:wght@500;600', tipo: 'sans-serif' },
];
export const FONTES_TEXTO = [
  { nome: 'Figtree', q: 'Figtree:wght@400;500;600;700', tipo: 'sans-serif' },
  { nome: 'Inter', q: 'Inter:wght@400;500;600;700', tipo: 'sans-serif' },
  { nome: 'DM Sans', q: 'DM+Sans:wght@400;500;600;700', tipo: 'sans-serif' },
  { nome: 'Manrope', q: 'Manrope:wght@400;500;600;700', tipo: 'sans-serif' },
  { nome: 'Nunito', q: 'Nunito:wght@400;500;600;700', tipo: 'sans-serif' },
  { nome: 'Poppins', q: 'Poppins:wght@400;500;600;700', tipo: 'sans-serif' },
  { nome: 'Lora', q: 'Lora:wght@400;500;600;700', tipo: 'serif' },
];

const hex = c => /^#[0-9a-f]{6}$/i.test(String(c || '')) ? String(c).toLowerCase() : null;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
// mistura a cor "a" com a cor "b"; t = quanto de "b" (0 a 1)
export const misturar = (a, b, t) => { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };

export function normalizar(t) {
  t = t && typeof t === 'object' ? t : {};
  const titulo = FONTES_TITULO.find(f => f.nome === t.fonte_titulo) ? t.fonte_titulo : PADRAO.fonte_titulo;
  const texto = FONTES_TEXTO.find(f => f.nome === t.fonte_texto) ? t.fonte_texto : PADRAO.fonte_texto;
  return { principal: hex(t.principal) || PADRAO.principal, destaque: hex(t.destaque) || PADRAO.destaque, fundo: hex(t.fundo) || PADRAO.fundo, fonte_titulo: titulo, fonte_texto: texto };
}

function faixa(t) {
  const pl = PALETAS.find(p => p.faixa && p.principal === t.principal && p.destaque === t.destaque && p.fundo === t.fundo);
  if (pl) return pl.faixa;
  const P = t.principal, A = t.destaque, B = '#ffffff';
  return [misturar(P, B, .35), A, misturar(A, P, .35), misturar(A, B, .45)];
}

// todas as variáveis de cor e fonte que o CSS usa, calculadas a partir das 3 cores escolhidas
export function variaveis(tema) {
  const t = normalizar(tema), P = t.principal, A = t.destaque, F = t.fundo, B = '#ffffff';
  const ft = FONTES_TITULO.find(f => f.nome === t.fonte_titulo), fx = FONTES_TEXTO.find(f => f.nome === t.fonte_texto);
  return {
    '--ink': P, '--ink2': misturar(P, B, .14), '--rgb': rgb(P).join(','),
    '--muted': misturar(P, F, .42), '--soft': misturar(P, F, .25),
    '--acc1': misturar(A, B, .75), '--acc2': misturar(A, B, .35), '--acc3': A, '--acc-rgb': rgb(A).join(','),
    '--amp': misturar(A, P, .45),
    '--bg1': misturar(F, B, .3), '--bg2': F, '--cream': misturar(F, B, .55),
    '--sobre-ink': contraste(P, B) >= 3 ? '#ffffff' : '#111111',
    '--serif': `"${ft.nome}",Georgia,${ft.tipo === 'cursive' ? 'cursive' : 'serif'}`,
    '--sans': `"${fx.nome}",system-ui,${fx.tipo}`,
    // faixa colorida do topo: a da paleta, se tiver; senão, tons das duas cores escolhidas
    ...Object.fromEntries(faixa(t).map((c, i) => ['--f' + (i + 1), c])),
  };
}

export function aplicarTema(tema, el = document.documentElement) {
  const v = variaveis(tema);
  for (const k in v) el.style.setProperty(k, v[k]);
  const t = normalizar(tema);
  if (t.fonte_titulo === 'Great Vibes' || t.fonte_titulo === 'Parisienne') el.classList.add('titulo-cursivo'); else el.classList.remove('titulo-cursivo');
  carregarFontes([t.fonte_titulo], [t.fonte_texto]);
}

// coloca o link do Google Fonts só com as fontes que faltam
const carregadas = new Set();
export function carregarFontes(titulos = [], textos = []) {
  const qs = [...titulos.map(n => FONTES_TITULO.find(f => f.nome === n)), ...textos.map(n => FONTES_TEXTO.find(f => f.nome === n))]
    .filter(f => f && !carregadas.has(f.q));
  if (!qs.length) return;
  qs.forEach(f => carregadas.add(f.q));
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?' + qs.map(f => 'family=' + f.q).join('&') + '&display=swap';
  document.head.appendChild(l);
}
