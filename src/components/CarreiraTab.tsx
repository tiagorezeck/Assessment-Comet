import React, { useState } from 'react';
import {
  Briefcase,
  Compass,
  Target,
  ShieldAlert,
  Award,
  CheckCircle2,
  Building2,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Flame,
  ArrowRight,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';
import { DISC_CAREERS_DATABASE } from '../utils/discCareersData';
import { Scores } from '../types/disc';
import { getStoredCurrentUser } from '../modules/auth/authStore';
import { DISC_BAND_LIMITS } from '../utils/discScale';

interface CarreiraTabProps {
  participantName: string;
  participantRole: string;
  participantProfileCode: string;
  participantProfileTitle: string;
  arquetipo: string;
  natural: Scores;
  current: Scores;
}

// Áreas profissionais recomendadas por Fator/Perfil DISC (Áreas amplas de atuação, não cargos isolados)
interface AreaProposta {
  nome: string;
  descricao: string;
  exemplosAbrangencia: string;
  iconeTag: string;
}

function getAreasPropostasPorPerfil(code: string): AreaProposta[] {
  const cleanCode = code.toUpperCase();
  const primary = cleanCode.charAt(0) || 'I';
  const secondary = cleanCode.charAt(1) || '';

  // Se tiver I e D (ou D e I) - Foco em ação, influência, negociação, liderança e inovação
  if ((primary === 'I' && secondary === 'D') || (primary === 'D' && secondary === 'I')) {
    return [
      {
        nome: 'Empreendedorismo & Novos Negócios',
        descricao: 'Ambientes ágeis com autonomia total de decisão, inovação contínua, risco calculado e liderança executiva de projetos.',
        exemplosAbrangencia: 'Na área de empreendedorismo, você pode atuar desde fundador de startups e franquias até investidor-anjo e líder de novos mercados.',
        iconeTag: 'Empreender',
      },
      {
        nome: 'Comercial, Vendas Consultivas & Expansão',
        descricao: 'Funções de alta persuasão, abertura de grandes contas, negociações estratégicas de alto impacto e liderança comercial.',
        exemplosAbrangencia: 'No setor comercial, você pode atuar desde executivo de contas e gestor de parcerias até diretor comercial e de receitas.',
        iconeTag: 'Comercial',
      },
      {
        nome: 'Comunicação Estratégica, Marketing & Relações Públicas',
        descricao: 'Construção de narrativas, posicionamento público de marcas, influência social e mobilização de audiências e clientes.',
        exemplosAbrangencia: 'Na comunicação, sua atuação pode ir de consultor de imagem pública e branding a diretor de marketing e porta-voz corporativo.',
        iconeTag: 'Comunicação',
      },
      {
        nome: 'Direito & Negociação Estratégica',
        descricao: 'Defesa vigorosa de interesses, sustentação oral, acordos contratuais complexos, conciliação e arbitragem corporativa.',
        exemplosAbrangencia: 'No direito, você pode atuar de advogado contencioso e negociador de fusões até gestor de litígios e relações institucionais.',
        iconeTag: 'Direito',
      },
      {
        nome: 'Recursos Humanos, Treinamento & Liderança',
        descricao: 'Atração de lideranças, desenvolvimento executivo, palestras transformadoras e condução de mudanças culturais na organização.',
        exemplosAbrangencia: 'Em RH, você pode atuar de palestrante motivacional e facilitador a diretor de gente e gestão de alta liderança.',
        iconeTag: 'RH & Pessoas',
      },
      {
        nome: 'Saúde & Gestão de Cuidado Relacional',
        descricao: 'Atuação na área da saúde com ênfase no contato humano, diagnóstico rápido, orientação ao paciente e liderança de equipes médicas.',
        exemplosAbrangencia: 'Na saúde, você pode atuar de médico e cirurgião a gestor de clínicas, odontologista ou consultor de saúde integrada.',
        iconeTag: 'Saúde',
      },
    ];
  }

  // Se D predominante
  if (primary === 'D') {
    return [
      {
        nome: 'Empreendedorismo & Gestão Executiva',
        descricao: 'Ambientes focados em resultados agressivos, tomada rápida de decisões e liderança de transformações de grande escala.',
        exemplosAbrangencia: 'Pode atuar de fundador e CEO a diretor executivo de operações e expansão corporativa.',
        iconeTag: 'Gestão Executiva',
      },
      {
        nome: 'Direito Contencioso & Negociação de Alto Impacto',
        descricao: 'Enfrentamento de disputas judiciais complexas, recuperação de ativos e negociações duras de contratos.',
        exemplosAbrangencia: 'Pode atuar de advogado de contencioso cível/trabalhista a árbitro e gestor jurídico.',
        iconeTag: 'Direito',
      },
      {
        nome: 'Operações Industriais & Agronegócio',
        descricao: 'Comando de linhas de produção, cadeias produtivas complexas, logística pesada e agronegócio de grande porte.',
        exemplosAbrangencia: 'Pode atuar de gestor de fazendas de grande porte a diretor de logística, suprimentos e operações industriais.',
        iconeTag: 'Operações',
      },
      {
        nome: 'Vendas Corporativas B2B & Expansão de Mercado',
        descricao: 'Fechamento de contratos de alto valor e superação contínua de metas desafiadoras.',
        exemplosAbrangencia: 'Pode atuar de líder comercial a consultor de fusões e aquisições de empresas.',
        iconeTag: 'Comercial B2B',
      },
    ];
  }

  // Se I predominante
  if (primary === 'I') {
    return [
      {
        nome: 'Comunicação, Mídia & Criação',
        descricao: 'Interação direta com o público, produção de conteúdo persuasivo, entretenimento e relações sociais.',
        exemplosAbrangencia: 'Pode atuar de jornalista e publicitário a influenciador e mestre de cerimônias.',
        iconeTag: 'Comunicação',
      },
      {
        nome: 'Comercial & Vendas Relacionais',
        descricao: 'Construção de laços de confiança de longo prazo com clientes e encantamento no atendimento.',
        exemplosAbrangencia: 'Pode atuar de executivo de vendas e consultor de atendimento a gestor de parcerias e patrocínios.',
        iconeTag: 'Vendas',
      },
      {
        nome: 'Educação, Treinamento & Desenvolvimento Humano',
        descricao: 'Didática inspiradora, engajamento de alunos e mentorias em grupo.',
        exemplosAbrangencia: 'Pode atuar de professor universitário e treinador corporativo a coordenador pedagógico.',
        iconeTag: 'Educação',
      },
      {
        nome: 'Saúde & Psicologia / Acolhimento',
        descricao: 'Escuta ativa e facilitação de vínculos de cuidado interpessoal.',
        exemplosAbrangencia: 'Pode atuar de psicólogo e terapeuta a médico de família e gestor de bem-estar.',
        iconeTag: 'Saúde & Bem-Estar',
      },
    ];
  }

  // Se S predominante
  if (primary === 'S') {
    return [
      {
        nome: 'Saúde & Cuidados Humanos',
        descricao: 'Ambientes dedicados ao cuidado contínuo, empatia diária, paciência e acolhimento estruturado.',
        exemplosAbrangencia: 'Na saúde, você pode atuar de enfermeiro e fisioterapeuta a médico clínico, psicólogo ou fonoaudiólogo.',
        iconeTag: 'Saúde',
      },
      {
        nome: 'Educação & Pedagogia',
        descricao: 'Ensino estruturado, paciência no desenvolvimento de outros e suporte psicopedagógico.',
        exemplosAbrangencia: 'Pode atuar de pedagogo e professor de ensino fundamental a coordenador de apoio ao aluno.',
        iconeTag: 'Educação',
      },
      {
        nome: 'Recursos Humanos, Clima Organizacional & Apoio Social',
        descricao: 'Manutenção da harmonia da equipe, programas de qualidade de vida e escuta de colaboradores.',
        exemplosAbrangencia: 'Pode atuar de analista de departamento pessoal e assistente social a consultor interno de RH junto às lideranças.',
        iconeTag: 'RH & Social',
      },
      {
        nome: 'Administrativo & Gestão de Rotinas e Atendimento',
        descricao: 'Execução de processos regulares, suporte a clientes e garantia de estabilidade operacional.',
        exemplosAbrangencia: 'Pode atuar de coordenador administrativo a gerente de atendimento ao cliente.',
        iconeTag: 'Administrativo',
      },
    ];
  }

  // Se C predominante
  return [
    {
      nome: 'Tecnologia da Informação & Engenharia de Software',
      descricao: 'Ambientes que exigem raciocínio lógico, atenção a detalhes estruturais, regras claras de código e precisão técnica.',
      exemplosAbrangencia: 'Na área de tecnologia, você pode atuar de programador e cientista de dados a arquiteto de sistemas e especialista em segurança digital.',
      iconeTag: 'Tecnologia & TI',
    },
    {
      nome: 'Finanças, Contabilidade & Auditoria',
      descricao: 'Controle contábil minucioso, cumprimento das leis fiscais, análise financeira e organização de dados.',
      exemplosAbrangencia: 'Em finanças, pode atuar de contador e perito contábil a auditor fiscal e diretor de controles e conformidade.',
      iconeTag: 'Finanças',
    },
    {
      nome: 'Engenharia, Qualidade & Gestão de Processos',
      descricao: 'Desenvolvimento de projetos técnicos, cálculo estrutural, certificações de qualidade e garantia de padrão.',
      exemplosAbrangencia: 'Na engenharia, pode atuar de engenheiro de controle e qualidade a auditor de processos industriais.',
      iconeTag: 'Engenharia',
    },
    {
      nome: 'Direito Tributário, Conformidade & Contratos',
      descricao: 'Estudo aprofundado da legislação, redação minuciosa de cláusulas contratuais e prevenção de riscos legais.',
      exemplosAbrangencia: 'No direito técnico, pode atuar de consultor tributário a analista de conformidade legal e parecerista.',
      iconeTag: 'Conformidade',
    },
  ];
}

// Algoritmo refinado de cálculo de Fit Comportamental (0 a 100%) entre o perfil do usuário e a profissão exercida
function calcularFitComportamentalReal(
  cargo: string,
  profileCode: string,
  scores: Scores
): { percentual: number; explicacaoNatureza: string } {
  const c = cargo.toLowerCase().trim();
  const code = profileCode.toUpperCase();

  // Demandas comportamentais estimadas da profissão (D, I, S, C ideais na escala 0-100)
  let ideal = { D: 50, I: 50, S: 50, C: 50 };
  let explicacao = 'Função com demandas generalistas equilibradas.';

  // 1. Programação / TI / Engenharia de Software / Ciência de Dados
  if (
    c.includes('programad') ||
    c.includes('desenvolved') ||
    c.includes('software') ||
    c.includes('coder') ||
    c.includes('dev') ||
    c.includes('computa') ||
    c.includes('dados') ||
    c.includes('backend') ||
    c.includes('frontend')
  ) {
    ideal = { D: 35, I: 20, S: 65, C: 90 };
    explicacao =
      'A profissão exige alta concentração analítica isolada, atenção meticulosa a erros minúsculos de sintaxe e regras estritas de lógica (Alta Conformidade C), com baixa demanda de persuasão verbal constante.';
  }
  // 2. Contabilidade / Auditoria / Compliance / Perícia
  else if (
    c.includes('contad') ||
    c.includes('auditor') ||
    c.includes('fiscal') ||
    c.includes('compliance') ||
    c.includes('perit')
  ) {
    ideal = { D: 35, I: 25, S: 65, C: 95 };
    explicacao =
      'Exige conferência documental rigorosa, checagem sistemática de planilhas e relatórios contábeis, pouca margem para improvisos e atenção estrita às normas.';
  }
  // 3. Vendas / Comercial / Negociação / Corretor / Expansão
  else if (
    c.includes('vendedor') ||
    c.includes('vendas') ||
    c.includes('comercial') ||
    c.includes('corretor') ||
    c.includes('prospect') ||
    c.includes('executivo de contas')
  ) {
    ideal = { D: 80, I: 90, S: 35, C: 30 };
    explicacao =
      'Demanda alta extroversão, firmeza emocional para lidar com recusas, ritmo acelerado, comunicação envolvente e forte foco em fechamento de negócios e metas.';
  }
  // 4. Marketing / Comunicação / Publicidade / Jornalismo / Relações Públicas
  else if (
    c.includes('market') ||
    c.includes('comunica') ||
    c.includes('publicid') ||
    c.includes('jornal') ||
    c.includes('social media') ||
    c.includes('propaganda')
  ) {
    ideal = { D: 60, I: 90, S: 45, C: 40 };
    explicacao =
      'Demanda criatividade expressiva, sintonia com diferentes públicos, dinamismo social, facilidade para criar narrativas e contato constante com pessoas.';
  }
  // 5. Empreendedorismo / CEO / Diretor / Sócio / Liderança Executiva
  else if (
    c.includes('empreended') ||
    c.includes('ceo') ||
    c.includes('diretor') ||
    c.includes('sócio') ||
    c.includes('empresári') ||
    c.includes('fundador')
  ) {
    ideal = { D: 90, I: 80, S: 35, C: 45 };
    explicacao =
      'Exige coragem para assumir riscos calculados, assertividade direta nas decisões, comando de equipes, cobrança contínua de entregas e visão ambiciosa de futuro.';
  }
  // 6. Saúde: Médico / Cirurgião / Dentista
  else if (c.includes('médic') || c.includes('cirurgi') || c.includes('dentista') || c.includes('odontolog')) {
    ideal = { D: 65, I: 55, S: 65, C: 80 };
    explicacao =
      'Exige precisão científica e técnica sob pressão, aliada a capacidade de decisão assertiva e escuta atenta das necessidades dos pacientes.';
  }
  // 7. Saúde & Cuidados: Enfermagem / Fisioterapia / Psicologia / Terapia / Nutrição
  else if (
    c.includes('enferm') ||
    c.includes('psicólog') ||
    c.includes('fisioterap') ||
    c.includes('nutri') ||
    c.includes('terapeuta')
  ) {
    ideal = { D: 30, I: 65, S: 90, C: 60 };
    explicacao =
      'Demanda acolhimento sincero, paciência inabalável, escuta ativa e profunda empatia para apoiar pessoas em momentos vulneráveis.';
  }
  // 8. Jurídico / Direito / Advogado / Magistrado
  else if (c.includes('advogad') || c.includes('direito') || c.includes('jurídic') || c.includes('juiz') || c.includes('promotor de justiça')) {
    ideal = { D: 75, I: 60, S: 45, C: 80 };
    explicacao =
      'Exige fundamentação legal minuciosa, poder de argumentação e sustentação oral, assertividade em debates e capacidade de estruturar defesas sob pressão.';
  }
  // 9. Recursos Humanos / Treinamento / Departamento Pessoal
  else if (c.includes('rh') || c.includes('recursos humanos') || c.includes('gestão de pessoas') || c.includes('recrutad') || c.includes('treinament')) {
    ideal = { D: 45, I: 80, S: 75, C: 50 };
    explicacao =
      'Exige facilidade de relacionamento interpessoal, mediação empática de conflitos, sensibilidade para leitura de pessoas e habilidade de desenvolver talentos.';
  }
  // 10. Administrativo / Atendimento / Recepção / Suporte
  else if (
    c.includes('administrativ') ||
    c.includes('atendimento') ||
    c.includes('suporte') ||
    c.includes('recep') ||
    c.includes('secret') ||
    c.includes('balcão')
  ) {
    ideal = { D: 30, I: 55, S: 80, C: 70 };
    explicacao =
      'Exige disciplina de rotina, paciência para lidar com solicitações variadas, organização de controles e cordialidade constante no trato diário.';
  }
  // 11. Educação / Professor / Pedagogo / Instrutor
  else if (c.includes('profess') || c.includes('pedagog') || c.includes('educad') || c.includes('instrut')) {
    ideal = { D: 40, I: 80, S: 75, C: 55 };
    explicacao =
      'Exige didática paciente, expressividade envolvente para prender a atenção, estruturação de planos de aula e acompanhamento individual do aprendizado.';
  }
  // 12. Engenharia Geral / Arquitetura / Projetos
  else if (c.includes('engenh') || c.includes('arquit') || c.includes('calculist')) {
    ideal = { D: 55, I: 35, S: 60, C: 85 };
    explicacao =
      'Exige pensamento estrutural rigoroso, respeito estrito a normas técnicas e cálculos de precisão, planejamento de etapas e controle da qualidade.';
  } else {
    // Caso padrão: se o código do perfil tem D ou I, infere leve alinhamento com iniciativa e interação
    ideal = {
      D: code.includes('D') ? 70 : 45,
      I: code.includes('I') ? 75 : 45,
      S: code.includes('S') ? 70 : 45,
      C: code.includes('C') ? 75 : 45,
    };
  }

  // Pontuações reais do usuário
  const userD = scores?.D ?? (code.includes('D') ? 75 : 35);
  const userI = scores?.I ?? (code.includes('I') ? 85 : 35);
  const userS = scores?.S ?? (code.includes('S') ? 75 : 35);
  const userC = scores?.C ?? (code.includes('C') ? 85 : 35);

  // Distância euclidiana normalizada entre o perfil real e o ideal da função
  const diffD = Math.abs(userD - ideal.D);
  const diffI = Math.abs(userI - ideal.I);
  const diffS = Math.abs(userS - ideal.S);
  const diffC = Math.abs(userC - ideal.C);

  const meanDiff = (diffD + diffI + diffS + diffC) / 4;

  // Converte a diferença média em percentual de fit comportamental calibrado
  // Se meanDiff for pequena (< 12), fit >= 85%.
  // Se for entre 13 e 24, fit fica entre 70 e 84%.
  // Se for entre 25 e 36, fit fica entre 50 e 69%.
  // Se for > 37, fit fica < 50%.
  let rawFit = Math.round(100 - meanDiff * 1.35);
  rawFit = Math.max(28, Math.min(97, rawFit));

  return { percentual: rawFit, explicacaoNatureza: explicacao };
}

export const CarreiraTab: React.FC<CarreiraTabProps> = ({
  participantRole,
  participantProfileCode,
  current,
}) => {
  const careerRecord =
    DISC_CAREERS_DATABASE.find((c) => c.codigo === participantProfileCode) || DISC_CAREERS_DATABASE[0];

  const D = current?.D ?? 50;
  const I = current?.I ?? 50;
  const S = current?.S ?? 50;
  const C = current?.C ?? 50;

  const isD = D >= DISC_BAND_LIMITS.ALTO_MIN;
  const isI = I >= DISC_BAND_LIMITS.ALTO_MIN;
  const isC = C >= DISC_BAND_LIMITS.ALTO_MIN;

  // Busca do cadastro do usuário logado (ex: 'Programador' ou o que foi cadastrado)
  const storedUser = typeof window !== 'undefined' ? getStoredCurrentUser() : null;
  const profissaoDoCadastro =
    (participantRole &&
      !participantRole.includes('Conquistador') &&
      !participantRole.includes('Motivador') &&
      !participantRole.includes('Promotor') &&
      !participantRole.includes('Executor') &&
      participantRole.trim()) ||
    storedUser?.profissao ||
    'Programador';

  // Estado editável da profissão
  const [cargoDigitado, setCargoDigitado] = useState(profissaoDoCadastro);
  const [editandoCargo, setEditandoCargo] = useState(false);
  const [tempCargo, setTempCargo] = useState(profissaoDoCadastro);

  const handleSalvarCargo = () => {
    if (tempCargo.trim()) {
      setCargoDigitado(tempCargo.trim());
    }
    setEditandoCargo(false);
  };

  // Cálculo de Fit Real (0 a 100%)
  const { percentual: fitPercentual, explicacaoNatureza } = calcularFitComportamentalReal(
    cargoDigitado,
    participantProfileCode,
    current
  );

  const areasPropostas = getAreasPropostasPorPerfil(participantProfileCode);

  return (
    <div className="space-y-8">
      {/* ── CABEÇALHO DA ABA ── */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-lg font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-indigo-600" />
          <span>Carreira: Orientação Profissional e Aderência à Função</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Análise comportamental da profissão informada, nível de compatibilidade e caminhos práticos para investir, ajustar a rota ou planejar uma transição de carreira.
        </p>
      </div>

      {/* ── CARD OFICIAL DE FIT COM A PROFISSÃO CADASTRADA (PADRÃO CLARO / MODO ESCURO) ── */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-6">
        {/* Cabeçalho do Card */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                Aderência à Profissão Informada
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                Perfil: <strong className="text-slate-900 dark:text-white">{participantProfileCode}</strong> ({careerRecord.titulo})
              </span>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <span>Profissão no Cadastro:</span>
                <span className="text-indigo-600 dark:text-indigo-400 underline decoration-indigo-300 underline-offset-4">
                  {cargoDigitado}
                </span>
              </div>

              {!editandoCargo ? (
                <button
                  type="button"
                  onClick={() => {
                    setTempCargo(cargoDigitado);
                    setEditandoCargo(true);
                  }}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors"
                >
                  Alterar profissão / Simular outra
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={tempCargo}
                    onChange={(e) => setTempCargo(e.target.value)}
                    placeholder="Digite a profissão a simular..."
                    className="px-3 py-1 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs border border-indigo-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleSalvarCargo}
                    className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer hover:bg-indigo-700 transition-colors"
                  >
                    Calcular Fit
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditandoCargo(false)}
                    className="px-2 py-1 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {explicacaoNatureza}
            </p>
          </div>

          {/* Badge de Porcentagem de Fit (0 a 100%) */}
          <div
            className={`flex items-center gap-4 px-5 py-3.5 rounded-2xl border self-start md:self-auto shrink-0 ${
              fitPercentual >= 85
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                : fitPercentual >= 70
                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200'
                : fitPercentual >= 50
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
            }`}
          >
            <div className="text-right">
              <span className="block text-[10px] uppercase tracking-wider font-black opacity-80">
                Fit Comportamental
              </span>
              <span className="text-xs font-bold">
                {fitPercentual >= 85
                  ? 'Excelente Aderência'
                  : fitPercentual >= 70
                  ? 'Boa Compatibilidade'
                  : fitPercentual >= 50
                  ? 'Aderência Moderada'
                  : 'Baixo Fit / Alto Risco'}
              </span>
            </div>
            <div
              className={`w-14 h-14 rounded-2xl font-black text-xl flex items-center justify-center font-mono shadow-sm ${
                fitPercentual >= 85
                  ? 'bg-emerald-600 text-white'
                  : fitPercentual >= 70
                  ? 'bg-blue-600 text-white'
                  : fitPercentual >= 50
                  ? 'bg-amber-500 text-white'
                  : 'bg-rose-600 text-white animate-pulse'
              }`}
            >
              {fitPercentual}%
            </div>
          </div>
        </div>

        {/* ── CONTEÚDO BASEADO NAS FAIXAS DE FIT EXIGIDAS ── */}

        {/* CASO 1: MAIOR QUE 70% (>= 85% focar na carreira e variações; 70-84% incentiva a investir) */}
        {fitPercentual >= 70 && (
          <div className="space-y-4">
            <div
              className={`p-5 rounded-2xl border space-y-2.5 ${
                fitPercentual >= 85
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                  : 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/60'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`w-5 h-5 ${
                    fitPercentual >= 85 ? 'text-emerald-600' : 'text-blue-600'
                  }`}
                />
                <h4
                  className={`text-sm sm:text-base font-black uppercase tracking-wider ${
                    fitPercentual >= 85
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : 'text-blue-800 dark:text-blue-300'
                  }`}
                >
                  {fitPercentual >= 85
                    ? 'Diretriz Estratégica: Focar Plenamente Nesta Carreira e em Suas Variações'
                    : 'Diretriz Estratégica: Incentivo Firme a Investir e se Consolidar Nesta Carreira'}
                </h4>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {fitPercentual >= 85 ? (
                  <>
                    Seu perfil natural <strong>{participantProfileCode} ({careerRecord.titulo})</strong> possui{' '}
                    <strong>altíssima sinergia comportamental</strong> com a função de{' '}
                    <strong>{cargoDigitado}</strong>. Você despende o mínimo de energia adaptativa para entregar
                    excelência, pois suas forças espontâneas (iniciativa, influência, ritmo e postura) coincidem
                    diretamente com o que a carreira demanda. Recomendamos <strong>focar nessa carreira e em todas as suas variações de mercado</strong>{' '}
                    (como especializações de ponta, consultorias, posições executivas e liderança do setor).
                  </>
                ) : (
                  <>
                    Há uma <strong>compatibilidade sólida (70% a 84%)</strong> entre o seu perfil e a profissão de{' '}
                    <strong>{cargoDigitado}</strong>. Vale a pena <strong>investir e acelerar o desenvolvimento</strong>{' '}
                    nesta trajetória, aprimorando competências técnicas complementares e posicionando-se em frentes
                    onde seus traços predominantes gerem maior diferencial competitivo.
                  </>
                )}
              </p>
            </div>
          </div>
        )}

        {/* CASO 2: ENTRE 50% E 69% (Incentiva a repensar a carreira e buscar áreas propostas) */}
        {fitPercentual >= 50 && fitPercentual < 70 && (
          <div className="space-y-5">
            <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-2.5">
              <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <h4 className="text-sm sm:text-base font-black uppercase tracking-wider">
                  Diretriz Estratégica: Incentivo a Repensar a Carreira
                </h4>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                O fit comportamental com <strong>{cargoDigitado}</strong> encontra-se em faixa moderada (
                <strong>{fitPercentual}%</strong>). Isso significa que, embora você consiga executar a função com esforço
                e disciplina, a rotina diária exige uma <strong>adaptação comportamental constante</strong> que costuma
                gerar cansaço mental, sensação de estagnação e drenagem gradual de energia a médio prazo.{' '}
                <strong>Incentivamos você a repensar sua carreira</strong> e planejar uma transição gradual em direção às{' '}
                <strong>áreas profissionais propostas abaixo</strong>, onde seu perfil natural{' '}
                <strong>{participantProfileCode}</strong> encontrará fluidez, motivação espontânea e muito maior potencial
                de realização.
              </p>
            </div>

            {/* Áreas Propostas Mais Aderentes ao Perfil */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Áreas Mais Aderentes ao seu Perfil {participantProfileCode} (Campos de Atuação Estratégica):
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Lembre-se: tratam-se de <strong>áreas completas</strong>, nas quais você pode desempenhar diferentes
                cargos e níveis de senioridade (por exemplo, na saúde você pode atuar de médico e gestor a terapeuta ou
                especialista relacional).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                {areasPropostas.map((area, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-2 hover:border-indigo-400 transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/40 inline-block">
                        {area.iconeTag}
                      </span>
                      <h5 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                        {area.nome}
                      </h5>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {area.descricao}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                      {area.exemplosAbrangencia}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CASO 3: ABAIXO DE 50% (Indicação assertiva de trocar de carreira devido a estresse e desgaste) */}
        {fitPercentual < 50 && (
          <div className="space-y-5">
            <div className="p-5 sm:p-6 rounded-2xl bg-rose-50/80 dark:bg-rose-950/40 border-2 border-rose-300 dark:border-rose-800 space-y-3">
              <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-400">
                <Flame className="w-5 h-5 text-rose-600 animate-bounce" />
                <h4 className="text-sm sm:text-base font-black uppercase tracking-wider">
                  Alerta Importante: Indicação Assertiva para Troca de Carreira
                </h4>
              </div>
              <p className="text-xs sm:text-sm text-rose-950 dark:text-rose-200 leading-relaxed font-medium">
                O índice de fit com a profissão de <strong>{cargoDigitado}</strong> é de apenas{' '}
                <strong className="underline font-mono">{fitPercentual}%</strong>. Existe uma discrepância comportamental
                crítica entre o que a atividade exige no dia a dia (ex: isolamento extremo, rotinas minuciosas e
                ausência de persuasão) e o seu perfil natural{' '}
                <strong>{participantProfileCode} ({careerRecord.titulo})</strong>.
              </p>
              <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-rose-200 dark:border-rose-900/60 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1.5">
                <div className="font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" /> Riscos de Permanência Prolongada:
                </div>
                <p>
                  Manter-se exercendo uma carreira com compatibilidade abaixo de 50% obriga a um <strong>esforço de
                  adaptação crônico e artificial</strong>. A literatura comportamental comprova que esse desgaste contínuo
                  é o principal gatilho para <strong>esgotamento físico e mental (Burnout), crises de ansiedade,
                  oscilações emocionais, sentimento de inadequação e estresse elevado</strong>.
                </p>
                <p className="font-semibold text-slate-900 dark:text-white pt-1">
                  Portanto, <strong>a recomendação mais assertiva e saudável é estruturar com calma uma transição de
                  carreira</strong>, direcionando seu futuro para áreas de mercado altamente sintonizadas com o seu DNA
                  comportamental natural.
                </p>
              </div>
            </div>

            {/* Áreas Propostas Mais Aderentes ao Perfil */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Áreas Propostas Mais Aderentes para sua Transição de Carreira:
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direcione seu plano de desenvolvimento para estas <strong>áreas amplas</strong>, onde suas forças
                espontâneas serão celebradas e você poderá atuar em múltiplos papéis com alto bem-estar e retorno financeiro:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                {areasPropostas.map((area, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-2 hover:border-emerald-500 transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40 inline-block">
                        {area.iconeTag}
                      </span>
                      <h5 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                        {area.nome}
                      </h5>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {area.descricao}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                      {area.exemplosAbrangencia}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── 1. AMBIENTES DE TRABALHO IDEAIS & FATORES DE MOTIVAÇÃO PROFISSIONAL ── */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Building2 className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Ambientes de Trabalho Ideais & Fatores de Motivação Profissional
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Locais e culturas de trabalho onde você rende melhor e o que costuma manter sua motivação em alta.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
              Ambientes de Trabalho Mais Favoráveis
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isC
                ? 'Ambientes organizados, com processos bem definidos, autonomia técnica, respeito à qualidade, valorização de dados confiáveis e pouca improvisação desordenada.'
                : isD
                ? 'Ambientes dinâmicos, orientados a metas desafiadoras, com liberdade para decidir, espaço para inovar rápido e autonomia na condução de projetos.'
                : isI
                ? 'Ambientes colaborativos, com troca frequente entre pessoas, comunicação aberta, reconhecimento visível e variedade de projetos.'
                : 'Ambientes estáveis e harmoniosos, com rotinas previsíveis, equipes cooperativas e apoio mútuo no dia a dia.'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
              Fatores de Motivação Profissional (O que te impulsiona)
            </span>
            <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2 list-disc list-inside">
              <li className="leading-relaxed">Desafios que permitam aplicar suas habilidades naturais com autonomia e impacto.</li>
              <li className="leading-relaxed">Reconhecimento baseado na excelência das entregas e no impacto dos resultados gerados.</li>
              <li className="leading-relaxed">Oportunidade de influenciar estratégias e interagir com pares de alta competência.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── 2. ALINHAMENTO COM PAPÉIS DE LIDERANÇA, GESTÃO E EXECUÇÃO TÉCNICA ── */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Compass className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Alinhamento com Papéis de Liderança, Gestão e Execução Técnica
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adequação natural entre seu perfil comportamental e as exigências de papéis corporativos.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
              Fit com Liderança Estratégica & Gestão por Processos
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isD
                ? 'Forte vocação para liderar pela visão e velocidade, definindo diretrizes claras, motivando o time rumo a metas audaciosas e cobrando eficiência nas entregas.'
                : isI
                ? 'Liderança inspiradora e carismática, engajando as pessoas pelo entusiasmo, comunicação aberta e promoção de um clima organizacional vibrante.'
                : isC
                ? 'Liderança técnica, governança, auditoria e arquitetura de soluções, onde a precisão e o planejamento garantem o sucesso corporativo.'
                : 'Liderança servidora e facilitadora, promovendo consenso, harmonia, segurança e estabilidade para toda a equipe.'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
              Equilíbrio entre Execução Tática e Visão de Longo Prazo
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Capacidade de articular entregas imediatas sem perder de vista os objetivos estratégicos de longo prazo, garantindo sustentabilidade e crescimento contínuo.
            </p>
          </div>
        </div>
      </div>

      {/* ── 3. PLANO DE DESENVOLVIMENTO DE COMPETÊNCIAS PARA TRANSIÇÃO & CRESCIMENTO ── */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <Target className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Plano de Desenvolvimento para Transição & Crescimento de Carreira
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Competências-chave a desenvolver para acelerar sua progressão e segurança profissional.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
              Competências Críticas de Alavancagem Profissional
            </span>
            <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2 list-disc list-inside">
              <li className="leading-relaxed">
                <strong>Alinhamento Vocacional:</strong> Posicionar-se ativamente em projetos e funções que solicitem suas características naturais predominantes.
              </li>
              <li className="leading-relaxed">
                <strong>Comunicação Adaptativa:</strong> Calibrar a forma de falar e negociar conforme o perfil dos tomadores de decisão da empresa.
              </li>
              <li className="leading-relaxed">
                <strong>Gestão Energética:</strong> Monitorar períodos de alto esforço adaptativo e implementar pausas estratégicas de recarga cognitiva.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── 4. RISCOS DE ESTAGNAÇÃO E BLINDAGEM CONTRA ESGOTAMENTO (BURNOUT) ── */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <span className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Riscos de Estagnação & Blindagem Contra Esgotamento (Burnout)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Armadilhas comportamentais e estratégias de preservação de energia física e mental.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-rose-50/40 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 block">
              Gatilhos de Desgaste e Incompatibilidade
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Exigir de si mesmo desempenhos brilhantes em atividades cujas demandas colidem com seu perfil natural é a receita direta para estresse crônico, perda de brilho nos olhos e estagnação na carreira.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/40 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
              Estratégias de Blindagem e Preservação
            </span>
            <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2 list-disc list-inside">
              <li className="leading-relaxed">Definir limites claros de expediente e desconexão digital.</li>
              <li className="leading-relaxed">Buscar delegar ou automatizar tarefas com alto custo adaptativo.</li>
              <li className="leading-relaxed">Priorizar funções que remunerem sua inteligência natural e diferencial comportamental.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── 5. RECOMENDAÇÕES DE FIT CULTURAL & TRILHAS DE PROGRESSÃO ── */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Award className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Recomendações de Fit Cultural & Trilhas Estratégicas
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Alinhamento com culturas organizacionais e mapeamento de trilhas ideais de crescimento de carreira.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
              Fit Cultural Ideal
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Organizações que valorizam a meritocracia, inovação constante, reconhecimento pelo impacto real gerado e flexibilidade para aplicar soluções originais.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
              Trilhas de Crescimento Recomendadas
            </span>
            <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2 list-disc list-inside">
              <li className="leading-relaxed"><strong>Liderança Executiva & Expansão:</strong> Direção de áreas com autonomia e metas arrojadas.</li>
              <li className="leading-relaxed"><strong>Gestão Estratégica de Negócios:</strong> Desenvolvimento de novos produtos, clientes e parcerias.</li>
              <li className="leading-relaxed"><strong>Consultoria & Empreendedorismo:</strong> Criação de soluções corporativas e novos negócios.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarreiraTab;
