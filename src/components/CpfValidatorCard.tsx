import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Copy, 
  Check, 
  RotateCcw, 
  Sparkles, 
  MapPin, 
  Calculator,
  ArrowRight,
  ShieldCheck,
  Hash
} from 'lucide-react';
import { 
  validateCpf, 
  cleanCpf, 
  formatCpf, 
  generateValidCpf, 
  CpfValidationResult 
} from '../utils/cpf';

interface CpfValidatorCardProps {
  currentCpf: string;
  onChangeCpf: (val: string) => void;
  onGoToMath: () => void;
  onGoToSimulator: () => void;
  onAddToHistory?: (result: CpfValidationResult) => void;
}

export const CpfValidatorCard: React.FC<CpfValidatorCardProps> = ({
  currentCpf,
  onChangeCpf,
  onGoToMath,
  onGoToSimulator,
  onAddToHistory,
}) => {
  const [copiedFormat, setCopiedFormat] = useState<'masked' | 'raw' | null>(null);
  const [autoMask, setAutoMask] = useState(true);

  const result = validateCpf(currentCpf);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const cleaned = cleanCpf(rawVal);
    if (autoMask) {
      onChangeCpf(formatCpf(cleaned));
    } else {
      onChangeCpf(cleaned);
    }
  };

  const handleCopy = (type: 'masked' | 'raw') => {
    const textToCopy = type === 'masked' ? result.formatted : result.cleaned;
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setCopiedFormat(type);
    setTimeout(() => setCopiedFormat(null), 2000);
  };

  const handleApplyPreset = (value: string) => {
    const cleaned = cleanCpf(value);
    const finalVal = autoMask ? formatCpf(cleaned) : cleaned;
    onChangeCpf(finalVal);
    if (onAddToHistory) {
      onAddToHistory(validateCpf(finalVal));
    }
  };

  const handleGenerateRandom = (regionDigit?: number) => {
    const generated = generateValidCpf(regionDigit);
    const finalVal = autoMask ? formatCpf(generated) : generated;
    onChangeCpf(finalVal);
    if (onAddToHistory) {
      onAddToHistory(validateCpf(finalVal));
    }
  };

  const handleClear = () => {
    onChangeCpf('');
  };

  return (
    <div className="space-y-6">
      {/* Main Validation Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Glow accent */}
        <div 
          className={`absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
            result.status === 'valid'
              ? 'bg-emerald-500/15'
              : result.status === 'invalid'
              ? 'bg-rose-500/15'
              : 'bg-indigo-500/10'
          }`}
        />

        {/* Header inside card */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 relative z-10">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
              <span>Validador de CPF em Tempo Real</span>
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Digite ou gere um CPF para inspecionar os dígitos verificadores e origem fiscal
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                const nextState = !autoMask;
                setAutoMask(nextState);
                if (result.cleaned) {
                  onChangeCpf(nextState ? formatCpf(result.cleaned) : result.cleaned);
                }
              }}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition flex items-center gap-1.5 cursor-pointer ${
                autoMask
                  ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              <Hash className="w-3.5 h-3.5" />
              <span>Máscara: {autoMask ? 'Ativa' : 'Desativada'}</span>
            </button>
            <button
              onClick={handleClear}
              disabled={!currentCpf}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700/80 text-slate-300 border border-slate-700 transition flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar</span>
            </button>
          </div>
        </div>

        {/* Input Box with Status */}
        <div className="space-y-3 relative z-10">
          <div className="relative">
            <input
              type="text"
              value={currentCpf}
              onChange={handleInputChange}
              placeholder="000.000.000-00"
              maxLength={autoMask ? 14 : 11}
              className={`w-full bg-slate-950/80 text-2xl sm:text-3xl font-mono px-5 py-4 sm:py-5 rounded-2xl border-2 transition-all outline-none tracking-wider placeholder:text-slate-600 shadow-inner ${
                result.status === 'valid'
                  ? 'border-emerald-500/80 focus:border-emerald-400 text-emerald-300 ring-4 ring-emerald-500/10'
                  : result.status === 'invalid'
                  ? 'border-rose-500/80 focus:border-rose-400 text-rose-300 ring-4 ring-rose-500/10'
                  : 'border-slate-700 focus:border-indigo-500 text-white ring-2 ring-indigo-500/10'
              }`}
            />

            {/* Quick Status Icon on the right of input */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {result.status === 'valid' && (
                <div className="flex items-center gap-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-3 py-1.5 rounded-xl font-sans text-xs sm:text-sm font-bold">
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
                  <span>VÁLIDO</span>
                </div>
              )}
              {result.status === 'invalid' && (
                <div className="flex items-center gap-1.5 bg-rose-500/20 text-rose-400 border border-rose-500/40 px-3 py-1.5 rounded-xl font-sans text-xs sm:text-sm font-bold">
                  <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400" />
                  <span>INVÁLIDO</span>
                </div>
              )}
              {result.status === 'incomplete' && currentCpf.length > 0 && (
                <div className="flex items-center gap-1.5 bg-amber-500/15 text-amber-300 border border-amber-500/30 px-3 py-1.5 rounded-xl font-sans text-xs sm:text-sm font-semibold">
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                  <span>DIGITANDO ({result.length}/11)</span>
                </div>
              )}
            </div>
          </div>

          {/* Feedback & Error Diagnosis */}
          {result.status === 'valid' && (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 flex items-start gap-3 text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-emerald-200">CPF Válido com Sucesso!</p>
                <p className="text-emerald-400/90 text-xs sm:text-sm mt-0.5">
                  Os dois dígitos verificadores ({result.cleaned[9]} e {result.cleaned[10]}) atendem rigorosamente ao algoritmo oficial Módulo 11 da Receita Federal.
                </p>
              </div>
            </div>
          )}

          {result.status === 'invalid' && (
            <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 flex items-start gap-3 text-sm">
              <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-rose-200">CPF Rejeitado na Validação</p>
                <p className="text-rose-300/90 text-xs sm:text-sm mt-0.5">
                  {result.errorMessage}
                </p>
              </div>
            </div>
          )}

          {result.status === 'incomplete' && currentCpf.length > 0 && (
            <p className="text-xs sm:text-sm text-slate-400 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              <span>{result.errorMessage}</span>
            </p>
          )}
        </div>

        {/* Digit-by-Digit Interactive Anatomy */}
        {result.cleaned.length > 0 && (
          <div className="mt-6 pt-6 border-t border-slate-800/80">
            <h3 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-3">
              Anatomia dos 11 Dígitos
            </h3>

            <div className="grid grid-cols-11 gap-1 sm:gap-2 text-center font-mono">
              {Array.from({ length: 11 }).map((_, index) => {
                const char = result.cleaned[index] || '•';
                const isPresent = index < result.cleaned.length;
                const isBase = index < 8;
                const isRegion = index === 8;
                const isDv1 = index === 9;
                const isDv2 = index === 10;

                let tag = 'Base';
                let colorClasses = 'border-slate-800 bg-slate-950/60 text-slate-300';

                if (isRegion) {
                  tag = 'Origem';
                  colorClasses = isPresent 
                    ? 'border-indigo-500/50 bg-indigo-950/40 text-indigo-300 font-bold'
                    : 'border-slate-800 text-slate-500';
                } else if (isDv1 || isDv2) {
                  tag = isDv1 ? 'DV 1' : 'DV 2';
                  if (isPresent) {
                    const check = isDv1 ? result.firstDigitCheck : result.secondDigitCheck;
                    if (check && result.isComplete) {
                      colorClasses = check.isValid
                        ? 'border-emerald-500/60 bg-emerald-950/50 text-emerald-300 font-bold'
                        : 'border-rose-500/60 bg-rose-950/50 text-rose-300 font-bold';
                    } else {
                      colorClasses = 'border-amber-500/50 bg-amber-950/40 text-amber-300';
                    }
                  } else {
                    colorClasses = 'border-slate-800 text-slate-500';
                  }
                } else {
                  colorClasses = isPresent ? 'border-slate-700 bg-slate-950 text-white' : 'border-slate-800 text-slate-600';
                }

                return (
                  <div key={index} className="flex flex-col items-center">
                    <div 
                      className={`w-full aspect-square sm:aspect-auto sm:h-12 flex items-center justify-center rounded-xl border text-sm sm:text-base font-semibold shadow-sm transition-all ${colorClasses}`}
                    >
                      {char}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 font-sans hidden sm:block">
                      {tag}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Copy & Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleCopy('masked')}
              disabled={!result.cleaned}
              className="text-xs font-semibold px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {copiedFormat === 'masked' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedFormat === 'masked' ? 'Copiado!' : 'Copiar com Máscara'}</span>
            </button>

            <button
              onClick={() => handleCopy('raw')}
              disabled={!result.cleaned}
              className="text-xs font-semibold px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {copiedFormat === 'raw' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedFormat === 'raw' ? 'Copiado!' : 'Copiar só Números'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onGoToMath}
              className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Ver Passo a Passo Módulo 11</span>
              <ArrowRight className="w-3 h-3" />
            </button>

            <button
              onClick={onGoToSimulator}
              className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Simular no Laravel</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Fiscal Region & Quick Presets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Fiscal Region Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 mb-2">
              <MapPin className="w-4 h-4" />
              <h3 className="text-sm font-bold tracking-wide uppercase">Região Fiscal de Origem</h3>
            </div>
            
            {result.fiscalRegion ? (
              <div className="space-y-2 mt-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 font-mono font-bold text-base flex items-center justify-center">
                    {result.fiscalRegion.code}
                  </span>
                  <div>
                    <h4 className="text-white font-bold text-sm sm:text-base">
                      9º Dígito = {result.fiscalRegion.code}
                    </h4>
                    <p className="text-xs text-slate-400">
                      Emitido pela Região Fiscal da Receita Federal
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {result.fiscalRegion.states.map((uf) => (
                    <span
                      key={uf}
                      className="px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-500/15 text-indigo-200 border border-indigo-500/30"
                    >
                      {uf}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-slate-400 mt-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
                  {result.fiscalRegion.description}
                </p>
              </div>
            ) : (
              <div className="py-6 text-center text-slate-500 text-xs sm:text-sm">
                Digite pelo menos 9 dígitos do CPF para identificar o estado ou região de emissão.
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Dígito 9 define a jurisdição</span>
            <span className="text-slate-500">Ex: 8 = SP | 7 = RJ/ES | 6 = MG</span>
          </div>
        </div>

        {/* Quick Test Presets */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 mb-2">
              <Sparkles className="w-4 h-4" />
              <h3 className="text-sm font-bold tracking-wide uppercase">Cenários de Teste Rápidos</h3>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              Clique para testar casos reais e validar o comportamento das regras:
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => handleGenerateRandom()}
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-emerald-500/10 hover:border-emerald-500/40 text-slate-300 hover:text-emerald-300 border border-slate-700/80 transition text-left cursor-pointer flex flex-col gap-0.5"
              >
                <span className="font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  Gerar Válido
                </span>
                <span className="text-[10px] text-slate-400">Qualquer estado</span>
              </button>

              <button
                onClick={() => handleGenerateRandom(8)}
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-indigo-500/10 hover:border-indigo-500/40 text-slate-300 hover:text-indigo-300 border border-slate-700/80 transition text-left cursor-pointer flex flex-col gap-0.5"
              >
                <span className="font-bold flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-indigo-400" />
                  Válido de SP (8)
                </span>
                <span className="text-[10px] text-slate-400">Origem São Paulo</span>
              </button>

              <button
                onClick={() => handleApplyPreset('111.111.111-11')}
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-rose-500/10 hover:border-rose-500/40 text-slate-300 hover:text-rose-300 border border-slate-700/80 transition text-left cursor-pointer flex flex-col gap-0.5"
              >
                <span className="font-bold flex items-center gap-1 text-rose-400">
                  <XCircle className="w-3 h-3" />
                  Repetido (111...)
                </span>
                <span className="text-[10px] text-slate-400">Inválido na Receita</span>
              </button>

              <button
                onClick={() => handleApplyPreset('000.000.000-00')}
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-rose-500/10 hover:border-rose-500/40 text-slate-300 hover:text-rose-300 border border-slate-700/80 transition text-left cursor-pointer flex flex-col gap-0.5"
              >
                <span className="font-bold flex items-center gap-1 text-rose-400">
                  <XCircle className="w-3 h-3" />
                  Repetido (000...)
                </span>
                <span className="text-[10px] text-slate-400">Inválido na Receita</span>
              </button>
            </div>
          </div>

          <div className="pt-3 mt-3 border-t border-slate-800/80 text-[11px] text-slate-400">
            Regra Módulo 11 exige que ambos DVs passem e que sequências não sejam uniformes.
          </div>
        </div>

      </div>
    </div>
  );
};
