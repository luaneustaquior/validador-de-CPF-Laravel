import React, { useState } from 'react';
import { 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  ArrowRight, 
  Filter, 
  Hash, 
  RefreshCw,
  MapPin
} from 'lucide-react';
import { generateMultipleCpfs, FISCAL_REGIONS, cleanCpf } from '../utils/cpf';

interface CpfGeneratorProps {
  onSelectForValidation: (cpf: string) => void;
}

export const CpfGenerator: React.FC<CpfGeneratorProps> = ({ onSelectForValidation }) => {
  const [count, setCount] = useState<number>(5);
  const [selectedRegion, setSelectedRegion] = useState<number | 'all'>('all');
  const [withMask, setWithMask] = useState<boolean>(true);
  const [generatedList, setGeneratedList] = useState<string[]>(() => {
    return generateMultipleCpfs(5, true);
  });
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);

  const handleGenerate = () => {
    const regionParam = selectedRegion === 'all' ? undefined : selectedRegion;
    const list = generateMultipleCpfs(count, withMask, regionParam);
    setGeneratedList(list);
  };

  const handleCopySingle = (cpf: string, index: number) => {
    navigator.clipboard.writeText(cpf);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1800);
  };

  const handleCopyAll = () => {
    navigator.clipboard.writeText(generatedList.join('\n'));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([generatedList.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cpfs_validos_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Controls Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Gerador Oficial de CPFs Válidos</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Gerar CPFs para Testes e Mock em Desenvolvimento
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Gere números autênticos conforme o algoritmo oficial da Receita com suporte a filtro regional.
            </p>
          </div>

          <button
            onClick={handleGenerate}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 px-5 rounded-2xl shadow-lg shadow-emerald-500/20 transition flex items-center justify-center gap-2 cursor-pointer active:scale-98"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Gerar Novos CPFs</span>
          </button>
        </div>

        {/* Generator Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
          
          {/* Quantity */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2">
              Quantidade de CPFs
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[1, 5, 10, 20].map((qty) => (
                <button
                  key={qty}
                  onClick={() => {
                    setCount(qty);
                    const regionParam = selectedRegion === 'all' ? undefined : selectedRegion;
                    setGeneratedList(generateMultipleCpfs(qty, withMask, regionParam));
                  }}
                  className={`py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                    count === qty
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-800/60 text-slate-400 border-slate-700/60 hover:text-white'
                  }`}
                >
                  {qty}
                </button>
              ))}
            </div>
          </div>

          {/* Region / State */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-400" />
              <span>Região Fiscal de Origem</span>
            </label>
            <select
              value={selectedRegion}
              onChange={(e) => {
                const val = e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10);
                setSelectedRegion(val);
                const regionParam = val === 'all' ? undefined : val;
                setGeneratedList(generateMultipleCpfs(count, withMask, regionParam));
              }}
              className="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3 py-2 text-xs font-medium outline-none focus:border-indigo-500"
            >
              <option value="all">Todas as Regiões (Aleatório)</option>
              {Object.entries(FISCAL_REGIONS).map(([digit, info]) => (
                <option key={digit} value={digit}>
                  Dígito {digit} - {info.states.join(', ')} ({info.states.length === 1 ? info.description : info.states.slice(0, 3).join('/')})
                </option>
              ))}
            </select>
          </div>

          {/* Mask Format */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-indigo-400" />
              <span>Formatação</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setWithMask(true);
                  const regionParam = selectedRegion === 'all' ? undefined : selectedRegion;
                  setGeneratedList(generateMultipleCpfs(count, true, regionParam));
                }}
                className={`py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                  withMask
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                    : 'bg-slate-800/60 text-slate-400 border-slate-700/60 hover:text-white'
                }`}
              >
                Com Máscara
              </button>
              <button
                onClick={() => {
                  setWithMask(false);
                  const regionParam = selectedRegion === 'all' ? undefined : selectedRegion;
                  setGeneratedList(generateMultipleCpfs(count, false, regionParam));
                }}
                className={`py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                  !withMask
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                    : 'bg-slate-800/60 text-slate-400 border-slate-700/60 hover:text-white'
                }`}
              >
                Só Números
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Generated List Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <span>CPFs Válidos Gerados ({generatedList.length})</span>
          </h3>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyAll}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
            >
              {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAll ? 'Todos Copiados!' : 'Copiar Todos'}</span>
            </button>

            <button
              onClick={handleDownloadTxt}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar .TXT</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {generatedList.map((cpf, index) => {
            const rawDigits = cleanCpf(cpf);
            const regionDigit = parseInt(rawDigits[8], 10);
            const regionInfo = FISCAL_REGIONS[regionDigit];

            return (
              <div
                key={index}
                className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between gap-2.5 group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-base font-bold text-white tracking-wider">
                    {cpf}
                  </span>
                  {regionInfo && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                      {regionInfo.states.slice(0, 2).join('/')}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-850 text-xs">
                  <button
                    onClick={() => handleCopySingle(cpf, index)}
                    className="text-slate-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
                  >
                    {copiedIndex === index ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedIndex === index ? 'Copiado!' : 'Copiar'}</span>
                  </button>

                  <button
                    onClick={() => onSelectForValidation(cpf)}
                    className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 transition cursor-pointer"
                  >
                    <span>Testar</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
