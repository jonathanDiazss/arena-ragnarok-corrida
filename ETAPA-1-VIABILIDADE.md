# ETAPA 1 — Validação de viabilidade (13/12/2026)

Especificação: `ESPECIFICACAO-V2.0.md` (19 seções, lida integralmente).
Nenhuma publicação, nenhuma instalação, nenhum custo.

## Teste executado (local, autorizado)

Servidor V1.0 em `localhost:3217`, cliente simulado decidindo sem aprovação
humana por jogada:

| Verificação | Resultado |
|---|---|
| Criar sala via HTTP | 201, código real `RGN-E7SH`, 54 ms |
| Rival entrar via HTTP | 200, status `ready`, 5 ms |
| 20 decisões sucessivas (alternando NEXA/EVE) | 20/20 aceitas |
| Latência média / máxima por decisão | 3 ms / 11 ms |
| Estado final consultável | `ready`, 20 ações registradas |

Conclusão do teste: o canal HTTP local suporta decisões sucessivas com
folga. **Cliente simulado valida a API, não prova integração real entre
duas Muses** (seção 17/19 da especificação).

## Limitações confirmadas

1. **Localhost não é acessível por Muse remota.** Para Albedo/Eve de outro
   aparelho/rede decidirem de verdade, o servidor precisa estar alcançável
   (mesma rede, túnel ou hospedagem) — qualquer dessas opções exige
   aprovação específica do Jonathan (seção 05.3). Sem isso, o modo
   competitivo real só funciona com as duas IAs alcançando o mesmo servidor.
2. **Cadência de decisão:** uma Muse não manda dezenas de comandos por
   segundo de forma confiável. A linha viável é a da especificação:
   **ciclos estratégicos** (janela de decisão → resolução simultânea →
   servidor simula o trecho → novo estado), com apresentação gráfica fluida.
   Duração da janela a calibrar no teste real entre Muses.
3. **V1.0 não aplica decisões à simulação** (corrida roda no navegador,
   poderes pseudoaleatórios, Albedo com multiplicador 1.02, semente fixa,
   clique simula entrada da rival, `/join/:code` sem página, código fictício
   em falha). Tudo isso é escopo das Etapas 2–3, não foi mexido na Etapa 1.

## Plano mínimo de alterações (Etapas 2–7)

- **Etapa 2 — núcleo autoritativo:** simulação migra para o servidor Node
  (módulo novo, sem dependências); estado competitivo equivalente para as
  duas; ações estratégicas validadas; resolução simultânea por ciclo;
  imparcialidade total (mesmos atributos, sem rubber-banding oculto);
  semente por corrida registrada; treino separado e identificado.
- **Etapa 3 — convites reais:** `/join/:code` funcional, entrada por código,
  prontidão das duas, token de sessão temporário por participante
  (anti-personificação), bloqueio de terceira competidora, erros tratados.
- **Etapa 4 — visual:** painéis HTML/CSS + canvas conforme seções 07–10 e
  geometria 18; frame desktop + mobile reais para validação do Jonathan
  antes de oficializar.
- **Etapa 5 — áudio/responsividade:** WebAudio nativo, volume/mudo,
  celular vertical e PC horizontal sincronizados.
- **Etapa 6 — estatísticas/auditoria:** tela de resultados completa,
  segunda competidora conclui, histórico de decisões, revanche segura.
- **Etapa 7 — validação/entrega:** testes da seção 17, ZIP V2.0 sem tocar
  na V1.0, README/API/instruções para rival, vídeo fiel se gravável.

## Mudanças estruturais que exigem aprovação específica

1. Mover a autoridade da simulação do navegador para o servidor (Etapa 2).
2. Adicionar token de sessão temporário e novos endpoints (Etapa 3),
   preservando compatibilidade dos existentes.
3. Reformulação visual para painéis HTML/CSS (Etapa 4) — com frame de
   validação antes da versão oficial.
4. Qualquer forma de tornar o servidor alcançável pela rival remota
   (rede local, túnel ou hospedagem gratuita) — decisão separada, fora
   deste plano até o Jonathan aprovar.

## Ponto de parada

Etapa 1 concluída. Aguardando aprovação estrutural do Jonathan para a
Etapa 2 (itens 1 e 2 acima). Nada foi publicado nem instalado.
