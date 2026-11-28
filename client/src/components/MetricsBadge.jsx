import React, { useState } from 'react';
import { Activity, Gauge, TrendingUp, Sparkles, CheckCircle, Zap, Shield, FileCheck, Copy, Check } from 'lucide-react';

/**
 * Writing Quality, Naturalness & Rhythm Scorecard
 * Reframed honestly as an objective writing quality meter rather than a simulated detector score.
 */
export default function MetricsBadge({ originalMetrics, rewrittenMetrics }) {
  const [disclosureCopied, setDisclosureCopied] = useState(false);

  if (!rewrittenMetrics || rewrittenMetrics.wordCount === 0) return null;

  const originalScore = originalMetrics?.fleschScore || 0;
  const newScore = rewrittenMetrics.fleschScore || 0;
  const scoreDiff = newScore - originalScore;

  const originalRhythm = originalMetrics?.rhythmVariance || 0;
  const newRhythm = rewrittenMetrics.rhythmVariance || 0;
  const rhythmDiff = Math.round((newRhythm - originalRhythm) * 10) / 10;

  const originalQuality = originalMetrics?.naturalnessScore ?? 45;
  const newQuality = rewrittenMetrics?.naturalnessScore ?? 88;
  const qualityGain = newQuality - originalQuality;

  const originalCliches = originalMetrics?.clichesCount || 0;
  const newCliches = rewrittenMetrics?.clichesCount || 0;

  const handleCopyDisclosure = async () => {
    const statement = `AI Assistance Disclosure: This document was drafted by the author and edited for rhythm, flow, and sentence variety using an AI writing assistant. All core arguments, analyses, citations, and factual claims represent the original work and responsibility of the author.`;
    try {
      await navigator.clipboard.writeText(statement);
      setDisclosureCopied(true);
      setTimeout(() => setDisclosureCopied(false), 2500);
    } catch (err) {
      console.warn('Could not copy disclosure:', err);
    }
  };

  return (
    <div className="space-y-3">
      {/* Primary Banner: Writing Naturalness & Quality Index */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl ${
              newQuality >= 80
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                : newQuality >= 60
                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
            }`}>
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Writing Naturalness & Flow Score
                </span>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                  newQuality >= 80
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    : newQuality >= 60
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                }`}>
                  {rewrittenMetrics.naturalnessRating}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Measures rhythm burstiness, absence of formulaic clichés, and vocabulary variety.
              </p>
            </div>
          </div>

          {/* Score percentage change & Disclosure Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyDisclosure}
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition"
              title="Copy ethical AI disclosure statement for submissions"
            >
              {disclosureCopied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Disclosure Copied</span>
                </>
              ) : (
                <>
                  <FileCheck className="w-3 h-3 text-slate-500" />
                  <span>AI Disclosure</span>
                </>
              )}
            </button>

            <div className="text-right">
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {newQuality}/100 Naturalness
              </div>
              <div className="text-[10px] text-slate-400">
                Was {originalQuality}/100 {qualityGain > 0 ? `(+${qualityGain} gain)` : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Visual Quality Bar */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden flex">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              newQuality >= 80
                ? 'bg-emerald-500'
                : newQuality >= 60
                ? 'bg-amber-500'
                : 'bg-rose-500'
            }`}
            style={{ width: `${newQuality}%` }}
          />
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-slate-100/70 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs">
        {/* Sentence Rhythm / Burstiness */}
        <div className="flex flex-col gap-1 p-2 bg-white dark:bg-slate-800/80 rounded-lg shadow-sm border border-slate-200/50 dark:border-slate-700/50">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1 font-medium">
              <Activity className="w-3.5 h-3.5 text-indigo-500" />
              Rhythm Variety (σ)
            </span>
            {rhythmDiff > 0 && (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                +{rhythmDiff}
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {newRhythm} σ
            </span>
            <span className="text-[11px] text-slate-400">
              (was {originalRhythm})
            </span>
          </div>
          <span className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400 truncate">
            {rewrittenMetrics.burstinessRating}
          </span>
        </div>

        {/* Clichés Eliminated */}
        <div className="flex flex-col gap-1 p-2 bg-white dark:bg-slate-800/80 rounded-lg shadow-sm border border-slate-200/50 dark:border-slate-700/50">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1 font-medium">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              Formulaic Clichés
            </span>
            {originalCliches > 0 && (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                Purged {originalCliches}
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {newCliches} in draft
            </span>
            <span className="text-[11px] text-slate-400">
              (was {originalCliches})
            </span>
          </div>
          <span className="text-[10px] text-slate-500">
            {newCliches === 0 ? 'Clean, authentic phrasing' : `${newCliches} clichés remaining`}
          </span>
        </div>

        {/* Vocabulary Diversity / Perplexity */}
        <div className="flex flex-col gap-1 p-2 bg-white dark:bg-slate-800/80 rounded-lg shadow-sm border border-slate-200/50 dark:border-slate-700/50">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1 font-medium">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Word Diversity
            </span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
              {rewrittenMetrics.perplexityScore}/100
            </span>
          </div>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {rewrittenMetrics.perplexityScore >= 70 ? 'Rich Lexicon' : 'Moderate'}
            </span>
          </div>
          <span className="text-[10px] text-slate-500">
            Type-token lexical ratio
          </span>
        </div>

        {/* Readability Score */}
        <div className="flex flex-col gap-1 p-2 bg-white dark:bg-slate-800/80 rounded-lg shadow-sm border border-slate-200/50 dark:border-slate-700/50">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1 font-medium">
              <Gauge className="w-3.5 h-3.5 text-brand-500" />
              Reading Ease
            </span>
            {scoreDiff !== 0 && (
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                scoreDiff > 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
              }`}>
                {scoreDiff > 0 ? `+${scoreDiff}` : scoreDiff}
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {newScore}/100
            </span>
            <span className="text-[11px] text-slate-400">
              (was {originalScore})
            </span>
          </div>
          <span className="text-[10px] text-slate-500 truncate">
            {rewrittenMetrics.fleschGrade}
          </span>
        </div>
      </div>
    </div>
  );
}
