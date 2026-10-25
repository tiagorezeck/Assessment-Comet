# Módulo de Inter-relações DISC — Login Empresa | Assessment COMET

## Status da Implementação: Concluído e Integrado

O módulo **Inter-relações** foi integralmente implementado no sistema **Assessment COMET**, respeitando todas as diretrizes de arquitetura, integridade dos dados, isolamento de empresas e nomenclatura oficial.

---

### 1. Localização e Integração no Login Empresa
- **Aba "Inter-relações"**: Posicionada no `CompanyDashboard.tsx` ao lado da aba **Tabela**, na ordem oficial exata:
  1. *Lista de Colaboradores*
  2. *Tabela*
  3. *Inter-relações* (com badge informativo)
- **Contexto da Empresa**: Utiliza exclusivamente os colaboradores com avaliações DISC concluídas da empresa autenticada (`companyTests`).
- **Validação de Amostra**: Exige no mínimo 2 colaboradores com testes DISC válidos; exibe aviso explicativo caso contrário sem gerar análises fictícias.

---

### 2. As Quatro Categorias Oficiais do Assessment COMET
Todas as relações entre pares são classificadas estritamente em uma das quatro categorias oficiais:
1. **Convergente (Verde `#10B981`)**: Semelhanças comportamentais relevantes, estilo primário compartilhado, alta sintonia, facilidade de alinhamento e atenção a pontos cegos comuns.
2. **Cooperativa (Azul `#2563EB`)**: Diferenças comportamentais que se complementam e potencializam a execução (eixos D+I, D+C, I+S, S+C).
3. **Contrastante (Roxo `#8B5CF6`)**: Diferenças comportamentais expressivas que ampliam as perspectivas do time (eixos D+S e I+C balanceados).
4. **Confrontativo (Vermelho `#EF4444`)**: Potencial de atrito, choque de ritmo ou disputa direta por controle sob estresse (D duplo de alta intensidade, assimetrias extremas sob pressão); traz recomendações claras para gestão sem estigmatizar a relação.

---

### 3. As 9 Seções Oficiais do Relatório do Par
Ao clicar em qualquer conexão no gráfico ou na lista de inter-relações, é gerado o diagnóstico detalhado em tela total:
1. **Identificação da Relação**: Comparativo dos dois colaboradores lado a lado, estilos primários, blends e scores de D, I, S e C.
2. **Como esses perfis podem se relacionar**: Diagnóstico analítico da dinâmica de interação no dia a dia.
3. **Pontos Fortes da Relação**: Lista de sinergias produtivas e complementares.
4. **Pontos de Atenção**: Riscos mapeados, pontos cegos e situações de atrito previsíveis.
5. **Guia Prático de Comunicação A ➔ B**: Como o Colaborador A deve falar com B (recomendações práticas e o que evitar).
6. **Guia Prático de Comunicação B ➔ A**: Como o Colaborador B deve falar com A (direcional, específico e personalizado).
7. **Recomendações para a Gestão do Par**: Orientações ao gestor sobre distribuição de responsabilidades, prazos, critérios de decisão e prevenção de divergências.
8. **Condições para uma Boa Parceria**: Critérios estruturantes para o sucesso do par.
9. **Resumo Executivo da Relação**: Destaque com potencial principal, ponto de atenção prioritário e ação recomendada para a liderança.

---

### 4. Visualização Gráfica Interativa e Disposição em Tela Total
- **Gráfico Interativo**:
  - Nós com cores DISC oficiais, iniciais e tooltip.
  - Conexões coloridas pelas 4 categorias oficiais.
  - Suporte a drag-and-drop de nós, zoom in/out, pan e reset.
  - Destaque automático de conexões ao selecionar um nó ou par.
- **Card de Detalhamento Abaixo do Gráfico**:
  - Posicionado abaixo do gráfico e ocupando a largura total (tela total).
  - Três estados intuitivos:
    - *Visão Geral da Equipe* (métricas gerais, pares de maior sinergia, pares com pontos de atenção).
    - *Foco em um Colaborador* (todas as conexões daquela pessoa com o restante do time).
    - *Diagnóstico do Par Selecionado* (as 9 seções completas com fechamento simples).
