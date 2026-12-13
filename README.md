# Site de pedidos — Açaí do Morenão

Site estático pronto para publicar no GitHub Pages. Sem backend, sem mensalidade.

## Arquivos

- `index.html` — estrutura da página
- `styles.css` — identidade visual (roxo #0E0225, dourado #F9BF04, Oswald/Nunito)
- `app.js` — montador, combos, promos, carrinho, checkout via WhatsApp e leitura da planilha
- `logo.jpg` — logo oficial (não redesenhar)

## De onde vêm os dados

O site lê o cardápio da planilha do Google (fetch, formato gviz JSON):

- Planilha: **Cardápio — Açaí do Morenão (site)**
- Link: https://docs.google.com/spreadsheets/d/18zxTAGQTpET4NCUfopcw-JvjXxyxuCuhXZgjHdBQfMw/edit
- Abas: Tamanhos, Frutas, Acompanhamentos, Adicionais, Garrafinhas, Especiais, Combos, Promocoes, Config

**Para o site ler a planilha, ela precisa estar pública** ("qualquer pessoa com o link pode ver"
ou "Publicar na web"). Enquanto não estiver, o site usa os dados embutidos no `app.js`
(`FALLBACK`, cardápio oficial de dez/2026) — o pedido funciona do mesmo jeito.

Para mudar preços, promos ou itens, basta editar a planilha: o site passa a usar os novos
valores sozinho, sem republicar nada. Não mude o nome das abas nem das colunas.

## Publicar no GitHub Pages (próximo passo)

1. Criar a conta do GitHub do Fabiano e um repositório (ex.: `acai-do-morenao`).
2. Subir os 4 arquivos daqui para o repositório.
3. Em Settings → Pages, ativar o GitHub Pages (branch main) e ligar o **Enforce HTTPS**.
4. Apontar o domínio `açai-do-morenao.com.br` para o GitHub Pages (DNS no registro.br)
   ou usar o endereço `usuario.github.io/acai-do-morenao` enquanto isso.

## Testes feitos (12/12/2026)

- `node --check app.js` — sintaxe OK.
- Testes de lógica em Node (`/tmp/test-app.js`): promo por dia da semana, preço de copo
  com extras, acréscimo de R$ 2 por adicional nas marmitas, 20% da primeira compra,
  garrafinha com promo (exceto Napolitano) e com Nutella, especiais, combos, total do
  carrinho e mensagem do WhatsApp — todos passaram.
- Servido localmente: `index.html`, `styles.css`, `app.js` e `logo.jpg` respondem 200.

Não foi testado com cliques num navegador de verdade (não havia navegador interativo
disponível aqui) — vale conferir o fluxo no celular antes de divulgar o link.
