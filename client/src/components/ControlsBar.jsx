import React from 'react';
import { Sparkles, Shield, Bookmark, Sliders, Globe, Wand2, Loader2 } from 'lucide-react';

const TONES = [
  { id: 'natural', label: 'Natural', description: 'Balanced, organic human cadence' },
  { id: 'conversational', label: 'Conversational', description: 'Warm, direct, engaging' },
  { id: 'academic', label: 'Academic', description: 'Rigorous, analytical, precise' },
  { id: 'professional', label: 'Professional', description: 'Crisp, articulate, workplace-ready' },
  { id: 'casual', label: 'Casual', description: 'Relaxed, friendly, approachable' },
  { id: 'storyteller', label: 'Storyteller', description: 'Evocative, rhythmic, narrative-driven' }
];

const STRENGTHS = [
  { id: 'light', label: 'Light', desc: 'Subtle flow polish' },
  { id: 'moderate', label: 'Moderate', desc: 'Balanced restructure' },
  { id: 'strong', label: 'Strong', desc: 'Deep humanization' }
];

const LANGUAGES = [
  { id: 'English (US)', label: 'English (US)' },
  { id: 'English (UK)', label: 'English (UK)' },
  { id: 'Indian English', label: 'Indian English' },
  { id: 'Spanish', label: 'Spanish (Español)' },
  { id: 'French', label: 'French (Français)' },
  { id: 'German', label: 'German (Deutsch)' }
];

export default function ControlsBar({
  tone,
  setTone,
  strength,
  setStrength,
  language,
  setLanguage,
  preserveCitations,
  setPreserveCitations,
  preserveTerms,
  setPreserveTerms,
  boostBurstiness,
  setBoostBurstiness,
  onHumanize,
  isLoading,
  canHumanize
}) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-4">
      {/* Top Row: Tone selector pills */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-brand-500" />
            Writing Style & Tone
          </label>
          <span className="text-[11px] text-slate-400 italic hidden sm:inline">
            {TONES.find(t => t.id === tone)?.description}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TONES.map((t) => {
            const active = tone === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTone(t.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-xl transition ${
                  active
                    ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/25 ring-2 ring-brand-500/20'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700/80'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Second Row: Strength, Language & Preservation Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 items-center">
        {/* Rewrite Strength */}
        <div className="md:col-span-4 flex items-center gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 shrink-0">
            Strength:
          </span>
          <div className="flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-xl w-full">
            {STRENGTHS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStrength(s.id)}
                className={`flex-1 py-1 text-[11px] font-medium rounded-lg transition ${
                  strength === s.id
                    ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
                title={s.desc}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Language selector */}
        <div className="md:col-span-3 flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full text-xs font-medium py-1.5 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-brand-500/30 cursor-pointer"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        {/* Preservation & Anti-Detection Toggles */}
        <div className="md:col-span-5 flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={preserveCitations}
              onChange={(e) => setPreserveCitations(e.target.checked)}
              className="w-3.5 h-3.5 text-brand-600 rounded border-slate-300 dark:border-slate-700 focus:ring-brand-500"
            />
            <Bookmark className="w-3 h-3 text-slate-400" />
            <span>Preserve Citations</span>
          </label>

          <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={preserveTerms}
              onChange={(e) => setPreserveTerms(e.target.checked)}
              className="w-3.5 h-3.5 text-brand-600 rounded border-slate-300 dark:border-slate-700 focus:ring-brand-500"
            />
            <Shield className="w-3 h-3 text-slate-400" />
            <span>Preserve Terms</span>
          </label>

          <label
            className="flex items-center gap-1.5 text-xs text-indigo-700 dark:text-indigo-300 font-medium cursor-pointer select-none"
            title="Enforces high sentence length variation and unpredictable phrasing to bypass Turnitin/GPTZero patterns"
          >
            <input
              type="checkbox"
              checked={boostBurstiness}
              onChange={(e) => setBoostBurstiness(e.target.checked)}
              className="w-3.5 h-3.5 text-indigo-600 rounded border-slate-300 dark:border-slate-700 focus:ring-indigo-500"
            />
            <Wand2 className="w-3 h-3 text-indigo-500" />
            <span>Max Burstiness</span>
          </label>
        </div>
      </div>

      {/* Humanize Button Row */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-[11px] text-slate-400 hidden sm:inline">
          Tip: Press <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded text-[10px] font-mono">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded text-[10px] font-mono">Enter</kbd> to humanize instantly
        </span>
        <button
          onClick={onHumanize}
          disabled={!canHumanize || isLoading}
          className={`w-full sm:w-auto ml-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-xs md:text-sm text-white shadow-md transition ${
            canHumanize && !isLoading
              ? 'bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-brand-500/25 active:scale-[0.98]'
              : 'bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed shadow-none'
          }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Humanizing Draft...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Humanize Text</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
