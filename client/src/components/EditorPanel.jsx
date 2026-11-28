import React from 'react';
import { Trash2, Clipboard, FileText, ChevronDown } from 'lucide-react';
import { SAMPLE_TEXTS } from '../utils/sampleTexts';

export default function EditorPanel({
  inputText,
  setInputText,
  onHumanize,
  onSelectSample
}) {
  const [showSamples, setShowSamples] = React.useState(false);

  const wordCount = (inputText.match(/\b\w+\b/g) || []).length;
  const charCount = inputText.length;

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputText(text);
      }
    } catch (err) {
      console.warn('Clipboard read failed:', err);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onHumanize();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      {/* Panel Top Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-rose-500/80" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Original AI Draft
          </h2>
        </div>

        <div className="flex items-center gap-1.5 relative">
          {/* Sample texts dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSamples(!showSamples)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/50 hover:bg-brand-100 dark:hover:bg-brand-900/50 rounded-lg transition"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Sample Text</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {showSamples && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowSamples(false)}
                />
                <div className="absolute right-0 mt-1.5 w-52 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-20 text-xs">
                  <div className="px-3 py-1 font-semibold text-[10px] uppercase text-slate-400 tracking-wider">
                    Select a sample draft
                  </div>
                  {SAMPLE_TEXTS.map((sample) => (
                    <button
                      key={sample.id}
                      onClick={() => {
                        onSelectSample(sample);
                        setShowSamples(false);
                      }}
                      className="w-full text-left px-3 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition flex flex-col"
                    >
                      <span className="font-medium">{sample.title}</span>
                      <span className="text-[10px] text-slate-400 capitalize">{sample.tone} tone</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Paste Button */}
          <button
            type="button"
            onClick={handlePaste}
            className="p-1.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
            title="Paste from clipboard"
          >
            <Clipboard className="w-3.5 h-3.5" />
          </button>

          {/* Clear Button */}
          {inputText && (
            <button
              type="button"
              onClick={() => setInputText('')}
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition"
              title="Clear text"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Text Area */}
      <div className="flex-1 p-4 relative min-h-[350px]">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste your AI-generated draft here (from ChatGPT, Claude, Gemini, etc.), or type your initial notes..."
          className="w-full h-full bg-transparent border-none resize-none focus:outline-none text-sm md:text-base leading-relaxed text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />
      </div>

      {/* Footer Stats */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 text-[11px] text-slate-500">
        <div className="flex items-center gap-3">
          <span>{wordCount} words</span>
          <span>•</span>
          <span>{charCount} characters</span>
        </div>
        <span className="text-slate-400">
          Max 25,000 chars
        </span>
      </div>
    </div>
  );
}
