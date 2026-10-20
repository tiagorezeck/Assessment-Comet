# Plano de Implementação — Fit com Cargo Atual & Orientação de Carreira

## Visão Geral
Adicionar o campo de **Cargo / Profissão Atual** no fluxo de cadastro/início da avaliação DISC e calcular o percentual de **Fit Comportamental** com a carreira atual, exibindo na aba Carreira um card dedicado que aponta o nível de afinidade, pontos fortes no cargo, pontos de atenção e recomendações de desenvolvimento ou transição.

## Passos de Implementação
1. **Atualizar o formulário de cadastro / início**:
   - Adicionar o campo `cargoAtual` (ex: Médico, Engenheiro, Professor, Advogado, Desenvolvedor, etc.) juntamente com o nome do participante.
2. **Atualizar o estado global / props do relatório (`Report.tsx`, `CarreiraTab.tsx`)**:
   - Passar o `cargoAtual` para o componente de carreira.
3. **Criar Algoritmo de Fit com o Cargo Atual**:
   - Calcular uma porcentagem de aderência (ex: 78% a 95% baseada na compatibilidade dos fatores DISC atuais com os perfis do banco de carreiras).
   - Gerar orientações práticas: se o fit for alto (>80%), focar em potencialização e maestria; se moderado/baixo, orientar adaptações ou transição estratégica.
4. **Verificação**:
   - Compilar o applet (`compile_applet`).
