/**
 * Divide rótulos SVG com 2 ou mais palavras em até 2 linhas equilibradas
 * para evitar cortes laterais em gráficos radar em notebooks, tablets e mobile.
 */
export function splitSvgLabelLines(label: string, maxCharsSingleLine = 12): string[] {
  const clean = label.trim().replace(/\s+/g, ' ');
  if (!clean) return [''];

  const words = clean.split(' ');
  if (words.length <= 1) return [clean];

  // Mantém expressões muito curtas em 1 linha somente se couberem com folga
  if (clean.length <= maxCharsSingleLine && words.length === 2) {
    return [clean];
  }

  if (words.length === 2) {
    return [words[0], words[1]];
  }

  // Para 3+ palavras, escolhe o ponto de quebra que minimiza a diferença entre as duas linhas
  let bestSplit = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const line1 = words.slice(0, i).join(' ');
    const line2 = words.slice(i).join(' ');
    const diff = Math.abs(line1.length - line2.length);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i;
    }
  }

  return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
}

/**
 * Quebra sempre que houver 2 ou mais palavras (útil para eixos laterais estreitos).
 */
export function wrapMultiWordSvgLabel(label: string): string[] {
  return splitSvgLabelLines(label, 0);
}
