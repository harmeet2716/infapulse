import React, { useState } from 'react';
import { X, Sparkles, UserCheck, BookOpen, RotateCcw } from 'lucide-react';

export default function PersonalVoiceModal({
  isOpen,
  onClose,
  writingSample,
  setWritingSample,
  customInstructions,
  setCustomInstructions
}) {
  const [localSample, setLocalSample] = useState(writingSample || '');
  const [localInstructions, setLocalInstructions] = useState(customInstructions || '');

  if (!isOpen) return null;

  const presets = [
    {
      title: 'Clear Indian English',
      instructions: 'Use natural Indian English phrasing with polite, articulate sentence flow, avoiding excessive American colloquialisms.'
    },
    {
      title: 'Punchy Tech Founder',
      instructions: 'Write with crisp, direct, high-impact phrasing. Keep paragraphs under 3 sentences. No fluff.'
    },
    {
      title: 'Thoughtful Essayist',
      instructions: 'Adopt a reflective, engaging cadence with rich varied rhythm and evocative vocabulary.'
    }
  ];

  const handleSave = () => {
    setWritingSample(localSample);
    setCustomInstructions(localInstructions);
    localStorage.setItem('humanizer_writing_sample', localSample);
    localStorage.setItem('humanizer_custom_instructions', localInstructions);
    onClose();
  };

  const handleReset = () => {
    setLocalSample('');
    setLocalInstructions('');
    setWritingSample('');
    setCustomInstructions('');
    localStorage.removeItem('humanizer_writing_sample');
    localStorage.removeItem('humanizer_custom_instructions');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">Personal Voice & Preferences</h3>
              <p className="text-xs text-slate-500">Train the rewrite engine to match your authentic voice</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Writing Sample */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                Sample of Your Own Writing (Optional)
              </label>
              <span className="text-[11px] text-slate-400">
                {(localSample.match(/\b\w+\b/g) || []).length} words
              </span>
            </div>
            <textarea
              rows={4}
              value={localSample}
              onChange={(e) => setLocalSample(e.target.value)}
              placeholder="Paste a short excerpt (100–300 words) from an email, article, or essay you wrote yourself. The engine will mirror your cadence, sentence variety, and personality."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs md:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none leading-relaxed placeholder:text-slate-400"
            />
          </div>

          {/* Quick Presets */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-500" />
              Quick Style Presets
            </label>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLocalInstructions(preset.instructions)}
                  className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                >
                  {preset.title}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Instruction */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Custom Editing Rule
            </label>
            <input
              type="text"
              value={localInstructions}
              onChange={(e) => setLocalInstructions(e.target.value)}
              placeholder="e.g. 'Use clear Indian English', 'Avoid all adverbs', 'Keep it concise'"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs md:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800">
          {(localSample || localInstructions) ? (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-rose-600 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          ) : <div />}
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm shadow-indigo-500/20 transition"
            >
              Save Voice Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
