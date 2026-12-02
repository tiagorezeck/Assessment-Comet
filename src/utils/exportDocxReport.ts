import { AuthUser, CompletedTestRecord } from '../types/auth';

interface ExportDocxReportOptions {
  activeUser: AuthUser;
  allTests: CompletedTestRecord[];
  generationDate: string;
}

export function exportDocxReport({
  activeUser,
  allTests,
  generationDate,
}: ExportDocxReportOptions) {
  const cleanName = activeUser.name
    ? activeUser.name.replace(/[^a-zA-Z0-9à-úÀ-Ú_\s-]/g, '').trim().replace(/\s+/g, '_')
    : 'Participante';

  // Filtra os testes completados do participante
  const userTests = allTests.filter(
    (t) =>
      t.participantId === activeUser.id ||
      (activeUser.email && t.participantEmail === activeUser.email) ||
      t.participantName === activeUser.name
  );

  const discTest = userTests.find((t) => t.testType === 'disc' || !t.testType);
  const tempTest = userTests.find((t) => t.testType === 'temperamento' || t.id.includes('temperamento'));
  const bigfiveTest = userTests.find((t) => t.testType === 'bigfive' || t.id.includes('bigfive'));
  const mindsetTest = userTests.find((t) => t.testType === 'mindset' || t.id.includes('mindset'));
  const qeTest = userTests.find((t) => t.testType === 'ie' || t.id.includes('rec_ie_'));

  const scores = discTest?.scores || { D: 50, I: 50, S: 50, C: 50 };

  // Constrói um documento HTML WordML universal compatível com MS Word, Google Docs e Apple Pages
  const wordContent = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset='utf-8'>
  <title>Relatório Integrado COMET - ${activeUser.name || 'Participante'}</title>
  <!--[if gte mso 9]>
  <xml>
   <w:WordDocument>
    <w:View>Print</w:View>
    <w:Zoom>100</w:Zoom>
    <w:DoNotOptimizeForBrowser/>
   </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    @page {
      size: 210mm 297mm;
      margin: 20mm 15mm 20mm 15mm;
    }
    body {
      font-family: 'Calibri', 'Arial', 'Helvetica', sans-serif;
      font-size: 11pt;
      color: #0f172a;
      line-height: 1.5;
      background-color: #ffffff;
    }
    h1 {
      font-size: 20pt;
      color: #f26522;
      margin-bottom: 2pt;
      font-weight: bold;
    }
    .subtitle {
      font-size: 13pt;
      color: #475569;
      margin-bottom: 12pt;
      font-weight: bold;
    }
    h2 {
      font-size: 14pt;
      color: #0b1329;
      border-bottom: 2px solid #f26522;
      padding-bottom: 4pt;
      margin-top: 16pt;
      margin-bottom: 8pt;
      font-weight: bold;
    }
    .info-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 16pt;
      background-color: #f8fafc;
      border: 1px solid #cbd5e1;
    }
    .info-table td {
      padding: 8pt 10pt;
      border: 1px solid #cbd5e1;
      font-size: 10.5pt;
    }
    .info-label {
      font-weight: bold;
      color: #334155;
      width: 30%;
      background-color: #f1f5f9;
    }
    .score-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8pt;
      margin-bottom: 16pt;
    }
    .score-table th {
      background-color: #0f172a;
      color: #ffffff;
      padding: 8pt;
      text-align: left;
      font-size: 10pt;
    }
    .score-table td {
      padding: 8pt;
      border: 1px solid #e2e8f0;
      font-size: 10pt;
    }
    .badge-done {
      color: #15803d;
      font-weight: bold;
    }
    .badge-pending {
      color: #94a3b8;
      font-style: italic;
    }
    .footer-text {
      margin-top: 24pt;
      font-size: 9pt;
      color: #64748b;
      text-align: center;
      border-top: 1px solid #cbd5e1;
      padding-top: 8pt;
    }
  </style>
</head>
<body>
  <h1>INSTITUTO COMET DE DESENVOLVIMENTO HUMANO</h1>
  <div class="subtitle">Relatório Integrado de Assessment Multidimensão</div>

  <table class="info-table">
    <tr>
      <td class="info-label">Pessoa Avaliada:</td>
      <td><strong>${activeUser.name || 'Participante'}</strong></td>
    </tr>
    <tr>
      <td class="info-label">Cargo / Função:</td>
      <td>${activeUser.profissao || 'Desenvolvimento Profissional'}</td>
    </tr>
    <tr>
      <td class="info-label">Organização:</td>
      <td>${activeUser.companyName || 'Assessment COMET'}</td>
    </tr>
    <tr>
      <td class="info-label">Data de Emissão:</td>
      <td>${generationDate}</td>
    </tr>
  </table>

  <h2>1. SÍNTESE DO PERFIL COMPORTAMENTAL DISC</h2>
  <table class="score-table">
    <thead>
      <tr>
        <th>Dimensão DISC</th>
        <th>Pontuação</th>
        <th>Descrição e Foco Comportamental</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Dominância (D)</strong></td>
        <td><strong>${scores.D}%</strong></td>
        <td>Foco em resultados, tomada de decisão e superação de desafios.</td>
      </tr>
      <tr>
        <td><strong>Influência (I)</strong></td>
        <td><strong>${scores.I}%</strong></td>
        <td>Comunicação interpessoal, persuasão e otimismo relacional.</td>
      </tr>
      <tr>
        <td><strong>Estabilidade (S)</strong></td>
        <td><strong>${scores.S}%</strong></td>
        <td>Planejamento, lealdade, ritmo constante e escuta ativa.</td>
      </tr>
      <tr>
        <td><strong>Conformidade (C)</strong></td>
        <td><strong>${scores.C}%</strong></td>
        <td>Rigor técnico, precisão, qualidade e conformidade com regras.</td>
      </tr>
    </tbody>
  </table>

  <h2>2. DIMENSÕES E TESTES ADICIONAIS CONCLUÍDOS</h2>
  <table class="score-table">
    <thead>
      <tr>
        <th>Instrumento de Avaliação</th>
        <th>Status no Sistema</th>
        <th>Diagnóstico Síntese</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>4 Temperamentos Clássicos</strong></td>
        <td class="${tempTest ? 'badge-done' : 'badge-pending'}">${tempTest ? 'Concluído' : 'Não realizado'}</td>
        <td>Análise de tipologia, qualidades radiais e debilidades comportamentais.</td>
      </tr>
      <tr>
        <td><strong>Big Six (OCEAN-H) — Personalidade Completa</strong></td>
        <td class="${bigfiveTest ? 'badge-done' : 'badge-pending'}">${bigfiveTest ? 'Concluído' : 'Não realizado'}</td>
        <td>Seis Grandes Fatores de Personalidade (incluindo Honestidade-Humildade) e 34 sub-facetas científicas.</td>
      </tr>
      <tr>
        <td><strong>Matriz de Mindset Cognitivo</strong></td>
        <td class="${mindsetTest ? 'badge-done' : 'badge-pending'}">${mindsetTest ? 'Concluído' : 'Não realizado'}</td>
        <td>Predisposição para aprendizagem contínua e resiliência a erros.</td>
      </tr>
      <tr>
        <td><strong>Inteligência Emocional (QE)</strong></td>
        <td class="${qeTest ? 'badge-done' : 'badge-pending'}">${qeTest ? 'Concluído' : 'Não realizado'}</td>
        <td>Autorregulação emocional e empatia nas relações de trabalho.</td>
      </tr>
    </tbody>
  </table>

  <h2>3. PLANO DE DESENVOLVIMENTO INDIVIDUAL (PDI) E RECOMENDAÇÕES</h2>
  <ul>
    <li><strong>1. Comunicação e Alinhamento:</strong> Compatibilizar estilo natural com as exigências do cargo e ritmo das entregas.</li>
    <li><strong>2. Gestão de Pontos Cego:</strong> Desenvolver pontos de atenção priorizados identificados no relatório analítico.</li>
    <li><strong>3. Acompanhamento Contínuo:</strong> Revisão trimestral com a liderança e mentor de desenvolvimento humano.</li>
  </ul>

  <div class="footer-text">
    Relatório Oficial emitido pelo Sistema Assessment COMET · Instituto COMET © 2026
  </div>
</body>
</html>`;

  // Dispara o download em formato MIME Word universal
  const blob = new Blob(['\ufeff' + wordContent], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Relatorio_Integrado_COMET_${cleanName}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
