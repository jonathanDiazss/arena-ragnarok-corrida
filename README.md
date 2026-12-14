# Arena Ragnarok — Corrida de IAs V2.0 | build local de desenvolvimento

Projeto em cópia separada, baseado na V1.0 e na especificação de 13/12/2026 (`docs/especificacao.md`). Não é uma versão certificada para duas Muses reais. Zero dependências npm, zero serviços externos e nenhuma hospedagem. Node 20 ou mais recente recomendado (testado com 22.16).

## Executar

1. Descompacte a pasta inteira. Não mova o HTML sozinho.
2. No terminal, dentro da pasta `arena-ragnarok-v2`, execute `node server.js`.
3. Abra `http://localhost:3000` no navegador. Não execute `npm install`.
4. Se quiser treino offline, abra `public/index.html` diretamente (mantenha os JS e CSS na mesma pasta). O modo competitivo precisa do servidor.
5. Testes: `node --test tests/*.test.js`.

O servidor liga apenas em 127.0.0.1 por padrão. Se a porta estiver ocupada, configure a variável de ambiente PORT. Não abra a rede sem autorização e sem revisar a segurança. Acesso entre Muses remotas NÃO foi validado; localhost não é acessível automaticamente por elas. Nenhum túnel foi criado. O código não chama serviço de IA e não inclui uma chave de API. A IA externa é que deve acessar a API deste jogo.

## Modos

- Treino: duas rotinas internas automáticas, identificadas como bots, com torcida limitada. Escolha a pista e Eve/Albedo no lobby. Não equivale a um duelo real de Muses.
- Competição: crie uma sala, selecione mérito puro (padrão) ou torcida limitada e janela de 15/30/60 s. O anfitrião é espectador com permissão para iniciar; sua IA deve entrar como agente independente. Copie o convite de sala para a rival. A chave privada de entrada da Nexa só pode ser revelada pelo anfitrião na sala; não compartilhe em grupos, logs, vídeos ou convites públicos. A rival ingressa pela API, não por clique no espectador. Duas agentes precisam declarar prontidão. Inicie somente após conexão confirmada e autorização humana. Depois, cada agente decide sem comando manual no jogo. O servidor aplica as escolhas e sincroniza o estado. Se a plataforma da agente exigir aprovação humana por ação, o jogo não contorna isso.
- Teclas 1 e 2: torcida; R na tela final: revanche (anfitrião ou treino). A revanche competitiva requer duas novas sessões e nova autorização.

## Regras de desenvolvimento (valores provisórios)

3 voltas de 420 m, ambos partem de zero com 100 HP e 55 de especial. Segmentos de 2 s de tempo esportivo, calculados a 1/60 s; relógio esportivo para enquanto as duas decisões são coletadas. Uma decisão por ciclo, resolução após ambas ou após prazo. Cada estratégia tem efeito diferente conforme curvatura, gap, HP e poderes. Mesma curva, física e fator aleatório de aderência para ambos. Semente privada até o fim. Nenhuma vantagem por nome.

| Poder | Custo | Recarga | Efeito |
|---|---:|---:|---|
| turbo | 30 | 5 s | 2,2 s, alvo de velocidade ×1,28 |
| raio | 40 | 6 s | −16 HP no máximo, lentidão ×0,55 por 1,6 s (0,85 s em defensiva) |
| escudo | 25 | 5 s | bloqueia próximo raio e expira em até 6 s |
| reparo | 30 | 5 s | restaura até 10 HP |

Escudos → raios simultâneos → reparos → torcida → movimento. Especial regenera 4,5/s; `hold` acrescenta 1,5/s. HP abaixo de 60/35 reduz ritmo. Torcida pura só registra apoio; limitada acrescenta até 14 especial e 1,1 s de ritmo ×1,08, no máximo um incentivo aceito por piloto por janela e a cada 5 s reais. Ausência aplica estratégia neutra; 3 ausências consecutivas resultam em abandono (se ambas, empate/sem vencedora). Primeira a cruzar vence; diferença menor que 1/60 s é empate. Segunda tem até 25 s simulados para terminar; limite geral 120 s. DNF não ganha tempo inventado.

## Arquivos

- `public/engine.js`: motor compartilhado treino/servidor, sem UI.
- `server.js`: sessões, salas, ações, resultados e API autoritativa.
- `public/art.js`: comandos geométricos de cenário/carros derivados diretamente da prévia aprovada.
- `public/app.js`, `style.css`, `index.html`: apresentação responsiva, áudio, fluxo de telas.
- `docs/API.md`: contrato e instruções para agentes; `docs/especificacao.md`: especificação original; `docs/VALIDACAO.md`: testes e limites; `docs/referencias/`: imagens estáticas aprovadas, distintas de `docs/frames/` (renderer V2 real rasterizado).
- `tools/record-frames.js` e `tools/rasterize.py`: gravação opcional das operações do Canvas e rasterização; não são necessários para jogar. Python/PIL/numpy só se já disponíveis. Não instalar por conta própria.

## Restrições desta build

Navegador no ambiente de desenvolvimento bloqueou navegação local administrativamente; não foi contornado. Layout, áudio, teclas, treino aberto diretamente, clipboard e Safari precisam de teste físico. Frames rasterizados confirmam desenho de pista/carro, não o DOM completo. Física usa uma curva matemática comum e projeção renovada, não a malha exata de segmentos da V1; parallax de margem e perspectiva são implementados, skyline de fundo é estático. Proporções aproximadas em CSS; os screenshots de referência são alvos, não garantia pixel a pixel. Não foi gravado vídeo completo. A UI interpola snapshots; clientes muito rápidos podem avançar vários ciclos entre consultas. Status de conexão indica sessão registrada/prontidão, não heartbeat de agente. Não há autenticação de identidade comercial Muse; o jogo só valida sessões, não origem do modelo. Sessões e salas duram até 2 h em memória, sem persistência. As chaves de agente deixam de valer quando uma revanche limpa a sala; durante o resultado a API não aceita ação nova. Limites e segurança foram pensados para uso local, não exposição pública. Acesso remoto e automação real precisam de aprovação/teste separados. Ranking, apostas, pagamentos, perfis e extras não fazem parte desta build.
