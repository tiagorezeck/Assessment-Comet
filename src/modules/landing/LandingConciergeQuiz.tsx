import React, { useMemo, useState } from 'react';
import { UserRole } from '../../types/auth';
import { getTestSummaryById, CometTestCatalogSummary } from '../tests/catalogSummary';
import { FONT } from '../../data/discData';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  HeartPulse,
  Layers,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';

interface LandingConciergeQuizProps {
  onEnterLogin: (preferredRole?: UserRole) => void;
  onScrollToPlans: () => void;
}

type AudienceChoice = 'pessoal' | 'empresa' | 'profissional';
type FocusChoice =
  | 'lideranca_comportamento'
  | 'emocoes_estresse'
  | 'foco_mentalidade'
  | 'carreira_proposito'
  | 'vinculos_origem'
  | 'saude_clinica';

type DepthChoice = 'agil' | 'estruturado' | 'profundo';

interface RecommendationItem {
  test: CometTestCatalogSummary;
  reason: string;
}

interface QuizResultBundle {
  headline: string;
  rationale: string;
  suggestedRole: UserRole;
  principais: RecommendationItem[];
  complementares: RecommendationItem[];
  hasCRPWarning: boolean;
}

const SPECIFIC_CHALLENGES: Record<
  FocusChoice,
  Array<{ id: string; label: string; hint: string }>
> = {
  lideranca_comportamento: [
    {
      id: 'lider_gestao',
      label: 'Desenvolver líderes, sucessão e maturidade executiva',
      hint: 'Competências de gestão, delegação e influência',
    },
    {
      id: 'conflito_comunicacao',
      label: 'Resolver atritos, melhorar diálogo e alinhar posturas',
      hint: 'Gestão de conflitos e segurança psicológica',
    },
    {
      id: 'mapeamento_disc_time',
      label: 'Mapear perfil comportamental, vendas e alocação de time',
      hint: 'Estilo de ação, comunicação e complementaridade',
    },
    {
      id: 'cognicao_decisao',
      label: 'Entender estilo cognitivo e tomada de decisão em time',
      hint: 'Preferências naturais de energia, percepção e organização',
    },
  ],
  emocoes_estresse: [
    {
      id: 'desregulacao_impulso',
      label: 'Lidar com impulsos, reatividade emocional ou pressão alta',
      hint: 'Regulação emocional prática e contenção sob estresse',
    },
    {
      id: 'burnout_esgotamento',
      label: 'Verificar desgaste, exaustão crônica ou perda de energia',
      hint: 'Equilíbrio emocional, bem-estar e limites saudáveis',
    },
    {
      id: 'ie_relacionamento_trabalho',
      label: 'Elevar inteligência emocional, empatia e automotivação',
      hint: 'Leitura emocional aplicada ao cotidiano profissional',
    },
    {
      id: 'realizacao_otimismo',
      label: 'Fortalecer otimismo realista, resiliência e realização',
      hint: 'Capital psicológico (HERO) e sustentação de metas',
    },
  ],
  foco_mentalidade: [
    {
      id: 'sabotadores_procrastinacao',
      label: 'Vencer autocrítica, procrastinação e ruído mental',
      hint: 'Sabotadores internos e presença atencional',
    },
    {
      id: 'aprendizagem_cerebro',
      label: 'Descobrir como aprendo melhor e qual minha dominância cerebral',
      hint: 'Canais sensoriais (VARK), Kolb, Gardner e hemisférios',
    },
    {
      id: 'mindset_crescimento',
      label: 'Superar medo de errar e destravar mentalidade de crescimento',
      hint: 'Crenças sobre esforço, desafios e evolução contínua',
    },
    {
      id: 'forcas_analise',
      label: 'Potencializar forças de caráter e raciocínio complexo',
      hint: '24 forças assinatura e engajamento analítico',
    },
  ],
  carreira_proposito: [
    {
      id: 'transicao_vocacional',
      label: 'Definir rumo, vocação ou transição de carreira com segurança',
      hint: 'Interesses profissionais (RIASEC/CABIN) e Âncoras de Schein',
    },
    {
      id: 'valores_direcao',
      label: 'Alinhar agenda atual aos valores inegociáveis e propósito',
      hint: 'Coerência prática e senso de significado',
    },
    {
      id: 'protagonismo_metas',
      label: 'Assumir protagonismo e traçar metas realizáveis',
      hint: 'Lócus de controle interno e mentalidade de realização',
    },
    {
      id: 'talentos_lideranca',
      label: 'Descobrir forças naturais para crescer na função atual',
      hint: 'Forças de liderança DISC e virtudes pessoais',
    },
  ],
  vinculos_origem: [
    {
      id: 'padroes_repetitivos',
      label: 'Entender padrões emocionais repetitivos e crenças antigas',
      hint: 'Esquemas iniciais e raízes familiares do comportamento',
    },
    {
      id: 'vinculos_confianca',
      label: 'Melhorar confiança, intimidade e vínculo nos relacionamentos',
      hint: 'Estilo de apego adulto e segurança relacional',
    },
    {
      id: 'historia_adaptacao',
      label: 'Diferenciar quem sou naturalmente do que adaptei até os 18 anos',
      hint: 'Influências de formação vs. perfil comportamental atual',
    },
    {
      id: 'temperamento_essencia',
      label: 'Compreender meu temperamento inato e reações a contrariedades',
      hint: 'Base biológica do humor, ritmo e frustração',
    },
  ],
  saude_clinica: [
    {
      id: 'ansiedade_humor',
      label: 'Rastrear sinais de ansiedade, depressão e estresse diferencial',
      hint: 'Escalas clínicas de referência (CRP/CRM)',
    },
    {
      id: 'burnout_qualidade_vida',
      label: 'Avaliar Burnout ocupacional, sono e qualidade de vida',
      hint: 'Inventários ocupacionais e índice OMS',
    },
    {
      id: 'atencao_tdah_adulto',
      label: 'Investigar desatenção executiva e agitação em adultos',
      hint: 'Triagem de atenção adulta e regulação',
    },
    {
      id: 'trauma_sofrimento',
      label: 'Triagem de sofrimento agudo ou impacto pós-traumático',
      hint: 'Protocolos padronizados para anamnese profissional',
    },
  ],
};

function buildDeterministicRecommendations(
  audience: AudienceChoice,
  focus: FocusChoice,
  specific: string,
  depth: DepthChoice,
  extraLens: string
): QuizResultBundle {
  const principais: Array<{ id: string; reason: string }> = [];
  const complementares: Array<{ id: string; reason: string }> = [];

  if (focus === 'lideranca_comportamento') {
    if (specific === 'lider_gestao') {
      principais.push(
        {
          id: 'competencia_lideranca',
          reason: 'Avalia 13 instrumentos de liderança em 6 macro-áreas (Northouse) com foco em gestão e sucessão.',
        },
        {
          id: 'disc',
          reason: 'Mapeia o estilo natural e adaptado de liderança, ritmo de decisão e forças de time.',
        },
        {
          id: 'scarf',
          reason: 'Revela quais gatilhos sociais (Status, Certeza, Autonomia, Relacionamento, Justiça) o líder ativa no time.',
        }
      );
      complementares.push(
        { id: 'tki', reason: 'Apoia mediação de conflitos e negociação com pares e diretoria.' },
        { id: 'triade', reason: 'Leitura tática de influência e governança em cargos estratégicos.' }
      );
    } else if (specific === 'conflito_comunicacao') {
      principais.push(
        {
          id: 'tki',
          reason: 'Identifica seu padrão dominante diante de divergências (Colaboração, Competição, Compromisso, etc.).',
        },
        {
          id: 'scarf',
          reason: 'Mostra exatamente o que gera sensação de ameaça ou recompensa nas conversas difíceis.',
        },
        {
          id: 'disc',
          reason: 'Explica como adaptar sua comunicação para perfis D, I, S e C sem ruídos.',
        }
      );
      complementares.push(
        { id: 'ie', reason: 'Aprofunda empatia e leitura emocional nas interações.' },
        { id: 'reacao', reason: 'Diagnostica como você reage quando planos encontram contrariedades.' }
      );
    } else if (specific === 'cognicao_decisao') {
      principais.push(
        {
          id: 'mbti_integrado',
          reason: 'Bateria dupla (OEJTS 1.2 + MBTI-40) que valida preferência cognitiva e tomada de decisão em 7 áreas.',
        },
        {
          id: 'disc',
          reason: 'Traduz estilo de pensamento em ritmo visível de execução e entrega.',
        },
        {
          id: 'mapamental',
          reason: 'Cruza dominância cerebral (T, L, E, R) com canais de aprendizagem e raciocínio SEI 360°.',
        }
      );
      complementares.push(
        { id: 'competencia_lideranca', reason: 'Conecta perfil cognitivo à condução prática de pessoas.' },
        { id: 'bonus_comet_engajamento_analitico', reason: 'Mede sua afinidade por problemas analíticos complexos.' }
      );
    } else {
      principais.push(
        {
          id: 'disc',
          reason: 'Base principal para mapear estilo comportamental, comunicação e forças em time.',
        },
        {
          id: 'bigfive',
          reason: 'Complementa o DISC com os 6 grandes fatores científicos de personalidade (OCEAN-H).',
        },
        {
          id: 'scarf',
          reason: 'Mostra o que engaja, motiva ou desmotiva cada membro do time no dia a dia.',
        }
      );
      complementares.push(
        { id: 'competencia_lideranca', reason: 'Mapeia prontidão para papéis de liderança e gestão.' },
        { id: 'tki', reason: 'Previne atritos entre perfis complementares no time.' }
      );
    }
  } else if (focus === 'emocoes_estresse') {
    if (specific === 'desregulacao_impulso') {
      principais.push(
        {
          id: 'ders',
          reason: 'Combina DERS-36 e Autorregulação Comportamental para mapear reatividade, clareza emocional e controle sob pressão.',
        },
        {
          id: 'neurotemperamento',
          reason: 'Mede freio preventivo (BIS), aceleradores de impulso (BAS) e sensibilidade a estímulos.',
        },
        {
          id: 'sabotadores',
          reason: 'Mostra os gatilhos mentais internos junto ao índice de presença atencional (MAAS).',
        }
      );
      complementares.push(
        { id: 'bonus_brief_cope', reason: 'Revela quais táticas práticas você usa quando a pressão sobe.' },
        { id: 'reacao', reason: 'Detalha seu padrão imediato diante de frustrações.' }
      );
    } else if (specific === 'burnout_esgotamento') {
      principais.push(
        {
          id: 'perma',
          reason: 'Avalia os 5 pilares do florescimento de Seligman junto ao índice de bem-estar WHO-5.',
        },
        {
          id: 'ders',
          reason: 'Identifica desgaste na regulação emocional e recuperação executiva.',
        },
        {
          id: audience === 'pessoal' ? 'peap' : 'bonus_cbi',
          reason:
            audience === 'pessoal'
              ? 'Mede reservas de esperança, otimismo e capital psicológico (HERO).'
              : 'Inventário de Burnout de Copenhagen separando esgotamento pessoal, no trabalho e com clientes.',
        }
      );
      complementares.push(
        { id: 'bonus_comet_resiliencia', reason: 'Avalia velocidade de recuperação após crises.' },
        { id: 'bonus_whoqol_bref', reason: 'Mapeia qualidade de vida física, psicológica, social e ambiental (OMS).' }
      );
    } else if (specific === 'realizacao_otimismo') {
      principais.push(
        {
          id: 'peap',
          reason: 'Bateria integrada de Positividade, Otimismo (ELOT), Estilo Explicativo (ASQ) e Capital Psicológico (HERO).',
        },
        {
          id: 'perma',
          reason: 'Mede sentido, engajamento e vitalidade cotidiana.',
        },
        {
          id: 'ie',
          reason: 'Avalia automotivação e gestão emocional para sustentar entregas.',
        }
      );
      complementares.push(
        { id: 'mindset_top', reason: 'Reforça postura de aprendizagem diante de metas difíceis.' },
        { id: 'bonus_ipip_locus', reason: 'Mostra o quanto você assume autoria interna sobre os resultados.' }
      );
    } else {
      principais.push(
        {
          id: 'ie',
          reason: 'Mapeia Autoconsciência, Gestão Emocional, Automotivação, Empatia e Habilidade Social.',
        },
        {
          id: 'ders',
          reason: 'Aprofunda pontos específicos onde as emoções travam sua clareza ou ação.',
        },
        {
          id: 'eneagrama',
          reason: 'Revela motivações emocionais profundas, centro dominante e flechas de integração/estresse.',
        }
      );
      complementares.push(
        { id: 'scarf', reason: 'Conecta emoções a gatilhos sociais no ambiente profissional.' },
        { id: 'perma', reason: 'Mede saúde emocional e qualidade dos vínculos positivos.' }
      );
    }
  } else if (focus === 'foco_mentalidade') {
    if (specific === 'aprendizagem_cerebro') {
      principais.push(
        {
          id: 'mapamental',
          reason: 'Integra Dominância Cerebral (T, L, E, R) ao SEI 360° (VARK, Kolb e Gardner) com leitura neuro-cognitiva.',
        },
        {
          id: 'mbti_integrado',
          reason: 'Mostra como você capta informações (S/N) e estrutura decisões (T/F).',
        },
        {
          id: 'mindset_top',
          reason: 'Avalia sua abertura para aprender novas competências nas 10 dimensões de Dweck.',
        }
      );
      complementares.push(
        { id: 'bonus_comet_engajamento_analitico', reason: 'Mede preferência por problemas abstratos e investigação profunda.' },
        { id: 'sabotadores', reason: 'Identifica distrações internas e nível de atenção plena (MAAS).' }
      );
    } else if (specific === 'mindset_crescimento') {
      principais.push(
        {
          id: 'mindset_top',
          reason: 'Avaliação completa nas 10 dimensões canônicas de Carol Dweck com plano de evolução.',
        },
        {
          id: 'sabotadores',
          reason: 'Revela o Crítico Interno e cúmplices que alimentam medo de errar.',
        },
        {
          id: 'peap',
          reason: 'Constrói estilo explicativo construtivo e resiliência de realização.',
        }
      );
      complementares.push(
        { id: 'ipip_via_r', reason: 'Mapeia as 24 forças de caráter para alavancar mudanças.' },
        { id: 'bonus_comet_resiliencia', reason: 'Mede estabilidade diante de pressão e frustração.' }
      );
    } else if (specific === 'forcas_analise') {
      principais.push(
        {
          id: 'ipip_via_r',
          reason: 'Ranqueia suas 24 forças assinatura e 6 virtudes universais.',
        },
        {
          id: 'mapamental',
          reason: 'Mostra seu perfil de raciocínio cerebral e inteligências múltiplas.',
        },
        {
          id: 'bonus_comet_engajamento_analitico',
          reason: 'Avalia gosto por análise profunda e problemas complexos.',
        }
      );
      complementares.push(
        { id: 'disc', reason: 'Conecta forças internas à expressão prática no trabalho.' },
        { id: 'ancoras', reason: 'Direciona suas forças para carreiras compatíveis.' }
      );
    } else {
      principais.push(
        {
          id: 'sabotadores',
          reason: 'Identifica os 10 sabotadores mentais somados ao Bloco de Consciência Atencional (MAAS).',
        },
        {
          id: 'ysq',
          reason: 'Investiga esquemas de crenças centrais que alimentam a autossabotagem crônica.',
        },
        {
          id: 'mindset_top',
          reason: 'Substitui rigidez de desempenho por mentalidade de desenvolvimento.',
        }
      );
      complementares.push(
        { id: 'ders', reason: 'Ajuda a regular emoções ligadas à autocrítica e procrastinação.' },
        { id: 'bonus_ipip_locus', reason: 'Reforça protagonismo sobre decisões cotidianas.' }
      );
    }
  } else if (focus === 'carreira_proposito') {
    if (specific === 'valores_direcao') {
      principais.push(
        {
          id: 'ancoras',
          reason: 'Une interesses vocacionais (RIASEC/CABIN) às Âncoras de Carreira de Edgar Schein.',
        },
        {
          id: 'bonus_comet_proposito',
          reason: 'Diagnostica coerência entre valores inegociáveis, agenda e direção de futuro.',
        },
        {
          id: 'ipip_via_r',
          reason: 'Revela suas principais virtudes e forças naturais de contribuição.',
        }
      );
      complementares.push(
        { id: 'perma', reason: 'Mede sentido percebido e florescimento na fase atual.' },
        { id: 'disc', reason: 'Mostra ambientes de trabalho compatíveis com seu ritmo natural.' }
      );
    } else if (specific === 'protagonismo_metas') {
      principais.push(
        {
          id: 'peap',
          reason: 'Avalia autoeficácia, esperança, otimismo e postura realizadora.',
        },
        {
          id: 'bonus_ipip_locus',
          reason: 'Mapeia autoria interna versus atribuição ao acaso ou terceiros.',
        },
        {
          id: 'ancoras',
          reason: 'Define critérios claros de escolha para próximos passos profissionais.',
        }
      );
      complementares.push(
        { id: 'sabotadores', reason: 'Neutraliza padrões que adiam decisões de carreira.' },
        { id: 'competencia_lideranca', reason: 'Prepara para posições de maior autonomia e liderança.' }
      );
    } else {
      principais.push(
        {
          id: 'ancoras',
          reason: 'Diagnóstico P³ completo (RIASEC Holland, CABIN e Âncoras de Carreira Schein).',
        },
        {
          id: 'disc',
          reason: 'Identifica seu perfil comportamental natural de atuação profissional.',
        },
        {
          id: 'ipip_via_r',
          reason: 'Destaca suas 5 forças de caráter predominantes para posicionamento profissional.',
        }
      );
      complementares.push(
        { id: 'mbti_integrado', reason: 'Refina preferências de ambiente, rotina e estilo decisório.' },
        { id: 'bonus_comet_proposito', reason: 'Valida alinhamento com valores pessoais de longo prazo.' }
      );
    }
  } else if (focus === 'vinculos_origem') {
    if (specific === 'vinculos_confianca') {
      principais.push(
        {
          id: 'apego',
          reason: 'Mapeia estilo de apego adulto (Seguro, Ansioso, Evitativo, Desorganizado) nos vínculos.',
        },
        {
          id: 'ysq',
          reason: 'Explora crenças centrais sobre confiança, rejeição e limites nas relações.',
        },
        {
          id: 'ie',
          reason: 'Avalia empatia, escuta e habilidade social nas trocas afetivas e profissionais.',
        }
      );
      complementares.push(
        { id: 'bonus_comet_conexao_social', reason: 'Mede qualidade de rede de apoio e senso de pertencimento.' },
        { id: 'bonus_comet_relacao_afetiva', reason: 'Analisa diálogo e sintonia no relacionamento próximo.' }
      );
    } else if (specific === 'historia_adaptacao') {
      principais.push(
        {
          id: 'origem_disc',
          reason: 'Investiga influências familiares até os 18 anos e adaptações em diálogo direto com o DISC.',
        },
        {
          id: 'disc',
          reason: 'Fornece a leitura atual do seu perfil comportamental natural e adaptado.',
        },
        {
          id: 'ysq',
          reason: 'Mapeia os esquemas iniciais formados ao longo da trajetória de vida.',
        }
      );
      complementares.push(
        { id: 'eneagrama', reason: 'Ilumina defesas e motivações inconscientes formadas desde cedo.' },
        { id: 'apego', reason: 'Conecta história familiar aos vínculos atuais.' }
      );
    } else if (specific === 'temperamento_essencia') {
      principais.push(
        {
          id: 'temperamento',
          reason: 'Mapeia os 4 Temperamentos Clássicos somados ao Relatório Cromático Typix.',
        },
        {
          id: 'tci',
          reason: 'Avalia temperamento psicobiológico e maturidade de caráter (Cloninger).',
        },
        {
          id: 'reacao',
          reason: 'Mostra 8 dimensões de reação cotidiana à frustração e contrariedades.',
        }
      );
      complementares.push(
        { id: 'kts', reason: 'Classifica seu papel de temperamento (KTS-II — Tipos Psicológicos e Temperamentais).' },
        { id: 'neurotemperamento', reason: 'Detalha ritmo neural, sensibilidade e controle de impulso.' }
      );
    } else {
      principais.push(
        {
          id: 'ysq',
          reason: 'Identifica os 18 Esquemas Iniciais Desadaptativos em 5 domínios existenciais.',
        },
        {
          id: 'apego',
          reason: 'Revela como esses esquemas aparecem na segurança dos relacionamentos.',
        },
        {
          id: 'bigfive',
          reason: 'Fornece mapa completo dos 6 traços estruturais da personalidade.',
        }
      );
      complementares.push(
        { id: 'origem_disc', reason: 'Relaciona referências familiares até os 18 anos com o comportamento atual.' },
        { id: 'eneagrama', reason: 'Amplia a visão sobre padrões emocionais e caminhos de integração.' }
      );
    }
  } else {
    // saude_clinica
    if (specific === 'burnout_qualidade_vida') {
      principais.push(
        {
          id: 'bonus_cbi',
          reason: 'Copenhagen Burnout Inventory separando esgotamento pessoal, ocupacional e relacional (CRP/CRM).',
        },
        {
          id: 'bonus_whoqol_bref',
          reason: 'Avaliação multidimensional OMS de qualidade de vida (Físico, Psicológico, Social, Ambiente).',
        },
        {
          id: 'bonus_comet_alimentacao_sono',
          reason: 'Rastreia comprometimento do sono e relação com corpo/alimentação nas últimas 4 semanas.',
        }
      );
      complementares.push(
        { id: 'perma', reason: 'Adiciona leitura de bem-estar positivo e florescimento.' },
        { id: 'ders', reason: 'Investiga dificuldades de regulação emocional associadas ao esgotamento.' }
      );
    } else if (specific === 'atencao_tdah_adulto') {
      principais.push(
        {
          id: 'bonus_asrs6',
          reason: 'Triagem oficial OMS de TDAH adulto (ASRS-6 v1.1) para apoio clínico CRP/CRM.',
        },
        {
          id: 'bonus_gad7',
          reason: 'Diferencia desatenção executiva de preocupação ansiosa generalizada.',
        },
        {
          id: 'neurotemperamento',
          reason: 'Complementa com agilidade atencional, controle de impulso e sensibilidade sensorial.',
        }
      );
      complementares.push(
        { id: 'sabotadores', reason: 'Avalia atenção plena cotidiana (MAAS) e autocrítica.' },
        { id: 'bonus_phq9', reason: 'Rastreamento diferencial de sintomas depressivos.' }
      );
    } else if (specific === 'trauma_sofrimento') {
      principais.push(
        {
          id: 'bonus_pc_ptsd_5',
          reason: 'Filtro breve de exposição traumática e triagem inicial padronizada.',
        },
        {
          id: 'bonus_pcl5',
          reason: 'Lista de verificação DSM-5 para clusters B, C, D e E do estresse pós-traumático.',
        },
        {
          id: 'bonus_k10',
          reason: 'Mensura sofrimento psicológico global nos últimos 30 dias.',
        }
      );
      complementares.push(
        { id: 'bonus_dass21', reason: 'Separa depressão, ansiedade autonômica e estresse recente.' },
        { id: 'ysq', reason: 'Mapeia crenças nucleares de vulnerabilidade e segurança.' }
      );
    } else {
      principais.push(
        {
          id: 'bonus_phq4',
          reason: 'Abertura clínica ultrarrápida (1 min) combinando GAD-2 e PHQ-2 (CRP/CRM).',
        },
        {
          id: 'bonus_dass21',
          reason: 'Separa claramente sintomas de Depressão, Ansiedade e Estresse na última semana.',
        },
        {
          id: 'bonus_phq9',
          reason: 'Rastreamento aprofundado de humor depressivo com sentinela clínica.',
        }
      );
      complementares.push(
        { id: 'bonus_gad7', reason: 'Aprofunda rastreamento de ansiedade generalizada.' },
        { id: 'bonus_comet_ansiedade_estado', reason: 'Distingue ativação situacional do momento da consulta.' }
      );
    }
  }

  // Ajusta prioridade pela profundidade e 5ª pergunta opcional
  if (depth === 'agil') {
    // Prioriza testes enxutos mantendo no máximo 3 principais
    if (focus === 'carreira_proposito' && principais[0]?.id === 'ancoras') {
      principais.splice(1, 0, {
        id: 'bonus_comet_proposito',
        reason: 'Entrega clareza rápida de valores e direção em cerca de 4 minutos.',
      });
    }
  }

  if (extraLens && extraLens !== 'nenhum') {
    const extraReasonMap: Record<string, { id: string; reason: string }> = {
      temperamento: {
        id: 'temperamento',
        reason: 'Lente complementar de natureza emocional inata (4 Temperamentos — Perfil dos Temperamentos).',
      },
      aprendizagem: {
        id: 'mapamental',
        reason: 'Cruza dominância cerebral com seu estilo de aprendizagem (Mapa do Perfil Mental).',
      },
      reg_pressao: {
        id: 'ders',
        reason: 'Adiciona leitura prática de regulação emocional sob pressão (Autorregulação DERS-36).',
      },
      triagem_crp: {
        id: 'bonus_dass21',
        reason: 'Instrumento técnico CRP/CRM para separar estresse, ansiedade e humor.',
      },
    };
    const pickedExtra = extraReasonMap[extraLens];
    if (
      pickedExtra &&
      !principais.some((p) => p.id === pickedExtra.id) &&
      !complementares.some((c) => c.id === pickedExtra.id)
    ) {
      complementares.unshift(pickedExtra);
    }
  }

  const resolvedPrincipais: RecommendationItem[] = [];
  for (const item of principais.slice(0, 3)) {
    const def = getTestSummaryById(item.id);
    if (def) resolvedPrincipais.push({ test: def, reason: item.reason });
  }

  const resolvedComplementares: RecommendationItem[] = [];
  for (const item of complementares) {
    if (resolvedPrincipais.some((p) => p.test.id === item.id)) continue;
    const def = getTestSummaryById(item.id);
    if (def && !resolvedComplementares.some((c) => c.test.id === item.id)) {
      resolvedComplementares.push({ test: def, reason: item.reason });
    }
    if (resolvedComplementares.length >= 3) break;
  }

  const hasCRPWarning = [...resolvedPrincipais, ...resolvedComplementares].some(
    (item) => item.test.requiresCRP
  );

  const suggestedRole: UserRole = audience === 'empresa' ? 'empresa' : 'pessoal';
  const headline =
    audience === 'empresa'
      ? 'Combinação recomendada para sua empresa e time'
      : audience === 'profissional'
      ? 'Protocolo recomendado para atendimentos e consultoria'
      : 'Trilha recomendada para o seu momento';

  const rationale =
    depth === 'agil'
      ? 'Selecionamos até 3 instrumentos principais de alto retorno prático e complementos objetivos para iniciar imediatamente.'
      : depth === 'profundo'
      ? 'Estruturamos uma bateria cruzada unindo instrumentos principais de base profunda e escalas complementares de alta precisão.'
      : 'Equilibramos clareza imediata e profundidade analítica para gerar relatórios completos com cruzamento de dimensões.';

  return {
    headline,
    rationale,
    suggestedRole,
    principais: resolvedPrincipais.slice(0, 3),
    complementares: resolvedComplementares.slice(0, 3),
    hasCRPWarning,
  };
}

export const LandingConciergeQuiz: React.FC<LandingConciergeQuizProps> = ({
  onEnterLogin,
  onScrollToPlans,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [audience, setAudience] = useState<AudienceChoice | null>(null);
  const [focus, setFocus] = useState<FocusChoice | null>(null);
  const [specific, setSpecific] = useState<string | null>(null);
  const [depth, setDepth] = useState<DepthChoice | null>(null);
  const [extraLens, setExtraLens] = useState<string>('nenhum');

  const needsFifthStep = useMemo(
    () => Boolean(audience !== 'pessoal' || depth === 'profundo'),
    [audience, depth]
  );

  const totalQuestions = needsFifthStep ? 5 : 4;

  const result = useMemo(() => {
    if (step !== 6 || !audience || !focus || !specific || !depth) return null;
    return buildDeterministicRecommendations(audience, focus, specific, depth, extraLens);
  }, [step, audience, focus, specific, depth, extraLens]);

  const handleRestart = () => {
    setStep(1);
    setAudience(null);
    setFocus(null);
    setSpecific(null);
    setDepth(null);
    setExtraLens('nenhum');
  };

  return (
    <section
      id="guia-testes"
      className="py-14 lg:py-20 bg-[#F7F8FC] dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm space-y-8">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F26522]">
                <Compass className="w-4 h-4" />
                <span>Guia Rápido de Seleção · Sem Login ou Custo de IA</span>
              </div>
              <h2
                style={{ fontFamily: FONT, textWrap: 'balance' }}
                className="text-2xl sm:text-3xl lg:text-4xl font-normal tracking-tight text-slate-900 dark:text-white"
              >
                Não sabe por qual teste começar? Responda até 5 perguntas.
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Em menos de 30 segundos nosso roteiro fixo indica até{' '}
                <strong>3 testes principais</strong> e os{' '}
                <strong>complementares ideais</strong> entre os 45 instrumentos do catálogo.
              </p>
            </div>

            {step <= 5 && (
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-mono tabular-nums font-bold text-slate-500 dark:text-slate-400">
                  Pergunta {Math.min(step, totalQuestions)} de {totalQuestions}
                </span>
                <div className="w-28 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-[#F26522] transition-all duration-300"
                    style={{
                      width: `${Math.round(
                        (Math.min(step, totalQuestions) / totalQuestions) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* STEP 1: CONTEXTO / PÚBLICO */}
          {step === 1 && (
            <div className="space-y-5">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                1. Para quem ou em qual contexto você pretende usar o Assessment COMET?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    id: 'pessoal' as AudienceChoice,
                    title: 'Para Mim (Autoconhecimento e Carreira)',
                    desc: 'Quero descobrir meu perfil, controlar emoções, vencer bloqueios ou decidir rumos de carreira.',
                    icon: <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
                  },
                  {
                    id: 'empresa' as AudienceChoice,
                    title: 'Para Empresa, RH ou Gestão de Time',
                    desc: 'Quero mapear colaboradores, contratar melhor, desenvolver líderes ou reduzir conflitos no time.',
                    icon: <Building2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
                  },
                  {
                    id: 'profissional' as AudienceChoice,
                    title: 'Sou Profissional Autônomo (Psicólogo, Coach, Médico)',
                    desc: 'Atendo clientes ou pacientes e quero aplicar escalas psicométricas ou protocolos CRP/CRM.',
                    icon: <Stethoscope className="w-5 h-5 text-[#F26522]" />,
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setAudience(opt.id);
                      setStep(2);
                    }}
                    className="text-left p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-[#F26522] dark:hover:border-[#F26522] bg-[#F7F8FC] dark:bg-slate-950/60 transition-all cursor-pointer space-y-2.5 group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center">
                        {opt.icon}
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#F26522] transition-colors" />
                    </div>
                    <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {opt.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {opt.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: FOCO PRINCIPAL */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  2. Qual objetivo ou desafio tem maior prioridade agora?
                </h3>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Voltar
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    id: 'lideranca_comportamento' as FocusChoice,
                    title: 'Comportamento, Liderança & Comunicação',
                    desc: 'DISC, gestão de conflitos (TKI), motivadores sociais (SCARF), Liderança e MBTI Integrado.',
                    icon: <Users className="w-5 h-5 text-[#F26522]" />,
                  },
                  {
                    id: 'emocoes_estresse' as FocusChoice,
                    title: 'Emoções, Estresse & Bem-Estar',
                    desc: 'IE — Inteligência Emocional, Autorregulação DERS-36, PEAP, PERMA e Eneagrama.',
                    icon: <HeartPulse className="w-5 h-5 text-rose-500" />,
                  },
                  {
                    id: 'foco_mentalidade' as FocusChoice,
                    title: 'Mentalidade, Foco & Sabotadores',
                    desc: 'Mapa do Perfil Mental, Mindset de Crescimento e MAAS Sabotadores.',
                    icon: <Brain className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />,
                  },
                  {
                    id: 'carreira_proposito' as FocusChoice,
                    title: 'Carreira, Propósito & Forças',
                    desc: 'P³ — Perfil Profissional e Potencial de Carreira, Propósito e VIA 24.',
                    icon: <Briefcase className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
                  },
                  {
                    id: 'vinculos_origem' as FocusChoice,
                    title: 'Relacionamentos, Origem & Temperamento',
                    desc: 'YSQ-S3, Origem e Apego Adulto, ORIGEM DISC e 4 Temperamentos.',
                    icon: <Layers className="w-5 h-5 text-violet-600 dark:text-violet-400" />,
                  },
                  {
                    id: 'saude_clinica' as FocusChoice,
                    title: 'Saúde Mental, Burnout & Triagem Clínica',
                    desc: 'CBI, WHOQOL-BREF, GAD-7 + DASS-21, PHQ-9 + CES-D e ASRS-6 + GAD-7 + PHQ-9 (CRP/CRM).',
                    icon: <Stethoscope className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setFocus(opt.id);
                      setSpecific(null);
                      setStep(3);
                    }}
                    className="text-left p-4 sm:p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-[#F26522] bg-[#F7F8FC] dark:bg-slate-950/60 transition-all cursor-pointer space-y-2 group"
                  >
                    <div className="flex items-center justify-between">
                      {opt.icon}
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#F26522] transition-colors" />
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {opt.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {opt.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: CENÁRIO ESPECÍFICO */}
          {step === 3 && focus && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  3. Qual destas situações descreve melhor o que você quer investigar?
                </h3>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Voltar
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SPECIFIC_CHALLENGES[focus].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSpecific(item.id);
                      setStep(4);
                    }}
                    className="text-left p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-[#F26522] bg-[#F7F8FC] dark:bg-slate-950/60 transition-all cursor-pointer flex items-center justify-between gap-4 group"
                  >
                    <div className="space-y-1">
                      <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{item.hint}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#F26522] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: PROFUNDIDADE */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  4. Qual profundidade de diagnóstico faz mais sentido agora?
                </h3>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Voltar
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    id: 'agil' as DepthChoice,
                    title: 'Direto ao Ponto (Rápido)',
                    desc: 'Quero respostas práticas e rápidas para tomar decisões imediatas.',
                  },
                  {
                    id: 'estruturado' as DepthChoice,
                    title: 'Diagnóstico Estruturado (Equilibrado)',
                    desc: 'Quero cruzar 2 ou 3 escalas complementares para ter segurança nos dados.',
                  },
                  {
                    id: 'profundo' as DepthChoice,
                    title: 'Mapeamento Profundo 360°',
                    desc: 'Quero a bateria mais completa disponível com cruzamento detalhado.',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setDepth(opt.id);
                      if (audience !== 'pessoal' || opt.id === 'profundo') {
                        setStep(5);
                      } else {
                        setExtraLens('nenhum');
                        setStep(6);
                      }
                    }}
                    className="text-left p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-[#F26522] bg-[#F7F8FC] dark:bg-slate-950/60 transition-all cursor-pointer space-y-2 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {opt.title}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#F26522]" />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {opt.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5 (CONDICIONAL): LENTE COMPLEMENTAR */}
          {step === 5 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  5. Deseja adicionar uma lente complementar específica ao relatório?
                </h3>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Voltar
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    id: 'temperamento',
                    title: 'Temperamento Inato',
                    desc: '4 Temperamentos — Perfil dos Temperamentos.',
                  },
                  {
                    id: 'aprendizagem',
                    title: 'Estilo Cognitivo & Cérebro',
                    desc: 'Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem.',
                  },
                  {
                    id: 'reg_pressao',
                    title: 'Regulação sob Pressão',
                    desc: 'Autorregulação DERS-36 — Regulação Emocional e Autocontrole.',
                  },
                  {
                    id: audience === 'profissional' ? 'triagem_crp' : 'nenhum',
                    title:
                      audience === 'profissional'
                        ? 'Diferencial Clínico DASS-21'
                        : 'Apenas Foco Principal',
                    desc:
                      audience === 'profissional'
                        ? 'Inclui separação clínica de Depressão, Ansiedade e Estresse.'
                        : 'Focar apenas nos testes principais e complementares naturais.',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setExtraLens(opt.id);
                      setStep(6);
                    }}
                    className="text-left p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-[#F26522] bg-[#F7F8FC] dark:bg-slate-950/60 transition-all cursor-pointer space-y-2 group"
                  >
                    <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#F26522] transition-colors">
                      {opt.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {opt.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 6: RESULTADO COM PRINCIPAIS (MÁX 3) & COMPLEMENTARES */}
          {step === 6 && result && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#F7F8FC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Diagnóstico Direcionado Concluído</span>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    {result.headline}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
                    {result.rationale}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRestart}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer shrink-0 w-fit"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Refazer Perguntas</span>
                </button>
              </div>

              {/* PRINCIPAIS (MAX 3) */}
              <div className="space-y-3">
                <div className="text-xs font-black uppercase tracking-wider text-[#F26522]">
                  Testes Principais Recomendados (Máximo 3)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {result.principais.map((item, idx) => (
                    <div
                      key={item.test.id}
                      className="rounded-2xl border-2 border-[#F26522]/30 bg-orange-50/40 dark:bg-orange-950/15 p-5 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                          <span className="px-2 py-0.5 rounded-md bg-[#F26522] text-white">
                            Principal #{idx + 1}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 font-mono">
                            {item.test.dimensionName} · ~{item.test.estimatedMinutes} min
                          </span>
                        </div>
                        <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-snug">
                          {item.test.name}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {item.reason}
                        </p>
                      </div>
                      {item.test.requiresCRP && (
                        <div className="text-[11px] font-bold text-teal-700 dark:text-teal-300 flex items-center gap-1 pt-2 border-t border-orange-200/50 dark:border-orange-900/40">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Instrumento Técnico CRP / CRM</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* COMPLEMENTARES */}
              {result.complementares.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Testes Complementares Recomendados
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {result.complementares.map((item) => (
                      <div
                        key={item.test.id}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-950/70 p-4 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                          <span>{item.test.dimensionName}</span>
                          <span className="font-mono">~{item.test.estimatedMinutes} min</span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {item.test.name}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {item.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.hasCRPWarning && (
                <div className="p-3.5 rounded-xl border border-teal-200 dark:border-teal-900 bg-teal-50/70 dark:bg-teal-950/30 text-xs text-teal-900 dark:text-teal-200 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-teal-600 dark:text-teal-400" />
                  <span>
                    Escalas da Biblioteca Profissional (CRP/CRM) são instrumentos técnicos de
                    rastreamento e exigem habilitação profissional para aplicação e interpretação
                    clínica dentro do sistema.
                  </span>
                </div>
              )}

              {/* CTAs */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ao entrar na plataforma você também terá acesso ao{' '}
                  <strong>Agente de IA por Voz e Texto</strong> para análises ainda mais detalhadas.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onScrollToPlans}
                    className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
                  >
                    Ver Planos Compatíveis
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterLogin(result.suggestedRole)}
                    className="px-6 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95619] text-white text-xs font-extrabold transition-colors cursor-pointer inline-flex items-center gap-2 shadow-sm"
                  >
                    <span>
                      {result.suggestedRole === 'empresa'
                        ? 'Cadastrar Empresa e Começar'
                        : 'Criar Conta e Fazer Estes Testes'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
