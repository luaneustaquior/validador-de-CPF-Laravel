import React, { useState } from 'react';
import { 
  Server, 
  Send, 
  CheckCircle2, 
  XCircle, 
  Globe, 
  Code2, 
  Sparkles, 
  Layers, 
  Terminal,
  RefreshCcw
} from 'lucide-react';
import { validateCpf, formatCpf, cleanCpf, generateValidCpf } from '../utils/cpf';

interface LaravelSimulatorProps {
  initialCpf: string;
  onSendToValidator: (cpf: string) => void;
}

export const LaravelSimulator: React.FC<LaravelSimulatorProps> = ({ initialCpf, onSendToValidator }) => {
  const [simMode, setSimMode] = useState<'blade' | 'api'>('blade');
  const [inputCpf, setInputCpf] = useState<string>(initialCpf || '529.982.247-25');
  const [nome, setNome] = useState<string>('Carlos Eduardo da Silva');
  const [submittedData, setSubmittedData] = useState<{
    cpf: string;
    nome: string;
    timestamp: Date;
    result: ReturnType<typeof validateCpf>;
  } | null>(() => {
    const cpfToValidate = initialCpf || '529.982.247-25';
    return {
      cpf: cpfToValidate,
      nome: 'Carlos Eduardo da Silva',
      timestamp: new Date(),
      result: validateCpf(cpfToValidate),
    };
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setSubmittedData({
        cpf: inputCpf,
        nome,
        timestamp: new Date(),
        result: validateCpf(inputCpf),
      });
      setIsLoading(false);
    }, 250);
  };

  const handleTestQuick = (val: string) => {
    setInputCpf(val);
    setSubmittedData({
      cpf: val,
      nome,
      timestamp: new Date(),
      result: validateCpf(val),
    });
  };

  const currentResult = submittedData?.result;
  const isValid = currentResult?.isValid ?? false;

  // Compute Laravel error message in Portuguese
  let laravelErrorMessage = '';
  if (submittedData) {
    const cleaned = cleanCpf(submittedData.cpf);
    if (!submittedData.cpf.trim()) {
      laravelErrorMessage = 'O preenchimento do CPF é obrigatório.';
    } else if (cleaned.length !== 11) {
      laravelErrorMessage = 'O campo cpf deve conter exatamente 11 dígitos numéricos.';
    } else if (currentResult?.isRepeatedSequence) {
      laravelErrorMessage = 'O campo cpf informado é inválido (dígitos repetidos não permitidos).';
    } else if (!currentResult?.firstDigitCheck?.isValid || !currentResult?.secondDigitCheck?.isValid) {
      laravelErrorMessage = 'O campo cpf informado possui dígito verificador inválido.';
    }
  }

  return (
    <div className="space-y-6">
      {/* Introduction Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider mb-1">
              <Server className="w-4 h-4" />
              <span>Simulador Interativo de Requisição Laravel</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Simule a Execução Real do CpfRule no Backend
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Veja em tempo real como o Laravel 10/11 processa a validação via Blade (Flash Session) ou API REST (Status HTTP 422 Unprocessable Content).
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center bg-slate-950 p-1 rounded-2xl border border-slate-800 self-start sm:self-auto">
            <button
              onClick={() => setSimMode('blade')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                simMode === 'blade'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Modo Blade (Web)</span>
            </button>
            <button
              onClick={() => setSimMode('api')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                simMode === 'api'
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Modo API (JSON)</span>
            </button>
          </div>
        </div>

        {/* Quick Test Presets Bar */}
        <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-slate-800">
          <span className="text-xs text-slate-400 mr-1">Cenários rápidos:</span>
          
          <button
            onClick={() => handleTestQuick(formatCpf(generateValidCpf(8)))}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>CPF Válido (Pass)</span>
          </button>

          <button
            onClick={() => handleTestQuick('111.111.111-11')}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition flex items-center gap-1 cursor-pointer"
          >
            <XCircle className="w-3 h-3 text-rose-400" />
            <span>Repetido (111.111.111-11)</span>
          </button>

          <button
            onClick={() => handleTestQuick('529.982.247-99')}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition flex items-center gap-1 cursor-pointer"
          >
            <XCircle className="w-3 h-3 text-rose-400" />
            <span>Dígito Errado (...-99)</span>
          </button>

          <button
            onClick={() => handleTestQuick('')}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex items-center gap-1 cursor-pointer"
          >
            <span>Campo Vazio</span>
          </button>
        </div>
      </div>

      {/* Main Simulation Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Form */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-rose-400" />
                Formulário do Usuário
              </span>
              <span className="text-[11px] font-mono bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                POST {simMode === 'blade' ? '/validar-cpf' : '/api/v1/cpf/validar'}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nome Completo
                </label>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  CPF (com ou sem máscara)
                </label>
                <input
                  type="text"
                  value={inputCpf}
                  onChange={(e) => setInputCpf(e.target.value)}
                  placeholder="000.000.000-00"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-base font-mono text-white outline-none focus:border-rose-500"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  O CpfRule sanitiza automaticamente pontos e traços.
                </span>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-rose-600/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <RefreshCcw className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Submeter para Validação no Laravel</span>
              </button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-500">
            Regra executada: <code>new App\Rules\CpfRule()</code> dentro de <code>ValidaCpfRequest</code>.
          </div>
        </div>

        {/* Right Column: Simulated Output (Blade Render or JSON API Response) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                Resposta Gerada pelo Laravel
              </span>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono px-2 py-0.5 rounded font-bold uppercase border bg-slate-950 text-slate-300 border-slate-800">
                  HTTP {isValid ? '200 OK / 302 Redirect' : '422 Unprocessable Content'}
                </span>
              </div>
            </div>

            {/* Mode 1: Simulated Blade HTML View */}
            {simMode === 'blade' && (
              <div className="bg-white text-slate-800 rounded-2xl p-5 shadow-inner border border-slate-200">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 text-xs text-slate-400 font-sans">
                  <span>Renderização do template: <code>resources/views/valida-cpf.blade.php</code></span>
                  <span className="font-semibold text-slate-500">Preview HTML</span>
                </div>

                {/* If Valid: Blade session('success') alert */}
                {isValid ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3 shadow-sm animate-fade-in">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-emerald-800">
                        @if (session('success'))
                      </h4>
                      <p className="text-xs text-emerald-700 mt-0.5">
                        O CPF <strong>{formatCpf(submittedData?.cpf || '')}</strong> é autêntico e válido!
                      </p>
                    </div>
                  </div>
                ) : (
                  /* If Invalid: Blade @error('cpf') alert */
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3 shadow-sm animate-fade-in">
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-rose-800">
                        @error('cpf') / $errors-&gt;has('cpf')
                      </h4>
                      <p className="text-xs text-rose-700 mt-0.5">
                        {laravelErrorMessage || 'O campo cpf informado é inválido.'}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span>old('cpf'): "{submittedData?.cpf || ''}"</span>
                  <span>Session: {isValid ? 'Flash Success' : 'Validation Errors'}</span>
                </div>
              </div>
            )}

            {/* Mode 2: Simulated JSON API Response */}
            {simMode === 'api' && (
              <div className="bg-slate-950 rounded-2xl p-4 font-mono text-xs border border-slate-800 overflow-x-auto shadow-inner">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800 text-[11px] text-slate-400">
                  <span>Content-Type: application/json</span>
                  <span className={isValid ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                    Status: {isValid ? '200 OK' : '422 Unprocessable Content'}
                  </span>
                </div>

                <pre className="text-slate-200 leading-relaxed">
                  {isValid ? (
                    JSON.stringify(
                      {
                        status: 'success',
                        valido: true,
                        nome: submittedData?.nome || 'Usuário',
                        cpf: cleanCpf(submittedData?.cpf || ''),
                        cpf_formatado: formatCpf(submittedData?.cpf || ''),
                        mensagem: 'CPF válido pelo algoritmo Módulo 11 da Receita Federal.',
                      },
                      null,
                      2
                    )
                  ) : (
                    JSON.stringify(
                      {
                        message: laravelErrorMessage || 'O campo cpf informado é inválido.',
                        errors: {
                          cpf: [laravelErrorMessage || 'O campo cpf informado é inválido.'],
                        },
                      },
                      null,
                      2
                    )
                  )}
                </pre>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Quer testar este mesmo CPF no validador matemático?
            </span>
            <button
              onClick={() => onSendToValidator(inputCpf)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition cursor-pointer"
            >
              Abrir no Validador
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
