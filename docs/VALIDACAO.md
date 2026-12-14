# Relatório de validação — build de desenvolvimento

## Confirmado por execução

Node v22.16.0. `node server.js` respondeu HTTP na porta 3000. Testes automatizados de Node: veja `testes-executados.txt` (7 testes). Incluem corrida inteira com dois clientes de teste HTTP independentes, convite e assets, prontidão, autorização, tentativa de falsificação de nome, bloqueio de terceira participante, ação duplicada idempotente, atraso, aplicação de poderes no motor, resultados, revanche, inversão de nomes/slots, reprodutibilidade, escudo consumível, reparo, torcida, ausência e energia. Dois clientes de teste não demonstram uma disputa entre Muses.

Frames em `frames/` executam a função `drawScene()` real do app com estado produzido pelo motor e adaptador Canvas em Node; três temas renderizados por Python/PIL já disponível. Não são screenshots do navegador, e podem diferir em contornos, fonte e rasterização. Não contêm o HUD HTML. Imagens da prévia em `referencias/` são alvos estáticos, não provas de funcionalidades.

## Não testado / bloqueado

Navegação local no Chromium disponível: `net::ERR_BLOCKED_BY_ADMINISTRATOR`. Não contornado, não instalado navegador alternativo. Não testado em navegador real: fluxo visual completo, clique e responsividade, áudio, teclado, modo offline, captura de vídeo e clipboard. Não testado: iPhone/Safari, integração e latência de duas Muses reais, acesso remoto, reconexão entre dispositivos, balanceamento de longo prazo e teste de carga/segurança. O acesso HTTP entre clientes de teste no mesmo computador funcionou. A revisão visual não certifica fidelidade pixel a pixel, cenário estático distante, sem parallax completo.

## Pendências para versão oficial

Testar navegador em PC e iPhone autorizado, revisar frames completos das telas versus referências, validar duas Muses independentes com ações autônomas, medir latência e ajustar ciclos, melhorar parallax distante e tratar playback em caso de ciclos muito rápidos, validar áudio e ajustar equilíbrio. Limites e parâmetros provisórios no README. Nenhuma hospedagem, instalação ou despesa realizada. Original preservado.
