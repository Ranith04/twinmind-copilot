# TwinMind Copilot

An AI-powered meeting assistant that provides live transcription, intelligent suggestions, and contextual chat support during conversations.

![TwinMind Copilot](https://img.shields.io/badge/Next.js-14-black?logo=next.js) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript) ![Groq](https://img.shields.io/badge/Groq-API-orange)

## Features

- **Live Transcription**: Real-time audio capture with Groq Whisper (30-second auto-chunking)
- **Smart Suggestions**: AI-generated contextual suggestions (questions, answers, fact-checks, talking points, clarifications)
- **Streaming Chat**: Interactive assistant with full transcript context and markdown rendering
- **Customizable Prompts**: Edit all AI prompts and context windows via Settings
- **Session Export**: Download complete session data (transcript, suggestions, chat) as JSON
- **Auto-Save Settings**: API key and preferences persist to localStorage

## Quick Start

### 1. Installation

```bash
cd twinmind-copilot
npm install
```

### 2. Get Your Groq API Key

1. Visit [console.groq.com](https://console.groq.com)
2. Sign up / Log in
3. Create a new API key
4. Copy it to clipboard

### 3. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Configure API Key

On first launch, the Settings modal will auto-open:
- Paste your Groq API key
- Click "Save Settings"
- You're ready to go!

### 5. Start Recording

Click the green "Start Recording" button in the left panel to begin transcribing audio.

## Stack Choices

### Core Framework: **Next.js 14 (App Router)**

**Why?** Modern React framework with built-in optimizations, server components, and excellent TypeScript support. App Router provides better code organization and data fetching patterns.

### Language: **TypeScript**

**Why?** Type safety prevents runtime errors, improves IDE autocomplete, and makes refactoring safer. Critical for a production app with complex state management.

### Styling: **Tailwind CSS**

**Why?** Rapid UI development with utility classes, built-in dark theme support, and excellent performance (purges unused CSS). No CSS-in-JS overhead.

### AI Provider: **Groq**

**Why?** 
- **Speed**: 500+ tokens/sec (vs OpenAI's ~50)
- **Cost**: $0.15/1M input, $0.60/1M output (cheaper than GPT-4)
- **Quality**: `openai/gpt-oss-120b` model provides excellent reasoning
- **Whisper**: Fast, accurate transcription at $0.111/hour

### State Management: **Zustand**

**Why?** Lightweight (1KB), simple API, no boilerplate, excellent TypeScript support, and built-in persistence middleware. Cleaner than Redux/Context for this use case.

### Icons: **react-icons (Feather)**

**Why?** Consistent icon set, tree-shakeable, no separate icon library needed.

## Prompt Engineering Strategy

### Context Window Sizes

**Suggestion Context Window: 5 chunks (default)**
- **Rationale**: Captures ~2.5 minutes of recent conversation (at 30s/chunk)
- **Tradeoff**: Larger windows (10+) risk including stale context, confusing the model
- **Result**: Suggestions stay relevant to *current* discussion flow

**Chat Context Window: 10 chunks (default)**  
- **Rationale**: Provides ~5 minutes of context for answering questions
- **Tradeoff**: Smaller windows lose important earlier context, larger windows hit token limits
- **Result**: Balances completeness vs. API cost/latency

### Suggestion Prompt Design

**Key Decisions:**

1. **JSON-Only Output**: Forces structured responses, prevents rambling
   ```
   Return ONLY valid JSON: { "suggestions": [...] }
   ```

2. **Complete Sentences**: Preview text must be self-contained
   ```
   ✓ "The Q3 revenue of $2.3M differs from last week's $2.5M - worth verifying"
   ✗ "Check revenue" (too vague)
   ```

3. **Strategic Type Selection**: Model chooses type based on conversation state
   - Question asked → `answer`
   - Claim made → `fact_check`
   - Circular discussion → `talking_point`

4. **Deduplication**: Passes recent suggestions to avoid repetition
   ```
   RECENT SUGGESTIONS (DO NOT REPEAT): {recent_suggestions}
   ```

**Tradeoffs:**
- **Pro**: High-quality, actionable suggestions
- **Con**: Strict format occasionally causes parsing failures (handled gracefully with `[]` fallback)

### Detailed Answer Prompt

**Structure:**
- Markdown sections for scanability
- Transcript references for grounding
- Actionable insights over theory

**Why?** Users in live meetings need quick, structured information they can act on immediately.

### Chat Prompt

**Design:**
- Explicit role definition: "meeting assistant"
- Clear capabilities list (summarize, find info, identify action items)
- Grounding requirement: "reference specific quotes when relevant"

**Why?** Reduces hallucination, keeps responses focused on actual discussion content.

## Known Limitations & Future Improvements

### Current Limitations

1. **Browser-Only**: No backend, all API calls from client (requires CORS-friendly API)
2. **No Multi-Speaker Detection**: Whisper doesn't identify who said what
3. **30s Fixed Chunks**: Not adaptive to natural conversation breaks
4. **No Persistent History**: Clearing browser storage loses all data
5. **English-Only Optimized**: Prompts assume English transcripts

### Improvements with More Time

#### Architecture
- [ ] Backend API proxy to hide API keys
- [ ] PostgreSQL database for session history
- [ ] WebSocket streaming for real-time updates
- [ ] Multi-user support with authentication

#### Features
- [ ] Speaker diarization (who said what)
- [ ] Real-time keyword highlighting in transcript
- [ ] Searchable session history
- [ ] PDF/Markdown export formats
- [ ] Audio playback with transcript sync
- [ ] Meeting templates (standup, brainstorm, interview)

#### AI Enhancements
- [ ] Adaptive context windows based on conversation pace
- [ ] Automatic action item extraction
- [ ] Meeting summary generation
- [ ] Sentiment analysis
- [ ] Smart meeting notes with key decisions highlighted

#### UX Polish
- [ ] Keyboard shortcuts (R to record, / to focus chat)
- [ ] Drag-to-resize panels
- [ ] Dark/Light theme toggle
- [ ] Suggestion voting (helpful/not helpful)
- [ ] Onboarding tutorial overlay

#### Performance
- [ ] Suggestion caching to avoid redundant generation
- [ ] Optimistic UI updates
- [ ] Service worker for offline support
- [ ] Audio processing in Web Worker

## Project Structure

```
twinmind-copilot/
├── app/
│   ├── layout.tsx          # Root layout, fonts, metadata
│   ├── page.tsx            # Main 3-column layout + error banner
│   └── globals.css         # Global styles + animations
├── components/
│   ├── TranscriptPanel.tsx    # Recording + live transcript
│   ├── SuggestionsPanel.tsx   # AI suggestions with refresh
│   ├── ChatPanel.tsx          # Streaming chat with markdown
│   ├── SettingsModal.tsx      # Configuration UI
│   └── ExportButton.tsx       # JSON export functionality
├── lib/
│   ├── types.ts            # TypeScript interfaces
│   ├── store.ts            # Zustand state management
│   ├── prompts.ts          # AI prompt templates
│   └── groq.ts             # Groq API helpers
└── hooks/
    └── useMic.ts           # Audio capture + auto-transcription
```

## Development Commands

```bash
# Development server
npm run dev

# Type check
npm run type-check

# Build for production
npm run build

# Start production server
npm start
```

## Environment Variables

No `.env` file needed! API key is stored in localStorage via Settings UI.

## Browser Requirements

- Modern browser with MediaRecorder API support
- Microphone access permission
- JavaScript enabled

## License

MIT

## Acknowledgments

- Groq for blazing-fast inference
- Next.js team for excellent DX
- Tailwind CSS for rapid styling
- Zustand for clean state management

---

Built with ❤️ using Next.js, TypeScript, Tailwind, and Groq
