import {
  IanAction,
  IanCardType,
  IanContextSnapshot,
  IanExpression,
  IanMood,
  IanMovement,
  IanNavigationContext,
} from '../types';
import { getTestDefinition } from '../../tests/registry';
import { IanAvatarPreferences } from './ianPositionStore';

export interface IanBubbleButton {
  id: string;
  label: string;
  variant: 'primary' | 'secondary' | 'ghost';
  /** Ação de sistema real (navegar, abrir relatório, iniciar teste, abrir PDI) */
  systemAction?: IanAction;
  /** Envia pergunta diretamente para a inteligência central do IAN e abre conversa */
  askIanPrompt?: string;
  /** Dispensa apenas esta orientação sem silenciar o IAN */
  dismissOnly?: boolean;
  /** Solicita confirmação explícita se a ação alterar dados */
  requiresConfirmation?: boolean;
  confirmationText?: string;
}

export interface IanContextualPrompt {
  id: string;
  areaKey: string;
  cardType: Exclude<IanCardType, 'none'>;
  headline: string;
  message: string;
  expression: IanExpression;
  mood: IanMood;
  movement: IanMovement;
  highlightMode: boolean;
  buttons: IanBubbleButton[];
}

const DISMISS_COOLDOWN_MS = 1000 * 60 * 25; // 25 minutos antes de poder sugerir algo parecido
const AUTO_BUBBLE_THROTTLE_MS = 1000 * 14; // Nunca interromper em sequência rápida

function isDismissedRecently(
  prefs: IanAvatarPreferences,
  promptId: string,
  now: number
): boolean {
  const ts = prefs.dismissedPrompts[promptId];
  return typeof ts === 'number' && now - ts < DISMISS_COOLDOWN_MS;
}

function hasCompletedDimension(
  snapshot: IanContextSnapshot,
  dimensionId: string
): boolean {
  const prog = snapshot.dimensionProgress.find((d) => d.dimensionId === dimensionId);
  return Boolean(prog && prog.completedCount > 0);
}

function hasCompletedTest(snapshot: IanContextSnapshot, testId?: string): boolean {
  if (!testId) return false;
  return snapshot.completedRecords.some(
    (r) => r.testId.toLowerCase() === testId.toLowerCase()
  );
}

const formatBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

function resolveOffersContextualPrompt(
  nav: IanNavigationContext,
  snapshot: IanContextSnapshot,
  prefs: IanAvatarPreferences,
  now: number,
  forceManual: boolean
): IanContextualPrompt | null {
  const offerCtx = snapshot.offerContext;
  const offerId = `offers_${snapshot.user.role}_${nav.testId || nav.offersTab || 'main'}`;
  // Na aba Ofertas usamos janela curta (2 min) para não bloquear reaberturas intencionais de Ofertas
  const offerDismissTs = prefs.dismissedPrompts[offerId];
  if (!forceManual && typeof offerDismissTs === 'number' && now - offerDismissTs < 1000 * 60 * 2) {
    return null;
  }

  // Caso Empresa: comparar Créditos Avulsos vs Planos Empresariais
  if (snapshot.user.role === 'empresa') {
    const compSummary = offerCtx?.companyOfferSummary;
    const totalMembers = snapshot.teamSummary?.totalUniqueCollaborators || 0;
    const activePlan = compSummary?.activePlanName;
    const credits = compSummary?.totalRemainingCredits ?? 0;
    const proPlan = compSummary?.activePlans.find((p) => p.id.includes('professional')) || compSummary?.activePlans[0];
    const evoPlan = compSummary?.activePlans.find((p) => p.id.includes('evolution')) || compSummary?.activePlans[1];

    let message = '';
    if (!activePlan || credits <= 3) {
      message = totalMembers <= 3
        ? `Para começar agora sem compromisso anual, Créditos Avulsos funcionam bem para avaliações pontuais. Já se você pretende mapear o time continuamente, o ${proPlan?.name || 'COMET Professional'} (${proPlan ? formatBRL(proPlan.price) : 'anual'}, até ${proPlan?.monthlyPeopleLimit || 10} pessoas/mês) reduz muito o custo por colaborador.`
        : `Com ${totalMembers} colaborador(es) no radar, um plano corporativo como o ${evoPlan?.name || proPlan?.name || 'COMET Professional'} entrega bem mais escala e já libera Matriz do Time e Interrelações; se precisar só de um teste extra pontual, use Créditos Avulsos.`;
    } else {
      message = `Sua empresa já opera com o plano ${activePlan} (${credits} crédito(s) disponível(is)). Neste momento, a melhor oportunidade é comprar Créditos Avulsos apenas para instrumentos extras fora do plano — ou evoluir para um plano maior se o time estiver crescendo.`;
    }

    return {
      id: offerId,
      areaKey: `offers:${nav.offersTab || 'main'}`,
      cardType: 'acao',
      headline: activePlan
        ? `Oportunidade · ${activePlan}`
        : 'Melhor oportunidade para sua empresa',
      message,
      expression: 'explicacao',
      mood: 'analytical',
      movement: 'gesture_explain',
      highlightMode: true,
      buttons: [
        {
          id: 'btn_offer_comp_plans',
          label: 'Ver Planos Empresariais',
          variant: 'primary',
          systemAction: {
            id: 'act_offers_comp_plans',
            type: 'navigate_section',
            label: 'Planos Empresariais',
            sectionId: 'packages',
          },
        },
        {
          id: 'btn_offer_comp_credits',
          label: 'Créditos Avulsos',
          variant: 'secondary',
          systemAction: {
            id: 'act_offers_comp_credits',
            type: 'navigate_section',
            label: 'Créditos Avulsos',
            sectionId: 'individual',
          },
        },
        {
          id: 'btn_offer_comp_ask',
          label: 'Simular com IAN',
          variant: 'secondary',
          askIanPrompt:
            'Analisando o momento atual da minha empresa, créditos restantes e número de colaboradores, o que vale mais a pena agora: créditos avulsos ou contratar/atualizar um plano empresarial?',
        },
      ],
    };
  }

  // Caso Pessoal com teste específico em foco (ex: usuário clicou para liberar Big Six ou IE)
  if (nav.testId) {
    const def = getTestDefinition(nav.testId);
    const suggestion = offerCtx?.standaloneSuggestions.find((s) => s.id === nav.testId);
    const areaPkg = offerCtx?.activePackages.find(
      (p) =>
        p.selectionRule === 'fixed' &&
        p.testIds.includes(nav.testId!) &&
        p.testIds.length <= 6
    );
    const fivePkg = offerCtx?.activePackages.find((p) => p.id === 'comet_five');

    if (def) {
      const priceStr = suggestion ? formatBRL(suggestion.price) : formatBRL(def.defaultPrice);
      const msg = areaPkg
        ? `Você pode liberar ${def.shortName} avulso por ${priceStr}. Mas atenção: o pacote ${areaPkg.name} entrega todos os ${areaPkg.testIds.length} testes de ${def.dimensionName} por ${formatBRL(areaPkg.price)}, reduzindo bastante o valor por instrumento — e o ${fivePkg?.name || 'COMET FIVE'} cobre 1 teste de cada área.`
        : `Você pode adquirir ${def.shortName} como teste avulso por ${priceStr} ou aproveitar um pacote como ${fivePkg?.name || 'COMET FIVE'} / COMET Selection (10% off a cada 5 testes) se quiser mapear mais de uma área.`;

      return {
        id: offerId,
        areaKey: `offers:test:${def.id}`,
        cardType: 'escolha',
        headline: `Melhor forma de liberar ${def.shortName}`,
        message: msg,
        expression: 'explicacao',
        mood: 'analytical',
        movement: 'gesture_explain',
        highlightMode: true,
        buttons: [
          {
            id: 'btn_offer_test_single',
            label: `Teste Avulso (${priceStr})`,
            variant: 'primary',
            systemAction: {
              id: 'act_offers_single',
              type: 'navigate_section',
              label: 'Ver Testes Avulsos',
              sectionId: 'individual',
              testId: def.id,
            },
          },
          ...(areaPkg
            ? [
                {
                  id: 'btn_offer_test_pkg',
                  label: `Pacote ${areaPkg.name}`,
                  variant: 'secondary' as const,
                  systemAction: {
                    id: 'act_offers_pkg',
                    type: 'navigate_section' as const,
                    label: 'Ver Pacotes',
                    sectionId: 'packages',
                    testId: areaPkg.id,
                  },
                },
              ]
            : []),
          {
            id: 'btn_offer_test_ask',
            label: 'Comparar com IAN',
            variant: 'secondary',
            askIanPrompt: `Quero liberar ${def.name}. Para o meu momento atual, vale mais pegar avulso por ${priceStr}, um pacote da área ou o COMET FIVE?`,
          },
        ],
      };
    }
  }

  // Caso Pessoal geral (entrou na aba/tela de Ofertas)
  const unlockedCount = offerCtx?.unlockedCount ?? snapshot.unlockedTestIds.length;
  const completedCount = snapshot.completedRecords.length;
  const missingDims = offerCtx?.missingDimensionNames || [];
  const fivePkg = offerCtx?.activePackages.find((p) => p.id === 'comet_five');
  const firstSug = offerCtx?.standaloneSuggestions[0];
  const emoPkg = offerCtx?.activePackages.find((p) => p.id === 'comet_emotion');
  const originPkg = offerCtx?.activePackages.find((p) => p.id === 'comet_origin');
  const infinityPkg = offerCtx?.activePackages.find((p) => p.id === 'comet_infinity');

  let headline = 'Oportunidades para o seu momento';
  let message = '';

  if (completedCount === 0 && unlockedCount <= 2) {
    headline = 'Por onde começar com melhor custo-benefício';
    message = `Como você está no início da jornada, há 3 caminhos inteligentes agora: escolher 1 Teste Avulso focado (ex.: ${firstSug ? `${firstSug.shortName} por ${formatBRL(firstSug.price)}` : 'Inteligência Emocional ou Big Six'}), garantir o ${fivePkg?.name || 'COMET FIVE'} (${fivePkg ? formatBRL(fivePkg.price) : 'R$ 698'} em 12x com 1 teste de cada área) ou ir direto ao COMET Imersão/Infinity se quiser a visão completa.`;
  } else if (unlockedCount < 10) {
    const dimPreview = missingDims.slice(0, 3).join(', ');
    const suggestedPkg = missingDims.includes('Emocional')
      ? emoPkg
      : missingDims.includes('Origem')
      ? originPkg
      : fivePkg;
    headline = 'Onde está seu maior ganho agora';
    message = dimPreview
      ? `Você já avançou em parte da jornada, mas ainda faltam áreas como ${dimPreview}. Se quiser resolver só 1 dor imediata, vá de Teste Avulso (${firstSug ? `${firstSug.shortName} por ${formatBRL(firstSug.price)}` : 'em Testes Avulsos'}); para aprofundar uma área inteira pagando bem menos por teste, o pacote ${suggestedPkg?.name || 'COMET FIVE'} é a melhor pedida.`
      : `Para completar seu mapa sem pagar preço cheio item a item, o COMET Selection (10% de desconto a cada 5 testes) ou os pacotes por área oferecem o melhor equilíbrio agora.`;
  } else {
    headline = 'Próximo salto do seu perfil';
    message = `Você já tem ${unlockedCount} instrumentos centrais liberados! Neste ponto, vale pegar apenas Testes Avulsos específicos que ainda faltam ou migrar para o ${infinityPkg?.name || 'COMET Infinity'} (${infinityPkg ? formatBRL(infinityPkg.price) : ''}) para destravar os 20 módulos bônus e aplicações ilimitadas.`;
  }

  return {
    id: offerId,
    areaKey: `offers:${nav.offersTab || 'main'}`,
    cardType: 'escolha',
    headline,
    message,
    expression: 'explicacao',
    mood: 'analytical',
    movement: 'gesture_explain',
    highlightMode: true,
    buttons: [
      {
        id: 'btn_offers_pkgs',
        label: 'Ver Pacotes & Planos',
        variant: 'primary',
        systemAction: {
          id: 'act_offers_pkgs',
          type: 'navigate_section',
          label: 'Pacotes & Planos',
          sectionId: 'packages',
        },
      },
      {
        id: 'btn_offers_single',
        label: 'Ver Testes Avulsos',
        variant: 'secondary',
        systemAction: {
          id: 'act_offers_ind',
          type: 'navigate_section',
          label: 'Testes Avulsos',
          sectionId: 'individual',
        },
      },
      {
        id: 'btn_offers_ask_ian',
        label: 'Qual melhor pra mim?',
        variant: 'secondary',
        askIanPrompt:
          'Analisando o que já concluí e o que tenho liberado agora, qual é a melhor oportunidade para mim neste momento: um teste avulso, um pacote por área, o COMET FIVE ou um plano completo?',
      },
    ],
  };
}

/**
 * Avalia o contexto real do Assessment COMET e determina se há um balão/card
 * contextual relevante para apresentar ao usuário, respeitando frequência e dispensas.
 */
export function resolveContextualPrompt(
  nav: IanNavigationContext | undefined,
  snapshot: IanContextSnapshot,
  prefs: IanAvatarPreferences,
  now: number = Date.now(),
  forceManual: boolean = false
): IanContextualPrompt | null {
  if (!nav) return null;
  if (!forceManual) {
    if (prefs.mutedContextual) return null;
    // Nunca interromper durante um questionário cronometrado em execução
    if (nav.isRunningTest) return null;
  }

  // 1. Reconhecimento prioritário ao concluir uma etapa/teste
  if (nav.justCompletedTestId) {
    const rec = snapshot.completedRecords.find(
      (r) => r.testId.toLowerCase() === nav.justCompletedTestId!.toLowerCase()
    );
    const id = `completed_${nav.justCompletedTestId}`;
    if (forceManual || !isDismissedRecently(prefs, id, now)) {
      return {
        id,
        areaKey: `completed:${nav.justCompletedTestId}`,
        cardType: 'reconhecimento',
        headline: 'Etapa concluída',
        message: rec
          ? `Percebi que você concluiu ${rec.testName}. Quer conhecer o que esse resultado revela na prática?`
          : 'Percebi que você concluiu mais uma etapa. Quer conhecer o que esse resultado revela?',
        expression: 'comemoracao',
        mood: 'celebratory',
        movement: 'celebrate',
        highlightMode: true,
        buttons: [
          ...(rec
            ? [
                {
                  id: 'btn_see_completed',
                  label: 'Sim, quero',
                  variant: 'primary' as const,
                  systemAction: {
                    id: `act_open_${rec.recordId}`,
                    type: 'open_report' as const,
                    label: `Abrir ${rec.shortName}`,
                    recordId: rec.recordId,
                    testId: rec.testId,
                  },
                },
              ]
            : []),
          {
            id: 'btn_ask_completed',
            label: 'Analisar com o IAN',
            variant: rec ? ('secondary' as const) : ('primary' as const),
            askIanPrompt: rec
              ? `Acabei de concluir ${rec.testName}. O que esse resultado revela sobre mim e qual meu próximo passo?`
              : 'Acabei de concluir um teste. O que esse resultado revela?',
          },
          {
            id: 'btn_later',
            label: 'Mais tarde',
            variant: 'ghost',
            dismissOnly: true,
          },
        ],
      };
    }
  }

  // 1b. Ao abrir Ofertas — entra imediatamente recomendando as melhores oportunidades para o momento
  if (nav.area === 'offers') {
    return resolveOffersContextualPrompt(nav, snapshot, prefs, now, forceManual);
  }

  // Controle de frequência para transições comuns de tela
  if (!forceManual && now - prefs.lastAutoBubbleAt < AUTO_BUBBLE_THROTTLE_MS) {
    return null;
  }

  // 2. Ao entrar no PDI
  if (nav.area === 'pdi') {
    const hasDisc = Boolean(snapshot.latestDiscRecord);
    const id = snapshot.hasAnyPdi ? 'pdi_active_step' : 'pdi_intro';
    if (!forceManual && isDismissedRecently(prefs, id, now)) return null;

    if (snapshot.hasAnyPdi) {
      return {
        id,
        areaKey: 'pdi',
        cardType: 'desenvolvimento',
        headline: 'Desenvolvimento ativo',
        message:
          'Chegou a hora de transformar conhecimento em desenvolvimento. Aqui vamos organizar suas prioridades e acompanhar as ações que geram evolução real.',
        expression: 'explicacao',
        mood: 'analytical',
        movement: 'gesture_explain',
        highlightMode: true,
        buttons: [
          {
            id: 'btn_pdi_open',
            label: 'Ver meu PDI',
            variant: 'primary',
            systemAction: {
              id: 'act_open_pdi',
              type: 'open_pdi',
              label: 'Abrir Meu PDI',
              recordId: snapshot.latestDiscRecord?.id,
              testId: hasDisc ? 'disc' : undefined,
            },
          },
          {
            id: 'btn_pdi_explain',
            label: 'Explicar primeiro',
            variant: 'secondary',
            askIanPrompt:
              'Explique como priorizar as ações do meu PDI considerando meus resultados atuais.',
          },
        ],
      };
    }
    return {
      id,
      areaKey: 'pdi',
      cardType: 'desenvolvimento',
      headline: 'Plano de Desenvolvimento',
      message:
        'Para montar seu PDI com base real, o primeiro passo é concluir sua avaliação estrutural DISC. Vamos iniciar agora?',
      expression: 'acolhedor',
      mood: 'warm',
      movement: 'nod',
      highlightMode: false,
      buttons: [
        {
          id: 'btn_pdi_start_disc',
          label: 'Iniciar DISC',
          variant: 'primary',
          systemAction: {
            id: 'act_launch_disc_pdi',
            type: snapshot.unlockedTestIds.includes('disc') ? 'launch_test' : 'open_offers',
            label: 'Iniciar DISC',
            testId: 'disc',
          },
        },
        {
          id: 'btn_pdi_skip',
          label: 'Agora não',
          variant: 'ghost',
          dismissOnly: true,
        },
      ],
    };
  }

  // 3. Ao entrar no DISC
  if (nav.area === 'disc') {
    const done = hasCompletedTest(snapshot, 'disc');
    const id = done ? 'disc_follow_up' : 'disc_intro';
    if (!forceManual && isDismissedRecently(prefs, id, now)) return null;

    if (!done) {
      return {
        id,
        areaKey: 'disc',
        cardType: 'explicativo',
        headline: 'Dimensão Comportamento · DISC',
        message:
          'Conhecer seu perfil DISC vai ajudar você a compreender melhor como costuma agir, tomar decisões e se relacionar com as pessoas. Vamos descobrir seus principais padrões de comportamento?',
        expression: 'acolhedor',
        mood: 'warm',
        movement: 'nod',
        highlightMode: false,
        buttons: [
          {
            id: 'btn_disc_go',
            label: 'Vamos começar',
            variant: 'primary',
            systemAction: {
              id: 'act_start_disc',
              type: snapshot.unlockedTestIds.includes('disc') ? 'launch_test' : 'open_offers',
              label: 'Iniciar DISC',
              testId: 'disc',
            },
          },
          {
            id: 'btn_disc_no',
            label: 'Agora não',
            variant: 'ghost',
            dismissOnly: true,
          },
        ],
      };
    }

    // Já concluiu DISC — não repetir introdução! Oferecer aprofundamento real.
    return {
      id,
      areaKey: 'disc_done',
      cardType: 'reflexao',
      headline: `Perfil ${snapshot.latestDiscRecord?.primaryStyle || 'DISC'} mapeado`,
      message:
        'Você já possui o mapeamento DISC concluído. Quer avançar para uma leitura prática de como esse padrão aparece na sua rotina ou ir direto ao relatório?',
      expression: 'explicacao',
      mood: 'analytical',
      movement: 'gesture_explain',
      highlightMode: false,
      buttons: [
        {
          id: 'btn_disc_deep',
          label: 'Analisar com o IAN',
          variant: 'primary',
          askIanPrompt:
            'Já concluí meu DISC. Quero entender pontos cegos e como usar meu perfil com mais equilíbrio.',
        },
        {
          id: 'btn_disc_rep',
          label: 'Ver relatório',
          variant: 'secondary',
          systemAction: {
            id: 'act_rep_disc',
            type: 'open_report',
            label: 'Abrir DISC',
            recordId: snapshot.latestDiscRecord?.id,
            testId: 'disc',
          },
        },
      ],
    };
  }

  // 4. Ao entrar em Origem
  if (nav.area === 'origem') {
    const done = hasCompletedDimension(snapshot, 'origem');
    const id = done ? 'origem_done' : 'origem_intro';
    if (!forceManual && isDismissedRecently(prefs, id, now)) return null;

    if (!done) {
      return {
        id,
        areaKey: 'origem',
        cardType: 'explicativo',
        headline: 'Dimensão Origem',
        message:
          'Agora vamos olhar um pouco mais fundo. Esta área ajuda você a compreender experiências, influências e características que contribuíram para a formação de quem você é.',
        expression: 'reflexao',
        mood: 'analytical',
        movement: 'nod',
        highlightMode: false,
        buttons: [
          {
            id: 'btn_origem_understand',
            label: 'Quero entender',
            variant: 'primary',
            askIanPrompt:
              'Como os instrumentos da dimensão Origem explicam meus traços profundos e minha formação comportamental?',
          },
          {
            id: 'btn_origem_no',
            label: 'Agora não',
            variant: 'ghost',
            dismissOnly: true,
          },
        ],
      };
    }

    return {
      id,
      areaKey: 'origem_done',
      cardType: 'reconhecimento',
      headline: 'Dimensão Origem iniciada',
      message:
        'Você já tem registros na dimensão Origem. Quer cruzar essas características profundas com o seu momento atual?',
      expression: 'feliz',
      mood: 'warm',
      movement: 'nod',
      highlightMode: false,
      buttons: [
        {
          id: 'btn_origem_cross',
          label: 'Cruzar com o IAN',
          variant: 'primary',
          askIanPrompt:
            'Quero cruzar meus resultados da dimensão Origem com meus demais testes.',
        },
        {
          id: 'btn_origem_dismiss',
          label: 'Mais tarde',
          variant: 'ghost',
          dismissOnly: true,
        },
      ],
    };
  }

  // 5. Ao entrar em Mentalidade
  if (nav.area === 'mentalidade') {
    const done = hasCompletedDimension(snapshot, 'mentalidade');
    const id = done ? 'mentalidade_done' : 'mentalidade_intro';
    if (!forceManual && isDismissedRecently(prefs, id, now)) return null;

    if (!done) {
      return {
        id,
        areaKey: 'mentalidade',
        cardType: 'explicativo',
        headline: 'Dimensão Mentalidade',
        message:
          'A forma como você pensa influencia suas decisões, seus desafios e a maneira como enxerga suas possibilidades. Vamos explorar seus padrões de pensamento?',
        expression: 'explicacao',
        mood: 'analytical',
        movement: 'gesture_explain',
        highlightMode: false,
        buttons: [
          {
            id: 'btn_ment_go',
            label: 'Vamos lá',
            variant: 'primary',
            askIanPrompt:
              'Quero explorar minha dimensão Mentalidade. Qual instrumento faz mais sentido para começar?',
          },
          {
            id: 'btn_ment_later',
            label: 'Depois',
            variant: 'ghost',
            dismissOnly: true,
          },
        ],
      };
    }

    return {
      id,
      areaKey: 'mentalidade_done',
      cardType: 'reflexao',
      headline: 'Padrões de Mentalidade',
      message:
        'Você já mapeou parte da sua Mentalidade. Quer investigar quais crenças ou sabotadores podem estar freando suas decisões hoje?',
      expression: 'firme',
      mood: 'assertive',
      movement: 'confront_hold',
      highlightMode: false,
      buttons: [
        {
          id: 'btn_ment_challenge',
          label: 'Quero investigar',
          variant: 'primary',
          askIanPrompt:
            'Olhando para meus resultados de Mentalidade, o que pode estar travando minhas decisões hoje?',
        },
        {
          id: 'btn_ment_dismiss',
          label: 'Agora não',
          variant: 'ghost',
          dismissOnly: true,
        },
      ],
    };
  }

  // 6. Ao entrar em Emocional
  if (nav.area === 'emocional') {
    const done = hasCompletedDimension(snapshot, 'emocional');
    const id = done ? 'emocional_done' : 'emocional_intro';
    if (!forceManual && isDismissedRecently(prefs, id, now)) return null;

    if (!done) {
      return {
        id,
        areaKey: 'emocional',
        cardType: 'explicativo',
        headline: 'Dimensão Emocional',
        message:
          'Compreender suas emoções é um passo importante para desenvolver equilíbrio e escolher como agir diante das situações. Vamos conhecer melhor essa dimensão?',
        expression: 'acolhedor',
        mood: 'warm',
        movement: 'nod',
        highlightMode: false,
        buttons: [
          {
            id: 'btn_emo_start',
            label: 'Começar',
            variant: 'primary',
            systemAction: snapshot.unlockedTestIds.includes('ie')
              ? {
                  id: 'act_launch_ie',
                  type: 'launch_test',
                  label: 'Iniciar Inteligência Emocional',
                  testId: 'ie',
                }
              : undefined,
            askIanPrompt: snapshot.unlockedTestIds.includes('ie')
              ? undefined
              : 'Quero compreender melhor minha dimensão Emocional e saber qual teste realizar primeiro.',
          },
          {
            id: 'btn_emo_no',
            label: 'Agora não',
            variant: 'ghost',
            dismissOnly: true,
          },
        ],
      };
    }

    return {
      id,
      areaKey: 'emocional_done',
      cardType: 'escolha',
      headline: 'Acompanhamento Emocional',
      message:
        'Você já concluiu instrumentos na dimensão Emocional. Gostaria de trabalhar algum ponto de pressão ou regulação emocional comigo agora?',
      expression: 'preocupado',
      mood: 'warm',
      movement: 'nod',
      highlightMode: false,
      buttons: [
        {
          id: 'btn_emo_work',
          label: 'Sim, vamos trabalhar',
          variant: 'primary',
          askIanPrompt:
            'Quero trabalhar meu equilíbrio emocional a partir dos testes que já concluí.',
        },
        {
          id: 'btn_emo_understand',
          label: 'Quero entender melhor',
          variant: 'secondary',
          askIanPrompt:
            'Explique meus resultados na dimensão Emocional e onde devo focar.',
        },
      ],
    };
  }

  // 7. Ao entrar em Temperamento
  if (nav.area === 'temperamento') {
    const done = hasCompletedDimension(snapshot, 'temperamento');
    const id = done ? 'temp_done' : 'temp_intro';
    if (!forceManual && isDismissedRecently(prefs, id, now)) return null;

    if (!done) {
      return {
        id,
        areaKey: 'temperamento',
        cardType: 'explicativo',
        headline: 'Dimensão Temperamento',
        message:
          'Você já percebeu que algumas situações provocam reações muito diferentes nas pessoas? Aqui vamos explorar suas tendências de reação e compreender melhor como você responde ao ambiente.',
        expression: 'acolhedor',
        mood: 'warm',
        movement: 'nod',
        highlightMode: false,
        buttons: [
          {
            id: 'btn_temp_go',
            label: 'Quero descobrir',
            variant: 'primary',
            systemAction: snapshot.unlockedTestIds.includes('temperamento')
              ? {
                  id: 'act_launch_temp',
                  type: 'launch_test',
                  label: 'Iniciar Temperamentos',
                  testId: 'temperamento',
                }
              : undefined,
            askIanPrompt: snapshot.unlockedTestIds.includes('temperamento')
              ? undefined
              : 'Quero descobrir como meu temperamento influencia minhas reações.',
          },
          {
            id: 'btn_temp_no',
            label: 'Agora não',
            variant: 'ghost',
            dismissOnly: true,
          },
        ],
      };
    }

    return {
      id,
      areaKey: 'temp_done',
      cardType: 'reflexao',
      headline: 'Tendências de Temperamento',
      message:
        'Com seu temperamento já mapeado, podemos identificar como suas reações automáticas influenciam decisões e relacionamentos.',
      expression: 'explicacao',
      mood: 'analytical',
      movement: 'gesture_explain',
      highlightMode: false,
      buttons: [
        {
          id: 'btn_temp_analyze',
          label: 'Explorar com o IAN',
          variant: 'primary',
          askIanPrompt:
            'Explique como meu temperamento se combina com meu perfil comportamental.',
        },
        {
          id: 'btn_temp_dismiss',
          label: 'Depois',
          variant: 'ghost',
          dismissOnly: true,
        },
      ],
    };
  }

  // 8. Áreas Corporativas (apenas se canManageTeam === true)
  if (
    snapshot.permissions.canManageTeam &&
    (nav.area === 'company_interrelations' || nav.area === 'company_matrix')
  ) {
    const id = `corp_${nav.area}`;
    if (!forceManual && isDismissedRecently(prefs, id, now)) return null;
    const total = snapshot.teamSummary?.totalUniqueCollaborators || 0;
    if (total === 0) return null;

    return {
      id,
      areaKey: nav.area,
      cardType: 'acao',
      headline: `Leitura executiva · ${snapshot.teamSummary?.companyName || 'Time'}`,
      message: `Seu ambiente conta com ${total} colaborador(es) mapeado(s). Quer identificar rapidamente pontos de complementaridade ou possíveis atritos no time?`,
      expression: 'explicacao',
      mood: 'analytical',
      movement: 'gesture_explain',
      highlightMode: false,
      buttons: [
        {
          id: 'btn_team_ian',
          label: 'Analisar time com IAN',
          variant: 'primary',
          askIanPrompt:
            'Faça uma leitura executiva dos perfis reais do meu time, destacando complementaridades e riscos de atrito.',
        },
        {
          id: 'btn_team_no',
          label: 'Agora não',
          variant: 'ghost',
          dismissOnly: true,
        },
      ],
    };
  }

  // 8b. Central de Relatórios
  if (nav.area === 'report_center' && forceManual) {
    return {
      id: 'report_center_manual',
      areaKey: 'report_center',
      cardType: 'explicativo',
      headline: 'Central de Relatórios',
      message: `Você tem ${snapshot.completedRecords.length} relatório(s) concluído(s) disponíveis. Posso cruzar resultados entre áreas, explicar qualquer instrumento ou ajudar a montar seus próximos passos.`,
      expression: 'explicacao',
      mood: 'analytical',
      movement: 'gesture_explain',
      highlightMode: false,
      buttons: [
        {
          id: 'btn_rc_cross',
          label: 'Cruzar meus resultados',
          variant: 'primary',
          askIanPrompt:
            'Faça uma síntese integrada cruzando os meus principais relatórios concluídos e apontando convergências, tensões e próximos passos práticos.',
        },
        {
          id: 'btn_rc_pending',
          label: 'O que ainda falta fazer?',
          variant: 'secondary',
          askIanPrompt: 'Quais avaliações ainda não concluí no Assessment COMET?',
        },
        {
          id: 'btn_rc_close',
          label: 'Agora não',
          variant: 'ghost',
          dismissOnly: true,
        },
      ],
    };
  }

  // 9. Dashboard inicial (quando usuário já tem PDI ou testes e ainda não viu na sessão)
  if (nav.area === 'dashboard' && forceManual) {
    if (snapshot.hasAnyPdi) {
      return {
        id: 'dash_manual_pdi',
        areaKey: 'dashboard',
        cardType: 'desenvolvimento',
        headline: 'Acompanhamento de Desenvolvimento',
        message: 'Seu próximo passo no PDI já está disponível. Como prefere seguir agora?',
        expression: 'explicacao',
        mood: 'analytical',
        movement: 'gesture_explain',
        highlightMode: true,
        buttons: [
          {
            id: 'btn_dash_pdi',
            label: 'Ver minha próxima etapa',
            variant: 'primary',
            systemAction: {
              id: 'act_dash_pdi',
              type: 'open_pdi',
              label: 'Abrir PDI',
              recordId: snapshot.latestDiscRecord?.id,
              testId: snapshot.latestDiscRecord ? 'disc' : undefined,
            },
          },
          {
            id: 'btn_dash_talk',
            label: 'Conversar com o IAN',
            variant: 'secondary',
            askIanPrompt: 'Quero revisar minha evolução e meu próximo passo de desenvolvimento.',
          },
        ],
      };
    }

    return {
      id: 'dash_manual_welcome',
      areaKey: 'dashboard',
      cardType: 'escolha',
      headline: 'Mentor IAN disponível',
      message:
        'Posso orientar você sobre qual teste faz mais sentido agora, interpretar seus resultados ou traçar seu plano de desenvolvimento.',
      expression: 'acolhedor',
      mood: 'warm',
      movement: 'nod',
      highlightMode: false,
      buttons: [
        {
          id: 'btn_dash_open_chat',
          label: 'Abrir conversa completa',
          variant: 'primary',
          askIanPrompt: 'Quero entender por onde começar no Assessment COMET hoje.',
        },
        {
          id: 'btn_dash_close',
          label: 'Agora não',
          variant: 'ghost',
          dismissOnly: true,
        },
      ],
    };
  }

  return null;
}
