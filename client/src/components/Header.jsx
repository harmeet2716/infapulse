import React from 'react';
import { Feather, Key, UserCheck, Clock, Sun, Moon, Cpu } from 'lucide-react';

export default function Header({
  isDarkMode,
  setIsDarkMode,
  onOpenSettings,
  onOpenVoice,
  onOpenHistory,
  apiKey,
  hasPersonalVoice,
  historyCount
}) {
  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/25">
            <Feather className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Humanize<span className="text-brand-600 dark:text-brand-400">AI</span>
              </h1>
              <span className="px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800 rounded-md">
                v1.0
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              De-roboticize AI drafts into natural, rhythmic prose
            </p>
          </div>
        </div>

        {/* Actions & Navigation */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mode Pill */}
          <button
            onClick={onOpenSettings}
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full border transition ${
              apiKey
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                : 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-800 hover:bg-emerald-100'
            }`}
            title="Click to configure AI model & API key"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-medium">
              {apiKey?.startsWith('AQ.') || apiKey?.startsWith('AIza') ? 'Gemini AI Connected' : apiKey ? 'Live OpenAI' : 'Gemini Connected (.env)'}
            </span>
          </button>

          {/* Personal Voice Button */}
          <button
            onClick={onOpenVoice}
            className={`relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border transition ${
              hasPersonalVoice
                ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden sm:inline">My Voice</span>
            {hasPersonalVoice && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 absolute -top-0.5 -right-0.5" />
            )}
          </button>

          {/* History Drawer Trigger */}
          <button
            onClick={onOpenHistory}
            className="relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition"
            title="View draft history"
          >
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">History</span>
            {historyCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full font-bold">
                {historyCount}
              </span>
            )}
          </button>

          {/* Settings Trigger */}
          <button
            onClick={onOpenSettings}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 transition"
            title="Settings & API Key"
          >
            <Key className="w-4 h-4" />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 transition"
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </div>
    </header>
  );
}
