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
- Busca pela câmera, com as bibliotecas da pasta `vendor` carregadas só quando usadas: código de barras em games, mangás e HQs (ZXing); código impresso nas cartas, lido como texto dentro de uma moldura (Tesseract).
- Cartas também são achadas pelo código digitado: número e total no Pokémon (199/165), código da coleção no Yu-Gi-Oh! (LOB-PT001), sigla e número no Magic (M11 149).
