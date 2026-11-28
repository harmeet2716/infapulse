import React, { useState } from 'react';
import { X, Key, ShieldCheck, Cpu, ExternalLink, Trash2, Sparkles } from 'lucide-react';

export default function SettingsModal({
  isOpen,
  onClose,
  apiKey,
  setApiKey,
  selectedModel,
  setSelectedModel,
  serverStatus
}) {
  const [localKey, setLocalKey] = useState(apiKey || '');
  const [showKey, setShowKey] = useState(false);

  if (!isOpen) return null;

  const isGemini = localKey && (localKey.startsWith('AQ.') || localKey.startsWith('AIza'));
  const isOpenAI = localKey && localKey.startsWith('sk-');

  const handleSave = () => {
    const trimmed = localKey.trim();
    setApiKey(trimmed);
    localStorage.setItem('humanizer_api_key', trimmed);

    // If switching to Gemini and current model is an OpenAI model, switch default model
    if ((trimmed.startsWith('AQ.') || trimmed.startsWith('AIza')) && !selectedModel.includes('gemini')) {
      setSelectedModel('gemini-3.5-flash-lite');
      localStorage.setItem('humanizer_selected_model', 'gemini-3.5-flash-lite');
    } else if (trimmed.startsWith('sk-') && selectedModel.includes('gemini')) {
      setSelectedModel('gpt-4o-mini');
      localStorage.setItem('humanizer_selected_model', 'gpt-4o-mini');
    }

    onClose();
  };

  const handleClear = () => {
    setLocalKey('');
    setApiKey('');
    localStorage.removeItem('humanizer_api_key');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 rounded-lg">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">AI Model & API Key</h3>
              <p className="text-xs text-slate-500">Google Gemini & OpenAI integration</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Status Banner */}
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300">
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-slate-800 dark:text-slate-200">
                {isGemini ? 'Google Gemini API Connected' : isOpenAI ? 'OpenAI API Connected' : apiKey ? 'Live LLM API Connected' : 'Server / Built-in Engine Active'}
              </p>
              <p className="mt-1 text-slate-500 dark:text-slate-400 leading-normal">
                {apiKey
                  ? 'Your API key is active and used directly to power natural humanized rewriting.'
                  : 'Keys can also be configured in .env on the server. Paste your Google Gemini or OpenAI key below.'}
              </p>
            </div>
          </div>

          {/* API Key input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                API Key (Google Gemini or OpenAI)
              </label>
              <div className="flex gap-2">
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5"
                >
                  Get Gemini Key <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={localKey}
                onChange={(e) => setLocalKey(e.target.value)}
                placeholder="AQ... (Gemini) or sk-... (OpenAI)"
                className="w-full pl-3.5 pr-20 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 font-mono focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium"
              >
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>
            {isGemini && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                ✓ Recognized Google Gemini Key format
              </p>
            )}
            {isOpenAI && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                ✓ Recognized OpenAI Key format
              </p>
            )}
          </div>

          {/* Model selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-brand-500" />
              Target AI Model
            </label>
            <select
              value={selectedModel}
              onChange={(e) => {
                setSelectedModel(e.target.value);
                localStorage.setItem('humanizer_selected_model', e.target.value);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            >
              <optgroup label="Google Gemini Models">
                <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash Lite (Recommended: Fast & Fluent)</option>
                <option value="gemini-3.6-flash">Gemini 3.6 Flash (High Reasoning & Rhythm)</option>
                <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite</option>
              </optgroup>
              <optgroup label="OpenAI Models">
                <option value="gpt-4o-mini">OpenAI gpt-4o-mini</option>
                <option value="gpt-4o">OpenAI gpt-4o</option>
              </optgroup>
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800">
          {apiKey ? (
            <button
              onClick={handleClear}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Key
            </button>
          ) : (
            <div></div>
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-500 rounded-lg shadow-sm shadow-brand-500/20 transition"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
