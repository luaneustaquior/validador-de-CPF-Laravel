import React, { useState } from 'react';
import { 
  Code2, 
  Copy, 
  Check, 
  FileCode, 
  FolderTree, 
  Terminal, 
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import { LARAVEL_SNIPPETS, LaravelCodeSnippet } from '../data/laravelSnippets';

export const LaravelCodeViewer: React.FC = () => {
  const [selectedSnippetId, setSelectedSnippetId] = useState<string>('rule');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeSnippet = LARAVEL_SNIPPETS.find((s) => s.id === selectedSnippetId) || LARAVEL_SNIPPETS[0];

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider mb-1">
              <Code2 className="w-4 h-4" />
              <span>Arquitetura de Produção Laravel 10/11/12</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Código Completo Pronto para Copiar e Colar
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Estrutura desacoplada seguindo as boas práticas oficiais do framework Laravel: Rule invokable, FormRequest, Controller, View Blade com Tailwind e Testes Unitários.
            </p>
          </div>

          <button
            onClick={() => handleCopy(activeSnippet.code, activeSnippet.id)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl shadow-lg shadow-indigo-600/20 transition flex items-center justify-center gap-2 cursor-pointer text-xs sm:text-sm self-start sm:self-auto"
          >
            {copiedId === activeSnippet.id ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Arquivo Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copiar {activeSnippet.filePath.split('/').pop()}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Browser Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sidebar: File List */}
        <div className="lg:col-span-4 space-y-2">
          <div className="text-xs uppercase font-bold tracking-wider text-slate-400 px-3 py-1 flex items-center gap-2">
            <FolderTree className="w-3.5 h-3.5 text-indigo-400" />
            <span>Arquivos do Projeto Laravel</span>
          </div>

          <div className="space-y-1.5">
            {LARAVEL_SNIPPETS.map((snippet) => {
              const isSelected = snippet.id === selectedSnippetId;
              return (
                <button
                  key={snippet.id}
                  onClick={() => setSelectedSnippetId(snippet.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer flex flex-col gap-1 ${
                    isSelected
                      ? 'bg-slate-800 border-indigo-500/50 shadow-md text-white'
                      : 'bg-slate-900/70 border-slate-800/80 text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-white flex items-center gap-1.5">
                      <FileCode className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-400' : 'text-slate-500'}`} />
                      {snippet.title}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        isSelected
                          ? 'bg-indigo-500/20 text-indigo-300'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {snippet.badge}
                    </span>
                  </div>

                  <span className="font-mono text-[11px] text-slate-500 truncate">
                    {snippet.filePath}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Code Viewer */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl flex flex-col overflow-hidden">
          
          {/* File Tab Header */}
          <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/60 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-amber-500/60 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-500/60 inline-block"></span>
              <span className="font-mono text-xs font-semibold text-slate-300 ml-2">
                {activeSnippet.filePath}
              </span>
            </div>

            <button
              onClick={() => handleCopy(activeSnippet.code, activeSnippet.id)}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
            >
              {copiedId === activeSnippet.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar Código</span>
                </>
              )}
            </button>
          </div>

          {/* Description Callout */}
          <div className="px-5 py-3 bg-slate-900/90 border-b border-slate-800 text-xs text-slate-400">
            {activeSnippet.description}
          </div>

          {/* Code Content */}
          <div className="p-5 overflow-x-auto bg-slate-950 text-slate-200 font-mono text-xs sm:text-[13px] leading-relaxed max-h-[580px] overflow-y-auto">
            <pre>
              <code>{activeSnippet.code}</code>
            </pre>
          </div>

          {/* Footer Highlights */}
          <div className="bg-slate-950/80 px-5 py-3 border-t border-slate-800 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Compatível com PHP 8.1, 8.2, 8.3 e Laravel 10/11</span>
            </div>
            <span className="font-mono text-[11px]">UTF-8 • Strict Types</span>
          </div>

        </div>

      </div>
    </div>
  );
};
