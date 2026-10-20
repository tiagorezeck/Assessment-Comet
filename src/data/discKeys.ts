// ============================================================================
// CHAVES PSICOMÉTRICAS E CALIBRADORES DISC - PADRÃO TALENTO 3D (28 TELAS)
// ============================================================================

export interface DiscKeyItem {
  k1: string;          // Chave do Perfil Natural (Underlying)
  k2: string | null;   // Chave do Perfil Adaptado (Mask)
}

/**
 * Fatores de calibração normativos para [D, I, S, C]
 * 24 Telas originais: CAL_U = [47.46, 34.12, 51.43, 24.05], CAL_M = [41.67, 42.67, 30.00, 35.29]
 * 28 Telas clássicas (escalonamento proporcional 28/24 = 1.1666667):
 */
export const CAL_U_28 = [55.37, 39.81, 60.00, 28.06]; // Perfil Natural (Underlying)
export const CAL_M_28 = [48.62, 49.78, 35.00, 41.17]; // Perfil Adaptado (Mask)

/**
 * As 28 chaves psicométricas de correção por tela
 * k1 = Chave para Perfil Natural | k2 = Chave para Perfil Adaptado
 * Posições das 4 frases: 0, 1, 2, 3 correspondendo a 'D', 'I', 'S', 'C' ou '*' (neutro/nulo)
 */
export const DISC_KEYS_28: DiscKeyItem[] = [
  { k1: "SIC*", k2: "S*CD" }, // 0
  { k1: "ICD*", k2: "ICDS" }, // 1
  { k1: "*DSI", k2: "CD*I" }, // 2
  { k1: "CS*I", k2: "*SDI" }, // 3
  { k1: "*C*S", k2: "ICDS" }, // 4
  { k1: "DSIC", k2: null   }, // 5
  { k1: "*SDI", k2: "C*DI" }, // 6
  { k1: "DI**", k2: "**SC" }, // 7
  { k1: "ISDC", k2: "ISD*" }, // 8
  { k1: "DC*S", k2: "D*IS" }, // 9
  { k1: "IS*D", k2: "ISCD" }, // 10
  { k1: "*DCS", k2: "ID*S" }, // 11
  { k1: "DIS*", k2: "*ISC" }, // 12
  { k1: "CDIS", k2: "C*I*" }, // 13
  { k1: "S*C*", k2: "**CD" }, // 14
  { k1: "I**D", k2: "*SCD" }, // 15
  { k1: "CS*D", k2: "*SID" }, // 16
  { k1: "IS*D", k2: "**CD" }, // 17
  { k1: "CDIS", k2: "*DIS" }, // 18
  { k1: "D*SI", k2: null   }, // 19
  { k1: "S*DC", k2: "ISDC" }, // 20
  { k1: "I*DS", k2: "ICDS" }, // 21
  { k1: "ICD*", k2: "I*DS" }, // 22
  { k1: "DSIC", k2: "DSIC" }, // 23
  { k1: "DCIS", k2: "DCIS" }, // 24
  { k1: "IDSC", k2: "ID*C" }, // 25
  { k1: "*CSD", k2: "IC*D" }, // 26
  { k1: "SDIC", k2: "SDIC" }, // 27
];

const MAP_FACTOR: Record<string, number> = { D: 0, I: 1, S: 2, C: 3, '*': -1 };

/**
 * Converte a string de chave em array de índices [D=0, I=1, S=2, C=3, *= -1]
 */
export function parseKey(k: string | null): number[] {
  if (!k) return [-1, -1, -1, -1];
  return k.split('').map((char) => MAP_FACTOR[char] ?? -1);
}
