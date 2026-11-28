import express from 'express';
import { rewriteText } from '../services/llmService.js';
import { analyzeTextMetrics } from '../services/readability.js';

const router = express.Router();

/**
 * POST /api/rewrite
 * Humanizes text with the specified options.
 */
router.post('/rewrite', async (req, res) => {
  try {
    const {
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
      model = 'gpt-4o-mini'
    } = req.body;

    // Server-side validation
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Text input is required and cannot be empty.'
      });
    }

    if (text.length > 25000) {
      return res.status(400).json({
        success: false,
        error: 'Text exceeds the 25,000 character limit. Please shorten your draft.'
      });
    }

    const validTones = ['natural', 'conversational', 'academic', 'professional', 'casual', 'storyteller'];
    const validStrengths = ['light', 'moderate', 'strong'];

    const normalizedTone = validTones.includes(tone?.toLowerCase()) ? tone.toLowerCase() : 'natural';
    const normalizedStrength = validStrengths.includes(strength?.toLowerCase()) ? strength.toLowerCase() : 'moderate';

    // Call Humanizer Engine
    const { rewrittenText, mode, modelUsed } = await rewriteText({
      text: text.trim(),
      tone: normalizedTone,
      strength: normalizedStrength,
      language: language || 'English',
      preserveCitations: Boolean(preserveCitations),
      preserveTerms: Boolean(preserveTerms),
      boostBurstiness: Boolean(boostBurstiness),
      customInstructions: customInstructions ? String(customInstructions).slice(0, 500) : '',
      writingSample: writingSample ? String(writingSample).slice(0, 3000) : '',
      apiKey,
      model
    });

    // Compute readability and rhythm metrics
    const originalMetrics = analyzeTextMetrics(text);
    const rewrittenMetrics = analyzeTextMetrics(rewrittenText);

    return res.json({
      success: true,
      data: {
        originalText: text,
        rewrittenText,
        mode,
        modelUsed,
        options: {
          tone: normalizedTone,
          strength: normalizedStrength,
          language,
          preserveCitations,
          preserveTerms
        },
        metrics: {
          original: originalMetrics,
          rewritten: rewrittenMetrics
        }
      }
    });
  } catch (error) {
    console.error('Error in /api/rewrite:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'An unexpected error occurred while humanizing the text.'
    });
  }
});

/**
 * POST /api/analyze
 * Quick metrics computation without rewriting.
 */
router.post('/analyze', (req, res) => {
  try {
    const { text = '' } = req.body;
    const metrics = analyzeTextMetrics(text);
    return res.json({ success: true, metrics });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
