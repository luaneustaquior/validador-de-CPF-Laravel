import React from 'react';
import { ShieldCheck, Code2, Calculator, Sparkles, Server, History } from 'lucide-react';

export type TabType = 'validator' | 'math' | 'generator' | 'simulator' | 'laravel-code' | 'history';

interface NavbarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  historyCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, historyCount }) => {
  const tabs = [
    {
      id: 'validator' as TabType,
      label: 'Validador Interativo',
      icon: ShieldCheck,
      badge: null,
    },
    {
      id: 'math' as TabType,
      label: 'Cálculo Módulo 11',
      icon: Calculator,
      badge: 'Passo a Passo',
    },
    {
      id: 'generator' as TabType,
      label: 'Gerador de CPF',
      icon: Sparkles,
      badge: null,
    },
    {
      id: 'simulator' as TabType,
      label: 'Simulador Laravel',
      icon: Server,
      badge: 'Blade & API',
    },
    {
      id: 'laravel-code' as TabType,
      label: 'Código PHP / Laravel',
      icon: Code2,
      badge: 'Pronto',
    },
    {
      id: 'history' as TabType,
      label: 'Histórico',
      icon: History,
      badge: historyCount > 0 ? historyCount.toString() : null,
    },
  ];

  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-white">Validador CPF</span>
                <span className="text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  Módulo 11
                </span>
                <span className="text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded-full">
                  Laravel / PHP
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Validação oficial da Receita Federal e implementação pronta para Laravel
              </p>
            </div>
          </div>

          {/* Quick Actions / Status */}
          <div className="hidden md:flex items-center gap-2">
            <a
              href="#laravel-code"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('laravel-code');
              }}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition flex items-center gap-1.5"
            >
              <Code2 className="w-3.5 h-3.5" />
              Ver CpfRule.php
            </a>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 overflow-x-auto py-2 -mb-px no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-slate-800 text-emerald-400 border border-slate-700/80 shadow-sm shadow-black/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
