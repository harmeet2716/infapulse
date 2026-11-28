/**
 * Writing Quality, Naturalness & Linguistic Diversity Analyzer
 * 
 * Provides an objective, constructive evaluation of writing quality:
 * - Naturalness & Prose Quality Score (0–100%)
 * - Cliché & Filler Density (e.g. "delve into", "rich tapestry", "testament to", "furthermore")
 * - Sentence Rhythm & Variety (Burstiness σ)
 * - Vocabulary Diversity (Perplexity / Type-Token Ratio)
 * - Readability Grade Level (Flesch-Kincaid)
 */

// Formulaic AI transition markers and cliches that degrade writing quality
const CLICHE_MARKERS = [
  { phrase: "In today's fast-paced world", regex: /\bIn today's fast-paced world\b/i },
  { phrase: "It is important to remember that", regex: /\bIt is important to remember that\b/i },
  { phrase: "It is crucial to note that", regex: /\bIt is crucial to (?:note|remember) that\b/i },
  { phrase: "It is worth noting that", regex: /\bIt is worth noting that\b/i },
  { phrase: "Delve into", regex: /\bDelve(?:s|d|ing)? into\b/i },
  { phrase: "Testament to", regex: /\b(?:Serves as a )?testament to\b/i },
  { phrase: "Rich tapestry", regex: /\bRich tapestry of\b/i },
  { phrase: "In conclusion", regex: /\bIn conclusion\b/i },
  { phrase: "Furthermore", regex: /\bFurthermore\b/i },
  { phrase: "Moreover", regex: /\bMoreover\b/i },
  { phrase: "Additionally", regex: /\bAdditionally\b/i },
  { phrase: "Consequently", regex: /\bConsequently\b/i },
  { phrase: "Plays a pivotal role in", regex: /\bPlays a pivotal role in\b/i },
  { phrase: "Beacon of", regex: /\bBeacon of\b/i },
  { phrase: "In summary", regex: /\bIn summary\b/i },
  { phrase: "Fostering resilience", regex: /\bFostering resilience\b/i },
  { phrase: "At the end of the day", regex: /\bAt the end of the day\b/i },
  { phrase: "Due to the fact that", regex: /\bDue to the fact that\b/i },
  { phrase: "Cross-functional synergy", regex: /\bCross-functional synergy\b/i }
];

export function analyzeTextMetrics(text = '') {
  if (!text || !text.trim()) {
    return {
      wordCount: 0,
      charCount: 0,
      sentenceCount: 0,
      readingTimeMinutes: 0,
      fleschScore: 0,
      fleschGrade: 'N/A',
      rhythmVariance: 0,
      avgSentenceLength: 0,
      burstinessRating: 'N/A',
      perplexityScore: 0,
      clichesFound: [],
      clichesCount: 0,
      naturalnessScore: 0,
      naturalnessRating: 'N/A',
      // Maintained for backward compatibility as heuristic proxy
      aiRiskScore: 0,
      aiRiskLevel: 'N/A'
    };
  }

  const cleanText = text.trim();
  const charCount = cleanText.length;

  const words = cleanText.match(/\b[A-Za-z0-9'-]+\b/g) || [];
  const wordCount = words.length;

  if (wordCount === 0) {
    return {
      wordCount: 0,
      charCount,
      sentenceCount: 0,
      readingTimeMinutes: 0,
      fleschScore: 0,
      fleschGrade: 'N/A',
      rhythmVariance: 0,
      avgSentenceLength: 0,
      burstinessRating: 'N/A',
      perplexityScore: 0,
      clichesFound: [],
      clichesCount: 0,
      naturalnessScore: 0,
      naturalnessRating: 'N/A',
      aiRiskScore: 0,
      aiRiskLevel: 'N/A'
    };
  }

  // Sentences split
  const sentences = cleanText
    .split(/(?<=[.?!])\s+(?=[A-Z0-9])/g)
    .map(s => s.trim())
    .filter(s => s.length > 0);

  const sentenceCount = Math.max(sentences.length, 1);

  const sentenceLengths = sentences.map(s => {
    const w = s.match(/\b[A-Za-z0-9'-]+\b/g);
    return w ? w.length : 0;
  });

  const avgSentenceLength = Math.round((wordCount / sentenceCount) * 10) / 10;

  // 1. Sentence Burstiness / Rhythm Variety (Standard Deviation)
  let rhythmVariance = 0;
  if (sentenceLengths.length > 1) {
    const mean = wordCount / sentenceCount;
    const variance = sentenceLengths.reduce((acc, len) => acc + Math.pow(len - mean, 2), 0) / sentenceLengths.length;
    rhythmVariance = Math.round(Math.sqrt(variance) * 10) / 10;
  }

  let burstinessRating = 'Flat Rhythm (Low Variety)';
  if (rhythmVariance >= 6.0) {
    burstinessRating = 'Dynamic & Bursty (High Variety)';
  } else if (rhythmVariance >= 3.8) {
    burstinessRating = 'Moderate Sentence Variety';
  }

  // 2. Vocabulary Diversity / Lexical Richness (Type-Token Ratio)
  const uniqueWords = new Set(words.map(w => w.toLowerCase()));
  const typeTokenRatio = uniqueWords.size / wordCount;
  let perplexityScore = Math.min(100, Math.round(typeTokenRatio * 115));

  // 3. Scan for Overused Clichés & Filler
  const clichesFound = [];
  for (const marker of CLICHE_MARKERS) {
    if (marker.regex.test(cleanText)) {
      clichesFound.push(marker.phrase);
    }
  }
  const clichesCount = clichesFound.length;

  // 4. Readability Score (Flesch Reading Ease)
  let totalSyllables = 0;
  for (const word of words) {
    totalSyllables += countSyllables(word);
  }
  const ASL = wordCount / sentenceCount;
  const ASW = totalSyllables / wordCount;
  let fleschScore = 206.835 - (1.015 * ASL) - (84.6 * ASW);
  fleschScore = Math.max(0, Math.min(100, Math.round(fleschScore)));

  let fleschGrade = 'Standard';
  if (fleschScore >= 90) fleschGrade = 'Very Easy (5th Grade)';
  else if (fleschScore >= 80) fleschGrade = 'Easy (6th Grade)';
  else if (fleschScore >= 70) fleschGrade = 'Fairly Easy (7th Grade)';
  else if (fleschScore >= 60) fleschGrade = 'Standard (8th-9th Grade)';
  else if (fleschScore >= 50) fleschGrade = 'Fairly Difficult (High School)';
  else if (fleschScore >= 30) fleschGrade = 'Difficult (College)';
  else fleschGrade = 'Very Difficult (Graduate)';

  // 5. Objective Writing Naturalness & Quality Score (0–100%)
  // A constructive measure of writing quality:
  // - Starts at 85 baseline
  // - Deducts 12 points per cliché found
  // - Deducts 15 points if sentence length variance is flat (< 3.0)
  // - Deducts 10 points if vocabulary is excessively repetitive (TTR < 0.55)
  // - Awards up to +15 points for rich burstiness (σ >= 4.5)
  let qualityPoints = 85;

  // Cliché penalty
  qualityPoints -= (clichesCount * 14);

  // Variety modifier
  if (rhythmVariance >= 5.0) {
    qualityPoints += 12;
  } else if (rhythmVariance >= 3.8) {
    qualityPoints += 5;
  } else if (rhythmVariance < 2.5 && sentenceCount > 2) {
    qualityPoints -= 16;
  }

  // Vocabulary diversity modifier
  if (typeTokenRatio < 0.55 && wordCount > 35) {
    qualityPoints -= 12;
  } else if (typeTokenRatio > 0.72) {
    qualityPoints += 5;
  }

  const naturalnessScore = Math.max(10, Math.min(98, Math.round(qualityPoints)));

  let naturalnessRating = 'Moderate Polish';
  if (naturalnessScore >= 85) {
    naturalnessRating = 'Excellent Natural Cadence';
  } else if (naturalnessScore >= 70) {
    naturalnessRating = 'Good Flow & Clarity';
  } else if (naturalnessScore >= 50) {
    naturalnessRating = 'Needs Polish (Clichés / Monotony)';
  } else {
    naturalnessRating = 'Formulaic / Heavy AI Cadence';
  }

  // Heuristic proxy equivalent (inverse of naturalness for legacy UI needs)
  const aiRiskScore = Math.max(5, Math.min(95, 100 - naturalnessScore));
  const aiRiskLevel = naturalnessScore >= 80 ? 'Low Risk (Human-like)' : naturalnessScore >= 55 ? 'Moderate Polish' : 'Formulaic Draft';

  const readingTimeMinutes = Math.max(0.1, Math.round((wordCount / 225) * 10) / 10);

  return {
    wordCount,
    charCount,
    sentenceCount,
    readingTimeMinutes,
    fleschScore,
    fleschGrade,
    rhythmVariance, // burstiness σ
    avgSentenceLength,
    burstinessRating,
    perplexityScore,
    clichesFound,
    clichesCount,
    naturalnessScore,
    naturalnessRating,
    aiRiskScore,
    aiRiskLevel
  };
}

function countSyllables(word) {
  const w = word.toLowerCase().replace(/(?:[^laeiouy]|ed|es|e)$/, '').replace(/^y/, '');
  const matches = w.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(matches.length, 1) : 1;
}
