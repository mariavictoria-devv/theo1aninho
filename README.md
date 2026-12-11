# Festa infantil · organização e lista de presentes

Um sistema só pra várias festas: cada família cria a sua conta e tem a própria festa (nome, foto, cores e lista). A festa do Theo continua na conta da Gabi.

Dois sites ligados ao mesmo banco de dados (o mesmo Supabase do site do casamento da Rafa):

- **Sistema da festa** (raiz): com login. Convidados, tarefas, fornecedores e gastos, comidas e bebidas, cronograma do dia, ideias e a área da **lista de presentes** (presentes, quem deu o quê, pix, confirmações, link e aparência).
- **Lista de presentes pros convidados** (`/lista/?l=ENDERECO`): sem login. O link certo aparece em “Evento e link”.

## Endereços (depois de ligar o GitHub Pages)

- Sistema: `https://mariavictoria-devv.github.io/festainfantil/`
- Lista: `https://mariavictoria-devv.github.io/festainfantil/lista/?l=...`

## Como colocar no ar (uma vez só)

1. **Banco**: no Supabase, **SQL Editor → New query**, cole o conteúdo de `supabase/festa.sql` e clique em **Run**. (As tabelas da lista de presentes já existem por causa do site do casamento.)
2. **Login**: em **Authentication → URL Configuration → Redirect URLs**, adicione `https://mariavictoria-devv.github.io/festainfantil/`.
3. **Publicar**: no GitHub, **Settings → Pages → Deploy from a branch → main → /(root) → Save**.
4. Abra o sistema, crie a conta (ou entre), e em **Lista de presentes → Resumo** crie a lista.

## Arquivos

- `index.html`, `assets/festa.js`, `assets/sistema.css`: sistema da festa
- `assets/presentes.js`, `assets/presentes.css`: área da lista de presentes dentro do sistema
- `lista/index.html`, `assets/lista.js`, `assets/lista.css`: site dos convidados
- `assets/paletas.js`: paletas de cores. Cada festa escolhe a sua ao criar a conta (na tela de entrar) e pode trocar em Ajustes ou no botão de cores do topo. A paleta vale pro sistema e pro site da lista dos convidados
- `assets/lista.*`, `assets/presentes.*`: mesmo visual e mesmas funções das listas de casamento (rafaedudu / mariaeleo): confirmação com nome e telefone, “eu escolhi”, categorias. Precisa das funções do Supabase que já foram rodadas pra essas listas (`supabase/schema.sql` delas)
- `assets/theo.png`: foto do Theo (usada só na festa e na lista do Theo; as outras festas enviam a foto em Ajustes)
- `assets/tema.js`: cores e fontes do site dos convidados (padrão: cores da festa)
- `supabase/festa.sql`: tabela do planejamento da festa
- `supabase/presenca.sql`: confirmação com acompanhantes e entrada por nome + telefone (é o mesmo SQL do site da Rafa; se já rodou lá, não precisa rodar de novo)
