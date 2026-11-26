import React from 'react';
import { Calculator, CheckCircle2, XCircle, Info, Sparkles, AlertTriangle } from 'lucide-react';
import { validateCpf, cleanCpf } from '../utils/cpf';

interface MathMod11ExplainerProps {
  currentCpf: string;
  onSelectCpf: (cpf: string) => void;
}

export const MathMod11Explainer: React.FC<MathMod11ExplainerProps> = ({ currentCpf, onSelectCpf }) => {
  const result = validateCpf(currentCpf);
  const cleaned = cleanCpf(currentCpf);

  // If user has not typed enough, use a default valid sample CPF for demonstration
  const sampleCpf = '529.982.247-25'; // famous valid CPF example (São Paulo)
  const isUsingSample = cleaned.length < 9;
  const activeResult = isUsingSample ? validateCpf(sampleCpf) : result;
  const activeCleaned = activeResult.cleaned;

  const dv1 = activeResult.firstDigitCheck;
  const dv2 = activeResult.secondDigitCheck;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider mb-2">
            <Calculator className="w-4 h-4" />
            <span>Engenharia Reversa & Matemática</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Como Funciona o Algoritmo Módulo 11 da Receita Federal
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-2 leading-relaxed">
            O CPF (Cadastro de Pessoas Físicas) é composto por 11 dígitos no formato{' '}
            <code className="bg-slate-800 px-2 py-0.5 rounded text-emerald-300 font-mono text-sm">
              ABC.DEF.GHI-JK
            </code>
            . Os 8 primeiros representam o número base, o 9º indica a Região Fiscal de emissão, e os 2 últimos (
            <strong>J</strong> e <strong>K</strong>) são os <strong>Dígitos Verificadores (DV)</strong> gerados por pesos decrescentes no cálculo de módulo 11.
          </p>

          {isUsingSample && (
            <div className="mt-4 p-3 bg-indigo-950/40 border border-indigo-500/30 rounded-xl text-xs text-indigo-300 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Info className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Exibindo demonstração matemática com o exemplo válido <strong>529.982.247-25</strong>.</span>
              </span>
              <button
                onClick={() => onSelectCpf('529.982.247-25')}
                className="font-bold text-indigo-200 underline hover:text-white cursor-pointer"
              >
                Usar no validador
              </button>
            </div>
          )}
        </div>
      </div>

      {/* DV 1 Breakdown */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 font-mono font-bold flex items-center justify-center text-sm">
                1
              </span>
              <h3 className="text-xl font-bold text-white">
                Cálculo do 1º Dígito Verificador (DV 1)
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Multiplica-se os 9 primeiros dígitos por pesos decrescentes de <strong>10 até 2</strong>.
            </p>
          </div>

          {dv1 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Dígito obtido:</span>
              <span className="text-lg font-mono font-bold px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                {dv1.calculatedDigit}
              </span>
              {activeResult.cleaned.length >= 10 && (
                <span className="text-xs">
                  {dv1.isValid ? (
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confere com informado ({activeResult.cleaned[9]})
                    </span>
                  ) : (
                    <span className="text-rose-400 font-semibold flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> Informado ({activeResult.cleaned[9]}) é diferente!
                    </span>
                  )}
                </span>
              )}
            </div>
          )}
        </div>

        {dv1 && (
          <div className="space-y-6">
            {/* Step calculation grid */}
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[600px] grid grid-cols-10 gap-1.5 text-center font-mono">
                {/* Header: Digits */}
                <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-xs text-slate-400 font-sans flex items-center justify-center">
                  Dígito
                </div>
                {dv1.steps.map((s, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-bold text-base">
                    {s.digit}
                  </div>
                ))}

                {/* Weights */}
                <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-xs text-slate-400 font-sans flex items-center justify-center">
                  Peso
                </div>
                {dv1.steps.map((s, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-indigo-950/40 border border-indigo-500/30 text-indigo-300 font-semibold text-sm">
                    × {s.weight}
                  </div>
                ))}

                {/* Products */}
                <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-xs text-slate-400 font-sans flex items-center justify-center">
                  Produto
                </div>
                {dv1.steps.map((s, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-emerald-950/30 border border-emerald-500/20 text-emerald-300 font-bold text-sm">
                    = {s.product}
                  </div>
                ))}
              </div>
            </div>

            {/* Formula steps */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm font-mono">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-xs text-slate-400 font-sans block mb-1">Passo 1: Somatório</span>
                <span className="text-white font-bold text-lg">
                  Soma = {dv1.steps.map(s => s.product).join(' + ')}
                </span>
                <p className="text-xs text-emerald-400 font-sans mt-1">Total: {dv1.sum}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-xs text-slate-400 font-sans block mb-1">Passo 2: Resto da Divisão</span>
                <span className="text-white font-bold text-lg">
                  {dv1.sum} mod 11 = {dv1.remainder}
                </span>
                <p className="text-xs text-slate-400 font-sans mt-1">({dv1.sum} % 11)</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-xs text-slate-400 font-sans block mb-1">Passo 3: Regra do Dígito</span>
                <span className="text-emerald-300 font-bold text-lg">
                  {dv1.remainder < 2 ? 'Resto < 2 → DV = 0' : `11 - ${dv1.remainder} = ${dv1.calculatedDigit}`}
                </span>
                <p className="text-xs text-slate-400 font-sans mt-1">1º Dígito Verificador = {dv1.calculatedDigit}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* DV 2 Breakdown */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-400 font-mono font-bold flex items-center justify-center text-sm">
                2
              </span>
              <h3 className="text-xl font-bold text-white">
                Cálculo do 2º Dígito Verificador (DV 2)
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Multiplica-se os 9 dígitos originais + o 1º DV obtido por pesos de <strong>11 até 2</strong>.
            </p>
          </div>

          {dv2 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Dígito obtido:</span>
              <span className="text-lg font-mono font-bold px-3 py-1 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/40">
                {dv2.calculatedDigit}
              </span>
              {activeResult.cleaned.length === 11 && (
                <span className="text-xs">
                  {dv2.isValid ? (
                    <span className="text-teal-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confere com informado ({activeResult.cleaned[10]})
                    </span>
                  ) : (
                    <span className="text-rose-400 font-semibold flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> Informado ({activeResult.cleaned[10]}) é diferente!
                    </span>
                  )}
                </span>
              )}
            </div>
          )}
        </div>

        {dv2 && (
          <div className="space-y-6">
            {/* Step calculation grid */}
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[650px] grid grid-cols-11 gap-1.5 text-center font-mono">
                {/* Header: Digits */}
                <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-xs text-slate-400 font-sans flex items-center justify-center">
                  Dígito
                </div>
                {dv2.steps.map((s, idx) => (
                  <div 
                    key={idx} 
                    className={`p-2 rounded-lg border font-bold text-base ${
                      idx === 9
                        ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-white'
                    }`}
                  >
                    {s.digit}
                  </div>
                ))}

                {/* Weights */}
                <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-xs text-slate-400 font-sans flex items-center justify-center">
                  Peso
                </div>
                {dv2.steps.map((s, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-indigo-950/40 border border-indigo-500/30 text-indigo-300 font-semibold text-sm">
                    × {s.weight}
                  </div>
                ))}

                {/* Products */}
                <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-xs text-slate-400 font-sans flex items-center justify-center">
                  Produto
                </div>
                {dv2.steps.map((s, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-teal-950/30 border border-teal-500/20 text-teal-300 font-bold text-sm">
                    = {s.product}
                  </div>
                ))}
              </div>
            </div>

            {/* Formula steps */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm font-mono">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-xs text-slate-400 font-sans block mb-1">Passo 1: Somatório</span>
                <span className="text-white font-bold text-lg">
                  Soma = {dv2.steps.map(s => s.product).join(' + ')}
                </span>
                <p className="text-xs text-teal-400 font-sans mt-1">Total: {dv2.sum}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-xs text-slate-400 font-sans block mb-1">Passo 2: Resto da Divisão</span>
                <span className="text-white font-bold text-lg">
                  {dv2.sum} mod 11 = {dv2.remainder}
                </span>
                <p className="text-xs text-slate-400 font-sans mt-1">({dv2.sum} % 11)</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-xs text-slate-400 font-sans block mb-1">Passo 3: Regra do Dígito</span>
                <span className="text-teal-300 font-bold text-lg">
                  {dv2.remainder < 2 ? 'Resto < 2 → DV = 0' : `11 - ${dv2.remainder} = ${dv2.calculatedDigit}`}
                </span>
                <p className="text-xs text-slate-400 font-sans mt-1">2º Dígito Verificador = {dv2.calculatedDigit}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Crucial Note on Repeated Digits */}
      <div className="p-6 rounded-3xl bg-amber-950/20 border border-amber-500/30 text-amber-200">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-2 text-sm leading-relaxed">
            <h4 className="font-bold text-amber-100 text-base">
              Atenção: Por que sequências repetidas (ex: 111.111.111-11) precisam ser bloqueadas?
            </h4>
            <p className="text-amber-200/90">
              Matematicamente, se você aplicar a multiplicação do Módulo 11 em uma sequência como <code>111.111.111-11</code>, a fórmula resulta exatamente em <code>1</code> e <code>1</code> como dígitos verificadores!
            </p>
            <p className="text-amber-200/90">
              Porém, a <strong>Receita Federal</strong> determina explicitamente que CPFs compostos por 11 dígitos repetidos são falsos e inválidos. Por esse motivo, toda regra robusta no Laravel precisa checar <code>preg_match('/(\d)\1{10}/', $cpf)</code> antes de calcular os dígitos.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
