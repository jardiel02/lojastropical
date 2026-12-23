# Lojas Tropical

Loja online da Lojas Tropical ("Mania de preços baixos"), no ar em https://lojastropicalmoveis.com.br.

- `ecommerce/`: a loja (Next.js), publicada pela Netlify a partir deste branch (`netlify.toml` na raiz). Documentação em `ecommerce/`.
- `img/`: fotos dos produtos, copiadas para a loja no build.
- `politica-*.html` e `termos-de-uso.html`: texto oficial das políticas, lido pela loja no build.
- Estoque e preços: `.github/workflows/ecommerce-estoque.yml` lê o Sólidus Smart de hora em hora e grava no banco da loja.
- Tokens e senhas ficam só nos segredos do GitHub e nas variáveis da Netlify. Nunca neste repositório.

O site antigo (HTML estático no GitHub Pages) foi substituído em 23/12/2026 e continua no histórico do Git.
