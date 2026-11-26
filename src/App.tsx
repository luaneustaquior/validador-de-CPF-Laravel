/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar, TabType } from './components/Navbar';
import { CpfValidatorCard } from './components/CpfValidatorCard';
import { MathMod11Explainer } from './components/MathMod11Explainer';
import { CpfGenerator } from './components/CpfGenerator';
import { LaravelSimulator } from './components/LaravelSimulator';
import { LaravelCodeViewer } from './components/LaravelCodeViewer';
import { HistoryViewer, HistoryItem } from './components/HistoryViewer';
import { validateCpf, formatCpf, generateValidCpf, CpfValidationResult } from './utils/cpf';
import { ShieldCheck, Code2, Server, HelpCircle, Heart } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('validator');
  const [currentCpf, setCurrentCpf] = useState<string>('529.982.247-25');
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('cpf_validation_history');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    const initialSample = '529.982.247-25';
    return [
      {
        id: 'init-1',
        timestamp: new Date().toLocaleTimeString('pt-BR'),
        result: validateCpf(initialSample),
      },
    ];
  });

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('cpf_validation_history', JSON.stringify(history.slice(0, 50)));
    } catch {
      // ignore
    }
  }, [history]);

  const handleAddToHistory = (result: CpfValidationResult) => {
    if (!result.cleaned || result.cleaned.length < 11) return;
    setHistory((prev) => {
      // Avoid duplicate consecutive entries
      if (prev.length > 0 && prev[0].result.cleaned === result.cleaned) {
        return prev;
      }
      const newItem: HistoryItem = {
        id: `${Date.now()}-${Math.random()}`,
        timestamp: new Date().toLocaleTimeString('pt-BR'),
        result,
      };
      return [newItem, ...prev.slice(0, 49)];
    });
  };

  const handleSelectCpf = (cpf: string) => {
    setCurrentCpf(cpf);
    setActiveTab('validator');
    handleAddToHistory(validateCpf(cpf));
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('cpf_validation_history');
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        historyCount={history.length}
      />

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Tab 1: Interactive Validator */}
        {activeTab === 'validator' && (
          <CpfValidatorCard
            currentCpf={currentCpf}
            onChangeCpf={(newVal) => {
              setCurrentCpf(newVal);
              const res = validateCpf(newVal);
              if (res.isComplete) {
                handleAddToHistory(res);
              }
            }}
            onGoToMath={() => setActiveTab('math')}
            onGoToSimulator={() => setActiveTab('simulator')}
            onAddToHistory={handleAddToHistory}
          />
        )}

        {/* Tab 2: Modulo 11 Math Explainer */}
        {activeTab === 'math' && (
          <MathMod11Explainer
            currentCpf={currentCpf}
            onSelectCpf={handleSelectCpf}
          />
        )}

        {/* Tab 3: CPF Generator */}
        {activeTab === 'generator' && (
          <CpfGenerator
            onSelectForValidation={handleSelectCpf}
          />
        )}

        {/* Tab 4: Laravel Interactive Simulator */}
        {activeTab === 'simulator' && (
          <LaravelSimulator
            initialCpf={currentCpf}
            onSendToValidator={handleSelectCpf}
          />
        )}

        {/* Tab 5: Laravel Code Snippets Explorer */}
        {activeTab === 'laravel-code' && (
          <LaravelCodeViewer />
        )}

        {/* Tab 6: History */}
        {activeTab === 'history' && (
          <HistoryViewer
            history={history}
            onClearHistory={handleClearHistory}
            onSelectCpf={handleSelectCpf}
          />
        )}

        {/* Informative Guidance Banner on Laravel Integration */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Code2 className="w-4 h-4" />
                Guia Rápido de Instalação no Laravel
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                Como usar esta validação no seu projeto PHP/Laravel?
              </h3>
              <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                Execute <code className="bg-slate-800 px-2 py-0.5 rounded text-emerald-300 font-mono text-xs">php artisan make:rule CpfRule</code> e utilize o método invokable oficial. Você pode aplicar <code className="bg-slate-800 px-2 py-0.5 rounded text-emerald-300 font-mono text-xs">['cpf' =&gt; ['required', new CpfRule]]</code> em qualquer Controller ou FormRequest.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={() => setActiveTab('laravel-code')}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm py-3 px-5 rounded-2xl shadow-lg shadow-indigo-600/25 transition cursor-pointer flex items-center gap-2"
              >
                <Code2 className="w-4 h-4" />
                <span>Copiar CpfRule.php</span>
              </button>

              <button
                onClick={() => setActiveTab('simulator')}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs sm:text-sm py-3 px-4 rounded-2xl transition cursor-pointer flex items-center gap-2"
              >
                <Server className="w-4 h-4 text-rose-400" />
                <span>Simulador de Resposta</span>
              </button>
            </div>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/60 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-slate-400">Validador de CPF & Algoritmo Módulo 11</span>
            <span>•</span>
            <span>Padrão Oficial da Receita Federal do Brasil</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>Compatível com Laravel 9, 10, 11 e 12</span>
            <span>•</span>
            <span>PHP 8.1+</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
