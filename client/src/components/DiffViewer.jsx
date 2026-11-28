import React from 'react';
import * as Diff from 'diff';

/**
 * Word-level visual diff viewer
 * Compares original AI text with humanized text, highlighting changes.
 */
export default function DiffViewer({ original = '', modified = '' }) {
  if (!original && !modified) {
    return (
      <div className="flex items-center justify-center h-full min-h-[300px] text-slate-400 dark:text-slate-500 text-sm">
        Enter original text and run humanization to see the visual comparison.
      </div>
    );
  }

  const diffResult = Diff.diffWordsWithSpace(original, modified);

  let additions = 0;
  let deletions = 0;

  diffResult.forEach(part => {
    if (part.added) additions += (part.value.match(/\b\w+\b/g) || []).length;
    if (part.removed) deletions += (part.value.match(/\b\w+\b/g) || []).length;
  });

  return (
    <div className="flex flex-col h-full">
      {/* Diff Legend & Stats */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            +{additions} words added/flowed
          </span>
          <span className="flex items-center gap-1.5 font-medium text-rose-600 dark:text-rose-400">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
            -{deletions} robotic/filler words removed
          </span>
        </div>
        <span className="text-slate-400 dark:text-slate-500 text-[11px]">
          Word-level diff
        </span>
      </div>

      {/* Diff Content */}
      <div className="flex-1 overflow-y-auto leading-relaxed text-sm md:text-base text-slate-800 dark:text-slate-200 font-sans whitespace-pre-wrap select-text pr-2">
        {diffResult.map((part, index) => {
          if (part.added) {
            return (
              <span
                key={index}
                className="diff-added inline"
                title="Added or smoothed phrasing"
              >
                {part.value}
              </span>
            );
          }
          if (part.removed) {
            return (
              <span
                key={index}
                className="diff-removed inline"
                title="Removed or replaced robotic phrasing"
              >
                {part.value}
              </span>
            );
          }
          return <span key={index}>{part.value}</span>;
        })}
      </div>
    </div>
  );
}
