/**
 * API service for AI Text Humanizer
 */

export async function rewriteDraft({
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
}) {
  const response = await fetch('/api/rewrite', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      text,
      tone,
      strength,
      language,
      preserveCitations,
      preserveTerms,
      boostBurstiness,
      customInstructions,
      writingSample,
      apiKey,
      model
    })
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Failed to rewrite text');
  }

  return data.data;
}

export async function analyzeDraft(text) {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ text })
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Failed to analyze text');
  }

  return data.metrics;
}

export async function checkServerHealth() {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) return { status: 'offline' };
    return await response.json();
  } catch (err) {
    return { status: 'offline', error: err.message };
  }
}
