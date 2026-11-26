import React, { useState } from 'react';
import { 
  History, 
  Trash2, 
  Copy, 
  Check, 
  ArrowRight, 
  Download, 
  CheckCircle2, 
  XCircle, 
  AlertCircle 
} from 'lucide-react';
import { CpfValidationResult } from '../utils/cpf';

export interface HistoryItem {
  id: string;
  timestamp: string;
  result: CpfValidationResult;
}

interface HistoryViewerProps {
  history: HistoryItem[];
  onClearHistory: () => void;
  onSelectCpf: (cpf: string) => void;
}

export const HistoryViewer: React.FC<HistoryViewerProps> = ({
  history,
  onClearHistory,
  onSelectCpf,
}) => {
  const [filter, setFilter] = useState<'all' | 'valid' | 'invalid'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = history.filter((item) => {
    if (filter === 'valid') return item.result.isValid;
    if (filter === 'invalid') return !item.result.isValid && item.result.cleaned.length > 0;
    return true;
  });

  const handleCopy = (cpf: string, id: string) => {
    navigator.clipboard.writeText(cpf);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `historico_cpfs_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider mb-1">
            <History className="w-4 h-4" />
            <span>Sessão Atual</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Histórico de Validações Realizadas
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Consulte os testes efetuados, copie dados ou exporte para seus relatórios de desenvolvimento.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <>
              <button
                onClick={handleExportJson}
                className="text-xs font-semibold px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar JSON</span>
              </button>
              <button
                onClick={onClearHistory}
                className="text-xs font-semibold px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpar Histórico</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            filter === 'all'
              ? 'bg-slate-800 text-white border border-slate-700'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Todos ({history.length})
        </button>
        <button
          onClick={() => setFilter('valid')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            filter === 'valid'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Apenas Válidos ({history.filter((h) => h.result.isValid).length})
        </button>
        <button
          onClick={() => setFilter('invalid')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            filter === 'invalid'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Apenas Inválidos ({history.filter((h) => !h.result.isValid && h.result.cleaned.length > 0).length})
        </button>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-500">
          <History className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="font-semibold text-slate-400">Nenhum CPF no histórico por enquanto.</p>
          <p className="text-xs text-slate-500 mt-1">
            Digite um CPF no validador ou gere números para que eles apareçam aqui.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => {
            const res = item.result;
            return (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-700 transition"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      res.isValid
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                    }`}
                  >
                    {res.isValid ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-white text-base">
                        {res.formatted || res.raw}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          res.isValid
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {res.isValid ? 'VÁLIDO' : 'INVÁLIDO'}
                      </span>
                      {res.fiscalRegion && (
                        <span className="text-[10px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full hidden sm:inline-block">
                          Região {res.fiscalRegion.code}: {res.fiscalRegion.states.slice(0, 3).join('/')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {res.errorMessage || 'Atende ao algoritmo Módulo 11 da Receita Federal.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={() => handleCopy(res.formatted || res.cleaned, item.id)}
                    className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === item.id ? 'Copiado' : 'Copiar'}</span>
                  </button>

                  <button
                    onClick={() => onSelectCpf(res.formatted || res.cleaned)}
                    className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>Carregar</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
