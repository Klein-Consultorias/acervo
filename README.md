# Acervo de Coleções

App pessoal para acompanhar o valor de coleções. Nesta versão: card games (Pokémon, Yu-Gi-Oh! e Magic).

- Página estática, sem servidor. A coleção fica guardada no próprio aparelho (use "Exportar backup").
- Imagem e dados das cartas: TCGdex (Pokémon), YGOPRODeck (Yu-Gi-Oh!) e Scryfall (Magic). Quando o TCGdex não tem a imagem, o app usa a do images.pokemontcg.io. No Yu-Gi-Oh!, a imagem de cada edição vem da galeria da carta no Yugipedia (imagem original, cerca de 0,5 MB cada, carregada só quando aparece na tela).
- Preços automáticos de cartas sem graduação: TCGplayer e Cardmarket, lidos desses catálogos.
- Câmbio: PTAX do Banco Central do Brasil.
- As imagens são baixadas uma vez por aparelho e guardadas em cache.

Para alterar: edite `index.src.html` e `logic.js` e rode `./build.sh`, que gera `index.html`.
