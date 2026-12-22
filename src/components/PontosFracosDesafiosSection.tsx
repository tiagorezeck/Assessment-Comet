import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Info,
  CheckCircle2,
  Filter,
  Sparkles,
  Target,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { RadarCharacteristicItem } from '../utils/discRadarScores';
import { T } from '../data/discData';
import { DISC_BAND_LIMITS } from '../utils/discScale';

export interface PontosFracosReportChunk {
  type: 'pontos_fracos' | 'comportamentos_baixos';
  startIndex?: number;
  endIndex?: number;
  title?: string;
  subtitle?: string;
  partBadge?: string;
}

export interface PontosFracosDesafiosSectionProps {
  pontosFracos: RadarCharacteristicItem[];
  pontosFortes: RadarCharacteristicItem[];
  reportChunk?: PontosFracosReportChunk;
}

// Orientações práticas e riscos detalhados para cada um dos 28 pontos fracos mapeados (7 por fator DISC)
const ORIENTACOES_PONTOS_FRACOS: Record<string, { riscos: string; mitigacao: string }> = {
  // ── D — Dominância (1 a 7) ──
  Impaciência: {
    riscos: 'Pressionar excessivamente colegas e fornecedores, atropelar etapas cruciais de planejamento e gerar ansiedade no time.',
    mitigacao: 'Estabeleça marcos intermediários visíveis. Ao sentir urgência impulsiva, pratique uma pausa de 10 minutos antes de cobrar ou intervir.',
  },
  Autoritarismo: {
    riscos: 'Centralizar deliberações, inibir a autonomia e proatividade da equipe e tomar decisões unilaterais sem validar impactos com quem executa.',
    mitigacao: 'Adote a regra de escutar 2 a 3 pontos de vista de liderados antes de bater o martelo. Promova reuniões de cocriação com escuta ativa.',
  },
  Impulsividade: {
    riscos: 'Agir por instinto sob calor do momento, assumir compromissos sem avaliar capacidade técnica ou prazos e gerar retrabalho estratégico.',
    mitigacao: 'Implemente uma lista de checagem obrigatória de 3 perguntas prévias: "Temos os recursos?", "Qual o pior cenário?", "Quem precisa validar?".',
  },
  Intolerância: {
    riscos: 'Demonstrar irritação visível com erros operacionais, frustrar talentos em aprendizado e criar clima de tensão defensiva na equipe.',
    mitigacao: 'Encare falhas como oportunidades de calibragem de processo. Separe a pessoa do problema e forneça feedbacks descritivos e neutros.',
  },
  'Agressividade na comunicação': {
    riscos: 'Expressão excessivamente ríspida, confrontadora ou cortante, percebida pela equipe como ataque pessoal e gerando retração dos liderados.',
    mitigacao: 'Module o tom de voz e calibre a linguagem para focar exclusivamente nos fatos e metas, evitando adjetivações sobre comportamentos pessoais.',
  },
  'Necessidade excessiva de controle': {
    riscos: 'Centralização obsessiva de deliberações e microgerenciamento de etapas, sufocando a delegação e gerando sobrecarga executiva pessoal.',
    mitigacao: 'Pratique a delegação com níveis de autonomia: defina claramente o resultado esperado, os limites de orçamento e prazos de checagem pontuais.',
  },
  'Dificuldade de ouvir opiniões contrárias': {
    riscos: 'Resistência a ponderações divergentes, fechando-se em sua convicção inicial sem validar outros pontos de vista e ignorando alertas da equipe.',
    mitigacao: 'Institua o papel do "advogado do diabo" em reuniões decisórias e force a si mesmo a resumir o argumento contrário antes de contrapor.',
  },

  // ── I — Influência (8 a 14) ──
  Desorganização: {
    riscos: 'Perder prazos contratuais, esquecer alinhamentos verbais, extraviar documentos e sobrecarregar colegas com emergências evitáveis.',
    mitigacao: 'Substitua anotações dispersas por uma única ferramenta Kanban ou agenda digital. Reserve os primeiros 15 minutos do dia para organizar prioridades.',
  },
  Dispersão: {
    riscos: 'Abrir dezenas de frentes simultâneas e ter dificuldade em concluir entregas fundamentais (alto início, baixa finalização).',
    mitigacao: 'Adote o método "Uma Prioridade Diária" e blocos de foco de 50 minutos sem notificações de mensagens ou redes sociais.',
  },
  Exagero: {
    riscos: 'Superestimar projeções de vendas ou prazos otimistas, criar expectativas irreais e frustrar clientes e parceiros com promessas que não se sustentam.',
    mitigacao: 'Peça a um colega de perfil analítico (C) para revisar estimativas com números mais conservadores antes de apresentar prazos ou promessas.',
  },
  'Busca por aprovação': {
    riscos: 'Evitar posicionamentos impopulares necessários, dizer "sim" a tudo para agradar e postergar demissões ou correções de rumo.',
    mitigacao: 'Lembre-se de que liderança de excelência exige respeito e integridade, não aprovação unânime. Pratique dizer não com cordialidade e justificativa técnica.',
  },
  'Falar sem avaliar consequências': {
    riscos: 'Excesso de espontaneidade verbal, compartilhando impressões precipitadas ou sigilosas que geram ruídos organizacionais e desgastes na equipe.',
    mitigacao: 'Pratique a regra dos 3 segundos antes de responder a questionamentos polêmicos: avalie se o comentário é oportuno, verdadeiro e agregador.',
  },
  'Prometer mais do que consegue cumprir': {
    riscos: 'Dificuldade em dizer não no entusiasmo de ajudar ou fechar negócios, assumindo volumes inatingíveis e gerando frustração nos clientes.',
    mitigacao: 'Nunca feche prazos de imediato no calor do diálogo. Responda: "Vou avaliar meu cronograma de entregas e confirmo em até 2 horas".',
  },
  'Dificuldade de manter o foco': {
    riscos: 'Tédio rápido com tarefas rotineiras, repetitivas ou detalhistas, buscando constante estímulo de novidade e abandonando o acompanhamento.',
    mitigacao: 'Alterne blocos de trabalho metódico com tarefas criativas e conte com apoio de pares mais estruturados para auditorias de fechamento.',
  },

  // ── S — Estabilidade (15 a 21) ──
  'Resistência a mudanças': {
    riscos: 'Relutar em adotar novas ferramentas, manter processos obsoletos por apego à rotina e atrasar a modernização da área.',
    mitigacao: 'Participe de pilotos em escala reduzida antes da virada definitiva. Pergunte: "Qual o benefício real que esta inovação trará a médio prazo?".',
  },
  Passividade: {
    riscos: 'Aguardar ordens explícitas para agir, não sinalizar riscos evidentes e perder chances de ascensão por falta de posicionamento.',
    mitigacao: 'Assuma a responsabilidade por trazer ao menos uma proposta de melhoria ou solução pronta em cada reunião semanal da equipe.',
  },
  'Dificuldade de confrontação': {
    riscos: 'Guardar descontentamentos até virarem ressentimento, aceitar sobrecargas injustas e permitir que desvios de conduta persistam sem correção.',
    mitigacao: 'Utilize a estrutura de Comunicação Não Violenta: Fato observado -> Impacto sentido -> Pedido claro de ajuste.',
  },
  Indecisão: {
    riscos: 'Prolongar dilemas por medo de errar, paralisar fluxos que dependem do seu aval e perder o timing ideal de mercado.',
    mitigacao: 'Adote o princípio de Colin Powell: tome decisões quando tiver entre 40% e 70% das informações necessárias. Menos é arriscado, mais é atraso.',
  },
  'Evitar conflitos': {
    riscos: 'Omissão de posicionamentos críticos cruciais por aversão ao debate tenso, permitindo que problemas pequenos se transformem em crises graves.',
    mitigacao: 'Encare o conflito saudável como fonte de inovação e clareza. Estabeleça alinhamentos individuais prévios antes de discussões coletivas.',
  },
  'Dificuldade de dizer não': {
    riscos: 'Sobrecarga pessoal por aceitar demandas externas desmedidas, priorizando as necessidades alheias sobre as próprias entregas prioritárias.',
    mitigacao: 'Adote a frase reflexiva: "Para dizer sim a essa nova demanda, a qual outra prioridade já combinada terei de dizer não?".',
  },
  'Dependência excessiva de segurança': {
    riscos: 'Bloqueio operacional quando não há garantias totais de previsibilidade, suporte gerencial imediato e ausência completa de risco.',
    mitigacao: 'Defina planos de contingência simples (Plano B) para cenários incertos, aprendendo a operar com graus razoáveis de tolerância ao erro.',
  },

  // ── C — Conformidade (22 a 28) ──
  Perfeccionismo: {
    riscos: 'Gastar 80% do tempo lapidando os últimos 5% de detalhes não perceptíveis pelo cliente, estourando prazos e esgotando a energia.',
    mitigacao: 'Defina o critério de "Pronto e Excelente" antes de começar a tarefa e entregue na versão 1.0 funcional para colher feedback rápido.',
  },
  'Excesso de análise': {
    riscos: 'Ficar travado na busca por dados sem fim, pedir relatórios repetidos e atrasar a entrega prática por querer uma certeza absoluta que não existe.',
    mitigacao: 'Defina um prazo limite para a fase de pesquisa. Quando esse tempo terminar, tome e comunique a decisão com os dados que já tem.',
  },
  Rigidez: {
    riscos: 'Inflexibilidade em regras formais mesmo quando a exceção seria o caminho mais inteligente, gerando atrito burocrático com pares e clientes.',
    mitigacao: 'Avalie a regra sob a ótica do resultado final: "Essa exigência agrega valor real ou é apenas apego formal ao procedimento?".',
  },
  'Criticismo excessivo': {
    riscos: 'Foco desproporcional nas falhas e imperfeições alheias, minando a motivação e a iniciativa da equipe com apontamentos desmedidos.',
    mitigacao: 'Equilibre sua análise usando a proporção 3:1 (três reconhecimentos legítimos de acerto para cada apontamento técnico corretivo).',
  },
  'Excesso de cautela': {
    riscos: 'Lentidão executiva motivada pelo medo de errar, postergando decisões essenciais de inovação e perdendo janelas competitivas.',
    mitigacao: 'Classifique riscos entre reversíveis e irreversíveis: para riscos de baixo custo de reversão, opte pela velocidade de experimentação.',
  },
  'Dificuldade de agir com informações incompletas': {
    riscos: 'Bloqueio perante cenários de ambiguidade, recusando-se a deliberar sem certeza estatística absoluta e atrasando respostas ao mercado.',
    mitigacao: 'Pratique decisões baseadas em hipóteses testáveis rápidas, validando premissas fundamentais com amostras mínimas.',
  },
  'Foco excessivo nos detalhes': {
    riscos: 'Mergulho em minúcias secundárias, perdendo a visão estratégica do todo, o ritmo de entrega e o objetivo global do negócio.',
    mitigacao: 'Comece todo projeto escrevendo em uma linha qual é o impacto principal desejado. Periodicamente faça a pergunta: "Isso afeta o resultado macro?".',
  },
};

// Orientações para comportamentos baixos dos pontos fortes (quando score < 50%)
const ORIENTACOES_FORCAS_BAIXAS: Record<string, { impacto: string; comoAtivar: string }> = {
  // ── D — Dominância ──
  Determinação: {
    impacto: 'Tendência a desistir precocemente diante de obstáculos severos ou aceitar acomodação perante metas arrojadas.',
    comoAtivar: 'Defina marcos inegociáveis de entrega e compartilhe o compromisso publicamente com seus pares para gerar disciplina de conclusão.',
  },
  Assertividade: {
    impacto: 'Dificuldade de defender posições, colocar limites firmes ou expressar discordâncias de forma clara e respeitosa.',
    comoAtivar: 'Pratique expor seu ponto de vista logo no início dos debates, usando frases diretas como "Minha recomendação técnica é...".',
  },
  Decisão: {
    impacto: 'Hesitação na resolução de impasses operacionais, aguardando que terceiros assumam a responsabilidade da deliberação.',
    comoAtivar: 'Adote uma regra de tempo: para decisões de rotina, estabeleça um limite máximo de 15 minutos para ponderar e bater o martelo.',
  },
  Competitividade: {
    impacto: 'Falta de ambição ou baixo ímpeto para superar metas desafiadoras, aceitando o nível médio de entrega.',
    comoAtivar: 'Estabeleça desafios pessoais e métricas de auto-superação semanais, comparando seu progresso atual com seus melhores desempenhos.',
  },
  Autoconfiança: {
    impacto: 'Dúvidas constantes sobre a própria capacidade, postura retraída em negociações e receio de defender teses estratégicas.',
    comoAtivar: 'Mantenha um registro factual de realizações passadas bem-sucedidas e treine sustentar sua fala sem pedir desculpas prévias.',
  },
  Ousadia: {
    impacto: 'Aversão excessiva a riscos calculados, perdendo chances de inovação pioneira por receio de experimentar caminhos novos.',
    comoAtivar: 'Reserve 10% do seu esforço para testar iniciativas inovadoras em ambiente controlado, onde falhas não comprometam a operação.',
  },
  Dinamismo: {
    impacto: 'Ritmo excessivamente pausado, lentidão para colocar projetos em movimento e perda de tração competitiva.',
    comoAtivar: 'Defina metas diárias de curto prazo e adote a regra dos 2 minutos: se uma tarefa leva menos de 2 minutos, execute imediatamente.',
  },

  // ── I — Influência ──
  Comunicação: {
    impacto: 'Ruídos de comunicação, falta de clareza nos alinhamentos ou isolamento dos colegas de projeto.',
    comoAtivar: 'Cheque o entendimento após reuniões: "Para garantir que estamos alinhados, você pode me resumir o que combinamos como próximos passos?".',
  },
  Persuasão: {
    impacto: 'Dificuldade em convencer pessoas, conseguir apoio para novas ideias ou mobilizar equipes em torno de seus projetos.',
    comoAtivar: 'Conecte sua ideia aos interesses e dores do interlocutor antes de falar dos aspectos técnicos. Pergunte mais e ouça com atenção.',
  },
  Sociabilidade: {
    impacto: 'Distanciamento relacional, dificuldade de articular redes de apoio ou integrar-se a novos grupos de trabalho.',
    comoAtivar: 'Dedique 15 minutos por dia para interações informais com colegas, demonstrando interesse genuíno por suas áreas de atuação.',
  },
  Entusiasmo: {
    impacto: 'Postura desanimada ou fria ao apresentar propostas, reduzindo a adesão emocional e o engajamento coletivo.',
    comoAtivar: 'Identifique o benefício transformador do projeto e compartilhe essa visão positiva com energia ao abrir apresentações.',
  },
  Otimismo: {
    impacto: 'Foco exagerado em dificuldades e barreiras, gerando clima de pessimismo ou descrença nas soluções propostas.',
    comoAtivar: 'Ao identificar um problema, force a formulação de pelo menos duas saídas viáveis antes de compartilhar o alerta com o time.',
  },
  Expressividade: {
    impacto: 'Comunicação monótona ou excessivamente contida, dificultando a leitura de seus sentimentos e motivações pelos outros.',
    comoAtivar: 'Utilize linguagem corporal mais aberta, faça contato visual direto e varie a entonação da voz para enfatizar pontos-chave.',
  },
  Carisma: {
    impacto: 'Dificuldade de gerar magnetismo pessoal e empatia imediata, tornando a liderança puramente transacional.',
    comoAtivar: 'Pratique a presença plena: ouça com atenção total sem consultar celular ou tela durante conversas individuais.',
  },

  // ── S — Estabilidade ──
  Paciência: {
    impacto: 'Precipitação em cobrar resultados de processos que exigem tempo de maturação, gerando desmotivação nas pessoas.',
    comoAtivar: 'Reconheça que cada perfil tem uma velocidade natural de aprendizado e assimilação. Defina expectativas temporais realistas.',
  },
  Estabilidade: {
    impacto: 'Oscilações abruptas no método de trabalho, criando insegurança no time sobre prioridades.',
    comoAtivar: 'Mantenha a base de processos estável e só altere metodologias após comprovação factual da necessidade.',
  },
  Cooperação: {
    impacto: 'Tendência ao individualismo operacional, resistência em compartilhar recursos ou apoiar colegas em sobrecarga.',
    comoAtivar: 'Pergunte ativamente aos pares: "Como posso colaborar com a sua entrega nesta semana?". Integre-se aos rituais coletivos.',
  },
  Lealdade: {
    impacto: 'Fragilidade nos vínculos de confiança, oscilação de compromisso com o time diante das primeiras dificuldades.',
    comoAtivar: 'Cumpra integralmente acordos verbais firmados e defenda publicamente os interesses e a reputação do seu time.',
  },
  Empatia: {
    impacto: 'Interpretar tudo sob ótica puramente fria ou transacional, gerando afastamento emocional e falta de engajamento do time.',
    comoAtivar: 'Pergunte genuinamente como as pessoas estão antes de entrar na pauta técnica. Dedique tempo para entender o lado humano do trabalho.',
  },
  Constância: {
    impacto: 'Variação excessiva na cadência ou na qualidade das entregas, gerando incerteza sobre o que esperar do seu trabalho.',
    comoAtivar: 'Crie rotinas e rituais diários fixos que sustentem a qualidade mesmo nos dias em que a motivação emocional estiver baixa.',
  },
  Acolhimento: {
    impacto: 'Ambiente percebido como hostil ou impessoal, dificultando a abertura dos colegas para pedir ajuda ou relatar erros.',
    comoAtivar: 'Receba novas ideias e relatos com postura receptiva e sem julgamento precipitado, demonstrando abertura para apoiar.',
  },

  // ── C — Conformidade ──
  Análise: {
    impacto: 'Decisões tomadas no "achismo" sem dados de sustentação, com alto risco de erro estratégico.',
    comoAtivar: 'Antes de tomar qualquer decisão estrutural, busque ao menos duas fontes confiáveis de dados e cruze as evidências.',
  },
  Precisão: {
    impacto: 'Erros materiais em planilhas, relatórios ou códigos, retrabalho frequente e perda de confiança técnica.',
    comoAtivar: 'Use uma lista simples de revisão final e confira amostras antes de enviar suas entregas.',
  },
  Critério: {
    impacto: 'Aceitação de padrões frouxos de qualidade, avaliações inconsistentes e tolerância com entregas incompletas.',
    comoAtivar: 'Defina critérios claros de qualidade e aprovação antes de começar qualquer projeto relevante.',
  },
  Organização: {
    impacto: 'Perda de tempo procurando informações, retrabalho por esquecimento e sensação constante de caos.',
    comoAtivar: 'Organize seus arquivos digitais por pastas padronizadas e encerre o expediente deixando o espaço de trabalho em ordem para o dia seguinte.',
  },
  Planejamento: {
    impacto: 'Atuação constante em modo "apagar incêndios", sem antecipar riscos ou mapear etapas antes de começar.',
    comoAtivar: 'Separe um horário nas sextas-feiras à tarde para desenhar o cronograma da semana seguinte com prazos e planos alternativos.',
  },
  Disciplina: {
    impacto: 'Dificuldade para seguir combinados, quebra recorrente de procedimentos e atrasos frequentes.',
    comoAtivar: 'Cumpra os combinados e etapas até o fim antes de sugerir mudanças na forma de trabalhar.',
  },
  Conformidade: {
    impacto: 'Exposição desnecessária a riscos legais, regulatórios ou de auditoria por deixar de seguir regras importantes.',
    comoAtivar: 'Mantenha-se em dia com as normas do setor e tire dúvidas com especialistas sempre que houver alguma questão legal ou de regra.',
  },
};

export const PontosFracosDesafiosSection: React.FC<PontosFracosDesafiosSectionProps> = ({
  pontosFracos,
  pontosFortes,
  reportChunk,
}) => {
  const [filterImpacto, setFilterImpacto] = useState<'todos' | 'alto' | 'medio' | 'baixo'>('todos');

  // Ordena todos os 28 pontos fracos do gráfico integrado da maior intensidade para a menor
  const pontosFracosOrdenados = useMemo(() => {
    return [...pontosFracos].sort((a, b) => b.current - a.current);
  }, [pontosFracos]);

  const pontosFracosFiltrados = useMemo(() => {
    if (filterImpacto === 'todos') return pontosFracosOrdenados;
    return pontosFracosOrdenados.filter((p) => p.impacto === filterImpacto);
  }, [pontosFracosOrdenados, filterImpacto]);

  // Comportamentos abaixo da Linha de Energia 50 (ou menores ordenados)
  const comportamentosBaixos = useMemo(() => {
    const menores = [...pontosFortes].sort((a, b) => a.current - b.current);
    const abaixo50 = menores.filter((p) => p.current <= DISC_BAND_LIMITS.BAIXO_MAX);
    // Garante no mínimo 4 e no máximo 6 comportamentos para o plano de desenvolvimento
    if (abaixo50.length < 4) {
      return menores.slice(0, 6);
    }
    return abaixo50;
  }, [pontosFortes]);

  // Se reportChunk for fornecido, renderiza apenas o bloco A4 correspondente
  if (reportChunk && reportChunk.type === 'pontos_fracos') {
    const start = reportChunk.startIndex ?? 0;
    const end = reportChunk.endIndex ?? 6;
    const chunkCards = pontosFracosOrdenados.slice(start, end);

    return (
      <div className="space-y-3">
        {/* Header editorial da parte do relatório */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-2 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60 flex items-center gap-1">
                <ShieldAlert className="w-3 h-3" />
                Sabotadores Comportamentais
              </span>
              {reportChunk.partBadge && (
                <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                  {reportChunk.partBadge}
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white tracking-tight">
              {reportChunk.title || 'Diagnóstico de Sabotadores & Padrões Limitantes'}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              {reportChunk.subtitle || 'Análise dos padrões limitantes que demandam atenção preventiva e estratégias de mitigação.'}
            </p>
          </div>
        </div>

        {/* Grid de 2 colunas com cards legíveis e confortáveis */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {chunkCards.map((item, idx) => {
            const actualIndex = start + idx;
            const perfilCor = T[item.perfil]?.hex || '#ef4444';
            const orientacao = ORIENTACOES_PONTOS_FRACOS[item.caracteristica] || {
              riscos: 'Pode gerar sobrecarga, desalinhamento de expectativas ou conflito interpessoal se mantido sob alta pressão.',
              mitigacao: 'Adote pausas de reflexão antes de agir, solicite alinhamento frequente com pares e calibre o impacto das suas decisões.',
            };
            const isAlto = item.current >= DISC_BAND_LIMITS.MUITO_ALTO_MIN;
            const isMedio =
              item.current >= DISC_BAND_LIMITS.ALTO_MIN &&
              item.current < DISC_BAND_LIMITS.MUITO_ALTO_MIN;

            return (
              <div
                key={item.order}
                className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-2xs"
                style={{
                  borderLeftWidth: '4px',
                  borderLeftColor: isAlto ? '#e11d48' : isMedio ? '#f59e0b' : '#64748b',
                }}
              >
                {/* Header do Card */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                      <span className="text-[10px] font-black font-mono text-slate-400">
                        #{actualIndex + 1}
                      </span>
                      <span
                        className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded text-white font-mono"
                        style={{ backgroundColor: perfilCor }}
                      >
                        {item.perfilNome}
                      </span>
                      <span
                        className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                          isAlto
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            : isMedio
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {isAlto ? 'Alto Risco' : isMedio ? 'Risco Moderado' : 'Sob Controle'}
                      </span>
                    </div>

                    <h4 className="text-xs font-black text-slate-900 dark:text-white leading-tight truncate">
                      {item.caracteristica}
                    </h4>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-base font-black font-mono ${
                        isAlto ? 'text-rose-600' : isMedio ? 'text-amber-600' : 'text-slate-600'
                      }`}
                    >
                      {item.current}%
                    </span>
                    <span className="block text-[9px] text-slate-400 font-medium leading-none">
                      Atual
                    </span>
                  </div>
                </div>

                {/* Régua de Intensidade e Comparativo */}
                <div className="space-y-0.5">
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isAlto ? 'bg-rose-500' : isMedio ? 'bg-amber-500' : 'bg-slate-400'
                      }`}
                      style={{ width: `${item.current}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    <span>Nat: <strong>{item.natural}%</strong></span>
                    <span>Adapt: <strong>{item.adapted}%</strong></span>
                    <span className={item.delta > 0 ? 'text-rose-600 font-bold' : 'text-slate-400'}>
                      Δ {item.delta > 0 ? `+${item.delta}%` : `${item.delta}%`}
                    </span>
                  </div>
                </div>

                {/* Riscos no Trabalho */}
                <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug space-y-0.5 bg-slate-50/80 dark:bg-slate-800/50 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
                  <span className="font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1 text-[10px] uppercase tracking-wider">
                    <AlertTriangle className="w-3 h-3" />
                    Risco no Trabalho:
                  </span>
                  <p className="line-clamp-2">
                    {orientacao.riscos}
                  </p>
                </div>

                {/* Estratégia de Mitigação */}
                <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug space-y-0.5 bg-emerald-50/50 dark:bg-emerald-950/20 p-2 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 text-[10px] uppercase tracking-wider">
                    <CheckCircle2 className="w-3 h-3" />
                    Mitigação Prática:
                  </span>
                  <p className="line-clamp-2">
                    {orientacao.mitigacao}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Se reportChunk for de comportamentos baixos
  if (reportChunk && reportChunk.type === 'comportamentos_baixos') {
    return (
      <div className="space-y-3">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-2">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-800/60 flex items-center gap-1">
              <Target className="w-3 h-3" />
              Desenvolvimento de Pontos Pouco Ativados
            </span>
            <span className="text-[10px] text-slate-400 font-semibold">
              Oportunidades de Expansão
            </span>
          </div>
          <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white tracking-tight">
            Pontos Fortes com Baixa Ativação que Podem Ser Desenvolvidos
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
            Habilidades positivas com pontuação reduzida (&lt; 50%). Quando aparecem com pouca força, podem gerar pontos cegos ou reduzir sua flexibilidade diante de exigências diferentes no trabalho.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {comportamentosBaixos.slice(0, 6).map((item, idx) => {
            const perfilCor = T[item.perfil]?.hex || '#10b981';
            const orientacao = ORIENTACOES_FORCAS_BAIXAS[item.caracteristica] || {
              impacto: 'Baixa ativação deste comportamento positivo reduz a versatilidade de resposta.',
              comoAtivar: 'Identifique situações específicas onde esta força é necessária e pratique pequenas ações deliberadas.',
            };

            return (
              <div
                key={item.order}
                className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-2xs"
                style={{
                  borderLeftWidth: '4px',
                  borderLeftColor: '#f59e0b',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                      <span className="text-[10px] font-black font-mono text-slate-400">
                        #{idx + 1}
                      </span>
                      <span
                        className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded text-white font-mono"
                        style={{ backgroundColor: perfilCor }}
                      >
                        {item.perfilNome}
                      </span>
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300">
                        Sub-Ativado
                      </span>
                    </div>

                    <h4 className="text-xs font-black text-slate-900 dark:text-white leading-tight truncate">
                      {item.caracteristica}
                    </h4>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-base font-black font-mono text-amber-600 dark:text-amber-400">
                      {item.current}%
                    </span>
                    <span className="block text-[9px] text-slate-400 font-medium leading-none">
                      Intensidade
                    </span>
                  </div>
                </div>

                <div className="space-y-0.5">
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full"
                      style={{ width: `${Math.max(8, item.current)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>Nat: {item.natural}%</span>
                    <span>Adapt: {item.adapted}%</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug space-y-0.5 bg-amber-50/50 dark:bg-amber-950/20 p-2 rounded-xl border border-amber-100 dark:border-amber-900/40">
                  <span className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1 text-[10px] uppercase tracking-wider">
                    <AlertTriangle className="w-3 h-3" />
                    Impacto da Baixa Intensidade:
                  </span>
                  <p className="line-clamp-2">
                    {orientacao.impacto}
                  </p>
                </div>

                <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug space-y-0.5 bg-emerald-50/50 dark:bg-emerald-950/20 p-2 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                  <span className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1 text-[10px] uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" />
                    Como Desenvolver:
                  </span>
                  <p className="line-clamp-2">
                    {orientacao.comoAtivar}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* ========================================================================= */}
      {/* 1. MAPEAMENTO EXPLICATIVO DE TODOS OS 28 PONTOS FRACOS DO GRÁFICO INTEGRADO */}
      {/* ========================================================================= */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                Gráfico Comportamental Integrado
              </span>
              <span className="text-xs text-slate-400 font-semibold">
                28 Padrões Mapeados (7 por Fator DISC)
              </span>
            </div>
            <h3 className="text-lg md:text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span>Diagnóstico Detalhado de TODOS os 28 Pontos Fracos</span>
            </h3>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Análise aprofundada de todos os sabotadores comportamentais mapeados no gráfico integrado, com pontuações comparativas, riscos associados e plano de mitigação preventiva.
            </p>
          </div>

          {/* Filtros de Impacto */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start sm:self-auto">
            <button
              onClick={() => setFilterImpacto('todos')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterImpacto === 'todos'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Todos ({pontosFracos.length})
            </button>
            <button
              onClick={() => setFilterImpacto('alto')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                filterImpacto === 'alto'
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              Alto Impacto ({pontosFracosOrdenados.filter((p) => p.impacto === 'alto').length})
            </button>
            <button
              onClick={() => setFilterImpacto('medio')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterImpacto === 'medio'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40'
              }`}
            >
              Moderados ({pontosFracosOrdenados.filter((p) => p.impacto === 'medio').length})
            </button>
            <button
              onClick={() => setFilterImpacto('baixo')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterImpacto === 'baixo'
                  ? 'bg-slate-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Baixo ({pontosFracosOrdenados.filter((p) => p.impacto === 'baixo').length})
            </button>
          </div>
        </div>

        {/* Grid dos Cards de Pontos Fracos (Em duas colunas) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pontosFracosFiltrados.map((item, idx) => {
            const perfilCor = T[item.perfil]?.hex || '#ef4444';
            const orientacao = ORIENTACOES_PONTOS_FRACOS[item.caracteristica] || {
              riscos: 'Padrão reativo sob pressão que pode prejudicar a fluidez do time.',
              mitigacao: 'Pratique a auto-observação e peça feedbacks frequentes para calibrar o impacto com o time.',
            };

            const isAlto = item.impacto === 'alto';
            const isMedio = item.impacto === 'medio';

            return (
              <div
                key={item.order}
                className={`p-5 rounded-2xl bg-white dark:bg-slate-800/90 border transition-all shadow-2xs hover:shadow-sm space-y-4 ${
                  isAlto
                    ? 'border-rose-300 dark:border-rose-800/80 bg-linear-to-b from-rose-50/20 to-transparent dark:from-rose-950/20'
                    : isMedio
                    ? 'border-amber-200 dark:border-amber-800/70'
                    : 'border-slate-200/90 dark:border-slate-700/80'
                }`}
                style={{
                  borderLeftWidth: '5px',
                  borderLeftColor: isAlto ? '#ef4444' : isMedio ? '#f59e0b' : perfilCor,
                }}
              >
                {/* Cabeçalho do Card */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-black font-mono text-slate-400">
                        #{idx + 1}
                      </span>
                      <span
                        className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md text-white font-mono"
                        style={{ backgroundColor: perfilCor }}
                      >
                        {item.perfilNome}
                      </span>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                          isAlto
                            ? 'bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 border border-rose-300/60 dark:border-rose-700/60'
                            : isMedio
                            ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 border border-amber-300/60 dark:border-amber-700/60'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {isAlto ? 'Alto Risco / Atenção' : isMedio ? 'Risco Moderado' : 'Sob Controle'}
                      </span>
                    </div>

                    <h4 className="text-base font-black text-slate-900 dark:text-white leading-tight">
                      {item.caracteristica}
                    </h4>
                  </div>

                  {/* Pontuação Atual em Destaque */}
                  <div className="text-right shrink-0">
                    <span
                      className={`text-xl font-black font-mono ${
                        isAlto
                          ? 'text-rose-600 dark:text-rose-400'
                          : isMedio
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {item.current}%
                    </span>
                    <span className="block text-[10px] text-slate-400 font-medium">
                      Atual
                    </span>
                  </div>
                </div>

                {/* Régua de Intensidade e Comparativo */}
                <div className="space-y-1.5 pt-1">
                  <div className="w-full bg-slate-100 dark:bg-slate-700/80 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isAlto
                          ? 'bg-rose-500'
                          : isMedio
                          ? 'bg-amber-500'
                          : 'bg-slate-400 dark:bg-slate-500'
                      }`}
                      style={{ width: `${item.current}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    <span>Natural: <strong>{item.natural}%</strong></span>
                    <span>Adaptado: <strong>{item.adapted}%</strong></span>
                    <span className={item.delta > 0 ? 'text-rose-600 font-bold' : 'text-slate-400'}>
                      Variação: {item.delta > 0 ? `+${item.delta}%` : `${item.delta}%`}
                    </span>
                  </div>
                </div>

                {/* Descrição Explicativa do Ponto Fraco */}
                <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                  <strong className="text-slate-900 dark:text-white font-bold block mb-0.5">
                    Como se manifesta:
                  </strong>
                  {item.descricao}
                </div>

                {/* Riscos no Dia a Dia e Estratégia de Mitigação */}
                <div className="space-y-2 text-xs pt-1 border-t border-slate-100 dark:border-slate-700/60">
                  <div>
                    <span className="font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1 text-[11px] uppercase tracking-wider mb-0.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Riscos e Gargalos no Trabalho:
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                      {orientacao.riscos}
                    </p>
                  </div>

                  <div>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 text-[11px] uppercase tracking-wider mb-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Estratégia de Mitigação Prática:
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                      {orientacao.mitigacao}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. COMPORTAMENTOS BAIXOS DOS PONTOS FORTES QUE PRECISAM SER TRABALHADOS   */}
      {/* ========================================================================= */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-amber-200/90 dark:border-amber-900/50 space-y-6">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-800/60 flex items-center gap-1">
              <Target className="w-3.5 h-3.5" />
              Desenvolvimento de Pontos Pouco Ativados
            </span>
            <span className="text-xs text-slate-400 font-semibold">
              Oportunidades de Expansão
            </span>
          </div>
          <h3 className="text-lg md:text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>Pontos Fortes com Baixa Ativação que Podem Ser Desenvolvidos</span>
          </h3>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Habilidades positivas com pontuação reduzida (&lt; 50%). Quando aparecem com pouca força, podem gerar pontos cegos ou reduzir sua flexibilidade diante de exigências diferentes no trabalho.
          </p>
        </div>

        {/* Grid de Cards dos Comportamentos Baixos (Um abaixo do outro) */}
        <div className="grid grid-cols-1 gap-4">
          {comportamentosBaixos.map((item, idx) => {
            const perfilCor = T[item.perfil]?.hex || '#10b981';
            const orientacao = ORIENTACOES_FORCAS_BAIXAS[item.caracteristica] || {
              impacto: 'Baixa ativação deste comportamento positivo reduz a versatilidade de resposta.',
              comoAtivar: 'Identifique situações específicas onde esta força é necessária e pratique pequenas ações deliberadas.',
            };

            return (
              <div
                key={item.order}
                className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3.5 shadow-2xs hover:border-amber-300 dark:hover:border-amber-600 transition-colors"
                style={{
                  borderLeftWidth: '5px',
                  borderLeftColor: '#f59e0b',
                }}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-black font-mono text-slate-400">
                        #{idx + 1}
                      </span>
                      <span
                        className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md text-white font-mono"
                        style={{ backgroundColor: perfilCor }}
                      >
                        {item.perfilNome}
                      </span>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300">
                        Intensidade Reduzida
                      </span>
                    </div>

                    <h4 className="text-base font-black text-slate-900 dark:text-white">
                      {item.caracteristica}
                    </h4>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xl font-black font-mono text-amber-600 dark:text-amber-400">
                      {item.current}%
                    </span>
                    <span className="block text-[10px] text-slate-400 font-medium">
                      Intensidade
                    </span>
                  </div>
                </div>

                {/* Barra de Progresso */}
                <div className="space-y-1">
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(8, item.current)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>Natural: {item.natural}%</span>
                    <span>Adaptado: {item.adapted}%</span>
                  </div>
                </div>

                {/* Descrição do Talento Original */}
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                  {item.descricao}
                </p>

                {/* Impacto da Baixa Intensidade e Como Ativar */}
                <div className="space-y-2 pt-2 border-t border-slate-200/80 dark:border-slate-700/60 text-xs">
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
                    <span className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1 text-[11px] uppercase tracking-wider">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Impacto da Baixa Intensidade:
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                      {orientacao.impacto}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50 space-y-1">
                    <span className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1 text-[11px] uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5" />
                      Como Ativar e Desenvolver no Dia a Dia:
                    </span>
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                      {orientacao.comoAtivar}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
