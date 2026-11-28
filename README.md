# ✍️ AI Text Humanizer

An AI Text Humanizer that de-roboticizes stiff, formulaic AI drafts into natural, engaging, authentically human writing with dynamic sentence rhythm, tone controls, word-level visual diff comparison, and local-first privacy.

---

## 🌟 Key Features

1. **Two-Panel Responsive Editor**
   - Left panel: Input draft with character/word counter, reading time, paste from clipboard, and 1-click sample loaders (Business, Academic, Blog).
   - Right panel: Humanized output draft with live in-place editing and instant toggle to **Word-Level Visual Diff View**.

2. **Style & Tone Controls**
   - **Tones**: Natural, Conversational, Academic, Professional, Casual, Storyteller.
   - **Rewrite Strength**: Light (subtle polish), Moderate (balanced rhythm & transitions), Strong (deep restructuring).
   - **Language Nuance**: English (US), English (UK), Indian English, Spanish, French, German.
   - **Strict Preservation**: Independent toggles to lock Citations/References (`[1]`, `(Author, 2024)`) and Technical/Domain Terms.

3. **Humanization Engine & LLM Orchestration**
   - **OpenAI Live Integration**: Connect your own OpenAI API key via the in-app Settings modal or `.env` to use `gpt-4o-mini`, `gpt-4o`, etc.
   - **Zero-Friction Demo Mode**: Built-in intelligent heuristic engine that removes AI clichés (*"delve", "testament", "tapestry", "in conclusion", "furthermore"*) and adjusts contractions/cadence right out of the box without requiring an API key upfront.

4. **Burstiness & Readability Scorecard**
   - **Flesch Reading Ease & Grade Level**: Compares readability before and after.
   - **Sentence Rhythm & Variety ($\sigma$)**: Measures burstiness (standard deviation of sentence length)—the primary statistical marker of human vs AI writing.
   - **Word Efficiency**: Tracks trimmed filler words.

5. **Personal Voice & Preferences (Phase 4)**
   - Train the engine on your own voice: paste a short writing sample (100–300 words).
   - Set custom rules (e.g. *"Use clear Indian English"*, *"Keep paragraphs under 3 sentences"*).

6. **Local-First Privacy & Draft History**
   - Past humanized versions are automatically stored in browser `localStorage`.
   - 1-click restore or clear history.
   - Export drafts as `.txt` or `.md`.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v18+ or v22+)
- **npm** (v9+)

### Installation & Launch

Run both client and server concurrently from the project root:

```bash
# 1. Clone repository
git clone <repo-url>
cd peaceful-planck

# 2. Install all dependencies (root, backend, and frontend)
npm run install:all

# 3. Start development servers
npm run dev
```

- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5000](http://localhost:5000)
- **Health Check**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## ⚙️ Configuration

Create a `.env` file in the project root or configure keys directly via the UI Settings modal:

```env
PORT=5000
OPENAI_API_KEY=sk-...
```

---

## 📡 API Endpoints

### `POST /api/rewrite`
Humanizes text using the specified parameters.

**Request Body:**
```json
{
  "text": "In today's fast-paced world, the utilization of cloud architecture plays a pivotal role...",
  "tone": "conversational",
  "strength": "moderate",
  "language": "English (US)",
  "preserveCitations": true,
  "preserveTerms": true,
  "customInstructions": "Use clear Indian English",
  "writingSample": "Optional sample of user's personal writing..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "originalText": "...",
    "rewrittenText": "...",
    "mode": "live | simulation",
    "modelUsed": "gpt-4o-mini",
    "metrics": {
      "original": { "wordCount": 59, "fleschScore": 17, "rhythmVariance": 4.1 },
      "rewritten": { "wordCount": 49, "fleschScore": 68, "rhythmVariance": 8.6 }
    }
  }
}
```

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React, `diff`
- **Backend**: Node.js, Express, CORS, Dotenv, OpenAI SDK
- **Testing & Tooling**: Concurrently, PostCSS, Autoprefixer
