# Plano de Implementação — Central de Desafios como Mapa de Níveis e Conquistas

## 1. Visão Geral do Projeto
Evoluir exclusivamente a experiência interna da **Central de Desafios COMET** (segunda tela), transformando a visualização e realização dos testes em uma jornada gamificada de aventura, com mapa de progressão por trilhas, níveis/missões, insígnias/escudos temáticos e celebração de conquistas pessoais.

A **Tela Inicial** (`PersonalDashboard.tsx`) permanece **100% inalterada**, preservando todos os componentes, layout, tipografia, métricas e controles existentes.

---

## 2. Diagnóstico da Implementação Atual (Auditoria Técnica)

1. **Componente da Tela Inicial**: `src/modules/personal/PersonalDashboard.tsx`. Controla o cabeçalho do participante, resumo da jornada com 5 fases, barra horizontal de conclusão e cards de acesso rápido.
2. **Componente da Central de Desafios**: `src/modules/personal/PhaseDetailModal.tsx`. Aberto via `selectedPhaseForModal` ao clicar em "Abrir Central das Fases" ou nos emblemas da tela inicial.
3. **Navegação entre Dimensões**: Abas horizontais no topo de `PhaseDetailModal.tsx` alternando entre as 5 dimensões (`Comportamento`, `Origem`, `Mentalidade`, `Emocional`, `Temperamento`).
4. **Cadastro dos Testes**: Registro dinâmico unificado em `src/modules/tests/integratedTestRegistry.tsx` (`ASSESSMENT_TESTS_REGISTRY`) mapeado por `areaId`, em sinergia com `INSTRUMENTS_DATA` em `InstrumentModal.tsx` e módulos dedicados (`TemperamentModule`, `ScarfModule`).
5. **Identificação de Estados**:
   - *Não realizado / Disponível*: Sem registro na base `testsByType[testId]`. Emblema em tom grafite/apagado, pronto para clique direto.
   - *Em andamento*: Respostas parciais salvas no módulo/storage. Emblema destacado com contorno da dimensão e indicador de missão iniciada.
   - *Concluído / Conquistado*: Registro completo em `testsByType[testId]`. Emblema em cores vivas, selo de conquista e brilho sutil.
6. **Renderização dos Emblemas**: `src/modules/personal/TestEmblem.tsx` utiliza círculos SVG com geometrias temáticas.
7. **Registro de Resultados e Histórico**: `saveCompletedTest()` em `src/modules/auth/authStore.ts` com persistência em `localStorage` sob a chave `disc_completed_tests`, preservando múltiplos testes e histórico sem sobrescrever dados anteriores.
8. **Apresentação e Resumo**: `PhaseDetailModal.tsx` exibe estrutura em seções, fundamentação metodológica e pontuações consolidadas.

---

## 3. Proposta de Arquitetura Visual da Central de Desafios

### A. Mapa de Progressão (Adventure Map)
- **Trilha Sinuosa Vetorial (SVG Canvas)**: Linha de energia conectando os níveis da dimensão selecionada em zigue-zague vertical/diagonal orgânico, com traçado pontilhado nos trechos futuros e traçado luminoso nos trechos conquistados.
- **Nós de Nível / Missões**: Cada teste é uma parada no mapa, demarcado por seu escudo/insígnia dimensional, número do nível (ex: *Nível 01 · Bússola Comportamental*), tempo estimado e status.
- **Identidade Cromática por Dimensão**:
  - *Comportamento*: Laranja vibrante (`#F26522`). Testes: **DISC** e **SCARF**.
  - *Origem*: Roxo / Índigo (`#6366F1`). Teste: **Âncoras de Carreira**.
  - *Mentalidade*: Ciano / Azul Elétrico (`#06B6D4`). Teste: **Mindset & Forças Cognitivas**.
  - *Emocional*: Rosa / Carmim (`#F43F5E`). Teste: **Inteligência & Equilíbrio Emocional**.
  - *Temperamento*: Esmeralda / Verde (`#10B981`). Teste: **4 Temperamentos Clássicos**.
- **Estética Geral**: Grafite escuro (`#0f172a`), preto e detalhes metálicos sofisticados, transmitindo tecnologia, profundidade e rigor executivo (anti-infantil).

### B. Emblemas Heráldicos / Insígnias Temáticas
Componente vetorial especializado `ChallengeEmblem.tsx`:
- **DISC**: Escudo de 4 quadrantes cromáticos de alta precisão com núcleo concêntrico.
- **SCARF**: Insígnia neural pentagonal (Status, Certeza, Autonomia, Relacionamento, Justiça).
- **Âncoras de Carreira**: Brasão com bússola de valores e âncora estilizada de Edgar Schein.
- **Mindset**: Prisma facetado com nós sinápticos e redes de adaptabilidade cognitiva.
- **QE Emocional**: Insígnia do pulso cardíaco de inteligência relacional e autogestão.
- **Temperamento**: Estrela tetra-elemental (Fogo, Ar, Água, Terra).
- **Estados Visuais**:
  - *Disponível*: Escudo grafite fosco, sem cor acesa, contorno neutro, totalmente clicável para iniciar.
  - *Em Andamento*: Escudo com anel de pulso pulsante na cor da dimensão e badge "Em Missão".
  - *Conquistado*: Escudo com gradiente da dimensão, brasão dourado/cromo, selo de checkmark heráldico e badge com o resultado sintetizado (ex: `Perfil DI`, `Colérico-Sanguíneo`, etc.).

---

## 4. Regras de Navegação e Transição de Telas

1. **Clique em Teste Não Realizado (Disponível)**:
   - Inicia **imediatamente o questionário** do teste selecionado (sem telas intermediárias ou confirmações desnecessárias).
   - Abre o módulo do teste em tela cheia (ex: `onStartDiscTest`, `ScarfModule`, `TemperamentModule`, ou `InstrumentModal`).
2. **Clique em Teste em Andamento**:
   - Retoma o questionário a partir da última questão respondida, preservando o estado.
3. **Clique em Teste Já Realizado (Conquistado)**:
   - Abre a **Tela de Apresentação e Conquista do Nível**:
     * Nome completo do teste e emblema conquistado com o selo e resultado alcançado.
     * Objetivo e o que o instrumento investiga.
     * Fundamentação científica e estrutura da avaliação.
     * Data e horário da conquista.
     * Botão **"Ver Relatório Desta Fase (Individual)"** (abre o relatório completo já existente).
     * Botão **"Refazer Fase"** (inicia nova avaliação preservando o histórico no banco de dados).
     * Botão para retornar ao Mapa da Dimensão.

---

## 5. Estrutura de Dados Reutilizada
- Reutilização direta do tipo `CompletedTestRecord` de `src/types/auth.ts`.
- Mapeamento dinâmico via `ASSESSMENT_TESTS_REGISTRY` em `src/modules/tests/integratedTestRegistry.tsx`.
- Consulta contínua ao armazenamento local via `getStoredTests()` e `saveCompletedTest()` de `src/modules/auth/authStore.ts`.
- Nenhuma modificação em estruturas de banco ou schemas.

---

## 6. Lista Exata de Arquivos a Serem Modificados / Criados

### Arquivos Criados:
1. `src/modules/personal/challenge-map/ChallengeMap.tsx`: Componente que renderiza a trilha sinuosa, nós de níveis e missões de cada dimensão.
2. `src/modules/personal/challenge-map/ChallengeEmblem.tsx`: Componente heráldico com os escudos, insígnias vetoriais e estados (disponível, em andamento, conquistado).
3. `src/modules/personal/challenge-map/LevelDetailModal.tsx`: Visualizador de detalhes do nível conquistado (com todas as informações e botões de relatório/refazer).

### Arquivo Modificado:
4. `src/modules/personal/PhaseDetailModal.tsx`:
   - Preserva o cabeçalho com seleção das 5 dimensões e resumo de conclusão da jornada.
   - Substitui a lista convencional interna pelo novo `ChallengeMap`.
   - Conecta a navegação aos runners e relatórios individuais existentes.

### Arquivo Intocado (Preservação Garantida):
- `src/modules/personal/PersonalDashboard.tsx` (**Tela inicial 100% inalterada**).

---

## 7. Plano de Testes e Validação
1. **Verificação da Tela Inicial**: Conferir se a tela inicial permanece idêntica em layout, tipografia, cores, botões e responsividade.
2. **Navegação entre as 5 Dimensões**: Alternar entre Comportamento, Origem, Mentalidade, Emocional e Temperamento no mapa.
3. **Trilha Dinâmica**: Comprovar que a dimensão Comportamento exibe os 2 níveis (DISC e SCARF) interligados pela trilha, e as demais dimensões exibem seus respectivos testes.
4. **Estados dos Níveis**:
   - Teste pendente: Escudo apagado, clique inicia o questionário diretamente.
   - Teste concluído: Escudo iluminado com selo de conquista, clique abre o detalhamento com acesso ao relatório e opção de refazer.
5. **Integração dos Relatórios**: Testar o botão "Ver Relatório Individual" para DISC, SCARF e Temperamento a partir do mapa.
6. **Compilação e Lint**: Executar `tsc --noEmit` e `npm run build` para assegurar integridade de código.
