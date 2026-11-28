import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ControlsBar from './components/ControlsBar';
import EditorPanel from './components/EditorPanel';
import OutputPanel from './components/OutputPanel';
import MetricsBadge from './components/MetricsBadge';
import SettingsModal from './components/SettingsModal';
import PersonalVoiceModal from './components/PersonalVoiceModal';
import HistoryDrawer from './components/HistoryDrawer';
import { rewriteDraft, checkServerHealth } from './services/api';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function App() {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('humanizer_dark_mode');
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Editor states
  const [inputText, setInputText] = useState('');
  const [rewrittenText, setRewrittenText] = useState('');
  const [lastOriginalText, setLastOriginalText] = useState('');
  const [undoStack, setUndoStack] = useState([]);

  // Rewrite controls
  const [tone, setTone] = useState('natural');
  const [strength, setStrength] = useState('moderate');
  const [language, setLanguage] = useState('English (US)');
  const [preserveCitations, setPreserveCitations] = useState(true);
  const [preserveTerms, setPreserveTerms] = useState(true);
  const [boostBurstiness, setBoostBurstiness] = useState(true);

  // Personal voice & preferences
  const [writingSample, setWritingSample] = useState(() => {
    return localStorage.getItem('humanizer_writing_sample') || '';
  });
  const [customInstructions, setCustomInstructions] = useState(() => {
    return localStorage.getItem('humanizer_custom_instructions') || '';
  });

  // Settings & Keys
  const [apiKey, setApiKey] = useState(() => {
    return localStorage.getItem('humanizer_api_key') || localStorage.getItem('humanizer_openai_api_key') || '';
  });
  const [selectedModel, setSelectedModel] = useState(() => {
    return localStorage.getItem('humanizer_selected_model') || 'gemini-3.5-flash-lite';
  });

  // Metrics & History
  const [metrics, setMetrics] = useState({ original: null, rewritten: null });
  const [modelUsed, setModelUsed] = useState('');
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('humanizer_draft_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [serverStatus, setServerStatus] = useState('checking');

  // Sync dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('humanizer_dark_mode', String(isDarkMode));
  }, [isDarkMode]);

  // Check backend server on load
  useEffect(() => {
    checkServerHealth().then((res) => {
      setServerStatus(res.status === 'ok' ? 'online' : 'offline');
    });
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('humanizer_draft_history', JSON.stringify(history.slice(0, 30)));
  }, [history]);

  // Main Humanize Action
  const handleHumanize = async () => {
    if (!inputText || !inputText.trim() || isLoading) return;

    setIsLoading(true);
    setErrorMessage('');

    try {
      const result = await rewriteDraft({
        text: inputText,
        tone,
        strength,
        language,
        preserveCitations,
        preserveTerms,
        boostBurstiness,
        customInstructions,
        writingSample,
        apiKey: apiKey || null,
        model: selectedModel
      });

      // Save previous draft into undo stack if exists
      if (rewrittenText) {
        setUndoStack((prev) => [rewrittenText, ...prev.slice(0, 5)]);
      }

      setRewrittenText(result.rewrittenText);
      setLastOriginalText(inputText);
      setMetrics(result.metrics);
      setModelUsed(result.modelUsed);

      // Add to local history
      const newEntry = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        originalText: inputText,
        rewrittenText: result.rewrittenText,
        tone,
        strength,
        modelUsed: result.modelUsed,
        metrics: result.metrics
      };
      setHistory((prev) => [newEntry, ...prev]);
    } catch (err) {
      console.error('Humanize error:', err);
      setErrorMessage(err.message || 'Failed to humanize draft. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const [previous, ...rest] = undoStack;
    setRewrittenText(previous);
    setUndoStack(rest);
  };

  const handleSelectSample = (sample) => {
    setInputText(sample.text);
    if (sample.tone) setTone(sample.tone);
    setErrorMessage('');
  };

  const handleRestoreFromHistory = (item) => {
    setInputText(item.originalText);
    setRewrittenText(item.rewrittenText);
    setLastOriginalText(item.originalText);
    if (item.tone) setTone(item.tone);
    if (item.metrics) setMetrics(item.metrics);
    if (item.modelUsed) setModelUsed(item.modelUsed);
    setIsHistoryOpen(false);
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('humanizer_draft_history');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Navigation Header */}
      <Header
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenVoice={() => setIsVoiceOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        apiKey={apiKey}
        hasPersonalVoice={Boolean(writingSample || customInstructions)}
        historyCount={history.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Error notification banner */}
        {errorMessage && (
          <div className="flex items-center justify-between p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-xl text-xs md:text-sm text-rose-700 dark:text-rose-300">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage('')}
              className="text-xs font-semibold hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Controls Toolbar */}
        <ControlsBar
          tone={tone}
          setTone={setTone}
          strength={strength}
          setStrength={setStrength}
          language={language}
          setLanguage={setLanguage}
          preserveCitations={preserveCitations}
          setPreserveCitations={setPreserveCitations}
          preserveTerms={preserveTerms}
          setPreserveTerms={setPreserveTerms}
          boostBurstiness={boostBurstiness}
          setBoostBurstiness={setBoostBurstiness}
          onHumanize={handleHumanize}
          isLoading={isLoading}
          canHumanize={Boolean(inputText && inputText.trim())}
        />

        {/* Readability & Rhythm Metrics Bar */}
        <MetricsBadge
          originalMetrics={metrics.original}
          rewrittenMetrics={metrics.rewritten}
        />

        {/* Two-Panel Responsive Editor Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 min-h-[500px]">
          {/* Left Panel: Original Draft */}
          <EditorPanel
            inputText={inputText}
            setInputText={setInputText}
            onHumanize={handleHumanize}
            onSelectSample={handleSelectSample}
          />

          {/* Right Panel: Humanized Output & Visual Diff */}
          <OutputPanel
            rewrittenText={rewrittenText}
            setRewrittenText={setRewrittenText}
            originalText={lastOriginalText || inputText}
            isLoading={isLoading}
            onRegenerate={handleHumanize}
            canRegenerate={Boolean(inputText && inputText.trim())}
            onUndo={handleUndo}
            canUndo={undoStack.length > 0}
            modelUsed={modelUsed}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
        <p>
          AI Text Humanizer • Powered by LLM Natural Cadence & Rhythm Engine • Private & Local-First
        </p>
      </footer>

      {/* Modals & Drawers */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={apiKey}
        setApiKey={setApiKey}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
        serverStatus={serverStatus}
      />

      <PersonalVoiceModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        writingSample={writingSample}
        setWritingSample={setWritingSample}
        customInstructions={customInstructions}
        setCustomInstructions={setCustomInstructions}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onRestore={handleRestoreFromHistory}
        onClearHistory={handleClearHistory}
      />
    </div>
  );
}
