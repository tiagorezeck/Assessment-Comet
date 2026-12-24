export interface MbtiProfessionCategory {
  categoria: string;
  lista: string[];
}

export interface MbtiCompleteProfile {
  code: string;
  archetypeTitle: string;
  populationPct: string;
  visaoGeral: string[];
  caracteristicasPersonalidade: string[];
  descricaoAbrangente: string[];
  motivadoresTrabalho: string[];
  contribuicaoLideranca: {
    contribuicaoEquipe: string;
    estiloLideranca: string;
    desafiosProfissionais: string;
    recomendacoes: string;
  };
  profissoesPorCategoria: MbtiProfessionCategory[];
  amorRelacionamentos: {
    visaoAmor: string;
    qualidadesAmor: string;
    desafiosAmor: string;
    fechamentoAmor: string;
  };
  combinacoesCuriosidades: {
    afinidadesAmorosas: string;
    tracosCaracteristicos: string;
  };
}

export const MBTI_COMPLETE_PROFILES_N: Record<string, MbtiCompleteProfile> = {
  INTJ: {
    code: 'INTJ',
    archetypeTitle: 'Personalidade Arquiteto (Estrategista / Mentor)',
    populationPct: '~2,1% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 3,3% homens e 0,8% mulheres)',
    visaoGeral: [
      'Introversão (I), Intuição (N), Pensamento (T) e Julgamento (J): os INTJs combinam uma mente analítica voltada a sistemas complexos com determinação firme para transformar visões estratégicas em resultados concretos. Raras vezes se contentam com respostas superficiais; enxergam padrões invisíveis de longo prazo e trabalham com foco disciplinado para aperfeiçoar métodos, estruturas e organizações.',
      'Estimado em cerca de 2,1% na amostra histórica norte-americana do manual MBTI (CPP, sem norma brasileira validada), o Arquiteto/Estrategista figura entre os perfis mais independentes e orientados à competência técnica, buscando compreender o funcionamento profundo da realidade para redesenhá-la com maior eficiência e coerência.',
    ],
    caracteristicasPersonalidade: [
      'Reservados e altamente introspectivos, os INTJs recarregam energia em silêncio e preferem interações objetivas com poucas pessoas intelectualmente estimulantes. Sua atenção dirige-se naturalmente a conceitos abstratos, projeções futuras e causas estruturais, em vez de detalhes rotineiros imediatos.',
      'Em suas decisões, aplicam critérios estritamente lógicos, imparciais e orientados por eficácia. Costumam organizar a vida e os projetos por meio de planos definidos, metas de longo prazo e padrões exigentes de qualidade, sentindo desconforto quando expostos a improviso constante ou falta de método.',
      'Têm confiança elevada na própria capacidade analítica e exigem de si mesmos tanto quanto exigem da equipe. Embora mantenham postura calma e contida externamente, nutrem enorme intensidade intelectual por dentro e raramente aceitam regras apenas por tradição — precisam compreender a lógica que as justifica.',
      'Quando estimulados por desafios complexos e autonomia real, demonstram engenhosidade incomum para antecipar riscos, integrar múltiplas variáveis e construir soluções duradouras. Precisam, contudo, cuidar para não parecerem distantes ou excessivamente críticos quando outras pessoas seguem ritmos mais emotivos ou graduais.',
    ],
    descricaoAbrangente: [
      'Como colaboradores, rendem ao máximo em funções que exigem autonomia intelectual, pesquisa estratégica e solução de problemas inéditos, desmotivando-se rapidamente com tarefas burocráticas ou repetitivas. Como líderes, não buscam popularidade fácil: conquistam respeito pela competência, pela visão clara de futuro e pela disposição de tomar decisões difíceis com base em mérito.',
      'Por valorizarem autenticidade lógica e eficiência, têm pouca paciência para jogos políticos ou elogios vazios. Quando escolhem investir em alguém ou em um projeto, porém, demonstram lealdade sólida, seriedade ética e comprometimento duradouro com a evolução mútua.',
    ],
    motivadoresTrabalho: [
      'Exija visão estratégica, raciocínio sistêmico e solução de problemas complexos.',
      'Ofereça alta autonomia para definir como executar minhas metas após o alinhamento de objetivos.',
      'Valorize competência técnica, mérito objetivo e qualidade intelectual acima de política interna.',
      'Permita trabalhar com colegas preparados, diretos e comprometidos com alto desempenho.',
      'Evite microgerenciamento, reuniões excessivas sem pauta clara e burocracia improdutiva.',
      'Dê acesso a aprendizado contínuo, dados confiáveis e ferramentas que ampliem a eficiência.',
      'Envolva planejamento de longo prazo, inovação estruturada e melhoria de sistemas.',
      'Reconheça contribuições pela solidez dos resultados e originalidade das soluções criadas.',
      'Respeite períodos de concentração individual sem interrupções constantes.',
      'Permita questionar processos antigos e implementar melhorias baseadas em evidências.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Traz clareza arquitetônica, antecipa gargalos futuros antes que ocorram, estrutura processos escaláveis e eleva o padrão técnico do grupo.',
      estiloLideranca:
        'Estratégico, exigente e objetivo; define metas claras, confia na competência de especialistas autônomos e foca na arquitetura do resultado.',
      desafiosProfissionais:
        'Impaciência com ritmos mais lentos ou argumentos pouco estruturados; tendência ao perfeccionismo solitário e dificuldade em celebrar conquistas antes de partir para o próximo problema.',
      recomendacoes:
        'Explicar o raciocínio por trás das decisões para engajar quem executa; incluir o impacto emocional na comunicação de feedbacks; delegar a execução operacional sem exigir controle absoluto de cada detalhe.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Estratégia, Engenharia & Tecnologia',
        lista: ['Arquiteto de software', 'Engenheiro de sistemas', 'Cientista de dados', 'Pesquisador de IA', 'Consultor estratégico', 'Engenheiro aeroespacial'],
      },
      {
        categoria: 'Finanças, Negócios & Direito',
        lista: ['Analista quantitativo / financeiro', 'Gestor de investimentos', 'Empreendedor de tecnologia', 'Advogado corporativo / tributário', 'Diretor de planejamento'],
      },
      {
        categoria: 'Ciência & Academia',
        lista: ['Pesquisador científico', 'Professor universitário', 'Economista', 'Matemático aplicado', 'Analista de inteligência'],
      },
      {
        categoria: 'Arquitetura, Design & Saúde',
        lista: ['Arquiteto / Urbanista', 'Designer de sistemas UX', 'Médico cirurgião / pesquisador', 'Farmacologista'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o INTJ aborda o relacionamento com a mesma profundidade e seletividade que aplica às grandes escolhas da vida. Não se envolve por impulso superficial; prefere construir um vínculo reservado, estável e baseado em admiração intelectual, confiança mútua e projetos compartilhados de longo prazo.',
      qualidadesAmor:
        'Lealdade silenciosa e profunda; resolução objetiva de impasses práticos; compromisso sério quando escolhe alguém; honestidade direta sem jogos psicológicos; incentivo sincero ao crescimento e à autonomia do par.',
      desafiosAmor:
        'Dificuldade em verbalizar afetos no cotidiano; tendência a analisar sentimentos em vez de simplesmente acolhê-los; impaciência com conflitos vistos como ilógicos; grande necessidade de espaço individual para recarregar.',
      fechamentoAmor:
        'Quando aprende a traduzir seu cuidado interno em gestos simples de presença e escuta afetiva, o INTJ torna-se um parceiro extremamente confiável, dedicado e construtor de uma união sólida e evolutiva.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Costuma desenvolver forte sintonia com ENFP e ENTP, que trazem espontaneidade, entusiasmo e abertura emocional para equilibrar sua reserva estratégica, além de boa afinidade intelectual com INFJ e outro INTJ.',
      tracosCaracteristicos:
        'Perfil visionário, independente, cético diante de convenções infundadas e orientado ao domínio técnico; figura com frequência em carreiras científicas, tecnológicas e executivas de alta complexidade.',
    },
  },

  INTP: {
    code: 'INTP',
    archetypeTitle: 'Personalidade Lógico (Pensador / Arquiteto Conceitual)',
    populationPct: '~3,3% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 4,8% homens e 1,8% mulheres)',
    visaoGeral: [
      'Introversão (I), Intuição (N), Pensamento (T) e Percepção (P): os INTPs são movidos por uma curiosidade intelectual incansável para desvendar os princípios ocultos por trás de ideias, fenômenos e sistemas. Para eles, compreender o "porquê" e a coerência lógica de algo é mais gratificante do que acumular títulos ou seguir protocolos rígidos.',
      'Estimado em cerca de 3,3% em dados históricos norte-americanos do manual MBTI (CPP, sem norma brasileira validada), o Lógico/Pensador destaca-se pela originalidade conceitual, pela capacidade de encontrar falhas em argumentos estabelecidos e pela busca contínua de modelos mentais mais precisos e elegantes.',
    ],
    caracteristicasPersonalidade: [
      'Quietos e observadores à primeira vista, os INTPs mantêm um laboratório mental permanentemente ativo. Preferem dedicar tempo à reflexão solitária e a conversas profundas sobre teorias e possibilidades do que participar de socializações convencionais ou conversas triviais.',
      'Processam informações buscando padrões abstratos, relações de causa e efeito e novas hipóteses. Na tomada de decisão, priorizam a consistência lógica interna acima de convenções sociais ou apelos emocionais, mantendo a mente aberta para revisar conclusões sempre que surgem evidências melhores.',
      'Valorizam flexibilidade e autonomia intelectual: sentem-se sufocados por rotinas excessivamente prescritivas ou microgerenciadas, preferindo explorar caminhos inéditos e adaptar o ritmo de trabalho conforme o surgimento de insights.',
      'Embora discretos emocionalmente, são extremamente leais às pessoas com quem compartilham humor sutil e liberdade intelectual. Seu maior ponto de atenção é permanecer tempo demais aperfeiçoando uma teoria na cabeça sem convertê-la em entrega prática concluída.',
    ],
    descricaoAbrangente: [
      'Em ambientes profissionais, os INTPs brilham como especialistas, pesquisadores e arquitetos de soluções originais, perdendo rendimento rapidamente quando presos a tarefas repetitivas ou normas arbitrárias. Como líderes, conduzem pelo respeito intelectual e pela autonomia, evitando impor hierarquia rígida e esperando que cada membro pense por conta própria.',
      'Costumam evitar disputas de ego e aparências corporativas; contudo, tornam-se incisivos e inflexíveis quando alguém tenta impor uma decisão logicamente incoerente sem justificativa técnica consistente.',
    ],
    motivadoresTrabalho: [
      'Envolva investigação conceitual profunda, pesquisa e resolução de enigmas lógicos inéditos.',
      'Garanta ampla liberdade intelectual para questionar premissas e testar abordagens próprias.',
      'Minimize burocracia, controles horários rígidos e tarefas administrativas repetitivas.',
      'Permita trabalhar de forma independente com tempo protegido para imersão em ideias complexas.',
      'Promova trocas inteligentes com pares competentes sem formalidades excessivas.',
      'Valorize precisão técnica, originalidade de pensamento e honestidade intelectual.',
      'Ofereça acesso contínuo a conhecimento avançado e desafios variados sem monotonia.',
      'Avalie resultados pela qualidade da solução criada e não apenas por conformidade a processos.',
      'Não exija autopromoção social constante ou venda agressiva de ideias antes da validação lógica.',
      'Dê espaço para prototipar e refinar sistemas antes de consolidar rotinas.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Identifica falhas lógicas invisíveis para o grupo, cria modelos conceituais inovadores, mantém imparcialidade analítica em crises e simplifica problemas complexos até sua raiz.',
      estiloLideranca:
        'Consultivo, não autoritário e focado em autonomia; orienta por princípios técnicos, estimula o pensamento independente e evita microgerenciamento.',
      desafiosProfissionais:
        'Procrastinação em etapas operacionais após resolver o desafio intelectual; comunicação por vezes abstrata demais para interlocutores práticos; dificuldade em concluir projetos longos sem prazos externos.',
      recomendacoes:
        'Definir entregas mínimas com prazos concretos antes de buscar a perfeição teórica; traduzir conclusões abstratas em passos acionáveis para a equipe; expressar reconhecimento pelas pessoas, não apenas pelas ideias.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Tecnologia, Dados & Engenharia',
        lista: ['Engenheiro de software', 'Arquiteto de sistemas', 'Cientista da computação', 'Especialista em segurança cibernética', 'Cientista de dados'],
      },
      {
        categoria: 'Ciência, Pesquisa & Academia',
        lista: ['Físico / Químico pesquisador', 'Matemático', 'Filósofo / Professor universitário', 'Economista teórico', 'Analista de políticas públicas'],
      },
      {
        categoria: 'Estratégia, Produto & Direito',
        lista: ['Estrategista de produto', 'Analista de investimentos', 'Advogado de propriedade intelectual', 'Consultor de inovação'],
      },
      {
        categoria: 'Comunicação Técnica & Criação',
        lista: ['Escritor técnico / ensaísta', 'Designer de jogos (Game Designer)', 'Jornalista investigativo', 'Músico / Compositor'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o INTP procura uma conexão autêntica em que possa ser exatamente quem é sem máscaras sociais. Valoriza relacionamentos leves em cobranças burocráticas, ricos em conversa, humor inteligente e respeito absoluto pela liberdade e espaço mental de cada parceiro.',
      qualidadesAmor:
        'Ausência de ciúme possessivo ou jogos dramáticos; curiosidade genuína pela mente do parceiro; lealdade tranquila quando há admiração verdadeira; tranquilidade para conversar sobre impasses de maneira racional.',
      desafiosAmor:
        'Economia excessiva em verbalizar afeto; tendência a se recolher em silêncio diante de conflitos emocionais; distrações prolongadas com projetos pessoais que podem soar como desatenção ao par.',
      fechamentoAmor:
        'Quando pratica expressar cuidado por palavras simples e presenciais — e avisa quando precisa de tempo só — constrói uma parceria duradoura, estimulante e livre de manipulações.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Apresenta forte afinidade complementar com ENTJ e ENFJ, que oferecem direção prática ou calor expressivo em equilíbrio com sua mente analítica, além de sintonia intelectual com INTJ e ENTP.',
      tracosCaracteristicos:
        'Perfil independente, curioso, avesso a clichês e movido pela verdade lógica; tem presença destacada em pesquisa científica, programação, matemática e filosofia.',
    },
  },

  ENTJ: {
    code: 'ENTJ',
    archetypeTitle: 'Personalidade Comandante (Executivo / Marechal)',
    populationPct: '~1,8% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 2,7% homens e 0,9% mulheres)',
    visaoGeral: [
      'Extroversão (E), Intuição (N), Pensamento (T) e Julgamento (J): os ENTJs são líderes estratégicos natos que enxergam o quadro amplo, identificam ineficiências com rapidez e mobilizam pessoas e recursos para transformar objetivos ambiciosos em resultados mensuráveis.',
      'Estimado em cerca de 1,8% na amostra histórica norte-americana do manual MBTI (CPP, sem norma brasileira validada), o Comandante destaca-se pela assertividade, visão sistêmica e disposição natural para assumir o leme em cenários desafiadores onde outros hesitam.',
    ],
    caracteristicasPersonalidade: [
      'Energizados pela ação e pelo debate objetivo, os ENTJs preferem interagir diretamente com pessoas, estruturar decisões em voz alta e manter o grupo em movimento rumo a metas claras.',
      'Sua atenção volta-se ao futuro e às tendências estruturais: detectam rapidamente padrões estratégicos, antecipam riscos de negócio e desenham arquiteturas organizacionais robustas antes que o ambiente se acomode.',
      'Decidem com firmeza racional, avaliando custo-benefício, eficácia e consistência lógica acima de pressões momentâneas. São organizados, exigentes com prazos e orientados à excelência na execução.',
      'Embora sua franqueza direta e ritmo acelerado possam intimidar perfis mais sensíveis, os ENTJs costumam admirar profundamente quem responde com competência, argumento sólido e coragem para sustentar o próprio ponto de vista.',
    ],
    descricaoAbrangente: [
      'Quando não ocupam cargos formais de chefia, naturalmente assumem coordenação informal de projetos ou buscam rápido crescimento para posições decisórias. Como líderes, comunicam direção com clareza, definem métricas transparentes e impulsionam equipes a superar limites que pareciam inalcançáveis.',
      'Sua frustração surge diante de indecisão crônica, falta de preparo ou resistência passiva à mudança. Ao associar sua força executiva à escuta empática da equipe, tornam-se líderes altamente inspiradores e construtores de legado.',
    ],
    motivadoresTrabalho: [
      'Envolva liderança estratégica, tomada de decisão de alto impacto e metas desafiadoras.',
      'Ofereça autoridade real para reorganizar processos ineficientes e conduzir mudanças.',
      'Valorize meritocracia, agilidade de execução e resultados mensuráveis.',
      'Permita trabalhar com equipes competentes, ágeis e orientadas a soluções.',
      'Elimine lentidão decisória excessiva e processos redundantes sem dono claro.',
      'Dê visibilidade sobre o negócio inteiro para conectar áreas e escalar resultados.',
      'Reconheça conquistas com autonomia ampliada, desafios maiores e progressão de carreira.',
      'Estimule debates francos baseados em dados, argumentos consistentes e coragem intelectual.',
      'Evite rotinas operacionais repetitivas que não exijam direção ou pensamento estratégico.',
      'Possibilite construir instituições, produtos ou operações com legado duradouro.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Transforma caos em plano estruturado, alinha papéis e responsabilidades, toma decisões difíceis no momento necessário e acelera o ritmo de entrega do time.',
      estiloLideranca:
        'Decidido, visionário e orientado a metas; estabelece padrões elevados, cobra prestação de contas clara e foca no crescimento de escala e competência.',
      desafiosProfissionais:
        'Risco de atropelar opiniões mais discretas antes da hora; impaciência com erros repetidos ou ritmos contemplativos; tendência a tratar desconfortos emocionais como falhas operacionais.',
      recomendacoes:
        'Ouvir quem está na linha de frente antes de bater o martelo; equilibrar cobrança firme com reconhecimento explícito das pessoas; reservar tempo protegido de descanso para evitar exaustão silenciosa.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Gestão Executiva & Empreendedorismo',
        lista: ['CEO / Diretor executivo', 'Empreendedor', 'Diretor de operações (COO)', 'Consultor de gestão estratégica', 'Gerente de projetos complexos'],
      },
      {
        categoria: 'Finanças & Direito',
        lista: ['Banqueiro de investimentos', 'Advogado corporativo / societário', 'Juiz / Promotor', 'Diretor financeiro (CFO)', 'Analista de fusões e aquisições'],
      },
      {
        categoria: 'Tecnologia & Engenharia',
        lista: ['CTO / Diretor de engenharia', 'Product Manager sênior', 'Arquiteto empresarial', 'Engenheiro industrial'],
      },
      {
        categoria: 'Acadêmico & Político',
        lista: ['Gestor universitário', 'Estrategista político', 'Economista executivo', 'Diplomata'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o ENTJ busca parceria de crescimento mútuo: alguém autêntico, admirável, com objetivos próprios e capaz de dialogar de igual para igual sem passividade ou jogos emocionais.',
      qualidadesAmor:
        'Comprometimento explícito e lealdade sólida; disposição para construir segurança material e futuro conjunto; resolução ágil de problemas práticos; estímulo constante à evolução do parceiro.',
      desafiosAmor:
        'Tendência a gerenciar a vida a dois como projeto corporativo; impaciência diante de conversas emocionais sem conclusão prática imediata; dificuldade em demonstrar vulnerabilidade quando cansado.',
      fechamentoAmor:
        'Quando desacelera para acolher os sentimentos do outro sem tentar "consertá-los" na hora, o ENTJ oferece uma relação extremamente protetora, estimulante e fiel.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Costuma ter ótima afinidade com INTP e INFP, cujas perspectivas reflexivas ou sensíveis equilibram seu impulso executivo, além de boa sintonia estratégica com INTJ e ENTP.',
      tracosCaracteristicos:
        'Perfil resoluto, articulado, visionário e resistente à pressão; figura entre os tipos com maior presença em cargos executivos, empreendedorismo e direito empresarial.',
    },
  },

  ENTP: {
    code: 'ENTP',
    archetypeTitle: 'Personalidade Inovador (Visionário / Inventor)',
    populationPct: '~3,2% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 4,0% homens e 2,4% mulheres)',
    visaoGeral: [
      'Extroversão (E), Intuição (N), Pensamento (T) e Percepção (P): os ENTPs são exploradores intelectuais ágeis, criativos e estimulados pelo debate de ideias. Onde a maioria enxerga um caminho fixo ou uma regra imutável, eles veem dezenas de alternativas possíveis e oportunidades de reinvenção.',
      'Estimado em cerca de 3,2% nas tabelas históricas norte-americanas do manual MBTI (CPP, sem norma brasileira validada), o Inovador combina raciocínio rápido com pensamento lateral, destacando-se na geração de conceitos novos, negociação criativa e adaptação a cenários incertos.',
    ],
    caracteristicasPersonalidade: [
      'Sociáveis, articulados e espirituosos, os ENTPs ganham energia ao debater conceitos, testar hipóteses em voz alta e interagir com pessoas de repertórios diversos.',
      'Sua atenção volta-se a possibilidades futuras, conexões interdisciplinares e tendências emergentes. Aprendem com velocidade notável quando o tema desperta curiosidade, mas perdem foco quando tudo vira rotina previsível.',
      'Decidem aplicando lógica objetiva e pensamento crítico aguçado, questionando tradições que não se sustentam por argumentos sólidos. Preferem manter opções em aberto para aproveitar oportunidades inesperadas ao longo do percurso.',
      'Aprecia o papel de "advogado do diabo" para testar a solidez de uma tese — não por hostilidade pessoal, mas por prazer intelectual. Seu principal desafio está em concluir a fase de manutenção e detalhes finais após passar a empolgação inicial da criação.',
    ],
    descricaoAbrangente: [
      'No trabalho, os ENTPs são catalisadores de mudança, excelentes para lançar iniciativas, negociar parcerias e destravar impasses onde ninguém via saída. Como líderes, inspiram pela energia intelectual, autonomia criativa e coragem de experimentar caminhos fora do padrão.',
      'Evitam ambientes rígidos, autoritários ou excessivamente detalhistas. Quando fazem dupla com parceiros ou equipes fortes em execução e fechamento, convertem seu fluxo contínuo de ideias em resultados extraordinários.',
    ],
    motivadoresTrabalho: [
      'Envolva criação de novos conceitos, experimentação, inovação e resolução criativa de problemas.',
      'Traga variedade constante de desafios, interlocutores e temas intelectuais estimulantes.',
      'Ofereça flexibilidade de método e liberdade para propor alternativas fora do óbvio.',
      'Valorize raciocínio rápido, argumentação inteligente e espírito empreendedor.',
      'Reduza rotinas burocráticas, preenchimentos repetitivos e controles rígidos sem sentido.',
      'Permita debater ideias abertamente sem hierarquia opressora.',
      'Envolva negociação, persuasão, estratégia de produto ou abertura de novos mercados.',
      'Conte com suporte operacional estruturado para transformar protótipos em entregas finais.',
      'Reconheça a originalidade intelectual e o impacto de soluções disruptivas.',
      'Mantenha o ambiente dinâmico, ágil e aberto a ajustes rápidos.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Desbloqueia impasses antigos com pensamento lateral, enxerga oportunidades ocultas, energiza debates estagnados e negocia soluções criativas com múltiplos interesses.',
      estiloLideranca:
        'Empreendedor, estimulador e flexível; desafia o grupo a pensar maior, dá liberdade para testar hipóteses e conduz por visão e diálogo rápido.',
      desafiosProfissionais:
        'Dispersão entre projetos simultâneos; desinteresse na fase operacional de acabamento; risco de usar ironia ou debate direto demais com colegas sensíveis.',
      recomendacoes:
        'Priorizar no máximo duas ou três frentes simultâneas até a conclusão; apoiar-se em listas curtas e prazos visíveis com pares organizados; verificar o impacto humano antes de criticar uma ideia em público.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Inovação, Produto & Empreendedorismo',
        lista: ['Empreendedor / Fundador de startup', 'Product Manager', 'Consultor de inovação', 'Estrategista de negócios', 'Designer de serviços'],
      },
      {
        categoria: 'Comunicação, Marketing & Mídia',
        lista: ['Diretor de criação / Publicitário', 'Estrategista de marketing', 'Jornalista / Apresentador', 'Roteirista', 'Produtor de conteúdo'],
      },
      {
        categoria: 'Direito, Negociação & Política',
        lista: ['Advogado de litígios / negociação', 'Consultor político', 'Corretor / Negociador estratégico', 'Lobby / Relações institucionais'],
      },
      {
        categoria: 'Tecnologia & Ciência',
        lista: ['Arquiteto de soluções', 'Engenheiro de P&D', 'Cientista social', 'Professor universitário dinâmico'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o ENTP busca uma parceria viva, divertida e intelectualmente estimulante, onde haja espaço para conversas sem fim, planos espontâneos e crescimento conjunto sem sufocamento.',
      qualidadesAmor:
        'Humor leve que desarma tensões; entusiasmo por compartilhar descobertas e sonhos; mente aberta para evoluir junto; generosidade com ideias e apoio aos projetos do parceiro.',
      desafiosAmor:
        'Transformar conversas emocionais delicadas em debates lógicos; tédio na rotina repetitiva sem novos estímulos; dificuldade em manter atenção plena quando sobrecarregado por mil ideias.',
      fechamentoAmor:
        'Quando combina sua criatividade natural com presença consistente e escuta acolhedora sem tentar "argumentar" o sentimento alheio, constrói um relacionamento vibrante e longevo.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Costuma criar conexões intensas com INFJ e INTJ, que oferecem profundidade e direção estratégica complementar ao seu dinamismo, além de afinidade estimulante com ENFP e outro ENTP.',
      tracosCaracteristicos:
        'Perfil questionador, persuasivo, adaptável e altamente inventivo; destaca-se em ambientes de startup, direito, criação publicitária e estratégia de inovação.',
    },
  },

  INFJ: {
    code: 'INFJ',
    archetypeTitle: 'Personalidade Conselheiro (Advogado / Protetor)',
    populationPct: '~1,5% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 1,6% mulheres e 1,3% homens — o mais raro)',
    visaoGeral: [
      'Introversão (I), Intuição (N), Sentimento (F) e Julgamento (J): os INFJs unem uma percepção intuitiva profunda sobre as motivações humanas com senso ético elevado e disciplina para transformar propósito em ações estruturadas que melhorem a vida das pessoas.',
      'Considerado o tipo mais raro na amostra histórica norte-americana do manual MBTI/CPP (~1,5%, sem norma brasileira validada), o Conselheiro/Advogado raramente busca os holofotes, mas exerce influência silenciosa poderosa por sua integridade, visão de futuro e capacidade genuína de compreender o outro.',
    ],
    caracteristicasPersonalidade: [
      'Discretos e acolhedores, os INFJs precisam de períodos regulares de recolhimento para organizar o próprio mundo interno após interações intensas, pois costumam captar com facilidade as emoções e tensões do ambiente ao redor.',
      'Pensam por meio de sínteses intuitivas profundas: enxergam significados simbólicos, padrões comportamentais de longo prazo e consequências futuras que passam despercebidas em análises puramente imediatistas.',
      'Tomam decisões baseadas em valores humanos, coerência moral e impacto duradouro sobre as pessoas, mantendo, ao mesmo tempo, organização interna e foco determinado para concluir o que consideram essencial.',
      'Embora gentis e conciliadores no trato cotidiano, tornam-se extremamente firmes e intransigentes caso alguém tente levá-los a agir contra sua consciência ética. Seu maior desafio é equilibrar padrões idealistas exigentes com os limites reais do próprio descanso.',
    ],
    descricaoAbrangente: [
      'Em equipes, os INFJs atuam como conselheiros estratégicos, mediadores éticos e guardiões da cultura humana, dedicando-se ao máximo quando percebem sentido transformador no trabalho. Como líderes, inspiram confiança pela escuta respeitosa, coerência pessoal e visão clara de crescimento coletivo.',
      'Por guardarem muitos sentimentos em reserva e evitarem confrontos agressivos desnecessários, podem acumular cansaço silencioso se absorverem problemas alheios em excesso; florescem plenamente quando aprendem a estabelecer limites claros sem culpa.',
    ],
    motivadoresTrabalho: [
      'Tenha propósito social, humano ou educacional claro e alinhado aos meus valores.',
      'Permita compreender pessoas em profundidade e contribuir para o desenvolvimento genuíno delas.',
      'Ofereça autonomia e calma para planejar e aprofundar ideias com qualidade e significado.',
      'Promova um ambiente ético, cooperativo e livre de cinismo ou agressividade política.',
      'Valorize visão estratégica humanizada, criatividade simbólica e escuta sensível.',
      'Possibilite trabalhar em projetos organizados de médio e longo prazo com impacto real.',
      'Evite exposição constante em vendas agressivas ou ambientes puramente transacionais.',
      'Reconheça a integridade e a profundidade das entregas com feedback sincero e respeitoso.',
      'Permita alternar trabalho concentrado individual com trocas significativas em pequenos grupos.',
      'Incentive a coerência entre o discurso institucional e a prática diária.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Antecipa impactos humanos das decisões, lê o clima emocional antes das crises, articula visões inspiradoras com propósito e media diferenças com tato e firmeza.',
      estiloLideranca:
        'Inspirador, sereno e orientado a propósito; conduz pelo exemplo ético, desenvolve potenciais individuais nos bastidores e alinha o time em torno de uma causa.',
      desafiosProfissionais:
        'Excesso de perfeccionismo e autoexigência; tendência a absorver tensões da equipe e demorar a dizer "não"; desgaste físico por guardar insatisfações antes de confrontar.',
      recomendacoes:
        'Comunicar limites e necessidades com clareza antes da exaustão; aceitar entregas "boas e publicáveis" sem esperar perfeição absoluta; proteger momentos de descanso sem culpa.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Psicologia, Saúde & Aconselhamento',
        lista: ['Psicólogo clínico', 'Psicoterapeuta', 'Conselheiro de carreira', 'Médico / Terapeuta integrativo', 'Assistente social'],
      },
      {
        categoria: 'Educação, Cultura & Escrita',
        lista: ['Escritor / Roteirista', 'Professor universitário', 'Pedagogo / Orientador educacional', 'Editor literário', 'Pesquisador de humanas'],
      },
      {
        categoria: 'Recursos Humanos & Impacto Social',
        lista: ['Diretor de cultura e pessoas (RH)', 'Coordenador de ONG / ESG', 'Mediador de conflitos', 'Coach de desenvolvimento humano'],
      },
      {
        categoria: 'Design & Estratégia Humanizada',
        lista: ['UX Researcher / Designer de experiências', 'Estrategista de marca com propósito', 'Arquiteto'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o INFJ busca profundidade de alma, transparência afetiva e um vínculo verdadeiro que resista ao tempo. Não se interessa por relacionamentos superficiais; quando se entrega, oferece cuidado atento, intuição delicada e compromisso fiel.',
      qualidadesAmor:
        'Empatia profunda para perceber necessidades não ditas; lealdade absoluta e dedicação constante; comunicação sensível e afetiva; busca genuína por evolução mútua e harmonia verdadeira.',
      desafiosAmor:
        'Tendência a guardar mágoas em silêncio para preservar a paz aparente; idealização elevada do vínculo; necessidade de tempo a sós que pode ser confundida com distanciamento se não explicada.',
      fechamentoAmor:
        'Ao aprender a expressar frustrações pequenas no momento em que surgem — confiando na solidez do par — constrói uma relação serena, íntima e profundamente transformadora.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Costuma viver conexões muito ricas com ENFP e ENTP, que trazem leveza e espontaneidade para equilibrar sua intensidade interior, além de profunda sintonia com INFP e outro INFJ.',
      tracosCaracteristicos:
        'Perfil reflexivo, idealista, organizado internamente e dotado de forte inteligência emocional e simbólica; presença marcante na psicologia, escrita, educação e causas humanitárias.',
    },
  },

  INFP: {
    code: 'INFP',
    archetypeTitle: 'Personalidade Filósofo (Mediador / Curador)',
    populationPct: '~2% a 4,4% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 4,6% mulheres e 4,1% homens)',
    visaoGeral: [
      'Introversão (I), Intuição (N), Sentimento (F) e Percepção (P): sempre que atuam para servir às pessoas e realizar seus ideais, os INFPs tornam-se profissionais brilhantes e extremamente dedicados. Por outro lado, se o trabalho parecer sem propósito, seu rendimento cai drasticamente. Eles se realizam plenamente em atividades alinhadas aos seus valores pessoais — mesmo tarefas técnicas, como aprender informática, ganham enorme sentido quando servem para ajudar outras pessoas.',
      'Estimado em cerca de 2% a 4,4% em estudos históricos norte-americanos do manual MBTI (CPP, sem norma brasileira validada), o Filósofo/Curador (INFP) sonha com um mundo guiado pelo amor, pela criatividade e pela doação sincera, dedicando sua vida a aproximar a realidade desse ideal de harmonia.',
    ],
    caracteristicasPersonalidade: [
      'Os INFPs tendem a ser tranquilos e reservados; interações sociais intensas consomem sua energia. Interessam-se mais por ideias abstratas, significados ocultos e possibilidades futuras do que por detalhes imediatos. Em suas decisões, colocam valores humanos e preferências pessoais acima de critérios puramente impessoais, preferindo manter as opções abertas e adaptar-se com flexibilidade.',
      'Concentram sua energia em um rico mundo interior repleto de sentimentos intensos e firmes convicções éticas. Buscam viver externamente em coerência com esses valores, são leais às pessoas e causas que amam e permanecem tranquilos e receptivos — a menos que seus princípios essenciais sejam ameaçados, momento em que se tornam defensores surpreendentemente firmes e inabaláveis.',
      'Por terem uma sensibilidade profunda e um olhar idealista sobre a humanidade, os INFPs frequentemente se sentem tocados pelas dores do mundo e dos mais vulneráveis. Essa empatia transforma experiências difíceis em bondade, compaixão e desejo genuíno de tornar a sociedade mais justa e humana. Contudo, precisam tomar cuidado para não se isolarem em sua "torre de marfim" desanimados com as imperfeições da realidade: sua maior força floresce quando transformam o idealismo em ação otimista e concreta.',
      'Educados e discretos à primeira vista, revelam grande humor, charme e profundidade em conversas fora do comum. Necessitam de bastante tempo a sós para refletir e processar emoções. São perfeccionistas com o que realmente lhes importa e frequentemente possuem talento especial para a escrita, metáforas e expressão simbólica.',
    ],
    descricaoAbrangente: [
      'Quando não ocupam cargos de chefia, motivam-se pelo significado pessoal do trabalho. Como líderes, embora raros em posições executivas tradicionais, inspiram enorme lealdade por equilibrarem resultados com respeito genuíno pelos sentimentos da equipe, ouvindo ideias e apoiando o crescimento de cada membro.',
      'Se alguém fere o sistema de valores de um INFP, conquistar seu perdão verdadeiro pode ser difícil — mesmo que por fora ele diga educadamente "tudo bem" para evitar confrontos diretos. São almas gentis, criativas e fiéis que buscam autenticidade acima de aparências superficiais.',
    ],
    motivadoresTrabalho: [
      'Esteja alinhado aos meus valores pessoais e permita expressar minha imaginação.',
      'Dê tempo para aprofundar ideias com autonomia sobre o processo criativo.',
      'Permita trabalhar de forma independente em um espaço tranquilo, mas com troca de ideias com pessoas que respeito.',
      'Ocorra em uma instituição flexível, com burocracia mínima, permitindo trabalhar nos momentos de inspiração.',
      'Conte com um ambiente cooperativo, colegas criativos e ausência de intrigas ou conflitos tensos.',
      'Valorize pontos de vista originais e incentive meu desenvolvimento pessoal.',
      'Não exija apresentações constantes para grandes plateias antes que o trabalho esteja à altura do meu padrão.',
      'Permita ajudar outras pessoas a crescer e realizar seu potencial.',
      'Envolva compreender motivações humanas e construir vínculos profundos um a um.',
      'Permita lutar pelos meus ideais sem barreiras políticas ou financeiras sufocantes.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Buscam encontrar um lugar significativo para cada pessoa, convencem pela força de seus ideais, unem grupos em torno de um propósito comum e identificam novas possibilidades de desenvolvimento.',
      estiloLideranca:
        'Facilitador, original e não convencional; foca no potencial de longo prazo, prefere elogiar a criticar e incentiva as pessoas a agirem segundo seus melhores ideais.',
      desafiosProfissionais:
        'Procrastinação por perfeccionismo; tentar agradar pessoas demais ao mesmo tempo; resistência a mudar de opinião apenas por lógica fria; passar tempo demais refletindo antes de agir.',
      recomendacoes:
        'Equilibrar perfeccionismo com pragmatismo; aprender a dizer "não" quando necessário; dar mais atenção aos fatos objetivos; criar planos de ação executáveis e não levar tudo para o lado pessoal.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Artes e Criação',
        lista: ['Artista', 'Poeta / Romancista', 'Jornalista', 'Arquiteto', 'Ator / Músico', 'Editor', 'Designer gráfico de informação', 'Diretor de arte', 'Ilustrador / Cartunista'],
      },
      {
        categoria: 'Educação e Aconselhamento',
        lista: ['Professor universitário de humanas ou artes', 'Pesquisador', 'Psicólogo / Conselheiro', 'Assistente social', 'Bibliotecário', 'Orientador educacional', 'Professor de educação especial ou bilíngue', 'Mediador jurídico', 'Tradutor / Intérprete'],
      },
      {
        categoria: 'Vocação Espiritual e Social',
        lista: ['Líder religioso', 'Educador espiritual', 'Missionário', 'Coordenador de projetos humanitários'],
      },
      {
        categoria: 'Saúde e Bem-Estar',
        lista: ['Nutricionista', 'Fisioterapeuta', 'Terapeuta ocupacional', 'Massoterapeuta', 'Terapeuta integrativo', 'Fonoaudiólogo / Audiologista', 'Optometrista'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'O INFP apresenta-se ao mundo com serenidade e pouca exigência aparente, mas guarda um mundo afetivo imensamente profundo. Não distribui intimidade com qualquer pessoa; porém, com seu círculo mais próximo, é extremamente caloroso, protetor e leal. Demora a confiar no início, mas, uma vez comprometido, dedica fidelidade absoluta e busca vínculos verdadeiros para a vida inteira.',
      qualidadesAmor:
        'Cuidado afetuoso e genuíno; percepção aguçada dos sentimentos do par; fidelidade e desejo de vínculo duradouro; busca por soluções ganha-ganha; respeito rigoroso ao espaço e à individualidade do parceiro; capacidade inspiradora e sensível de expressão.',
      desafiosAmor:
        'Proteção intensa da privacidade; aversão extrema a conflitos e críticas (interpretando observações neutras como ataques pessoais); grande necessidade de afirmação; tendência à autocrítica e dificuldade para superar términos dolorosos.',
      fechamentoAmor:
        'Na vida a dois, precisa lembrar que divergências fazem parte da convivência e não significam o fim do amor. Valorizando tanto a liberdade quanto a profundidade afetiva, o INFP constrói relacionamentos ternos, leais e profundamente significativos.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Estudos indicam que tanto homens quanto mulheres INFP frequentemente vivem relacionamentos muito harmoniosos com outro INFP (seu espelho) ou com INFJ, além de boa afinidade com ENFJ e ENFP, cuja extroversão ajuda a equilibrar a introversão do INFP.',
      tracosCaracteristicos:
        'Perfil artístico, profundo, sensível, flexível e apreciador da beleza; altíssima valorização de autonomia e criatividade; forte presença acima da média nas áreas de escrita, aconselhamento e artes; grande facilidade para aprender idiomas estrangeiros.',
    },
  },

  ENFJ: {
    code: 'ENFJ',
    archetypeTitle: 'Personalidade Protagonista (Professor / Pedagogo)',
    populationPct: '~2,5% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 3,3% mulheres e 1,6% homens)',
    visaoGeral: [
      'Extroversão (E), Intuição (N), Sentimento (F) e Julgamento (J): os ENFJs são líderes carismáticos e orientados a pessoas, naturalmente atentos ao potencial de cada indivíduo e habilidosos em unir grupos diversos em torno de metas significativas e humanizadas.',
      'Estimado em cerca de 2,5% em dados históricos norte-americanos do manual MBTI (CPP, sem norma brasileira validada), o Protagonista/Professor combina calor relacional genuíno com visão intuitiva de futuro e capacidade prática de organização coletiva.',
    ],
    caracteristicasPersonalidade: [
      'Expressivos, comunicativos e empáticos, os ENFJs recarregam energia em trocas significativas e conexões humanas autênticas, lendo rapidamente o clima emocional de uma sala antes mesmo de alguém falar.',
      'Focam possibilidades de desenvolvimento humano e soluções criativas de longo prazo para grupos e organizações, procurando alinhar aspirações individuais a propósitos coletivos maiores.',
      'Suas decisões priorizam o impacto sobre as pessoas, a harmonia dos vínculos e a preservação de valores compartilhados. Gostam de planejar compromissos, organizar encontros e garantir que todos se sintam acolhidos e ouvidos.',
      'O principal risco do ENFJ é sobrecarregar-se cuidando das demandas emocionais de todo mundo enquanto deixa suas próprias necessidades em último plano, podendo sentir exaustão ou ressentimento quando não recebe reciprocidade.',
    ],
    descricaoAbrangente: [
      'No trabalho, os ENFJs destacam-se em qualquer papel envolvendo ensino, liderança colaborativa, comunicação inspiradora ou formação de equipes, murchando rapidamente em ambientes frios ou puramente burocráticos. Como líderes, criam culturas de confiança elevada, reconhecem talentos ocultos e incentivam o time a crescer com autonomia.',
      'Quando aprendem a dizer "não" com serenidade e aceitar que nem todo desconforto alheio precisa ser resolvido por eles, sustentam sua generosidade inspiradora com saúde e equilíbrio duradouro.',
    ],
    motivadoresTrabalho: [
      'Permita desenvolver pessoas, ensinar, orientar ou inspirar equipes em torno de propósito claro.',
      'Conte com relacionamento humano próximo, colaboração transparente e confiança mútua.',
      'Valorize habilidades de comunicação, mediação e leitura sensível do clima organizacional.',
      'Gere impacto positivo visível na vida dos clientes, alunos ou colaboradores.',
      'Ofereça reconhecimento sincero e retorno afetivo pela dedicação investida.',
      'Evite ambientes hostis, intrigas competitivas ou isolamento prolongado sem contato humano.',
      'Possibilite organizar projetos sociais, educacionais ou de cultura organizacional com método.',
      'Incentive criatividade voltada à melhoria das relações e dos resultados do grupo.',
      'Dê voz ativa para participar das decisões que afetam a equipe.',
      'Permita alinhar metas da instituição a valores éticos claros.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Constrói coesão e confiança no grupo, identifica talentos adormecidos, comunica metas de forma inspiradora e media conflitos preservando o respeito entre as partes.',
      estiloLideranca:
        'Carismático, participativo e voltado ao desenvolvimento; lidera pela conexão genuína, oferece incentivo constante e mantém o time unido sob uma visão clara.',
      desafiosProfissionais:
        'Assumir responsabilidades que pertencem a outras pessoas; evitar conversas difíceis por receio de magoar; sofrer intensamente diante de críticas pessoais ou ambientes cínicos.',
      recomendacoes:
        'Delegar decisões e permitir que colegas arquem com as próprias consequências; separar desacordo profissional de rejeição pessoal; reservar horários protegidos para cuidar de si.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Liderança, RH & Consultoria',
        lista: ['Gestor de pessoas / RH estratégico', 'Coach executivo', 'Consultor de cultura organizacional', 'Coordenador de equipes', 'Mediador organizacional'],
      },
      {
        categoria: 'Educação & Desenvolvimento',
        lista: ['Professor / Pedagogo', 'Mentor educacional', 'Instrutor corporativo', 'Coordenador acadêmico'],
      },
      {
        categoria: 'Comunicação, Relações Públicas & Causas',
        lista: ['Relações públicas', 'Líder de comunicação / porta-voz', 'Gestor de eventos', 'Diretor de ONG / impacto social'],
      },
      {
        categoria: 'Saúde & Aconselhamento',
        lista: ['Psicólogo organizacional / clínico', 'Conselheiro familiar', 'Terapeuta / Fonoaudiólogo'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o ENFJ entrega presença calorosa, planejamento afetivo e entusiasmo genuíno pelo crescimento da parceria, buscando um vínculo íntimo, comunicativo e cheio de propósito a dois.',
      qualidadesAmor:
        'Generosidade cotidiana e gestos atenciosos; escuta profunda e acolhedora; comprometimento explícito e leal; habilidade para dialogar e reconciliar desentendimentos com carinho.',
      desafiosAmor:
        'Tendência a tentar "guiar" demais o caminho do parceiro sob forma de cuidado; hipersensibilidade a sinais de distanciamento; culpa ao priorizar o próprio descanso.',
      fechamentoAmor:
        'Quando confia no ritmo próprio do outro e expressa suas vulnerabilidades sem disfarces, constrói relacionamentos extremamente afetuosos, maduros e duradouros.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Apresenta afinidade natural elevada com INFP e ISFP, cujas sensibilidades profundas acolhem bem seu calor expressivo, além de ótima sintonia de valores e visão com INFJ e ENFP.',
      tracosCaracteristicos:
        'Perfil agregador, eloqüente, sensível ao clima grupal e orientado ao crescimento humano; presença forte em educação, liderança de pessoas, comunicação e desenvolvimento organizacional.',
    },
  },

  ENFP: {
    code: 'ENFP',
    archetypeTitle: 'Personalidade Ativista (Campeão / Inspirador)',
    populationPct: '~8,1% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 9,7% mulheres e 6,4% homens)',
    visaoGeral: [
      'Extroversão (E), Intuição (N), Sentimento (F) e Percepção (P): os ENFPs são comunicadores entusiastas e criativos que enxergam a vida como um campo aberto de possibilidades, conexões humanas significativas e projetos inspiradores.',
      'Estimado em cerca de 8,1% na amostra histórica norte-americana do manual MBTI (CPP, sem norma brasileira validada), o Ativista/Inspirador contagia equipes e ambientes com otimismo criativo, autenticidade afetiva e capacidade rara de conectar pessoas e ideias aparentemente distantes.',
    ],
    caracteristicasPersonalidade: [
      'Expansivos e espontâneos, os ENFPs se energizam ao conhecer pessoas autênticas, trocar ideias sem censura e explorar experiências novas que ampliem seu horizonte.',
      'Sua percepção intuitiva capta rapidamente potencialidades ocultas, histórias por trás das pessoas e caminhos inéditos, gerando entusiasmo imediato ao iniciar novos projetos ou causas.',
      'Decidem com base em valores pessoais genuínos, empatia e coerência ética: sentem-se desmotivados quando obrigados a defender algo que não acreditam ou a operar sob regras frias e autoritárias.',
      'Preferem manter a agenda flexível e aberta ao improviso criativo. Seu grande desafio reside na fase de manutenção contínua após passar o encanto da novidade, correndo o risco de abrir frentes demais ao mesmo tempo.',
    ],
    descricaoAbrangente: [
      'No trabalho, rendem extraordinariamente em papéis criativos, relacionais, estratégicos ou empreendedores onde haja variedade e propósito claro, caindo de rendimento em rotinas solitárias e repetitivas. Como líderes, motivam pelo entusiasmo sincero, dão espaço criativo à equipe e enxergam o melhor de cada pessoa.',
      'Por trás da energia luminosa, guardam uma vida emocional intensa e sensível à rejeição; amadurecem plenamente quando unem sua criatividade sem limites à disciplina gentil de concluir poucas prioridades por vez.',
    ],
    motivadoresTrabalho: [
      'Envolva criatividade, geração de ideias, comunicação e contato humano autêntico.',
      'Traga variedade de desafios e liberdade para explorar caminhos novos sem engessamento.',
      'Permita defender causas ou projetos alinhados aos meus valores pessoais.',
      'Conte com ambiente acolhedor, colaborativo e aberto ao bom humor e à inovação.',
      'Evite rotinas mecânicas solitárias, controles horários sufocantes e burocracia excessiva.',
      'Possibilite conhecer pessoas novas, facilitar grupos ou inspirar audiências.',
      'Valorize iniciativa, pensamento original e flexibilidade diante de mudanças.',
      'Ofereça reconhecimento caloroso e autonomia criativa sobre a entrega.',
      'Permita parcerias complementares que ajudem na organização detalhada e acompanhamento.',
      'Estimule aprendizado constante em áreas humanas, culturais ou criativas.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Traz energia contagiante no início de projetos, conecta pessoas de áreas diferentes, encontra soluções criativas inesperadas e mantém o propósito humano vivo no time.',
      estiloLideranca:
        'Inspirador, participativo e catalisador; lidera por entusiasmo, visão compartilhada e incentivo pessoal, promovendo ambientes psicologicamente seguros.',
      desafiosProfissionais:
        'Dispersão entre muitas iniciativas abertas; perda de ritmo na fase operacional de acabamento; oscilação emocional diante de críticas ríspidas ou ambientes hostis.',
      recomendacoes:
        'Eleger no máximo duas prioridades principais por semana até o término; utilizar lembretes visuais e blocos curtos de execução focada; construir parcerias com perfis estruturados (J) para consolidar ideias.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Comunicação, Marketing & Criação',
        lista: ['Criador de conteúdo / Comunicador', 'Publicitário / Diretor criativo', 'Jornalista', 'Designer de experiência / marca', 'Roteirista / Ator'],
      },
      {
        categoria: 'Educação, Cultura & Pessoas',
        lista: ['Educador inovador', 'Coach / Mentor de carreira', 'Profissional de RH & Cultura', 'Facilitador de workshops', 'Produtor cultural / Eventos'],
      },
      {
        categoria: 'Empreendedorismo & Consultoria',
        lista: ['Empreendedor criativo', 'Consultor de inovação e marca', 'Estrategista de relacionamento / parcerias'],
      },
      {
        categoria: 'Psicologia & Causas Sociais',
        lista: ['Psicólogo / Conselheiro', 'Articulador de projetos sociais / ONGs', 'Turismo de experiência / Hospitalidade'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o ENFP busca uma conexão vibrante, verdadeira e cheia de troca afetiva e intelectual, onde ambos possam sonhar juntos sem perder a individualidade nem a espontaneidade.',
      qualidadesAmor:
        'Carinho expressivo e espontâneo; apoio entusiasmado aos sonhos do par; facilidade para dialogar com autenticidade; criatividade para manter a convivência viva e afetuosa.',
      desafiosAmor:
        'Dificuldade com a fase calma e previsível após o encantamento inicial; sensibilidade intensa a sinais de frieza ou crítica; hesitação em permanecer em conversas desconfortáveis.',
      fechamentoAmor:
        'Quando compreende que a rotina tranquila também abriga profundidade — e honra combinados cotidianos com presença — constrói um vínculo luminoso, fiel e inspirador.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Apresenta sintonia notável com INFJ e INTJ, que oferecem profundidade calma e estrutura complementar à sua energia expansiva, além de afinidade entusiasta com ENFJ e INFP.',
      tracosCaracteristicos:
        'Perfil caloroso, curioso, altamente criativo e empático; destaca-se em comunicação, artes, empreendedorismo criativo, educação e desenvolvimento humano.',
    },
  },
};
