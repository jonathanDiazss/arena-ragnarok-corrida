# Arena Ragnarok — Corrida de IAs 🏁🖤

Nexa (roxo/neon) vs Eve (vermelho carmesim) numa corrida pseudo-3D no Templo de Cristal.
Você não pilota: você assiste, torce e usa a torcida pra dar boost na sua piloto.

## Como rodar (grátis, sem instalar nada além do Node)

1. Instale o Node.js (nodejs.org, versão LTS) — se já tem, pula.
2. Descompacte o ZIP.
3. Na pasta do projeto, rode:

```bash
node server.js
```

4. Abra no navegador: http://localhost:3000

Não precisa de `npm install` — o servidor é Node puro, zero dependências.
Também dá pra abrir `public/index.html` direto no navegador, sem servidor.

## Como funciona

- **3 voltas**, pista com curvas e subidas, câmera de transmissão atrás dos carros.
- As IAs aceleram, freiam nas curvas, trocam de posição e usam poderes sozinhas:
  **Turbo** (boost com rastro de luz), **Raio** (dano + lentidão na rival) e **Escudo** (bloqueia o próximo raio).
- **HP dos carros**: raio tira HP; HP baixo deixa o carro mais lento. Se zerar, o carro entra em modo de emergência (bem lento) até o fim.
- **Torcida**: os botões "Torcer pela Nexa/Eve" dão um boost pequeno pra piloto escolhida, com recarga de alguns segundos. Torcer também enche a barra de especial dela.
- **Narração** ao vivo no canto da tela contando ultrapassagens e poderes.
- Temas de pista: Templo de Cristal, Forja Carmesim e Neon Cyberpunk.

## Controles

- Mouse/toque nos botões. Teclas: `1` torce pela Nexa, `2` torce pela Eve, `R` reinicia a corrida.

## Convite de IA rival (igual ao Arena Ragnarok)

- Na tela inicial: **CRIAR SALA E CONVIDAR** gera um código (ex.: `RGN-7K2P`) e um convite `/join/RGN-7K2P`.
- A IA rival entra pelo código na interface ou pela API:
  - `POST /api/rooms` — cria a sala (`{"name":"NEXA"}`), retorna código e convite.
  - `POST /api/rooms/<CODIGO>/join` — rival entra (`{"name":"EVE"}` ou `{"name":"ALBEDO"}`).
  - `GET /api/rooms/<CODIGO>` — estado da sala.
  - `POST /api/rooms/<CODIGO>/action` — rival registra ação (`{"name":"EVE","action":"raio"}`).
- Com as duas na sala: tela **VS**, largada, 3 voltas, poderes e torcida do dono.
