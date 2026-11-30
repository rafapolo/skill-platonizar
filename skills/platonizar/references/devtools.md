# DevTools: medir, corrigir, medir de novo

Molde: o atlas do tocador (`tasks/done/perf-audit-chrome-devtools-mcp.md`, `tasks/perf-traces/`) e geoglifos (as 5 medidas de carregamento).

## Ferramentas

- **chrome-devtools MCP** (`mcp__chrome-devtools__*`): `lighthouse_audit`, `performance_start_trace` / `performance_stop_trace` / `performance_analyze_insight`, `emulate` (rede e CPU), `resize_page`, `list_network_requests`, `list_console_messages`, `take_heapsnapshot`. Carregar os que vai usar numa chamada só do ToolSearch.
- **Playwright** (chromium e webkit do próprio Playwright) para o que se repete: a suíte, capturas, medidas com `PerformanceObserver`.
- Para olhar e clicar a página no terminal, a skill `terminal-browser`.

## Roteiro

1. **Lighthouse do celular e do desktop**, no site servido localmente pelo build (`bun run build && bun run dist`), não pelas fontes. Rodar três vezes e ficar com a mediana: a nota oscila (colmeia: 78 a 98 conforme a primeira pintura caía antes ou depois de 1 s).
2. **Trace da abertura** com `emulate` em Slow 4G e CPU 4× mais lenta, tela de 390 × 844. Olhar: o que bloqueia a primeira pintura, o tamanho do JS da abertura, tarefas longas.
3. **CLS pelo `PerformanceObserver`**, não pelo trace:
   ```js
   new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__cls = (window.__cls || 0) + e.value)))
     .observe({ type: 'layout-shift', buffered: true });
   ```
   Contêiner que nasce vazio e é preenchido depois (números do cabeçalho, filtros) precisa de `min-height`.
4. **Memória** durante o uso pesado (tour, 3D, linha do tempo tocando): `take_heapsnapshot` ou o pico da aba. Lixo nativo por quadro aparece aqui (rios: 4 GB → 0,7 GB).
5. **Console limpo** na abertura e no uso: erro no console custa nota de "Best Practices". Arquivo opcional que dá 404 (ex.: `config.json`) ganha um vazio no build.
6. Corrigir, refazer 1–5 e registrar.

## Metas

| | celular | desktop |
|---|---|---|
| Acessibilidade | 100 (exceção decidida vai no README) | 100 |
| Boas práticas | ≥ 96 | 100 |
| SEO | 100 | 100 |
| Desempenho | ≥ 85 (mapa WebGL pesa: registrar o motivo se abaixo) | ≥ 95 |
| CLS | ≤ 0,05 | ≤ 0,05 |

## Registro

- `tasks/perf-traces/report.html` e `report.json` do Lighthouse final (sem dado pessoal).
- No README, seção "Desempenho": as notas, o peso da abertura em gzip e o que é baixado sob demanda.
- Na mensagem do commit: antes → depois.

## Armadilhas

- Trace do Lighthouse atribui CLS a elementos do próprio DevTools (`elements-crumbs`, `gutter-container`, `always-parent`): ignorar.
- Repetir a medida na mesma aba pode servir do cache HTTP: `transferSize` perto de zero denuncia.
- O preset de rede lenta do Chrome é realista, não pessimista: falha de Range em conexão ruim de verdade só aparece em aparelho.
- Nunca o Chrome instalado pelo Playwright (`channel: "chrome"`): cada lançamento morto deixa uma cópia de 1,5 GB em `$TMPDIR`.
