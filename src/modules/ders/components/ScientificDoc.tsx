import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ScientificDocProps {
  embedded?: boolean;
  showAllSections?: boolean;
}

export const ScientificDoc: React.FC<ScientificDocProps> = ({
  embedded = false,
  showAllSections = false,
}) => {
  const [activeSection, setActiveSection] = useState<number>(1);

  const sections = [
    { id: 1, title: '1. Conceito & Teoria' },
    { id: 2, title: '2. Propriedades Psicométricas' },
    { id: 3, title: '3. Os 36 Itens & Inversão' },
    { id: 4, title: '4. Lógica de Pontuação' },
    { id: 5, title: '5. Interpretação Normativa' },
    { id: 6, title: '6. Contexto Organizacional' },
  ];

  return (
    <div className={embedded ? 'space-y-6' : 'max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-8'}>
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-xs text-teal-600 dark:text-teal-400 font-mono font-semibold">
          <BookOpen className="w-4 h-4" />
          <span>Referência Acadêmica de Psicometria Clínica</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          DERS-36: Manual de Referência e Validação
        </h2>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Difficulties in Emotion Regulation Scale (versão completa original de 36 itens). Gratz, K.
          L., &amp; Roemer, L. (2004), <em>Journal of Psychopathology and Behavioral Assessment</em>,
          26(1), 41–54.
        </p>

        {!showAllSections && (
          <div className="flex overflow-x-auto gap-2 border-t border-slate-100 dark:border-slate-800 pt-4 scrollbar-none">
            {sections.map((sec) => (
              <button
                type="button"
                key={sec.id}
                onClick={() => setActiveSection(sec.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeSection === sec.id
                    ? 'bg-teal-500 text-slate-950 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {sec.title}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-slate-800 dark:text-slate-200 text-sm leading-relaxed">
        {(showAllSections || activeSection === 1) && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white border-b pb-2 border-slate-100 dark:border-slate-800">
              1. Conceito e teoria: o que o teste realmente mede
            </h3>
            <p>
              Na teoria de Gratz e Roemer (2004), modelo no qual o DERS-36 se baseia, a regulação
              emocional é a capacidade de perceber, entender e ajustar suas reações emocionais para
              seguir com seus objetivos, e não a ausência de emoções difíceis. O modelo parte da
              ideia de que todas as emoções têm utilidade; o que o teste avalia são as dificuldades
              práticas para lidar com elas nos momentos tensos.
            </p>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-2 text-xs">
              <span className="font-bold text-slate-900 dark:text-white block">
                Três Pontos Essenciais do Modelo:
              </span>
              <ol className="list-decimal pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
                <li>
                  <strong>Mede dificuldade, não competência:</strong> É uma escala de déficit.
                  Quanto maior a pontuação, maior a dificuldade de regulação. Ela não substitui
                  testes de inteligência emocional positiva, complementando-os.
                </li>
                <li>
                  <strong>Instrumento de base clínica e comunitária:</strong> Foi desenvolvido e
                  validado em amostras clínicas e não clínicas para identificar padrões específicos
                  de desregulação.
                </li>
                <li>
                  <strong>Dimensional, não diagnóstico:</strong> Não existe um ponto de corte
                  diagnóstico único; a leitura é normativa e fatorial.
                </li>
              </ol>
            </div>

            <h4 className="font-bold text-slate-900 dark:text-white pt-2">
              As 6 Dimensões do DERS-36 Completo:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-teal-600 dark:text-teal-400 block">
                  Consciência Emocional (Awareness)
                </span>
                Tendência a prestar atenção, reconhecer e validar os próprios estados emocionais.
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-teal-600 dark:text-teal-400 block">
                  Clareza Emocional (Clarity)
                </span>
                Capacidade de compreender e nomear exatamente o que se está sentindo.
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-teal-600 dark:text-teal-400 block">
                  Engajamento em Metas (Goals)
                </span>
                Dificuldade em manter concentração e condutas direcionadas a objetivos quando em
                sofrimento.
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-teal-600 dark:text-teal-400 block">
                  Controle de Impulsos (Impulse)
                </span>
                Dificuldade em controlar comportamentos impulsivos sob forte estresse emocional.
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-teal-600 dark:text-teal-400 block">
                  Acesso a Estratégias (Strategies)
                </span>
                Crença de que pouco pode ser feito para regular eficazmente as emoções após ficar
                chateado(a).
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-teal-600 dark:text-teal-400 block">
                  Não Aceitação Emocional (Non-acceptance)
                </span>
                Reações negativas secundárias (vergonha, culpa, irritação consigo) ao próprio
                sofrimento.
              </div>
            </div>
          </div>
        )}

        {(showAllSections || activeSection === 2) && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white border-b pb-2 border-slate-100 dark:border-slate-800">
              2. Propriedades psicométricas
            </h3>
            <ul className="list-disc pl-5 space-y-2 text-xs">
              <li>
                <strong>Confiabilidade:</strong> Elevada consistência interna (alfa de Cronbach
                global &gt; 0,93 e subescalas &gt; 0,80) e forte estabilidade teste-reteste.
              </li>
              <li>
                <strong>Validade de Construto:</strong> Estrutura de 6 fatores amplamente replicada
                internacionalmente e adaptada para o contexto brasileiro, com alto poder
                discriminativo entre perfis de alta e baixa vulnerabilidade regulatória.
              </li>
              <li>
                <strong>Correlatos Empíricos de Pontuações Elevadas:</strong>
                <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg mt-1 text-rose-900 dark:text-rose-200">
                  Pontuações altas correlacionam-se diretamente com inflexibilidade psicológica,
                  sensibilidade à ansiedade, reatividade impulsiva, esgotamento emocional e menor
                  uso de estratégias adaptativas de regulação.
                </div>
              </li>
              <li>
                <strong>O que a literatura NÃO estabelece:</strong> Ligação direta como ferramenta
                preditiva de produtividade técnica ou filtro eliminatório de seleção.
              </li>
            </ul>
          </div>
        )}

        {(showAllSections || activeSection === 3) && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white border-b pb-2 border-slate-100 dark:border-slate-800">
              3. Os 36 itens, escala de resposta e regra de inversão
            </h3>
            <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-mono space-y-1">
              <span className="font-bold text-slate-900 dark:text-white block">
                Escala de Resposta Likert de 1 a 5:
              </span>
              <div>1 = Quase nunca (0–10%)</div>
              <div>2 = Às vezes (11–35%)</div>
              <div>3 = Aproximadamente metade das vezes (36–65%)</div>
              <div>4 = Na maioria das vezes (66–90%)</div>
              <div>5 = Quase sempre (91–100%)</div>
            </div>

            <div className="space-y-2 text-xs pt-2">
              <span className="font-bold text-slate-900 dark:text-white block">
                Regra de Inversão de Pontuação (11 Itens Invertidos):
              </span>
              <p className="text-slate-600 dark:text-slate-300">
                No DERS-36 completo, <strong>12 itens são formulados de forma positiva</strong>{' '}
                (itens 1, 2, 4, 6, 7, 8, 10, 17, 20, 22, 24 e 34, ajustados automaticamente pela
                fórmula <code className="font-mono">6 - resposta</code>). Assim, respostas altas em
                clareza ou atenção positiva resultam em pontuação menor de dificuldade.
              </p>
            </div>
          </div>
        )}

        {(showAllSections || activeSection === 4) && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white border-b pb-2 border-slate-100 dark:border-slate-800">
              4. Lógica de pontuação e faixas por subescala
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800">
                    <th className="p-2 font-bold">Subescala</th>
                    <th className="p-2 font-bold">Itens</th>
                    <th className="p-2 font-bold">Mínimo</th>
                    <th className="p-2 font-bold">Máximo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                  <tr>
                    <td className="p-2 font-sans font-medium">Consciência Emocional</td>
                    <td className="p-2">2, 6, 8, 10, 17, 34</td>
                    <td className="p-2">6</td>
                    <td className="p-2">30</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-sans font-medium">Clareza Emocional</td>
                    <td className="p-2">1, 4, 5, 7, 9, 25</td>
                    <td className="p-2">6</td>
                    <td className="p-2">30</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-sans font-medium">Engajamento em Metas</td>
                    <td className="p-2">13, 18, 20, 26, 33</td>
                    <td className="p-2">5</td>
                    <td className="p-2">25</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-sans font-medium">Controle de Impulsos</td>
                    <td className="p-2">3, 14, 19, 24, 27, 32</td>
                    <td className="p-2">6</td>
                    <td className="p-2">30</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-sans font-medium">Acesso a Estratégias</td>
                    <td className="p-2">15, 16, 22, 28, 30, 31, 35, 36</td>
                    <td className="p-2">8</td>
                    <td className="p-2">40</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-sans font-medium">Não Aceitação Emocional</td>
                    <td className="p-2">11, 12, 21, 23, 29</td>
                    <td className="p-2">5</td>
                    <td className="p-2">25</td>
                  </tr>
                  <tr className="bg-teal-50/50 dark:bg-teal-950/40 font-bold">
                    <td className="p-2 font-sans">TOTAL DERS-36</td>
                    <td className="p-2">Todos os 36 itens</td>
                    <td className="p-2">36</td>
                    <td className="p-2">180</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-lg text-xs text-amber-900 dark:text-amber-200">
              <strong>Importante:</strong> A pontuação total varia de 36 a 180. Barras e percentuais
              são calculados estritamente dentro dos limites mínimos e máximos reais de cada escala.
            </div>
          </div>
        )}

        {(showAllSections || activeSection === 5) && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white border-b pb-2 border-slate-100 dark:border-slate-800">
              5. Interpretação dimensional e referências da literatura
            </h3>
            <p className="text-xs">
              O DERS-36 é dimensional. A leitura compara sua pontuação com médias de referência
              reportadas no estudo original (Gratz &amp; Roemer, 2004 — amostra norte-americana,
              <strong> sem tabela normativa brasileira validada</strong>), servindo apenas para
              autoconhecimento e desenvolvimento pessoal.
            </p>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-2 text-xs">
              <span className="font-bold text-slate-900 dark:text-white block">
                Pontos de Referência da Literatura (amostra EUA, Gratz &amp; Roemer, 2004):
              </span>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Adultos não clínicos (amostra comunitária EUA):</strong> Média aproximada de
                  ~78,0 pontos (DP ~18,5).
                </li>
                <li>
                  <strong>Amostras clínicas EUA:</strong> Média aproximada de ~118,5 pontos (DP ~24,2).
                </li>
              </ul>
            </div>
          </div>
        )}

        {(showAllSections || activeSection === 6) && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white border-b pb-2 border-slate-100 dark:border-slate-800">
              6. Contexto de recrutamento e conformidade jurídica
            </h3>
            <p className="text-xs leading-relaxed">
              O uso do DERS-36 como filtro oculto de seleção em processos seletivos deve ser evitado.
              Por se tratar de uma escala de vulnerabilidade emocional e saúde psicológica, seu
              propósito adequado no ambiente organizacional é voluntário, voltado ao desenvolvimento
              humano, bem-estar e autoconhecimento do colaborador (LGPD e GDPR).
            </p>
          </div>
        )}

        <div className="p-4 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-1">
          <span className="font-bold text-slate-900 dark:text-white block">Fonte Primária:</span>
          <p className="text-slate-600 dark:text-slate-300">
            Gratz, K. L., &amp; Roemer, L. (2004). Multidimensional Assessment of Emotion
            Regulation and Dysregulation: Development, Factor Structure, and Initial Validation of
            the Difficulties in Emotion Regulation Scale.{' '}
            <em>Journal of Psychopathology and Behavioral Assessment</em>, 26(1), 41–54.
          </p>
        </div>
      </div>
    </div>
  );
};
