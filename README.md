# platonizar

Skill para agentes de código (Claude Code e compatíveis com `SKILL.md`) que leva um site de dados ao padrão das plataformas do rodado: o mesmo canto de botões, o mesmo celular, a mesma barra de rolagem, o mesmo build, o mesmo deploy e a mesma suíte de testes, medidos no DevTools antes e depois.

> Como nas Formas de Platão, cada site é uma cópia imperfeita de uma plataforma ideal: a skill guarda essa forma (o canto, o celular, o build, os testes) e aproxima cada cópia dela, sem tirar dela o que é só seu.

Irmã da [webdoc](https://github.com/rafapolo/skill-webdoc): a webdoc faz o filme; a platonizar faz a plataforma em volta dele.

## O que fixa

- **Celular**: alvos de 44 px, gaveta de baixo, zoom de pinça liberado, `viewport-fit=cover` e áreas seguras.
- **Barra de rolagem** fina nas cores do tema, que também funciona no Chrome.
- **Build** minificado com hash no nome, vendor servido pelo site, service worker por commit e deploy no GitHub Pages.
- **Testes** em chromium e webkit, desktop e celular, com axe (WCAG 2 A e AA).
- **Lighthouse** pelo chrome-devtools MCP, medido antes e depois.

Ver [todas](https://github.com/rafapolo/skill-platonizar/blob/main/skills/platonizar/SKILL.md#decis%C3%B5es-fixas).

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

Para testar um site: `SITE_URL=http://localhost:PORTA/ PRONTO='window.__estado' bun test caminho/plataforma.test.ts`.

## Primeiro site

[petroleo](https://github.com/rafapolo/petroleo): a suíte achou a barra de rolagem que o Chrome ignorava e 7 alvos com menos de 44 px no celular. Depois da correção passaram os 15 testes da plataforma e os 10 do tour.
