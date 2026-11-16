import { PermaScores, PillarKey } from '../types/perma';

export function calculatePermaScores(answers: Record<string, number>): PermaScores {
  const a = answers['avalue'] ?? 0;
  const b = answers['bvalue'] ?? 0;
  const c = answers['cvalue'] ?? 0;
  const d = answers['dvalue'] ?? 0;

  const e = answers['evalue'] ?? 0;
  const f = answers['fvalue'] ?? 0;
  const g = answers['gvalue'] ?? 0;
  const h = answers['hvalue'] ?? 0;

  const i = answers['ivalue'] ?? 0;
  const j = answers['jvalue'] ?? 0;
  const k = answers['kvalue'] ?? 0;
  const l = answers['lvalue'] ?? 0;

  const m = answers['mvalue'] ?? 0;
  const n = answers['nvalue'] ?? 0;
  const o = answers['ovalue'] ?? 0;
  const p = answers['pvalue'] ?? 0;

  const q = answers['qvalue'] ?? 0;
  const r = answers['rvalue'] ?? 0;
  const s = answers['svalue'] ?? 0;
  const t = answers['tvalue'] ?? 0;

  const pos = (a + b + c + d) / 2;
  const eng = (e + f + g + h) / 2;
  const rel = (i + j + k + l) / 2;
  const mea = (m + n + o + p) / 2;
  const acc = (q + r + s + t) / 2;

  const overall = (pos + eng + rel + mea + acc) / 5;

  let lowestPillar: PillarKey = 'pos';
  if (pos < eng && pos < rel && pos < mea && pos < acc) {
    lowestPillar = 'pos';
  } else if (rel < pos && rel < eng && rel < mea && rel < acc) {
    lowestPillar = 'rel';
  } else if (eng < rel && eng < mea && eng < acc) {
    lowestPillar = 'eng';
  } else if (mea < rel && mea < pos && mea < eng && mea < acc) {
    lowestPillar = 'mea';
  } else if (acc < rel && acc < pos && acc < mea && acc < eng) {
    lowestPillar = 'acc';
  } else {
    const scoresArray: { key: PillarKey; val: number }[] = [
      { key: 'pos', val: pos },
      { key: 'eng', val: eng },
      { key: 'rel', val: rel },
      { key: 'mea', val: mea },
      { key: 'acc', val: acc },
    ];
    scoresArray.sort((x, y) => x.val - y.val);
    lowestPillar = scoresArray[0].key;
  }

  return {
    pos,
    eng,
    rel,
    mea,
    acc,
    overall,
    lowestPillar,
  };
}
