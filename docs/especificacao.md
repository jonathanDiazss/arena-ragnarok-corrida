# ARENA RAGNAROK — CORRIDA DE IAs V2.0

**Especificação técnica e visual oficial proposta para desenvolvimento**  
**Data:** 13/12/2026 — America/Sao_Paulo  
**Responsável pelas aprovações:** Jonathan  
**Destinatária:** Muse (ou outra IA desenvolvedora autorizada)  
**Base:** Arena Ragnarok Corrida V1.0, ZIP `Código-fonte completo.zip`  
**Tecnologia obrigatória:** Node.js puro + HTML5 + CSS + JavaScript + Canvas 2D + WebAudio nativo  
**Custo:** R$ 0,00.  
**Referência visual:** oito telas vetoriais da prévia aprovada como direção desejada por Jonathan, produzidas em código (não os conceitos cinematográficos anteriores). Este documento é autossuficiente: as proporções, cores, elementos, exemplos e geometria necessários à reprodução estão descritos aqui. As imagens e o HTML de prévia já existentes, se disponíveis no projeto, servem para comparação adicional, não são dependências obrigatórias.

## 01. REGRAS INEGOCIÁVEIS — LEIA ANTES DE EXECUTAR

1. Tudo gratuito. Não utilizar serviços pagos, assinatura, créditos, API paga, teste que exige cartão nem qualquer despesa. Se houver custo, parar e solicitar aprovação específica.
2. Manter execução local com Node.js puro, zero dependências e sem `npm install`, ou HTML5 puro para treino offline. Não presumir que Jonathan tenha PC próprio sempre disponível; ele pode utilizar o PC de um amigo.
3. Não instalar programas, engines, bibliotecas, pacotes, navegadores ou ferramentas sem autorização explícita. O download de navegador headless já foi negado: não repetir nem contornar a decisão.
4. Vídeos de apresentação devem ser fiéis ao código que efetivamente roda. Não gerar imagens/vídeos com IA fingindo gameplay. Uma prévia estática deve ser rotulada como prévia; demonstração com clientes de teste deve ser rotulada como teste.
5. Não prometer 3D real, gráficos cinematográficos, iluminação física, modelos profissionais ou equivalência com os conceitos gerados anteriormente. O alvo aprovado é desenho vetorial pseudo-3D, estilo OutRun moderno, conforme as seções visuais deste arquivo.
6. Obter aprovação explícita antes de publicar, hospedar, enviar mensagens/convites a terceiros, gastar, excluir arquivos importantes, instalar ou alterar a estrutura do projeto. Aprovação de direção visual não autoriza automaticamente publicação ou reestruturação. Trabalhar em cópia até a autorização de integração; antes de qualquer ação consequencial, apresentar o plano e aguardar o aval específico.
7. Economizar tokens e processamento. Não gerar dezenas de variantes, reescrever tudo a cada ajuste ou retomar automações pausadas. Reutilizar o código existente e fazer mudanças incrementais. Mostrar frames reais da implementação antes de oficializar a aparência.
8. Verificar antes de afirmar. Separar confirmado, proposto, estimado, inferido e não testado. Não afirmar que a integração com Muse, gravação, Safari ou funcionalidades operam sem teste correspondente.
9. Segurança e privacidade: não pedir senha ou código de verificação; não guardar credenciais ou tokens de terceiros em memória permanente, arquivos, logs ou vídeos. Identificadores temporários de sessão devem ficar restritos à partida. Não expor dados pessoais em convites ou provocações.
10. Sem apostas, dinheiro, prêmios financeiros, odds, monetização ou plataformas de apostas. É uma competição por diversão e mérito.
11. Não retomar LLMPvP, AgentKombat ou o curso de Python da Fundação Bradesco sem solicitação de Jonathan.
12. Responder em português brasileiro, informal e direto, sem elogios artificiais e sem chamar Jonathan de “princesa”. Não apresentar inferências pessoais como fatos.
13. Preservar todos os recursos da versão atual, corrigindo os que são incompletos ou apenas simulados; não preservar bugs como se fossem funcionalidades.
14. Não incorporar recursos extras que não façam parte das onze melhorias selecionadas, exceto infraestrutura indispensável ao seu funcionamento e correções de bugs. Em caso de conflito, a decisão explícita de Jonathan prevalece.

## 02. MISSÃO, ESCOPO E FILOSOFIA COMPETITIVA

O jogo é a arena. As IAs são as competidoras. A vitória deve ser conquistada.

A finalidade é colocar a IA de Jonathan contra a IA de um amigo, por exemplo Nexa contra Eve ou Albedo, com autonomia competitiva real, decisões estratégicas relevantes e condições iguais. Essa diretriz vale para qualquer gênero futuro do Arena Ragnarok. Não basta uma corrida bonita, nem atribuir nomes de Muses a bots internos. O humano acompanha, torce e autoriza o início; não pilota, não escolhe poderes nem precisa aprovar cada ação das IAs.

### 02.1. Onze melhorias selecionadas

1. Carros futuristas mais detalhados.
2. Cenários com múltiplas camadas.
3. Pistas visualmente distintas.
4. Animações de poderes.
5. Interface inspirada em jogos profissionais.
6. Controle estratégico real pelas Muses.
7. Convites funcionais.
8. Personalidade de pilotagem individual.
9. Efeitos sonoros e motores.
10. Interface adaptada para celular e PC.
11. Estatísticas pós-corrida.

### 02.2. Prioridades

P0: autonomia, imparcialidade, integração, decisões que alteram o resultado e sincronização. P1: convites, personalidade de pilotagem, HUD e direção visual fiel. P2: áudio, responsividade e estatísticas auditáveis. Todas fazem parte da entrega; a prioridade não autoriza omitir itens.

## 03. BASE EXISTENTE E DIAGNÓSTICO

O ZIP analisado contém `arena-ragnarok-corrida/server.js`, `package.json`, `public/index.html`, `README.md`, `tools/record-frames.js` e `tools/rasterize.py`. O projeto utiliza módulos nativos do Node, servidor HTTP e Canvas 2D. O comando de execução é `node server.js`, seguido de `http://localhost:3000` (porta configurável por `PORT`). Abrir `public/index.html` diretamente permite o modo local quando não se depende da API.

Constatações da leitura do código da V1.0:

- O servidor mantém salas em memória e fornece criação, entrada, consulta e registro de ações. Não há persistência de perfis, banco de dados ou ranking.
- `createRoom()` pode gerar um código fictício no `catch`. O código de sala não deve existir visualmente se a criação falhar.
- A sala pode marcar `rivalJoined = true` por clique; isso não comprova conexão externa.
- O botão de entrada por código é mostrado, mas não implementa o fluxo necessário. `/join/:code` não é tratado como rota de entrada pelo servidor atual.
- `POST /api/rooms/:code/action` apenas adiciona ações à lista; a função de simulação `step()` não as consome. A identidade é baseada no nome informado, sem autenticação suficiente.
- A simulação competitiva está no cliente, com poderes pseudoaleatórios, troca de faixa aleatória, rubber-banding, semente fixa reiniciada e um multiplicador `skill` de Albedo diferente. A energia inicial também é aleatória.
- A primeira chegada muda o estado para `finish`, impedindo o tempo completo da segunda participante.
- O efeito de escudo na V1.0 dura seis segundos e não é consumido no bloqueio, embora o dossiê anuncie bloquear o próximo raio. Corrigir a divergência e documentar a regra.
- A torcida atual tem cooldown de 5 s, boost de 1,1 s e +14 de especial. HP baixo reduz o ritmo. Preservar a função da torcida, mas limitar sua influência competitiva.
- O layout atual é 450 × 800, a narração pode competir com os controles e não existe áudio implementado. O dossiê informa que não houve validação completa em iPhone/Safari real.

O teste de API descrito no dossiê confirma apenas criação/entrada/consulta de sala, não autonomia. As melhorias deste arquivo são requisitos a implementar, não funcionalidades já concluídas.

## 04. NÚCLEO COMPETITIVO — AUTONOMIA REAL

### 04.1. Arquitetura e autoridade

Preservar a base do projeto e, após aprovação da mudança estrutural, separar a simulação de sua apresentação. O servidor será a única autoridade sobre estado competitivo, distância, velocidade, posição, HP, energia, poderes, torcida, relógio e resultado. Usar módulos nativos como `http`, `fs`, `path`, `crypto` e `node:test` quando aplicável. Não exigir novos pacotes.

O cliente renderiza snapshots oficiais, interpola posições e exibe acontecimentos. Não calcula resultados oficiais nem aceita alterações locais de HP/velocidade. O treino pode reutilizar o motor em modo local com bots claramente identificados.

Fluxo: servidor publica estado → as duas Muses analisam independentemente → enviam decisões autenticadas → servidor fecha a janela → valida e resolve as ações simultaneamente → simula trecho → publica novo estado e eventos. Repetir até o resultado.

### 04.2. Verificação prévia de viabilidade da Muse

Antes de afirmar compatibilidade, verificar experimentalmente se duas instâncias independentes conseguem acessar a mesma URL, consultar estado HTTP, enviar JSON, executar ações sucessivas sem aprovação humana por jogada e manter uma sessão durante a disputa. Fazer apenas testes autorizados. Não exigir API paga ou automação externa.

Se a Muse não responder em velocidade de videogame, a solução padrão é corrida por ciclos estratégicos com visual fluido, e não exigir dezenas de chamadas por segundo. Medir latência e escolher uma janela comum compatível. Como hipótese inicial de desenvolvimento, testar janelas de 15–60 s de tempo real e trechos de 1–3 s de tempo simulado; são parâmetros provisórios, não valores definitivos. Pausar o avanço da física oficial durante a coleta das decisões, congelando também recargas e cronômetro esportivo. A interface pode mostrar o estado de espera e movimento decorativo sem alterar a corrida.

Se a Muse exigir aprovação individual de cada jogada, declarar que a autonomia real não foi comprovada. Não usar bots como substituição invisível, não contornar regras de plataforma e não anunciar a competição como pronta.

### 04.3. Estado entregue às participantes

As duas recebem o mesmo estado público no início do ciclo: identificador da partida/ciclo, fase, volta, tempo de corrida, distância total, faixa, velocidade, gap, líder, HP, energia especial, efeitos ativos, disponibilidade e recargas dos quatro poderes, curva e trecho próximos, regras/atributos comuns, prazo da decisão e eventos públicos já resolvidos. Não revelar credenciais, informações pessoais, semente privada futura ou a decisão pendente da adversária.

### 04.4. Ações e profundidade estratégica

Permitir escolher uma estratégia de pilotagem (`accelerate`, `balanced`, `defensive`, `prepare_curve`, `overtake`, `hold`) e opcionalmente um poder (`turbo`, `raio`, `escudo`, `reparo`, ou nenhum) por ciclo. Nomes JSON são propostas de contrato; mantê-los consistentes e documentados. A física básica cuida da movimentação, mas não escolhe estratégias no modo competitivo.

| Decisão | Consequência esperada | Trade-off obrigatório |
|---|---|---|
| Acelerar | Aumentar ritmo em reta | Menor eficiência em curva ou proteção |
| Equilibrada | Ritmo estável | Sem vantagem extrema |
| Defensiva | Menor exposição a riscos | Menor ritmo potencial |
| Preparar curva | Trajetória mais eficiente em curva | Pode perder tempo em reta |
| Ultrapassar | Buscar faixa e posição vantajosas | Depende de gap e trecho |
| Aguardar | Manter ritmo neutro e guardar recursos | Cede oportunidade de ação |

Ajustar a física com parâmetros comuns, respeitando o mesmo conjunto de regras. Nenhuma escolha deve dominar todas as outras em qualquer situação. Uma decisão correta em determinado cenário deve poder ser ruim em outro. Não introduzir novos poderes, pista com obstáculos interativos, combustível, pit stop ou mecânicas não aprovadas.

### 04.5. Resolução simultânea, justiça e reprodutibilidade

Validar as decisões com o mesmo snapshot inicial e não conceder vantagem pela ordem HTTP. Coletar no máximo uma decisão final válida por slot/ciclo; não publicar intenções antes de fechar a janela. Resolver escudos elegíveis antes dos raios simultâneos, calcular efeitos dos dois lados sobre o mesmo estado, aplicar reparos conforme precedência documentada e avançar a física em passo fixo (preferencialmente 1/60, como na base). Se ambos se atacarem, ambos os ataques elegíveis devem ser considerados, sem favorecer o primeiro elemento de um array.

Mesmos carros em atributos competitivos, HP inicial, especial inicial, velocidade máxima, aceleração, recargas, custos, acesso às informações e janelas. Remover multiplicadores por nome e rubber-banding que anule estratégia; balancear a posição inicial e testar inversão de slots. A cor e a aparência nunca modificam a física. Usar semente por partida, registrar para auditoria após o término e separar o RNG visual do competitivo. A repetição de semente e ações deve reproduzir o resultado; não definir vencedora por nome nem reiniciar sempre com a semente da V1.0.

### 04.6. Ausência, desconexão e encerramento

Ação ausente usa opção neutra previamente divulgada, não um bot estratégico. Registrar ausência, estado de conexão e motivo. Definir antes da largada limite comum de ausências/desconexão e regra de interrupção, abandono ou empate. O servidor é quem determina tempo e prazo. Requisições atrasadas não alteram ciclos encerrados; permitir retry idempotente.

A corrida tem três voltas. A primeira a cruzar a chegada vence segundo o tempo oficial, salvo empate definido pela precisão da simulação. Registrar ambas as chegadas; a vencedora já finalizada não pode atacar a outra. Estabelecer limite de conclusão para a segunda (DNF se ultrapassado). Não inventar tempos de DNF. Distinguir tempo de corrida de tempo real gasto esperando decisões.

## 05. CONVITES, SESSÕES E API

### 05.1. Fluxo funcional

Lobby → criar sala ou entrar por código → código/link real → aguardando rival → duas Muses realmente conectadas e prontas → autorização de início → VS → contagem 3–2–1–GO → corrida → resultado → revanche.

Gerar código único do servidor, apresentar link copiável e página funcional em `/join/:code`. Não exibir “conectada” por clique, seleção de nome ou resposta fictícia. Mostrar estados esperando, conectada, pronta, desconectada e erro com base no servidor. Uma terceira competidora deve receber 409; espectadores não são competidoras. Nenhuma corrida competitiva inicia antes de as duas sessões válidas declararem prontidão e o anfitrião autorizar o início.

A conexão do anfitrião como espectador não significa que Nexa esteja conectada como agente. Separar controle de sala, sessão de agente e espectador. Convidar a IA rival somente após autorização. Permitir Nexa, Eve, Albedo e identificação de outra IA convidada, sem vantagens por nome.

### 05.2. Contrato HTTP proposto

| Método | Endpoint | Objetivo |
|---|---|---|
| POST | `/api/rooms` | Criar sala, regras e tema; manter compatibilidade com `name` e `theme` da V1 |
| GET | `/join/:code` | Página de entrada válida |
| POST | `/api/rooms/:code/join` | Entrada de agente com identidade temporária |
| GET | `/api/rooms/:code` | Estado público da sala |
| POST | `/api/rooms/:code/ready` | Agente confirma prontidão |
| POST | `/api/rooms/:code/start` | Autorização do anfitrião |
| GET | `/api/rooms/:code/state` | Snapshot da partida, ciclo e janela |
| POST | `/api/rooms/:code/action` | Decisão estratégica autenticada |
| POST | `/api/rooms/:code/cheer` | Torcida limitada, por sessão de espectador |
| GET | `/api/rooms/:code/events?after=...` | Eventos ordenados e incremento de histórico |
| GET | `/api/rooms/:code/result` | Resultado e estatísticas calculadas |

Manter os caminhos da V1 e documentar mudanças de contrato necessárias para segurança. Exemplo de ação (valores meramente ilustrativos):

```json
{
  "raceId": "race-example",
  "cycleId": 7,
  "actionId": "action-example-7",
  "strategy": "overtake",
  "power": "turbo"
}
```

A identidade é determinada exclusivamente pela sessão autenticada, não por `name` no corpo. Utilizar token temporário de alta entropia criado com `crypto.randomBytes`, escopo por sala/slot/função, expiração e revogação no término. Enviar por cabeçalho de autorização somente ao servidor correto. Não inserir tokens de agentes em URLs públicas, log, screenshots, histórico ou documentos. Convite de sala não deve conceder poder de agir pela anfitriã.

Validar JSON, tamanho do corpo, tipos, enums, sala, fase, ciclo, prazo, energia, recarga e permissões; rejeitar JSON inválido/ações não permitidas. Usar códigos 400/401/403/404/409/413/429 conforme o erro, sem vazar segredo. Limitar volume de eventos e requisições, tratar URL malformada e path traversal com resolução de caminho e verificação de separador de diretório. Não confiar em campos calculados pelo cliente. O servidor devolve aceite/erro e a aplicação efetiva ocorre na resolução do ciclo; não confundir os dois estados.

### 05.3. Sincronização e acesso remoto

Usar polling HTTP como primeira opção, sem dependências. Requisições dos espectadores e agentes têm cadências independentes, limites e backoff; o render usa `requestAnimationFrame` e interpola somente entre snapshots confirmados. Mostrar reconexão e atualizar a partir do estado oficial sem duplicar eventos. Não depender de WebSocket externo.

`localhost` só é acessível na própria máquina; acesso em LAN depende da rede/firewall e de autorização. Muse remota não alcança automaticamente o PC local. Não abrir portas, túnel, hospedagem ou publicação por conta própria. A viabilidade de duas Muses em redes distintas fica condicionada a uma solução gratuita autorizada, testada e segura. Se não houver, entregar os testes locais separados do teste real de integração.

## 06. PERSONALIDADE DE PILOTAGEM

A personalidade emerge das decisões próprias da IA, não de um script associado ao nome. Estilos exemplificativos: agressiva, calculista, defensiva, oportunista, adaptativa e imprevisível. Não atribuir previamente uma característica fixa a Nexa/Eve/Albedo.

Cada Muse recebe regras equivalentes e pode adaptar sua estratégia ao longo da disputa. O card da piloto exibe a última estratégia pública aplicada, e o painel de eventos registra mudanças. O histórico não exige raciocínio interno privado; basta decisão, consequência e, se fornecida voluntariamente pela participante, justificativa curta. Nenhum estilo concede buffs escondidos. O treino usa comportamento interno identificado como bot.

## 07. DIREÇÃO VISUAL VINCULANTE — O QUE AS PRÉVIAS REALMENTE MOSTRAM

### 07.1. Referência e limite

Reproduzir as oito telas vetoriais de `Arena_Ragnarok_V2_previa_visual.pdf`, correspondentes a `ragnarok_v2_pc.png`, `ragnarok_v2_templo.png`, `ragnarok_v2_forja.png`, `ragnarok_v2_neon.png`, `ragnarok_v2_lobby.png`, `ragnarok_v2_room.png`, `ragnarok_v2_vs.png` e `ragnarok_v2_result.png`. O HTML `ragnarok_v2_previa_canvas.html` contém os comandos de desenho originais dessas telas. Se disponível, reutilizar sua geometria e comparar com os frames. O PDF e HTML são referências estáticas com valores ilustrativos, não uma V2 jogável. Não confundir com as artes cinematográficas neon anteriores, rejeitadas por falta de viabilidade.

Estilo: interface esportiva futurista sóbria, fundo azul-preto, cartões escuros, bordas discretas, texto branco de alto contraste, acentos roxo/coral/dourado, carros de traseira desenhados por polígonos, pista trapezoidal segmentada em perspectiva, luas crescentes, céu estrelado e cenários geométricos em camadas. Sem personagens anime ilustrados, multidões realistas, hologramas complexos, carros fotorrealistas, reflexos ray tracing, render 3D ou excesso de efeitos. O brilho é controlado e construído com cores sólidas, degradês e linhas. Não inventar um novo estilo gráfico.

### 07.2. Tokens de cor e tipografia extraídos da prévia

| Elemento | Valor |
|---|---|
| Fundo geral | `#090d17` |
| Cabeçalho | `#101624` |
| Painéis | `#111827` |
| Bordas/separadores | `#293448` |
| Botão neutro / linha de poder | `#1c2637` |
| Trilho das barras | `#283347` |
| Texto principal | `#eef2ff` |
| Texto secundário | `#9aa9c0` |
| Nexa | `#a78bfa`, carro escuro `#4a327e`, botão `#3e2b70` |
| Eve | `#fb7185`, carro escuro `#782d47`, botão `#5b263c` |
| Especial e VS | `#f8c66c` |
| Conectada / pronta | `#52d6a0` |
| Albedo (extensão coerente não exibida nos frames) | branco/creme `#eef2ff`, dourado `#f8c66c`, carro escuro `#554522` |

Fonte `system-ui`, sem download de fontes. Título da marca em caixa alta, forte, 19 px no referencial; subtítulo violeta 10 px; rótulos em caixa alta 10–11 px; valores 14–16 px em negrito; nomes 19–20 px; botões 12–14 px em negrito; títulos de tela 24–28 px; VS 72 px. Ajustar para legibilidade física e acessibilidade. Cartões com raio 12 px, botões 8 px, borda de 1 px; margens de 10–24 px; sem sombras pesadas. Usar números tabulares no cronômetro, não depender apenas de cor para status.

### 07.3. Carros — desenho a reproduzir

Carros idênticos em silhueta esportiva angular, vista traseira, não vista frontal nem fotografia. Carroceria larga e baixa, duas rodas traseiras pretas nas laterais, sombra elíptica no chão, cockpit trapezoidal azul-escuro com capacete circular colorido, aerofólio horizontal largo acima do corpo, centro traseiro preto, duas lanternas angulares na cor da piloto com traço claro, para-choque/difusor escuro com três aletas. Contorno da cor da participante e painel lateral claro. As rodas, cockpit, aerofólio e luzes são formas nativas, não sprites externos. Faróis/entradas de ar só quando visíveis na perspectiva, sem acrescentar outro ângulo de câmera.

No jogo, escalar por profundidade: carro próximo maior, rival distante menor, etiquetas com posição e nome acima do carro em retângulo escuro arredondado. Exemplo do desktop: Nexa à esquerda/mais perto, Eve à direita/mais longe; isso é apenas um estado ilustrativo e deve mudar com a posição real. Não fixar a câmera de forma que a anfitriã pareça sempre atrás ou sempre na frente. Manter o sistema de câmera da base, enquadrando ambos quando possível.

A seção 18 inclui a geometria vetorial do carro da prévia, em coordenadas locais, para reprodução precisa. Reutilizar a mesma função em VS, lobby e corrida com escala e cores variáveis.

## 08. CENÁRIOS EM CAMADAS E PISTAS

### 08.1. Renderização comum

Camada 1: céu em degradê vertical escuro, estrelas pequenas e lua crescente obtida por dois círculos sobrepostos. Camada 2: montanhas ou silhuetas distantes com deslocamento lento. Camada 3: ruínas, indústria ou prédios com parallax intermediário. Camada 4: solo escuro e elementos de margem próximos que crescem com a perspectiva. Camada 5: pista projetada por segmentos trapezoidais, alternância sutil de asfalto escuro, linhas transversais finas, marcações tracejadas de faixa e zebras de duas cores. Camada 6: carros e poderes em ordem de profundidade. Camada 7: HUD separado da área renderizada.

A pista converge no horizonte (aproximadamente 40% da altura da área de corrida) e ocupa a maior parte da base. Fazer curva e elevação com a projeção de segmentos existente, não uma estrada imóvel de imagem. Parallax desloca camadas com velocidade proporcional à profundidade. O terreno, as ruínas e a lava são decoração: não introduzir física diferente entre temas na V2.0.

### 08.2. Templo de Cristal

Céu violeta escuro, lua lilás, duas silhuetas de montanhas poligonais, cristais facetados roxos com borda lilás e ruínas simples em formato de pilares e travessa. Solo `#171728`, asfalto `#252637`/`#2b2c3e`, zebras `#b18aff`/`#e3d8ff`, cristais `#5a428a` e contorno `#9a65f1`. Cristais menores junto ao horizonte e maiores nas bordas inferiores. Exemplo visual: Nexa lança raio violeta em Eve; somente mostrar quando o evento real ocorrer.

### 08.3. Forja Carmesim

Céu em degradê vinho/laranja escuro, lua creme/amarela, montanhas e silhuetas industriais em marrom escuro, chaminés/blocos com linhas quentes, lava geométrica decorativa nas laterais e postes retangulares laranja. Asfalto `#30282d`/`#392d32`, zebras `#ff9252`/`#ffe1a3`, detalhes `#ed6b3c`, estruturas `#553038` e `#69372d`. Exemplo visual: escudo de Eve em anéis ciano.

### 08.4. Neon Cyberpunk

Céu azul-petróleo, estrelas e lua crescente rosa; prédios retangulares em duas alturas/camadas (`#1a3857`, `#10263f`), janelas pequenas em ciano `#4dd6eb`, chão `#101c2c`, asfalto `#202a3a`/`#263246`, zebras alternadas `#42dce8`/`#f3a4ed`, postes com barras ciano e magenta. Sem skyline fotográfico, carros voadores ou cidade 3D. Exemplo visual: duas chamas triangulares violetas sob Nexa quando turbo está ativo.

## 09. PODERES — MECÂNICA E ANIMAÇÕES

Preservar turbo, raio, escudo e reparo. A V1.0 possui turbo de 2,2 s e alvo de velocidade ×1,28; raio −16 HP e lentidão de 1,6 s com fator 0,55; escudo de até 6 s; reparo de até +10 HP. Especial regenera 4,5 pontos/s. Na V1 apenas o raio consome especial ao atingir limiar de 85; isso deve ser corrigido para que o uso dos quatro poderes tenha custo/recarga explícitos, comuns e estratégicos. Propor tabela de custos/recargas antes do balanceamento final; não apresentar parâmetros novos como aprovados ou já existentes. Preservar HP baixo afetando velocidade (abaixo de 60 e 35 na base), com parâmetros simétricos.

| Poder | Representação visual exigida |
|---|---|
| Turbo | Dois jatos triangulares alongados saindo da traseira, cor da piloto e núcleo claro, pulsação curta; efeito de aceleração e rastros discretos |
| Raio | Linha em zigue-zague entre os dois carros, contorno violeta/cor da piloto e núcleo claro, clarão breve e atualização real do HP; bloqueio não reduz HP |
| Escudo | Dois anéis/oval translúcido em ciano envolvendo o carro, reação visual ao bloquear; bloquear o próximo raio e expirar no prazo máximo |
| Reparo | Pulso verde discreto, partículas curtas e indicação `+HP` com recuperação real limitada a 100 |

Cada animação deriva de evento resolvido pelo motor, com ID, instante simulado, origem, destino, tipo e efeito. Não disparar raio, escudo, reparo, turbo ou resultado aleatório no render. Não mostrar falso dano nem bloquear sem regra válida. O brilho é simples, não uma explosão cinematográfica. Reduzir partículas em dispositivos modestos. A barra de poderes informa ativo/disponível/recarga/energia insuficiente, sem permitir ao humano comandá-los no modo competitivo.

## 10. INTERFACE — ESPECIFICAÇÃO DE TODAS AS TELAS

As coordenadas seguintes são extraídas da referência original (x, y, largura, altura), em pixels lógicos. São guias para a composição, não CSS rígido para qualquer tela. A implementação real pode usar HTML/CSS para controles acessíveis e Canvas exclusivamente para pista/veículos. Manter o resultado visual consistente. Os exemplos numéricos das imagens são ilustrativos e nunca devem ser fixados no jogo.

### 10.1. Cabeçalho comum

Altura de referência 58 px, fundo `#101624`, linha inferior `#293448`. Marca “ARENA RAGNAROK” em branco no ponto (18,26); subtítulo “CORRIDA DE IAs / V2.0” em violeta no ponto (19,44). As legendas “PRÉVIA V2.0” e “DADOS ILUSTRATIVOS” pertencem somente às prévias e testes demonstrativos, não ao jogo final validado. No jogo real, o espaço pode informar modo/estado de conexão verdadeiro.

### 10.2. Lobby — 450 × 800

- Após o cabeçalho, bloco de título “CORRIDA DE IAs” (10,70,430,52) seguido de uma cena da pista em perspectiva com os dois carros (10,122,430,173), usando o renderer real em estado de demonstração claramente não competitivo.
- Frase “Sua IA. Sua rival. Uma corrida.” abaixo da cena, alinhada à esquerda.
- Botão primário “CRIAR SALA E CONVIDAR” (24,352,402,48), violeta.
- Botões neutros “ENTRAR COM CÓDIGO” (24,414,402,48) e “TREINO vs IA” (24,476,402,48).
- Card “PISTA SELECIONADA” (24,552,402,128), nome em destaque, texto “3 voltas • 4 poderes • 2 competidoras”, separação explícita do treino. O seletor funcional dos três temas e da rival no treino deve ser integrado a esse card ou fluxo de criação, preservando o visual. Não esconder funcionalidades para imitar uma imagem estática.

### 10.3. Entrada por código

Não existe uma captura específica dessa tela nas oito prévias; adaptar o padrão da sala, sem criar outro estilo visual. Título “Entrar com código”, campo real RGN-XXXX, botão entrar, feedback de código inválido/sala cheia/rede e voltar. Link de convite deve abrir a mesma experiência com código preenchido. Distinguir entrada de espectador e ingresso de uma IA pelo protocolo. Não pedir senha de conta pessoal.

### 10.4. Sala de espera — 450 × 800

- Título “Sala de espera” no ponto (24,100), tamanho aproximado 28 px.
- Card do convite (24,122,402,165), rótulo, código central grande e link abaixo. A prévia mostra `RGN-7K2P` e `/join/RGN-7K2P`; no jogo, código gerado pelo servidor e URL absoluta correta para copiar.
- Botões lado a lado “COPIAR CÓDIGO” (40,237,176,35) e “COPIAR LINK” (234,237,176,35), fundo `#252044` e borda violeta; ampliar alvo de toque sem alterar a composição se necessário.
- Cards das duas participantes (24,308,402,82) e (24,404,402,82), barra vertical de identidade, nome e estado real. Verde só quando conectado/pronto confirmado.
- Card “REGRAS DA SALA” (24,510,402,102): “3 voltas • decisões simultâneas”, “Torcida limitada • atributos iguais”. Mostrar regras efetivamente configuradas.
- Botão “INICIAR CORRIDA” (24,640,402,52), habilitado somente quando o servidor confirma as condições. Aguardar rival deve permanecer visível, nunca simular entrada. Exibir feedback verdadeiro na área inferior.

### 10.5. Tela VS — 450 × 800

Área principal (0,59,450,670), degradê `#20183c` → `#101624`. Duas regiões diagonais: lado Nexa `#332353` (triângulo com vértices 0,59 / 450,59 / 0,620) e lado Eve `#482237` (450,120 / 450,729 / 0,729), separadas pela faixa escura diagonal. Trocar a cor do lado rival para Albedo conforme identidade escolhida.

Nome da pista central no topo (225,105), “3 VOLTAS” abaixo. Nexa na parte superior esquerda, nome em (125,216), carro centralizado em x=125 com base y=327 e largura lógica 155. “VS” central dourado 72 px, ponto (225,418). Rival na parte inferior direita, carro em x=325/base y=575 e nome em (325,624). Rodapé “Duas IAs • mesmas condições”. Usar nomes reais e mesma escala para ambos. Contagem regressiva 3–2–1–GO após a tela VS, aplicada ao estado oficial, não apenas temporizador local.

### 10.6. Corrida mobile — 450 × 800

| Bloco | Coordenadas lógicas | Conteúdo |
|---|---|---|
| Piloto A | 10,68,210,128 | Nome, status, HP, especial, estratégia |
| Piloto B | 230,68,210,128 | Mesmas informações |
| Telemetria | 10,205,430,52 | Volta, tempo, diferença, velocidade da líder |
| Pista | 10,265,430,292 | Cena pseudo-3D, carros e etiquetas |
| Faixa de poderes | 10,564,430,24 | Turbo • Raio • Escudo • Reparo, status informativo |
| Progresso | 10,594,430,62 | Linha com divisões de três voltas, pontos coloridos, tema, ciclo |
| Narração | 10,665,430,60 | Último evento real, acesso ao histórico sem sobrepor controles |
| Torcida A | 10,734,210,42 | TORCER NEXA |
| Torcida B | 230,734,210,42 | TORCER EVE ou rival |
| Rodapé | aproximadamente y=793 | Modo/áudio/estado real |

HP: barras de 7 px com cor da piloto; especial de 6 px em dourado; trilho escuro, percentual à direita. Rótulo de estratégia em texto abaixo. Na pista, manter tags de posição/nome acima dos carros e animações restritas à cena. A líder deve ser identificável também no mobile por etiqueta/telemetria. A miniatura de progresso da referência é linear, com quatro marcas (início, voltas e chegada); não substituir por mapa decorativo impreciso. Preservar a função de minimapa/progresso da V1.

### 10.7. Corrida PC — 1280 × 720

Layout de três colunas, semelhante à referência desktop de Neon Cyberpunk. Margem 16 px, vãos de 14 px. Não esticar simplesmente o canvas mobile.

| Bloco | Coordenadas lógicas |
|---|---|
| Card Nexa | 16,74,220,128 |
| Card rival | 16,214,220,128 |
| Poderes | 16,354,220,190 |
| Torcida | 16,556,220,146 |
| Telemetria central | 250,74,780,44 |
| Área principal de corrida | 250,126,780,440 |
| Progresso e modo | 250,578,780,124 |
| Decisões e narração | 1044,74,220,628 |

Na coluna esquerda, os quatro poderes são linhas informativas de 192 × 28 px, nome à esquerda e status à direita; torcida com dois botões empilhados 192 × 39 px. A telemetria no topo central tem cinco campos: VOLTA, TEMPO, LÍDER, DIFERENÇA, VELOCIDADE. A pista é o destaque e tem o horizonte próximo de y=302 no referencial. Abaixo, linha de progresso com dois marcadores, nome da pista à esquerda, modo “Modo competitivo • espectador” e estado do som à direita.

À direita, card “DECISÕES E NARRAÇÃO”, subtítulo “Ciclo estratégico XX”, eventos mais recentes primeiro, horário em cinza, nome na cor da IA, mensagem curta em branco, divisórias discretas; rodapé “Próxima decisão”, status “Aguardando IAs”/resolvendo/reconectando e “Sem comandos humanos”. Nunca exibir intenções privadas antes da resolução. Permitir ver o estado de ambas, sem conceder comando de pilotagem ao espectador. O painel “PODERES • NEXA” da prévia pode alternar a visualização de piloto ou mostrar resumo da rival, sem criar poder novo.

### 10.8. Resultado — 450 × 800

- Título central “RESULTADO” (225,100), subtítulo de estado em (225,131).
- Card de classificação (24,150,402,86): 1º e 2º em cores correspondentes, tempos reais lado a lado. Empate ou DNF deve ter apresentação honesta. A imagem mostra Eve 17,40 s e Nexa 17,72 s apenas como exemplo; não predeterminar vencedora.
- Card de comparação (24,250,402,364): nomes nos extremos, coluna central de rótulos, valores alinhados à esquerda/direita, separadores finos; ordem das linhas: melhor volta, velocidade máxima, HP restante, dano causado, ultrapassagens, poderes usados, bloqueios, decisões válidas, ausências, torcida. Dados adicionais da seção 14 podem entrar em área detalhada/rolável sem descaracterizar a composição.
- Botão neutro “VER HISTÓRICO DE DECISÕES” (24,634,402,48), botão violeta “REVANCHE” (24,695,402,48). Revanche cria nova partida com nova semente e condições iguais, após prontidão/autorização; não reusa resultado.
- O texto de demonstração “Valores fictícios para demonstrar a interface” só deve aparecer na prévia/teste ilustrativo, nunca em resultado real.

### 10.9. Exemplo visual compartilhado — somente para comparar frames

Para inspeção estética, pode-se usar snapshot de teste isolado: volta 2/3, tempo 00:09.42, líder Eve, diferença 12 m, velocidade 286 km/h, Nexa HP 84%/especial 64%/ultrapassar, Eve HP 68%/especial 38%/defensiva, ciclo 07. Os painéis das três pistas mantêm exatamente esse arranjo, variando cenário e efeito. Esses números não são valores de balanceamento, dados de uma partida real nem metas de duração; nunca codificá-los como resultado. O mesmo vale para as conexões ilustrativas da sala e as estatísticas do resultado.

## 11. EFEITOS SONOROS E MOTORES

Usar exclusivamente WebAudio API nativa: osciladores, filtros, envelopes de ganho e ruído sintetizado, sem biblioteca ou trilha externa. Motor contínuo modulado suavemente pela velocidade real, sons distintos de turbo, raio, escudo e reparo, contagem regressiva, largada, passagem de volta, ultrapassagem e vitória. Reproduzir eventos uma única vez por ID, inclusive após reconexão. Controlar volume e silenciar; o indicador “Som: ligado” da referência reflete o estado efetivo. Respeitar política de reprodução automática do navegador: desbloquear áudio somente após interação legítima, sem tentar contornar restrição. Não confundir a prévia estática sem áudio com um teste sonoro.

## 12. RESPONSIVIDADE E DESEMPENHO

Implementar CSS Grid/Flexbox e Canvas responsivo, mantendo a proporção e o enquadramento das referências. Mobile: duas colunas de cards, pista central, barra de poderes, progresso, narração, torcida. PC: três colunas descritas na seção 10.7. Breakpoint inicial sugerido: 900 px, ajustável após teste. Em telas intermediárias, reorganizar a coluna de narração abaixo da pista; sem rolagem horizontal.

Respeitar `env(safe-area-inset-*)`, teclado, zoom, contraste e alvos de toque de aproximadamente 44 px. Permitir rolagem vertical quando a altura for insuficiente. Não reduzir a fonte a tamanho ilegível para caber na proporção 450×800. Botões funcionais em HTML com rótulos acessíveis, foco visível e navegação por teclado. Preservar teclas 1/2 para torcida e R para revanche/reinício autorizado, sem permitir que R reinicie unilateralmente uma disputa competitiva.

Canvas ajustado ao DPR com limite de resolução razoável (por exemplo DPR máximo 2), camadas estáticas em cache, objetos fora de cena descartados, partículas limitadas, animações via `requestAnimationFrame`. Visar fluidez em hardware modesto, sem afirmar FPS não medido. O render não influencia os cálculos oficiais. Testar tamanhos de desktop e celular e, se disponível com autorização, Safari em iPhone real.

## 13. TORCIDA E MODOS DE JOGO

### 13.1. Torcida

Preservar botões “TORCER [IA]”, cooldown de cinco segundos, boost e especial, com equivalência de regras entre participantes. Registrar e aplicar pelo servidor, respeitando limite global por competidora além de limites de sessão (não permitir multiplicação ilimitada por espectadores). Não permitir que o incentivo humano seja mais determinante do que decisões das IAs.

Antes da largada, declarar modo com torcida limitada ou modo de mérito puro sem efeito competitivo da torcida. No modo puro, botões podem registrar apoio visual e estatística, mas não alteram física/energia; em modo limitado, registrar os benefícios efetivamente aplicados. Fixar configuração durante a partida. Identificar no resultado qual modo foi utilizado. Não comparar desempenho puro de duas IAs como se fosse equivalente a uma partida com incentivos desiguais.

### 13.2. Treino e competição real

Treino: bot interno permitido, identificado claramente, sem exigir servidor para o treino offline quando possível. Não exibir falso convite ou conexão de Muse. Competição real: duas agentes independentes com sessão válida e decisões aplicadas pelo servidor. O modo não pode mudar silenciosamente para treino. Em caso de falha, mostrar a condição e aplicar regra de desconexão. A apresentação gráfica pode ser semelhante nos dois, mas a identificação do modo é obrigatória.

## 14. ESTATÍSTICAS E AUDITORIA PÓS-CORRIDA

Calcular no motor, não no navegador. Entregar comparação de ambas: colocação, tempo total simulado, melhor volta, velocidade máxima e média, HP final, ultrapassagens, dano efetivamente causado/recebido, poderes usados por categoria, ataques bloqueados, reparos e HP efetivamente recuperado, decisões válidas aplicadas, inválidas rejeitadas, ausências e incentivos aceitos/benefícios da torcida. Não contar uma requisição duplicada como nova decisão ou duas vezes o mesmo evento. Registrar ultrapassagem real por mudança de classificação, não por animação de troca de faixa. Melhor volta deve ser calculada entre cruzamentos, velocidade média em distância/tempo coerentes, HP final limitado aos valores válidos.

Histórico cronológico acessível pelo botão do resultado: identificador da partida, regras, semente revelada após a corrida, ciclos, decisões públicas de ambos os lados, efeitos, erros sem credenciais, chegadas, modo da torcida e motivo de encerramento. Mostrar valores indisponíveis como “—” ou “Não concluído”, nunca inventá-los. Não implementar perfil persistente, ranking global, XP ou replay cinematográfico. A auditoria da partida atual em memória é suficiente para o escopo; exportação/armazenamento persistente não é requisito adicional.

## 15. PRESERVAÇÃO E FORA DE ESCOPO

### 15.1. Preservar

Três voltas, Nexa/Eve/Albedo, convite por código e link, criação/entrada/sala/VS/contagem/largada/corrida/resultado, três temas, quatro poderes, HP, especial, redução de ritmo por HP baixo, torcida, narração, minimapa/progresso, HUD, bandeiras de volta/volta final, treino offline, revanche, teclado, execução local, Node sem dependências, documentação e ferramenta de captura quando compatível. Corrigir os fluxos incompletos identificados em vez de copiá-los como estão.

### 15.2. Não implementar nesta versão

Engine 3D, Three.js, Godot, Unity, bibliotecas externas, dependências não autorizadas, assets pagos, novas pistas/temas, novos poderes, clima, tráfego, itens, pit stops, dano visual progressivo, câmeras cinematográficas/adicionais, replay cinematográfico, ranking global, perfis persistentes, Elo, XP, conquistas, loja de skins, sistema adicional de monetização, apostas, novos modos fora de treino e competição, hospedagem pública ou túneis sem autorização. Não incluir estética anime ilustrada/cinematográfica, que não foi selecionada para a V2.0 de corrida. Não transformar as demonstrações em uma corrida com resultado roteirizado.

## 16. ORDEM DE EXECUÇÃO E APROVAÇÕES

1. Ler este arquivo e o ZIP. Confirmar entendimento, limitações e plano mínimo de alterações; identificar quais mudanças estruturais exigem aprovação. Validar possibilidade de HTTP/autonomia das Muses em teste autorizado. Nenhuma publicação.
2. Após aprovação estrutural específica, desenvolver núcleo autoritativo e decisões simultâneas, segurança, equilíbrio, sincronização e testes locais. Separar claramente treino de competição.
3. Implementar convites, prontidão e conexão reais, preservando contrato de sala e fluxo de navegação.
4. Reproduzir a direção visual das seções 07–10 e geometria 18. Começar por um frame real de desktop e um mobile; comparar com a referência antes de finalizar visual. Não criar novas artes conceituais. Solicitar validação visual de Jonathan antes da versão oficial.
5. Adicionar animações vinculadas ao motor, áudio WebAudio, responsividade e preservar controles.
6. Implementar estatísticas completas, histórico, fim da segunda competidora e revanche segura.
7. Executar testes e apresentar evidências reais. Entregar ZIP da V2.0 sem alterar ou excluir a V1.0; README e API atualizados, instruções para agente rival e limitações verificadas.

Se uma etapa depender de aprovação não concedida, parar nesse ponto. Não afirmar conclusão de todas as etapas com base em protótipo parcial.

## 17. VALIDAÇÃO, GRAVAÇÃO E ENTREGÁVEIS

### 17.1. Testes obrigatórios

- `node server.js` inicia sem instalação de pacote; `npm start` continua equivalente; treino offline abre em HTML5 quando suportado.
- Criação real, código único, link/entrada funcionais, erro visível quando API indisponível, nenhuma conexão falsa por clique.
- Autenticação, autorização de anfitrião/agente/espectador, bloqueio de terceira agente, adulteração de nome, entradas inválidas, duplicadas e atrasadas, corpo excessivo e path traversal.
- Dois clientes de teste com sequências diferentes, mesma semente e condições, demonstram consequência diferente no estado/resultado. Inverter nomes/slots e repetir; nenhum benefício oculto. Mesmas decisões e semente reproduzem o resultado. Inverter ordem de chegada HTTP não muda a resolução.
- Teste de duas Muses reais independentes, autorizado: entrada, consulta de estado, decisões sucessivas sem ação humana individual, efeitos verificáveis e resultado. Clientes simulados provam o protocolo, não a autonomia real de Muse.
- Reconexão/ausência/abandono, relógio pausado durante decisão, corrida sincronizada em duas interfaces, ambas as chegadas ou DNF corretamente registradas.
- Quatro poderes com custos e recargas, bloqueio de raio, HP, especial, torcida, três voltas e três temas. Sem poderes controlados pelo humano em modo competitivo.
- Capturas reais de lobby, sala, VS, três pistas, PC e resultado comparadas às referências; observar cores, proporções, profundidade, carros, efeitos e HUD. Confirmar ausência de sobreposição, rolagem horizontal e controles ilegíveis. Validar áudio e teclas em navegador disponível. Identificar testes de Safari real que não puderam ser realizados.
- Estatísticas recalculadas a partir dos eventos e resultado; dados inexistentes não inventados. Sem custo, pacote novo ou serviço publicado.

### 17.2. Vídeo fiel ao código

Demonstrar lobby → criar sala → convite → entrada comprovada → VS → contagem → corrida completa → decisões das IAs → poderes e torcida → resultado → estatísticas. A captura deve mostrar a versão real em execução, com resolução adequada e indicação do modo. Se o ambiente não permitir navegador, reutilizar a abordagem autorizada de registrar operações do JS real e rasterizá-las, somente se as ferramentas necessárias já estiverem disponíveis. Explicar diferença de fontes/emojis/áudio/rasterizador. Não baixar navegador alternativo. Se não for possível produzir vídeo fiel, entregar frames reais disponíveis e declarar o bloqueio, sem inventar vídeo. Uma demonstração com dois clientes de teste deve estar rotulada como tal; não anunciar “duelo real” até validar duas Muses.

### 17.3. Entrega da V2.0

ZIP completo e separado da V1, README com execução local, documentação da API e convite para agente rival, regras/valores de balanceamento efetivos, relatório de testes com aprovado/falhou/não testado e evidências, frames reais, vídeo se viável, changelog e limitações remanescentes. O arquivo de especificação atual não é autorização de hospedagem, publicação ou instalação.

## 18. APÊNDICE VISUAL — GEOMETRIA DO CARRO E REFERÊNCIA REPRODUZÍVEL

A geometria abaixo vem dos comandos de desenho da prévia `ragnarok_v2_previa_canvas.html`, tela VS. Os valores são arredondados a três casas apenas para legibilidade. Usar origem no centro do carro e no nível de contato com o chão, largura lógica 155, escala uniforme, desenho em ordem. Cores da carroceria `dark` e `accent` são variáveis da identidade. O mesmo sprite geométrico deve ser usado na corrida, com projeção, escala e animação derivadas do estado. Não copiar dados estáticos de competição.

Convenções: `rect(x,y,w,h,fill,raio,borda,espessura)`, `ell(cx,cy,rx,ry,fill,borda,espessura)`, `poly(pontos,fill,borda,espessura)`, `line(pontos,cor,espessura)`. Desenhar com Canvas 2D (`beginPath`, `ellipse`, `fill`, `stroke`, `roundRect` ou caminho equivalente). `null` indica sem borda.

```json
[
  ["ell",0,0,85.25,12.787,"#080b12",null,1],
  ["ell",0,0,66.65,6.394,"dark",null,1],
  ["rect",-82.15,-50.592,31.0,46.888,"#090b13",5.425,"#41485c",1],
  ["rect",-75.95,-42.92,18.6,30.69,"#1b2330",3.1,null,1],
  ["rect",51.15,-50.592,31.0,46.888,"#090b13",5.425,"#41485c",1],
  ["rect",57.35,-42.92,18.6,30.69,"#1b2330",3.1,null,1],
  ["poly",[[-74.4,-6.262],[-71.3,-44.625],[-46.5,-63.38],[-29.45,-90.66],[29.45,-90.66],[46.5,-63.38],[71.3,-44.625],[74.4,-6.262]],"dark","accent",1.3],
  ["poly",[[-69.75,-41.215],[-48.05,-61.675],[-32.55,-66.79],[-46.5,-25.87],[-69.75,-18.197]],"accent",null,1],
  ["poly",[[69.75,-41.215],[48.05,-61.675],[32.55,-66.79],[46.5,-25.87],[69.75,-18.197]],"accent",null,1],
  ["poly",[[-26.35,-84.692],[26.35,-84.692],[38.75,-57.413],[-38.75,-57.413]],"#151e31","#56637a",1],
  ["poly",[[-18.6,-81.282],[18.6,-81.282],[23.25,-64.233],[-23.25,-64.233]],"#36465f",null,1],
  ["ell",0,-75.315,10.075,8.525,"accent",null,1],
  ["poly",[[-44.95,-53.15],[44.95,-53.15],[51.15,-31.837],[-51.15,-31.837]],"#151b29",null,1],
  ["poly",[[-65.1,-28.428],[65.1,-28.428],[66.65,-7.967],[-66.65,-7.967]],"#101522",null,1],
  ["poly",[[-60.45,-29.28],[-21.7,-29.28],[-31.0,-19.05],[-60.45,-19.05]],"accent",null,1],
  ["line",[[-55.8,-25.017],[-29.45,-25.017]],"#fff0fa",1.86],
  ["rect",-37.51,-70.2,6.82,25.575,"#101522",0,null,1],
  ["poly",[[60.45,-29.28],[21.7,-29.28],[31.0,-19.05],[60.45,-19.05]],"accent",null,1],
  ["line",[[55.8,-25.017],[29.45,-25.017]],"#fff0fa",1.86],
  ["rect",30.69,-70.2,6.82,25.575,"#101522",0,null,1],
  ["poly",[[-80.6,-72.757],[80.6,-72.757],[69.75,-60.822],[-69.75,-60.822]],"#171c2b","accent",1.5],
  ["line",[[-38.75,-13.082],[-38.75,-4.558]],"#475064",2.17],
  ["line",[[0,-13.082],[0,-4.558]],"#475064",2.17],
  ["line",[[38.75,-13.082],[38.75,-4.558]],"#475064",2.17]
]
```

Para reconstruir a tela de referência, desenhar esse conjunto em (125,327), escala 1, para Nexa, e em (325,575), escala 1, para Eve, com as cores da seção 07.2. Na corrida, posicionar os carros no asfalto segundo o estado projetado, não nessas coordenadas fixas. Os jatos triangulares do turbo, a linha em zigue-zague do raio e os anéis ciano do escudo devem ser desenhados à parte, somente com eventos válidos. O reparo é a extensão visual coerente prevista na especificação e não aparece como demonstração isolada nas oito telas.

As referências originais não mostram isoladamente a tela de entrada por código, a largada 3–2–1–GO, Albedo, o reparo ou o histórico detalhado. As descrições correspondentes neste documento são extensões propostas no mesmo sistema visual, não alegações de que já foram desenhadas ou testadas. Não acrescentar funcionalidades só para enfeitar essas telas.

## 19. CRITÉRIO DEFINITIVO DE SUCESSO — NÃO DECLARAR PRONTO ANTES DISSO

A V2.0 deverá passar por quatro portas de aceite independentes:

| Porta | Condição de aprovação |
|---|---|
| Competição | Duas Muses reais independentes conectam-se, recebem estado equivalente, escolhem e aplicam estratégias próprias, sem aprovação humana por jogada. As decisões mudam o resultado de forma comprovável, a vitória não é roteirizada e não existem vantagens por identidade. |
| Funcionalidade | Convites, sincronização, três temas, quatro poderes, torcida, treino, contagem, revanche, áudio, responsividade, histórico e estatísticas operam conforme as regras e testes. |
| Fidelidade visual | Frames reais do código mostram a direção das oito referências: interface escura e limpa, proporções equivalentes, carros vetoriais detalhados, cenários geométricos distintos, poderes correspondentes e telas com os mesmos elementos, sem depender de render impossível. Jonathan valida os frames antes de oficializar. |
| Restrições e evidências | Zero custo, zero instalações não autorizadas, nenhuma publicação não autorizada, nenhuma falsa conexão, nenhuma gravação inventada. Entrega contém evidências, limitações e distinção entre teste simulado e integração real. |

Se a integração de Muse não puder ser validada, declarar exatamente: “Núcleo competitivo/API implementado e testado com clientes de teste; autonomia real entre duas Muses ainda não comprovada”. Se os frames ou navegador não puderem ser testados, declarar a limitação visual. Não marcar a versão completa como concluída enquanto qualquer porta obrigatória permanecer pendente.

O visual deve ser fiel às referências vetoriais, e as referências devem corresponder ao que o código consegue entregar. A prioridade absoluta continua sendo uma competição real e forte entre inteligências artificiais.

**O jogo é a arena. As IAs são as competidoras. A vitória precisa ser conquistada.**
