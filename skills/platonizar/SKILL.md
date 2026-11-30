---
name: platonizar
description: Leva um site de dados (mapa MapLibre, cena three.js, grafo, mural) ao padrão das plataformas do rodado — canto ▶ Tour · Sobre · ♪ · PT|EN, gaveta e alvos de 44 px no celular, barra de rolagem fina que funciona no Chrome, build minificado com hash, service worker por commit, deploy no GitHub Pages, suíte em chromium e webkit com axe, e Lighthouse pelo DevTools medido antes e depois. Use quando o usuário pedir platonizar, "deixar como as outras plataformas", otimizar/adaptar ao celular, scrollbar/barra de rolagem, ordem dos botões, build/minify/deploy como no petroleo/electra/cantography, notas do Lighthouse/DevTools ou testes em vários navegadores.
---

# platonizar

O que petroleo, electra, cantography, geoglifos, basel, rios-do-brasil, chao, brasiliana e o atlas do tocador têm em comum, fixado num lugar só. O conteúdo é do site; a moldura, o celular, o build, o deploy e os testes são daqui.

## Decisões fixas

| tema | regra |
|---|---|
| canto | em cima à direita, nesta ordem: **▶ Tour** (destaque) · **Sobre** · **♪** (só ícone, tecla M) · **PT\|EN**. Pílulas de 30 px no desktop e 44 px no celular. Sem webdoc, só Sobre e idiomas. Durante o tour, `body.em-tour` esconde tudo |
| alvos de toque | ≥ 44 × 44 px abaixo de 720 px, conferido no teste. Borda de grupo por `box-shadow: inset`, nunca `border` (come 2 px) |
| zoom de pinça | **sempre liberado** (WCAG 1.4.4). Nunca `user-scalable=no` nem `maximum-scale` < 5. Gestos do mapa pelo `touch-action` do canvas; campos com 16 px para o iOS não dar zoom ao focar |
| viewport | `width=device-width, initial-scale=1, viewport-fit=cover`; `env(safe-area-inset-*)`, `100dvh` e `--vvh` (do `visualViewport`) |
| celular | ≤ 720 px: painel vira gaveta de baixo com puxador de 44 px; um painel aberto por vez; a ficha sobe por cima da gaveta; o que flutua acima dela (⌂, linha do tempo) some com ela aberta. Hover só em `@media (hover: hover)` |
| barra de rolagem | a do gabarito: pílula de 12 px com borda transparente e `background-clip`, quase some até o ponteiro entrar, destaque ao arrastar. `scrollbar-color`/`scrollbar-width` **só** dentro de `@supports not selector(::-webkit-scrollbar)`: o Chrome ignora o pseudo-elemento quando elas existem no elemento |
| tema | três blocos: claro, escuro em `prefers-color-scheme` guardado por `:not([data-theme=light])`, e `[data-theme=dark]`. Nenhuma cor só dentro de media query. Números em mono com `tabular-nums` |
| build | `scripts/build.js` do gabarito: terser (2 passadas), html-minifier-terser, lightningcss; CSS embutido; JS em `vendor.<hash>` + `app.<hash>`; `dist/` do zero; tamanhos em gzip no fim |
| vendor | MapLibre, pmtiles, three.js servidos pelo próprio site, nunca de CDN. O que é pesado e opcional (3D) só baixa quando o visitante liga |
| dados | hash do conteúdo no nome; cada camada baixa quando liga; PMTiles por Range; gzip com `DecompressionStream` e fflate de reserva |
| dados compactos | o que passa de alguns MB vai em binário, não em JSON: `u32 tamanho · cabeçalho JSON · arrays tipados`, em gzip. Inteiros de mais de um byte com os **bytes em planos** (todos os baixos, depois os altos); magnitudes em u16 na escala log (`round(ln(1+v)·200)+1`, passo de 0,5%); coordenadas quantizadas; pontos na ordem de Morton com delta. Gzip pelo **zopfli** (~6% menor que `gzip -9`, o mesmo formato). Cada truque medido: no chao a diferença entre valores piorava o gzip e ficou de fora. Molde: `chao/pipeline/monta_pagina.py`, `cantography/scripts/build_timeline.py` e `zopfli_data.py` |
| execução | `devicePixelRatio` limitado a 2; redesenhar só quando algo muda; parar na aba escondida; tela de recarregar se o WebGL perder o contexto; modo leve automático em aparelho fraco |
| service worker | o do gabarito: cache `<nome>-<sha>`, página rede-primeiro (`no-cache`, `redirect: manual`), cache `dados` que atravessa deploys, Range/`.pmtiles`/outras origens passam direto |
| deploy | `assets/pages.yml` **copiado** para `.github/workflows/deploy.yml` (não importado). Trocou versão de action aqui, leve aos sites |
| testes | `assets/plataforma.test.ts` em **chromium e webkit**, desktop e celular, axe `wcag2a`/`wcag2aa`. Só os navegadores do Playwright: nunca `channel: "chrome"` |
| axe por estado | o axe passa de novo em cada estado: Sobre aberto sempre, e o que o site tiver (gaveta, ficha, painel) em `ESTADOS`. Contraste e foco quebram fora da tela inicial |
| resistência | o site abre sem `DecompressionStream` (o gzip cai no fflate); sem WebGL avisa na tela, sem erro solto; WebGL perdido mostra aviso e botão de recarregar. Molde: `tocador/tests/compat.spec.js` e `3d.spec.js` |
| service worker testado | com o worker ligado de verdade: ele assume a página, uma página velha no cache não vence a da rede, e sem rede a página volta do cache e abre. Molde: `tocador/tests/sw.spec.js` |
| DevTools | Lighthouse e trace pelo chrome-devtools MCP, medidos **antes e depois**, celular com Slow 4G; números no README (`references/devtools.md`) |
| publicação | og:image 1200 × 630, `twitter:card` grande, `theme-color` claro e escuro, apple-touch-icon, `?lang=en`, README com seção "Desempenho" e captura do celular |

## Passos

### 1. Medir antes
Rodar o site (`bun scripts/serve.ts PORTA .`, servidor com Range) e a suíte como está:
```bash
cp <skill>/assets/plataforma.test.ts tests/ && bun add -d playwright@1.62.0 @axe-core/playwright@4.11.0
bunx playwright install chromium webkit
SITE_URL=http://localhost:PORTA/ PRONTO='window.__estado' bun test tests/plataforma.test.ts
```
`PRONTO` é a expressão que fica verdadeira quando o site abriu. Guardar a lista de falhas, o Lighthouse do celular e do desktop (passo 5) e os tamanhos do build: são o "antes" do commit.

### 2. Moldura e celular
Copiar o canto de `assets/canto.html` e as regras de `assets/plataforma.css` para o CSS do site, usando as variáveis do tema que ele já tem. Site que já tem canto: só corrigir ordem, alvos e rolagem; não trocar o visual. Mudou altura de puxador ou gaveta, subir junto o que é posicionado acima dela (ficha, linha do tempo, ⌂) e olhar em captura de 390 × 844.

### 3. Build, service worker e deploy
Copiar `assets/build.js` (bloco SITE no topo), `assets/sw.js` (trocar `meusite`) e `assets/pages.yml`. Site que já tem build: comparar com o gabarito e trazer o que falta, não reescrever.

### 4. Testar
A suíte toda verde nos dois motores e nas duas telas, mais a do tour se houver (`webdoc`). Os estados do site (gaveta aberta, ficha, painel) entram em `ESTADOS` para o axe passar neles também. Elemento que de propósito não segue a regra de 44 px vai dentro de `[data-alvo-livre]`, com o motivo num comentário. Capturas do celular com a gaveta fechada e aberta, olhadas uma a uma.

### 5. DevTools
Seguir `references/devtools.md`: Lighthouse do celular e do desktop, trace da abertura, CLS pelo `PerformanceObserver`, emulação de rede lenta. Corrigir e medir de novo.

### 6. Entregar
Commit com os números de antes e depois na mensagem. Push e publicação só quando pedidos. Atualizar a seção "Desempenho" do README.

## Lições pagas
- `scrollbar-color` ao lado do `::-webkit-scrollbar` (petroleo): o Chrome ignora o pseudo-elemento e o realce nunca aparece. A propriedade é herdada; o teste acusa só onde ela é declarada.
- Borda de 1 px no grupo de idiomas deixa os botões com 42 px: sombra interna no lugar.
- MapLibre do unpkg: um bloqueador ou uma queda do CDN derrubava o mapa inteiro (cantography, geoglifos).
- Service worker que guardava ladrilhos de outra origem cresceu sem fim e congelou o mapa base por um deploy (cantography).
- Precache sem `cache: 'reload'`: uma visita minutos antes do deploy enchia o cache novo com arquivos velhos.
- CLS pelo trace do Lighthouse acusa elementos do próprio DevTools (`elements-crumbs`, `gutter-container`): medir com `PerformanceObserver` (tocador, 0,198 → 0,003).
- Pico de memória do tour em 4 GB (rios-do-brasil): medir a aba durante o tour, não só a abertura.
- Safari quebra primeiro no celular (Range, áudio, `DecompressionStream`): webkit entra na suíte sempre.
- Workflow copiado envelhece: chao ficou com `checkout@v4` e `upload-pages-artifact@v3`. Ao mexer no gabarito, passar nos sites.
