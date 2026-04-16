# TwinMind Copilot

An AI-powered meeting assistant with live transcription, intelligent suggestions, and contextual chat.

## Features

- **Live Transcription**: Real-time audio capture and transcription using Groq's Whisper API
- **Smart Suggestions**: Context-aware suggestions generated during conversations (questions, answers, talking points, fact checks, clarifications)
- **Contextual Chat**: Ask questions about the conversation with full transcript access
- **Export**: Save session data (transcript, suggestions, chat) as JSON
- **Customizable**: Adjust prompts, context windows, and API settings

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Groq SDK** for AI completions
- **Zustand** for state management
- **React Icons**

## Project Structure

```
twinmind-copilot/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   └── page.tsx            # Main 3-column layout
├── components/
│   ├── TranscriptPanel.tsx    # Left column: live transcript
│   ├── SuggestionsPanel.tsx   # Middle column: AI suggestions
│   ├── ChatPanel.tsx          # Right column: conversational chat
│   ├── SettingsModal.tsx      # Settings configuration
│   └── ExportButton.tsx       # Export session data
├── lib/
│   ├── types.ts            # TypeScript interfaces
│   ├── store.ts            # Zustand state management
│   ├── prompts.ts          # AI prompt templates
│   └── groq.ts             # Groq API helpers (TODO)
└── hooks/
    └── useMic.ts           # Audio capture + transcription (TODO)
```

## Getting Started

### 1. Install Dependencies

Dependencies are already installed:
- groq-sdk
- zustand
- react-icons
- uuid

### 2. Configure API Key

1. Get your Groq API key from [console.groq.com](https://console.groq.com)
2. Click "Settings" in the top bar
3. Enter your API key
4. Adjust prompts and context windows if needed

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Start Recording**: Click "Start Recording" to begin capturing audio
2. **View Transcript**: The left panel shows live transcription
3. **Review Suggestions**: The middle panel displays AI-generated suggestions based on the conversation
4. **Ask Questions**: Use the right panel to chat about the conversation
5. **Export**: Click "Export" to download session data

## TypeScript Interfaces

### Core Types

```typescript
TranscriptChunk {
  id: string;
  text: string;
  timestamp: number;
}

Suggestion {
  id: string;
  preview: string;
  type: 'question' | 'talking_point' | 'answer' | 'fact_check' | 'clarification';
  batchId: string;
}

SuggestionBatch {
  id: string;
  suggestions: Suggestion[];
  timestamp: number;
}

ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

AppSettings {
  groqApiKey: string;
  suggestionPrompt: string;
  detailedAnswerPrompt: string;
  chatPrompt: string;
  suggestionContextWindow: number;
  chatContextWindow: number;
}
```

## State Management

The app uses Zustand with localStorage persistence for settings:

- `transcriptChunks`: Array of transcript segments
- `suggestionBatches`: Array of suggestion batches
- `chatMessages`: Array of chat messages
- `settings`: User configuration (persisted)
- `isRecording`: Recording state

## Prompts

Three main AI prompts power the app:

1. **SUGGESTION_SYSTEM_PROMPT**: Generates 3 contextual suggestions from recent transcript
2. **DETAILED_ANSWER_SYSTEM_PROMPT**: Expands suggestions when clicked (coming soon)
3. **CHAT_SYSTEM_PROMPT**: Powers the conversational chat interface

All prompts are customizable via Settings.

## TODO: Implementation Tasks

The following features need implementation:

### lib/groq.ts
- [ ] Implement `generateSuggestions()` - Call Groq API to generate suggestions from transcript
- [ ] Implement `generateDetailedAnswer()` - Expand suggestion cards with detailed responses
- [ ] Implement `chatCompletion()` - Handle chat messages with full context

### hooks/useMic.ts
- [ ] Implement Whisper transcription in `stopRecording()` handler
- [ ] Send audio blob to Groq Whisper API
- [ ] Parse transcription response and create TranscriptChunk

### components/SuggestionsPanel.tsx
- [ ] Add click handler to expand suggestions with detailed answers
- [ ] Display expanded content in a modal or inline

### Suggestion Generation
- [ ] Trigger suggestion generation periodically or after N transcript chunks
- [ ] Implement debouncing to avoid excessive API calls
- [ ] Pass recent transcript context based on `suggestionContextWindow` setting

## Design System

### Colors
- Background: `#0f0f0f`
- Panels: `#1a1a1a`
- Hover: `#232323`
- Text: `white`
- Muted: `gray-500`

### Suggestion Types
- **Question** (blue): Knowledge gaps to explore
- **Talking Point** (purple): New discussion directions
- **Answer** (green): Direct responses to questions
- **Fact Check** (yellow): Claims to verify
- **Clarification** (orange): Ambiguities to resolve

## Deployment

This app is ready to deploy on Vercel:

```bash
npm run build
vercel deploy
```

## License

MIT
