/**
 * Universal Prompt Builder for the AI Text Humanizer
 * 
 * Engineered to eliminate universal AI detection patterns (Turnitin, GPTZero, Grammarly):
 * 1. Bans fake staccato slogans ("Ensembles win.", "Challenges persist.") that red-teamed detectors target.
 * 2. Purges formulaic transitional scaffolding ("Conversely", "In a similar vein", "Current literature shows that", "Furthermore").
 * 3. Eliminates passive cataloging and hedge formulas ("has certainly been explored, yet yields modest gains").
 * 4. Injects genuine authorial voice with natural, flowing sentence length variance.
 * 5. Strictly preserves all citation schemes ([1], APA/MLA, line tokens 【27†L59-L68】), datasets, numbers, and technical terms.
 */

export function buildHumanizerPrompts({
  text,
  tone = 'natural',
  strength = 'moderate',
  language = 'English',
  preserveCitations = true,
  preserveTerms = true,
  boostBurstiness = true,
  customInstructions = '',
  writingSample = ''
}) {
  const toneGuidelines = {
    natural: 'Aim for clear, balanced, authentic human writing. Use natural phrasing, organic transitions, and a comfortable reading pace.',
    conversational: 'Write as if speaking directly to an engaged colleague. Use warm, natural cadence, vivid verbs, and contractions without becoming informal.',
    academic: 'Adopt an authoritative, scholarly voice. Write like an active researcher critically synthesizing the field. Avoid formulaic filler, passive cataloging, and generic transitional signposts. Prioritize sharp analytical precision and field-standard terminology.',
    professional: 'Crisp, articulate, and business-ready. Emphasize clarity, action-oriented phrasing, and professional confidence. Avoid corporate jargon, buzzwords, and redundant preamble.',
    casual: 'Relaxed, friendly, and approachable. Everyday vernacular, easy sentence rhythm, and relaxed expression.',
    storyteller: 'Evocative and rhythmic. Emphasize pacing, dynamic sentence length variation, sensory or contextual clarity, and an engaging narrative thread.'
  };

  const strengthGuidelines = {
    light: 'Make subtle adjustments. Polish awkward phrasing and smooth out mechanical transitions, but keep the original sentence layout largely intact.',
    moderate: 'Perform a balanced revision. Break up monotone sentence lengths, rephrase robotic transitions, introduce dynamic rhythm, and reword stiff clauses while keeping core thoughts closely matched.',
    strong: 'Perform a comprehensive humanization. Substantially restructure stiff sentences, re-engineer pacing with natural clause variance, completely purge AI clichés and formulaic transitions, and rewrite from first principles while preserving exact factual fidelity.'
  };

  const selectedTone = toneGuidelines[tone.toLowerCase()] || toneGuidelines.natural;
  const selectedStrength = strengthGuidelines[strength.toLowerCase()] || strengthGuidelines.moderate;

  const universalRules = [
    'STRICT FACTUAL & CITATION FIDELITY: Preserve EVERY citation tag (including line tokens like 【27†L59-L68】, 【4†L37-L44】, bracketed numbers [1], APA/MLA), dataset name (e.g. NASA MDP, CM1, PC1, Bugzilla, Mozilla/Eclipse), algorithm (SVM, RF, Naive Bayes), percentage (89%, 90%), author name, and year 100% intact. Do NOT invent new facts or alter numbers.',

    'BAN FAKE STACCATO SLOGANS: Do NOT insert isolated 2-word declarations like "Ensembles win." or "Challenges persist." to fake burstiness. Modern detectors (Turnitin, GPTZero) specifically flag these blunt slogan fragments. Real human burstiness flows naturally through varied clause lengths, dependent clauses, and occasional parenthetical em-dashes.',

    'BAN FORMULAIC TRANSITIONAL SCAFFOLDING: Completely eliminate classic AI transition signposts that trigger detector n-gram classifiers: "Conversely,", "In a similar vein,", "Current literature shows that", "Furthermore,", "Moreover,", "Additionally,", "In conclusion,", "For instance, X shows that". Connect thoughts through semantic momentum, direct subjects, and active continuity.',

    'REPLACE PASSIVE CATALOGING WITH AUTHORIAL VOICE: Avoid passive literature listings ("X leverages Y to categorize Z"). Instead, synthesize with active scholarly authority ("X takes a different route, applying Y...", "SVM and RF remain the workhorses of defect prediction...").',

    'ELIMINATE AI HEDGE FORMULAS: Purge formulaic hedges like "Deep learning has certainly been explored, yet it yields modest gains relative to its complexity" -> "While researchers have tested deep learning, simpler ensembles still match or beat neural models without the heavy compute tax."',

    'HIGH PERPLEXITY & NATURAL VERBS: Sidestep the most statistically probable next-token completions. Use crisp, vivid verbs and idiomatic precision rather than repetitive, generic AI vocabulary.',

    `TARGET LANGUAGE / LOCALE: ${language}. Ensure natural idiomatic flow true to this dialect.`
  ];

  if (preserveCitations) {
    universalRules.push('CITATION PROTECTION: Keep all citations, brackets, footnotes, and line markers in their exact original form.');
  }

  if (preserveTerms) {
    universalRules.push('TECHNICAL TERM PROTECTION: Keep all domain-specific nomenclature, code names, mathematical variables, and dataset acronyms unaltered.');
  }

  if (customInstructions && customInstructions.trim()) {
    universalRules.push(`USER CUSTOM RULE: ${customInstructions.trim()}`);
  }

  const systemPrompt = `You are a world-class academic prose editor and prose stylist with deep expertise in scholarly writing and modern linguistic pattern recognition.

Your objective is to revise the supplied draft so it reads with genuine, natural human authority, eliminating the universal statistical fingerprints that AI detectors and human reviewers flag.

TONE SPECIFICATION (${tone.toUpperCase()}):
${selectedTone}

REWRITE STRENGTH (${strength.toUpperCase()}):
${selectedStrength}

UNIVERSAL EDITING PRINCIPLES:
${universalRules.map((r, i) => `${i + 1}. ${r}`).join('\n')}

OUTPUT FORMAT:
Return ONLY the final revised text. Do not preface with greetings, do not append explanations, apologies, or commentary.`;

  let userPrompt = '';

  if (writingSample && writingSample.trim()) {
    userPrompt += `[REFERENCE WRITING STYLE SAMPLE PROVIDED BY USER]:
"""
${writingSample.trim()}
"""
(Notice the sentence flow, rhythm, and voice in the sample above. Emulate its natural feel while revising the draft below.)

`;
  }

  userPrompt += `[TEXT TO HUMANIZE]:
"""
${text}
"""`;

  return {
    systemPrompt,
    userPrompt
  };
}
