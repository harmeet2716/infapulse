import React, { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  RotateCcw,
  Sparkles,
  SplitSquareVertical,
  Edit3,
  CheckCheck
} from 'lucide-react';
import DiffViewer from './DiffViewer';

export default function OutputPanel({
  rewrittenText,
  setRewrittenText,
  originalText,
  isLoading,
  onRegenerate,
  canRegenerate,
  onUndo,
  canUndo,
  modelUsed
}) {
  const [activeTab, setActiveTab] = useState('text'); // 'text' | 'diff'
  const [copied, setCopied] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const wordCount = (rewrittenText.match(/\b\w+\b/g) || []).length;
  const charCount = rewrittenText.length;

  const handleCopy = async () => {
    if (!rewrittenText) return;
    try {
      await navigator.clipboard.writeText(rewrittenText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const handleExport = (format) => {
    if (!rewrittenText) return;
    const blob = new Blob([rewrittenText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `humanized-draft.${format === 'markdown' ? 'md' : 'txt'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportMenuOpen(false);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      {/* Panel Top Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        {/* Tab switchers: Final Text vs Visual Diff */}
        <div className="flex items-center gap-1 p-0.5 bg-slate-200/60 dark:bg-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('text')}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg transition ${
              activeTab === 'text'
                ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Humanized Text</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('diff')}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg transition ${
              activeTab === 'diff'
                ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <SplitSquareVertical className="w-3.5 h-3.5" />
            <span>Comparison (Diff)</span>
          </button>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1.5">
          {/* Undo */}
          {canUndo && (
            <button
              onClick={onUndo}
              className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              title="Undo last change"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Regenerate */}
          {canRegenerate && (
            <button
              onClick={onRegenerate}
              disabled={isLoading}
              className="p-1.5 text-slate-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/40 rounded-lg transition"
              title="Regenerate with current settings"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Export Dropdown */}
          {rewrittenText && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setExportMenuOpen(!exportMenuOpen)}
                className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                title="Download text file"
              >
                <Download className="w-3.5 h-3.5" />
              </button>

              {exportMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setExportMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-1.5 w-36 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-20 text-xs">
                    <button
                      onClick={() => handleExport('txt')}
                      className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                    >
                      Export as .TXT
                    </button>
                    <button
                      onClick={() => handleExport('markdown')}
                      className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                    >
                      Export as .MD
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Copy Button */}
          {rewrittenText && (
            <button
              type="button"
              onClick={handleCopy}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                copied
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400 hover:bg-brand-100'
              }`}
            >
              {copied ? (
                <>
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Panel Body */}
      <div className="flex-1 p-4 relative min-h-[350px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center space-y-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950 border border-brand-200 dark:border-brand-800 flex items-center justify-center text-brand-600 animate-pulse">
                <Sparkles className="w-6 h-6 animate-spin" />
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Crafting human cadence...
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Balancing rhythm, breaking robotic formulas, and preserving your facts.
              </p>
            </div>
          </div>
        ) : !rewrittenText ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center text-slate-400 dark:text-slate-500 text-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="font-medium text-slate-600 dark:text-slate-300">
              No rewritten draft yet
            </p>
            <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
              Paste your AI draft on the left, choose your desired tone and strength, then click <strong>Humanize Text</strong>.
            </p>
          </div>
        ) : activeTab === 'text' ? (
          <textarea
            value={rewrittenText}
            onChange={(e) => setRewrittenText(e.target.value)}
            placeholder="Humanized text will appear here. You can freely edit this draft directly..."
            className="w-full h-full bg-transparent border-none resize-none focus:outline-none text-sm md:text-base leading-relaxed text-slate-800 dark:text-slate-200 placeholder:text-slate-400"
          />
        ) : (
          <DiffViewer original={originalText} modified={rewrittenText} />
        )}
      </div>

      {/* Footer Stats */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 text-[11px] text-slate-500">
        <div className="flex items-center gap-3">
          <span>{wordCount} words</span>
          <span>•</span>
          <span>{charCount} characters</span>
        </div>
        {modelUsed && (
          <span className="text-slate-400 font-mono text-[10px] truncate max-w-[180px]">
            {modelUsed}
          </span>
        )}
      </div>
    </div>
  );
}
