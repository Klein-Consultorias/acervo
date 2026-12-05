# Acervo de Coleções

App pessoal para acompanhar o valor de coleções: cards (Pokémon, Yu-Gi-Oh! e Magic), games, mangás, HQs, relógios e canetas.

- Página estática, sem servidor. A coleção fica guardada no próprio aparelho (use "Exportar backup").
- Imagem e dados das cartas: TCGdex (Pokémon), YGOPRODeck (Yu-Gi-Oh!) e Scryfall (Magic). Quando o TCGdex não tem a imagem, o app usa a do images.pokemontcg.io. No Yu-Gi-Oh!, a imagem de cada edição vem da galeria da carta no Yugipedia (imagem original, cerca de 0,5 MB cada, carregada só quando aparece na tela).
- Preços automáticos de cartas sem graduação: TCGplayer e Cardmarket, lidos desses catálogos.
- Câmbio: PTAX do Banco Central do Brasil.
- As imagens são baixadas uma vez por aparelho e guardadas em cache.

Para alterar: edite `index.src.html` e `logic.js` e rode `./build.sh`, que gera `index.html`.

- Games, relógios e canetas: nome e imagem pela Wikipédia; valores digitados, com atalho para PriceCharting, Chrono24, eBay e Mercado Livre.
- Mangás e HQs: por título (Wikipédia) ou por ISBN (BrasilAPI e Open Library), inclusive lendo o código de barras pela câmera.
- Leitura do código de barras pela câmera: biblioteca ZXing na pasta `vendor`, carregada só quando usada.
