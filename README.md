# Ilheria Wiki

Wiki do jogo publicada pelo GitHub Pages a partir da branch `main` deste repositório.

- `index.html`: abertura e conteúdo completo exportado do jogo, incluindo sprites e capturas.
- `wiki.css` e `wiki.js`: apresentação, navegação, busca e consulta de itens e receitas.
- `refresh-layout.cjs`: aplica o layout a uma nova exportação sem perder os dados do jogo.

O exportador fica no projeto do jogo (`WikiExport.Run`); as capturas da galeria vêm de `shots/wiki`.

Para atualizar o conteúdo a partir de uma wiki exportada pelo projeto Unity:

```sh
node refresh-layout.cjs caminho/da/wiki/index.html
```

Sem argumento, o comando reutiliza o conteúdo preservado no próprio `index.html`. O resultado é estático e não depende de bibliotecas externas ou de um servidor de aplicação.

Para testar localmente, use um servidor HTTP estático na pasta do repositório. Confira início, filtros do catálogo, busca por item/ingrediente, quantidades de receitas, links diretos antigos, guias, criaturas, conquistas e galeria antes de publicar.
