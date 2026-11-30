# Moldes: quem já faz cada coisa melhor

Medido em 2026-11-30 nos sites no ar (Playwright, 1280 × 800 e 390 × 844) e nos repositórios. Só leitura: copie de `assets/`.

| tema | molde | onde olhar | quem destoava |
|---|---|---|---|
| canto ▶ Tour · Sobre · ♪ · PT\|EN | electra, petroleo | `electra/pipeline/template.html` (`#canto`), `petroleo/index.html` | cantography (chips embaixo: tilt · names · tour · sound · about), rios (Sobre · Tabela · Som · Tour), basel (Tour · bicicleta · EN\|DE), geoglifos (+ Compartilhar) |
| alvos de 44 px | cantography; rios tem o teste | `rios-do-brasil/testes/celular.test.ts` ("os alvos de toque têm pelo menos 44 px") | a 390 px, abaixo de 44: electra 6/6, chao 7/7, tocador 16/16, basel 5/5, brasilume 7/7; petroleo 8/9 (corrigido com esta skill) |
| viewport | cantography | `cantography/README.md` (16 px nos campos, zoom liberado) | sem `viewport-fit=cover`: rios, chao, basel, geoglifos; `user-scalable=no`: brasiliana |
| gaveta do celular | petroleo, electra; barra de baixo do rios | `petroleo/app.css` (`@media (max-width: 720px)`), `rios-do-brasil/testes/celular.test.ts` | pontos de corte 600/640/720/760/980 |
| barra de rolagem | electra (global) | `electra/pipeline/template.html`, bloco "barras de rolagem" | petroleo (scrollbar-color ao lado do pseudo: corrigido), cantography (3 px), geoglifos (rgba fixo) |
| hover só com ponteiro | cantography | `@media (hover: hover)`, 17 ocorrências em `cantography/index.html` | — |
| build | petroleo (vendor + app), cantography (deck.gl só com as classes usadas, MapLibre local), geoglifos (i18n embutido, CSS do vendor sem bloquear) | `*/scripts/build.js`, `geoglifos-amazonia/script/build.js` | — |
| service worker | electra = petroleo; lições no cantography | `cantography/sw.js` (comentários) | geoglifos guarda ladrilhos de satélite de outra origem, com teto de 2000 |
| deploy | petroleo | `petroleo/.github/workflows/deploy.yml` | chao (actions v4/v3), rios (checkout esparso, publica-roda), electra (testes.yml e aviso ao rodado à parte) |
| dados compactos | chao, cantography | `chao/pipeline/monta_pagina.py` (bytes em planos, escala log, +25% em JSON), `cantography/scripts/build_timeline.py` (grade u16, Morton + delta) e `zopfli_data.py` | — |
| desempenho em execução | basel, cantography, brasiliana | `basel/README.md` (`?leve=1` automático no celular, ktx2), commits `perf:` do cantography | — |
| testes multi-navegador | **tocador/atlas** | `tocador/playwright.config.js` (chromium + webkit, servidor por porta), `tests/a11y.spec.js` (axe por estado, inclusive o celular; A11Y3 zoom liberado), `tests/compat.spec.js` (tira `DecompressionStream`), `tests/sw.spec.js` (SW1–5), `tests/security.spec.js`, `tests/3d.spec.js` (sem WebGL) | a maioria só testa o tour, só no chromium |
| DevTools / Lighthouse | tocador, geoglifos | `tocador/tasks/done/perf-audit-chrome-devtools-mcp.md`, `tocador/tasks/perf-traces/` | colmeia (nota bimodal sem causa achada, `handoff/README.md`) |
| publicação | petroleo | `petroleo/index.html` (head), `petroleo/tour/index.html` | — |

Problemas vistos na medição e ainda abertos: cantography com rolagem lateral a 1280 px e 1 erro de JS na abertura.
