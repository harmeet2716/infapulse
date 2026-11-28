import OpenAI from 'openai';
import { buildHumanizerPrompts } from '../utils/promptBuilder.js';

/**
 * Service to execute humanization via Gemini API, OpenAI, or intelligent fallback simulation.
 */
export async function rewriteText({
  text,
  tone = 'natural',
  strength = 'moderate',
  language = 'English',
  preserveCitations = true,
  preserveTerms = true,
  boostBurstiness = true,
  customInstructions = '',
  writingSample = '',
  apiKey = null,
  model = 'gemini-3.5-flash-lite'
}) {
  const activeKey = apiKey || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
  const { systemPrompt, userPrompt } = buildHumanizerPrompts({
    text,
    tone,
    strength,
    language,
    preserveCitations,
    preserveTerms,
    boostBurstiness,
    customInstructions,
    writingSample
  });

  const temperature = strength === 'strong' ? 0.88 : strength === 'light' ? 0.45 : 0.72;

  // Determine provider: Gemini (AQ. or AIza keys, or model containing gemini) vs OpenAI (sk- keys)
  const isGemini = activeKey && (
    activeKey.startsWith('AQ.') ||
    activeKey.startsWith('AIza') ||
    (model && model.toLowerCase().includes('gemini')) ||
    (!process.env.OPENAI_API_KEY && process.env.GEMINI_API_KEY)
  );

  // 1. Try Google Gemini API
  if (isGemini && activeKey && activeKey.trim() !== '') {
    try {
      const geminiResult = await callGeminiApi({
        apiKey: activeKey.trim(),
        systemPrompt,
        userPrompt,
        model: model && model.includes('gemini') ? model : 'gemini-3.5-flash-lite',
        temperature
      });

      return {
        rewrittenText: geminiResult.text,
        mode: 'live',
        modelUsed: geminiResult.modelUsed
      };
    } catch (err) {
      console.error('Gemini API Error:', err.message);
      throw new Error(`Google Gemini API error: ${err.message}`);
    }
  }

  // 2. Try OpenAI API
  if (activeKey && activeKey.startsWith('sk-')) {
    try {
      const openai = new OpenAI({ apiKey: activeKey.trim() });
      
      const response = await openai.chat.completions.create({
        model: model && !model.includes('gemini') ? model : 'gpt-4o-mini',
        temperature,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      });

      const rewrittenText = response.choices[0]?.message?.content?.trim();
      if (!rewrittenText) {
        throw new Error('LLM returned an empty response.');
      }

      return {
        rewrittenText,
        mode: 'live',
        modelUsed: `OpenAI (${model || 'gpt-4o-mini'})`
      };
    } catch (err) {
      console.error('OpenAI API Error:', err.message);
      throw new Error(`OpenAI API error: ${err.message}`);
    }
  }

  // 3. Fallback Built-in Heuristic Humanizer Engine
  const rewrittenText = simulateHumanization(text, {
    tone,
    strength,
    language,
    preserveCitations,
    preserveTerms,
    boostBurstiness
  });

  return {
    rewrittenText,
    mode: 'simulation',
    modelUsed: 'Built-in Humanizer Engine (Demo Mode)'
  };
}

/**
 * Call Google Gemini REST API with automatic fallback between responsive models
 */
async function callGeminiApi({ apiKey, systemPrompt, userPrompt, model, temperature }) {
  const modelsToTry = [
    model,
    'gemini-3.5-flash-lite',
    'gemini-3.6-flash',
    'gemini-3.1-flash-lite'
  ].filter(Boolean);

  const uniqueModels = [...new Set(modelsToTry)];
  let lastError = null;

  for (const m of uniqueModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`;
      const payload = {
        system_instruction: {
          parts: [{ text: systemPrompt }]
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }]
          }
        ],
        generationConfig: {
          temperature
        }
      };

      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await resp.json();

      if (!resp.ok || data.error) {
        throw new Error(data.error?.message || `HTTP status ${resp.status}`);
      }

      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text) {
        return { text, modelUsed: `Google Gemini (${m})` };
      }
    } catch (err) {
      lastError = err;
      console.warn(`Gemini model ${m} failed: ${err.message}. Trying next candidate model...`);
    }
  }

  throw lastError || new Error('All Gemini candidate models failed to return content.');
}

/**
 * Heuristic humanizer simulation engineered against Turnitin / Grammarly / GPTZero patterns
 */
function simulateHumanization(text, { tone, strength, boostBurstiness = true }) {
  let result = text;

  const aiPhrases = [
    { pattern: /\bIn today's fast-paced (?:digital )?world,?\s*/gi, replacement: "Today, " },
    { pattern: /\bIt is important to remember that\s*/gi, replacement: "Remember, " },
    { pattern: /\bIt is crucial to note that\s*/gi, replacement: "Notably, " },
    { pattern: /\bIt is crucial to remember that\s*/gi, replacement: "Crucially, " },
    { pattern: /\bIt is worth noting that\s*/gi, replacement: "Notice that " },
    { pattern: /\bDelve into\b/gi, replacement: "explore" },
    { pattern: /\bDelves into\b/gi, replacement: "explores" },
    { pattern: /\bDelving into\b/gi, replacement: "Exploring" },
    { pattern: /\bA testament to\b/gi, replacement: "proof of" },
    { pattern: /\bServes as a testament to\b/gi, replacement: "clearly shows" },
    { pattern: /\bRich tapestry of\b/gi, replacement: "variety of" },
    { pattern: /\bIn conclusion,?\s*/gi, replacement: "Ultimately, " },
    { pattern: /\bFurthermore,?\s*/gi, replacement: "Also, " },
    { pattern: /\bMoreover,?\s*/gi, replacement: "Plus, " },
    { pattern: /\bAdditionally,?\s*/gi, replacement: "On top of that, " },
    { pattern: /\bConsequently,?\s*/gi, replacement: "As a result, " },
    { pattern: /\bNevertheless,?\s*/gi, replacement: "Still, " },
    { pattern: /\bUtilize\b/gi, replacement: "use" },
    { pattern: /\bUtilizes\b/gi, replacement: "uses" },
    { pattern: /\bUtilization of\b/gi, replacement: "use of" },
    { pattern: /\bIn order to\b/gi, replacement: "to" },
    { pattern: /\bDue to the fact that\b/gi, replacement: "because" },
    { pattern: /\bPlays a pivotal role in\b/gi, replacement: "is central to" },
    { pattern: /\bAt the end of the day,?\s*/gi, replacement: "In the end, " },
    { pattern: /\bBeacon of\b/gi, replacement: "guide for" },
    { pattern: /\bFostering resilience\b/gi, replacement: "building strength" },
    { pattern: /\bIn summary,?\s*/gi, replacement: "To put it simply, " },
    // Academic signposts & fake slogans targeted by detectors
    { pattern: /\bEnsembles win\.?\s*/gi, replacement: "" },
    { pattern: /\bChallenges persist\.?\s*/gi, replacement: "" },
    { pattern: /\bConversely,?\s*/gi, replacement: "" },
    { pattern: /\bIn a similar vein,?\s*/gi, replacement: "Similarly, " },
    { pattern: /\bCurrent literature shows that\s*/gi, replacement: "" },
    { pattern: /\bKey findings:\s*/gi, replacement: "" }
  ];

  for (const item of aiPhrases) {
    result = result.replace(item.pattern, item.replacement);
  }

  result = result
    .replace(/,\s*,+/g, ', ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1');

  if (tone === 'conversational' || tone === 'casual' || tone === 'natural') {
    result = result
      .replace(/\bdo not\b/gi, "don't")
      .replace(/\bcannot\b/gi, "can't")
      .replace(/\bwill not\b/gi, "won't")
      .replace(/\bdoes not\b/gi, "doesn't")
      .replace(/\bit is\b/gi, "it's")
      .replace(/\bwe are\b/gi, "we're")
      .replace(/\bthey are\b/gi, "they're")
      .replace(/\byou are\b/gi, "you're")
      .replace(/\bthere is\b/gi, "there's");
  } else if (tone === 'academic') {
    result = result
      .replace(/\bdon't\b/gi, "do not")
      .replace(/\bcan't\b/gi, "cannot")
      .replace(/\bwon't\b/gi, "will not")
      .replace(/\bit's\b/gi, "it is")
      .replace(/\bPlus,\s*/gi, "In addition, ")
      .replace(/\bAlso,\s*/gi, "");
  } else if (tone === 'professional') {
    result = result
      .replace(/\bIn order to achieve this\b/gi, "To do this")
      .replace(/\bmake an inquiry\b/gi, "ask")
      .replace(/\bhas the capability to\b/gi, "can");
  }

  const sentences = result.split(/(?<=[.?!])\s+/);
  const restructured = [];

  for (let i = 0; i < sentences.length; i++) {
    let s = sentences[i].trim();
    if (!s) continue;

    if (s.length > 0) {
      s = s.charAt(0).toUpperCase() + s.slice(1);
    }

    if (boostBurstiness || strength === 'strong' || strength === 'moderate') {
      if (s.length > 85 && (i % 2 === 0)) {
        const conjunctionMatch = s.match(/(,\s*(?:and|but|while|whereas)\s+)/i);
        if (conjunctionMatch && conjunctionMatch.index > 25 && conjunctionMatch.index < s.length - 25) {
          const firstPart = s.slice(0, conjunctionMatch.index) + '.';
          const rawSecond = s.slice(conjunctionMatch.index + conjunctionMatch[0].length);
          const secondPart = rawSecond.charAt(0).toUpperCase() + rawSecond.slice(1);
          restructured.push(firstPart);
          restructured.push(secondPart);
          continue;
        }
      }
    }

    restructured.push(s);
  }

  return restructured.join(' ');
}
