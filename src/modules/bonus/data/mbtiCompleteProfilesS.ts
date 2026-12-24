import type { MbtiCompleteProfile } from './mbtiCompleteProfilesN';

export const MBTI_COMPLETE_PROFILES_S: Record<string, MbtiCompleteProfile> = {
  ISTJ: {
    code: 'ISTJ',
    archetypeTitle: 'Personalidade Logístico (Inspetor / Realista)',
    populationPct: '~11,6% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 16,4% homens e 6,9% mulheres)',
    visaoGeral: [
      'Introversão (I), Sensação (S), Pensamento (T) e Julgamento (J): os ISTJs são o pilar de confiabilidade, precisão factual e senso de dever das organizações e famílias. Quando assumem um compromisso, entregam exatamente o que foi combinado, no prazo e dentro do padrão de qualidade esperado.',
      'Estimado em cerca de 11,6% em levantamentos históricos norte-americanos do manual MBTI (CPP, sem norma brasileira validada), o Logístico/Inspetor valoriza fatos verificáveis, experiência comprovada, regras claras e estabilidade institucional, construindo resultados sólidos passo a passo.',
    ],
    caracteristicasPersonalidade: [
      'Calmos, discretos e observadores, os ISTJs preferem trabalhar de forma concentrada e independente, mantendo interações diretas e objetivas sem dispersão ou exibicionismo.',
      'Apoiam-se na percepção sensorial precisa: notam detalhes concretos que a maioria ignora, lembram registros e históricos com exatidão e confiam naquilo que já foi testado e comprovado na prática.',
      'Decidem de maneira lógica, impessoal e responsável, avaliando riscos reais, normas aplicáveis e deveres assumidos antes de aprovar mudanças precipitadas.',
      'Prezam ordem, planejamento e previsibilidade. Embora possam parecer reservados ou rígidos diante de improvisos bruscos, sustentam lealdade silenciosa inabalável às pessoas e instituições em que confiam.',
    ],
    descricaoAbrangente: [
      'No trabalho, os ISTJs brilham onde a exatidão, a ética profissional e a consistência operacional são decisivas, tornando-se muitas vezes a memória viva dos processos críticos da empresa. Como líderes, orientam por regras justas, planejamento claro, acompanhamento de metas e exemplo pessoal de disciplina.',
      'Costumam não reivindicar holofotes pelo esforço diário, mas sofrem desgaste silencioso quando o ambiente premia improviso inconsequente em vez de rigor técnico; crescem ainda mais quando exercitam flexibilidade diante de inovações bem fundamentadas.',
    ],
    motivadoresTrabalho: [
      'Tenha objetivos claros, responsabilidades definidas e critérios objetivos de qualidade.',
      'Valorize precisão factual, cumprimento de prazos e confiabilidade ética.',
      'Ofereça processos organizados, estabilidade previsível e respeito às normas combinadas.',
      'Permita trabalhar com concentração e autonomia para revisar detalhes antes da entrega.',
      'Conte com líderes coerentes, diretos e que cumpram a própria palavra.',
      'Evite mudanças de última hora sem justificativa prática ou caos organizacional permanente.',
      'Envolva controle de qualidade, dados verificáveis, logística, auditoria ou administração.',
      'Reconheça consistência, lealdade e entregas sem erros, não apenas discursos vistosos.',
      'Dê tempo adequado para dominar novas ferramentas com segurança antes da implementação.',
      'Garanta utilidade prática clara para cada procedimento exigido.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Mantém a operação segura e organizada, garante cumprimento rigoroso de prazos, identifica falhas operacionais com antecedência e preserva o histórico de decisões.',
      estiloLideranca:
        'Criterioso, justo e sistemático; define papéis com clareza, exige responsabilidade pelo combinado e lidera pelo exemplo constante de seriedade.',
      desafiosProfissionais:
        'Resistência inicial a ideias inéditas sem histórico comprovado; tendência a assumir trabalho alheio para garantir qualidade; rigidez com estilos mais espontâneos.',
      recomendacoes:
        'Testar inovações em pequena escala antes de descartá-las; delegar confiando no resultado final mesmo que o caminho seja diferente do seu; expressar reconhecimento explícito pelo esforço dos colegas.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Finanças, Auditoria & Compliance',
        lista: ['Contador / Auditor', 'Controlador financeiro', 'Analista de risco e compliance', 'Perito contábil / fiscal', 'Atuário'],
      },
      {
        categoria: 'Administração, Logística & Operações',
        lista: ['Administrador público ou empresarial', 'Gestor de logística e cadeia de suprimentos', 'Gerente de qualidade', 'Tabelião / Cartorário'],
      },
      {
        categoria: 'Direito, Segurança & Engenharia',
        lista: ['Advogado / Magistrado', 'Engenheiro civil / de produção', 'Analista de segurança da informação', 'Policial / Oficial das forças armadas'],
      },
      {
        categoria: 'Tecnologia & Saúde Técnica',
        lista: ['Administrador de bancos de dados', 'Analista de sistemas legados', 'Médico clínico / Radiologista', 'Farmacêutico'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o ISTJ encara o compromisso com seriedade profunda e estabilidade de longo prazo. Demonstra afeto muito mais pela presença constante, responsabilidade cotidiana e cuidado prático do que por declarações dramáticas.',
      qualidadesAmor:
        'Fidelidade inabalável e segurança afetiva; cumprimento de promessas e apoio concreto nas crises; estabilidade material e emocional; respeito às tradições familiares e combinados.',
      desafiosAmor:
        'Economia de palavras românticas no dia a dia; desconforto diante de demonstrações emocionais intensas ou mudanças súbitas de planos; guardar mágoas sem verbalizá-las logo.',
      fechamentoAmor:
        'Quando reserva pequenos momentos de leveza espontânea e traduz em palavras o cuidado que já demonstra em ações, oferece uma parceria extraordinariamente segura e leal.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Costuma harmonizar muito bem com ESFP e ESTP, que trazem leveza, humor e presença sensorial ao cotidiano, além de sólida estabilidade compartilhada com ISFJ e ESTJ.',
      tracosCaracteristicos:
        'Perfil metódico, íntegro, focado em fatos e altamente confiável; presença expressiva em contabilidade, auditoria, engenharia, direito, logística e gestão operacional.',
    },
  },

  ISFJ: {
    code: 'ISFJ',
    archetypeTitle: 'Personalidade Defensor (Protetor / Cuidador)',
    populationPct: '~13,8% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 19,4% mulheres e 8,1% homens — o mais frequente)',
    visaoGeral: [
      'Introversão (I), Sensação (S), Sentimento (F) e Julgamento (J): os ISFJs são cuidadores dedicados, atentos aos detalhes práticos da vida e profundamente leais às pessoas que amam. Trabalham nos bastidores para garantir que o ambiente esteja seguro, organizado e acolhedor para todos.',
      'Estimado em cerca de 13,8% na amostra histórica norte-americana do manual MBTI (CPP, sem norma brasileira validada, onde aparece como o tipo mais comum), o Defensor/Protetor une memória afetiva apurada, senso de responsabilidade e bondade concreta expressa em serviço diário.',
    ],
    caracteristicasPersonalidade: [
      'Gentis, discretos e observadores, os ISFJs preferem apoiar em silêncio a buscar protagonismo ruidoso, recarregando forças em rotinas tranquilas ao lado de poucas pessoas de confiança.',
      'Notam com extrema precisão necessidades práticas e preferências individuais de quem convive com eles — lembram datas importantes, gostos específicos e pequenos gestos que fazem o outro sentir-se cuidado.',
      'Decidem considerando a segurança, o bem-estar concreto das pessoas envolvidas e o respeito aos compromissos assumidos. São organizados, pacientes e constantes até finalizar o que prometeram.',
      'Por evitarem conflitos e dizerem "sim" com facilidade para ajudar o grupo, correm o risco de acumular sobrecarga silenciosa e guardar mágoas quando sua dedicação passa despercebida.',
    ],
    descricaoAbrangente: [
      'No trabalho, os ISFJs são indispensáveis pela confiabilidade minuciosa, atendimento humanizado e constância em equipes de suporte, saúde, educação e gestão cotidiana. Como líderes, cuidam da estabilidade do time, protegem os colaboradores de pressões injustas e mantêm padrões claros sem rispidez.',
      'Crescem profissional e pessoalmente quando reconhecem o valor do próprio trabalho em voz alta e aprendem a colocar limites saudáveis antes de atingir a exaustão.',
    ],
    motivadoresTrabalho: [
      'Envolva cuidado direto com o bem-estar de pessoas ou suporte prático útil e visível.',
      'Ofereça um ambiente harmonioso, respeitoso e livre de hostilidade ou competição agressiva.',
      'Tenha expectativas claras, prazos realistas e rotinas organizadas sem improviso caótico.',
      'Valorize dedicação silenciosa, atenção minuciosa aos detalhes e lealdade ao time.',
      'Conte com reconhecimento sincero e humano pelo cuidado investido diariamente.',
      'Permita contribuir de forma estruturada nos bastidores sem exigir autopromoção constante.',
      'Envolva saúde, educação, atendimento humanizado, organização ou preservação cultural.',
      'Garanta segurança institucional e coerência nos combinados com a equipe.',
      'Dê tempo suficiente para concluir tarefas com capricho e precisão.',
      'Respeite valores familiares e o equilíbrio entre trabalho e vida pessoal.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Sustenta a continuidade operacional com atenção aos detalhes, lembra o que cada membro precisa, acolhe novatos e mantém o clima estável e cooperativo.',
      estiloLideranca:
        'Protetor, servidor e organizado; conduz pelo exemplo de dedicação, garante estrutura prática para a equipe trabalhar bem e evita exposições desnecessárias.',
      desafiosProfissionais:
        'Dificuldade em recusar pedidos extras; guardar insatisfações sem confrontar problemas cedo; desconforto em mudanças abruptas ou negociações duras de interesse próprio.',
      recomendacoes:
        'Registrar e comunicar com clareza suas entregas; praticar dizer "não" ou negociar prazos quando a agenda lotar; pedir ajuda e cuidado com a mesma naturalidade com que oferece.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Saúde & Cuidado Humano',
        lista: ['Enfermeiro', 'Médico da família / Pediatra', 'Fisioterapeuta / Nutricionista', 'Dentista / Técnico em saúde', 'Terapeuta ocupacional'],
      },
      {
        categoria: 'Educação & Serviço Social',
        lista: ['Professor de ensino fundamental / infantil', 'Psicopedagogo', 'Educador especial', 'Assistente social', 'Bibliotecário'],
      },
      {
        categoria: 'Administração, RH & Atendimento',
        lista: ['Analista de RH e benefícios', 'Secretário executivo', 'Gestor administrativo / financeiro', 'Atendimento humanizado ao cliente'],
      },
      {
        categoria: 'Arte, História & Design Prático',
        lista: ['Designer de interiores', 'Curador / Conservador de museus', 'Gastrônomo / Confeiteiro'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o ISFJ é devotado, caloroso nos gestos cotidianos e profundamente fiel, buscando um lar estável onde haja respeito, proteção mútua e continuidade afetiva ao longo dos anos.',
      qualidadesAmor:
        'Dedicação prática constante e atenção aos detalhes do par; fidelidade e compromisso sólido; paciência acolhedora; criação de conforto e estabilidade no dia a dia.',
      desafiosAmor:
        'Guardar ressentimentos em silêncio em vez de pedir ajustes diretos; assumir responsabilidades demais pelo bem-estar do par; interpretar mudanças rápidas como insegurança.',
      fechamentoAmor:
        'Quando expressa abertamente o que sente e permite ser cuidado pelo parceiro sem culpa, vive relacionamentos ternos, serenos e extremamente duradouros.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Costuma equilibrar-se muito bem com ESFP e ESTP, que trazem espontaneidade leve ao lar, além de profunda harmonia prática com ESFJ e ISTJ.',
      tracosCaracteristicos:
        'Perfil prestativo, minucioso, acolhedor e leal às raízes; tipo mais frequente na população geral segundo os dados CPP, com destaque expressivo em saúde, educação e suporte organizacional.',
    },
  },

  ESTJ: {
    code: 'ESTJ',
    archetypeTitle: 'Personalidade Executivo (Supervisor / Administrador)',
    populationPct: '~8,7% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 11,2% homens e 6,3% mulheres)',
    visaoGeral: [
      'Extroversão (E), Sensação (S), Pensamento (T) e Julgamento (J): os ESTJs são administradores decididos, práticos e comprometidos com ordem, responsabilidade e eficiência tangível. Assumem o comando com naturalidade para alinhar pessoas, regras e recursos até a entrega do resultado.',
      'Estimado em cerca de 8,7% em dados históricos norte-americanos do manual MBTI (CPP, sem norma brasileira validada), o Executivo/Supervisor valoriza tradições sólidas, clareza hierárquica justa, fatos objetivos e trabalho honesto que produz efeito real no mundo.',
    ],
    caracteristicasPersonalidade: [
      'Diretos, ativos e organizados, os ESTJs gostam de mobilizar pessoas em torno de tarefas definidas e encerram assuntos pendentes com rapidez em vez de deixá-los em aberto.',
      'Concentram-se no concreto e verificável: confiam em dados observáveis, procedimentos testados e métricas objetivas de desempenho, mostrando pouca paciência para teorias vagas sem aplicação prática.',
      'Tomam decisões por lógica objetiva e senso de dever institucional, aplicando regras com imparcialidade e esperando que cada integrante cumpra sua parte do combinado.',
      'Podem soar rígidos ou autoritários quando estressados com lentidão ou falta de organização alheia, mas são extremamente confiáveis, protetores com a família e leais à palavra dada.',
    ],
    descricaoAbrangente: [
      'Em organizações, os ESTJs destacam-se coordenando operações, projetos, finanças e equipes onde disciplina e previsibilidade são cruciais. Como líderes, tornam expectativas cristalinas, removem obstáculos práticos e sustentam o ritmo de execução do começo ao fim.',
      'Desenvolvem sua liderança para o mais alto nível quando somam à objetividade firme a paciência de ouvir perspectivas diferentes e valorizar nuances emocionais das pessoas da equipe.',
    ],
    motivadoresTrabalho: [
      'Permita organizar operações, coordenar equipes e entregar resultados concretos e mensuráveis.',
      'Tenha regras claras, autoridade bem definida e responsabilidade transparente por metas.',
      'Valorize eficiência, pontualidade, experiência prática e cumprimento de combinados.',
      'Trabalhe com colegas comprometidos, diretos e dispostos a executar sem rodeios.',
      'Elimine ambiguidades crônicas, falta de dono em tarefas ou debates intermináveis sem decisão.',
      'Envolva gestão, administração financeira, direito, engenharia ou liderança operacional.',
      'Reconheça competência executiva com confiança ampliada e progressão clara.',
      'Use métodos comprovados e métricas confiáveis para acompanhar o progresso.',
      'Evite ambientes passivos onde ninguém assume responsabilidade pelos erros.',
      'Gere ordem, segurança e crescimento estável para a empresa e a comunidade.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Organiza cronogramas, distribui tarefas com clareza, cobra entregas no prazo e garante que boas ideias virem rotina executável e padronizada.',
      estiloLideranca:
        'Assertivo, estruturado e pragmático; define padrões transparentes, lidera pela responsabilidade visível e valoriza lealdade institucional e resultado.',
      desafiosProfissionais:
        'Tom excessivamente incisivo em momentos de pressão; impaciência com processos criativos não lineares; resistência inicial a mudar rotinas já consolidadas.',
      recomendacoes:
        'Ouvir antes de corrigir quando alguém propuser um caminho novo; suavizar feedbacks individuais preservando a escuta; reservar tempo de descanso real desconectado de pendências.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Gestão, Operações & Negócios',
        lista: ['Diretor de operações / Gerente geral', 'Administrador de empresas', 'Gerente de projetos', 'Empreendedor comercial', 'Gestor público'],
      },
      {
        categoria: 'Finanças & Direito',
        lista: ['Diretor financeiro / Bancário', 'Auditor / Contador sênior', 'Juiz / Promotor / Advogado', 'Corretor de seguros / imóveis'],
      },
      {
        categoria: 'Engenharia, Indústria & Segurança',
        lista: ['Engenheiro de produção / civil', 'Supervisor industrial', 'Oficial militar / Delegado', 'Gestor de logística'],
      },
      {
        categoria: 'Educação & Saúde Administrativa',
        lista: ['Diretor escolar / universitário', 'Gestor hospitalar', 'Médico / Dentista administrador de clínica'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o ESTJ é claro quanto às próprias intenções, dedicado à estabilidade do lar e leal ao compromisso assumido, buscando um relacionamento sólido baseado em respeito, confiança e responsabilidade compartilhada.',
      qualidadesAmor:
        'Segurança prática e proteção constante; honestidade direta sem jogos obscuros; constância em cumprir promessas e cuidar das bases da vida a dois; fidelidade duradoura.',
      desafiosAmor:
        'Tentar impor organização rígida à rotina doméstica; dificuldade em simplesmente validar sentimentos antes de propor soluções práticas; impaciência com hesitações emocionais.',
      fechamentoAmor:
        'Quando exercita escuta carinhosa sem pressa e abre espaço para o inesperado na rotina, constrói um relacionamento firme, protetor e profundamente estável.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Apresenta complementaridade equilibrada com ISFP e ISTP, cuja flexibilidade serena suaviza seu rigor executivo, além de grande sintonia de valores com ISTJ e ESFJ.',
      tracosCaracteristicos:
        'Perfil resoluto, pragmático, organizado e fiel ao dever; tipo amplamente representado entre gerentes, executivos, magistrados, engenheiros e líderes comunitários.',
    },
  },

  ESFJ: {
    code: 'ESFJ',
    archetypeTitle: 'Personalidade Cônsul (Provedor / Anfitrião)',
    populationPct: '~12,3% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 16,9% mulheres e 7,5% homens)',
    visaoGeral: [
      'Extroversão (E), Sensação (S), Sentimento (F) e Julgamento (J): os ESFJs são os grandes anfitriões e articuladores sociais dos grupos, movidos pelo desejo genuíno de cuidar das pessoas, manter a harmonia prática e celebrar vínculos com responsabilidade e calor humano.',
      'Estimado em cerca de 12,3% na amostra histórica norte-americana do manual MBTI (CPP, sem norma brasileira validada), o Cônsul/Provedor alia habilidade interpessoal calorosa ao senso prático de organização cotidiana, garantindo que ninguém fique desamparado.',
    ],
    caracteristicasPersonalidade: [
      'Sociáveis, cordiais e atentos às pessoas, os ESFJs ganham energia no convívio próximo, nas trocas afetuosas e na construção de ambientes onde todos se sintam bem-vindos.',
      'Mantêm atenção voltada a fatos concretos da vida diária, necessidades visíveis do grupo, tradições familiares e cuidados práticos que tornam a convivência mais confortável.',
      'Decidem priorizando harmonia relacional, lealdade e impacto humano sobre as pessoas envolvidas. Gostam de agendas organizadas, compromissos combinados e cooperação clara.',
      'Por serem muito sensíveis ao clima social e à aprovação do grupo, podem evitar conflitos necessários ou exaurir-se tentando atender expectativas de todos ao mesmo tempo.',
    ],
    descricaoAbrangente: [
      'No trabalho, os ESFJs prosperam em funções colaborativas ligadas a atendimento, saúde, educação, RH, eventos e gestão de equipes, trazendo calor humano aliado à execução pontual. Como líderes, constroem times coesos, acompanham o bem-estar individual e preservam tradições saudáveis da organização.',
      'Crescem ainda mais quando aprendem a receber críticas objetivas sem tomá-las como rejeição pessoal e a priorizar também o próprio espaço sem culpa.',
    ],
    motivadoresTrabalho: [
      'Envolva cooperação estreita com pessoas, acolhimento, cuidado ou atendimento próximo.',
      'Conte com ambiente cordial, transparente, respeitoso e livre de conflitos hostis.',
      'Tenha regras claras, papéis definidos e reconhecimento explícito pela dedicação.',
      'Permita ajudar clientes, alunos ou colegas de modo prático e imediato.',
      'Valorize organização cotidiana, lealdade de equipe e senso comunitário.',
      'Evite isolamento prolongado sem contato humano ou ambientes cínicos e impessoais.',
      'Possibilite organizar encontros, projetos coletivos ou fluxos de suporte confiáveis.',
      'Receba retorno positivo frequente sobre o impacto humano do seu trabalho.',
      'Trabalhe com metas claras ligadas ao bem-estar e satisfação das pessoas.',
      'Mantenha equilíbrio previsível entre dedicação profissional e vida familiar.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Cria acolhimento imediato, preserva tradições e rituais positivos, coordena detalhes práticos em eventos ou projetos coletivos e mantém o time cooperativo.',
      estiloLideranca:
        'Presente, caloroso e organizado; lidera cuidando das pessoas e dos combinados, incentiva participação harmoniosa e acompanha de perto as entregas.',
      desafiosProfissionais:
        'Sensibilidade elevada a conflitos ou críticas diretas; sobrecarga ao tentar agradar a todos; resistência a mudanças bruscas sem transição humana adequada.',
      recomendacoes:
        'Lembrar que desacordos técnicos não invalidam vínculos pessoais; delegar tarefas sem sentir culpa; separar momentos regulares de cuidado exclusivo para si.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Saúde, Cuidado & Serviço Social',
        lista: ['Enfermeiro', 'Médico pediatra / clínico', 'Nutricionista / Fonoaudiólogo', 'Assistente social', 'Fisioterapeuta'],
      },
      {
        categoria: 'Educação & Recursos Humanos',
        lista: ['Professor / Coordenador escolar', 'Analista de RH & Endomarketing', 'Orientador vocacional', 'Treinador de atendimento'],
      },
      {
        categoria: 'Eventos, Atendimento & Hospitalidade',
        lista: ['Organizador de eventos', 'Relações públicas', 'Gestor de hospitalidade / turismo', 'Consultor de relacionamento / Sucesso do cliente'],
      },
      {
        categoria: 'Gestão & Comércio Relacional',
        lista: ['Gerente administrativo', 'Consultor de vendas consultivas', 'Corretor imobiliário'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o ESFJ é afetuoso, protetor e dedicado à construção de uma vida compartilhada estável, cheia de cuidado concreto, datas celebradas e parceria presente.',
      qualidadesAmor:
        'Generosidade cotidiana e gestos carinhosos; comprometimento leal voltado à família e ao lar; disposição para manter diálogo próximo; atenção cuidadosa às necessidades do par.',
      desafiosAmor:
        'Necessidade intensa de reafirmação afetiva; evitar conversas difíceis por medo de romper a harmonia; tendência a tentar controlar pequenos detalhes para garantir tranquilidade.',
      fechamentoAmor:
        'Quando confia na solidez do vínculo mesmo em dias de divergência e expressa suas vontades com serenidade direta, constrói uma relação extremamente acolhedora e fiel.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Costuma desenvolver excelente sintonia com ISFP e INFP (cuja profundidade sensível valoriza seu cuidado), além de sólida afinidade prática e familiar com ISFJ e ESTJ.',
      tracosCaracteristicos:
        'Perfil acolhedor, sociável, cooperativo e organizado no cotidiano; segundo tipo mais comum na amostra norte-americana histórica do manual MBTI (CPP, sem norma BR validada), fortemente presente em saúde, educação, RH e hospitalidade.',
    },
  },

  ISTP: {
    code: 'ISTP',
    archetypeTitle: 'Personalidade Virtuoso (Artesão / Operador Técnico)',
    populationPct: '~5,4% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 8,5% homens e 2,4% mulheres)',
    visaoGeral: [
      'Introversão (I), Sensação (S), Pensamento (T) e Percepção (P): os ISTPs são solucionadores práticos brilhantes, observadores tranquilos e hábeis no manejo de ferramentas, sistemas técnicos e emergências reais. Aprendem desmontando, testando e fazendo funcionar na prática.',
      'Estimado em cerca de 5,4% nas tabelas históricas norte-americanas do manual MBTI (CPP, sem norma brasileira validada), o Virtuoso/Artesão combina precisão lógica fria sob pressão com liberdade de ação imediata, destacando-se onde teoria encontra execução tangível.',
    ],
    caracteristicasPersonalidade: [
      'Reservados e econômicos nas palavras, os ISTPs preferem observar em silêncio e agir diretamente a participar de reuniões longas ou conversas puramente teóricas.',
      'Mantêm atenção aguçada ao ambiente concreto e imediato: percebem detalhes físicos, falhas mecânicas ou gargalos operacionais instantaneamente, respondendo com coordenação e calma notáveis em crises.',
      'Decidem com objetividade lógica fria (como funciona, qual a causa real e a solução mais eficiente), ignorando protocolos arbitrários ou dramatizações emocionais.',
      'Valorizam autonomia e espaço pessoal acima de tudo: são flexíveis, adaptáveis e pragmáticos, mas reagem com afastamento ou impaciência quando microgerenciados ou cercados por regras burocráticas sem utilidade.',
    ],
    descricaoAbrangente: [
      'No trabalho, os ISTPs alcançam excelência em engenharia aplicada, tecnologia operacional, cirurgia, investigação técnica, manutenção especializada e gestão de crises. Como líderes, dão exemplo de sangue-frio, reduzem discursos ao essencial e garantem ampla liberdade operacional a quem demonstra competência.',
      'Não gostam de jogos sociais artificiais nem cobranças emocionais; quando respeitados em sua autonomia, revelam lealdade prática discreta e capacidade incomparável de destravar problemas urgentes.',
    ],
    motivadoresTrabalho: [
      'Envolva ação prática direta, diagnóstico técnico, ferramentas reais ou resolução de problemas urgentes.',
      'Garanta autonomia operacional para agir sem microgerenciamento ou burocracia excessiva.',
      'Avalie pelo funcionamento real da entrega e eficácia concreta da solução.',
      'Elimine reuniões intermináveis, formalidades vazias e tarefas meramente teóricas sem aplicação.',
      'Trabalhe com colegas práticos, diretos e competentes no que fazem.',
      'Permita aprender pela prática direta, prototipagem e experimentação em campo.',
      'Mantenha espaço para flexibilidade diante de imprevistos em vez de cronogramas engessados.',
      'Ofereça variedade de desafios concretos que testem destreza técnica e sangue-frio.',
      'Respeite meu espaço individual e silêncio produtivo durante a execução.',
      'Recompense eficiência tangível com liberdade e desafios tecnicamente interessantes.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Mantém a calma absoluta em emergências, identifica a causa técnica real dos problemas sem pânico, simplifica procedimentos inchados e resolve impasses práticos com agilidade.',
      estiloLideranca:
        'Pragmático, econômico e autônomo; confia que cada profissional saiba fazer sua parte, evita excesso de reuniões e intervém com precisão cirúrgica quando necessário.',
      desafiosProfissionais:
        'Comunicação curta demais para quem precisa de contexto detalhado; tédio rápido em rotinas repetitivas estáveis; dificuldade em lidar com demandas emocionais constantes.',
      recomendacoes:
        'Compartilhar previamente o status do trabalho para que o time não fique sem visibilidade; lembrar de expressar apreço em palavras simples; considerar efeitos de médio prazo antes de abandonar projetos estabilizados.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Engenharia, Sistemas & Tecnologia Aplicada',
        lista: ['Engenheiro mecânico / mecatrônico', 'Engenheiro de DevOps / infraestrutura', 'Desenvolvedor de sistemas embarcados', 'Técnico especialista de alta complexidade'],
      },
      {
        categoria: 'Operações Críticas, Aviação & Segurança',
        lista: ['Piloto / Controlador de voo', 'Perito criminal / Investigador técnico', 'Bombeiro / Operações de resgate', 'Especialista em cibersegurança ofensiva'],
      },
      {
        categoria: 'Saúde de Precisão & Esportes',
        lista: ['Cirurgião / Médico emergencista', 'Fisiologista / Treinador esportivo', 'Ortopedista / Técnico odontológico'],
      },
      {
        categoria: 'Artesanato Técnico, Design & Economia Prática',
        lista: ['Designer industrial / de produto', 'Fotógrafo técnico / Cinegrafista', 'Analista financeiro quantitativo'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o ISTP busca uma companhia descomplicada, leal e respeitosa do seu espaço de liberdade. Demonstra afeto ajudando de modo concreto, compartilhando atividades práticas e mantendo tranquilidade nos dias difíceis.',
      qualidadesAmor:
        'Calma e presença firme quando surgem problemas reais; ausência de controle possessivo ou drama; honestidade direta e leveza na convivência cotidiana; apoio prático imediato.',
      desafiosAmor:
        'Dificuldade em conversar longamente sobre sentimentos abstratos; tendência a retrair-se em silêncio diante de cobranças emocionais; aversão a planejamentos rígidos demais.',
      fechamentoAmor:
        'Quando comunica em frases simples o que sente e avisa quando precisa de espaço individual, o ISTP oferece uma parceria muito tranquila, leal e livre de pressões artificiais.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Costuma ter excelente equilíbrio complementar com ESFJ e ESTJ, cuja estrutura e calor social trazem ancoragem ao lar, além de boa sintonia de liberdade com ESTP e ISFP.',
      tracosCaracteristicos:
        'Perfil analítico na prática, sereno sob risco, autônomo e habilidoso com ferramentas ou sistemas; forte presença em engenharia, aviação, cirurgia, esportes técnicos e segurança.',
    },
  },

  ISFP: {
    code: 'ISFP',
    archetypeTitle: 'Personalidade Aventureiro (Compositor / Artista Sensível)',
    populationPct: '~8,8% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 9,9% mulheres e 7,6% homens)',
    visaoGeral: [
      'Introversão (I), Sensação (S), Sentimento (F) e Percepção (P): os ISFPs vivem sintonizados com a beleza do momento presente, com seus valores pessoais profundos e com uma sensibilidade estética e humana que se expressa mais por obras, gestos e cuidado concreto do que por grandes discursos.',
      'Estimado em cerca de 8,8% na amostra histórica norte-americana do manual MBTI (CPP, sem norma brasileira validada), o Aventureiro/Compositor busca viver com autenticidade tranquila, liberdade criativa e respeito genuíno à individualidade de cada pessoa.',
    ],
    caracteristicasPersonalidade: [
      'Gentis, serenos e despretensiosos no trato social, os ISFPs preferem convívios leves com poucas pessoas verdadeiras e recarregam energia em contato com a natureza, a arte ou atividades manuais e silenciosas.',
      'Percebem o mundo através de sentidos refinados no aqui e agora: captam nuances de cor, som, textura, tom de voz e atmosfera emocional com rapidez e naturalidade artística.',
      'Tomam decisões guiados por valores éticos internos e empatia sincera. Embora raramente tentem impor opiniões aos outros, permanecem fiéis ao que acreditam e recusam atuar contra a própria consciência.',
      'Preferem flexibilidade a agendas rígidas, adaptando-se bem ao ritmo vivo das situações. Seu desafio aparece quando evitam conflitos necessários por tempo demais ou duvidam excessivamente do próprio valor diante de críticas secas.',
    ],
    descricaoAbrangente: [
      'No trabalho, os ISFPs prosperam em ambientes respeitosos, esteticamente cuidados e flexíveis, onde possam criar, cuidar de pessoas ou animais, ou aperfeiçoar experiências práticas com autonomia. Como líderes, conduzem com delicadeza, exemplo pessoal e atenção silenciosa ao bem-estar de cada colega.',
      'Desmotivam-se rapidamente sob pressão agressiva, metas frias ou controle autoritário; florescem plenamente quando têm liberdade de ritmo para entregar trabalho genuíno e belo.',
    ],
    motivadoresTrabalho: [
      'Permita expressar sensibilidade estética, autenticidade pessoal ou cuidado humano concreto.',
      'Ofereça liberdade de ritmo sem microgerenciamento rígido ou metas agressivas constantes.',
      'Conte com ambiente cooperativo, gentil e esteticamente agradável.',
      'Envolva experiências práticas visíveis — arte, saúde, natureza, gastronomia ou cuidado.',
      'Respeite meus valores pessoais e não exija atuações artificiais contra minha consciência.',
      'Avalie pela qualidade sensível e genuína das entregas, não por autopromoção barulhenta.',
      'Permita trabalhar de forma tranquila e independente sem interrupções estressantes.',
      'Traga variedade leve no cotidiano em vez de burocracia estéril e repetitiva.',
      'Valorize escuta empática, delicadeza no trato e atenção aos detalhes sensoriais.',
      'Gere bem-estar perceptível para as pessoas, clientes ou comunidade atendida.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Traz sensibilidade estética e humana às entregas, acolhe colegas em silêncio, percebe tensões sutis no ambiente e executa melhorias práticas com capricho.',
      estiloLideranca:
        'Discreto, gentil e colaborativo; lidera sem autoritarismo, respeita o ritmo e a individualidade do time e apoia na prática quando alguém precisa.',
      desafiosProfissionais:
        'Evitar negociações firmes ou cobranças diretas; adiar decisões administrativas chatas; levar críticas objetivas como rejeição pessoal.',
      recomendacoes:
        'Praticar posicionamento claro de limites e valores em reuniões; dividir obrigações burocráticas em blocos curtos; lembrar que crítica ao trabalho não é crítica à sua pessoa.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Artes, Design & Criação Sensorial',
        lista: ['Designer gráfico / de moda / interiores', 'Fotógrafo / Cinegrafista', 'Músico / Compositor', 'Artista visual / Ilustrador', 'Chef / Gastrônomo autoral'],
      },
      {
        categoria: 'Saúde, Bem-Estar & Terapias',
        lista: ['Fisioterapeuta', 'Terapeuta ocupacional', 'Enfermeiro / Massoterapeuta', 'Psicólogo clínico acolhedor', 'Nutricionista'],
      },
      {
        categoria: 'Natureza, Veterinária & Hospitalidade',
        lista: ['Médico veterinário', 'Biólogo / Paisagista / Agrônomo', 'Guia ecológico / Hotelaria boutique'],
      },
      {
        categoria: 'Educação & Atendimento Sensível',
        lista: ['Educador infantil / de artes', 'Tradutor / Intérprete', 'Consultor de experiência do cliente'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o ISFP é terno, leal e profundamente atento ao momento vivido junto. Prefere mostrar carinho por gestos delicados, presença real e cuidado compartilhado a fazer discursos grandiosos.',
      qualidadesAmor:
        'Afeto genuíno e presença sensível; respeito absoluto à liberdade do parceiro; paciência acolhedora no cotidiano; fidelidade silenciosa a quem conquista sua confiança.',
      desafiosAmor:
        'Retrair-se em silêncio quando magoado em vez de conversar na hora; desconforto intenso diante de brigas agressivas; adiar decisões práticas sobre planos futuros.',
      fechamentoAmor:
        'Quando verbaliza com calma o que precisa e confia em enfrentar pequenas divergências sem fechar o coração, constrói uma relação serena, afetuosa e autêntica.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Costuma criar excelente equilíbrio com ENFJ e ESFJ (que oferecem iniciativa comunicativa e cuidado explícito), além de forte harmonia sensível com ESTJ e INFP.',
      tracosCaracteristicos:
        'Perfil artístico, presente no aqui-e-agora, empático e fiel aos valores internos; destaca-se nas artes visuais, música, design, gastronomia, saúde integrativa e veterinária.',
    },
  },

  ESTP: {
    code: 'ESTP',
    archetypeTitle: 'Personalidade Empreendedor (Promotor / Dinamizador)',
    populationPct: '~4,3% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 5,6% homens e 3,0% mulheres)',
    visaoGeral: [
      'Extroversão (E), Sensação (S), Pensamento (T) e Percepção (P): os ESTPs são pessoas de ação rápida, leitura perspicaz do momento e coragem pragmática para assumir riscos calculados, negociar sob pressão e destravar cenários onde outros ficam apenas planejando.',
      'Estimado em cerca de 4,3% em dados históricos norte-americanos do manual MBTI (CPP, sem norma brasileira validada), o Empreendedor/Promotor prospera no contato direto com a realidade, transformando oportunidades imediatas em resultados concretos com energia contagiante e pragmatismo ágil.',
    ],
    caracteristicasPersonalidade: [
      'Energéticos, diretos e carismáticos, os ESTPs ganham fôlego na interação dinâmica, em negociações ao vivo e em desafios concretos que exigem resposta rápida.',
      'Leem o ambiente presente com precisão extraordinária: percebem linguagem corporal, brechas práticas, oportunidades comerciais e recursos disponíveis em tempo real.',
      'Decidem por pragmatismo lógico direto — o que traz o maior impacto útil agora — sem se prender a burocracias antigas ou especulações teóricas distantes.',
      'Adaptam-se instantaneamente a mudanças inesperadas e contagiam o grupo com ritmo de ação. Seu ponto de cuidado está em não agir por impulso antes de checar consequências de longo prazo ou detalhes contratuais.',
    ],
    descricaoAbrangente: [
      'No trabalho, os ESTPs são imbatíveis em vendas complexas, empreendedorismo, operações dinâmicas, eventos, esportes e gestão de crises reais, perdendo rapidamente o entusiasmo em cargos isolados e cheios de papelada. Como líderes, mobilizam equipes pela energia presencial, franqueza objetiva e capacidade de resolver impasses na hora.',
      'Quando unem sua agilidade nata a um mínimo de planejamento de médio prazo e escuta sensível dos colegas, multiplicam o impacto duradouro das próprias conquistas.',
    ],
    motivadoresTrabalho: [
      'Envolva ação prática imediata, negociação ao vivo, desafio comercial ou gestão de crises.',
      'Ofereça autonomia e flexibilidade para reagir rápido ao que o mercado ou o campo pede.',
      'Traga resultados tangíveis visíveis e retorno ágil pelo desempenho entregue.',
      'Permita interação dinâmica com pessoas, clientes e situações variadas no dia a dia.',
      'Elimine burocracia engessada, relatórios intermináveis e reuniões teóricas sem ação.',
      'Valorize coragem empreendedora, pragmatismo, desenvoltura social e agilidade.',
      'Envolva movimento, viagens, competições saudáveis ou operação em tempo real.',
      'Conte com metas objetivas e recompensas proporcionais ao resultado gerado.',
      'Possibilite improvisar soluções inteligentes com recursos concretos disponíveis.',
      'Tenha parceiros organizados que consolidem documentação e pós-venda enquanto você avança.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Tira projetos do papel sem demora, destrava negociações difíceis, lê rapidamente as reações dos interlocutores e mantém o time ágil diante de emergências reais.',
      estiloLideranca:
        'Direto, energético e pragmático; lidera na linha de frente junto da equipe, resolve impasses no ato e recompensa iniciativa prática com confiança.',
      desafiosProfissionais:
        'Impaciência com planejamentos demorados ou revisões minuciosas; assumir riscos antes de checar todos os impactos futuros; franqueza abrupta em conversas delicadas.',
      recomendacoes:
        'Consultar alguém estratégico ou detalhista antes de fechar compromissos de longo prazo; reservar 15 minutos diários para acompanhar prazos; observar o tom emocional do interlocutor antes de pressionar.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Negócios, Vendas & Empreendedorismo',
        lista: ['Empreendedor comercial', 'Executivo de vendas B2B', 'Corretor de investimentos / imóveis', 'Negociador corporativo', 'Produtor de eventos dinâmicos'],
      },
      {
        categoria: 'Operações, Segurança & Esportes',
        lista: ['Gestor de crises e operações', 'Atleta profissional / Treinador', 'Paramédico / Socorrista / Policial', 'Piloto / Instrutor prático'],
      },
      {
        categoria: 'Marketing, Mídia & Entretenimento',
        lista: ['Promotor de marca / Relações públicas', 'Apresentador / Repórter de campo', 'Diretor de produção audiovisual'],
      },
      {
        categoria: 'Engenharia de Campo & Saúde de Urgência',
        lista: ['Engenheiro de campo / construção', 'Médico emergencista / ortopedista', 'Consultor de turnaround operacional'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o ESTP traz vitalidade, humor leve, aventura compartilhada e presença física intensa, buscando uma parceria autêntica e descomplicada que goste de viver o presente.',
      qualidadesAmor:
        'Espontaneidade contagiante e senso de humor; resolução prática ágil no cotidiano; generosidade com experiências vividas juntos; franqueza direta sem jogos passivo-agressivos.',
      desafiosAmor:
        'Tédio rápido diante de rotinas excessivamente previsíveis; dificuldade em permanecer presente durante longos desabafos emocionais; adiar conversas sérias sobre futuro distante.',
      fechamentoAmor:
        'Quando investe consistência nas promessas pequenas e escuta com calma os sentimentos do parceiro sem tentar acelerar a conversa, constrói um relacionamento vibrante e muito leal.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Costuma viver ótima complementaridade com ISFJ e ISTJ, que oferecem estabilidade e constância serena ao seu ritmo veloz, além de afinidade energética com ESFP e ISTP.',
      tracosCaracteristicos:
        'Perfil ousado, persuasivo, observador do momento e focado em resultado imediato; presença marcante em vendas, empreendedorismo, esportes, operações de risco e mídia.',
    },
  },

  ESFP: {
    code: 'ESFP',
    archetypeTitle: 'Personalidade Animador (Performático / Entusiasta)',
    populationPct: '~8,5% (estimativa histórica EUA — manual MBTI/CPP; sem norma BR validada; 10,1% mulheres e 6,9% homens)',
    visaoGeral: [
      'Extroversão (E), Sensação (S), Sentimento (F) e Percepção (P): os ESFPs trazem alegria genuína, presença calorosa e sensibilidade prática para os ambientes. Enxergam a vida como experiência viva a ser compartilhada com as pessoas e têm talento natural para criar momentos memoráveis e aliviar tensões.',
      'Estimado em cerca de 8,5% na amostra histórica norte-americana do manual MBTI (CPP, sem norma brasileira validada), o Animador/Performático combina espontaneidade generosa com leitura imediata das pessoas ao redor, destacando-se onde conexão humana e ação prática caminham juntas.',
    ],
    caracteristicasPersonalidade: [
      'Expressivos, comunicativos e acolhedores, os ESFPs recarregam energia rodeados de pessoas, histórias reais e movimento cotidiano, conquistando simpatia com naturalidade.',
      'Estão intensamente conectados ao aqui e agora: captam o humor do grupo, detalhes estéticos do ambiente e oportunidades concretas de tornar o momento mais leve e humano.',
      'Tomam decisões baseadas no coração, na empatia imediata e no impacto positivo sobre as pessoas próximas, evitando ambientes frios, burocráticos ou exageradamente rígidos.',
      'Flexíveis e práticos, preferem aprender fazendo junto com outras pessoas em vez de estudar teorias abstratas isoladas. Seu maior cuidado envolve gerenciar finanças, prazos de longo prazo e conversas difíceis sem fugir do desconforto.',
    ],
    descricaoAbrangente: [
      'No trabalho, os ESFPs brilham em atendimento, hospitalidade, eventos, vendas relacionais, educação ativa, artes cênicas e saúde humanizada, perdendo vitalidade rapidamente em salas solitárias com planilhas infindáveis. Como líderes, inspiram pela acessibilidade, humor generoso e cuidado próximo com cada integrante.',
      'Quando unem seu carisma caloroso ao uso simples de rotinas de organização e planejamento semanal, alcançam sucesso sólido sem perder a leveza característica.',
    ],
    motivadoresTrabalho: [
      'Envolva contato humano vivo, dinamismo, hospitalidade, ensino prático ou entretenimento.',
      'Conte com ambiente acolhedor, bem-humorado, cooperativo e visualmente estimulante.',
      'Permita ajudar pessoas diretamente no presente e ver o sorriso ou alívio imediato delas.',
      'Tenha variedade cotidiana em vez de isolamento em tarefas repetitivas e abstratas.',
      'Valorize carisma, inteligência relacional, flexibilidade e senso estético prático.',
      'Evite regras sufocantes, frieza burocrática e críticas públicas ríspidas.',
      'Possibilite trabalhar em equipe com liberdade para improvisar e engajar audiências.',
      'Ofereça retorno positivo frequente e celebração genuína das conquistas do grupo.',
      'Traga aprendizado prático em movimento (workshops, experiências reais, campo).',
      'Conecte metas comerciais ou operacionais ao cuidado verdadeiro pelas pessoas atendidas.',
    ],
    contribuicaoLideranca: {
      contribuicaoEquipe:
        'Eleva o moral e o clima do time, dissolve tensões com humor e presença acolhedora, aproxima clientes com autenticidade e resolve necessidades práticas do momento.',
      estiloLideranca:
        'Caloroso, próximo e participativo; lidera celebrando avanços, incentivando cooperação alegre e mantendo comunicação leve e acessível com todos.',
      desafiosProfissionais:
        'Adiar planejamentos burocráticos ou análises financeiras longas; desanimar quando o ambiente pesa em conflitos prolongados; dispersar-se diante de muitos convites simultâneos.',
      recomendacoes:
        'Usar checklists visuais simples para fechar prazos importantes antes de sair celebrando; enfrentar conversas delicadas cedo em vez de esperar melhorar sozinho; construir rotina mínima de organização financeira.',
    },
    profissoesPorCategoria: [
      {
        categoria: 'Artes Cênicas, Mídia & Entretenimento',
        lista: ['Ator / Músico / Apresentador', 'Produtor de entretenimento', 'Influenciador / Comunicador de marca', 'Coreógrafo / Instrutor artístico'],
      },
      {
        categoria: 'Hospitalidade, Eventos & Turismo',
        lista: ['Organizador de eventos sociais e corporativos', 'Gestor de hospitalidade / hotelaria', 'Guia de viagens e experiências', 'Relações públicas'],
      },
      {
        categoria: 'Vendas Relacionais, Moda & Design',
        lista: ['Consultor de vendas consultivas', 'Personal stylist / Designer de moda', 'Consultor de beleza e bem-estar', 'Corretor relacional'],
      },
      {
        categoria: 'Educação Ativa & Saúde Humanizada',
        lista: ['Educador infantil / recreador', 'Personal trainer / Professor de educação física', 'Enfermeiro / Fonoaudiólogo pediátrico', 'Terapeuta recreativo'],
      },
    ],
    amorRelacionamentos: {
      visaoAmor:
        'No amor, o ESFP é generoso, carinhoso e presente, transformando o cotidiano em pequenas celebrações de afeto, riso e cumplicidade ao lado de quem ama.',
      qualidadesAmor:
        'Calor humano expressivo e demonstrações espontâneas de carinho; leveza para superar pequenas tensões; dedicação alegre à convivência; capacidade de fazer o parceiro sentir-se querido.',
      desafiosAmor:
        'Evitar discussões difíceis mudando de assunto; sensibilidade a críticas frias; dificuldade de longo prazo caso falte organização financeira ou planos conjuntos estruturados.',
      fechamentoAmor:
        'Quando enfrenta conversas sérias com transparência gentil e constrói alguns combinados estáveis de futuro sem perder a espontaneidade, vive relacionamentos radiantes e fiéis.',
    },
    combinacoesCuriosidades: {
      afinidadesAmorosas:
        'Costuma equilibrar-se muito bem com ISFJ e ISTJ, que trazem ancoragem estável e planejamento seguro ao seu entusiasmo espontâneo, além de alegre sintonia com ESTP e ISFP.',
      tracosCaracteristicos:
        'Perfil vibrante, empático, espontâneo e observador das pessoas; forte destaque em artes cênicas, eventos, hospitalidade, vendas relacionais, educação ativa e bem-estar.',
    },
  },
};
