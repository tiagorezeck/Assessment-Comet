# Ajuste do Menu Superior, Logo e Cálculo de Esforço Adaptativo DISC

Plano técnico para restaurar a altura compacta original do menu de navegação, ajustar o tamanho da logo oficial PNG para preservar a barra de navegação/abas do relatório executivo e corrigir a lógica psicométrica dos 3 traços com maior esforço adaptativo.

## User Review & Critical Decisions

> [!IMPORTANT]
> **Decisões Alinhadas com o Usuário:**
> 1. **Altura Original do Menu Superior**: A navegação retornará à altura padrão compacta (`py-2` a `py-2.5`, ~56px) para que a barra de abas e botões do relatório executivo (`sticky top-[56px]`) permaneça perfeitamente ancorada e visível durante toda a rolagem sem sumir ou ser encoberta.
> 2. **Logo Oficial PNG Proporcional**: A logo PNG de 986x226px será dimensionada para `h-8 sm:h-9 md:h-10` na barra de navegação (com `w-auto` e proporção original mantida), encaixando-se com elegância e nitidez sem forçar a expansão vertical do cabeçalho.
> 3. **Cálculo Real de Esforço Adaptativo**:
>    - Para perfis comunicadores e ativos (ex: **ID**), traços espontâneos como *Entusiasmo* e *Iniciativa* não representam esforço, pois são nativos da sua essência.
>    - O esforço adaptativo passa a priorizar os traços onde há **maior exigência do cargo sobre competências que o natural tem baixo** (ex: *Exatidão & Rigor*, *Paciência & Serenidade*, *Pensamento Objetivo*), onde o participante precisa despender energia real de ajuste.
>    - Quando os perfis Natural e Adaptado apresentarem pouca dispersão (deltas inferiores ao limiar clínico), a interface exibirá o card de **Alinhamento & Baixo Esforço Geral**, evitando apontar esforço inexistente.

---

## 1. Overview & Core Concept

- **O que faz**:
  - Restaura o design responsivo limpo do menu superior com a logo oficial PNG perfeitamente ajustada.
  - Corrige a posição da barra sticky de ferramentas e abas do relatório para que nunca desapareça atrás do navbar.
  - Implementa a regra psicométrica de esforço adaptativo: gap real entre o Natural (U) e as exigências do Adaptado (M), destacando as competências onde a pessoa mais precisa se esticar em relação à sua zona de conforto.

---

## 2. User Experience & Visual Design

### Navegação Superior (Compacta e Fiel)
- Barra escura corporativa (`background: NAVY`, `#0F0C29`) com altura máxima de 56px–58px.
- Logo PNG exibida com `h-8 sm:h-9 md:h-10`, mantendo nitidez dos 5 quadrantes da cabeça, cometa e textos brancos.
- Controles de alternância de tela cheia, tema e perfis perfeitamente alinhados verticalmente.

### Relatório Executivo e Barra de Abas Fixa
- A barra com as 8 abas (`Perfil`, `Radar`, `Forças`, `Relações`, `Liderança`, `Adaptação`, `Carreira`, `Desenvolvimento`) e a barra de ações (`Copiar Resumo`, `Imprimir/PDF`, `Refazer`) permanecem perfeitamente ancoradas logo abaixo do menu (`top-[56px]`), garantindo navegação contínua pelo documento sem cortes visuais.

### Card dos 3 Traços de Maior Esforço Adaptativo
- Exibição de diagnóstico psicométrico coerente:
  - **Identificação de Esforço Real**: Classifica os traços ordenando pelo estiramento adaptativo (`delta = Adaptado - Natural`), dando ênfase a traços onde o cargo exige alta entrega de fatores que o perfil tem baixo naturalmente.
  - **Prevenção de Falso Esforço**: Se o delta global for baixo, exibe card elegante de "Perfil em Zona de Conforto / Baixo Esforço Adaptativo Geral".

---

## 3. Key Product Decisions & Trade-Offs

### Decisão 1: Dimensionamento da Logo PNG vs. Altura da Barra
- **Abordagem**: Ajustar a logo para `h-8 sm:h-9 md:h-10` (aproximadamente 34px a 40px de altura útil) dentro de um padding `py-2 sm:py-2.5`.
- **Por quê**: Com proporção de 4.36:1, uma altura de 36px resulta em ~157px de largura, que é visualmente expressiva e cabe em qualquer tela móvel ou desktop sem empurrar a altura da barra além de 56px.
- **Alternativa descartada**: Logo com `h-16` (64px de altura), que duplicava a altura do menu e quebrava o ponto de ancoragem `top-[60px]` dos elementos sticky da página.

### Decisão 2: Algoritmo dos Traços com Maior Esforço
- **Abordagem**:
  1. Calcular o estiramento específico de cada um dos 12 traços: `esforço = (Adaptado - Natural)` ponderado pela distância em relação à base natural.
  2. Traços onde a pessoa já tem pontuação natural alta (ex: `Entusiasmo` para quem é alto `I`, `Independência` para quem é alto `D`) não pontuam como esforço positivo, a menos que o cargo exija ainda mais além do teto natural.
  3. Traços onde a pessoa tem pontuação natural baixa e o cargo exige entrega moderada/alta (ex: `Exatidão & Rigor` para alto `I` ou `Paciência` para alto `D`) recebem prioridade máxima no Top 3 de Esforço.
  4. Melhorar o gerador de `adaptedScores` na função `deriveBreakdownFromScores` para refletir cenários de exigência profissional real, em vez de aplicar um multiplicador que aproxima o adaptado do natural.

---

## 4. Technical Architecture & Data Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                 Menu Superior (App.tsx)                      │
│       h-8..h-10 Logo PNG · Altura Compacta (56px)           │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│               Relatório Executivo (Report.tsx)               │
│      Sticky Tabs Bar [top-[56px]] · Ancoragem Firme         │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│          Indicadores de Adaptação & Estresse                 │
│                 (stressAnalysis.ts)                         │
│                                                             │
│  1. Cálculo de 12 Traços: Natural (U) vs Adaptado (M)       │
│  2. Identificação de Gap de Estiramento:                     │
│     - Traços não nativos exigidos pelo cargo (M > U & U < 50)│
│     - Traços sob maior pressão adaptativa real              │
│  3. Filtro de Zona de Conforto:                              │
│     - Se deltas < 5: Exibe Alinhamento sem falso esforço    │
└─────────────────────────────────────────────────────────────┘
```

### Componentes Envolvidos:
1. `src/App.tsx`: Redução do padding da barra de navegação e da classe da logo (`h-8 sm:h-9 md:h-10`).
2. `src/components/Report.tsx`: Alinhamento exato de `sticky top-[56px]` para as abas principais e toolbar, impedindo que desapareçam.
3. `src/utils/stressAnalysis.ts`: Nova fórmula de ordenação de pressão/esforço considerando a natureza dos fatores dominantes e não-dominantes.
4. `src/utils/scoring.ts`: Calibração da derivação adaptada para que o Adaptado represente as modulações situacionais reais em vez de espelhar o natural.
5. `src/components/IndicadoresAdaptacaoCard.tsx`: Renderização contextual dos 3 traços e do estado de alinhamento quando a tensão for baixa.
