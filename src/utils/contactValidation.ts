/**
 * Utilitários centralizados de máscara, validação e links de contato (WhatsApp Web)
 * para todos os cadastros do sistema (Pessoal, Empresas, Profissionais e Candidatos).
 */

export const BR_STATE_UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG',
  'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const;

/** Extrai apenas dígitos numéricos de uma string. */
export function onlyDigits(value?: string | null): string {
  return String(value || '').replace(/\D/g, '');
}

/**
 * Normaliza dígitos de telefone brasileiro removendo DDI 55 excedente
 * quando o valor armazenado tem 12 ou 13 dígitos.
 */
function normalizeBrPhoneDigits(value?: string | null): string {
  let digits = onlyDigits(value);
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) {
    digits = digits.slice(2);
  }
  return digits.slice(0, 11);
}

/**
 * Aplica máscara progressiva de telefone brasileiro:
 * - Até 10 dígitos: (00) 0000-0000
 * - 11 dígitos:     (00) 00000-0000
 */
export function formatPhoneBR(value?: string | null): string {
  const digits = normalizeBrPhoneDigits(value);
  if (!digits) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

/** Valida telefone brasileiro com DDD (10 ou 11 dígitos, DDD entre 11 e 99). */
export function isValidPhoneBR(value?: string | null): boolean {
  const digits = normalizeBrPhoneDigits(value);
  if (digits.length !== 10 && digits.length !== 11) return false;
  const ddd = Number(digits.slice(0, 2));
  if (Number.isNaN(ddd) || ddd < 11 || ddd > 99) return false;
  // Rejeita sequências repetidas como (00) 00000-0000 ou (11) 11111-1111
  if (/^(\d)\1+$/.test(digits)) return false;
  return true;
}

/** Valida e-mail com formato padrão (nome@dominio.extensao, ex: .com, .com.br, .org). */
export function isValidEmail(value?: string | null): boolean {
  const clean = String(value || '').trim().toLowerCase();
  if (!clean) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean);
}

/** Aplica máscara de CPF: 000.000.000-00 */
export function formatCpf(value?: string | null): string {
  const d = onlyDigits(value).slice(0, 11);
  if (!d) return '';
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`;
}

/** Aplica máscara de CNPJ: 00.000.000/0001-00 */
export function formatCnpj(value?: string | null): string {
  const d = onlyDigits(value).slice(0, 14);
  if (!d) return '';
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  if (d.length <= 12) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12, 14)}`;
}

/** Formata automaticamente como CPF (até 11 dígitos) ou CNPJ (12 a 14 dígitos). */
export function formatCpfOrCnpj(value?: string | null): string {
  const d = onlyDigits(value);
  return d.length <= 11 ? formatCpf(d) : formatCnpj(d);
}

/**
 * Formata documento de empresa/profissional:
 * - Se começar com letras (ex: CRP 06/123456, CRM-SP 12345), mantém em maiúsculas.
 * - Caso contrário, formata como CPF ou CNPJ.
 */
export function formatOrgDocument(value?: string | null, allowCouncilCode = false): string {
  const raw = String(value || '');
  if (allowCouncilCode && /^[a-zA-Z]/.test(raw.trim())) {
    return raw.toUpperCase().replace(/[^A-Z0-9/\-\s.]/g, '').slice(0, 24);
  }
  return formatCpfOrCnpj(raw);
}

/** Valida CPF (11 dígitos) ou CNPJ (14 dígitos), incluindo dígitos verificadores básicos. */
export function isValidCpfOrCnpj(value?: string | null): boolean {
  const d = onlyDigits(value);
  if (d.length === 11) {
    if (/^(\d)\1+$/.test(d)) return false;
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += Number(d[i]) * (10 - i);
    let check = (sum * 10) % 11;
    if (check === 10) check = 0;
    if (check !== Number(d[9])) return false;
    sum = 0;
    for (let i = 0; i < 10; i++) sum += Number(d[i]) * (11 - i);
    check = (sum * 10) % 11;
    if (check === 10) check = 0;
    return check === Number(d[10]);
  }
  if (d.length === 14) {
    if (/^(\d)\1+$/.test(d)) return false;
    const calcDigit = (base: string, weights: number[]) => {
      const sum = base.split('').reduce((acc, num, idx) => acc + Number(num) * weights[idx], 0);
      const rem = sum % 11;
      return rem < 2 ? 0 : 11 - rem;
    };
    const d1 = calcDigit(d.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
    if (d1 !== Number(d[12])) return false;
    const d2 = calcDigit(d.slice(0, 13), [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
    return d2 === Number(d[13]);
  }
  return false;
}

/** Valida documento opcional de organização/profissional (CPF, CNPJ ou registro de conselho). */
export function isValidOrgDocument(value?: string | null, allowCouncilCode = false): boolean {
  const clean = String(value || '').trim();
  if (!clean) return true;
  if (allowCouncilCode && /^[A-Za-z]{2,}\s*[\-\sA-Za-z0-9/.]*\d+/.test(clean)) {
    return clean.length >= 4;
  }
  return isValidCpfOrCnpj(clean);
}

/** Normaliza UF para no máximo 2 letras maiúsculas. */
export function normalizeStateUF(value?: string | null): string {
  return String(value || '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 2);
}

/** Valida sigla UF brasileira (vazio é aceito). */
export function isValidStateUF(value?: string | null): boolean {
  const clean = normalizeStateUF(value);
  if (!clean) return true;
  return (BR_STATE_UFS as readonly string[]).includes(clean);
}

/** Valida URL ou @perfil (vazio é aceito). */
export function isValidWebsiteOrSocial(value?: string | null): boolean {
  const clean = String(value || '').trim();
  if (!clean) return true;
  if (clean.startsWith('@')) return /^@[A-Za-z0-9._-]{2,}$/.test(clean);
  return /^(https?:\/\/)?[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+([/?#].*)?$/i.test(clean);
}

/** Normaliza site adicionando https:// quando for domínio sem protocolo. */
export function normalizeWebsiteOrSocial(value?: string | null): string {
  const clean = String(value || '').trim();
  if (!clean) return '';
  if (clean.startsWith('@')) return clean;
  if (/^https?:\/\//i.test(clean)) return clean;
  return `https://${clean}`;
}

/**
 * Converte um telefone brasileiro em dígitos internacionais para o WhatsApp (ex: 5511999999999).
 * Retorna null se o número não tiver dígitos suficientes.
 */
export function toWhatsAppDigits(phone?: string | null): string | null {
  let digits = onlyDigits(phone);
  if (digits.length < 10) return null;
  if (digits.startsWith('0')) digits = digits.slice(1);
  if ((digits.length === 10 || digits.length === 11) && !digits.startsWith('55')) {
    digits = `55${digits}`;
  }
  return digits.length >= 12 ? digits : null;
}

/**
 * Monta link direto para o **WhatsApp Web** para envio de mensagem direta ao contato.
 */
export function buildWhatsAppWebUrl(phone?: string | null, message?: string): string | null {
  const digits = toWhatsAppDigits(phone);
  if (!digits) return null;
  const textParam = message ? `&text=${encodeURIComponent(message)}` : '';
  return `https://web.whatsapp.com/send?phone=${digits}${textParam}`;
}
