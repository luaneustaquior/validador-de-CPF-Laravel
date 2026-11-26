/**
 * Utilitários para Validação, Formatação e Geração de CPF
 * Baseado no algoritmo oficial Módulo 11 da Receita Federal do Brasil
 */

export interface StepCalculation {
  digit: number;
  weight: number;
  product: number;
}

export interface CheckDigitDetail {
  steps: StepCalculation[];
  sum: number;
  remainder: number;
  calculatedDigit: number;
  expectedDigit: number | null;
  isValid: boolean;
}

export interface FiscalRegionInfo {
  code: number;
  states: string[];
  description: string;
}

export interface CpfValidationResult {
  raw: string;
  cleaned: string;
  formatted: string;
  length: number;
  isComplete: boolean;
  isRepeatedSequence: boolean;
  isValid: boolean;
  status: 'valid' | 'invalid' | 'incomplete';
  errorMessage?: string;
  fiscalRegion?: FiscalRegionInfo;
  firstDigitCheck?: CheckDigitDetail;
  secondDigitCheck?: CheckDigitDetail;
}

export const FISCAL_REGIONS: Record<number, FiscalRegionInfo> = {
  1: {
    code: 1,
    states: ['DF', 'GO', 'MT', 'MS', 'TO'],
    description: 'Distrito Federal, Goiás, Mato Grosso, Mato Grosso do Sul e Tocantins',
  },
  2: {
    code: 2,
    states: ['AC', 'AP', 'AM', 'PA', 'RO', 'RR'],
    description: 'Acre, Amapá, Amazonas, Pará, Rondônia e Roraima',
  },
  3: {
    code: 3,
    states: ['CE', 'MA', 'PI'],
    description: 'Ceará, Maranhão e Piauí',
  },
  4: {
    code: 4,
    states: ['AL', 'PB', 'PE', 'RN'],
    description: 'Alagoas, Paraíba, Pernambuco e Rio Grande do Norte',
  },
  5: {
    code: 5,
    states: ['BA', 'SE'],
    description: 'Bahia e Sergipe',
  },
  6: {
    code: 6,
    states: ['MG'],
    description: 'Minas Gerais',
  },
  7: {
    code: 7,
    states: ['ES', 'RJ'],
    description: 'Espírito Santo e Rio de Janeiro',
  },
  8: {
    code: 8,
    states: ['SP'],
    description: 'São Paulo',
  },
  9: {
    code: 9,
    states: ['PR', 'SC'],
    description: 'Paraná e Santa Catarina',
  },
  0: {
    code: 0,
    states: ['RS'],
    description: 'Rio Grande do Sul',
  },
};

/**
 * Remove qualquer caractere que não seja número
 */
export function cleanCpf(value: string): string {
  return value.replace(/\D/g, '').slice(0, 11);
}

/**
 * Formata um CPF no padrão 000.000.000-00
 */
export function formatCpf(value: string): string {
  const digits = cleanCpf(value);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
}

/**
 * Verifica se todos os dígitos informados são iguais (ex: 111.111.111-11)
 */
export function isRepeatedDigits(digits: string): boolean {
  if (digits.length < 2) return false;
  return digits.split('').every((char) => char === digits[0]);
}

/**
 * Realiza o cálculo do primeiro dígito verificador (DV1)
 */
export function calculateFirstCheckDigit(first9: string, expectedDigit?: number): CheckDigitDetail {
  const steps: StepCalculation[] = [];
  let sum = 0;

  for (let i = 0; i < 9; i++) {
    const digit = parseInt(first9[i] || '0', 10);
    const weight = 10 - i;
    const product = digit * weight;
    steps.push({ digit, weight, product });
    sum += product;
  }

  const remainder = sum % 11;
  const calculatedDigit = remainder < 2 ? 0 : 11 - remainder;

  return {
    steps,
    sum,
    remainder,
    calculatedDigit,
    expectedDigit: expectedDigit !== undefined ? expectedDigit : null,
    isValid: expectedDigit !== undefined ? calculatedDigit === expectedDigit : false,
  };
}

/**
 * Realiza o cálculo do segundo dígito verificador (DV2)
 */
export function calculateSecondCheckDigit(first10: string, expectedDigit?: number): CheckDigitDetail {
  const steps: StepCalculation[] = [];
  let sum = 0;

  for (let i = 0; i < 10; i++) {
    const digit = parseInt(first10[i] || '0', 10);
    const weight = 11 - i;
    const product = digit * weight;
    steps.push({ digit, weight, product });
    sum += product;
  }

  const remainder = sum % 11;
  const calculatedDigit = remainder < 2 ? 0 : 11 - remainder;

  return {
    steps,
    sum,
    remainder,
    calculatedDigit,
    expectedDigit: expectedDigit !== undefined ? expectedDigit : null,
    isValid: expectedDigit !== undefined ? calculatedDigit === expectedDigit : false,
  };
}

/**
 * Validação completa com diagnósticos detalhados
 */
export function validateCpf(rawInput: string): CpfValidationResult {
  const cleaned = cleanCpf(rawInput);
  const formatted = formatCpf(cleaned);
  const length = cleaned.length;

  if (length === 0) {
    return {
      raw: rawInput,
      cleaned: '',
      formatted: '',
      length: 0,
      isComplete: false,
      isRepeatedSequence: false,
      isValid: false,
      status: 'incomplete',
      errorMessage: 'Digite os 11 dígitos do CPF.',
    };
  }

  const isRepeated = length === 11 && isRepeatedDigits(cleaned);

  // Região fiscal (determinado pelo 9º dígito)
  let fiscalRegion: FiscalRegionInfo | undefined;
  if (length >= 9) {
    const regionDigit = parseInt(cleaned[8], 10);
    fiscalRegion = FISCAL_REGIONS[regionDigit];
  }

  // Cálculos parciais ou completos
  let firstDigitCheck: CheckDigitDetail | undefined;
  let secondDigitCheck: CheckDigitDetail | undefined;

  if (length >= 9) {
    const expectedDv1 = length >= 10 ? parseInt(cleaned[9], 10) : undefined;
    firstDigitCheck = calculateFirstCheckDigit(cleaned.slice(0, 9), expectedDv1);
  }

  if (length >= 10 && firstDigitCheck) {
    const first10 = cleaned.slice(0, 9) + (length >= 10 ? cleaned[9] : firstDigitCheck.calculatedDigit);
    const expectedDv2 = length === 11 ? parseInt(cleaned[10], 10) : undefined;
    secondDigitCheck = calculateSecondCheckDigit(first10, expectedDv2);
  }

  if (length < 11) {
    return {
      raw: rawInput,
      cleaned,
      formatted,
      length,
      isComplete: false,
      isRepeatedSequence: false,
      isValid: false,
      status: 'incomplete',
      errorMessage: `Faltam ${11 - length} dígito(s) para completar o CPF.`,
      fiscalRegion,
      firstDigitCheck,
      secondDigitCheck,
    };
  }

  if (isRepeated) {
    return {
      raw: rawInput,
      cleaned,
      formatted,
      length: 11,
      isComplete: true,
      isRepeatedSequence: true,
      isValid: false,
      status: 'invalid',
      errorMessage: 'Dígitos repetidos não são aceitos pela Receita Federal (ex: 111.111.111-11).',
      fiscalRegion,
      firstDigitCheck,
      secondDigitCheck,
    };
  }

  const dv1Valid = firstDigitCheck?.isValid ?? false;
  const dv2Valid = secondDigitCheck?.isValid ?? false;

  if (!dv1Valid) {
    return {
      raw: rawInput,
      cleaned,
      formatted,
      length: 11,
      isComplete: true,
      isRepeatedSequence: false,
      isValid: false,
      status: 'invalid',
      errorMessage: `O 1º dígito verificador é inválido (esperado: ${firstDigitCheck?.calculatedDigit}, informado: ${cleaned[9]}).`,
      fiscalRegion,
      firstDigitCheck,
      secondDigitCheck,
    };
  }

  if (!dv2Valid) {
    return {
      raw: rawInput,
      cleaned,
      formatted,
      length: 11,
      isComplete: true,
      isRepeatedSequence: false,
      isValid: false,
      status: 'invalid',
      errorMessage: `O 2º dígito verificador é inválido (esperado: ${secondDigitCheck?.calculatedDigit}, informado: ${cleaned[10]}).`,
      fiscalRegion,
      firstDigitCheck,
      secondDigitCheck,
    };
  }

  return {
    raw: rawInput,
    cleaned,
    formatted,
    length: 11,
    isComplete: true,
    isRepeatedSequence: false,
    isValid: true,
    status: 'valid',
    fiscalRegion,
    firstDigitCheck,
    secondDigitCheck,
  };
}

/**
 * Gera um CPF válido matematicamente, podendo especificar o dígito da região fiscal (0 a 9)
 */
export function generateValidCpf(regionDigit?: number): string {
  let digits: number[] = [];

  // Gera os primeiros 8 dígitos aleatórios
  for (let i = 0; i < 8; i++) {
    digits.push(Math.floor(Math.random() * 10));
  }

  // 9º dígito: Região fiscal (especificada ou aleatória)
  const ninth = regionDigit !== undefined && regionDigit >= 0 && regionDigit <= 9
    ? regionDigit
    : Math.floor(Math.random() * 10);
  digits.push(ninth);

  // Evita gerar sequências repetidas nos 9 primeiros dígitos
  if (digits.every((d) => d === digits[0])) {
    digits[0] = (digits[0] + 1) % 10;
  }

  const nineStr = digits.join('');
  const dv1 = calculateFirstCheckDigit(nineStr).calculatedDigit;
  digits.push(dv1);

  const tenStr = digits.join('');
  const dv2 = calculateSecondCheckDigit(tenStr).calculatedDigit;
  digits.push(dv2);

  return digits.join('');
}

/**
 * Gera múltiplos CPFs válidos
 */
export function generateMultipleCpfs(count = 5, formatted = true, regionDigit?: number): string[] {
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    const raw = generateValidCpf(regionDigit);
    result.push(formatted ? formatCpf(raw) : raw);
  }
  return result;
}
