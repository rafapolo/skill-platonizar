# platonizar

Skill para agentes de código (Claude Code e compatíveis com `SKILL.md`) que leva um site de dados ao padrão das plataformas do rodado: o mesmo canto de botões, o mesmo celular, a mesma barra de rolagem, o mesmo build, o mesmo deploy e a mesma suíte de testes, medidos no DevTools antes e depois.

> Como nas Formas de Platão, cada site é uma cópia imperfeita de uma plataforma ideal: a skill guarda essa forma (o canto, o celular, o build, os testes) e aproxima cada cópia dela, sem tirar dela o que é só seu.

Irmã da [webdoc](https://github.com/rafapolo/skill-webdoc): a webdoc faz o filme; a platonizar faz a plataforma em volta dele.

## A forma

- **Canto**: ▶ Tour · Sobre · ♪ · PT|EN, nessa ordem, em cima à direita.
- **Alvos de toque**: 44 × 44 px no celular, borda por `box-shadow: inset`.
- **Zoom de pinça**: sempre liberado, campos com 16 px para o iOS não dar zoom.
- **Viewport**: `viewport-fit=cover`, áreas seguras, `100dvh` e `--vvh`.
- **Celular**: gaveta de baixo com puxador de 44 px, um painel aberto por vez.
- **Barra de rolagem**: pílula fina nas cores do tema, que também funciona no Chrome.
- **Tema**: claro, escuro do sistema e escuro forçado; números com `tabular-nums`.
- **Build**: terser, html-minifier-terser e lightningcss, com hash no nome.
- **Vendor**: MapLibre, pmtiles e three.js servidos pelo site, nunca de CDN.
- **Dados**: hash no nome, camada baixa quando liga, PMTiles por Range.
- **Dados compactos**: binário com bytes em planos, escala log, Morton com delta e gzip pelo zopfli.
- **Execução**: DPR até 2, redesenho só quando muda, pausa na aba escondida.
- **Service worker**: cache por commit, página rede-primeiro, dados entre deploys.
- **Deploy**: workflow copiado para o GitHub Pages.
- **Testes**: chromium e webkit, desktop e celular, com axe (WCAG 2 A e AA) em cada estado.
- **Resistência**: abre sem `DecompressionStream`, avisa sem WebGL e quando ele se perde, e o service worker é testado ligado e sem rede.
- **DevTools**: Lighthouse e trace pelo chrome-devtools MCP, antes e depois.
- **Publicação**: og:image, `theme-color`, apple-touch-icon, `?lang=en` e seção "Desempenho".

## Instalar

```bash
ln -s "$(pwd)/skills/platonizar" ~/.claude/skills/platonizar
```

Depois, no projeto do site, peça "platonize este site" ou use `/platonizar`.

## Estrutura

```
skills/platonizar/
├── SKILL.md                decisões fixas, passos e lições
├── assets/                 o que se copia para o site
│   ├── canto.html          marcação do canto e do <head>
│   ├── plataforma.css      canto, barra de rolagem, alvos do celular, modo filme
│   ├── build.js            build para o Pages (bloco SITE no topo)
│   ├── sw.js               service worker por commit
│   ├── pages.yml           workflow de deploy
│   ├── serve.ts            servidor local com Range
│   ├── plataforma.test.ts  suíte: chromium + webkit, desktop + celular, axe
│   └── demo.html           página mínima em que a suíte roda
└── references/
    ├── moldes.md           quem faz cada coisa melhor, e quem destoava
    └── devtools.md         Lighthouse, trace, CLS e memória: medir, corrigir, medir de novo
```

## Testar

Requer [Bun](https://bun.sh).

```bash
bun install
bun run preparar     # chromium e webkit do Playwright
bun run test         # a suíte contra a demo
```

Para testar um site: `SITE_URL=http://localhost:PORTA/ PRONTO='window.__estado' bun test caminho/plataforma.test.ts`. Os estados em que o axe passa de novo, além do Sobre aberto, vão em `ESTADOS='{"gaveta aberta":"document.querySelector(\".puxador\").click()"}'`.

## Primeiro site

[petroleo](https://github.com/rafapolo/petroleo): a suíte achou a barra de rolagem que o Chrome ignorava e 7 alvos com menos de 44 px no celular. Depois da correção passaram os 15 testes da plataforma e os 10 do tour.
