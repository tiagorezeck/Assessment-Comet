import { DiscStyle, ForcedQuestion } from '../types/disc';

/**
 * BANCOS PSICOMÉTRICOS DISC AUDITADOS — DUPLA RODADA INDEPENDENTE (48 QUADRAS)
 *
 * Princípios aplicados:
 * 1. Cada quadra contém EXATAMENTE 1 palavra D, 1 I, 1 S e 1 C.
 * 2. Zero palavras repetidas dentro de cada rodada de 24 quadras (96 palavras únicas por bloco).
 * 3. Alinhamento rigoroso ao construto de Marston (sem rótulos trocados como
 *    "Colaborativo/Generoso/Acolhedor" em I, "Confiante" em I, "Ordenado" em S, "Seguro" em D).
 * 4. Desejabilidade social equilibrada entre D, I, S e C — todos os 4 fatores incluem
 *    traços igualmente positivos e traços igualmente intensos/desafiadores para evitar
 *    viés contra C ou pró-I nas escolhas de "MENOS".
 * 5. Toda palavra traz explicação curta e direta (desc) em linguagem simples do dia a dia.
 */

export const FORCED_NATURAL_BANK: ForcedQuestion[] = [
  {
    id: 'nat1',
    words: [
      { w: 'Determinado(a)', s: 'D', desc: 'Firme nas metas; não desiste fácil diante de obstáculos.' },
      { w: 'Entusiasmado(a)', s: 'I', desc: 'Energia alta; empolga e contagia quem está por perto.' },
      { w: 'Paciente', s: 'S', desc: 'Mantém a calma e respeita o ritmo das pessoas.' },
      { w: 'Preciso(a)', s: 'C', desc: 'Atenção aos detalhes; preza pela exatidão do que entrega.' },
    ],
  },
  {
    id: 'nat2',
    words: [
      { w: 'Direto(a)', s: 'D', desc: 'Vai logo ao ponto, sem rodeios ao se comunicar.' },
      { w: 'Comunicativo(a)', s: 'I', desc: 'Fala com naturalidade e cria conversa com facilidade.' },
      { w: 'Confiável', s: 'S', desc: 'Cumpre o que promete e passa segurança à equipe.' },
      { w: 'Analítico(a)', s: 'C', desc: 'Examina dados e fatos antes de tirar conclusões.' },
    ],
  },
  {
    id: 'nat3',
    words: [
      { w: 'Decisivo(a)', s: 'D', desc: 'Decide rápido mesmo quando há incerteza no cenário.' },
      { w: 'Otimista', s: 'I', desc: 'Enxerga o lado positivo e possibilidades nas situações.' },
      { w: 'Acolhedor(a)', s: 'S', desc: 'Recebe bem as pessoas e cria clima de cuidado.' },
      { w: 'Sistemático(a)', s: 'C', desc: 'Prefere seguir etapas claras e métodos organizados.' },
    ],
  },
  {
    id: 'nat4',
    words: [
      { w: 'Competitivo(a)', s: 'D', desc: 'Gosta de desafios e se motiva em superar metas e recordes.' },
      { w: 'Persuasivo(a)', s: 'I', desc: 'Convence pessoas com carisma, histórias e entusiasmo.' },
      { w: 'Leal', s: 'S', desc: 'Permanece firme ao lado de quem confia, mesmo em crises.' },
      { w: 'Criterioso(a)', s: 'C', desc: 'Avalia prós, contras e qualidade antes de aprovar algo.' },
    ],
  },
  {
    id: 'nat5',
    words: [
      { w: 'Ousado(a)', s: 'D', desc: 'Aceita riscos calculados para avançar mais rápido.' },
      { w: 'Sociável', s: 'I', desc: 'Gosta de estar em grupo e ampliar sua rede de contatos.' },
      { w: 'Sereno(a)', s: 'S', desc: 'Transmite tranquilidade mesmo em dias agitados.' },
      { w: 'Detalhista', s: 'C', desc: 'Percebe pequenas falhas que a maioria deixa passar.' },
    ],
  },
  {
    id: 'nat6',
    words: [
      { w: 'Exigente', s: 'D', desc: 'Cobra resultados altos de si mesmo e dos outros.' },
      { w: 'Espontâneo(a)', s: 'I', desc: 'Age com leveza e naturalidade, sem tanto protocolo.' },
      { w: 'Constante', s: 'S', desc: 'Mantém ritmo estável e previsível do início ao fim.' },
      { w: 'Rigoroso(a)', s: 'C', desc: 'Cobra alto padrão técnico e respeito às regras.' },
    ],
  },
  {
    id: 'nat7',
    words: [
      { w: 'Assertivo(a)', s: 'D', desc: 'Posiciona-se com clareza e firmeza ao defender ideias.' },
      { w: 'Inspirador(a)', s: 'I', desc: 'Motiva os outros a acreditar em grandes possibilidades.' },
      { w: 'Apoiador(a)', s: 'S', desc: 'Está pronto para ajudar e dar suporte prático ao time.' },
      { w: 'Lógico(a)', s: 'C', desc: 'Baseia escolhas em raciocínio claro e evidências.' },
    ],
  },
  {
    id: 'nat8',
    words: [
      { w: 'Arrojado(a)', s: 'D', desc: 'Toma a frente de mudanças e abre novos caminhos.' },
      { w: 'Expressivo(a)', s: 'I', desc: 'Demonstra emoções, gestos e opiniões com facilidade.' },
      { w: 'Compreensivo(a)', s: 'S', desc: 'Ouve sem julgar e busca entender o lado do outro.' },
      { w: 'Metódico(a)', s: 'C', desc: 'Planeja passo a passo antes de executar uma tarefa.' },
    ],
  },
  {
    id: 'nat9',
    words: [
      { w: 'Independente', s: 'D', desc: 'Gosta de autonomia e prefere resolver do próprio jeito.' },
      { w: 'Alegre', s: 'I', desc: 'Mantém o bom humor e deixa o ambiente mais leve.' },
      { w: 'Prestativo(a)', s: 'S', desc: 'Oferece ajuda com boa vontade quando percebe necessidade.' },
      { w: 'Disciplinado(a)', s: 'C', desc: 'Segue rotinas, prazos e combinados com firmeza.' },
    ],
  },
  {
    id: 'nat10',
    words: [
      { w: 'Impaciente', s: 'D', desc: 'Incomoda-se com lentidão e prefere ritmo acelerado.' },
      { w: 'Falante', s: 'I', desc: 'Gosta de conversar bastante e pensar em voz alta.' },
      { w: 'Acomodador(a)', s: 'S', desc: 'Cede com facilidade para evitar atritos no grupo.' },
      { w: 'Perfeccionista', s: 'C', desc: 'Insiste em revisar até ficar impecável, mesmo atrasando.' },
    ],
  },
  {
    id: 'nat11',
    words: [
      { w: 'Firme', s: 'D', desc: 'Sustenta a própria posição mesmo sob pressão externa.' },
      { w: 'Carismático(a)', s: 'I', desc: 'Conquista atenção e simpatia rapidamente ao chegar.' },
      { w: 'Gentil', s: 'S', desc: 'Trata todos com educação, delicadeza e respeito.' },
      { w: 'Cuidadoso(a)', s: 'C', desc: 'Confere riscos e evita erros antes de dar o passo.' },
    ],
  },
  {
    id: 'nat12',
    words: [
      { w: 'Pioneiro(a)', s: 'D', desc: 'Gosta de testar o novo e ser o primeiro a tentar.' },
      { w: 'Cativante', s: 'I', desc: 'Envolve quem ouve com simpatia e boa presença.' },
      { w: 'Generoso(a)', s: 'S', desc: 'Compartilha tempo, atenção e apoio sem esperar troca.' },
      { w: 'Exato(a)', s: 'C', desc: 'Prefere números, medidas e instruções bem definidas.' },
    ],
  },
  {
    id: 'nat13',
    words: [
      { w: 'Franco(a)', s: 'D', desc: 'Diz a verdade de forma aberta, mesmo que doa um pouco.' },
      { w: 'Extrovertido(a)', s: 'I', desc: 'Recarrega energias conversando e interagindo com gente.' },
      { w: 'Diplomático(a)', s: 'S', desc: 'Usa tato e equilíbrio para reduzir tensões entre pessoas.' },
      { w: 'Objetivo(a)', s: 'C', desc: 'Separa fatos de emoções ao avaliar um problema.' },
    ],
  },
  {
    id: 'nat14',
    words: [
      { w: 'Ágil', s: 'D', desc: 'Reage rápido e gosta de ver as coisas andando sem demora.' },
      { w: 'Animado(a)', s: 'I', desc: 'Traz vibração e entusiasmo para encontros e projetos.' },
      { w: 'Tranquilo(a)', s: 'S', desc: 'Prefere ambientes calmos e sem correria excessiva.' },
      { w: 'Minucioso(a)', s: 'C', desc: 'Aprofunda-se nos pormenores até entender tudo.' },
    ],
  },
  {
    id: 'nat15',
    words: [
      { w: 'Comandante', s: 'D', desc: 'Assume naturalmente a liderança e define o rumo do grupo.' },
      { w: 'Envolvente', s: 'I', desc: 'Cria conexão rápida e traz as pessoas para perto da ideia.' },
      { w: 'Cooperativo(a)', s: 'S', desc: 'Trabalha em equipe somando esforços em vez de competir.' },
      { w: 'Ordenado(a)', s: 'C', desc: 'Mantém tarefas, arquivos e prioridades bem classificados.' },
    ],
  },
  {
    id: 'nat16',
    words: [
      { w: 'Obstinado(a)', s: 'D', desc: 'Mantém foco absoluto no alvo até conquistar o resultado.' },
      { w: 'Impulsivo(a)', s: 'I', desc: 'Age no calor do entusiasmo antes de checar cada detalhe.' },
      { w: 'Hesitante', s: 'S', desc: 'Demora a agir quando percebe mudança brusca ou risco.' },
      { w: 'Reservado(a)', s: 'C', desc: 'Fala pouco sobre si e prefere observar antes de se abrir.' },
    ],
  },
  {
    id: 'nat17',
    words: [
      { w: 'Foco em metas', s: 'D', desc: 'Prioriza atingir objetivos claros e mensuráveis.' },
      { w: 'Foco em pessoas', s: 'I', desc: 'Prioriza conexões humanas, troca e bom clima social.' },
      { w: 'Foco em harmonia', s: 'S', desc: 'Prioriza paz, respeito mútuo e união no dia a dia.' },
      { w: 'Foco em qualidade', s: 'C', desc: 'Prioriza excelência técnica e ausência de retrabalho.' },
    ],
  },
  {
    id: 'nat18',
    words: [
      { w: 'Desafiador(a)', s: 'D', desc: 'Questiona limites e provoca o grupo a mirar mais alto.' },
      { w: 'Busca reconhecimento', s: 'I', desc: 'Sente-se motivado quando seu esforço é notado e elogiado.' },
      { w: 'Busca estabilidade', s: 'S', desc: 'Valoriza previsibilidade, rotina segura e poucos sustos.' },
      { w: 'Busca exatidão', s: 'C', desc: 'Confere informações até ter certeza de que estão certas.' },
    ],
  },
  {
    id: 'nat19',
    words: [
      { w: 'Corajoso(a)', s: 'D', desc: 'Enfrenta conversas difíceis e problemas sem recuar.' },
      { w: 'Bem-humorado(a)', s: 'I', desc: 'Usa leveza e bom humor para quebrar tensões.' },
      { w: 'Estável', s: 'S', desc: 'Mantém humor e entrega equilibrados ao longo do tempo.' },
      { w: 'Prudente', s: 'C', desc: 'Pensa nas consequências antes de assumir um compromisso.' },
    ],
  },
  {
    id: 'nat20',
    words: [
      { w: 'Autoconfiante', s: 'D', desc: 'Acredita na própria capacidade de decidir e resolver.' },
      { w: 'Vibrante', s: 'I', desc: 'Transmite energia viva e entusiasmo em qualquer roda.' },
      { w: 'Solidário(a)', s: 'S', desc: 'Demonstra empatia genuína e apoio em momentos difíceis.' },
      { w: 'Factual', s: 'C', desc: 'Prefere argumentos objetivos, provas e dados concretos.' },
    ],
  },
  {
    id: 'nat21',
    words: [
      { w: 'Autoritário(a)', s: 'D', desc: 'Tende a impor a decisão quando quer rapidez e controle.' },
      { w: 'Emotivo(a)', s: 'I', desc: 'Reage de forma intensa e demonstra o que sente na hora.' },
      { w: 'Cauteloso(a) com mudanças', s: 'S', desc: 'Resiste inicialmente quando mudam o combinado de repente.' },
      { w: 'Cético(a)', s: 'C', desc: 'Desconfia de promessas rápidas sem ver comprovação real.' },
    ],
  },
  {
    id: 'nat22',
    words: [
      { w: 'Pragmático(a)', s: 'D', desc: 'Foca no que funciona na prática para gerar resultado.' },
      { w: 'Contagiante', s: 'I', desc: 'Espalha ânimo e traz leveza para o grupo rapidamente.' },
      { w: 'Consistente', s: 'S', desc: 'Faz bem-feito todos os dias, sem altos e baixos bruscos.' },
      { w: 'Organizado(a)', s: 'C', desc: 'Gosta de estrutura clara, planejamento e tudo no lugar.' },
    ],
  },
  {
    id: 'nat23',
    words: [
      { w: 'Audaz', s: 'D', desc: 'Toma iniciativa firme mesmo em cenários desconhecidos.' },
      { w: 'Encantador(a)', s: 'I', desc: 'Gera simpatia imediata e facilidade para fazer amigos.' },
      { w: 'Pacificador(a)', s: 'S', desc: 'Aproxima lados opostos buscando acordo e tranquilidade.' },
      { w: 'Avaliador(a)', s: 'C', desc: 'Compara opções com calma antes de escolher a melhor.' },
    ],
  },
  {
    id: 'nat24',
    words: [
      { w: 'Incisivo(a)', s: 'D', desc: 'Fala com precisão e firmeza para acelerar uma solução.' },
      { w: 'Popular', s: 'I', desc: 'Circula bem entre grupos diferentes e é facilmente lembrado.' },
      { w: 'Dedicado(a)', s: 'S', desc: 'Cuida das pessoas e dos compromissos com constância.' },
      { w: 'Questionador(a)', s: 'C', desc: 'Faz perguntas técnicas para confirmar se algo faz sentido.' },
    ],
  },
];

export const FORCED_ADAPTED_BANK: ForcedQuestion[] = [
  {
    id: 'adp1',
    words: [
      { w: 'Orientado(a) a resultados', s: 'D', desc: 'No trabalho, prioriza entregar a meta acima do processo.' },
      { w: 'Engajador(a)', s: 'I', desc: 'No trabalho, mobiliza colegas para comprar uma ideia.' },
      { w: 'Sustentador(a)', s: 'S', desc: 'No trabalho, mantém a base firme para o time produzir.' },
      { w: 'Controlador(a) de qualidade', s: 'C', desc: 'No trabalho, revisa entregas para evitar erros técnicos.' },
    ],
  },
  {
    id: 'adp2',
    words: [
      { w: 'Executor(a) rápido(a)', s: 'D', desc: 'Sente que precisa acelerar decisões e encurtar reuniões.' },
      { w: 'Articulador(a)', s: 'I', desc: 'Sente que precisa circular, conversar e alinhar áreas.' },
      { w: 'Estabilizador(a)', s: 'S', desc: 'Sente que precisa acalmar o clima em momentos tensos.' },
      { w: 'Estruturado(a)', s: 'C', desc: 'Sente que precisa documentar e seguir padrões rígidos.' },
    ],
  },
  {
    id: 'adp3',
    words: [
      { w: 'Cobrador(a) de metas', s: 'D', desc: 'Exige prazos e responsabilidade clara dos envolvidos.' },
      { w: 'Promotor(a) de ideias', s: 'I', desc: 'Vende projetos e defende novidades com entusiasmo.' },
      { w: 'Ouvinte atento(a)', s: 'S', desc: 'Reserva tempo para ouvir dúvidas e preocupações do time.' },
      { w: 'Especialista técnico(a)', s: 'C', desc: 'Aprofunda regras, planilhas ou especificações da função.' },
    ],
  },
  {
    id: 'adp4',
    words: [
      { w: 'Resolutivo(a)', s: 'D', desc: 'Resolve impasses na hora para não travar a operação.' },
      { w: 'Conector(a)', s: 'I', desc: 'Faz ponte entre pessoas, clientes e parceiros externos.' },
      { w: 'Colaborador(a)', s: 'S', desc: 'Divide responsabilidades sem buscar destaque individual.' },
      { w: 'Verificador(a) de dados', s: 'C', desc: 'Confere números e fontes antes de reportar à liderança.' },
    ],
  },
  {
    id: 'adp5',
    words: [
      { w: 'Confrontador(a) direto(a)', s: 'D', desc: 'Enfrenta desvios de frente e dá retorno sem rodeios.' },
      { w: 'Vendedor(a) natural', s: 'I', desc: 'Convence clientes ou pares pela simpatia e energia.' },
      { w: 'Mediador(a)', s: 'S', desc: 'Busca consenso entre pessoas que pensam diferente.' },
      { w: 'Conformidade normativa', s: 'C', desc: 'Garante que tudo siga políticas, leis e procedimentos.' },
    ],
  },
  {
    id: 'adp6',
    words: [
      { w: 'Ambicioso(a) no cargo', s: 'D', desc: 'Sente pressão para crescer e assumir alvos maiores.' },
      { w: 'Visível socialmente', s: 'I', desc: 'Precisa aparecer, apresentar e falar em público com frequência.' },
      { w: 'Previsível na rotina', s: 'S', desc: 'Precisa entregar de modo regular, sem grandes oscilações.' },
      { w: 'Acurado(a)', s: 'C', desc: 'Precisa acertar na primeira tentativa com margem mínima de erro.' },
    ],
  },
  {
    id: 'adp7',
    words: [
      { w: 'Proativo(a) com urgência', s: 'D', desc: 'Age antes de pedirem quando vê algo parado ou atrasado.' },
      { w: 'Motivador(a) do clima', s: 'I', desc: 'Mantém a energia do time elevada diante de desafios.' },
      { w: 'Tolerante', s: 'S', desc: 'Lida com diferentes jeitos e ritmos sem perder a paciência.' },
      { w: 'Racional na análise', s: 'C', desc: 'Toma decisões técnicas friamente, apoiado em indicadores.' },
    ],
  },
  {
    id: 'adp8',
    words: [
      { w: 'Rápido(a) sob pressão', s: 'D', desc: 'Entrega e decide mesmo com pouco tempo disponível.' },
      { w: 'Negociador(a) afável', s: 'I', desc: 'Consegue adesão criando proximidade e boa vontade.' },
      { w: 'Protetor(a) do ritmo', s: 'S', desc: 'Evita sobrecarga súbita organizando cadência sustentável.' },
      { w: 'Planejador(a) técnico(a)', s: 'C', desc: 'Desenha cronogramas, listas e critérios antes de agir.' },
    ],
  },
  {
    id: 'adp9',
    words: [
      { w: 'Tomador(a) de decisão', s: 'D', desc: 'Assume a palavra final quando o grupo fica indeciso.' },
      { w: 'Apresentador(a)', s: 'I', desc: 'Comunica projetos de modo leve, visual e envolvente.' },
      { w: 'Integrador(a)', s: 'S', desc: 'Faz novos membros se sentirem parte da equipe rápido.' },
      { w: 'Auditor(a)', s: 'C', desc: 'Identifica lacunas, incoerências e riscos no processo.' },
    ],
  },
  {
    id: 'adp10',
    words: [
      { w: 'Autônomo(a)', s: 'D', desc: 'Trabalha bem com pouca supervisão e responde pelo resultado.' },
      { w: 'Relacional', s: 'I', desc: 'Depende de boas parcerias e conversas para fluir no cargo.' },
      { w: 'Fiel aos combinados', s: 'S', desc: 'Mantém consistência e apoio à liderança estabelecida.' },
      { w: 'Formal', s: 'C', desc: 'Mantém postura séria, objetiva e profissional nas trocas.' },
    ],
  },
  {
    id: 'adp11',
    words: [
      { w: 'Pressionado(a) por prazo', s: 'D', desc: 'Acelera o passo e encurta etapas para cumprir a data.' },
      { w: 'Improvisador(a) criativo(a)', s: 'I', desc: 'Busca saídas criativas no momento em que o plano muda.' },
      { w: 'Cuidadoso(a) com o clima', s: 'S', desc: 'Evita gerar desconforto emocional mesmo ao cobrar.' },
      { w: 'Cauteloso(a) com riscos', s: 'C', desc: 'Trava o avanço até conferir se há falhas escondidas.' },
    ],
  },
  {
    id: 'adp12',
    words: [
      { w: 'Empreendedor(a)', s: 'D', desc: 'Testa oportunidades e busca impacto direto no negócio.' },
      { w: 'Influenciador(a)', s: 'I', desc: 'Usa rede de contatos e credibilidade para abrir portas.' },
      { w: 'Apoio operacional', s: 'S', desc: 'Sustenta tarefas essenciais para tudo seguir funcionando.' },
      { w: 'Documentador(a)', s: 'C', desc: 'Registra decisões, regras e histórico com clareza.' },
    ],
  },
  {
    id: 'adp13',
    words: [
      { w: 'Enérgico(a)', s: 'D', desc: 'Imprime intensidade e ritmo forte na rotina diária.' },
      { w: 'Simpático(a)', s: 'I', desc: 'Recebe clientes e colegas com sorriso e cordialidade.' },
      { w: 'Metodicamente calmo(a)', s: 'S', desc: 'Executa passo a passo sem demonstrar nervosismo.' },
      { w: 'Meticuloso(a)', s: 'C', desc: 'Checa cada detalhe antes de liberar para terceiros.' },
    ],
  },
  {
    id: 'adp14',
    words: [
      { w: 'Conquistador(a)', s: 'D', desc: 'Foca em vencer concorrência e fechar resultados concretos.' },
      { w: 'Facilitador(a) social', s: 'I', desc: 'Cria pontes e reduz barreiras entre departamentos.' },
      { w: 'Guardião(ã) da rotina', s: 'S', desc: 'Preserva práticas que já dão certo e evitam atrito.' },
      { w: 'Crítico(a) construtivo(a)', s: 'C', desc: 'Aponta falhas objetivas para elevar o nível do trabalho.' },
    ],
  },
  {
    id: 'adp15',
    words: [
      { w: 'Eficiente', s: 'D', desc: 'Busca o maior impacto com o menor gasto de tempo.' },
      { w: 'Empático(a) no diálogo', s: 'I', desc: 'Sintoniza facilmente o tom emocional da conversa.' },
      { w: 'Leal à equipe', s: 'S', desc: 'Prioriza o coletivo e protege colegas de pressões injustas.' },
      { w: 'Científico(a)', s: 'C', desc: 'Testa hipóteses e exige evidência antes de padronizar.' },
    ],
  },
  {
    id: 'adp16',
    words: [
      { w: 'Focado(a) em performance', s: 'D', desc: 'Acompanha números e age rápido quando o resultado cai.' },
      { w: 'Inspiração pública', s: 'I', desc: 'Conduz dinâmicas, treinamentos ou reuniões energizantes.' },
      { w: 'Constância diária', s: 'S', desc: 'Mantém qualidade parecida de segunda a sexta-feira.' },
      { w: 'Excelência técnica', s: 'C', desc: 'Aprimora detalhes para ser referência de confiabilidade.' },
    ],
  },
  {
    id: 'adp17',
    words: [
      { w: 'Destemido(a) em crises', s: 'D', desc: 'Assume a linha de frente quando algo urgente dá errado.' },
      { w: 'Persuasão consultiva', s: 'I', desc: 'Orienta escolhas mostrando benefícios e visão positiva.' },
      { w: 'Ponderado(a)', s: 'S', desc: 'Avalia o impacto humano antes de mexer no combinado.' },
      { w: 'Preventivo(a)', s: 'C', desc: 'Antecipa cenários de erro e monta travas de segurança.' },
    ],
  },
  {
    id: 'adp18',
    words: [
      { w: 'Direcionador(a)', s: 'D', desc: 'Define prioridades claras e delega com objetividade.' },
      { w: 'Celebrador(a)', s: 'I', desc: 'Reconhece conquistas e valoriza publicamente o time.' },
      { w: 'Equilibrado(a)', s: 'S', desc: 'Evita extremos emocionais e mantém estabilidade geral.' },
      { w: 'Padronizador(a)', s: 'C', desc: 'Cria checklists, fluxos e guias para o time seguir.' },
    ],
  },
  {
    id: 'adp19',
    words: [
      { w: 'Tenaz na entrega', s: 'D', desc: 'Insiste até fechar pendências difíceis e atrasadas.' },
      { w: 'Descontraído(a)', s: 'I', desc: 'Alivia a pressão usando naturalidade e bom humor.' },
      { w: 'Conselheiro(a)', s: 'S', desc: 'Acolhe desabafos e oferece apoio sereno aos colegas.' },
      { w: 'Objetivo(a) em reuniões', s: 'C', desc: 'Mantém a conversa presa à pauta e aos fatos concretos.' },
    ],
  },
  {
    id: 'adp20',
    words: [
      { w: 'Senso de dono', s: 'D', desc: 'Age como responsável final pelo sucesso da entrega.' },
      { w: 'Ativo(a) em networking', s: 'I', desc: 'Mantém contato frequente com clientes e parceiros.' },
      { w: 'Organizador(a) de apoio', s: 'S', desc: 'Assegura que ninguém fique sobrecarregado ou perdido.' },
      { w: 'Discreto(a) e focado(a)', s: 'C', desc: 'Prefere trabalhar concentrado, sem interrupções constantes.' },
    ],
  },
  {
    id: 'adp21',
    words: [
      { w: 'Ríspido(a) se atrasar', s: 'D', desc: 'Fica duro e impaciente quando o ritmo não acompanha.' },
      { w: 'Fácil de distrair', s: 'I', desc: 'Muda rápido de assunto quando surgem novas conversas.' },
      { w: 'Evita conflito', s: 'S', desc: 'Adia conversas difíceis para não estragar o ambiente.' },
      { w: 'Lento(a) para fechar', s: 'C', desc: 'Prolonga a revisão para ter 100% de certeza antes de agir.' },
    ],
  },
  {
    id: 'adp22',
    words: [
      { w: 'Iniciador(a)', s: 'D', desc: 'Começa rápido projetos novos sem esperar tudo pronto.' },
      { w: 'Contador(a) de histórias', s: 'I', desc: 'Explica ideias por exemplos vivos e casos práticos.' },
      { w: 'Fiel à cultura', s: 'S', desc: 'Respeita valores, rituais e modo tradicional da empresa.' },
      { w: 'Especialista em normas', s: 'C', desc: 'Aplica diretrizes e requisitos técnicos com rigor.' },
    ],
  },
  {
    id: 'adp23',
    words: [
      { w: 'Concorrencial', s: 'D', desc: 'Sente-se desafiado a superar metas de outros times.' },
      { w: 'Perspicaz com pessoas', s: 'I', desc: 'Percebe rápido o ânimo e o interesse de quem está ouvindo.' },
      { w: 'Harmônico(a)', s: 'S', desc: 'Contribui para decisões tranquilas e relações duradouras.' },
      { w: 'Exigente na revisão', s: 'C', desc: 'Não aprova trabalho com falhas mesmo sob pressa.' },
    ],
  },
  {
    id: 'adp24',
    words: [
      { w: 'Movido(a) a desafio', s: 'D', desc: 'Cresce quando recebe metas ousadas e alta responsabilidade.' },
      { w: 'Movido(a) a pessoas', s: 'I', desc: 'Cresce quando troca ideias e atua em equipe vibrante.' },
      { w: 'Movido(a) a segurança', s: 'S', desc: 'Cresce quando tem clareza, apoio e previsibilidade.' },
      { w: 'Movido(a) a precisão', s: 'C', desc: 'Cresce quando tem tempo e dados para fazer bem-feito.' },
    ],
  },
];

export interface DiscPressureTemplate {
  underPressureTitle: string;
  underPressureSummary: string;
  underPressureBehaviors: string[];
  blindSpots: Array<{
    title: string;
    risk: string;
    antidote: string;
  }>;
}

/**
 * Conteúdo estruturado de Sob Pressão e Pontos Cegos por fator dominante
 * (inspirado na clareza prática de jj-hoegh/disc-assessment-tool — watchouts & blind spots).
 */
export const DISC_PRESSURE_TEMPLATES: Record<DiscStyle, DiscPressureTemplate> = {
  D: {
    underPressureTitle: 'Aceleração e controle excessivo sob pressão',
    underPressureSummary:
      'Quando o prazo aperta ou o resultado parece ameaçado, o perfil Dominante tende a acelerar ainda mais, encurtar o diálogo e assumir o controle diretamente.',
    underPressureBehaviors: [
      'Tom de comunicação mais curto, direto ou impaciente com o ritmo dos outros.',
      'Centralização de decisões em vez de delegar e ouvir contrapontos técnicos.',
      'Foco tão forte na meta imediata que impactos humanos ou detalhes ficam para depois.',
    ],
    blindSpots: [
      {
        title: 'Impacto do tom direto na equipe',
        risk: 'A franqueza rápida pode soar como dureza ou falta de escuta, fechando o diálogo com colegas mais cautelosos.',
        antidote: 'Antes de fechar uma decisão crítica, faça uma pausa curta e pergunte: "O que vocês estão vendo que eu ainda não considerei?"',
      },
      {
        title: 'Pressa acima da validação de detalhes',
        risk: 'Agir com baixa checagem gera retrabalho quando o cenário é complexo ou regulado.',
        antidote: 'Combine um ponto rápido de revisão com alguém de perfil mais analítico (C) antes de executar.',
      },
      {
        title: 'Impaciência com o tempo de adaptação alheio',
        risk: 'Mudanças impostas rápido demais podem gerar resistência silenciosa e queda de engajamento.',
        antidote: 'Explique brevemente o porquê da prioridade e dê clareza sobre o primeiro passo esperado.',
      },
    ],
  },
  I: {
    underPressureTitle: 'Dispersão e excesso de improviso sob pressão',
    underPressureSummary:
      'Sob forte tensão ou falta de reconhecimento, o perfil Influente tende a falar mais, tentar resolver no carisma e perder organização no acompanhamento das entregas.',
    underPressureBehaviors: [
      'Dificuldade para priorizar e dizer "não", acumulando frentes abertas ao mesmo tempo.',
      'Tendência a suavizar ou adiar conversas desconfortáveis para preservar o clima.',
      'Decisões guiadas pelo otimismo ou pela emoção do momento, sem checar prazos reais.',
    ],
    blindSpots: [
      {
        title: 'Acompanhamento de detalhes e combinados',
        risk: 'A empolgação inicial pode superar o planejamento, deixando prazos ou etapas finais sem fechamento.',
        antidote: 'Registre toda promessa feita em conversa com responsável e data clara logo após a reunião.',
      },
      {
        title: 'Evitar atritos necessários',
        risk: 'Adiar feedbacks difíceis prolonga problemas de desempenho e desgasta a confiança do grupo.',
        antidote: 'Prepare 2 fatos objetivos e vá direto ao ponto com empatia, sem rodeios.',
      },
      {
        title: 'Superestimar velocidade com otimismo',
        risk: 'Comprometer-se com entregas grandes demais gera desgaste quando o prazo aperta.',
        antidote: 'Peça uma checagem rápida de escopo ou dados antes de dizer "sim" a novas demandas.',
      },
    ],
  },
  S: {
    underPressureTitle: 'Retração e acúmulo silencioso sob pressão',
    underPressureSummary:
      'Em cenários de conflito aberto ou mudanças bruscas, o perfil Estável tende a absorver a tensão em silêncio, evitar confronto e demorar mais para se posicionar.',
    underPressureBehaviors: [
      'Concordância aparente para manter a paz, mesmo discordando internamente da direção.',
      'Queda de iniciativa ou fechamento quando há cobrança agressiva ou muita instabilidade.',
      'Postergação de decisões difíceis esperando mais segurança antes de agir.',
    ],
    blindSpots: [
      {
        title: 'Guardar insatisfação até o limite',
        risk: 'Engolir incômodos para proteger a harmonia gera cansaço acumulado e afastamento gradual.',
        antidote: 'Pratique nomear necessidades pequenas cedo ("Prefiro alinhar esse prazo agora para manter a qualidade").',
      },
      {
        title: 'Dificuldade para dizer "não" ou impor limite',
        risk: 'Assumir demandas alheias para ajudar o time sobrecarrega sua rotina e atrasa prioridades próprias.',
        antidote: 'Ao receber novo pedido, responda com transparência sobre o que precisará sair da fila.',
      },
      {
        title: 'Resistência inicial a mudanças rápidas',
        risk: 'Esperar estabilidade total pode fazer perder oportunidades em cenários dinâmicos.',
        antidote: 'Divida a mudança em etapas pequenas e defina um prazo fixo para decidir.',
      },
    ],
  },
  C: {
    underPressureTitle: 'Excesso de análise e rigidez sob pressão',
    underPressureSummary:
      'Quando sente risco de erro ou cobrança por improviso, o perfil Conforme tende a se fechar na análise, aumentar o rigor e atrasar a decisão buscando certeza total.',
    underPressureBehaviors: [
      'Paralisia por excesso de checagem — revisar detalhes menores sem avançar para a entrega.',
      'Comunicação mais fria, crítica ou reservada ao apontar falhas nos processos dos outros.',
      'Desconforto visível diante de metas vagas, mudanças sem critério ou trabalho apressado.',
    ],
    blindSpots: [
      {
        title: 'Perfeccionismo atrasando decisões reversíveis',
        risk: 'Esperar 100% de certeza consome tempo valioso quando 80% já bastaria para testar e ajustar.',
        antidote: 'Defina antes o critério mínimo de "bom o suficiente" para decisões que podem ser corrigidas depois.',
      },
      {
        title: 'Parecer distante ou crítico demais',
        risk: 'Focar direto no que está errado pode soar como falta de reconhecimento para colegas mais relacionais.',
        antidote: 'Reconheça o esforço ou acerto principal antes de apresentar os ajustes técnicos.',
      },
      {
        title: 'Resistência ao improviso produtivo',
        risk: 'Apegar-se demais ao plano original dificulta responder rápido quando o contexto muda.',
        antidote: 'Reserve uma pequena margem de experimentação em projetos novos antes de padronizar tudo.',
      },
    ],
  },
};
